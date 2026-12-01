// The hook that asks for the brief before a screen is built or changed (specification 0010; limit
// brief-run-before-building-unheld): before an edit of a file that draws a screen of the ledger of
// screens, it stops the edit when the brief of that screen was not read within a working day, and
// says the call that reads it. A file that draws no one screen (a shared component, a stylesheet), a
// tool that is not an edit, a folder with no ledger of screens, and input it cannot read are let
// through: it never stops what it cannot place. No model, no network; the brief's mark is a file
// outside the repository (brief-marks.mjs).
// Usage, as a PreToolUse hook: node brief-first.mjs --hook, the hook's input on stdin.
// Exit: 0 let the edit go on; 2 stop it, the reason on stderr for the agent.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { argv, exit, stderr, stdin } from "node:process";
import { fileURLToPath } from "node:url";

import { screensOf } from "../templates/tools/design-assembly/affected.mjs";
import { briefFresh } from "./brief-marks.mjs";

const BRIEF = path.join(path.dirname(fileURLToPath(import.meta.url)), "brief.mjs");
const EDITS = new Set(["Edit", "Write", "MultiEdit", "NotebookEdit"]);

// The repository a file is in: the nearest folder above it that holds the tool data.
function rootOf(file) {
  let dir = path.dirname(file);
  for (;;) {
    if (existsSync(path.join(dir, "design/theme.json"))) return dir;
    const up = path.dirname(dir);
    if (up === dir) return null;
    dir = up;
  }
}

// The screens whose own page is `file`, by their ids; none where nothing can be read.
export function screensDrawnBy(root, file) {
  const relative = path.relative(root, file).split(path.sep).join("/");
  const { screens } = screensOf(root);
  if (!Array.isArray(screens)) return [];
  return screens.filter((screen) => screen.pages.includes(relative)).map((screen) => screen.id);
}

// Why the edit waits for a brief, or null.
export function waitsForBrief(input, now = Date.now()) {
  if (!EDITS.has(input?.tool_name)) return null;
  const given = input?.tool_input?.file_path ?? input?.tool_input?.notebook_path;
  if (typeof given !== "string" || given === "") return null;
  const file = path.resolve(input.cwd ?? "", given);
  // Only a file of source can draw a screen: anything else is let go before the ledger is read.
  if (!/\.(jsx?|tsx?|mjs|vue|svelte|astro)$/.test(file)) return null;
  const root = rootOf(file);
  if (root === null) return null;
  const unread = screensDrawnBy(root, file).filter((screen) => !briefFresh(root, screen, now));
  if (unread.length === 0) return null;
  const calls = unread.map((screen) => `node ${BRIEF} ${screen} --target ${root}`);
  return `${path.relative(root, file)} draws the screen ${unread.join(", ")}: read its brief before you build or change it (the rules page asks for it), then edit again:\n${calls.map((call) => `  ${call}`).join("\n")}`;
}

function readInput() {
  try {
    return JSON.parse(readFileSync(stdin.fd, "utf8"));
  } catch {
    return null;
  }
}

if (
  argv[1] &&
  path.resolve(argv[1]) === fileURLToPath(import.meta.url) &&
  argv.includes("--hook")
) {
  let why;
  try {
    why = waitsForBrief(readInput());
  } catch {
    why = null;
  }
  if (why) {
    stderr.write(`design-assembly: ${why}\n`);
    exit(2);
  }
  exit(0);
}
