# app-socle

Skill Claude Code : socle commun des apps web de Gatomlo (Node + Express + SQLite natif, PWA vanilla, montage node-gateway/Infomaniak, tout en français).

## Installation

Pour toutes vos sessions (poste local) :

```bash
git clone https://github.com/Gatomlo/app-socle ~/.claude/skills/app-socle
```

Pour un seul projet : cloner dans `<projet>/.claude/skills/app-socle`.

Mise à jour : `git -C ~/.claude/skills/app-socle pull`.

Puis, dans Claude Code, demander par exemple « nouvelle app de suivi des dépenses » : le skill se déclenche et pose ses questions initiales.

## Contenu
`SKILL.md` (workflow), `scripts/` (scaffold, add-module, make-icons, audit, selftest), `templates/`, `variants/multi/`, `modules/`, `references/`.

Après toute modification : `node scripts/selftest.js`.
