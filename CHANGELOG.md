## 0.1.0 · 2026-11-24

- First version: Prepare worktree copies the local files git ignores from the project, and vendor and node_modules as hard links, by itself for each new worktree.
- Says when a lock file differs from the project's.
- Agents run commands for their worktree in the project's Lando app with `worktree_lando`.
