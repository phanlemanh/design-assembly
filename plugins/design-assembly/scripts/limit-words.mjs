// The codes of this plugin's limits are words the machine says to the machine (spec 0028,
// mechanism 7): a person reads a count, and `--limits` names them all for whoever works on the
// plugin. `--json` is left as it is. Every command that talks to a person passes its text here.
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const LIMITS = JSON.parse(
  readFileSync(path.join(PLUGIN, "references/limits.json"), "utf8"),
).limits;
export const LIMITS_FLAG = "--limits";
const escaped = (id) => id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Longest first, so a code that holds another is taken whole.
const CODES = new RegExp(
  `(?<![\\w-])(?:${[...LIMITS.map((limit) => limit.id)]
    .sort((a, b) => b.length - a.length)
    .map(escaped)
    .join("|")})(?![\\w-])`,
  "g",
);

// The line a report says of where it is blind: every code with --limits, else how many.
export function blindLine(what, ids, file, shown) {
  if (shown) return `${what}: ${ids.join(", ")} (${file})`;
  return `${what}: ${ids.length} known limit(s) of the plugin; ${LIMITS_FLAG} names them`;
}

// A text with each code of a limit said as words, unless the codes are asked for.
export function limitWords(text, shown) {
  if (shown) return text;
  return text.replace(CODES, "a known limit of the plugin");
}

// Whether this call names the codes: the flag on the command line of the process.
export const limitsShown = () => process.argv.includes(LIMITS_FLAG);

// The `finish` of a command that talks to a person, its text passed through limitWords.
export const speaking =
  (finish) =>
  ({ text, ...rest }) =>
    finish({ ...rest, text: limitWords(text ?? "", limitsShown()) });
