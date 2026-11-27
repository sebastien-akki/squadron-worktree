# Worktrees

Squadron agents' worktrees, from start to cleanup: ready to run as soon as the agent starts, its commands run in the project's Lando app on the worktree's code, and merged worktrees listed to remove.

## Why

A worktree is a fresh checkout: it has none of the files git ignores. No `.env.local`, no `auth.json`, no `vendor/`, no `node_modules/`. And `lando` run from inside it targets the app of the same name, whose `/app` is the project's folder, not the worktree. So tests and `bin/console` run on the wrong code, or not at all.

## Use

- **Prepare worktree** in an agent's toolbar, or by itself as soon as Squadron reports a new agent in a worktree, before its first turn ends (at the latest when it first stops or asks something):
  - copies the ignored local files from the project's folder: `.env.local`, `.env.*.local`, `auth.json` and `config/jwt/*.pem` by default, never over an existing file;
  - copies `vendor/` and `node_modules/` when the worktree has none, as hard links: instant, no extra disk space, symbolic links kept. Composer and npm replace files rather than edit them, so an install in the worktree does not change the project's;
  - says when `composer.lock`, `package-lock.json` or `yarn.lock` differ from the project's, so that you run the install in the worktree.
- Agents call `worktree_lando` with a command: it runs with `sh -c` in the project's running Lando app (the `appserver` service by default), from the worktree's folder as the container sees it, since Squadron's worktrees live inside the project (`/app/.claude/worktrees/<name>`). So `php bin/console`, `vendor/bin/phpunit` or `composer` run on the worktree's code with the project's database and services. Claude Code asks you first. The app must be started.
- **Project worktrees** in an agent's toolbar lists the worktrees of the project, after a `git fetch --prune`:
  - each one with its branch and where it stands: **merged into** a remote branch (it was pushed, and its last commit sits in another remote branch such as `origin/develop`), **remote branch deleted** (what a squash merge leaves), or **not merged**; its changed files, unpushed commits, and the open agent working in it;
  - **Remove** deletes the worktree's folder with `git worktree remove`, after a second click, then the local branch with `git branch -d` when it is merged. Only a worktree with no change, no commit outside a branch and no open agent can go; git refuses the rest too. Hard-linked `vendor/` goes with it, the project's stays whole;
  - **Remove the merged worktrees** does it for all the merged ones at once;
  - **Archive the agent** for a merged worktree whose agent is still open.
- Nothing is removed by itself.
- Settings: prepare by itself (on by default), the files to copy, the Lando service.

The worktree is not served on its own URL: a second Lando app per worktree would start with an empty database, and Lando adds the proxy hostnames of `.lando.local.yml` to those of `.lando.yml` instead of replacing them.

## What it asks Squadron for

- **Run `git`**: to find the ignored files and folders, compare the lock files, list, fetch and remove worktrees.
- **Run `cp`**: to copy the files, and the dependencies as hard links (`cp -al`, or `cp -Rc` on macOS).
- **Run `lando`**: for `worktree_lando`, from the project's folder.
- **Agents**: `activity` to know when an agent starts, `read` to find its folder and the agents still open in each worktree, `archive` for **Archive the agent**.
- **Network**: none of its own; `git fetch` uses your git setup, without asking for a passphrase.

## Build

```sh
rustup target add wasm32-wasip2
cargo test
cargo build --release --target wasm32-wasip2
```

Then in Squadron: Settings › Extensions › Add an extension › A folder on this computer.
