# Caveman — VS Code extension (workspace)

This folder is a minimal VS Code extension meant to be developed and packaged **from a clone of the Caveman repository**. It reads `commands/*.toml` and runs `caveman-compress` the same way the upstream skill describes.

## Requirements

- **Workspace:** open the **repository root** (the folder that contains `caveman-compress/`).
- **Compress:** `caveman-compress` calls the **Anthropic API** (`ANTHROPIC_API_KEY`) or the **`claude` CLI** on your machine. Without one of these, compress commands fail.
- **Python:** `python3` on `PATH`, with `caveman-compress` dependencies installed if you use the API path (see root `README.md` / `caveman-compress`).

## Local run

From repo root:

```bash
cd editors/vscode-caveman && npm install && npm run compile
```

In VS Code: **Run and Debug** → **Caveman VS Code extension**. A new window opens with this extension loaded; open the same caveman folder there to use the commands.

## Package VSIX (maintainer / release)

```bash
cd editors/vscode-caveman && npm install && npm run package
```

Before publishing to the Marketplace, set a real `publisher` in `package.json` and follow [Publishing Extensions](https://code.visualstudio.com/api/working-with-extensions/publishing-extension).

## Commands

| Command | Behavior |
|---------|----------|
| **Caveman: Compress Active File** | Runs `python3 -m scripts <file>` with `cwd` = `caveman-compress`. Saves the file first if dirty. |
| **Caveman: Compress Selection** | Writes selection (or whole document) to a temp `.md`, compresses, opens result in a new editor, deletes temp artifacts. |
| **Caveman: Copy Mode Prompt** | Quick pick `lite` / `full` / `ultra` / `wenyan-*`, substitutes `{{args}}` in `commands/caveman.toml`, copies to clipboard. |
| **Caveman: Copy Commit Message Prompt** | Copies `commands/caveman-commit.toml` `prompt`. |
| **Caveman: Copy Code Review Prompt** | Copies `commands/caveman-review.toml` `prompt`. |
| **Caveman: Open caveman-help SKILL** | Opens `skills/caveman-help/SKILL.md`. |

## Settings

- `caveman.pythonPath` — default `python3`.

## Upstream issue (copy-paste)

Use this body when opening an issue on `JuliusBrussee/caveman`:

**Title:** VS Code extension in-repo (`editors/vscode-caveman`)

**Body:**

> This proposes merging a small VS Code extension under `editors/vscode-caveman/` that:
>
> 1. Runs existing `caveman-compress` (`python3 -m scripts <path>` from `caveman-compress/`) for the active file or a temp file for selection.
> 2. Copies agent prompts from `commands/caveman.toml`, `caveman-commit.toml`, and `caveman-review.toml` (same source as Gemini CLI commands) so Cursor/VS Code users can paste into chat without slash commands.
> 3. Documents Anthropic API / `claude` CLI requirements for compress (unchanged from upstream behavior).
>
> **Publishing:** Please publish under your Marketplace/Open VSX publisher when ready; the PR uses a placeholder `publisher` in `package.json` for local VSIX only.
>
> **Maintenance:** Happy to help triage extension-specific issues on the fork after merge if useful.
