import { spawn } from "node:child_process";
import * as path from "node:path";

export type CompressResult =
  | { ok: true; stdout: string; stderr: string }
  | { ok: false; code: number | null; stdout: string; stderr: string };

export function runCavemanCompress(
  repoRoot: string,
  absoluteFilePath: string,
  pythonPath: string
): Promise<CompressResult> {
  const cwd = path.join(repoRoot, "caveman-compress");
  return new Promise((resolve) => {
    const proc = spawn(pythonPath, ["-m", "scripts", absoluteFilePath], {
      cwd,
      env: { ...process.env },
      stdio: ["ignore", "pipe", "pipe"]
    });
    let stdout = "";
    let stderr = "";
    proc.stdout?.on("data", (c: Buffer) => {
      stdout += c.toString();
    });
    proc.stderr?.on("data", (c: Buffer) => {
      stderr += c.toString();
    });
    proc.on("error", (err: NodeJS.ErrnoException) => {
      resolve({ ok: false, code: null, stdout, stderr: `${stderr}\n${err.message}` });
    });
    proc.on("close", (code) => {
      if (code === 0) {
        resolve({ ok: true, stdout, stderr });
      } else {
        resolve({ ok: false, code, stdout, stderr });
      }
    });
  });
}
