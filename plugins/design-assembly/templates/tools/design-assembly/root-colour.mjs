// The root colour line, and when the wall takes a new one from the owner's answer (spec 0033,
// M11). The wall (owner-calls) holds a branch that changes the root colour line until the owner
// answers for that very line. The guide does not write the colour the owner gave: it writes the
// primary it solves from it, moved until it reaches the contrast of the conformance level. So the
// wall also takes a changed line where all three of these hold:
//   1. the row of the decision ledger source-color carries an answer of the owner that stands, kept
//      or a value, through the channel of answers (no word of design/answers/ is missing for it),
//      and the colour its note is about (`about source_color H`) is the source colour the
//      blueprint and the theme hold on this branch, one #rrggbb;
//   2. every other input of the solving is the owner's answer on this branch, or as the main branch
//      has it: the conformance level changed only with its row answered for that very value through
//      the channel; the share of the primary on hover, the neutral family and the backgrounds the
//      stylesheet declares outside the plugin's block as the main branch has them; and the copy of
//      the tool that solves, as the main branch has it;
//   3. the root colour line is what the theme of this tool solves from those inputs, on the
//      stylesheet the check `generated` reads, its imports put in place, with no typeface: a fault
//      of a font is said under its own row, never here.
// Anything else is the wall as before: a question to the owner for the colour written.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { parseLedger, TOOL } from "./ledger.mjs";
import { loadStyles } from "./styles.mjs";
import { buildTheme, readVariable, renderBlock, withoutBlock } from "./theme.mjs";
import { STAMP, UNCONFIRMED } from "./waiting.mjs";

// The root colour line of a stylesheet: the value of the last --primary declared in a top-level
// :root block, as written, its spaces made one. Null when there is none.
export function rootColour(css) {
  let value = null;
  for (const block of String(css ?? "").matchAll(/(?:^|\n)\s*:root\s*\{([^}]*)\}/g)) {
    for (const line of block[1].matchAll(/--primary\s*:\s*([^;]+);/g)) {
      value = line[1].replace(/\s+/g, " ").trim();
    }
  }
  return value;
}

const THEME = "design/theme.json";
const BLUEPRINT = "design/blueprint.json";
const COLOUR = /^#[0-9a-f]{6}$/i;
// The inputs of the solving the owner answers on the decision sheet: the row of the ledger that
// carries the answer, and the choice of the blueprint it gives.
const ANSWERED = {
  sourceColor: { row: "source-color", layer: "foundations", key: "source_color" },
  conformanceLevel: { row: "conformance-level", layer: "context", key: "conformance_level" },
};
// The inputs of the solving nobody answers there: as the main branch has them.
const UNANSWERED = ["primaryHover", "neutralFamily"];
// The backgrounds the theme reads from the stylesheet, by their selectors.
const GROUNDS = [":root", ".dark"];
// The files of the tool that solve the primary, beside the check.
const SOLVING = ["theme.mjs", "color.mjs", "color-formulas.mjs"];
const TOOL_FOLDER = path.posix.dirname(TOOL.slice("tool:".length));
const FONT_INPUTS = ["textFont", "headingFont"];
// What a note says its row is about, last before the owner's mark.
const ABOUT = /(?:^|; )about (\S+) (.*)$/;

const parsed = (text) => {
  try {
    return JSON.parse(text ?? "null");
  } catch {
    return null;
  }
};
const same = (one, other) => JSON.stringify(one ?? null) === JSON.stringify(other ?? null);

// The root colour line where the branch left the main one and now, and whether the line now is the
// colour solved from the owner's answer (`owners`, the three conditions above). `answers` is how
// the gate judged the owner's words on this branch (judgeAnswers).
export function rootColourFacts({ root, stylesheet, ledger, atBase, answers }) {
  const read = (file) =>
    existsSync(path.join(root, file)) ? readFileSync(path.join(root, file), "utf8") : null;
  const base = rootColour(atBase(stylesheet));
  const now = rootColour(read(stylesheet));
  if (base === now || now === null) return { base, now };
  let owners;
  try {
    owners = solvedFromAnswers({ root, read, atBase, stylesheet, ledger, answers });
  } catch {
    // A file git cannot read at the base, or a theme that cannot be solved: the wall as before.
    owners = false;
  }
  return { base, now, owners };
}

// Whether the owner's answer on a row holds the value of its choice: a kept or valued answer that
// stands, through the channel, about that value.
function answerHolds(row, key, value, unmatched) {
  const note = String(row?.note ?? "");
  const stamped = STAMP.exec(note);
  if (!stamped || UNCONFIRMED.test(note) || stamped[1] === "refused") return false;
  if (unmatched.includes(`decision:${row.id}`)) return false;
  const about = ABOUT.exec(note.slice(0, stamped.index));
  if (about?.[1] !== key || about[2] !== value) return false;
  const words = String(stamped[4] ?? "").trim();
  return stamped[1] === "confirmed" || words.toLowerCase() === value.toLowerCase();
}

function solvedFromAnswers({ root, read, atBase, stylesheet, ledger, answers }) {
  const inputs = parsed(read(THEME))?.inputs;
  const before = parsed(atBase(THEME))?.inputs ?? {};
  const blueprint = parsed(read(BLUEPRINT));
  const rows = parseLedger(read(ledger) ?? "");
  const unmatched = answers?.unmatched ?? [];
  if (!inputs) return false;
  const held = (input) => {
    const { row, layer, key } = ANSWERED[input];
    const value = blueprint?.layers?.[layer]?.choice?.[key];
    const found = rows.find((item) => String(item.id) === row);
    return (
      typeof value === "string" &&
      value === inputs[input] &&
      answerHolds(found, key, value, unmatched)
    );
  };
  // 1. The source colour stands on the owner's answer.
  if (!COLOUR.test(String(inputs.sourceColor)) || !held("sourceColor")) return false;
  // 2. Every other input is the owner's answer here, or as the main branch has it.
  const inputsMoved = Object.keys(ANSWERED).some(
    (input) => !same(inputs[input], before[input]) && !held(input),
  );
  if (inputsMoved || UNANSWERED.some((input) => !same(inputs[input], before[input]))) return false;
  const css = loadStyles(root, stylesheet).css;
  // The stylesheet at the base, its imports read there too: every file git has at the base.
  const atBaseFiles = new Proxy({}, { get: (_, file) => atBase(String(file)) ?? "" });
  const cssBefore = loadStyles(root, stylesheet, atBaseFiles).css;
  const ground = (text, scope) => readVariable(withoutBlock(text), scope, "--background");
  if (GROUNDS.some((scope) => ground(css, scope) !== ground(cssBefore, scope))) return false;
  const tool = (file) => path.posix.join(TOOL_FOLDER, file);
  if (SOLVING.some((file) => read(tool(file)) !== atBase(tool(file)))) return false;
  // 3. The line is what the tool solves from them, with no typeface.
  const colours = Object.fromEntries(
    Object.entries(inputs).filter(([key]) => !FONT_INPUTS.includes(key)),
  );
  return rootColour(renderBlock(buildTheme(colours, css))) === rootColour(read(stylesheet));
}
