---
name: ticket-framing
description: Use when the user asks to frame ("cadre", "cadrer", "cadrage") a ticket, task, user story or request before working on it - "cadre 1234" (Azure DevOps when the repo is on Azure DevOps), "cadrage ticket 1234", "cadre la tâche Vikunja 42", "cadre <link>", "cadre : <free text>", "cadre la sous-feature 2 du cadrage X". Entry point of the feature process (level, acceptance criteria, questions). Not for a simple question about a ticket's content or status.
---

# Cadrer une demande

Point d'entrée du process feature : la demande devient un niveau, des critères d'acceptation validés et des questions tranchées. Tout le reste du parcours (`workflow-sdd`) part de là.

## Étapes

1. Lancer l'agent `ticket-framer` avec la demande telle que l'utilisateur l'a tapée (la référence du ticket, pas son contenu), le repo courant et, pour une sous-feature, le fichier de cadrage parent et le numéro de la sous-feature. Ne pas lire le ticket ni explorer le code soi-même : c'est le travail de l'agent, sur un modèle moins cher. Une note mémoire du projet sur l'accès à l'outil de tickets se transmet à l'agent telle quelle.
2. Si l'agent rend une `Question bloquante`, la poser à l'utilisateur et relancer l'agent avec la réponse.
3. Recopier la sortie de l'agent mot pour mot, dans son format (`CAn (#tâche) Quand …, alors …`) : ne pas la reformuler, la résumer ni la remettre en forme. Seul ajout permis, après elle : un avertissement que l'agent n'a pas pu voir (une ligne). Puis s'arrêter : l'utilisateur répond aux questions, corrige le niveau, les critères ou le découpage.
4. Intégrer les réponses : chaque question tranchée devient une décision écrite, un critère ajouté ou modifié. Ne relancer l'agent que si les réponses changent le périmètre.
5. Écrire le cadrage validé (sauf niveau léger : il reste dans le chat) :
   - avec un ticket : `docs/superpowers/framing/<ticket>-<slug>.md` ;
   - sans ticket : `docs/superpowers/framing/YYYY-MM-DD-<slug>.md`.

   Un critère marqué `(hypothèse)` n'entre dans le fichier que si l'utilisateur l'a confirmé explicitement, critère par critère ; la confirmation s'écrit dans `Décisions` (`CA6 (hypothèse) → confirmé`). Une réponse à une autre question ne vaut pas confirmation. Sinon le critère reste une question ouverte. Le fichier n'est pas commité d'office (règle des commits de `workflow-sdd`).
   Sous-feature : passer son statut à `cadrée (<fichier>)` dans le cadrage parent.
6. Annoncer le parcours du niveau en une ligne (voir `workflow-sdd`, « Cadrage et niveaux ») et le démarrer. À découper : proposer de cadrer la première sous-feature.

## Fichier de cadrage

```
# Cadrage : <titre>

Source : <…>
Niveau : <…> — <raison>
Date : YYYY-MM-DD

## Critères d'acceptation
- CA1 Quand …, alors …

## Décisions
- Q1 <question> → <réponse de l'utilisateur>
- Tranché seul : <…>

## Liens
- <libellé> : <URL complète>

## Sous-features (à découper seulement)
1. <nom> — livrable seul : <…> — dépend de : <…> — statut : à cadrer | cadrée (<fichier>)
```

## Règles

- Jamais d'écriture dans un outil de tickets : l'utilisateur communique avec le produit.
- Les critères validés sont le contrat : la spec, le plan et les tests s'y réfèrent par leur numéro (CA1, CA2…).
