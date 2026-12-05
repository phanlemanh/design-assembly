// What every screen of a repository does the same way, as the rules page tells a builder (item
// 26.8). The owner's words on the CRM campaign sheet, 2026-12-05: the two builds differed only in
// the main action's button and in what a person without the right sees, and both «nên nằm trong
// luật để đảm bảo có plugin hay không plugin thì như nhau». So the plugin holds, per repository,
// where the main action sits and what a control does for an action the person may not take: the
// repository's own written rule where it has one (a row of the decision ledger that names its file
// and line), else the owner's word, asked once through decide (a question about decision:<id>).
// Never the plugin's taste. Beside them, the owner's taste of the same day: a list's search and
// its filters are clearly apart.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { LEDGER, readLedger } from "../templates/tools/design-assembly/ledger.mjs";
import { DEFAULTS_FILE, SEARCH_AND_FILTERS } from "./lengths.mjs";
import {
  CONVENTION,
  isConvention,
  OWNER_RULES,
  questionFile,
  readWaiting,
  STAMP,
  UNCONFIRMED,
} from "../templates/tools/design-assembly/waiting.mjs";

export const SAME_SECTION = "The same on every screen";
// The section the rules page always has, which this one stands before.
const AFTER = "After a change";

// What each rule is about, as the page names it.
const SUBJECT = {
  "primary-action":
    "The main action of a screen, a sheet or a dialog (where it sits, and whether it is a button or a link)",
  "action-not-allowed":
    "An action a person may not take by their rights or by the state of the record (whether its control is hidden, or shown locked with why)",
};

// The owner's taste of 2026-12-05 on the orders list of the sample application: «khó phân biệt
// giữa filer và search» (standard-decisions.json, owner-verdicts-2026-12-05). Its words are kept
// once, among the owner's defaults of design/defaults.json, and said here as they are there.
const FILTER_AND_SEARCH = `${SEARCH_AND_FILTERS} (the owner's words, 2026-12-05; \`${DEFAULTS_FILE}\`).`;

const lineAt = (root, where) => {
  const at = /^(.+):(\d+)$/.exec(where);
  const file = at ? path.join(root, at[1]) : null;
  if (!file || !existsSync(file)) return null;
  return readFileSync(file, "utf8").split("\n")[Number(at[2]) - 1]?.trim() || null;
};

// Where one rule stands in a repository: settled by its own written rule, by the owner's word, by
// a row of the ledger the owner has not confirmed yet (on the decision sheet), by another row of
// the ledger, asked and waiting, refused, or nothing yet (null). decide's --ask and --convention
// read the same, so the page and the two commands never say two things.
function ruleOf(root, id, rows, list) {
  const row = rows.find((item) => String(item.id) === id);
  if (row && isConvention(row)) {
    const where = CONVENTION.exec(String(row.note))[1];
    return { from: "convention", where, says: lineAt(root, where) };
  }
  const note = String(row?.note ?? "");
  const stamped = row ? STAMP.exec(note) : null;
  if (stamped && stamped[1] === "refused") {
    return { from: "refused", said: stamped[4] ?? null, file: LEDGER };
  }
  if (stamped) {
    return {
      from: "owner",
      said: stamped[4] ?? null,
      by: stamped[2],
      on: stamped[3],
      file: LEDGER,
    };
  }
  if (row && UNCONFIRMED.test(note)) return { from: "unconfirmed", source: row.source ?? null };
  if (row) return { from: "ledger", source: row.source ?? null };
  const asked = (list?.rows ?? []).filter((item) => item.item === `decision:${id}`).at(-1);
  if (!asked) return null;
  const file = questionFile(asked.id);
  if (asked.answer === "value" || asked.answer === "keep") {
    const said = asked.answer === "value" ? asked.said : asked.recommendation;
    return { from: "owner", said, by: asked.by, on: asked.on, file };
  }
  if (asked.answer === "refuse") return { from: "refused", said: asked.said ?? null, file };
  return { from: "waiting", file, recommendation: asked.recommendation };
}

// The two rules of a repository, by their ids, as its ledgers hold them now.
export function actionRulesOf(root) {
  let rows = [];
  try {
    rows = readLedger(root) ?? [];
  } catch {
    rows = [];
  }
  let list = null;
  try {
    list = readWaiting(
      root,
      rows.map((row) => String(row.id)),
    );
  } catch {
    list = null;
  }
  return Object.fromEntries(OWNER_RULES.map((id) => [id, ruleOf(root, id, rows, list)]));
}

// The line of the page for one rule: what decide says too where it refuses to record or ask it.
export function ruleLine(id, rule) {
  const subject = SUBJECT[id];
  if (rule?.from === "convention") {
    return `${subject}: this repository's own rule, \`${rule.where}\`${rule.says ? `: «${rule.says}»` : ""}. Follow it on every screen, as it is written there.`;
  }
  if (rule?.from === "owner") {
    return `${subject}: the owner's word (${rule.by}, ${rule.on})${rule.said ? `: «${rule.said}»` : ""}, in \`${rule.file}\`. Follow it on every screen.`;
  }
  if (rule?.from === "unconfirmed") {
    return `${subject}: a row of \`${LEDGER}\` says it (source ${rule.source ?? "none"}), which the owner has not confirmed yet: the decision sheet asks him. Until he answers, build it as the row says; never record it or ask it again, and never choose it for the owner otherwise.`;
  }
  if (rule?.from === "ledger") {
    return `${subject}: decided by its row of \`${LEDGER}\` (source ${rule.source ?? "none"}). Follow it on every screen.`;
  }
  if (rule?.from === "waiting") {
    return `${subject}: asked in \`${rule.file}\`, which waits on the owner. Until he answers, build it as its recommendation says («${rule.recommendation}») and declare that with \`--chosen\`; never ask it again, and never choose it for the owner otherwise.`;
  }
  if (rule?.from === "refused") {
    return `${subject}: the owner refused the recommendation of \`${rule.file}\`${rule.said ? `: «${rule.said}»` : ""}. Build it as his words say; never choose it for the owner.`;
  }
  return `${subject} is not decided for this repository yet. First look for the repository's own rule, in its design pages and rules: where one is written, record it with \`/design-assembly:decide --convention ${id} --where FILE:LINE\` and follow it. Where none is written, ask the owner once, before you build it: \`/design-assembly:decide --ask "QUESTION" --recommend TEXT --because TEXT --hard-to-undo --item decision:${id}\`. Never choose it for the owner.`;
}

// The items of the section, in order: the owner's taste for a list, then the two rules. Where the
// repository's gate holds no decision sheet, the two rules are not settled through it, and the
// section says the owner's taste alone.
export const sameItems = (rules = {}, { asking = true } = {}) => [
  FILTER_AND_SEARCH,
  ...(asking ? OWNER_RULES.map((id) => ruleLine(id, rules[id] ?? null)) : []),
];

// The section as the rules page writes it.
const sectionText = (rules, how) =>
  [`## ${SAME_SECTION}`, "", ...sameItems(rules, how).map((item) => `- ${item}`)].join("\n");

// The rules page with the section as the ledgers say it now: the section replaced where the page
// has it, else put where the page writes it, before what to do after a change. The rest of the page
// is kept as it is, so a command that settles a rule brings the page along without the guide.
export function withSameSection(page, rules, how = {}) {
  const text = sectionText(rules, how);
  const at = page.indexOf(`\n## ${SAME_SECTION}\n`);
  if (at !== -1) {
    const end = page.indexOf("\n\n## ", at + 1);
    return `${page.slice(0, at + 1)}${text}${end === -1 ? "\n" : page.slice(end)}`;
  }
  const before = page.indexOf(`\n\n## ${AFTER}\n`);
  if (before === -1) return `${page.replace(/\n*$/, "")}\n\n${text}\n`;
  return `${page.slice(0, before)}\n\n${text}${page.slice(before)}`;
}
