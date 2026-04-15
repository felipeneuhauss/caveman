# Contributing

Improvements to the SKILL.md prompt are welcome — open a PR with before/after examples showing the change.

## How

1. Fork repo
2. Edit `skills/caveman/SKILL.md` — this is the only copy you need to touch
3. Open PR with:
   - **Before:** what caveman say now
   - **After:** what caveman say with change
   - One sentence why change better

> **Note:** `caveman/SKILL.md`, `plugins/caveman/skills/caveman/SKILL.md`, `.cursor/skills/caveman/SKILL.md`, and `caveman.skill` are auto-synced by CI after merge. Do not edit them directly.
> 
> **Note on compress skill:** If you are modifying the compress skill, edit `caveman-compress/SKILL.md` or `caveman-compress/scripts/`. CI will automatically sync these changes to `skills/compress/` and `plugins/caveman/skills/compress/`.

Small focused change > big rewrite. Caveman like simple.

## VS Code extension

The editor extension lives in [`editors/vscode-caveman/`](editors/vscode-caveman/). Change TypeScript, `package.json`, and that folder’s `README.md` there. Do not hand-edit CI-synced SKILL copies to wire the extension.

## Ideas

See [issues labeled `good first issue`](../../issues?q=label%3A%22good+first+issue%22) for starter tasks.
