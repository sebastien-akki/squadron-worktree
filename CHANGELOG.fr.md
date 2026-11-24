## 0.1.0 · 2026-11-24

- Première version : Préparer le worktree copie les fichiers locaux ignorés par git depuis le projet, et vendor et node_modules en liens physiques, tout seul pour chaque nouveau worktree.
- Signale quand un fichier lock diffère de celui du projet.
- Les agents lancent les commandes de leur worktree dans l’app Lando du projet avec `worktree_lando`.
