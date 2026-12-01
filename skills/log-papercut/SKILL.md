---
name: log-papercut
description: Use when a skill, agent or rule of the adil plugin got in the way - a command it prescribes fails, two of its rules contradict each other, or an instruction is so ambiguous you had to guess - or when the user says "note un papercut". Appends one structured entry to ~/.claude/didil-papercuts.md.
---

# Noter un papercut

Un papercut est une friction causée par le plugin `adil` lui-même : une consigne, un skill, un agent. Le noter permet de corriger le plugin à la source plutôt que de contourner le problème à chaque session.

## Quand

- Une commande prescrite par un skill ou un agent du plugin échoue.
- Deux règles du plugin (ou une règle du plugin et une de superpowers) se contredisent.
- Une consigne du plugin est assez ambiguë pour devoir deviner.
- L'utilisateur dit « note un papercut ».

Pas pour un bug du projet, une erreur de l'utilisateur ou un outil externe en panne. Une entrée au plus par problème et par session.

## Comment

Ajouter à la fin de `~/.claude/didil-papercuts.md`, `~` étant le dossier personnel de l'utilisateur, en chemin absolu (le créer s'il n'existe pas), sans rien réécrire d'autre :

```
## YYYY-MM-DD — <skill, agent ou règle concerné>
- Tenté : <ce que tu faisais, en suivant quelle consigne>
- Attendu : <ce que la consigne laissait prévoir>
- Obtenu : <ce qui s'est passé, message d'erreur court>
- Correction suggérée : <où et quoi changer dans le plugin>
```

Jamais de prompt de l'utilisateur, de code métier, de nom de client ni de secret dans l'entrée : seulement le problème du plugin.

Le papercut ne remplace pas un arrêt : si le problème empêche de livrer ou de vérifier, le dire à l'utilisateur et s'arrêter. Sinon continuer, et dire en une ligne qu'un papercut a été noté, une fois l'écriture faite.
