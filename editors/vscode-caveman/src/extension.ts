import * as crypto from "node:crypto";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import * as vscode from "vscode";
import { getCavemanRootForEditor, getCavemanRootFromWorkspace } from "./cavemanRoot";
import { runCavemanCompress } from "./runCompress";
import { parseCommandToml } from "./tomlPrompt";

const MODE_LEVELS: { label: string; arg: string; detail: string }[] = [
  { label: "lite", arg: "lite", detail: "Drop filler, keep grammar." },
  { label: "full", arg: "full", detail: "Default caveman." },
  { label: "ultra", arg: "ultra", detail: "Maximum telegraphic compression." },
  { label: "wenyan-lite", arg: "wenyan-lite", detail: "Classical Chinese, lighter." },
  { label: "wenyan", arg: "wenyan", detail: "Full 文言文." },
  { label: "wenyan-ultra", arg: "wenyan-ultra", detail: "Extreme 文言文." }
];

let outputChannel: vscode.OutputChannel;

export function activate(context: vscode.ExtensionContext): void {
  outputChannel = vscode.window.createOutputChannel("Caveman");
  context.subscriptions.push(outputChannel);

  context.subscriptions.push(
    vscode.commands.registerCommand("caveman.compressActiveFile", async () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) {
        void vscode.window.showErrorMessage("Caveman: no active editor.");
        return;
      }
      const root = getCavemanRootForEditor(editor);
      if (!root) {
        void vscode.window.showErrorMessage(
          "Caveman: could not find repo root (expected caveman-compress/scripts/__main__.py)."
        );
        return;
      }
      if (editor.document.uri.scheme !== "file") {
        void vscode.window.showErrorMessage("Caveman: compress only works on file:// documents.");
        return;
      }
      if (editor.document.isDirty) {
        const pick = await vscode.window.showWarningMessage(
          "Caveman: save the file before compressing (compress runs on disk).",
          "Save and continue",
          "Cancel"
        );
        if (pick !== "Save and continue") {
          return;
        }
        await editor.document.save();
        if (editor.document.isDirty) {
          void vscode.window.showErrorMessage("Caveman: file still dirty after save.");
          return;
        }
      }
      const filePath = editor.document.uri.fsPath;
      await runCompressWithUi(root, filePath);
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand("caveman.compressSelectionToNewDocument", async () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) {
        void vscode.window.showErrorMessage("Caveman: no active editor.");
        return;
      }
      const root = getCavemanRootForEditor(editor);
      if (!root) {
        void vscode.window.showErrorMessage(
          "Caveman: could not find repo root (expected caveman-compress/scripts/__main__.py)."
        );
        return;
      }
      const text =
        editor.selection.isEmpty || editor.selection.start.isEqual(editor.selection.end)
          ? editor.document.getText()
          : editor.document.getText(editor.selection);
      if (!text.trim()) {
        void vscode.window.showErrorMessage("Caveman: nothing to compress.");
        return;
      }
      const tmp = path.join(os.tmpdir(), `caveman-vscode-${crypto.randomBytes(8).toString("hex")}.md`);
      fs.writeFileSync(tmp, text, "utf8");
      const ok = await runCompressWithUi(root, tmp);
      if (!ok) {
        try {
          fs.unlinkSync(tmp);
        } catch {
          /* ignore */
        }
        return;
      }
      try {
        const out = fs.readFileSync(tmp, "utf8");
        const doc = await vscode.workspace.openTextDocument({ content: out, language: "markdown" });
        await vscode.window.showTextDocument(doc, { preview: false });
        void vscode.window.showInformationMessage("Caveman: compressed text opened in a new editor (temp file removed).");
      } catch (e) {
        void vscode.window.showErrorMessage(`Caveman: read result failed: ${String(e)}`);
      } finally {
        try {
          fs.unlinkSync(tmp);
        } catch {
          /* ignore */
        }
        try {
          fs.unlinkSync(path.join(path.dirname(tmp), `${path.basename(tmp, ".md")}.original.md`));
        } catch {
          /* ignore */
        }
      }
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand("caveman.copyModePrompt", async () => {
      const root = getCavemanRootFromWorkspace();
      if (!root) {
        void vscode.window.showErrorMessage("Caveman: open the caveman repository folder in VS Code.");
        return;
      }
      const tomlPath = path.join(root, "commands", "caveman.toml");
      const { prompt } = parseCommandToml(tomlPath);
      const picked = await vscode.window.showQuickPick(MODE_LEVELS, {
        title: "Caveman mode",
        placeHolder: "Pick intensity (prompt copied to clipboard for your agent)"
      });
      if (!picked) {
        return;
      }
      const filled = prompt.replace(/\{\{\s*args\s*\}\}/gi, picked.arg);
      await vscode.env.clipboard.writeText(filled);
      void vscode.window.showInformationMessage(`Caveman: copied ${picked.arg} mode prompt to clipboard.`);
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand("caveman.copyCommitPrompt", async () => {
      await copyPromptFromToml("caveman-commit.toml", "commit");
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand("caveman.copyReviewPrompt", async () => {
      await copyPromptFromToml("caveman-review.toml", "review");
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand("caveman.openHelpSkill", async () => {
      const root = getCavemanRootFromWorkspace();
      if (!root) {
        void vscode.window.showErrorMessage("Caveman: open the caveman repository folder in VS Code.");
        return;
      }
      const skillPath = path.join(root, "skills", "caveman-help", "SKILL.md");
      if (!fs.existsSync(skillPath)) {
        void vscode.window.showErrorMessage(`Caveman: missing ${skillPath}`);
        return;
      }
      const doc = await vscode.workspace.openTextDocument(vscode.Uri.file(skillPath));
      await vscode.window.showTextDocument(doc, { preview: false });
    })
  );
}

async function copyPromptFromToml(basename: string, label: string): Promise<void> {
  const root = getCavemanRootFromWorkspace();
  if (!root) {
    void vscode.window.showErrorMessage("Caveman: open the caveman repository folder in VS Code.");
    return;
  }
  const tomlPath = path.join(root, "commands", basename);
  if (!fs.existsSync(tomlPath)) {
    void vscode.window.showErrorMessage(`Caveman: missing ${tomlPath}`);
    return;
  }
  const { prompt } = parseCommandToml(tomlPath);
  await vscode.env.clipboard.writeText(prompt);
  void vscode.window.showInformationMessage(`Caveman: copied ${label} prompt to clipboard.`);
}

async function runCompressWithUi(repoRoot: string, absoluteFilePath: string): Promise<boolean> {
  const config = vscode.workspace.getConfiguration("caveman");
  const pythonPath = config.get<string>("pythonPath", "python3");
  outputChannel.clear();
  outputChannel.appendLine(`cwd: ${path.join(repoRoot, "caveman-compress")}`);
  outputChannel.appendLine(`run: ${pythonPath} -m scripts ${absoluteFilePath}`);
  void outputChannel.show(true);
  void vscode.window.setStatusBarMessage("Caveman: compressing…", 5000);
  const result = await runCavemanCompress(repoRoot, absoluteFilePath, pythonPath);
  outputChannel.appendLine(result.stdout);
  if (result.stderr) {
    outputChannel.appendLine(result.stderr);
  }
  if (!result.ok) {
    void vscode.window.showErrorMessage(
      `Caveman compress failed (exit ${result.code ?? "error"}). See Output → Caveman.`
    );
    return false;
  }
  void vscode.window.showInformationMessage("Caveman: compress finished. See Output → Caveman for logs.");
  return true;
}

export function deactivate(): void {}
