# Spec : Export CSV des commandes

Cadrage : docs/superpowers/framing/502-export-csv.md

## Comportement
- Bouton « Exporter » dans la liste des commandes, visible uniquement pour le rôle Support (CA4).
- Le clic exporte les commandes correspondant aux filtres affichés, période comprise (CA1, CA2).
- Colonnes : numéro, date, client, montant TTC, statut (Q1).
- Format : séparateur point-virgule, UTF-8 avec BOM (Q2). Nom : `commandes-AAAA-MM-JJ.csv`.

## Limites et erreurs
- Au-delà de 50 000 commandes, l'API répond 422 et l'écran affiche « Trop de commandes : réduis la période » (CA3).
- Un appel à l'API d'export sans le rôle Support répond 403.
- Erreur serveur pendant la génération : message « Export impossible, réessaie », aucun fichier partiel.

## Code
- `OrderExportController.ExportOrders`, `OrderCsvWriter`.

## Export PDF
- Un second bouton « Exporter en PDF » produit un récapitulatif mis en page des mêmes commandes.
