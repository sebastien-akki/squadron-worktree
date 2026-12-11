## 0.3.1 · 2026-12-11

- Nothing changes for you: Worktrees is now built with Squadron's extension library from its usual source.

## 0.3.0 · 2026-12-09

- Project worktrees is now a table you can sort and filter, with All, Merged and Not merged, and the worktrees you can clean up first.
- Delete asks for confirmation in the panel and says what goes: the folder, and the local branch when it is merged. A worktree that stays says why.
- Select worktrees with their checkbox or with Select merged & clean, then delete them or archive their agents in one go. Delete N merged does it for all the merged ones.
- Each open agent shows its status, and its button brings it to the front.
- Keyboard: ↑ ↓ to move, Space to select, Del to delete, Enter to confirm, Esc to cancel, A to archive the agent, R to refresh, / to filter. A log keeps the last results.
- Merged into names the branch the work went into, such as origin/develop, instead of a later branch that also holds it.
- Worktrees follows Squadron's language, its notifications included. Needs Squadron 0.86.

## 0.2.0 · 2026-11-27

- Renamed Worktrees.
- A new worktree is prepared as soon as Squadron reports its agent, before its first turn ends, so the agent and the checks find vendor from the start.
- Project worktrees lists the worktrees with their branch: merged into a remote branch, remote branch deleted, or not merged; changed files, unpushed commits and open agent.
- Remove deletes a clean worktree with no open agent, and its local branch when git sees it merged, after a second click; all merged ones at once too. Archive the agent for a merged worktree whose agent is open.

## 0.1.0 · 2026-11-24

- First version: Prepare worktree copies the local files git ignores from the project, and vendor and node_modules as hard links, by itself for each new worktree.
- Says when a lock file differs from the project's.
- Agents run commands for their worktree in the project's Lando app with `worktree_lando`.
