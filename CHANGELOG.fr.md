## 0.3.1 · 2026-12-11

- Rien ne change pour vous : Worktrees est désormais compilée avec la bibliothèque des extensions de Squadron depuis sa source habituelle.

## 0.3.0 · 2026-12-09

- Worktrees du projet devient un tableau que vous pouvez trier et filtrer, avec Tous, Mergés et Pas mergés, et les worktrees à nettoyer en tête.
- Supprimer demande confirmation dans le panneau et dit ce qui part : le dossier, et la branche locale quand elle est mergée. Un worktree qui reste en place dit pourquoi.
- Sélectionnez des worktrees avec leur case ou avec Sélectionner les mergés propres, puis supprimez-les ou archivez leurs agents d’un coup. Supprimer N mergés le fait pour tous les mergés.
- Chaque agent ouvert affiche son état, et son bouton l’amène au premier plan.
- Clavier : ↑ ↓ pour se déplacer, Espace pour sélectionner, Suppr pour supprimer, Entrée pour confirmer, Échap pour annuler, A pour archiver l’agent, R pour actualiser, / pour filtrer. Un journal garde les derniers résultats.
- Mergée dans nomme la branche où le travail est arrivé, comme origin/develop, et non une branche plus récente qui le contient aussi.
- Worktrees suit la langue de Squadron, notifications comprises. Nécessite Squadron 0.86.

## 0.2.0 · 2026-11-27

- Renommée Worktrees.
- Un nouveau worktree est préparé dès que Squadron signale son agent, avant la fin de son premier tour : l’agent et les contrôles trouvent vendor dès le départ.
- Worktrees du projet liste les worktrees avec leur branche : mergée dans une branche distante, branche distante supprimée ou pas mergée ; fichiers modifiés, commits non poussés et agent ouvert.
- Supprimer retire un worktree propre sans agent ouvert, et sa branche locale quand git la voit mergée, après un second clic ; aussi tous les mergés d’un coup. Archiver l’agent pour un worktree mergé dont l’agent est ouvert.

## 0.1.0 · 2026-11-24

- Première version : Préparer le worktree copie les fichiers locaux ignorés par git depuis le projet, et vendor et node_modules en liens physiques, tout seul pour chaque nouveau worktree.
- Signale quand un fichier lock diffère de celui du projet.
- Les agents lancent les commandes de leur worktree dans l’app Lando du projet avec `worktree_lando`.
