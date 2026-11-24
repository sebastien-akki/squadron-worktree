// Squadron makes worktrees inside the project, so Lando's container sees them under /app.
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
}
