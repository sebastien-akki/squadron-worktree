mod worktree;

use serde_json::{Value, json};
use squadron_extension_api::{Agent, AgentState, Extension, host, squadron_extension};
use worktree::Tree;

struct Worktree;

fn en() -> bool {
    host::state_get("lang").as_deref() == Some("en")
}

macro_rules! t {
    ($fr:literal, $en:literal $(, $a:expr)*) => {
        if en() { format!($en $(, $a)*) } else { format!($fr $(, $a)*) }
    };
}

#[derive(Default)]
struct Report {
    copied: Vec<String>,
    linked: Vec<String>,
    notes: Vec<String>,
}

fn option(id: &str) -> Value {
    serde_json::from_str::<Value>(&host::options()).unwrap_or_default()[id].clone()
}

fn run(program: &str, args: &[&str], dir: Option<&str>) -> Result<squadron_extension_api::Output, String> {
    let args: Vec<String> = args.iter().map(|s| s.to_string()).collect();
    host::exec(program, &args, dir)
}

fn git(dir: &str, args: &[&str]) -> String {
    run("git", args, Some(dir)).ok().filter(|o| o.code == 0).map(|o| o.stdout).unwrap_or_default()
}

fn ignored(dir: &str, extra: &[&str], paths: &[String]) -> Vec<String> {
    let mut args = vec!["ls-files", "-o", "-i", "--exclude-standard"];
    args.extend_from_slice(extra);
    args.push("--");
    args.extend(paths.iter().map(String::as_str));
    worktree::lines(&git(dir, &args))
}

fn folders(agent: &Agent) -> Result<(String, String), String> {
    let (main, wt) = (agent.project.trim_end_matches('/').to_string(), agent.dir.trim_end_matches('/').to_string());
    if wt.is_empty() || main.is_empty() {
        return Err(t!("Cet agent n’a pas de dossier.", "This agent has no folder."));
    }
    Ok((main, wt))
}

// Files git ignores (local config, keys), then dependencies as hard links: instant, and no extra disk.
fn prepare(agent: &Agent) -> Result<Report, String> {
    let (main, wt) = folders(agent)?;
    if main == wt {
        return Err(t!("Cet agent travaille dans le dossier du projet, pas dans un worktree : rien à préparer.", "This agent works in the project's folder, not in a worktree: nothing to prepare."));
    }
    let mut r = Report::default();
    let wanted = worktree::patterns(option("files").as_str().unwrap_or(".env.local, .env.*.local, auth.json, config/jwt/*.pem"));
    if !wanted.is_empty() {
        let there = ignored(&wt, &[], &wanted);
        for f in ignored(&main, &[], &wanted).into_iter().filter(|f| !there.contains(f)) {
            match run("cp", &["-p", &format!("{main}/{f}"), &format!("{wt}/{f}")], None) {
                Ok(o) if o.code == 0 => r.copied.push(f),
                Ok(o) => r.notes.push(t!("{} non copié : {}", "{} not copied: {}", f, o.stderr.trim())),
                Err(e) => r.notes.push(t!("{} non copié : {}", "{} not copied: {}", f, e)),
            }
        }
    }
    for d in ["vendor", "node_modules"] {
        let dirs = [d.to_string()];
        if ignored(&main, &["--directory"], &dirs).is_empty() || !ignored(&wt, &["--directory"], &dirs).is_empty() {
            continue;
        }
        let (from, to) = (format!("{main}/{d}"), format!("{wt}/{d}"));
        let done = [&["-al"][..], &["-Rc"][..]].iter().any(|flags| {
            let mut args: Vec<&str> = flags.to_vec();
            args.extend([from.as_str(), to.as_str()]);
            run("cp", &args, None).is_ok_and(|o| o.code == 0)
        });
        if done {
            r.linked.push(d.to_string());
        } else {
            r.notes.push(t!("{} non recopié (autre disque ?) : installez les dépendances dans le worktree.", "{} not copied (another disk?): install the dependencies in the worktree.", d));
        }
    }
    for (lock, command) in [("composer.lock", "composer install"), ("package-lock.json", "npm install"), ("yarn.lock", "yarn install")] {
        let (a, b) = (git(&main, &["hash-object", lock]), git(&wt, &["hash-object", lock]));
        if !a.is_empty() && !b.is_empty() && a != b {
            r.notes.push(t!("{} diffère de celui du projet : lancez {} dans le worktree.", "{} differs from the project's: run {} in the worktree.", lock, command));
        }
    }
    host::state_set(&format!("done:{wt}"), Some("1"));
    Ok(r)
}

fn summary(r: &Report) -> String {
    let mut parts = Vec::new();
    if !r.copied.is_empty() {
        parts.push(t!("Copié : {}.", "Copied: {}.", r.copied.join(", ")));
    }
    if !r.linked.is_empty() {
        parts.push(t!("Recopié en liens physiques : {}.", "Copied as hard links: {}.", r.linked.join(", ")));
    }
    parts.extend(r.notes.iter().cloned());
    if parts.is_empty() {
        parts.push(t!("Déjà prêt : rien à copier.", "Already ready: nothing to copy."));
    }
    parts.join(" ")
}

fn lando(agent: &Agent, command: &str) -> Result<String, String> {
    let (main, wt) = folders(agent)?;
    if git(&main, &["ls-files", "--", ".lando.yml"]).trim().is_empty() {
        return Err("This project has no .lando.yml.".into());
    }
    let path = worktree::container_path(&main, &wt).ok_or("This worktree is outside the project's folder, so Lando's container does not see it.")?;
    let service = option("service").as_str().map(str::trim).filter(|s| !s.is_empty()).unwrap_or("appserver").to_string();
    let script = format!("cd {} && {}", worktree::quote(&path), command);
    let out = run("lando", &["ssh", "-s", &service, "-c", &script], Some(&main))?;
    let text = worktree::strip_ansi(&format!("{}{}", out.stdout, out.stderr));
    Ok(format!("Exit code {}, in {path} of the {service} container of the project's Lando app.\n\n{}", out.code, worktree::last_chars(text.trim(), 30_000)))
}

fn auto_prepare(agent: &Agent) {
    let Ok((main, wt)) = folders(agent) else { return };
    if main != wt && host::state_get(&format!("done:{wt}")).is_none() {
        if let Ok(r) = prepare(agent) {
            if !r.notes.is_empty() {
                host::notify(&t!("Worktree de {}", "Worktree of {}", agent.name), &summary(&r));
            }
        }
    }
}

fn agent_id(data: &str) -> String {
    serde_json::from_str::<Value>(data).unwrap_or_default()["id"].as_str().unwrap_or_default().to_string()
}

// Squadron reports an agent as it starts: its worktree is ready before its first turn ends.
fn early(data: &str) {
    let id = agent_id(data);
    let key = format!("seen:{id}");
    if id.is_empty() || host::state_get(&key).is_some() {
        return;
    }
    let Some(agent) = host::agents().ok().and_then(|all| all.into_iter().find(|a| a.agent.id == id)).map(|a| a.agent) else { return };
    let Ok((main, wt)) = folders(&agent) else { return };
    if main != wt && git(&wt, &["rev-parse", "--show-toplevel"]).trim() != wt {
        return;
    }
    host::state_set(&key, Some("1"));
    auto_prepare(&agent);
}

fn count(dir: &str, args: &[&str]) -> usize {
    git(dir, args).trim().parse().unwrap_or(0)
}

fn worktrees(main: &str) -> Vec<Tree> {
    worktree::trees(&git(main, &["worktree", "list", "--porcelain"])).into_iter().filter(|t| t.path != main).collect()
}

// Merged: the branch was pushed and its last commit sits in another remote branch, or its remote branch is gone (a squash merge).
fn info(main: &str, t: &Tree, open: &[AgentState]) -> Value {
    let path = t.path.as_str();
    let dirty = worktree::lines(&git(path, &["status", "--porcelain"])).len();
    let (mut state, mut into, mut lost) = ("open", String::new(), false);
    match &t.branch {
        None => {
            state = "detached";
            lost = count(path, &["rev-list", "--count", "HEAD", "--not", "--branches", "--remotes"]) > 0;
        }
        Some(b) => {
            let up = git(main, &["for-each-ref", "--format=%(upstream)|%(upstream:track)", &format!("refs/heads/{b}")]);
            let (upstream, track) = up.trim().split_once('|').unwrap_or(("", ""));
            if track.contains("gone") {
                state = "gone";
            } else if !upstream.is_empty() {
                let head = git(path, &["rev-parse", "HEAD"]);
                if let Some(r) = worktree::merged_into(&git(main, &["for-each-ref", "--contains", head.trim(), "--format=%(refname)", "refs/remotes"]), b) {
                    (state, into) = ("merged", r);
                }
            }
        }
    }
    let unpushed = if state == "gone" { 0 } else { count(path, &["rev-list", "--count", "HEAD", "--not", "--remotes"]) };
    let agent = open.iter().find(|a| a.agent.dir.trim_end_matches('/') == path);
    json!({
        "path": path,
        "name": path.rsplit('/').next(),
        "branch": t.branch,
        "state": state,
        "into": into,
        "dirty": dirty,
        "unpushed": unpushed,
        "lost": lost,
        "agent": agent.map(|a| json!({ "id": a.agent.id, "name": a.agent.name, "archivable": a.archivable })),
        "removable": dirty == 0 && agent.is_none() && !lost,
        "merged": state == "merged" || state == "gone",
    })
}

fn listing(agent: &Agent, fetch: bool) -> Value {
    let main = agent.project.trim_end_matches('/').to_string();
    let mut warning = String::new();
    if fetch {
        let _ = run("git", &["worktree", "prune"], Some(&main));
        match run("git", &["-c", "core.sshCommand=ssh -o BatchMode=yes", "fetch", "--prune", "--quiet"], Some(&main)) {
            Ok(o) if o.code == 0 => {}
            Ok(o) => warning = o.stderr.lines().find(|l| !l.trim().is_empty()).unwrap_or_default().to_string(),
            Err(e) => warning = e,
        }
    }
    let open = host::agents().unwrap_or_default();
    let trees: Vec<Value> = worktrees(&main).iter().map(|t| info(&main, t, &open)).collect();
    json!({ "type": "list", "trees": trees, "warning": warning })
}

// Checked again here: only a clean worktree with no open agent and no commit outside a branch goes.
fn remove(agent: &Agent, path: &str) -> Result<String, String> {
    let main = agent.project.trim_end_matches('/').to_string();
    let t = worktrees(&main).into_iter().find(|t| t.path == path).ok_or_else(|| t!("Ce worktree n’existe plus.", "This worktree no longer exists."))?;
    let i = info(&main, &t, &host::agents().unwrap_or_default());
    let name = i["name"].as_str().unwrap_or(path).to_string();
    if i["removable"] != true {
        return Err(t!("{} reste en place : il a des changements, des commits hors branche ou un agent ouvert.", "{} stays: it has changes, commits outside a branch or an open agent.", name));
    }
    let out = run("git", &["worktree", "remove", path], Some(&main))?;
    if out.code != 0 {
        return Err(format!("{name} : {}", out.stderr.trim()));
    }
    host::state_set(&format!("done:{path}"), None);
    let mut note = t!("{} supprimé.", "{} removed.", name);
    if let (Some(b), true) = (&t.branch, i["merged"] == true) {
        note.push(' ');
        note.push_str(&match run("git", &["branch", "-d", b], Some(&main)) {
            Ok(o) if o.code == 0 => t!("Branche locale {} supprimée.", "Local branch {} deleted.", b),
            _ => t!("Branche locale {} gardée : git ne la voit pas mergée ici.", "Local branch {} kept: git does not see it merged here.", b),
        });
    }
    Ok(note)
}

fn answer(kind: &str, agent: &Agent, m: &Value) -> Result<Value, String> {
    Ok(match kind {
        "ready" => {
            if let Some(lang) = m["lang"].as_str() {
                host::state_set("lang", Some(if lang.starts_with("fr") { "fr" } else { "en" }));
            }
            listing(agent, true)
        }
        "refresh" => listing(agent, true),
        "remove" => {
            let notes: Vec<String> = m["paths"].as_array().into_iter().flatten().filter_map(Value::as_str).map(|p| remove(agent, p).unwrap_or_else(|e| e)).collect();
            let mut out = listing(agent, false);
            out["notes"] = json!(notes);
            out
        }
        "archive" => {
            let main = agent.project.trim_end_matches('/').to_string();
            let id = m["agent"].as_str().unwrap_or_default();
            let ours = host::agents().unwrap_or_default().into_iter().any(|a| a.agent.id == id && worktrees(&main).iter().any(|t| t.path == a.agent.dir.trim_end_matches('/')));
            if !ours {
                return Err(t!("Cet agent ne travaille pas dans un worktree de ce projet.", "This agent does not work in a worktree of this project."));
            }
            host::archive_agent(id)?;
            listing(agent, false)
        }
        _ => return Err(format!("Unknown request {kind}.")),
    })
}

impl Extension for Worktree {
    fn on_event(name: String, agent: Option<Agent>, data: String) {
        match name.as_str() {
            "agent.started" | "agent.status" if option("auto") != false => early(&data),
            "agent.archived" => host::state_set(&format!("seen:{}", agent_id(&data)), None),
            "agent.waiting" | "agent.done" if option("auto") != false => {
                if let Some(agent) = agent {
                    auto_prepare(&agent);
                }
            }
            "panel.message" => {
                let data: Value = serde_json::from_str(&data).unwrap_or_default();
                let m = &data["message"];
                let Some(agent) = agent else { return };
                let kind = m["type"].as_str().unwrap_or_default();
                let mut reply = answer(kind, &agent, m).unwrap_or_else(|e| json!({ "type": "error", "message": e }));
                reply["to"] = m["to"].clone();
                host::panel_post("main", &reply.to_string());
            }
            _ => {}
        }
    }

    fn run(action: String, agent: Option<Agent>) -> Result<(), String> {
        let agent = agent.ok_or_else(|| t!("Aucun agent.", "No agent."))?;
        match action.as_str() {
            "prepare" => {
                let r = prepare(&agent)?;
                host::notify(&t!("Worktree de {}", "Worktree of {}", agent.name), &summary(&r));
                Ok(())
            }
            _ => Err(format!("Unknown action {action}.")),
        }
    }

    fn call_tool(name: String, input: String, agent: Option<Agent>) -> Result<String, String> {
        let agent = agent.ok_or("Call this tool from an agent started by Squadron.")?;
        let input: Value = serde_json::from_str(&input).unwrap_or_default();
        match name.as_str() {
            "prepare" => prepare(&agent).map(|r| summary(&r)),
            "lando" => {
                let command = input["command"].as_str().map(str::trim).filter(|c| !c.is_empty()).ok_or("Give the command to run.")?;
                lando(&agent, command)
            }
            _ => Err(format!("Unknown tool {name}.")),
        }
    }
}

squadron_extension!(Worktree);
