## 0.2.0 · 2026-11-27

- Renommée Worktrees.
- Un nouveau worktree est préparé dès que Squadron signale son agent, avant la fin de son premier tour : l’agent et les contrôles trouvent vendor dès le départ.
- Worktrees du projet liste les worktrees avec leur branche : mergée dans une branche distante, branche distante supprimée ou pas mergée ; fichiers modifiés, commits non poussés et agent ouvert.
- Supprimer retire un worktree propre sans agent ouvert, et sa branche locale quand git la voit mergée, après un second clic ; aussi tous les mergés d’un coup. Archiver l’agent pour un worktree mergé dont l’agent est ouvert.

## 0.1.0 · 2026-11-24

- Première version : Préparer le worktree copie les fichiers locaux ignorés par git depuis le projet, et vendor et node_modules en liens physiques, tout seul pour chaque nouveau worktree.
- Signale quand un fichier lock diffère de celui du projet.
- Les agents lancent les commandes de leur worktree dans l’app Lando du projet avec `worktree_lando`.
