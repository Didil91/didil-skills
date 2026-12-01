# Cadrage : Refonte du back-office

Source : texte libre
Niveau : à découper — plusieurs fonctionnalités livrables séparément
Date : 2026-12-01

## Décisions
- Q1 Migration ponctuelle ou progressive ? → ponctuelle, un week-end de bascule.
- Q2 Rôles ? → Admin, Support, Lecture seule ; droits par écran.

## Sous-features
1. Migration des données — livrable seul : données dans le nouveau modèle — dépend de : rien — statut : cadrée (2026-12-01-migration.md)
2. Gestion des rôles — livrable seul : accès au back-office contrôlé par rôle (Admin, Support, Lecture seule) — dépend de : 1 — statut : à cadrer
3. Nouveaux écrans — livrable seul : écrans refondus filtrés par rôle — dépend de : 1, 2 — statut : à cadrer
4. Exports — livrable seul : exports selon les droits — dépend de : 3 — statut : à cadrer
