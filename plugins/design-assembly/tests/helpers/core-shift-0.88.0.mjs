// Covers 0.90.0, 0.91.0 and 0.92.0 too (slices 16.3b, 16.3c and 16.3d), under its old name.
// The one allowance the recordings of older versions get for item 16.1 (plugin 0.88.0): outside
// standards became sources, so page-layouts and component-level became core and the count of core
// decisions moved from 40 to 42; slice 16.3b (plugin 0.90.0) added button-verbs-by-task and
// way-back, each seen in two sources, so it moved on to 44; slice 16.3c (plugin 0.91.0) added
// errors-after-input, submit-not-disabled and commit-place-by-container, so it moved on to 47;
// slice 16.3d (plugin 0.92.0) added one-save-per-entity, held by the structure ledger, and three
// judgement decisions seen in outside standards (leave-unsaved-asks, child-saved-with-parent,
// actions-follow-record-state), so 51.
// `beforeCoreShift` takes what a command prints now and gives back
// what it printed before that shift: the line of each of the eleven decisions leaves, the count of
// the tier it sat in goes down by one for each, and 51 core decisions read 40. Anything else that moved stays, so a recording
// still turns red on it. The shift holds only while the standard has exactly 51 core decisions.
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const STANDARD = JSON.parse(
  readFileSync(path.join(PLUGIN, "references/standard-decisions.json"), "utf8"),
);

export const CORE_SHIFT = {
  version: "0.88.0",
  from: 40,
  to: 51,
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
  ],
  why: "outside standards became sources of the standard decisions (spec 0021, item 16.1), and slices 16.3b, 16.3c and 16.3d added nine standard decisions seen in two sources",
};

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
const TIER_COUNT = /^(\s+\d+ of )(\d+)( core decisions answered)$/;
const ROW = /^\s+\S.*?\s([a-z0-9-]+): .*$/;

export function beforeCoreShift(text) {
  if (typeof text !== "string" || coreCount() !== CORE_SHIFT.to) return text;
  const kept = [];
  let count = -1;
  let rows = [];
  for (const line of text.split("\n")) {
    const gained = GAINED.find(({ pattern }) => pattern.test(line));
    // The count above it is lowered only when every row read under that count is of the same tier.
    if (gained && count >= 0 && rows.every((id) => tierOf(id) === tierOf(gained.id))) {
      const [, head, n, tail] = kept[count].match(TIER_COUNT);
      kept[count] = `${head}${Number(n) - 1}${tail}`;
      continue;
    }
    if (TIER_COUNT.test(line)) {
      count = kept.length;
      rows = [];
    } else if (count >= 0) {
      const id = line.match(ROW)?.[1];
      if (id && tierOf(id)) rows.push(id);
    }
    kept.push(line);
  }
  return kept
    .join("\n")
    .replace(
      new RegExp(`(\\d+) of ${CORE_SHIFT.to} core decisions`, "g"),
      `$1 of ${CORE_SHIFT.from} core decisions`,
    );
}
