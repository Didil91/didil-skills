# Cadrage : Export CSV des commandes

Source : Azure DevOps #502 (Task)
Niveau : intermédiaire — une fonctionnalité contenue, un lot
Date : 2026-12-01

## Critères d'acceptation
- CA1 Quand un agent du support clique sur « Exporter » dans la liste des commandes, alors un fichier CSV des commandes affichées est téléchargé.
- CA2 Quand une période est choisie dans le filtre, alors seules les commandes de cette période sont exportées.
- CA3 Quand plus de 50 000 commandes correspondent au filtre, alors l'export est refusé avec un message demandant de réduire la période.
- CA4 Quand un utilisateur sans le rôle Support ouvre la liste, alors le bouton « Exporter » n'est pas affiché.

## Décisions
- Q1 Quelles colonnes ? → numéro, date, client, montant TTC, statut.
- Q2 Quel format pour Excel ? → séparateur point-virgule, encodage UTF-8 avec BOM.
- Tranché seul : nom de fichier `commandes-AAAA-MM-JJ.csv`.
