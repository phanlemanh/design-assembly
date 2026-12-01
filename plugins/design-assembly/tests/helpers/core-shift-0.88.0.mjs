// Covers 0.90.0 to 0.94.0 too (slices 16.3b, 16.3c, 16.3d and the candidates read on 2026-12-01),
// under its old name.
// The one allowance the recordings of older versions get for item 16.1 (plugin 0.88.0): outside
// standards became sources, so page-layouts and component-level became core and the count of core
// decisions moved from 40 to 42; slice 16.3b (plugin 0.90.0) added button-verbs-by-task and
// way-back, each seen in two sources, so it moved on to 44; slice 16.3c (plugin 0.91.0) added
// errors-after-input, submit-not-disabled and commit-place-by-container, so it moved on to 47;
// slice 16.3d (plugin 0.92.0) added one-save-per-entity, held by the structure ledger, and three
// judgement decisions seen in outside standards (leave-unsaved-asks, child-saved-with-parent,
// actions-follow-record-state), so 51; plugin 0.94.0 gave nineteen candidates an outside page read
// on 2026-12-01 (docs/trials/candidate-decisions-read-against-outside-standards.md), so 70.
// `beforeCoreShift` takes what a command prints now and gives back what it printed before that
// shift. A gained decision with no row leaves its line, and the count of its tier goes down by one.
// Some of the nineteen were candidates the older ledgers already answered: given the repository
// (or the answered gained decisions with their states), each answered one leaves the core counts
// it now sits in, and goes back to the line of what the ledger answers beyond the core. 70 core
// decisions read 40. Anything else that moved stays, so a recording still turns red on it. The
// shift holds only while the standard has exactly 70 core decisions.
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { audit } from "../../scripts/audit.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const STANDARD = JSON.parse(
  readFileSync(path.join(PLUGIN, "references/standard-decisions.json"), "utf8"),
);

export const CORE_SHIFT = {
  version: "0.88.0",
  from: 40,
  to: 70,
  gained: [
    "page-layouts",
    "component-level",
    "button-verbs-by-task",
    "way-back",
    "errors-after-input",
    "submit-not-disabled",
    "commit-place-by-container",
    "one-save-per-entity",
    "leave-unsaved-asks",
    "child-saved-with-parent",
    "actions-follow-record-state",
    "tonal-palette",
    "type-scale-values",
    "spacing-values",
    "radius-value",
    "typeface",
    "motion",
    "theme-modes",
    "status-tone",
    "icons",
    "read-only-cell",
    "search-filter-pagination",
    "feedback-by-delay",
    "empty-state-actions",
    "focus-after-action",
    "paste-login-code",
    "navigation-in-frame",
    "mobile-navigation",
    "focus-not-obscured",
    "web-vitals",
  ],
  why: "outside standards became sources of the standard decisions (spec 0021, item 16.1), slices 16.3b, 16.3c and 16.3d added nine standard decisions seen in two sources, and outside pages read on 2026-12-01 made nineteen candidates core",
};

const ANSWERED = ["held", "claimed", "recorded"];

export const coreCount = (standard = STANDARD) =>
  standard.decisions.filter((decision) => decision.sources.length >= 2).length;

const tierOf = (id) => {
  const decision = STANDARD.decisions.find((item) => item.id === id);
  return decision && (decision.tier ?? STANDARD.layers[decision.layer].tier);
};
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Only a line that says the decision has no row: a held, claimed or recorded one is never swallowed.
const lineOf = (id) => {
  const { question } = STANDARD.decisions.find((decision) => decision.id === id);
  return { id, pattern: new RegExp(`^\\s+no row\\s+${id}: ${escape(question)}$`) };
};
const GAINED = CORE_SHIFT.gained.map(lineOf);
const TIER_COUNT = /^(\s+)(\d+) of (\d+)( core decisions answered)$/;
const TIER_HEAD = /^ {2}([a-z-]+): /;
const ROW = /^\s+\S.*?\s([a-z0-9-]+): .*$/;
const BREAKDOWN = /\((\d+) held and re-run here, (\d+) claimed and not re-run, (\d+) recorded\)/;
const STATUS_CORE = /core decisions: (\d+) held and re-run here, (\d+) claimed and not re-run/;
const BEYOND =
  /^ {2}beyond the core, the ledger also answers: (\d+) held, (\d+) claimed, (\d+) recorded \((.*)\)$/;
const ORDER = STANDARD.decisions.map((decision) => decision.id);

// The gained decisions the repository's ledger answers today, each with how: held, claimed or
// recorded, as the audit of this version reads them.
export function answeredGained(dir) {
  return audit(dir)
    .decisions.filter((d) => CORE_SHIFT.gained.includes(d.id) && ANSWERED.includes(d.state))
    .map((d) => ({ id: d.id, state: d.state }));
}

const tally = (answered) => ({
  all: answered.length,
  held: answered.filter((a) => a.state === "held").length,
  claimed: answered.filter((a) => a.state === "claimed").length,
  recorded: answered.filter((a) => a.state === "recorded").length,
});

// The line of what the ledger answers beyond the core, with the answered gained decisions back in it.
function beyondLine(line, answered) {
  const t = tally(answered);
  const [held, claimed, recorded, ids] = line ? line.match(BEYOND).slice(1) : ["0", "0", "0", ""];
  const all = [...(ids ? ids.split(", ") : []), ...answered.map((a) => a.id)].sort(
    (a, b) => ORDER.indexOf(a) - ORDER.indexOf(b),
  );
  return `  beyond the core, the ledger also answers: ${Number(held) + t.held} held, ${Number(claimed) + t.claimed} claimed, ${Number(recorded) + t.recorded} recorded (${all.join(", ")})`;
}

// `answered` is the repository the text was printed for, or the answered gained decisions with
// their states; without it, only the gained decisions with no row are taken back.
export function beforeCoreShift(text, answered = []) {
  if (typeof text !== "string" || coreCount() !== CORE_SHIFT.to) return text;
  const back = typeof answered === "string" ? answeredGained(answered) : answered;
  const t = tally(back);
  const kept = [];
  let count = -1;
  let rows = [];
  let tier = null;
  let coverageAt = -1;
  for (const line of text.split("\n")) {
    const gained = GAINED.find(({ pattern }) => pattern.test(line));
    // The count above it is lowered only when every row read under that count is of the same tier.
    if (gained && count >= 0 && rows.every((id) => tierOf(id) === tierOf(gained.id))) {
      const [, indent, n, of, tail] = kept[count].match(TIER_COUNT);
      kept[count] = `${indent}${n} of ${Number(of) - 1}${tail}`;
      continue;
    }
    if (TIER_HEAD.test(line)) tier = line.match(TIER_HEAD)[1];
    if (TIER_COUNT.test(line)) {
      const own = back.filter((a) => tierOf(a.id) === tier).length;
      const [, indent, n, of, tail] = line.match(TIER_COUNT);
      kept.push(`${indent}${Number(n) - own} of ${Number(of) - own}${tail}`);
      count = kept.length - 1;
      rows = [];
      continue;
    }
    if (count >= 0) {
      const id = line.match(ROW)?.[1];
      if (id && tierOf(id)) rows.push(id);
    }
    if (BEYOND.test(line) && t.all > 0) {
      kept.push(beyondLine(line, back));
      coverageAt = -1;
      continue;
    }
    const out = line
      .replace(
        BREAKDOWN,
        (_, h, c, r) =>
          `(${Number(h) - t.held} held and re-run here, ${Number(c) - t.claimed} claimed and not re-run, ${Number(r) - t.recorded} recorded)`,
      )
      .replace(
        STATUS_CORE,
        (_, h, c) =>
          `core decisions: ${Number(h) - t.held} held and re-run here, ${Number(c) - t.claimed} claimed and not re-run`,
      )
      .replace(
        new RegExp(`(\\d+) of ${CORE_SHIFT.to} core decisions`, "g"),
        (_, n) => `${Number(n) - t.all} of ${CORE_SHIFT.from} core decisions`,
      );
    kept.push(out);
    if (line.startsWith("coverage: ")) coverageAt = kept.length - 1;
    else if (coverageAt >= 0 && !line.startsWith("  core not complete")) {
      // No line beyond the core printed now: before the shift the answered gained ones made one.
      if (t.all > 0) kept.splice(kept.length - 1, 0, beyondLine(null, back));
      coverageAt = -1;
    }
  }
  return kept.join("\n");
}
