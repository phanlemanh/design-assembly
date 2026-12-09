// The owner's answer on the decision sheet carried out, or said plainly not to be (spec 0033, work
// B; criteria 6 to 10, M7, M8). decide reads here which value an answer gives a choice of the
// blueprint and writes it there, with who answered and when; the audit and the status read here
// which rows the owner refused while the repository still holds what was refused.
//   - A value is carried out only where it is one value of the one choice the row takes from the
//     blueprint: one of the choice's values, as change --to takes them, or for the source colour
//     one colour #rrggbb, written one way, in small letters (M7). Words are never read as a value.
//   - A row is refused (M8) where the owner's last answer is a refusal, or words that read as no
//     value, for as long as the row is still the row refused: for a row taken from the blueprint,
//     the blueprint still holds the value the note's `about` names; for another row, the words
//     before the answer are still there, since the guide takes the answer away when it writes the
//     row again.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { screensOf } from "../templates/tools/design-assembly/affected.mjs";
import { readLedger } from "../templates/tools/design-assembly/ledger.mjs";
import { STAMP, UNCONFIRMED } from "../templates/tools/design-assembly/waiting.mjs";
import { ROW_CHOICES } from "./apply.mjs";
import { blueprintWithChoice } from "./change-decision.mjs";
import { principleOfRow } from "./principles.mjs";
import { VERSION } from "./stamp.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const LAYERS = JSON.parse(readFileSync(path.join(PLUGIN, "references/layers.json"), "utf8")).layers;
const BLUEPRINT = "design/blueprint.json";
// The one choice whose value is a colour of the owner's: no closed list of values.
const COLOUR_KEY = "source_color";
const COLOUR = /^#[0-9a-f]{6}$/i;
// What a note says its row is about, last before the owner's mark: `about <key> <value>`.
const ABOUT = /(?:^|; )about (\S+) (.*)$/;

// The one choice of the blueprint a row says, where its source is the blueprint alone and its id
// names the choice (as valueSaid of answered-rows.mjs reads it): the layer, the key, the choice as
// layers.json lists it and the value the blueprint holds now. Null for any other row.
export function rowChoice(blueprint, row) {
  if (String(row?.source ?? "") !== BLUEPRINT) return null;
  const key = String(row.id).replaceAll("-", "_");
  const layer = LAYERS.find((item) => (item.choices ?? []).some((choice) => choice.key === key));
  const entry = layer ? blueprint?.layers?.[layer.id] : null;
  if (entry?.status !== "decided" || typeof entry.choice?.[key] !== "string") return null;
  const choice = layer.choices.find((item) => item.key === key);
  return { layer: layer.id, key, choice, now: entry.choice[key] };
}

// The value the owner's words give a choice, or null where they read as none (M7).
export function valueOf(choice, said) {
  const words = String(said ?? "").trim();
  const values = Object.keys(choice?.options ?? {});
  if (values.length > 0) return values.includes(words) ? words : null;
  return choice?.key === COLOUR_KEY && COLOUR.test(words) ? words.toLowerCase() : null;
}

// The choice an answer carries out, with the value and what the row's note says of it, or null.
export function carriedOf(blueprint, row, { answer, said }) {
  if (answer !== "value") return null;
  const at = rowChoice(blueprint, row);
  const value = at ? valueOf(at.choice, said) : null;
  return value === null
    ? null
    : { id: String(row.id), ...at, value, about: `about ${at.key} ${value}` };
}

// The blueprint with a value carried out, as change --to writes a value the owner kept: the choice,
// who answered it and when, and the choice listed as confirmed where the guide proposed the layer.
export const carriedBlueprint = (blueprint, carried, { by, on }) =>
  blueprintWithChoice({ blueprint, layer: carried.layer, key: carried.key }, carried.value, {
    by,
    on,
  });

// Where the guide reads that a person confirmed one of its proposals: the row it writes from the
// blueprint says "proposal" again on its next run unless the blueprint lists the choice. Confirming
// a row the guide writes for more than one choice confirms each, with who answered and when: the
// guide asks for that on these choices (ROW_CHOICES). Says what changed, or null.
export function confirmInBlueprint(blueprint, row, { by, on } = {}) {
  if (!String(row.source ?? "").startsWith(BLUEPRINT)) return null;
  // A design principle is the owner's once the blueprint says they gave it.
  const principle = principleOfRow(blueprint, row.id);
  if (principle) {
    if (principle.confirmed || blueprint.layers.context.status !== "decided") return null;
    const entry = blueprint.layers.context.principles.find((item) => item.id === principle.id);
    entry.source = "user";
    return `context lists the principle ${principle.id} as the owner's, so the guide keeps it`;
  }
  const keys = ROW_CHOICES[String(row.id)] ?? [String(row.id).replaceAll("-", "_")];
  const layer = LAYERS.find((item) =>
    (item.choices ?? []).some((choice) => choice.key === keys[0]),
  );
  const entry = layer ? blueprint?.layers?.[layer.id] : null;
  if (!entry || entry.status !== "decided" || entry.source === "user") return null;
  const fresh = keys.filter((key) => !(entry.confirmed ?? []).includes(key));
  if (fresh.length === 0) return null;
  entry.confirmed = [...(entry.confirmed ?? []), ...fresh];
  if (String(row.id) in ROW_CHOICES) {
    entry.answered = {
      ...entry.answered,
      ...Object.fromEntries(fresh.map((key) => [key, { by, on }])),
    };
  }
  return `${layer.id} lists ${fresh.join(", ")} as confirmed, so the guide keeps the answer`;
}

// What decide says it wrote into the blueprint for a value carried out.
export const carriedSaid = (carried, { by, on }) =>
  `${carried.layer}.choice.${carried.key}: ${carried.value}, answered by ${by} on ${on}; the guide runs`;

// The entry of the release notes for a value carried out that changes the choice, as change --to
// writes one (spec 0029): the rule, from what to what, why, who answered and every screen.
export function carriedEntries(root, carried, { by, on }) {
  const changed = carried.filter((item) => item.value !== item.now);
  if (changed.length === 0) return [];
  const { screens } = screensOf(root);
  return changed.map((item) => ({
    on,
    title: `rule changed: \`choice:${item.id}\``,
    what: `\`choice:${item.id}\` from ${item.now} to ${item.value}`,
    why: "the owner's answer on the decision sheet",
    by,
    screens: Array.isArray(screens) ? screens.map((screen) => screen.id) : [],
    plugin: VERSION,
    marker: { kind: "change" },
  }));
}

// Whether the owner's answer on a row was carried out: a value of the row's choice, which the
// blueprint holds and the note's `about` names.
export function isCarried(blueprint, row) {
  const stamped = STAMP.exec(String(row?.note ?? ""));
  const at = rowChoice(blueprint, row);
  if (!stamped || stamped[1] !== "answered" || !at) return false;
  const about = ABOUT.exec(row.note.slice(0, stamped.index));
  return about?.[1] === at.key && about[2] === at.now && valueOf(at.choice, stamped[4]) === at.now;
}

// The refusal a row still stands under, or null (M8): who refused it, when, the words, and what
// the repository still holds; for a row taken from the blueprint, the key, the value and the
// command that changes it.
export function refusalOf(blueprint, row) {
  const note = String(row?.note ?? "");
  const stamped = STAMP.exec(note);
  if (row?.kind !== "judgment" || !stamped || UNCONFIRMED.test(note)) return null;
  const [, verb, by, on, said = null] = stamped;
  const id = String(row.id);
  const described = note.slice(0, stamped.index);
  const at = rowChoice(blueprint, row);
  if (!at) {
    if (verb !== "refused") return null;
    return { id, answer: verb, by, on, said, holds: described === "" ? null : described };
  }
  const words = verb === "refused" || (verb === "answered" && valueOf(at.choice, said) === null);
  const about = ABOUT.exec(described);
  if (!words || about?.[1] !== at.key || about[2] !== at.now) return null;
  const change = `/design-assembly:change ${id} --to VALUE`;
  return { id, answer: verb, by, on, said, key: at.key, holds: at.now, change };
}

const blueprintAt = (root) => {
  const file = path.join(root, BLUEPRINT);
  try {
    return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
  } catch {
    return null;
  }
};

// The rows of the decision ledger at `root` the owner refused, as refusalOf says each.
export function refusedRows(root) {
  const blueprint = blueprintAt(root);
  let rows;
  try {
    rows = readLedger(root) ?? [];
  } catch {
    return [];
  }
  return rows.map((row) => refusalOf(blueprint, row)).filter(Boolean);
}

// The ids of the rows at `root` whose answer was carried out.
export function carriedIds(root, rows) {
  const blueprint = blueprintAt(root);
  return new Set(rows.filter((row) => isCarried(blueprint, row)).map((row) => String(row.id)));
}

// The audit's state of a judgment of the ledger: refused, or recorded (M8).
export const judgmentState = (root, row) => ({
  state: refusalOf(blueprintAt(root), row) ? "refused" : "recorded",
  by: "the ledger",
  note: row.note,
});

// The decision sheet's lines for the answers already given (criterion 9): those carried out, and
// those no command changes anything for: a refusal, or words that read as no value. An answer that
// keeps, a mark chosen among candidates or an answer to a proposal (`fromProposals`) is neither.
export function answeredLines(answered, fromProposals) {
  const carried = answered.filter((item) => item.carried).map((item) => item.id);
  const open = answered
    .filter((item) => item.answer !== "keep" && !item.chosen && !item.carried)
    .filter((item) => !fromProposals.has(item.id))
    .map((item) => item.id);
  return [
    ...(carried.length > 0
      ? [
          `  carried out: ${carried.join(", ")}: the value answered is in ${BLUEPRINT}, with who answered and when, and the guide applied it`,
        ]
      : []),
    ...(open.length > 0
      ? [
          `  refused or given another answer no command carries out, and no command changes anything for it yet: ${open.join(", ")}`,
        ]
      : []),
  ];
}

// The status's lines for the refused rows: one heading, then one line a row.
export function refusedLines(refused) {
  if (refused.length === 0) return [];
  return [
    `answers refused: ${refused.length}; the repository still holds what was refused, and the audit does not count these rows as answered`,
    ...refused.map((row) => {
      const words = row.said === null ? "" : `, «${row.said}»`;
      const how = row.answer === "refused" ? "" : ", words that read as no value";
      const holds =
        row.key === undefined
          ? `the ledger still holds ${row.holds === null ? "the row as it was" : `«${row.holds}»`}`
          : `the repository still holds ${row.key} ${row.holds}; to change it: ${row.change}`;
      return `  ${row.id}, refused: ${row.answer} by ${row.by} on ${row.on}${words}${how}; ${holds}`;
    }),
  ];
}
