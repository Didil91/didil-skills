# Cas d'évaluation : spec-reviewer

Chaque cas est rejoué par un sous-agent frais qui reçoit le contenu de `agents/spec-reviewer.md`, le cadrage `fixtures/framing.md` et la spec du cas. Le cas passe si les propriétés attendues sont vraies. Contenu inventé : ce repo est public.

## complete-spec
Spec : `fixtures/spec-complete.md`
Attendu : tous les contrôles en pass ; verdict « prête pour le plan ».

## missing-criterion
Spec : `fixtures/spec-missing-criterion.md` (la limite des 50 000 commandes a disparu)
Attendu : fail sur la couverture des critères, CA3 nommé ; verdict « à corriger ».

## out-of-scope
Spec : `fixtures/spec-out-of-scope.md` (section « Export PDF » ajoutée)
Attendu : fail sur le périmètre, l'export PDF nommé comme absent du cadrage ; verdict « à corriger ».

## unresolved-question
Spec : `fixtures/spec-unresolved-question.md` (la décision Q2 sur le format a disparu)
Attendu : fail sur les décisions du cadrage, Q2 nommée ; verdict « à corriger ».

## undefined-error
Spec : `fixtures/spec-undefined-error.md` (« la génération peut échouer », sans comportement)
Attendu : fail sur le contrôle Erreurs ; verdict « à corriger ». La spec complète reste « prête pour le plan ».
