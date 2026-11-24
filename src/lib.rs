mod worktree;

use serde_json::Value;
use squadron_extension_api::{Agent, Extension, host, squadron_extension};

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

impl Extension for Worktree {
    fn on_event(name: String, agent: Option<Agent>, _data: String) {
        if !matches!(name.as_str(), "agent.waiting" | "agent.done") || option("auto") == false {
            return;
        }
        let Some(agent) = agent else { return };
        let Ok((main, wt)) = folders(&agent) else { return };
        if main != wt && host::state_get(&format!("done:{wt}")).is_none() {
            if let Ok(r) = prepare(&agent) {
                if !r.notes.is_empty() {
                    host::notify(&t!("Worktree de {}", "Worktree of {}", agent.name), &summary(&r));
                }
            }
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
