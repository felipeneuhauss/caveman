import * as fs from "node:fs";

export type ParsedCommandToml = {
  description: string;
  prompt: string;
};

export function parseCommandToml(filePath: string): ParsedCommandToml {
  const content = fs.readFileSync(filePath, "utf8");
  const description = matchStringField(content, "description");
  const prompt = matchStringField(content, "prompt");
  if (!prompt) {
    throw new Error(`Missing prompt in ${filePath}`);
  }
  return { description: description ?? "", prompt };
}

function matchStringField(content: string, key: string): string | undefined {
  const re = new RegExp(`^${key}\\s*=\\s*"([\\s\\S]*?)"\\s*$`, "m");
  const m = content.match(re);
  if (!m) {
    return undefined;
  }
  return unescapeTomlBasicString(m[1]);
}

function unescapeTomlBasicString(s: string): string {
  return s.replace(/\\"/g, '"').replace(/\\\\/g, "\\");
}
