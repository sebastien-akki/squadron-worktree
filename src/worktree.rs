pub fn container_path(main: &str, worktree: &str) -> Option<String> {
    let main = main.trim_end_matches('/');
    if worktree.trim_end_matches('/') == main {
        return Some("/app".into());
    }
    worktree.strip_prefix(&format!("{main}/")).map(|rel| format!("/app/{}", rel.trim_end_matches('/')))
}

pub fn patterns(text: &str) -> Vec<String> {
    text.split([',', '\n']).map(str::trim).filter(|p| !p.is_empty() && !p.starts_with('/') && !p.contains("..")).map(String::from).collect()
}

pub fn quote(text: &str) -> String {
    format!("'{}'", text.replace('\'', r"'\''"))
}

pub fn strip_ansi(text: &str) -> String {
    let mut out = String::with_capacity(text.len());
    let mut chars = text.chars().peekable();
    while let Some(c) = chars.next() {
        if c == '\u{1b}' && chars.peek() == Some(&'[') {
            chars.next();
            for d in chars.by_ref() {
                if d.is_ascii_alphabetic() {
                    break;
                }
            }
        } else {
            out.push(c);
        }
    }
    out
}

pub fn last_chars(text: &str, n: usize) -> String {
    let count = text.chars().count();
    if count <= n { text.to_string() } else { format!("[…]{}", text.chars().skip(count - n).collect::<String>()) }
}

pub fn lines(text: &str) -> Vec<String> {
    text.lines().map(str::trim).filter(|l| !l.is_empty()).map(String::from).collect()
}

#[derive(Debug, PartialEq, Default)]
pub struct Tree {
    pub path: String,
    pub branch: Option<String>,
}

pub fn trees(porcelain: &str) -> Vec<Tree> {
    porcelain
        .split("\n\n")
        .filter_map(|block| {
            let mut t = Tree::default();
            for l in block.lines() {
                if let Some(p) = l.strip_prefix("worktree ") {
                    t.path = p.trim_end_matches('/').into();
                } else if let Some(b) = l.strip_prefix("branch refs/heads/") {
                    t.branch = Some(b.into());
                }
            }
            (!t.path.is_empty()).then_some(t)
        })
        .collect()
}

// Branches started later hold the merged commits too: prefer a top-level one such as origin/develop.
pub fn merged_into(containing: &str, branch: &str) -> Option<String> {
    lines(containing)
        .into_iter()
        .filter_map(|r| r.strip_prefix("refs/remotes/").map(String::from))
        .filter(|r| !r.ends_with("/HEAD") && r.split_once('/').map(|(_, b)| b) != Some(branch))
        .min_by_key(|r| r.matches('/').count())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn worktree_path_in_the_container() {
        assert_eq!(container_path("/home/a/shop", "/home/a/shop/.claude/worktrees/fix-1").as_deref(), Some("/app/.claude/worktrees/fix-1"));
        assert_eq!(container_path("/home/a/shop/", "/home/a/shop").as_deref(), Some("/app"));
        assert_eq!(container_path("/home/a/shop", "/home/a/shop-2/x"), None);
        assert_eq!(container_path("/home/a/shop", "/tmp/wt"), None);
    }

    #[test]
    fn patterns_stay_inside_the_project() {
        assert_eq!(patterns(".env.local, auth.json\nconfig/jwt/*.pem, /etc/passwd, ../x,"), [".env.local", "auth.json", "config/jwt/*.pem"]);
    }

    #[test]
    fn quoting_and_cleaning() {
        assert_eq!(quote("/app/it's"), r"'/app/it'\''s'");
        assert_eq!(strip_ansi("\u{1b}[33mredis legacy\u{1b}[39m\nok"), "redis legacy\nok");
        assert_eq!(last_chars("abcdef", 3), "[…]def");
        assert_eq!(lines(" a \n\n b\n"), ["a", "b"]);
    }

    #[test]
    fn worktree_list() {
        let out = "worktree /p\nHEAD 1\nbranch refs/heads/main\n\nworktree /p/.claude/worktrees/a\nHEAD 2\nbranch refs/heads/claude/a\n\nworktree /p/.claude/worktrees/b\nHEAD 3\ndetached\n";
        let t = trees(out);
        assert_eq!(t.len(), 3);
        assert_eq!((t[1].path.as_str(), t[1].branch.as_deref()), ("/p/.claude/worktrees/a", Some("claude/a")));
        assert_eq!(t[2].branch, None);
    }

    #[test]
    fn merged_somewhere_else() {
        let refs = "refs/remotes/origin/HEAD\nrefs/remotes/origin/claude/a\nrefs/remotes/origin/develop\n";
        assert_eq!(merged_into(refs, "claude/a").as_deref(), Some("origin/develop"));
        assert_eq!(merged_into("refs/remotes/origin/HEAD\nrefs/remotes/origin/claude/a\n", "claude/a"), None);
        assert_eq!(merged_into("refs/remotes/origin/claude/a\nrefs/remotes/origin/claude/b\nrefs/remotes/origin/develop\n", "claude/a").as_deref(), Some("origin/develop"));
    }
}
