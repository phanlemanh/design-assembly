// The waiting list: questions that wait on the owner of a repository, kept as data so that the
// decision sheet can list them and write the answers back, and so that the gate can tell a call a
// building agent queued from one it made alone. It is not one of the ledgers of the contract.
//
// A repository keeps it in one of two shapes, or not at all:
//   design/waiting/<id>.json   one file per question: two branches that each ask add two files
//   design/waiting-list.json   one shared file of rows, the shape before 0.7.0
// Both at once is two sources, and the list cannot be read.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

import { choiceMarksProblem, CHOICE_VERDICTS, repeatsProblem } from "./judged-list.mjs";
import { KIND_ITEM } from "./template-props.mjs";

export { CHOICE_VERDICTS };

export const WAITING_LIST = "design/waiting-list.json";
export const WAITING_FOLDER = "design/waiting";
export const LIST_VERSION = 1;

// A row is a question, a permission, a list of what a builder chose alone for one screen (spec
// 0024), or a builder's proposal to change a rule (spec 0029): the list and the proposal are no
// question, and are read apart from the rows.
export const ROW_KINDS = ["question", "permission", "chosen", "proposal"];
export const ROW_KEYS = [
  "id",
  "kind",
  "group",
  "question",
  "recommendation",
  "basis",
  "hard_to_undo",
  "where",
  "if_refused",
  // What the question is about, when it is one item the gate can name: see ITEMS.
  "item",
  // The day an agent asked it.
  "asked_on",
  // What the owner picks from, when the question is a choice among named things, the one the
  // recommendation names first. See CHOICES.
  "candidates",
  // The questions that waited and that this one takes the place of, by their ids: a question that
  // asks the same thing about more than they did. A question another replaces waits no longer.
  "replaces",
  // What an item of an outside source is let off, each with its rule, file and reason, when the
  // question asks the owner to keep that list before the item is taken in (spec 0015).
  "exemptions",
  // The decided sources that say two things, where the question asks which one stands.
  "conflict",
  // What the owner sees beside a question of references (spec 0036): the pictures of its sources,
  // of the screen as it stands and of the change, a page to click, or why there is no change.
  "pictures",
  "trial",
  "no_trial",
  "answer",
  "said",
  "by",
  "on",
  // The mark the plugin's writers put on a question they file: see filedMark.
  "filed",
];
const SHOWN = ["pictures", "trial", "no_trial"];
const ROW_TEXTS = [
  "group",
  "question",
  "recommendation",
  "basis",
  "where",
  "if_refused",
  "no_trial",
  "said",
];
export const ANSWERS = ["keep", "refuse", "value"];

// The mark a writer of the plugin puts on what it files to the waiting list (item 26.8): a question
// or a permission, a list of what a builder chose alone, a proposal. decide, and every command that
// asks through it, put it. It is made from the words as filed, so a file written by hand has none,
// and one whose words were changed after, or that took another's mark, does not match it. What is
// added later is not in it: the owner's answer (answer, said, by, on, row), the verdict on a list
// and on each of its choices, whether a choice is quiet, and the day it was filed, so the same
// words filed on another day carry the same mark. The gate reads it on what a branch adds: the
// 26.7 re-run's builders wrote their questions by hand, and one a list of what it chose.
const LATER = [
  "asked_on",
  "chosen_on",
  "proposed_on",
  "answer",
  "said",
  "by",
  "on",
  "row",
  "filed",
];
const CHOICE_WORDS = ["kind", "what", "where", "basis", "change"];
const markedWords = (row) => {
  if (row?.kind === "chosen") {
    const choices = Array.isArray(row.choices)
      ? row.choices.map((choice) => CHOICE_WORDS.map((key) => choice?.[key] ?? null))
      : (row.choices ?? null);
    return [row.id ?? null, row.kind, row.item ?? null, choices];
  }
  const keys = row?.kind === "proposal" ? PROPOSAL_KEYS : ROW_KEYS;
  // The keys a question of references shows with (spec 0036) are marked only where it has them, so
  // that the mark of every question filed before them stays what it was.
  return keys
    .filter((key) => !LATER.includes(key) && !(SHOWN.includes(key) && row?.[key] === undefined))
    .map((key) => row?.[key] ?? null);
};
export const filedMark = (row) =>
  createHash("sha256")
    .update(JSON.stringify(markedWords(row)))
    .digest("hex")
    .slice(0, 16);
// Whether a file of the waiting list carries the mark of the plugin's writers, for its own words.
export const isFiled = (row) => typeof row?.filed === "string" && row.filed === filedMark(row);
const MARK = /^[0-9a-f]{16}$/;
const markProblem = (row, at) =>
  row.filed !== undefined && !MARK.test(String(row.filed))
    ? `${at}: filed is the mark a writer of the plugin puts on what it files`
    : null;

// Words that put a question to the owner of the repository, as they read once accents are taken
// away and letters are small: a list of what a builder chose alone stops nothing and nobody answers
// it, so a question inside one is never put (item 26.8; in the 26.7 re-run a builder wrote «CẦN
// CHỦ KHO XÁC NHẬN» into its list). The owner is named as the owner of the repository, the project
// or the product: an owner alone is a word of many products («the deal owner should approve»). A
// choice that only cites what the owner decided («chủ kho chốt 20/10») asks nothing. decide
// refuses such a choice, and the gate fails on a list a branch adds that has one.
const OWNER = String.raw`(?:chu\s+(?:kho|repo|du\s+an|san\s+pham)|(?:the\s+)?(?:repo(?:sitory)?|project|product)\s+owner|(?:the\s+)?owner\s+of\s+(?:the\s+|this\s+)?(?:repo(?:sitory)?|project|product))`;
const ASKS_OWNER = [
  new RegExp(
    String.raw`\b(?:can|cho|doi)\s+${OWNER}\s+(?:xac\s+nhan|quyet|tra\s+loi|duyet|chot|chon)`,
  ),
  new RegExp(String.raw`\bhoi\s+(?:lai\s+)?${OWNER}`),
  new RegExp(String.raw`\b(?:needs?|awaits?|waiting\s+(?:on|for)|pending|asks?|asking)\s+${OWNER}`),
  new RegExp(
    String.raw`${OWNER}\s+(?:must|should|has\s+to|needs?\s+to|to)\s+(?:confirm|decide|answer|approve|choose)`,
  ),
  new RegExp(String.raw`\bconfirm\s+with\s+${OWNER}`),
  /\b(?:to\s+be\s+confirmed|tbc)\b/,
];
const plainWords = (text) =>
  String(text)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .replace(/\s+/g, " ");
// The words of a choice that put a question to the owner, or null: what was chosen said as a
// question, or words that ask the owner of the repository to confirm, decide or answer.
export function asksOwner(entry) {
  const what = String(entry?.what ?? "").trim();
  if (what.endsWith("?")) return what;
  for (const key of ["what", "basis"]) {
    const plain = plainWords(entry?.[key] ?? "");
    const found = ASKS_OWNER.map((rule) => rule.exec(plain)).find(Boolean);
    if (found) return found[0];
  }
  return null;
}

// The detector in its mode for prose (spec 0031, mechanism 5; the machine's choice M7): a question
// to the owner written in a page, a comment or a commit message instead of the waiting list. It is
// narrower than the rules above, which read a list of choices: a sentence must name the owner of
// the repository (chủ repo, chủ kho, chủ dự án, chủ sản phẩm, the repository owner, the owner of
// the repo; the owner alone only in «a question for the owner») together with words that wait on a
// decision. Read with the accents kept, so that «chờ» (waits) is not «cho» (for): «bày cho chủ kho
// chọn» lays choices out for the owner and asks nothing. Words of approval (duyệt, approve, review)
// are a repository's own process, its pages and pull requests approved where they are, and are
// not read; nor «to be confirmed» without the owner, nor «hỏi chủ …», nor a line that ends with a
// question mark, except in a commit message, where nobody answers one either.
const OWNER_VI = String.raw`chủ\s+(?:repo|kho|dự\s+án|sản\s+phẩm)|chu\s+(?:repo|kho|du\s+an|san\s+pham)`;
const OWNER_EN = String.raw`(?:the\s+)?(?:repository|repo)\s+owner|(?:the\s+)?owner\s+of\s+(?:the\s+|this\s+)?(?:repo|repository)`;
const DECIDE_VI = String.raw`xác\s+nhận|quyết|trả\s+lời|chốt|chọn|xac\s+nhan|quyet|tra\s+loi|chot|chon`;
const ASKS_IN_PROSE = [
  // «chờ chủ kho chốt», and with up to two words before the decision: «chờ chủ kho xem rồi chốt».
  new RegExp(
    String.raw`(?:^|[^\p{L}])(?:cần|chờ|đợi|can|doi)\s+(?:${OWNER_VI})(?:\s+\p{L}+){0,2}?\s+(?:${DECIDE_VI})`,
    "u",
  ),
  new RegExp(String.raw`(?:${OWNER_VI})\s+(?:chưa|chua)\s+(?:${DECIDE_VI})`, "u"),
  // The owner named first: «Chủ kho cần quyết việc này», «chủ repo phải chọn».
  new RegExp(String.raw`(?:${OWNER_VI})\s+(?:cần|phải|can|phai)\s+(?:${DECIDE_VI})`, "u"),
  new RegExp(
    String.raw`\b(?:needs?|awaits?|waiting\s+(?:on|for)|asks?|asking)\s+(?:${OWNER_EN})`,
    "u",
  ),
  new RegExp(
    String.raw`(?:${OWNER_EN})\s+(?:must|should|has\s+to|needs?\s+to)\s+(?:confirm|decide|answer|choose)`,
    "u",
  ),
  /\ba\s+question\s+for\s+the\s+owner\b/u,
];
const proseWords = (text) => String(text).normalize("NFC").toLowerCase().replace(/\s+/g, " ");
// The words of a line of prose that put a question to the owner, or null. `commit` says the line
// is one of a commit message, where a line that ends with a question mark asks too.
export function asksOwnerIn(line, { commit = false } = {}) {
  const words = proseWords(line);
  const found = ASKS_IN_PROSE.map((rule) => rule.exec(words)).find(Boolean);
  if (found) return found[0].replace(/^[^\p{L}]+/u, "");
  if (commit && words.trim().endsWith("?")) return words.trim();
  return null;
}

// The rules every screen of a repository follows that the owner, or the repository's own written
// rule, settles once (item 26.8, the owner's words on the campaign sheet of 2026-12-05): where the
// main action sits, and what a control does for an action the person may not take. Each is a row of
// the decision ledger with this id, or a question about `decision:<id>`, asked once.
export const OWNER_RULES = ["primary-action", "action-not-allowed"];
// The note of a row the repository's own written rule settles: the file and line it is written at,
// which the row's source names too. No person is asked what the repository already wrote.
export const CONVENTION = /^the repository's own rule at (\S+:\d+)(?:$|; )/;
export const conventionNote = (where) => `the repository's own rule at ${where}`;
// Whether a row of the decision ledger is one of those rules, settled by the repository's own rule.
export const isConvention = (row) => {
  const at = CONVENTION.exec(String(row?.note ?? ""));
  return OWNER_RULES.includes(String(row?.id)) && at !== null && String(row?.source) === at[1];
};

// A file the plugin writes, which is never the repository's own rule: its ledgers under design/, its
// rules page, its tool and its gate step.
export const pluginWritten = (file) =>
  file.startsWith("design/") || /(?:^|\/)design-assembly(?:\.[a-z]+)?(?:\/|$)/.test(file);

// Why the line a row of the repository's own rule names cannot be that rule, or null. `now` is the
// file's text now, null where it is not there; `base` its text where the branch left the main one,
// null where the main branch has no such file, undefined where nothing can be compared (outside
// git). A line the branch adds or changes is the builder's own taste, never the repository's rule
// (item 26.8): the line must read the same on the main branch, wherever it stands there.
export function conventionProblem(where, { now, base }) {
  const at = /^(.+):(\d+)$/.exec(String(where ?? ""));
  if (!at) return "the line is named FILE:LINE";
  const file = path.posix.normalize(at[1].replaceAll("\\", "/"));
  if (file.startsWith("../") || path.posix.isAbsolute(file)) {
    return `${at[1]} is not a file of this repository`;
  }
  if (pluginWritten(file)) {
    return `${file} is written by the plugin, and what the plugin writes is never the repository's own rule`;
  }
  if (now === null || now === undefined) return `${file} is not a file of this repository`;
  const line = now.split("\n")[Number(at[2]) - 1]?.trim() ?? "";
  if (line === "") return `${file} says nothing at line ${at[2]}`;
  if (base === undefined) return null;
  if (base === null) {
    return `${file} is not on the main branch: this branch adds it, and a rule a branch writes itself is no rule of the repository`;
  }
  return base.split("\n").some((other) => other.trim() === line)
    ? null
    : `line ${at[2]} of ${file} is not on the main branch as it reads now: this branch adds or changes it, and a rule a branch writes itself is no rule of the repository`;
}

// A row of the decision ledger whose note says this is an answer nobody has made theirs yet: the
// guide proposed it, or it was read off the repository. The decision sheet asks it.
export const UNCONFIRMED = /has not (confirmed|reviewed)/;
// What the note of a row of the decision ledger says once a person answered it on the sheet.
export const STAMP =
  /(?:^|; )(confirmed|refused|answered) by (.+?) on (\d{4}-\d{2}-\d{2})(?:: (.*))?$/;

// The slots of a screen brief a question can be about, by their ids. The plugin's catalogue of
// slots is where each is described; a repository's gate reads the waiting list with no plugin
// beside it, so the ids stand here too, and a test of the plugin holds the two lists equal.
export const SCREEN_SLOTS = [
  "kind",
  "shows",
  "actions",
  "states",
  "components",
  "words",
  "rules",
  "principles",
  "widths-and-checks",
  "model-changes",
  "navigation",
  "touched-screens",
  "layout",
];

// The slots whose question is one for every screen it concerns, by their ids, and whether the
// item names what the question is about: principles and direction are the repository's, the same
// on every sheet; a change to the data model is named by the names it is about, sorted and joined
// with +, and is one question for every screen whose row or branch has those names; the layout of
// an entity and task is named `Entity.task`, the pairs sorted and joined the same way, and is one
// question for every screen that carries them.
export const SHARED_SLOTS = { principles: false, "model-changes": true, layout: true };
// The layout decided once for the repository (spec 0023): one question for every entity and task
// of every screen, whose rows the structure ledger keeps as `entity: "*"`.
export const REPOSITORY_LAYOUT = "screens:layout:*";
const NAMES = "[A-Za-z0-9_.-]+(?:\\+[A-Za-z0-9_.-]+)*";
const SHARED = new RegExp(
  `^(?:${Object.entries(SHARED_SLOTS)
    .map(([slot, keyed]) =>
      keyed ? `${slot}:${slot === "layout" ? `(?:\\*|${NAMES})` : NAMES}` : slot,
    )
    .join("|")})$`,
);

// What a builder asks before it builds (spec 0024): only what is hard to undo, by this closed list
// of items, each named by how its item starts: where a thing is done, a new kind of screen, the root
// colour, the mark, the icon set and what a page of a kind lets go; a change or a drop of what the
// main branch's data model has, which only a command can tell; or what two decided sources say twice.
const HARD = "screens:layout: pattern: source-color: logo: icon-set: kind:";
export const HARD_TO_UNDO = HARD.split(" ");
export const MODEL_CHANGES = "screens:model-changes:";
// The layout slot of one screen, as a tool older than the shared layout item names it, is the same
// layer of the structure, and as hard to undo.
const OLD_LAYOUT = /^screen:[^:]+:layout$/;
export const hardToUndo = (item) =>
  typeof item === "string" &&
  (HARD_TO_UNDO.some((start) => item.startsWith(start)) || OLD_LAYOUT.test(item));

// What a choice a builder makes alone is about: a slot of the screen brief outside the closed list
// above, the reading of the owner's words into a row, or anything else. A closed list.
// A choice the setup made alone is of its own kind (spec 0028, mechanism 2).
export const CHOICE_KINDS = [
  ...SCREEN_SLOTS.filter((slot) => slot !== "layout"),
  "reading",
  "other",
  "setup",
];
// A choice also keeps whether it was kept off the owner's sheet as quiet, and what the owner's
// verdict on the screen made of it (spec 0024, mechanism 3); a choice of the setup says the
// command that changes it (spec 0028).
export const CHOICE_KEYS = ["kind", "what", "where", "basis", "change", "quiet", "verdict"];
// A list keeps the owner's verdict on its screen once it is given: taken or not taken, with the
// owner's words as said (needed where it is not taken), who gave it and the day.
// `repeats` names the row an earlier verdict wrote that this verdict's words replace: the same
// complaint made again (spec 0029). What a verdict marks on each choice is in judged-list.mjs.
const CHOSEN_KEYS = [
  "id",
  "kind",
  "item",
  "choices",
  "chosen_on",
  "verdict",
  "said",
  "by",
  "on",
  "repeats",
  // The mark the plugin's writers put on what they file: see filedMark.
  "filed",
];
export const VERDICTS = ["taken", "not-taken"];
// A kind the owner agreed with this many times running is kept off the sheet as quiet; one change
// brings it back. A choice of `other` is never quiet (spec 0024, answer 3a).
export const QUIET_AFTER = 5;
const NEVER_QUIET = ["other", "setup"];
// The item of a list of what a builder chose alone for one screen, and the id of its nth list.
export const chosenItem = (screen) => `chosen:${screen}`;
export const chosenId = (screen, n) => `chosen-${screen}-${n}`;
// The list of what the setup chose alone takes the place of a screen's name (spec 0028, choice 4a):
// `chosen-setup-<n>.json`, item `chosen:setup`, beside the lists of the screens.
export const SETUP = "setup";
export const SETUP_ITEM = chosenItem(SETUP);
// The note of a row of the decision ledger the setup chose alone and declared: no question asks
// it, and the list of the setup has a line for it, whose `where` is `decision:<id>`.
export const DECLARED_NOTE = `chosen by the machine at setup and declared in ${SETUP_ITEM}; nobody reviewed it`;
export const DECLARED = new RegExp(`declared in ${SETUP_ITEM}`);
// The lines of the lists of the setup, every list together.
export const setupChoices = (lists = []) =>
  lists.filter((list) => list?.item === SETUP_ITEM).flatMap((list) => list.choices ?? []);
// Whether a row of the decision ledger is one the setup declared: its note says so, and a line of
// the setup's lists names it.
export const isDeclared = (row, lists = []) =>
  DECLARED.test(String(row?.note ?? "")) &&
  setupChoices(lists).some((choice) => choice.where === `decision:${row.id}`);

// The keys of the values the bridge in compares with what a repository holds, as a hold names them.
export const HOLD_KEYS = [
  "source-color",
  "dark-source-color",
  "type-scale",
  "type-ratio",
  "corner-radius",
  "text-font",
  "heading-font",
];

// The items a question can name, each written `kind:which`. A row of the decision ledger, a page of
// a kind of screen (its file name, without .md), the root colour line (its value, as written), a
// need a block is taken in for (its key), what a ledger lists as made before it (the ledger's
// name), the block of a need that is retired or merged (the need's key), one slot of the brief of
// one screen (the screen's id in the ledger of screens, a colon, the slot's id), the mark of the
// product (the id of its logo row in the sources ledger), the icon set the product takes (the id of
// its icon set row there), or a value the repository holds against an outside source (a key the
// bridge in compares, a colon, the value as its question says it): a hold, which the owner makes by
// keeping it, and which the bridge then never asks about again for any source.
// Pattern, colour, mark and icon set are the owner's calls: an agent that asks one does not go on.
// What a page of a kind lets go (template-props.mjs) is the owner's too, held by the same wall, and
// the agent goes on meanwhile. One slot for every screen it concerns is `screens:principles`,
// `screens:model-changes:NAMES` or `screens:layout:PAIRS` (each pair `Entity.task`). A slot stops
// nobody: nothing a branch changes tells the gate that a screen was built on an open one.
export const ITEMS = {
  decision: { which: /^[a-z0-9][a-z0-9-]*$/, owners: false },
  pattern: { which: /^[a-z0-9][a-z0-9._-]*$/i, owners: true },
  "source-color": { which: /^\S(?:.*\S)?$/, owners: true },
  // A new logo row, or a changed file of one (spec 0017): the owner chooses the mark.
  logo: { which: /^[a-z0-9]+(-[a-z0-9]+)*$/, owners: true },
  // A new icon set row, or a row that names another set (spec 0017 as amended): the owner chooses
  // which icon set the product takes.
  "icon-set": { which: /^[a-z0-9]+(-[a-z0-9]+)*$/, owners: true },
  kind: { which: KIND_ITEM, owners: false },
  need: { which: /^[a-z0-9]+(-[a-z0-9]+)*$/, owners: false },
  before: { which: /^[a-z0-9]+(-[a-z0-9]+)*$/, owners: false },
  block: { which: /^[a-z0-9]+(-[a-z0-9]+)*$/, owners: false },
  exemptions: { which: /^[a-z0-9]+(-[a-z0-9]+)*$/, owners: false },
  screen: { which: new RegExp(`^[^\\s:,/\\\\]+:(${SCREEN_SLOTS.join("|")})$`), owners: false },
  screens: { which: SHARED, owners: false },
  // The list of what a builder chose alone for one screen, by the screen's id.
  chosen: { which: /^[^\s:,/\\]+$/, owners: false },
  hold: { which: new RegExp(`^(?:${HOLD_KEYS.join("|")}):\\S(?:.*\\S)?$`), owners: false },
};

// The item for a value the repository holds against an outside source: the bridge's key (with
// underscores or dashes) and the value, its spaces made one.
export const holdItem = (key, value) =>
  `hold:${String(key).replaceAll("_", "-")}:${String(value).replace(/\s+/g, " ").trim()}`;

// The key and the value a hold item names, or null where the item is no hold.
export function holdOf(item) {
  if (typeof item !== "string" || !item.startsWith("hold:") || itemProblem(item) !== null) {
    return null;
  }
  const rest = item.slice("hold:".length);
  const at = rest.indexOf(":");
  return { key: rest.slice(0, at).replaceAll("-", "_"), value: rest.slice(at + 1) };
}

// The item for one slot of the brief of one screen.
export const screenItem = (screen, slot) => `screen:${screen}:${slot}`;
// The item for one slot asked once for every screen it concerns, with the names it is about where
// the slot takes them.
export const sharedItem = (slot, names = []) =>
  SHARED_SLOTS[slot] ? `screens:${slot}:${names.join("+")}` : `screens:${slot}`;
// The names a shared item is about, or null where it is not one of that slot.
export function sharedNames(item, slot) {
  const head = `screens:${slot}:`;
  return typeof item === "string" && item.startsWith(head) && SHARED.test(item.slice(8))
    ? item.slice(head.length).split("+")
    : null;
}
// Whether a name can stand in a shared item.
export const sharedName = (name) => /^[A-Za-z0-9_.-]+$/.test(String(name));

// How a value answers a question with candidates, by the kind of its item: the name of one
// candidate for a need, the made-by-hand choice included; for what came before a ledger, the names
// of some of them, a comma between each.
const MANY = ["before"];
const kindOf = (item) => (typeof item === "string" ? item.split(":")[0] : null);

// Whether a value may pick several of the candidates of a question.
export const takesMany = (row) => MANY.includes(kindOf(row?.item));

// The names a value picks, for a question with candidates: one, or several split at commas.
export function picked(row, said) {
  const words = String(said ?? "").trim();
  if (!takesMany(row)) return words === "" ? [] : [words];
  return words
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean);
}

// Why a value does not answer a question with candidates, or null: it picks at least one, and each
// name it picks is one of them.
export function answerProblem(row, said) {
  if (!Array.isArray(row?.candidates)) return null;
  const names = row.candidates.map((candidate) => candidate?.name);
  const chosen = picked(row, said);
  if (chosen.length === 0) return "the answer names no candidate";
  const strangers = chosen.filter((name) => !names.includes(name));
  if (strangers.length === 0) return null;
  return `${strangers.join(", ")} ${strangers.length === 1 ? "is" : "are"} not among its candidates: ${names.join(", ")}`;
}

// The candidate the owner chose, for a question about the mark that offers candidates: the first,
// the recommended one, for an answer that keeps it; the one named, for an answer that names one of
// them. Null for a question of any other item, one with no candidates, and any other answer: no
// other question reads its answer this way.
export function chosenCandidate(row) {
  if (kindOf(row?.item) !== "logo" || !Array.isArray(row?.candidates)) return null;
  const names = row.candidates.map((candidate) => candidate?.name);
  if (row.answer === "keep") return typeof names[0] === "string" ? names[0] : null;
  if (row.answer !== "value") return null;
  const said = String(row.said ?? "").trim();
  return names.includes(said) ? said : null;
}

// Each choice of a mark the waiting list holds: the item, the candidate, the question, who chose
// it and on which day.
export const markChoices = (rows = []) =>
  rows
    .filter((row) => row?.kind !== "permission" && chosenCandidate(row) !== null)
    .map((row) => ({
      item: row.item,
      candidate: chosenCandidate(row),
      question: row.id,
      by: row.by,
      on: row.on,
    }));

// A choice of a mark, as every reader says it.
export const choiceSaid = (choice) =>
  `the owner chose ${choice.candidate} in ${choice.question}, by ${choice.by} on ${choice.on}`;

// Why the candidates of a question cannot be read, or null: a list of things, each with a name of
// its own.
function candidatesProblem(candidates) {
  if (!Array.isArray(candidates) || candidates.length === 0) {
    return "candidates is a list of the things to pick from, at least one";
  }
  const names = candidates.map((candidate) =>
    candidate && typeof candidate === "object" && !Array.isArray(candidate) ? candidate.name : null,
  );
  if (names.some((name) => typeof name !== "string" || name.trim() === "")) {
    return "each of the candidates is a thing with a name";
  }
  const twice = names.filter((name, index) => names.indexOf(name) !== index);
  return twice.length > 0 ? `candidates names ${twice[0]} twice` : null;
}

// Why the exemptions of a question cannot be read, or null: a list, each with a rule, a file and a
// reason written out.
function exemptionsProblem(exemptions) {
  const written = (value) => typeof value === "string" && value.trim() !== "";
  if (!Array.isArray(exemptions) || exemptions.length === 0) {
    return "exemptions is a list of what an item is let off, at least one";
  }
  return exemptions.every(
    (entry) => written(entry?.rule) && written(entry?.file) && written(entry?.reason),
  )
    ? null
    : "each of the exemptions has a rule, a file and a reason";
}

const DAY = /^\d{4}-\d{2}-\d{2}$/;
// A day that is one: written YYYY-MM-DD, and a date of the calendar (no thirteenth month).
export const isDay = (value) => {
  if (!DAY.test(String(value))) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
};

// Why a written item is not one the gate can name, or null.
export function itemProblem(item) {
  if (typeof item !== "string") return "an item is written kind:which";
  const at = item.indexOf(":");
  const kind = at === -1 ? item : item.slice(0, at);
  // Only a kind of its own: a word every object has, such as constructor, is no kind.
  const rule = Object.hasOwn(ITEMS, kind) ? ITEMS[kind] : undefined;
  if (at === -1 || !rule) {
    return `an item is one of ${Object.keys(ITEMS)
      .map((name) => `${name}:…`)
      .join(", ")}`;
  }
  return rule.which.test(item.slice(at + 1)) ? null : `${item} does not name one ${kind}`;
}

// Whether a question about this item is the owner's to answer before the work goes on.
export const mustAsk = (item) =>
  typeof item === "string" && itemProblem(item) === null && ITEMS[item.split(":")[0]].owners;

// The item for the mark of the product, from the id of its logo row in the sources ledger.
export const logoItem = (id) => `logo:${id}`;

// The item for the icon set the product takes, from the id of its icon set row in the sources
// ledger. A command asks the repository's copy of the tool for this name before it writes a
// question about the item.
export const iconSetItem = (id) => `icon-set:${id}`;

// The item for the root colour line of a stylesheet, from the value it holds.
export const colourItem = (value) => `source-color:${String(value).replace(/\s+/g, " ").trim()}`;

// Every way one row cannot be read, one line each. `at` names it.
export function rowProblems(row, at) {
  if (row.kind === "chosen") return chosenProblems(row, at);
  if (row.kind === "proposal") return proposalProblems(row, at);
  const found = [];
  for (const key of Object.keys(row)) {
    if (!ROW_KEYS.includes(key)) found.push(`${at}: unknown key '${key}'`);
  }
  if (row.kind !== undefined && !ROW_KINDS.includes(row.kind)) {
    found.push(`${at}: kind must be one of ${ROW_KINDS.join(", ")}`);
  }
  for (const key of ROW_TEXTS) {
    if (row[key] !== undefined && (typeof row[key] !== "string" || row[key].trim() === "")) {
      found.push(`${at}: ${key} is not a written text`);
    }
  }
  if (row.question === undefined) found.push(`${at}: no question`);
  if (row.hard_to_undo !== undefined && typeof row.hard_to_undo !== "boolean") {
    found.push(`${at}: hard_to_undo is true or false`);
  }
  if (row.item !== undefined && itemProblem(row.item)) {
    found.push(`${at}: item: ${itemProblem(row.item)}`);
  }
  if (
    row.replaces !== undefined &&
    !(
      Array.isArray(row.replaces) &&
      row.replaces.length > 0 &&
      row.replaces.every((id) => typeof id === "string" && ID.test(id) && id !== row.id)
    )
  ) {
    found.push(`${at}: replaces is a list of the ids of other questions`);
  }
  const candidates = row.candidates === undefined ? null : candidatesProblem(row.candidates);
  if (candidates) found.push(`${at}: ${candidates}`);
  if (row.exemptions !== undefined && exemptionsProblem(row.exemptions)) {
    found.push(`${at}: ${exemptionsProblem(row.exemptions)}`);
  }
  if (
    row.conflict !== undefined &&
    !(
      Array.isArray(row.conflict) &&
      new Set(row.conflict).size >= 2 &&
      row.conflict.every((source) => typeof source === "string" && source.trim() !== "")
    )
  ) {
    found.push(`${at}: conflict is a list of the decided sources that say two things, two or more`);
  }
  if (row.asked_on !== undefined && !isDay(row.asked_on)) {
    found.push(`${at}: asked_on is a day written YYYY-MM-DD`);
  }
  const seen = picturesProblem(row);
  if (seen) found.push(`${at}: ${seen}`);
  const mark = markProblem(row, at);
  if (mark) found.push(mark);
  const named = row.by !== undefined || row.on !== undefined;
  if (row.kind === "permission") {
    if (row.answer !== undefined || named || row.said !== undefined) {
      found.push(`${at}: a permission carries no answer`);
    }
  } else if (row.answer === undefined) {
    if (named) found.push(`${at}: a name and a date with no answer`);
    if (row.said !== undefined) found.push(`${at}: words with no answer`);
  } else {
    if (!ANSWERS.includes(row.answer)) {
      found.push(`${at}: answer must be one of ${ANSWERS.join(", ")}`);
    }
    if (typeof row.by !== "string" || row.by.trim() === "" || !isDay(row.on)) {
      found.push(`${at}: an answer with no name of who gave it, or no date`);
    }
    if (row.answer === "value" && row.said === undefined) {
      found.push(`${at}: a value with no words`);
    }
    if (row.answer === "value" && row.said !== undefined && row.candidates && !candidates) {
      const problem = answerProblem(row, row.said);
      if (problem) found.push(`${at}: ${problem}`);
    }
  }
  return found;
}

// Why what a question shows the owner cannot be read, or null (spec 0036): pictures of its sources,
// of the screen as it stands (keep) and of the change, which of the two is recommended, and a page
// to click or why there is no change. A question with none of them is read as before.
const names = (value) =>
  Array.isArray(value) && value.every((name) => typeof name === "string" && name.trim() !== "");
export function picturesProblem(row) {
  const { pictures, trial } = row;
  if (pictures === undefined) {
    return trial === undefined ? null : "a trial page with no pictures";
  }
  if (typeof pictures !== "object" || pictures === null || Array.isArray(pictures)) {
    return "pictures are the pictures of the sources, keep, change and the one recommended";
  }
  for (const key of Object.keys(pictures)) {
    if (!["sources", "keep", "change", "recommends"].includes(key)) {
      return `pictures: unknown key '${key}'`;
    }
  }
  if (!names(pictures.sources) || !names(pictures.keep) || pictures.keep.length === 0) {
    return "pictures name the pictures of the sources, and of the screen as it stands";
  }
  if (pictures.change !== undefined && !(names(pictures.change) && pictures.change.length > 0)) {
    return "pictures: change names the pictures of the change";
  }
  if (!["keep", "change"].includes(pictures.recommends)) {
    return "pictures: recommends is keep or change";
  }
  if ((pictures.change === undefined) === (row.no_trial === undefined)) {
    return "a question shows the change, or says why it does not (no_trial); one of the two";
  }
  const page = (key) => typeof trial?.[key] === "string" && trial[key].trim() !== "";
  if (trial !== undefined && !(page("path") && page("file"))) {
    return "trial names the path of the page to click and its file";
  }
  return null;
}

// Why one choice of a list cannot be read, or null: a kind of the closed list, and what was chosen,
// where in the code, and what it rests on, each written out.
export function choiceProblem(entry) {
  if (entry === null || typeof entry !== "object" || Array.isArray(entry)) {
    return "a choice has a kind, what was chosen, where, and its basis";
  }
  const stranger = Object.keys(entry).find((key) => !CHOICE_KEYS.includes(key));
  if (stranger !== undefined) return `unknown key '${stranger}'`;
  if (!CHOICE_KINDS.includes(entry.kind)) return `kind is one of ${CHOICE_KINDS.join(", ")}`;
  const unwritten = ["what", "where", "basis"].find(
    (key) => typeof entry[key] !== "string" || entry[key].trim() === "",
  );
  if (unwritten !== undefined) return `${unwritten} is not a written text`;
  if (entry.change !== undefined && (typeof entry.change !== "string" || !entry.change.trim())) {
    return "change is the command that changes the choice, written out, or left out";
  }
  if (entry.quiet !== undefined && entry.quiet !== true) return "quiet is true, or left out";
  if (entry.verdict !== undefined && !CHOICE_VERDICTS.includes(entry.verdict)) {
    return `verdict is one of ${CHOICE_VERDICTS.join(", ")}`;
  }
  return null;
}

// Why the owner's verdict on a list cannot be read, or null: none, or one of the two verdicts with
// who gave it and the day, the words where the screen was not taken, and each choice marked as
// that verdict marks it (judged-list.mjs).
function verdictProblem(row) {
  const given = ["verdict", "said", "by", "on"].filter((key) => row[key] !== undefined);
  const marked = (row.choices ?? []).some((entry) => entry?.verdict !== undefined);
  if (row.verdict === undefined) {
    return given.length > 0 || marked
      ? "a list with no verdict keeps no words, name, day or choice verdict"
      : null;
  }
  if (!VERDICTS.includes(row.verdict)) return `verdict is one of ${VERDICTS.join(", ")}`;
  if (typeof row.by !== "string" || row.by.trim() === "") return "a verdict names who gave it";
  if (!isDay(row.on)) return "on is the day of the verdict, written YYYY-MM-DD";
  const said = typeof row.said === "string" && row.said.trim() !== "";
  if (row.said !== undefined && !said) return "said is the owner's words as said";
  if (row.verdict === "not-taken" && !said) return "a screen not taken keeps the owner's words";
  return choiceMarksProblem(row);
}

// The one mark a verdict gives a kind of choice: changed where its words changed any choice of the
// kind, agreed where it agreed one and changed none, and null where it judged none of the kind.
function verdictMark(list, kind) {
  const marks = (list.choices ?? []).filter((c) => c.kind === kind).map((c) => c.verdict);
  if (marks.includes("changed")) return "changed";
  return marks.includes("agreed") ? "agreed" : null;
}

// What the owner's verdicts say of each kind of choice, from the lists of the waiting list alone:
// how many choices of the kind were declared, how many the owner agreed with and how many the
// words changed, and whether the kind is quiet: its last QUIET_AFTER verdicts all agreed, each
// verdict counted once for the kind however many of its choices the list holds. The verdicts are
// taken in the order of their days, then of the lists' ids. Only kinds declared are named, in the
// order of CHOICE_KINDS.
export function choiceKinds(lists) {
  const byDay = (a, b) =>
    String(a.on).localeCompare(String(b.on)) ||
    String(a.id).localeCompare(String(b.id), "en", { numeric: true });
  const judged = lists.filter((list) => list.verdict !== undefined).sort(byDay);
  const counts = {};
  for (const kind of CHOICE_KINDS) {
    const declared = lists.flatMap((list) => list.choices ?? []).filter((c) => c.kind === kind);
    if (declared.length === 0) continue;
    const marks = judged
      .flatMap((list) => list.choices ?? [])
      .filter((c) => c.kind === kind && ["agreed", "changed"].includes(c.verdict))
      .map((c) => c.verdict);
    const last = judged
      .map((list) => verdictMark(list, kind))
      .filter((mark) => mark !== null)
      .slice(-QUIET_AFTER);
    counts[kind] = {
      declared: declared.length,
      agreed: marks.filter((mark) => mark === "agreed").length,
      changed: marks.filter((mark) => mark === "changed").length,
      quiet:
        !NEVER_QUIET.includes(kind) &&
        last.length === QUIET_AFTER &&
        last.every((mark) => mark === "agreed"),
    };
  }
  return counts;
}

// Every way a list of what a builder chose alone cannot be read, one line each.
function chosenProblems(row, at) {
  const found = [];
  const mark = markProblem(row, at);
  if (mark) found.push(mark);
  for (const key of Object.keys(row)) {
    if (!CHOSEN_KEYS.includes(key)) found.push(`${at}: unknown key '${key}'`);
  }
  if (
    typeof row.item !== "string" ||
    !row.item.startsWith("chosen:") ||
    itemProblem(row.item) !== null
  ) {
    found.push(`${at}: a list of what was chosen alone names its screen, as item chosen:<screen>`);
  }
  if (!Array.isArray(row.choices)) {
    found.push(`${at}: choices is a list, empty where nothing was chosen alone`);
  } else {
    for (const [index, entry] of row.choices.entries()) {
      const why = choiceProblem(entry);
      if (why) found.push(`${at}: choice ${index + 1}: ${why}`);
    }
  }
  if (row.chosen_on !== undefined && !isDay(row.chosen_on)) {
    found.push(`${at}: chosen_on is a day written YYYY-MM-DD`);
  }
  const verdict = Array.isArray(row.choices) ? verdictProblem(row) : null;
  if (verdict) found.push(`${at}: ${verdict}`);
  const repeats = repeatsProblem(row);
  if (repeats) found.push(`${at}: ${repeats}`);
  return found;
}

// ---- proposals (spec 0029) ------------------------------------------------------------------------

// A builder's proposal to change a rule, once the screen is built by the rule as it stands: the
// rule by its address, the rule as decided, what it serves and who says so, the change and why,
// the screen it came from and the screens it reaches, and two shots side by side or why there are
// none. The owner's answer adds `answer`, `by`, `on`, the words `said` where given, and `row`, the
// judgment of the decisions ledger the answer wrote, where it wrote one.
export const PROPOSAL_KEYS = [
  "id",
  "kind",
  "rule",
  "as_decided",
  "serves",
  "serves_by",
  "to",
  "why",
  "screen",
  "scope",
  "shots",
  "no_trial",
  "proposed_on",
  "answer",
  "said",
  "by",
  "on",
  "row",
  // The mark the plugin's writers put on what they file: see filedMark.
  "filed",
];
export const PROPOSAL_ANSWERS = ["taken", "refused"];
// Who says what a rule serves: its row of the ledger, the plugin's standard decisions, or the
// machine's own reading, said as such.
export const SERVES_BY = ["ledger", "plugin", "machine"];
export const PROPOSAL_PREFIX = "propose-";
// The three kinds of rule a proposal can name: a row of the decisions ledger, a row of the
// structure ledger (the entity `*` for every entity), a choice of the blueprint.
export const RULE =
  /^(?:decision:[A-Za-z0-9_.-]+|structure:(?:\*|[\p{L}\p{N}_-]+)\/[\p{L}\p{N}_-]+|choice:[a-z0-9_-]+)$/u;
// A rule's address as the part of a file's name: lowercase words and dashes, `*` said `every`.
export const ruleSlug = (rule) =>
  String(rule)
    .replace("*", "every")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
export const proposalId = (rule, n) => `${PROPOSAL_PREFIX}${ruleSlug(rule)}-${n}`;

// Every way a proposal cannot be read, one line each.
function proposalProblems(row, at) {
  const found = [];
  const mark = markProblem(row, at);
  if (mark) found.push(mark);
  for (const key of Object.keys(row)) {
    if (!PROPOSAL_KEYS.includes(key)) found.push(`${at}: unknown key '${key}'`);
  }
  if (typeof row.rule !== "string" || !RULE.test(row.rule)) {
    found.push(`${at}: rule is decision:ID, structure:ENTITY/TASK or choice:KEY`);
  }
  for (const key of ["as_decided", "serves", "to", "why", "screen"]) {
    if (typeof row[key] !== "string" || row[key].trim() === "") {
      found.push(`${at}: ${key} is not a written text`);
    }
  }
  if (!SERVES_BY.includes(row.serves_by)) {
    found.push(`${at}: serves_by is one of ${SERVES_BY.join(", ")}`);
  }
  if (!Array.isArray(row.scope) || !row.scope.every((one) => typeof one === "string")) {
    found.push(`${at}: scope is the list of the screens the rule reaches`);
  }
  const shots = row.shots !== undefined;
  if (shots === (row.no_trial !== undefined)) {
    found.push(`${at}: a proposal has its shots, or no_trial, why it has none; one of the two`);
  }
  if (
    shots &&
    !(
      Array.isArray(row.shots) &&
      row.shots.length === 2 &&
      row.shots.every((shot) => typeof shot === "string" && shot.trim() !== "")
    )
  ) {
    found.push(`${at}: shots are two: the screen as the rule stands, then the trial`);
  }
  if (row.no_trial !== undefined && (typeof row.no_trial !== "string" || !row.no_trial.trim())) {
    found.push(`${at}: no_trial is a written text`);
  }
  if (!isDay(row.proposed_on)) found.push(`${at}: proposed_on is a day written YYYY-MM-DD`);
  if (row.answer === undefined) {
    if (["said", "by", "on", "row"].some((key) => row[key] !== undefined)) {
      found.push(`${at}: words, a name, a day or a row with no answer`);
    }
  } else {
    if (!PROPOSAL_ANSWERS.includes(row.answer)) {
      found.push(`${at}: answer is one of ${PROPOSAL_ANSWERS.join(", ")}`);
    }
    if (typeof row.by !== "string" || row.by.trim() === "" || !isDay(row.on)) {
      found.push(`${at}: an answer with no name of who gave it, or no date`);
    }
    if (row.said !== undefined && (typeof row.said !== "string" || row.said.trim() === "")) {
      found.push(`${at}: said is the owner's words as said`);
    }
    if (row.row !== undefined && (typeof row.row !== "string" || row.row.trim() === "")) {
      found.push(`${at}: row is the id of the judgment the answer wrote`);
    }
  }
  return found;
}

// The id of a question kept as its own file is its file's name: no space, comma or slash, and no
// leading dot, which would hide the file from every reader of the folder. The shared file of
// before 0.7.0 keeps the rule it had, so that a list that was read is still read.
export const ID = /^(?!\.)[^\s,/\\]+$/;
const SHARED_ID = /^[^\s,]+$/;

// Why a screen's id cannot name its list of what was chosen alone, or null where it can.
export const chosenScreenProblem = (screen) =>
  itemProblem(chosenItem(screen)) || !ID.test(chosenId(screen, 1))
    ? `${screen} cannot name a screen: no space, colon, comma or slash`
    : null;
const byId = (a, b) => a.id.localeCompare(b.id, "en", { numeric: true });

// Every way the rows of a list cannot be read together: ids, and each row on its own. Rows whose
// id a ledger row has are refused, so that an answer names one question.
function rowsProblems(rows, ledgerIds, atOf, rule = ID) {
  const found = [];
  const seen = new Set();
  for (const [index, row] of rows.entries()) {
    const id = typeof row?.id === "string" ? row.id : "";
    const at = atOf(row, index);
    if (row === null || typeof row !== "object" || Array.isArray(row)) {
      found.push(`${at}: is not an object`);
      continue;
    }
    if (!rule.test(id)) {
      found.push(
        `${at}: no id, or an id with a space or a comma in it${rule === ID ? ", a slash, or a dot first" : ""}`,
      );
      continue;
    }
    if (seen.has(id)) found.push(`${at}: a second row has this id`);
    seen.add(id);
    if (ledgerIds.includes(id)) found.push(`${at}: the ledger has a row with this id`);
    found.push(...rowProblems(row, at));
  }
  return found;
}

const isFolder = (full) => existsSync(full) && statSync(full).isDirectory();

// The fragments of the folder: one JSON file per question, named after its id. Anything else in
// the folder that is not a .json file is no question, and is left alone.
function readFolder(root) {
  const folder = path.join(root, WAITING_FOLDER);
  const names = readdirSync(folder)
    .filter((name) => name.endsWith(".json") && !name.startsWith("."))
    .sort();
  const problems = [];
  const lower = new Map();
  for (const name of names) {
    const key = name.toLowerCase();
    if (lower.has(key)) {
      problems.push(
        `${WAITING_FOLDER}/${lower.get(key)} and ${WAITING_FOLDER}/${name} differ only by capitals, so a system that does not tell them apart keeps one`,
      );
    }
    lower.set(key, name);
  }
  const rows = [];
  const files = {};
  for (const name of names) {
    const file = `${WAITING_FOLDER}/${name}`;
    let row;
    try {
      row = JSON.parse(readFileSync(path.join(folder, name), "utf8"));
    } catch {
      problems.push(`${file} is not JSON`);
      continue;
    }
    const id = name.slice(0, -".json".length);
    if (row && typeof row === "object" && row.id !== id) {
      problems.push(
        `${file} holds ${row.id === undefined ? "no id" : `the question ${row.id}`}: a question's file is named after its id, so it is ${WAITING_FOLDER}/${row.id ?? "ID"}.json`,
      );
      continue;
    }
    rows.push(row);
    files[id] = file;
  }
  return { rows, files, problems };
}

// The waiting list of a repository, in whichever shape it keeps it. Null when it has none. Throws
// with every reason when it cannot be read. `ledgerIds` are the ids of the decision ledger.
//   shape  "folder" or "file"
//   rows   the questions and permissions, in the order of their ids for a folder, as written for
//          a file
//   chosen the lists of what a builder chose alone, in the order of their ids: never among rows,
//          so a reader of questions meets none
//   files  where each row is written, by id
//   list   the shared file as data, for the file shape
export function readWaiting(root, ledgerIds = []) {
  const hasFile = existsSync(path.join(root, WAITING_LIST));
  const hasFolder = isFolder(path.join(root, WAITING_FOLDER));
  if (hasFile && hasFolder) {
    throw new Error(
      `${WAITING_LIST} is there beside ${WAITING_FOLDER}, so the waiting list has two sources: the folder is one file per question; split the file into it, or take one away`,
    );
  }
  if (hasFolder) {
    const { rows, files, problems } = readFolder(root);
    problems.push(
      ...rowsProblems(rows, ledgerIds, (row) => files[row?.id] ?? `${WAITING_FOLDER}/?`),
    );
    if (problems.length > 0) throw new Error(problems.join("; "));
    const kept = [...rows].sort(byId);
    return {
      shape: "folder",
      rows: kept.filter((row) => row.kind !== "chosen" && row.kind !== "proposal"),
      chosen: kept.filter((row) => row.kind === "chosen"),
      proposals: kept.filter((row) => row.kind === "proposal"),
      files,
      list: null,
    };
  }
  if (!hasFile) return null;
  let list;
  try {
    list = JSON.parse(readFileSync(path.join(root, WAITING_LIST), "utf8"));
  } catch {
    throw new Error(`${WAITING_LIST} is not JSON`);
  }
  const problems = (() => {
    if (list === null || typeof list !== "object" || Array.isArray(list))
      return ["is not an object"];
    if (typeof list.version !== "number") return ["no version"];
    if (list.version > LIST_VERSION) {
      return [`has version ${list.version}, newer than this plugin reads (${LIST_VERSION})`];
    }
    if (!Array.isArray(list.rows)) return ["no rows"];
    if (list.rows.some((row) => row?.kind === "chosen" || row?.kind === "proposal")) {
      return [
        `a list of what was chosen alone, or a proposal, is one file of ${WAITING_FOLDER}, never a row of the shared file`,
      ];
    }
    return rowsProblems(
      list.rows,
      ledgerIds,
      (row, index) => (typeof row?.id === "string" && row.id !== "" ? row.id : `row ${index + 1}`),
      SHARED_ID,
    );
  })();
  if (problems.length > 0) throw new Error(`${WAITING_LIST}: ${problems.join("; ")}`);
  const files = Object.fromEntries(list.rows.map((row) => [row.id, WAITING_LIST]));
  return { shape: "file", rows: list.rows, chosen: [], proposals: [], files, list };
}

// The questions the folder holds on disk, as each file reads, whatever else is beside it: what a
// split reads back before it takes the shared file away.
export function folderRows(root) {
  const { rows, problems } = readFolder(root);
  return { rows, problems };
}

// The questions another one replaces, each by its id with the id of the one that replaces it: a
// question waits no longer once a newer one takes its place.
export function replacedBy(rows = []) {
  const found = new Map();
  for (const row of rows) {
    if (row?.kind === "permission" || !Array.isArray(row?.replaces)) continue;
    for (const id of row.replaces) if (!found.has(id)) found.set(id, row.id);
  }
  return found;
}

// The file one question is written to when the list is a folder.
export const questionFile = (id) => `${WAITING_FOLDER}/${id}.json`;
