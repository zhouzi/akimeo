# Akimeo

Ce dépôt est un miroir en lecture seule des briques publiques d'**Akimeo** :
des calculs fiscaux et sociaux de base, et les données réglementaires qui les
alimentent. Il est mis à jour automatiquement.

Ce code est ouvert par souci de transparence : un chiffre doit pouvoir
s'auditer jusqu'à la règle qui l'établit. Il est fourni tel quel, sans support
ni stabilité d'API garantie.

Les paquets `@akimeo/*` se consomment depuis leurs sources : il n'y a rien à
construire.

```sh
nvm use
pnpm install
pnpm run typecheck
pnpm run test
```
