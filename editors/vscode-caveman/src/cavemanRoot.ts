import * as fs from "node:fs";
import * as path from "node:path";
import * as vscode from "vscode";

const MARKER = path.join("caveman-compress", "scripts", "__main__.py");

export function findCavemanRoot(startDir: string | undefined): string | undefined {
  if (!startDir) {
    return undefined;
  }
  let dir = path.resolve(startDir);
  const root = path.parse(dir).root;
  while (true) {
    const candidate = path.join(dir, MARKER);
    if (fs.existsSync(candidate)) {
      return dir;
    }
    if (dir === root) {
      return undefined;
    }
    dir = path.dirname(dir);
  }
}

export function getCavemanRootFromWorkspace(): string | undefined {
  const folders = vscode.workspace.workspaceFolders;
  if (!folders?.length) {
    return undefined;
  }
  for (const f of folders) {
    const hit = findCavemanRoot(f.uri.fsPath);
    if (hit) {
      return hit;
    }
  }
  return undefined;
}

export function getCavemanRootForEditor(editor: vscode.TextEditor): string | undefined {
  const fromDoc = editor.document.uri.scheme === "file" ? path.dirname(editor.document.uri.fsPath) : undefined;
  return findCavemanRoot(fromDoc) ?? getCavemanRootFromWorkspace();
}
