# Worktree

Makes a Squadron agent's worktree ready to run, and runs the agent's commands in the project's Lando app on the worktree's code.

## Why

A worktree is a fresh checkout: it has none of the files git ignores. No `.env.local`, no `auth.json`, no `vendor/`, no `node_modules/`. And `lando` run from inside it targets the app of the same name, whose `/app` is the project's folder, not the worktree. So tests and `bin/console` run on the wrong code, or not at all.

## Use

- **Prepare worktree** in an agent's toolbar, or by itself as soon as an agent in a new worktree first stops or asks something:
  - copies the ignored local files from the project's folder: `.env.local`, `.env.*.local`, `auth.json` and `config/jwt/*.pem` by default, never over an existing file;
  - copies `vendor/` and `node_modules/` when the worktree has none, as hard links: instant, no extra disk space, symbolic links kept. Composer and npm replace files rather than edit them, so an install in the worktree does not change the project's;
  - says when `composer.lock`, `package-lock.json` or `yarn.lock` differ from the project's, so that you run the install in the worktree.
- Agents call `worktree_lando` with a command: it runs with `sh -c` in the project's running Lando app (the `appserver` service by default), from the worktree's folder as the container sees it, since Squadron's worktrees live inside the project (`/app/.claude/worktrees/<name>`). So `php bin/console`, `vendor/bin/phpunit` or `composer` run on the worktree's code with the project's database and services. Claude Code asks you first. The app must be started.
- Settings: prepare by itself (on by default), the files to copy, the Lando service.

The worktree is not served on its own URL: a second Lando app per worktree would start with an empty database, and Lando adds the proxy hostnames of `.lando.local.yml` to those of `.lando.yml` instead of replacing them.

## What it asks Squadron for

- **Run `git`**: to find the ignored files and folders and compare the lock files.
- **Run `cp`**: to copy the files, and the dependencies as hard links (`cp -al`, or `cp -Rc` on macOS).
- **Run `lando`**: for `worktree_lando`, from the project's folder.

## Build

```sh
rustup target add wasm32-wasip2
cargo test
cargo build --release --target wasm32-wasip2
```

Then in Squadron: Settings › Extensions › Add an extension › A folder on this computer.
