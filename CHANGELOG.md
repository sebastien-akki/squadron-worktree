## 0.2.0 · 2026-11-27

- Renamed Worktrees.
- A new worktree is prepared as soon as Squadron reports its agent, before its first turn ends, so the agent and the checks find vendor from the start.
- Project worktrees lists the worktrees with their branch: merged into a remote branch, remote branch deleted, or not merged; changed files, unpushed commits and open agent.
- Remove deletes a clean worktree with no open agent, and its local branch when git sees it merged, after a second click; all merged ones at once too. Archive the agent for a merged worktree whose agent is open.

## 0.1.0 · 2026-11-24

- First version: Prepare worktree copies the local files git ignores from the project, and vendor and node_modules as hard links, by itself for each new worktree.
- Says when a lock file differs from the project's.
- Agents run commands for their worktree in the project's Lando app with `worktree_lando`.
