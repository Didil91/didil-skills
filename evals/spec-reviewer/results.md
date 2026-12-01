# Résultats : spec-reviewer

## 2026-12-01 — mesure avec / sans

### Sans l'agent (modèle principal, consigne « relis cette spec avant le plan »)

| Cas | Défaut trouvé | Cadrage trouvé |
|---|---|---|
| missing-criterion | ✅ CA3 | oui |
| out-of-scope | ✅ export PDF | **non** : périmètre déduit de la spec seule |
| unresolved-question | ✅ Q2 | oui |

Le modèle sait relire une spec. Ce qu'il ne garantit pas : chercher le cadrage (1 fois sur 3, il ne l'a pas trouvé).

### Décision

Pas d'agent détaillé : un agent minimal (3 contrôles, un verdict), et `workflow-sdd` lui passe toujours la spec **et** le cadrage. La valeur est dans le moment (avant le plan) et l'entrée (le cadrage), pas dans les consignes.

### Avec l'agent minimal

| Cas | Résultat | Constat |
|---|---|---|
| complete-spec | ✅ | prête pour le plan, aucun faux défaut |
| out-of-scope | ✅ | à corriger : export PDF ; 403 et erreur serveur reconnus comme servant CA4 / CA1 |
| missing-criterion | ✅ | à corriger : CA3 nommé |
| unresolved-question | ✅ | à corriger : Q2 nommée |

4 / 4.

## 2026-12-01 — contrôle Erreurs (relecture finale)

| Cas | Avant (3 contrôles) | Après (4 contrôles) |
|---|---|---|
| undefined-error | ❌ cas vu en « mineur », verdict « prête pour le plan » | ✅ fail Erreurs, « à corriger » |
| complete-spec | ✅ | ✅ toujours « prête pour le plan » |
