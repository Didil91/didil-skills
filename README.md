# didil-skills

Plugin Claude Code `adil` : règles de dev (socle toujours chargé, skills par domaine, agents).

## Installer sur une machine

```
/plugin marketplace add didil91/didil-skills
/plugin install adil@didil-skills
```

Mise à jour : `/plugin marketplace update didil-skills`, puis `/plugin update adil@didil-skills` et `/reload-plugins`.

À chaque modification poussée, incrémenter `version` dans `.claude-plugin/plugin.json` : sans nouveau numéro, `/plugin update` garde l'ancienne copie.

## Partager avec un projet

Dans le `.claude/settings.json` commité du projet, pour que tout collaborateur se voie proposer le plugin et superpowers (dont dépend `workflow-sdd`) :

```json
{
  "extraKnownMarketplaces": {
    "didil-skills": { "source": { "source": "github", "repo": "Didil91/didil-skills" } },
    "superpowers-marketplace": { "source": { "source": "github", "repo": "obra/superpowers-marketplace" } }
  },
  "enabledPlugins": {
    "adil@didil-skills": true,
    "superpowers@superpowers-marketplace": true
  }
}
```

## Le process feature

1. `cadre 1234` (ticket Azure DevOps, dans un repo Azure DevOps), `cadre <référence Vikunja / Notion>` ou `cadre : <demande en texte>` : l'agent `ticket-framer` (Sonnet) lit la demande et le code, propose un niveau, des critères d'acceptation (CA) et les questions utiles.
2. Tu tranches ; le cadrage validé est le contrat.
3. Le niveau (léger, intermédiaire, complet, à découper) choisit le parcours de `workflow-sdd` : spec ou non, nombre de lots.
4. Avant le plan, l'agent `spec-reviewer` vérifie la spec contre le cadrage : critères, décisions, périmètre.
5. Le plan affecte chaque critère à un lot. En fin de lot : `test-runner` (Haiku) lance les tests, `silent-failure-hunter` relit le diff, et un tableau Critère / Test montre que chaque critère a son test. Si tout est vert et qu'aucun cas d'arrêt n'apparaît (décision produit prise seul, écart avec le cadrage, migration, contrat d'API, constat grave), le lot est rapatrié seul avec un résumé court ; sinon tu relis et valides les commits. Pousser et déployer restent toujours à ta main.
6. Quand une consigne du plugin coince, l'agent note un papercut dans `~/.claude/didil-papercuts.md` : à relire pour corriger le plugin à la source.

Les agents du process ont leurs cas d'évaluation, et leurs résultats (avec et sans eux quand c'est mesurable) : `evals/`.

## Suivre plusieurs sessions

Chaque session Claude Code écrit son état dans `~/.claude/didil-sessions/` (projet, branche, en cours ou en attente, dernière question). `/adil:sessions` ouvre http://localhost:4747 : les sessions qui attendent une réponse en haut, rafraîchi toutes les 2 secondes, avec le nombre d'attentes dans le titre de l'onglet.

Problème connu : la notification Windows lancée par le hook n'apparaît pas (cause non vérifiée).

## Avant de pousser

```
node --test "scripts/*.test.js"
node scripts/validate-plugin.js
```

Le validateur vérifie les en-têtes des skills et agents, les modèles et le format de version.

## Dérogations

Une règle du projet l'emporte sur le socle ; Claude signale l'écart.
