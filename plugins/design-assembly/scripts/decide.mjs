// The decision sheet: every question that waits on the owner of a repository, on one sheet, each
// with one recommendation and what it rests on, answered in one go. Without answers it writes
// nothing. With answers it writes each one where the question lives, with the name of the person
// who answered and the date; a refusal stays, with what the person said. It never writes an answer
// nobody gave, and it calls no model.
// A building agent asks before it builds, with --ask, only what is hard to undo by a closed list of
// items, or what two decided sources say two ways (--conflict): one new file of the waiting list,
// and no shared file touched. Any other choice it makes itself, builds on, and declares with
// --chosen once the screen is built: one new list of the waiting list for that screen, which is no
// question and stops nothing (spec 0024). A command that queues its own questions through
// queue.mjs asks as it did. One shared waiting list is split with --split.
// Usage: node decide.mjs [--target DIR] [--only ID[,ID]] [--answers FILE [--by NAME] [--on DATE]]
//                        [--ask QUESTION --recommend TEXT --because TEXT (--hard-to-undo |
//                        --easy-to-undo) [--item KIND:WHICH] [--conflict SOURCE ...] [--id ID]
//                        [--on DATE]]
//                        [--chosen --screen ID [--choice JSON ...] [--on DATE]]
//                        [--read-from FILE [--on DATE]]
//                        [--owner-key FILE [--by NAME]]
//                        [--split] [--dry-run] [--json]
// Exit: 0 no question waits; 1 questions wait on the owner; 2 a wrong call, answers that cannot be
// taken, or a repository that cannot be read. On 2 nothing is written. The call is read and ended
// by the common contract of every command (command.mjs).
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, statSync, unlinkSync } from "node:fs";
import path from "node:path";
import { env, execPath, stdout } from "node:process";
import { fileURLToPath } from "node:url";

import {
  answersFileFor,
  channelWrites,
  diskReader,
} from "../templates/tools/design-assembly/answers.mjs";
import { fingerprintOf, OWNER_KEYS, SIG } from "../templates/tools/design-assembly/signatures.mjs";
import { ownerKeyCall, ownerKeyReport } from "./owner-key.mjs";
import { LEDGERS, newerLedgers } from "../templates/tools/design-assembly/contract.mjs";
import { lineWidth, renderJson } from "../templates/tools/design-assembly/json.mjs";
import { LEDGER, mergeLedger, readLedger } from "../templates/tools/design-assembly/ledger.mjs";
import {
  addEntry,
  labelsOf,
  RELEASE_NOTES,
} from "../templates/tools/design-assembly/release-notes.mjs";
import { DEFAULT_STYLESHEET, findStylesheet } from "../templates/tools/design-assembly/styles.mjs";
import { ledgerText } from "../templates/tools/design-assembly/screen-fragments.mjs";
import {
  readScreenLedger,
  SCREEN_LEDGER,
} from "../templates/tools/design-assembly/screen-ledger.mjs";
import {
  answerProblem,
  choiceProblem,
  choiceSaid,
  chosenCandidate,
  chosenId,
  chosenItem,
  chosenScreenProblem,
  folderRows,
  takesMany,
  HARD_TO_UNDO,
  hardToUndo,
  ID,
  isDay,
  itemProblem,
  asksOwner,
  conventionNote,
  conventionProblem,
  MODEL_CHANGES,
  mustAsk,
  OWNER_RULES,
  questionFile,
  readWaiting,
  replacedBy,
  CHOICE_KINDS,
  REPOSITORY_LAYOUT,
  rowProblems,
  SETUP,
  sharedNames,
  STAMP,
  UNCONFIRMED,
  WAITING_FOLDER,
  WAITING_LIST,
} from "../templates/tools/design-assembly/waiting.mjs";
import { ROW_CHOICES, RULES_PAGE, writeFiles, writtenFiles } from "./apply.mjs";
import { actionRulesOf, ruleLine, withSameSection } from "./action-rules.mjs";
import { RULES_TITLE } from "./lengths.mjs";
import {
  branchAnswers,
  branchBase,
  ownerKeysOnMain,
} from "../templates/tools/design-assembly/owner-calls.mjs";
import {
  acceptanceMark,
  closingTail,
  firstWords,
  readSlips,
  SLIPS_FILE,
  slipKey,
  slipPlace,
  withoutAcceptance,
} from "../templates/tools/design-assembly/governance.mjs";
import { setupLine, setupListFile } from "./setup-declared.mjs";
import { filed } from "./filed.mjs";
import { branchOf, namedMain } from "./brief-branch.mjs";
import { fileChange, finish as finishText, readCall, Refusal, refuse, start } from "./command.mjs";
import { blindLine, LIMITS_FLAG, limitsShown, speaking } from "./limit-words.mjs";
import { readFromReport, recordReadFrom } from "./read-from.mjs";
import { DECIDE, PERSON_CALLS } from "./audit.mjs";
import { choiceOf, COLOR_ROLES, listedSource, valuesOf } from "./color-roles.mjs";
import { principleOfRow } from "./principles.mjs";
import { proposalAnswers, proposalLines, proposalsPart, proposeOf } from "./propose.mjs";
import { status } from "./status.mjs";
import { TOOL_COPY, VERSION } from "./stamp.mjs";
import { toolHome, toolPredates, upgradeFirst } from "./tool-knows.mjs";
import { listLines, listsPart, markQuiet, READING, verdictsOf } from "./verdict.mjs";

// What this command says to a person keeps the codes of the plugin's limits with the machine.
const finish = speaking(finishText);

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const json = (file) => JSON.parse(readFileSync(path.join(PLUGIN, file), "utf8"));
const LIMITS = json("references/limits.json").limits;
const LAYERS = json("references/layers.json").layers;
const LIMITS_FILE = "references/limits.json of this plugin";
const BLUEPRINT = LEDGERS.blueprint.file;

// The waiting list (waiting.mjs): questions that wait on the owner and are not rows of a design
// ledger. A repository may have none. It is not one of the ledgers of the contract.
export { WAITING_FOLDER, WAITING_LIST };
const ANSWERS_SAID = { keep: "kept", refuse: "refused", value: "answered" };
// The words an answer starts with, in the two languages the sheet is answered in. Anything else is
// a value: the person's own answer, in their words.
const WORDS = {
  giữ: "keep",
  giu: "keep",
  keep: "keep",
  bác: "refuse",
  bac: "refuse",
  refuse: "refuse",
};
// What a row of the ledger says once a person answered it.
const VERBS = { keep: "confirmed", refuse: "refused", value: "answered" };
const ANSWER_OF = Object.fromEntries(Object.entries(VERBS).map(([answer, verb]) => [verb, answer]));
// Where the repository's theme names the stylesheet its values are read from.
const THEME_FILE = "design/theme.json";
// The layers every other layer is built on: an answer there is hard to undo.
const BASE_LAYERS = ["context", "foundations"];
// Where the channel of answers names a row of the decision ledger, a question of the waiting list
// and a choice of the blueprint, before the id or the key. A choice asked again on the sheet has the
// place for its id.
const DECISION_PLACE = "decision:";
const WAITING_PLACE = "waiting:";
const BLUEPRINT_PLACE = "blueprint:";
const ESCAPE_PLACE = "escape:";

const read = (root, file) =>
  existsSync(path.join(root, file)) ? readFileSync(path.join(root, file), "utf8") : null;

// Everything the sheet is made from, read once: the rows of the ledger, what the status says waits
// in them, and the waiting list.
export function readState(root) {
  const rows = readLedger(root) ?? [];
  const waiting = status(root).waiting;
  const list = readWaiting(
    root,
    rows.map((row) => String(row.id)),
  );
  // The owner's words no answer holds on this branch, as the gate judges them (a family's words
  // once the repository left a core no branch pins, words written by hand), by their place: a row
  // of the ledger, a question of the waiting list or a choice of the blueprint is asked again, so
  // the owner's answer goes through the channel (spec 0031, mechanism 2).
  const askAgain = new Set(branchAnswers(root, { main: namedMain(root) })?.unmatched ?? []);
  return {
    rows,
    waiting,
    list,
    blueprint: existsSync(path.join(root, BLUEPRINT)),
    askAgain,
    choicesAgain: choicesAskedAgain(root, askAgain),
    escapes: escapesToAccept(read(root, SLIPS_FILE), askAgain),
  };
}

// The lines of the record of escapes the owner can accept on the sheet (the owner's answer of
// 2026-12-07): a line nothing closes, and a line whose acceptance no file of answers holds, asked
// again. Each has an id of its day and its key, a hash of the line without its acceptance: a line
// put above it moves no id, and a line changed since the sheet was read has another, so the old
// one is refused. Its place in the channel is its day and its key too. Lines the same word for word
// share a key, and are asked once: the question says how many lines its answer writes, and the
// file of answers keeps that count, so a line added after it is asked again.
function escapesToAccept(text, askAgain) {
  const asked = new Set();
  const lines = readSlips(text).map(slipPlace);
  return readSlips(text).flatMap((cells) => {
    const [date = "", what = "", layer = ""] = cells;
    const last = cells.length > 3 ? cells.at(-1) : "";
    const place = slipPlace(cells);
    const again = askAgain.has(place);
    if ((!again && closingTail(last) !== null) || asked.has(place)) return [];
    asked.add(place);
    const key = slipKey(cells);
    const count = lines.filter((other) => other === place).length;
    return [{ id: `${ESCAPE_PLACE}${date}/${key}`, date, what, layer, place, again, key, count }];
  });
}

// The choices of the blueprint asked again: the key, its layer, the value chosen and who the
// blueprint says answered it.
function choicesAskedAgain(root, askAgain) {
  const keys = [...askAgain]
    .filter((where) => where.startsWith(BLUEPRINT_PLACE))
    .map((where) => where.slice(BLUEPRINT_PLACE.length));
  if (keys.length === 0) return [];
  const layers = JSON.parse(read(root, BLUEPRINT) ?? "null")?.layers ?? {};
  return keys.flatMap((key) =>
    Object.entries(layers)
      .filter(([, layer]) => layer?.answered?.[key])
      .map(([layer, data]) => ({
        key,
        layer,
        value: data.choice?.[key] ?? null,
        by: data.answered[key].by ?? null,
        on: data.answered[key].on ?? null,
      })),
  );
}

// The sheet of a repository as it is now. `questions` take an answer here. `elsewhere` wait on the
// owner too, and another command records their answer. `permissions` are the owner's to give, step
// by step: no answer settles one, so they are listed and never counted.
function sheetOf({
  rows,
  waiting,
  list,
  blueprint = false,
  askAgain = new Set(),
  choicesAgain = [],
  escapes = [],
}) {
  const rowOf = (id) => rows.find((row) => String(row.id) === id);
  const questions = [];
  const elsewhere = [];
  for (const item of waiting) {
    const row = rowOf(item.id);
    if (row && UNCONFIRMED.test(row.note ?? "")) {
      questions.push({
        id: item.id,
        source: "ledger",
        group: null,
        question: item.question,
        recommendation: item.recommendation,
        basis: item.basis,
        hard_to_undo: BASE_LAYERS.includes(row.layer),
        where: LEDGER,
        if_refused: null,
      });
    } else if (!row && PERSON_CALLS[item.id]) {
      // A call only a person can make, with no row yet: asked here, and the answer writes its row
      // (spec 0028, mechanism 3).
      questions.push({
        id: item.id,
        source: "ledger",
        group: null,
        question: item.question,
        recommendation: item.recommendation,
        basis: item.basis,
        hard_to_undo: BASE_LAYERS.includes(PERSON_CALLS[item.id].layer),
        where: LEDGER,
        if_refused: null,
        new_row: true,
      });
    } else if (blueprint && COLOR_ROLES.questions[item.id] && item.answer === DECIDE) {
      // A question of the table of colour roles, answered here in the owner's words: the answer is
      // written into the blueprint and the guide applies it (spec 0028; the 26.6 re-run).
      questions.push({
        id: item.id,
        source: "ledger",
        group: null,
        question: item.question,
        recommendation: item.recommendation,
        basis: item.basis,
        hard_to_undo: false,
        where: BLUEPRINT,
        if_refused: null,
        role_words: true,
      });
    } else {
      // Waits on another command: the sheet names it.
      elsewhere.push({
        id: item.id,
        source: "ledger",
        question: item.question,
        recommendation: item.recommendation,
        basis: item.basis,
        answer_with: item.answer,
      });
    }
  }
  const answered = [];
  for (const row of rows) {
    const stamped = STAMP.exec(row.note ?? "");
    if (!stamped || UNCONFIRMED.test(row.note)) continue;
    if (askAgain.has(`${DECISION_PLACE}${row.id}`)) {
      questions.push({
        id: String(row.id),
        source: "ledger",
        group: null,
        question: `the ledger says ${stamped[2]} answered this on ${stamped[3]}, but no answer of the owner holds these words on this branch: does the owner keep them?`,
        recommendation: "keep, if the row says what the owner wants",
        basis: row.note,
        hard_to_undo: BASE_LAYERS.includes(row.layer),
        where: LEDGER,
        if_refused: null,
        asked_again: true,
      });
      continue;
    }
    answered.push({
      id: String(row.id),
      source: "ledger",
      answer: ANSWER_OF[stamped[1]],
      said: stamped[4] ?? null,
      by: stamped[2],
      on: stamped[3],
    });
  }
  const permissions = [];
  // A question a newer one replaces waits no longer: it is listed apart, and takes no answer.
  const replaced = [];
  const newer = replacedBy(list?.rows ?? []);
  for (const row of list?.rows ?? []) {
    if (row.kind !== "permission" && !row.answer && newer.has(row.id)) {
      replaced.push({ id: row.id, source: "waiting-list", replaced_by: newer.get(row.id) });
    } else if (row.kind === "permission") {
      permissions.push({
        id: row.id,
        source: "waiting-list",
        group: row.group ?? null,
        what: row.question,
      });
    } else if (row.answer && !askAgain.has(`${WAITING_PLACE}${row.id}`)) {
      // The owner's choice of a mark among the candidates its question offers: which one.
      const chosen = chosenCandidate(row);
      answered.push({
        id: row.id,
        source: "waiting-list",
        answer: row.answer,
        said: row.said ?? null,
        by: row.by,
        on: row.on,
        ...(chosen ? { item: row.item, chosen } : {}),
      });
    } else {
      questions.push({
        id: row.id,
        source: "waiting-list",
        group: row.group ?? null,
        question: row.question,
        // The list is a person's or a machine's writing: where it gives no recommendation the
        // sheet says so, and where it gives no basis or does not say how hard it is to undo, null.
        recommendation: row.recommendation ?? "none given: the waiting list does not recommend one",
        basis: row.basis ?? null,
        hard_to_undo: row.hard_to_undo ?? null,
        where: row.where ?? null,
        if_refused: row.if_refused ?? null,
        // A choice among named things: what the owner picks from, the recommended one first.
        ...(row.candidates ? { item: row.item ?? null, candidates: row.candidates } : {}),
        // What an item is let off, kept or refused as one list.
        ...(row.exemptions ? { exemptions: row.exemptions } : {}),
        // The decided sources that say two things, where the question asks which stands.
        ...(row.conflict ? { conflict: row.conflict } : {}),
        // An answer no file of answers holds: asked again, the new answer replaces it.
        ...(row.answer ? { asked_again: true } : {}),
      });
    }
  }
  // A choice of the blueprint whose answer no file of answers holds: asked again, keep writes who
  // answered it now, refuse takes the words away and leaves the choice as the plugin's.
  for (const choice of choicesAgain) {
    questions.push({
      id: `${BLUEPRINT_PLACE}${choice.key}`,
      source: "blueprint",
      group: null,
      question: `the blueprint says ${choice.by} answered ${choice.key} (${JSON.stringify(choice.value)}) on ${choice.on}, but no answer of the owner holds these words on this branch: does the owner keep the choice?`,
      recommendation: "keep, if the choice is what the owner wants",
      basis: `${BLUEPRINT}, layer ${choice.layer}`,
      hard_to_undo: BASE_LAYERS.includes(choice.layer),
      where: BLUEPRINT,
      if_refused: "the words are taken away; the choice stays, as the plugin's, not the owner's",
      asked_again: true,
    });
  }
  // A line of the record of escapes the owner can accept not to hold: answered with keep and the
  // owner's words, which the line keeps after its mark (the owner's answer of 2026-12-07).
  for (const line of escapes) {
    const many =
      line.count > 1
        ? ` (${line.count} lines the same word for word: one answer writes ${line.count === 2 ? "both" : `all ${line.count}`})`
        : "";
    questions.push({
      id: line.id,
      source: "escapes",
      group: null,
      question: line.again
        ? `«${line.what}» (${line.date}, ${line.layer})${many} is accepted with words no answer of the owner holds on this branch: does the owner accept not to hold it?`
        : `«${line.what}» (${line.date}, ${line.layer})${many} slipped past the checks and nothing closes it: does the owner accept not to hold it?`,
      recommendation:
        "close it with a check or a decision where one holds it; accept, with the owner's words, only what the owner chooses to live with",
      basis: `${SLIPS_FILE}, the line of ${line.date} «${firstWords(line.what)}»`,
      hard_to_undo: false,
      where: SLIPS_FILE,
      if_refused: "the line stays open: a check or a decision closes it",
      place: line.place,
      ...(line.again ? { asked_again: true } : {}),
    });
  }
  // The lists of what a builder chose alone, with the owner's verdicts and the count of each kind:
  // no question, so they are counted apart, and only where the repository has some.
  return {
    questions,
    answered,
    elsewhere,
    permissions,
    replaced,
    ...listsPart(list?.chosen ?? []),
    ...proposalsPart(list?.proposals ?? []),
  };
}

// A list of exemptions as the sheet lays it out, readable at fifty or more: one line for each
// rule and reason, with how many files it lets off, and the files beneath it.
export function exemptionLines(exemptions) {
  const groups = new Map();
  for (const { rule, file, reason } of exemptions) {
    const key = `${rule}\n${reason}`;
    groups.set(key, { rule, reason, files: [...(groups.get(key)?.files ?? []), file] });
  }
  const rules = new Set(exemptions.map((entry) => entry.rule));
  return [
    `      exemptions: keep lets the item off all ${exemptions.length}, on ${rules.size} ${rules.size === 1 ? "rule" : "rules"}; refuse lets it off none`,
    ...[...groups.values()].flatMap(({ rule, reason, files }) => [
      ...wrapped(`${rule} (${files.length}): ${reason}`.split(" "), "        ", " ", "          "),
      ...wrapped(files, "           ", ", "),
    ]),
  ];
}

// How wide a line of files may run before the sheet wraps it. Every file is shown: none is left out.
const SHEET_WIDTH = 100;

// Words, or names joined by commas, wrapped into lines no wider than the sheet where each one fits:
// the first line at its indent, the lines after it at theirs.
function wrapped(parts, indent, joint, after = indent) {
  const lines = [];
  let line = "";
  const room = () => (lines.length === 0 ? indent : after).length;
  for (const [index, part] of parts.entries()) {
    const piece = joint === ", " && index < parts.length - 1 ? `${part},` : part;
    if (line !== "" && room() + line.length + 1 + piece.length > SHEET_WIDTH) {
      lines.push(`${lines.length === 0 ? indent : after}${line}`);
      line = piece;
    } else {
      line = line === "" ? piece : `${line} ${piece}`;
    }
  }
  if (line !== "") lines.push(`${lines.length === 0 ? indent : after}${line}`);
  return lines;
}

const PARTS = ["questions", "answered", "elsewhere", "permissions", "replaced"];

// The sheet narrowed to the ids named. An id the sheet does not have is a wrong call.
function narrow(result, only) {
  if (only === null) return result;
  const known = new Set(PARTS.flatMap((part) => result[part].map((item) => item.id)));
  const strangers = only.filter((id) => !known.has(id));
  if (strangers.length > 0) {
    throw new Error(`--only names ${strangers.join(", ")}, which this sheet does not have`);
  }
  // The lists of what a builder chose alone are no questions: a narrowed sheet leaves them out.
  return Object.fromEntries(
    PARTS.map((part) => [part, result[part].filter((item) => only.includes(item.id))]),
  );
}

export function sheet(root, { only = null } = {}) {
  return narrow(sheetOf(readState(root)), only);
}

// The answers of a file: one line per answer, the id, then a word or a value. Empty lines and lines
// that start with # are skipped.
export function parseAnswers(text) {
  const answers = [];
  for (const [index, raw] of text.split(/\r?\n/).entries()) {
    const line = raw.normalize("NFC").trim();
    if (line === "" || line.startsWith("#")) continue;
    const at = `line ${index + 1}`;
    const [, id, rest] = /^(\S+)(?:\s+(.*))?$/.exec(line);
    if (!rest) throw new Error(`${at}: ${id} has no answer after it`);
    // The machine's reading of the owner's words on a list, beside the owner's verdict: a JSON
    // object after the word «reading» (spec 0024). It is no answer of the owner.
    const reading = new RegExp(`^${READING}\\s+(\\{.*\\})$`).exec(rest);
    if (reading) {
      if (answers.some((answer) => answer.id === id && answer.answer === READING)) {
        throw new Error(`${at}: ${id} has two readings`);
      }
      answers.push({ id, answer: READING, reading: reading[1] });
      continue;
    }
    if (answers.some((answer) => answer.id === id && answer.answer !== READING)) {
      throw new Error(`${at}: ${id} is answered twice`);
    }
    const [, word, more] = /^(\S+)(?:\s+(.*))?$/.exec(rest);
    const answer = WORDS[word.toLowerCase()];
    // `text` keeps the whole answer: a proposal reads it word for word (propose.mjs).
    if (answer) answers.push({ id, answer, said: more ?? null, text: rest });
    else answers.push({ id, answer: "value", said: rest, text: rest });
  }
  return answers;
}

const stampOf = ({ answer, said }, by, on) =>
  `${VERBS[answer]} by ${by} on ${on}${said ? `: ${said}` : ""}`;

// The note of a row with the clause that says nobody confirmed it taken out, and the answer put
// last. Whatever else the note says is kept.
function answeredNote(note, stamp) {
  const parts = note.split(/(; |\. )/);
  for (let index = 0; index < parts.length; index += 2) {
    if (!UNCONFIRMED.test(parts[index])) continue;
    // The clause goes with the separator before it, or the one after it when it comes first.
    parts.splice(index === 0 ? 0 : index - 1, 2);
    index -= 2;
  }
  const rest = parts.join("").trim();
  return rest === "" ? stamp : `${rest}; ${stamp}`;
}

// The value of a `note:` line as it is written in the file, with its quoting undone.
function noteValue(written) {
  const value = written.trim();
  if (value.startsWith('"')) return JSON.parse(value);
  if (value.startsWith("'") && value.endsWith("'")) return value.slice(1, -1).replace(/''/g, "'");
  return value;
}

// The ledger with the note of one row rewritten. Only that line changes: every other byte of the
// file, the rest of the row included, stays as it is. A row asked again (`again`) gives up the
// answer it carried for the new one: the words before it stay.
function restamp(text, id, stamp, { again = false } = {}) {
  const lines = text.split("\n");
  const isRow = (line) => /^\s*-\s+id:/.test(line);
  const idOf = (line) =>
    /^\s*-\s+id:\s*(.*)$/
      .exec(line)[1]
      .trim()
      .replace(/^(["'])(.*)\1$/, "$2");
  const start = lines.findIndex((line) => isRow(line) && idOf(line) === id);
  let end = lines.findIndex((line, index) => index > start && isRow(line));
  if (end === -1) end = lines.length;
  const at = lines.findIndex(
    (line, index) => index > start && index < end && /^\s*note:/.test(line),
  );
  if (start === -1 || at === -1) throw new Error(`${LEDGER}: the note of ${id} cannot be found`);
  const [, lead, written] = /^(\s*note:\s*)(.*)$/.exec(lines[at]);
  let before;
  try {
    before = noteValue(written);
  } catch {
    throw new Error(`${LEDGER}: the note of ${id} cannot be read`);
  }
  // The readers of the ledger do not undo an escape, so a note is written without one.
  if (/["\\]/.test(stamp)) {
    throw new Error(
      `${id}: a note of the ledger cannot keep a double quote or a backslash; say it without`,
    );
  }
  const carried = again ? STAMP.exec(String(before)) : null;
  const note = answeredNote(
    carried ? String(before).slice(0, carried.index) : String(before),
    stamp,
  );
  if (UNCONFIRMED.test(note)) {
    throw new Error(
      `${id}: with these words the row would still read as not confirmed; say it in other words`,
    );
  }
  lines[at] = `${lead}${JSON.stringify(note)}`;
  return { text: lines.join("\n"), note };
}

// The row a person's answer to a call with no row writes: in the call's layer, a judgment that
// rests on the stylesheet the repository's values are read from, with who answered and when.
function newRow(root, id, stamp) {
  if (/["\\]/.test(stamp)) {
    throw new Error(
      `${id}: a note of the ledger cannot keep a double quote or a backslash; say it without`,
    );
  }
  if (UNCONFIRMED.test(stamp)) {
    throw new Error(
      `${id}: with these words the row would read as not confirmed; say it in other words`,
    );
  }
  let named;
  try {
    named = JSON.parse(read(root, THEME_FILE) ?? "null")?.stylesheet ?? null;
  } catch {
    named = null;
  }
  const source = typeof named === "string" ? named : (findStylesheet(root) ?? DEFAULT_STYLESHEET);
  return { id, layer: PERSON_CALLS[id].layer, kind: "judgment", source, note: stamp };
}

// Confirming a row the guide writes for more than one choice confirms each, with who answered and
// when: the guide asks for that on these choices.
const CHOICES_OF_ROW = ROW_CHOICES;

// Where the guide reads that a person confirmed one of its proposals: the row it writes from the
// blueprint says "proposal" again on its next run unless the blueprint lists the choice.
function confirmInBlueprint(blueprint, row, { by, on } = {}) {
  if (!String(row.source ?? "").startsWith(BLUEPRINT)) return null;
  // A design principle is the owner's once the blueprint says they gave it.
  const principle = principleOfRow(blueprint, row.id);
  if (principle) {
    if (principle.confirmed || blueprint.layers.context.status !== "decided") return null;
    const entry = blueprint.layers.context.principles.find((item) => item.id === principle.id);
    entry.source = "user";
    return `context lists the principle ${principle.id} as the owner's, so the guide keeps it`;
  }
  const keys = CHOICES_OF_ROW[String(row.id)] ?? [String(row.id).replaceAll("-", "_")];
  const layer = LAYERS.find((item) =>
    (item.choices ?? []).some((choice) => choice.key === keys[0]),
  );
  const entry = layer ? blueprint?.layers?.[layer.id] : null;
  if (!entry || entry.status !== "decided" || entry.source === "user") return null;
  const fresh = keys.filter((key) => !(entry.confirmed ?? []).includes(key));
  if (fresh.length === 0) return null;
  entry.confirmed = [...(entry.confirmed ?? []), ...fresh];
  if (String(row.id) in CHOICES_OF_ROW) {
    entry.answered = {
      ...entry.answered,
      ...Object.fromEntries(fresh.map((key) => [key, { by, on }])),
    };
  }
  return `${layer.id} lists ${fresh.join(", ")} as confirmed, so the guide keeps the answer`;
}

// The answers put where each question lives. Returns the files to write, what changes in each, and
// the sheet as it is once they are written. Throws, and nothing is written, when one answer cannot
// be taken.
function record(root, state, answers, { by, on, only }) {
  // The answers to proposals are taken last, on the files the others leave (spec 0029).
  const proposals = new Set((state.list?.proposals ?? []).map((row) => row.id));
  const onProposals = answers.filter((item) => item.answer !== READING && proposals.has(item.id));
  const outsider = only === null ? undefined : onProposals.find((item) => !only.includes(item.id));
  if (outsider) throw new Error(`${outsider.id} is not one of the proposals --only names`);
  const recorded = recordQuestionsAndLists(
    root,
    state,
    answers.filter((item) => !onProposals.includes(item)),
    { by, on, only },
  );
  const taken =
    onProposals.length === 0
      ? { files: {}, changes: {}, answered: [], entries: [] }
      : proposalAnswers(root, state, onProposals, { by, on, texts: recorded.files });
  const changes = { ...recorded.changes };
  for (const [file, said] of Object.entries(taken.changes)) {
    changes[file] = [...(changes[file] ?? []), ...said];
  }
  const files = { ...recorded.files, ...taken.files };
  const proposalsAfter = (state.list?.proposals ?? []).map(
    (row) => taken.answered.find((after) => after.id === row.id) ?? row,
  );
  // An entry of the release notes for each answer to a proposal, and one for the other answers
  // where they change a rule.
  const entries = [...taken.entries];
  const ruled = Object.keys(recorded.files).filter(isRuleFile);
  if (ruled.length > 0) entries.unshift(answersEntry(recorded, { by, on, files: ruled }));
  if (entries.length > 0) {
    const labels = labelsOf(root);
    let notes = read(root, RELEASE_NOTES);
    for (const entry of entries) notes = addEntry(notes, entry, labels);
    files[RELEASE_NOTES] = notes;
    changes[RELEASE_NOTES] = entries.map((entry) => `an entry on top: ${entry.title}`);
  }
  return {
    ...recorded,
    files,
    changes,
    after: { ...recorded.after, ...proposalsPart(proposalsAfter) },
    proposals: taken.answered.map((row) => ({
      id: row.id,
      rule: row.rule,
      answer: row.answer,
      said: row.said ?? null,
      row: row.row ?? null,
    })),
  };
}

// The files that hold a rule, as the release notes count one changed.
const isRuleFile = (file) =>
  file === LEDGER || file === BLUEPRINT || /^design\/structure(\.yaml$|\/)/.test(file);

// The entry of the release notes for the answers of one call that change a rule: a row of the
// ledger answered, a judgment or a row of the structure ledger from a verdict.
function answersEntry({ moved, verdicts = [] }, { by, on, files }) {
  const answered = moved.map((item) => `${item.id} ${SAID[item.answer]}`);
  const judged = verdicts
    .filter((item) => item.verdict === "not-taken")
    .map((item) => `${item.id} not taken${item.said ? `: «${item.said}»` : ""}`);
  return {
    on,
    title: judged.length > 0 ? "rules from the owner's verdicts" : "answers on the decision sheet",
    what: [...answered, ...judged].join("; ") || files.join(", "),
    why: "the owner's answers on the decision sheet",
    by,
    lines: [`files: ${files.join(", ")}`],
    plugin: VERSION,
    marker: { kind: judged.length > 0 ? "verdict" : "answers" },
  };
}

// The answers to questions and the verdicts on lists, put where each lives.
function recordQuestionsAndLists(root, state, answers, { by, on, only }) {
  // The verdicts on lists of what was chosen alone, and the readings beside them, are taken apart
  // from the answers to questions, after them, on the files those leave.
  const lists = new Set((state.list?.chosen ?? []).map((row) => row.id));
  const onLists = answers.filter((item) => item.answer === READING || lists.has(item.id));
  const outside = only === null ? undefined : onLists.find((item) => !only.includes(item.id));
  if (outside) throw new Error(`${outside.id} is not one of the lists --only names`);
  const asked = recordAnswers(
    root,
    state,
    answers.filter((item) => !onLists.includes(item)),
    { by, on, only },
  );
  if (onLists.length === 0) return { ...asked, verdicts: [] };
  const predates = toolPredates(root, {
    file: "waiting.mjs",
    word: "CHOICE_VERDICTS",
    part: "the owner's verdict on a list of what was chosen alone",
    what: "list",
  });
  if (predates) throw new Error(`${predates}, then give the verdict again`);
  const judged = verdictsOf(root, state, onLists, {
    by,
    on,
    texts: { [LEDGER]: asked.files[LEDGER] ?? read(root, LEDGER) },
    lineWidth: lineWidth(root),
    render: renderJson,
    // A tool copy older than the lane of proposals does not know the key `repeats` of a list.
    marksRepeats: !toolPredates(root, {
      file: "waiting.mjs",
      word: "PROPOSAL_KEYS",
      part: "a complaint repeated",
      what: "list",
    }),
  });
  const changes = { ...asked.changes };
  for (const [file, said] of Object.entries(judged.changes)) {
    changes[file] = [...(changes[file] ?? []), ...said];
  }
  const written = judged.judgments.map((row) => ({
    id: row.id,
    source: "ledger",
    answer: "value",
    said: STAMP.exec(row.note)[4],
    by,
    on,
  }));
  return {
    files: { ...asked.files, ...judged.files },
    changes,
    after: {
      ...asked.after,
      answered: [...asked.after.answered, ...written],
      ...listsPart(judged.lists),
    },
    moved: asked.moved,
    again: asked.again,
    verdicts: judged.moved,
  };
}

// The owner's word for a question of the table of colour roles, written into the blueprint the
// guide applies: the source the answer names (keeping takes the recommended one), with who gave it
// and the day; an answer that names values of the choice the formula reads writes them too. An
// answer the question does not take is refused, and nothing is written. Says what changed.
function roleWords(blueprint, answer, { by, on }) {
  const question = COLOR_ROLES.questions[answer.id];
  // A card of the ledger is asked on the sheet the owner answers: «giữ» keeps the recommendation
  // the sheet gives that day, never one an earlier day gave.
  const source = listedSource(answer.id, {
    answer: answer.answer,
    said: answer.said,
    asked_on: on,
  });
  if (!source || !blueprint?.layers?.foundations) {
    throw new Error(
      `${answer.id} takes ${question.sources.join(" or ")}${question.choice ? `, or values of ${question.choice}` : ""}, in the owner's words, or «giữ» for the recommended ${question.recommended}`,
    );
  }
  const foundations = blueprint.layers.foundations;
  foundations.roles = { ...(foundations.roles ?? {}), [answer.id]: { source, by, on } };
  // «giữ» keeps the value the card recommends too: the formula reads it, and no session writes it
  // into the blueprint by hand (spec 0030, mechanism 2).
  const kept =
    answer.answer === "keep" && source === "formula" && question.choice
      ? [question.recommended_value ?? []].flat()
      : [];
  const values =
    answer.answer === "value" && question.choice
      ? valuesOf(question.choice, answer.said)
      : kept.length > 0
        ? kept
        : null;
  if (values) {
    const many = choiceOf(question.choice)?.many;
    foundations.choice = {
      ...(foundations.choice ?? {}),
      [question.choice]: many ? values : values[0],
    };
  }
  return `foundations.roles.${answer.id}: ${source}, by ${by} on ${on}${values ? `; foundations.choice.${question.choice}: ${values.join(", ")}` : ""}`;
}

// The guide applies the blueprint again once the owner's words for the colour roles are in it, so
// the stylesheet and the gate follow them. A refusal of the guide is said, never hidden.
function applyRoleWords(root) {
  const ran = spawnSync(
    execPath,
    [path.join(path.dirname(fileURLToPath(import.meta.url)), "apply.mjs"), "--target", root],
    { encoding: "utf8", env },
  );
  if (ran.status === 0 || ran.status === 1) return null;
  return (ran.stderr || ran.error?.message || "").trim().replace(/^design-assembly: /, "");
}

// The answers to questions put where each question lives, as `record` describes.
function recordAnswers(root, state, answers, { by, on, only }) {
  const before = sheetOf(state);
  const find = (part, id) => before[part].find((item) => item.id === id);
  for (const { id } of answers) {
    if (find("questions", id) && (only === null || only.includes(id))) continue;
    const done = find("answered", id);
    const call = find("elsewhere", id);
    const gone = find("replaced", id);
    if (gone) {
      throw new Error(
        `${id} was replaced by ${gone.replaced_by}, which asks the same about more: answer ${gone.replaced_by}`,
      );
    }
    if (find("permissions", id)) {
      throw new Error(
        `${id} is a permission: the owner gives it step by step, and no answer on this sheet settles it`,
      );
    }
    if (done) {
      throw new Error(
        `${id} was answered by ${done.by} on ${done.on}; this command does not change a recorded answer`,
      );
    }
    if (call) {
      throw new Error(
        `${id} has no row in the ledger yet: answer it with ${call.answer_with}, which writes the row`,
      );
    }
    if (find("questions", id)) throw new Error(`${id} is not one of the questions --only names`);
    throw new Error(`${id} is not a question of this sheet`);
  }
  // A question with candidates is answered by naming one of them, or the ones it lets be picked.
  for (const { id, answer, said } of answers) {
    const row = state.list?.rows.find((item) => item.id === id);
    const problem = answer === "value" && row ? answerProblem(row, said) : null;
    if (problem) throw new Error(`${id}: ${problem}`);
  }

  const files = {};
  const changes = {};
  const say = (file, what) => (changes[file] = [...(changes[file] ?? []), what]);
  const rowOf = (id) => state.rows.find((row) => String(row.id) === id);
  const inLedger = answers.filter(({ id }) => find("questions", id).source === "ledger");
  const inList = answers.filter(({ id }) => find("questions", id).source === "waiting-list");
  const inBlueprint = answers.filter(({ id }) => find("questions", id).source === "blueprint");
  const inEscapes = answers.filter(({ id }) => find("questions", id).source === "escapes");
  if (inEscapes.length > 0) {
    let text = read(root, SLIPS_FILE);
    for (const answer of inEscapes) {
      const line = state.escapes.find((item) => item.id === answer.id);
      text = accepted(text, line, acceptanceWords(answer), on);
      say(SLIPS_FILE, `${answer.id}: accepted on ${on}, «${acceptanceWords(answer)}»`);
    }
    files[SLIPS_FILE] = text;
  }
  const blueprintText = read(root, BLUEPRINT);
  const blueprint = blueprintText === null ? null : JSON.parse(blueprintText);

  if (inLedger.length > 0) {
    let text = read(root, LEDGER);
    for (const answer of inLedger) {
      if (find("questions", answer.id).role_words) {
        say(BLUEPRINT, roleWords(blueprint, answer, { by, on }));
        continue;
      }
      if (find("questions", answer.id).new_row) {
        const row = newRow(root, answer.id, stampOf(answer, by, on));
        text = mergeLedger(text, [row]);
        say(LEDGER, `${answer.id}: a row is written in ${row.layer}, its note "${row.note}"`);
        continue;
      }
      const stamped = restamp(text, answer.id, stampOf(answer, by, on), {
        again: find("questions", answer.id).asked_again === true,
      });
      text = stamped.text;
      say(LEDGER, `${answer.id}: the note becomes "${stamped.note}"`);
      if (answer.answer !== "keep") continue;
      const confirmed = confirmInBlueprint(blueprint, rowOf(answer.id), { by, on });
      if (confirmed) say(BLUEPRINT, confirmed);
    }
    if (inLedger.some((answer) => !find("questions", answer.id).role_words)) files[LEDGER] = text;
  }
  for (const answer of inBlueprint) {
    say(BLUEPRINT, choiceAskedAgain(blueprint, answer, { by, on }));
  }
  if (changes[BLUEPRINT]) files[BLUEPRINT] = renderJson(blueprint, lineWidth(root));
  if (inList.length > 0) {
    const rows = state.list.rows.map((row) => {
      const answer = inList.find((item) => item.id === row.id);
      if (!answer) return row;
      const { answer: kind, said } = answer;
      // An answer asked again replaces the one before it, its words with it.
      return { ...withoutKey(row, "said"), answer: kind, ...(said ? { said } : {}), by, on };
    });
    for (const answer of inList) {
      say(state.list.files[answer.id], `${answer.id}: ${stampOf(answer, by, on)}`);
    }
    // One file per question: only the answered questions' own files are written.
    if (state.list.shape === "folder") {
      for (const answer of inList) {
        const row = rows.find((item) => item.id === answer.id);
        files[state.list.files[answer.id]] = renderJson(row, lineWidth(root));
      }
    } else {
      files[WAITING_LIST] = renderJson({ ...state.list.list, rows }, lineWidth(root));
    }
  }

  // The sheet once the answers are written: each answered question moves, in the order of the sheet.
  const given = (item) => answers.find((answer) => answer.id === item.id);
  const moved = before.questions.filter(given).map((item) => {
    const { answer, said } = given(item);
    return { id: item.id, source: item.source, answer, said, by, on };
  });
  const ledgerOrder = state.rows.map((row) => String(row.id));
  const listOrder = (state.list?.rows ?? []).map((row) => row.id);
  const place = (item) =>
    item.source === "ledger"
      ? ledgerOrder.indexOf(item.id)
      : ledgerOrder.length + listOrder.indexOf(item.id);
  const after = {
    ...before,
    questions: before.questions.filter((item) => !given(item)),
    answered: [...before.answered, ...moved].sort((a, b) => place(a) - place(b)),
  };
  // The places asked again that this call answers: their words enter the file of answers even where
  // they read as the words written by hand before.
  const placeOf = { ledger: DECISION_PLACE, "waiting-list": WAITING_PLACE, blueprint: "" };
  const again = before.questions
    .filter((item) => item.asked_again && given(item))
    .map((item) => item.place ?? `${placeOf[item.source]}${item.id}`);
  return { files, changes, after, moved, again };
}

// The owner's words that accept a line of the record of escapes: only the words after keep (or
// giữ). Any other answer, a refusal in words, a bare value or keep alone, is refused and writes
// nothing: a line nobody accepts stays open until a check or a decision closes it.
const ACCEPT_FORM = "answer «keep <words>» (or «giữ <lời>»), the owner's own words after it";
function acceptanceWords({ id, answer, said }) {
  const words = answer === "keep" ? String(said ?? "").trim() : "";
  if (answer === "refuse") {
    throw new Error(
      `${id}: a line of the record of escapes is accepted or left open, and a refusal writes nothing there: leave it off the answers, or, to accept it, ${ACCEPT_FORM}`,
    );
  }
  if (words === "") {
    throw new Error(
      `${id}: only an acceptance in the owner's words closes a line of the record of escapes: ${ACCEPT_FORM}; an answer that is not one writes nothing, and the line stays open`,
    );
  }
  if (/[«»|`\n]/.test(words)) {
    throw new Error(`${id}: the owner's words cannot keep «, », | or a backtick in the record`);
  }
  return words;
}

// The record of escapes with one line accepted, found by its key (and every line the same word for
// word with it): an acceptance it carried gives way to the new one, which ends its last cell. Every
// other line stays as it is.
function accepted(text, line, words, on) {
  const cellsOf = (row) => readSlips(`|-|\n${row}`)[0] ?? null;
  const mark = acceptanceMark(on, words);
  // The lines of the table as readSlips reads them: the header and the rule under it left out.
  const table = text
    .split("\n")
    .map((row, index) => ({ row, index }))
    .filter(({ row }) => /^\s*\|/.test(row))
    .slice(1);
  const found = new Set(
    table
      .filter(({ row }) => cellsOf(row) !== null && slipKey(cellsOf(row)) === line.key)
      .map(({ index }) => index),
  );
  if (found.size === 0) throw new Error(`${line.id}: the line cannot be found in ${SLIPS_FILE}`);
  return text
    .split("\n")
    .map((row, index) => (found.has(index) ? withMark(row.trimEnd(), mark, cellsOf) : row))
    .join("\n");
}

// A line of the record that ends with `mark`: a line with no cell for what was done gets one;
// otherwise its last cell, without the acceptance it carried, ends with the mark.
function withMark(raw, mark, cellsOf) {
  if (cellsOf(raw).length <= 3) return `${raw} ${mark} |`;
  const end = raw.lastIndexOf("|");
  const start = raw.lastIndexOf("|", end - 1);
  const kept = withoutAcceptance(raw.slice(start + 1, end));
  return `${raw.slice(0, start + 1)} ${kept === "" ? mark : `${kept} ${mark}`} ${raw.slice(end)}`;
}

// The answer to a choice of the blueprint asked again: keep writes who answered it now, refuse takes
// the words away and leaves the choice as the plugin's. A value is no answer here: the choice
// itself changes with change.
function choiceAskedAgain(blueprint, { id, answer }, { by, on }) {
  const key = id.slice(BLUEPRINT_PLACE.length);
  if (answer === "value") {
    throw new Error(
      `${id}: the answer keeps the choice or refuses the words; to change the choice itself, run change ${key.replaceAll("_", "-")}`,
    );
  }
  const layer = Object.values(blueprint?.layers ?? {}).find((item) => item?.answered?.[key]);
  if (answer === "keep") {
    layer.answered = { ...layer.answered, [key]: { by, on } };
    return `${key}: answered by ${by} on ${on}`;
  }
  layer.answered = withoutKey(layer.answered, key);
  return `${key}: the words that said who answered it are taken away`;
}

// An object with one key taken out.
const withoutKey = (data, key) =>
  Object.fromEntries(Object.entries(data).filter(([name]) => name !== key));

const PREVIEW = "preview only: nothing was written; the sheet below is as it would be";
const SAID = ANSWERS_SAID;

// The sheet as a person reads it.
export function report(result) {
  const { questions, answered, elsewhere, permissions } = result;
  const waits = questions.length + elsewhere.length;
  const also = [
    elsewhere.length > 0 ? `${elsewhere.length} of them answered with another command` : null,
    permissions.length > 0
      ? `${permissions.length} permission(s) only the owner gives, not counted`
      : null,
  ].filter(Boolean);
  const lines = [
    `decision sheet: ${waits === 0 ? "no question waits" : `${waits} question(s) wait`} on the owner${also.length > 0 ? `; ${also.join("; ")}` : ""}`,
  ];
  if (questions.length > 0) {
    const marked = questions.filter((item) => item.hard_to_undo === true).length;
    const silent = questions.filter((item) => item.hard_to_undo === null).length;
    lines.push(
      `hard to undo: ${marked} marked${silent > 0 ? `; ${silent} row(s) of the waiting list do not say` : ""}`,
    );
  }
  let group;
  for (const item of questions) {
    const heading =
      item.source === "escapes"
        ? `from the record of escapes, ${SLIPS_FILE}: accepted only with the owner's words`
        : item.source === "blueprint"
          ? `from the blueprint, ${BLUEPRINT}: words no file of answers holds, asked again`
          : item.source !== "ledger"
            ? (item.group ?? "from the waiting list")
            : item.asked_again
              ? `from the ledger, ${LEDGER}: words no file of answers holds, asked again`
              : `from the ledger, ${LEDGER}: a row nobody confirmed`;
    if (heading !== group) lines.push("", heading);
    group = heading;
    lines.push(
      `  ${item.id}${item.hard_to_undo === true ? " [hard to undo]" : ""}: ${item.question}`,
      `      recommendation: ${item.recommendation}`,
      `      because: ${item.basis ?? "the waiting list gives no basis apart from the recommendation"}`,
    );
    if (item.source !== "ledger" && item.where) lines.push(`      where: ${item.where}`);
    if (item.conflict)
      lines.push(`      two decided sources say two things: ${item.conflict.join("; ")}`);
    if (item.candidates) {
      lines.push(
        takesMany(item)
          ? "      candidates: keep takes them all; or answer with the names to take, a comma between them"
          : "      candidates: keep takes the first; or answer with the name of another",
      );
      for (const [index, candidate] of item.candidates.entries()) {
        const about = [candidate.store, candidate.pin, candidate.file].filter(Boolean).join(", ");
        lines.push(
          `        ${index + 1}. ${candidate.name}${about ? ` (${about})` : ""}${candidate.why ? `: ${candidate.why}` : ""}`,
        );
        if (candidate.reference) lines.push(`           see ${candidate.reference}`);
        if (candidate.brings?.words) lines.push(`           brings ${candidate.brings.words}`);
        if (candidate.gate) lines.push(`           the gate: ${candidate.gate}`);
      }
    }
    if (item.exemptions) lines.push(...exemptionLines(item.exemptions));
    if (item.if_refused) lines.push(`      if refused: ${item.if_refused}`);
  }
  if (elsewhere.length > 0) {
    lines.push("", "waiting too, answered with another command: the ledger has no row for it yet");
    for (const item of elsewhere) {
      lines.push(
        `  ${item.id}: ${item.question}`,
        `      recommendation: ${item.recommendation}`,
        `      because: ${item.basis}`,
        `      answer with: ${item.answer_with}`,
      );
    }
  }
  if (result.replaced.length > 0) {
    lines.push("", "replaced by a newer question that asks the same about more, not counted:");
    for (const item of result.replaced) lines.push(`  ${item.id}: answer ${item.replaced_by}`);
  }
  if (permissions.length > 0) {
    lines.push(
      "",
      "only the owner gives these, step by step: keeping or refusing does not answer them",
    );
    for (const item of permissions) lines.push(`  ${item.id}: ${item.what}`);
  }
  lines.push(
    "",
    `answered: ${answered.length}${answered.length > 0 ? ", listed with --json" : ""}`,
  );
  // A mark chosen among candidates is the owner's choice, which the wall and logo-source read.
  for (const item of answered.filter((entry) => entry.chosen)) {
    lines.push(
      `  chosen: ${item.item}, ${choiceSaid({ ...item, candidate: item.chosen, question: item.id })}`,
    );
  }
  lines.push(...listLines(result));
  const fromProposals = new Set((result.proposals ?? []).map((item) => item.row).filter(Boolean));
  const proposalPart = proposalLines(result);
  if (proposalPart.length > 0) lines.push("", ...proposalPart);
  const open = answered
    .filter((item) => item.answer !== "keep" && !item.chosen && !fromProposals.has(item.id))
    .map((item) => item.id);
  if (open.length > 0) {
    lines.push(
      `  refused or given another answer, and no command changes anything for it yet${limitsShown() ? " (limit decide-records-a-refusal-and-changes-nothing)" : ""}: ${open.join(", ")}`,
    );
  }
  if (questions.length > 0) {
    lines.push(
      "",
      "to answer: /design-assembly:decide, or a file with one line per answer, given with --answers FILE",
      "  ID giữ             keep it as it is recommended (or: keep)",
      "  ID bác SENTENCE    refuse it; the sentence says what to change (or: refuse)",
      "  ID VALUE           your own answer, in your words",
    );
  }
  // Where this sheet is blind, so that "no question waits" does not read as more than it is.
  const blind = LIMITS.filter((limit) => limit.area === "decide" && limit.status === "open");
  lines.push(
    "",
    blindLine(
      "decide does not see",
      blind.map((limit) => limit.id),
      LIMITS_FILE,
      limitsShown(),
    ),
  );
  return `${lines.join("\n")}\n`;
}

// What a run with answers says before the sheet: each answer, then each file and what changes in it.
function recordReport(
  { moved, verdicts = [], proposals = [], changes },
  written,
  { by, on, dryRun },
) {
  const lines = [
    ...(moved.length > 0 || (verdicts.length === 0 && proposals.length === 0)
      ? [
          `${dryRun ? "answers that would be recorded" : "answers recorded"}: ${moved.length}, by ${by} on ${on}`,
        ]
      : []),
    ...moved.map(
      (item) => `  ${item.id}: ${SAID[item.answer]}${item.said ? `: ${item.said}` : ""}`,
    ),
    ...(verdicts.length > 0
      ? [
          `${dryRun ? "verdicts that would be recorded" : "verdicts recorded"}: ${verdicts.length}, by ${by} on ${on}`,
          ...verdicts.map(
            (item) => `  ${item.id}: ${item.verdict}${item.said ? `: «${item.said}»` : ""}`,
          ),
        ]
      : []),
    ...(proposals.length > 0
      ? [
          `${dryRun ? "answers to proposals that would be recorded" : "answers to proposals recorded"}: ${proposals.length}, by ${by} on ${on}`,
          ...proposals.map(
            (item) =>
              `  ${item.id}: ${item.rule} ${item.answer}${item.said ? `: «${item.said}»` : ""}${item.row ? `, row ${item.row}` : ""}`,
          ),
        ]
      : []),
    "files:",
  ];
  for (const line of written) {
    const file = line.slice(line.lastIndexOf(" ") + 1);
    lines.push(`  ${line}: ${(changes[file] ?? []).join("; ")}`);
  }
  if (dryRun) lines.push(PREVIEW);
  lines.push("");
  return `${lines.join("\n")}\n`;
}

// The name git has for whoever works in the repository, or null.
function nameFromGit(root) {
  const run = spawnSync("git", ["-C", root, "config", "user.name"], { encoding: "utf8" });
  const name = run.status === 0 ? run.stdout.trim() : "";
  return name === "" ? null : name;
}

// The day as a waiting list writes it, YYYY-MM-DD, by the clock of this machine.
export const today = () => {
  const now = new Date();
  const two = (value) => String(value).padStart(2, "0");
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
};

const USAGE = `usage: node decide.mjs [--target DIR] [--only ID[,ID]] [--answers FILE [--by NAME] [--on DATE]]
                      [--ask QUESTION --recommend TEXT --because TEXT (--hard-to-undo | --easy-to-undo)
                       [--item KIND:WHICH [--candidate NAME ...]] [--conflict SOURCE ...] [--id ID]
                       [--on DATE]]
                      [--chosen --screen ID [--choice JSON ...] [--on DATE]]
                      [--propose --rule RULE --to CHANGE --why SENTENCE --screen ID
                       [--shot FILE --shot FILE] [--on DATE]]
                      [--convention ID --where FILE:LINE]
                      [--read-from FILE [--on DATE]]
                      [--owner-key FILE [--by NAME]]
                      [--split] [--dry-run] [--json]

  --only     Narrow the sheet, the data and the exit code to these questions.
  --read-from  The design file the owner picked (a saved .fig, an export of variables, a token
             file, read as bring-in reads it): its values go into the blueprint's foundations as
             read from it (read_from, read), never as anyone's answer, and the guide applies them.
             The decision sheet does not ask them again.
  --owner-key  The owner turns on the signed layer, or changes its keys: FILE is the public key
             (.pub) of the person --by names. Writes design/owner-keys, the code of the repository
             on its first line and one line per key, and its signature, design/owner-keys.sig: the
             first time by that key, after that by a key the file holds on the main branch. Only on
             a branch that carries no answer; the owner merges that branch himself. From then on
             every answer is signed with the key of the person who answered (ssh-keygen of OpenSSH
             8.2 or later), and nothing is written where it cannot be. An agent never runs it.
  --answers  A file a person's answers were written to, one line per answer:
               ID giữ            keep it as it is recommended (or: keep)
               ID bác SENTENCE   refuse it; the sentence says what to change (or: refuse)
               ID VALUE          the person's own answer, in their words
             Empty lines and lines that start with # are skipped. One answer that cannot be
             taken refuses the whole file.
  --by       Who answered. Without it, the name git has for the repository.
  --on       The day they answered, as YYYY-MM-DD. Without it, today.
  --ask      Queue a question nobody has answered, as one new file of ${WAITING_FOLDER}; no other
             file is touched. Give what the agent recommends (--recommend), what it rests on
             (--because) and whether it is hard to undo. A question waits on the owner only where
             the answer is hard to undo, by a closed list: --hard-to-undo with --item
             ${HARD_TO_UNDO.map((start) => `${start}…`).join(", ")},
             or ${MODEL_CHANGES}NAMES where the branch changes or drops what the data model of
             the main branch has (adding is declared); or where two decided sources say two
             things (--conflict). Anything else is refused: choose it, and declare it (--chosen).
  --conflict A decided source that says one of two things: decision:ID (a row of the ledger),
             answer:ID (an answered question of the waiting list), or FILE:LINE (a line of a
             file of the repository, such as the rules page or another ledger). Twice or more,
             with --ask, easy or hard to undo; the agent builds on neither until the answer.
  --chosen   Declare what the agent chose alone for one screen (--screen ID), once the screen is
             built: one new list, ${WAITING_FOLDER}/chosen-<screen>-<n>.json, never over one that
             is there. It is no question and stops nothing: the owner reads it with the screen.
             ID is the screen's id in the ledger of screens; where the repository keeps none
             yet, the id you give the screen, the same on every list of it.
             --screen ${SETUP} declares what the setup or an upgrade chose alone on the setup's
             list instead, each choice with "change", the command that changes it; no ledger of
             screens is needed.
  --choice   With --chosen, one choice, as JSON: {"kind": KIND, "what": what was chosen, "where":
             FILE:LINE, "basis": what it rests on}; KIND one of ${CHOICE_KINDS.join(", ")}.
             Once per choice; with none, the list is empty and says nothing was chosen alone.
  --propose  Propose a change of a decided rule, once the screen is built by the rule as it
             stands: one new file, ${WAITING_FOLDER}/propose-<rule>-<n>.json. It is no question
             and stops nothing; the owner answers it at the next verdict: «nhận» changes the rule
             for every screen it reaches, «bác» and the owner's words become a judgment of the
             ledger, and the same change is not proposed again.
  --rule     With --propose, the rule: decision:ID (a row of the ledger), structure:ENTITY/TASK (a
             row of the structure ledger, * for every entity) or choice:KEY (a choice of the
             blueprint).
  --to       With --propose, what the rule becomes: for structure:, cell=value pairs, a comma
             between them (surface=panel,mode=read); for choice:, the value; for decision:, a
             sentence.
  --why      With --propose, why the rule no longer serves what it serves.
  --shot     With --propose, twice: the screen by the rule, then the trial, side by side. Without
             them, the file says why there is no trial.
  --item     What the question is about, when it is one item: decision:ID (a row of the ledger),
             pattern:NAME (a new page of a kind of screen), source-color:VALUE (the root colour),
             screen:ID:SLOT (one slot of the brief of one screen, which the ledger of
             screens must have), screens:principles, screens:model-changes:NAMES or
             screens:layout:PAIRS, each pair Entity.task (one slot asked once for every
             screen it concerns), logo:ID (a new logo row of the sources
             ledger, or a changed file of one), icon-set:ID (a new icon set row there, or one
             that names another set), hold:KEY:VALUE (a value the repository keeps against
             outside sources, KEY one bring-in compares, such as dark-source-color; once kept,
             bring-in asks about that value no more). A new kind of screen, the brand colour,
             the mark and the icon set are the owner's calls: the agent stops, and the gate
             stays red until the owner keeps it.
  --candidate With --item logo:ID, a mark the owner chooses from, by its name; once per mark, the
             recommended one first. Keeping takes the first; the owner answers with the name of
             another to choose it, and the gate reads either as the owner's choice.
  --id       The question's id, and the name of its file. Without it, made from the item, or
             from the words of the question.
  --replaces The ids of questions that wait and that this one asks the same about more, a comma
             between them: they wait no longer, and their files stay as they are.
  --convention Record that the repository's own written rule settles one of the rules every
             screen follows, by its id (${OWNER_RULES.join(", ")}), at the line it is written
             (--where FILE:LINE): a row of the decision ledger that names it, and the rules page
             says it. Nobody is asked what the repository already wrote. Where it writes none,
             ask the owner once instead: --ask … --hard-to-undo --item decision:ID.
  --split    Turn a waiting list kept as one shared file, ${WAITING_LIST}, into one file per
             question; stops, and writes nothing, if a question could be lost.
  --dry-run  With --answers, --ask or --split: say which files would be written and what would
             change in each, and write nothing.
  --json     The sheet as data: questions, answered, elsewhere, permissions, replaced, and the files
             written.
`;

const FLAGS = {
  "--only": "value",
  "--answers": "value",
  "--by": "value",
  "--on": "value",
  "--ask": "value",
  "--recommend": "value",
  "--because": "value",
  "--hard-to-undo": "switch",
  "--easy-to-undo": "switch",
  "--item": "value",
  "--candidate": "list",
  "--id": "value",
  "--replaces": "value",
  "--conflict": "list",
  "--chosen": "switch",
  "--propose": "switch",
  "--rule": "value",
  "--to": "value",
  "--why": "value",
  "--shot": "list",
  "--screen": "value",
  "--choice": "list",
  "--split": "switch",
  "--convention": "value",
  "--where": "value",
  "--read-from": "value",
  "--owner-key": "value",
  "--dry-run": "switch",
  [LIMITS_FLAG]: "switch",
};
const ASKING = [
  "--recommend",
  "--because",
  "--hard-to-undo",
  "--easy-to-undo",
  "--item",
  "--candidate",
  "--id",
  "--replaces",
  "--conflict",
];
const CHOOSING = ["--screen", "--choice"];
const PROPOSING = ["--rule", "--to", "--why", "--shot"];

// A short name made of the words of an item: lowercase letters, digits and dashes.
const slug = (words) =>
  words
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48)
    .replace(/-+$/, "");

// The id of an asked question: the one given, else made from its item, else from its words. Made
// from its words, two agents that ask two questions on two branches write two files.
export function askedIdOf({ question, item, id }) {
  if (id !== undefined) return id;
  if (item !== undefined) return slug(item) || `q-${hash(item)}`;
  return `q-${hash(question.normalize("NFC").trim())}`;
}
const hash = (words) => createHash("sha256").update(words).digest("hex").slice(0, 8);

// The call that declares a choice, as a refusal names it.
const CHOSEN_CALL = `decide --chosen --screen SCREEN --choice '{"kind":"KIND","what":"WHAT YOU CHOSE","where":"FILE:LINE","basis":"WHAT IT RESTS ON"}'`;
const CLOSED_LIST = [
  ...[...HARD_TO_UNDO, MODEL_CHANGES].map((start) => `${start}…`),
  ...OWNER_RULES.map((id) => `decision:${id}`),
].join(", ");

// The names the data model of the main branch has: its actions, its entities, and each field as
// Entity.field.
const namesOf = (model) =>
  new Set([
    ...model.actions.map((action) => String(action?.name)),
    ...Object.keys(model.entities).filter((name) => model.entities[name]),
    ...Object.entries(model.entities).flatMap(([name, entity]) =>
      Object.keys(entity?.properties ?? {}).map((field) => `${name}.${field}`),
    ),
  ]);

// Why a builder does not put a question to the owner before it builds, or null (spec 0024, answer
// 1a). A question waits on the owner only where its answer is hard to undo, by the closed list of
// items; a change to the data model is on it where a name it is about is one the main branch has,
// and where no main branch can be read the question is let through. Anything else the builder
// chooses, and declares. Two decided sources that conflict are asked whatever this says.
export function notAskedFirst(root, { item, hard }) {
  const instead = `choose it yourself, build on it, and declare it once the screen is built, with ${CHOSEN_CALL}; never write the question in ${WAITING_FOLDER} by hand, nor inside a list of what you chose: the gate fails on a question decide did not file. A question waits on the owner only where the answer is hard to undo, by a closed list (--item ${CLOSED_LIST}), or where two decided sources say two things (--conflict SOURCE, twice)`;
  if (!hard) return `a choice that is easy to undo is not asked before it is built: ${instead}`;
  if (item === undefined) {
    return `--hard-to-undo names what is hard to undo with --item, one of ${CLOSED_LIST}; anything else is easy to undo: ${instead}`;
  }
  if (hardToUndo(item)) return null;
  // A rule every screen follows, which the owner settles once where the repository writes none.
  if (OWNER_RULES.some((id) => item === `decision:${id}`)) return null;
  if (String(item).startsWith(MODEL_CHANGES)) {
    const names = String(item).slice(MODEL_CHANGES.length).split("+");
    const branch = branchOf(root);
    if (!branch.compared) return null;
    const has = namesOf(branch.model);
    if (names.some((name) => has.has(name))) return null;
    return `${names.join(", ")}: new to the data model of ${branch.main}, and adding is easy to undo: ${instead}`;
  }
  return `${item} is not on the closed list of what is hard to undo: ${instead}`;
}

// A file of the repository as text, or null where the path leaves the repository or is no file.
function fileInside(root, file) {
  const full = path.resolve(root, file);
  if (!full.startsWith(`${path.resolve(root)}${path.sep}`)) return null;
  return existsSync(full) && statSync(full).isFile() ? readFileSync(full, "utf8") : null;
}

// Why a decided source cannot be named, or null: a row of the decision ledger (decision:ID), an
// answer of the owner on the waiting list (answer:ID), or a line of a file of the repository that
// says something (FILE:LINE), such as a line of the rules page or a row of another ledger.
function sourceProblem(root, state, source) {
  if (source.startsWith("decision:")) {
    const id = source.slice("decision:".length);
    return state.rows.some((row) => String(row.id) === id)
      ? null
      : `${id} is not a row of ${LEDGER}`;
  }
  if (source.startsWith("answer:")) {
    const id = source.slice("answer:".length);
    const row = (state.list?.rows ?? []).find((item) => item.id === id);
    if (!row || row.kind === "permission") return `${id} is not a question of the waiting list`;
    return row.answer
      ? null
      : `${id} waits on the owner still, and an answer nobody gave decides nothing`;
  }
  const at = /^(.+):(\d+)$/.exec(source);
  if (!at) return `${source} names no decided source: decision:ID, answer:ID, or FILE:LINE`;
  const text = fileInside(root, at[1]);
  if (text === null) return `${at[1]} is not a file of this repository`;
  const line = text.split("\n")[Number(at[2]) - 1];
  return line !== undefined && line.trim() !== "" ? null : `${at[1]} says nothing at line ${at[2]}`;
}

// Why the sources of a conflict cannot be taken, or null: two or more, each one real.
function conflictProblem(root, state, sources) {
  if (new Set(sources).size < 2) {
    return "a conflict is between two decided sources: give --conflict twice, with two sources";
  }
  return sources.map((source) => sourceProblem(root, state, source)).find(Boolean) ?? null;
}

// A question asked with --ask, from the flags of the call. This is the builder's own way to ask,
// so the rule of what waits on the owner before a build is held here, and not for the commands
// that queue through queue.mjs.
function askCall(root, state, call) {
  const flags = call.flags;
  const [hard, easy] = [flags["--hard-to-undo"] === true, flags["--easy-to-undo"] === true];
  // An item the waiting list cannot name is refused for what it is, before whether it is asked.
  const item = flags["--item"];
  if (typeof item === "string" && itemProblem(item)) {
    throw new Refusal(`--item: ${itemProblem(item)}. Nothing was written`);
  }
  if (flags["--conflict"] === undefined && hard !== easy) {
    const why = notAskedFirst(root, { item, hard });
    if (why) throw new Refusal(`${why}. Nothing was written`);
  }
  // A rule every screen follows is asked once, and never where the ledger settles it or the owner
  // was asked already (item 26.8): decide says what the rules page says about it.
  const rule = OWNER_RULES.find((id) => item === `decision:${id}`);
  const standing = rule ? actionRulesOf(root)[rule] : null;
  if (standing) {
    throw new Refusal(`${ruleLine(rule, standing)} Nothing was written`);
  }
  return askOf(root, state, {
    conflict: flags["--conflict"]?.map((source) => String(source).trim()),
    question: flags["--ask"],
    recommend: flags["--recommend"],
    because: flags["--because"],
    hard: flags["--hard-to-undo"] === true,
    easy: flags["--easy-to-undo"] === true,
    item: flags["--item"],
    candidates: flags["--candidate"],
    id: flags["--id"],
    replaces:
      flags["--replaces"] === undefined
        ? undefined
        : String(flags["--replaces"])
            .split(",")
            .map((id) => id.trim())
            .filter(Boolean),
    on: flags["--on"],
  });
}

// Why a question about a slot of a screen cannot be asked, or null: the item names a screen the
// ledger of screens does not have, so no sheet would ever read the question or its answer. An
// item of another kind is not looked up here.
const SCREEN_ITEM = "screen:";
function strangerScreen(root, item) {
  if (!item.startsWith(SCREEN_ITEM)) return null;
  const id = item.slice(SCREEN_ITEM.length, item.lastIndexOf(":"));
  const text = ledgerText(root);
  if (text === null) {
    return `this repository keeps no ledger of screens (${SCREEN_LEDGER}), so there is no screen ${id} to ask about`;
  }
  let screens;
  try {
    screens = readScreenLedger(text).screens.map((screen) => String(screen?.id));
  } catch (error) {
    return `the ledger of screens (${SCREEN_LEDGER}) cannot be read (${error.message}), so the screen ${id} cannot be looked up`;
  }
  if (screens.length === 0) {
    return `the ledger of screens (${SCREEN_LEDGER}) lists no screen, so there is no screen ${id} to ask about`;
  }
  return screens.includes(id)
    ? null
    : `${id} is not a screen of the ledger of screens; it has: ${screens.join(", ")}. No sheet would read a question about it`;
}

// Why a question about the icon set the product takes is not asked here, or null: the repository's
// copy of the tool, the one its gate reads the waiting list with, predates the item, and would
// read the question as broken. A command that asks one for the builder looks here first.
export const iconItemPredates = (root) =>
  toolPredates(root, {
    file: "waiting.mjs",
    word: "iconSetItem",
    part: "the item icon-set:<id> of the waiting list",
    what: "question",
  });

// A question an agent asks, as one new file of the waiting list, made in memory: its file, what
// the file holds, the list once it is in, and the sheet after. Refused, and nothing written, when
// the question is not whole, when the list is one shared file, or when its id waits already. The
// review command asks its questions through here too, so a question reads the same whoever asks.
export function askOf(root, state, ask) {
  const refused = (why) => new Refusal(`${why}. Nothing was written`);
  if (ask.hard === ask.easy) {
    throw refused(
      "say whether the answer is hard to undo: --hard-to-undo or --easy-to-undo, one of them",
    );
  }
  for (const [key, flag, what] of [
    ["recommend", "--recommend", "what the agent recommends, and goes on with"],
    ["because", "--because", "what the recommendation rests on"],
  ]) {
    if (typeof ask[key] !== "string" || ask[key].trim() === "") {
      throw refused(`a question is asked with ${flag}: ${what}`);
    }
  }
  if (ask.item !== undefined && itemProblem(ask.item)) {
    throw refused(`--item: ${itemProblem(ask.item)}`);
  }
  // A question about the mark, on a repository whose gate reads the waiting list with a copy of the
  // tool that predates the item: the gate would read the question as broken.
  if (String(ask.item ?? "").startsWith("logo:")) {
    const predates = toolPredates(root, {
      file: "waiting.mjs",
      word: "logoItem",
      part: "the item logo:<id> of the waiting list",
      what: "question",
    });
    if (predates) throw refused(`${predates}, then ask again`);
  }
  // The same for a question about the icon set the product takes.
  if (String(ask.item ?? "").startsWith("icon-set:")) {
    const predates = iconItemPredates(root);
    if (predates) throw refused(`${predates}, then ask again`);
  }
  // The candidates of a mark: the gate reads which one the owner chose only from a copy of the tool
  // that knows it, and an older one stays red for any but the first.
  if (ask.candidates !== undefined) {
    if (!String(ask.item ?? "").startsWith("logo:")) {
      throw refused(
        "--candidate is taken with --item logo:ID: the mark is the choice among named things a question asks with it",
      );
    }
    const predates = toolPredates(root, {
      file: "owner-calls.mjs",
      word: "chosenCandidate",
      part: "reading which candidate of the mark the owner chose",
    });
    if (predates) {
      throw refused(
        `the repository's copy of the tool, ${TOOL_COPY}, predates reading which candidate of the mark the owner chose, so its gate would stay red for a mark chosen other than the first: bring the tool up with upgrade first, then ask again`,
      );
    }
  }
  // The layout decided once for the repository: a question about it, waiting or answered, holds the
  // layout of every pair, so no pair's own layout question is asked beside it (spec 0023).
  if (ask.item === REPOSITORY_LAYOUT) {
    const predates = toolPredates(root, {
      file: "waiting.mjs",
      word: "REPOSITORY_LAYOUT",
      part: `the item ${REPOSITORY_LAYOUT} of the waiting list`,
      what: "question",
    });
    if (predates) throw refused(`${predates}, then ask again`);
  } else if (sharedNames(ask.item, "layout") !== null) {
    const newer = replacedBy(state.list?.rows ?? []);
    const holding = (state.list?.rows ?? []).find(
      (row) => row.item === REPOSITORY_LAYOUT && (row.answer || !newer.has(row.id)),
    );
    if (holding) {
      throw refused(
        `--item ${ask.item}: the question ${holding.id} (${REPOSITORY_LAYOUT}) ${holding.answer ? "was answered and" : "waits and"} holds the layout of every entity and task; go on with its proposal and name it`,
      );
    }
  }
  const stranger = ask.item === undefined ? null : strangerScreen(root, ask.item);
  if (stranger) throw refused(`--item: ${stranger}`);
  if (ask.conflict !== undefined) {
    const unreal = conflictProblem(root, state, ask.conflict);
    if (unreal) throw refused(`--conflict: ${unreal}`);
  }
  if (state.list?.shape === "file") {
    throw refused(
      `the waiting list is one shared file, ${WAITING_LIST}, and asking would change it: split it first, with --split`,
    );
  }
  const id = askedIdOf(ask);
  if (!ID.test(id)) {
    throw refused(
      `${id} cannot be the id of a question: no space, comma or slash, and no dot first`,
    );
  }
  const ledgerIds = state.rows.map((row) => String(row.id));
  if (ledgerIds.includes(id))
    throw refused(`${id} is the id of a row of ${LEDGER}: give another --id`);
  // The same item asked before, or the same id: the answer, or the wait, is already there. A
  // question that waits on the same item and that this one says it replaces is not in the way.
  const item = ask.item;
  const replacing = ask.replaces ?? [];
  const before = askedIn(
    {
      ...state,
      list: {
        ...state.list,
        rows: (state.list?.rows ?? []).filter(
          (row) => !(replacing.includes(row.id) && row.id !== id && !row.answer),
        ),
      },
    },
    { id, item },
  );
  if (before) throw refused(askedBefore(before, item));
  const on = ask.on ?? today();
  if (!isDay(on)) throw refused(`--on takes a day written YYYY-MM-DD, and ${on} is not one`);
  // A question replaces only questions that wait on the owner: never an answer, a permission, or
  // one another question replaced already.
  const replaces = ask.replaces?.length > 0 ? ask.replaces : undefined;
  const newer = replacedBy(state.list?.rows ?? []);
  for (const other of replaces ?? []) {
    const row = (state.list?.rows ?? []).find((candidate) => candidate.id === other);
    if (!row) throw refused(`--replaces: ${other} is not a question of the waiting list`);
    if (row.kind === "permission") throw refused(`--replaces: ${other} is a permission`);
    if (row.answer) {
      throw refused(
        `--replaces: ${other} was answered by ${row.by} on ${row.on}; an answer is never replaced`,
      );
    }
    if (newer.has(other)) {
      throw refused(`--replaces: ${other} was replaced by ${newer.get(other)} already`);
    }
  }
  const row = filed(root, {
    id,
    question: ask.question.trim(),
    recommendation: ask.recommend.trim(),
    basis: ask.because.trim(),
    hard_to_undo: ask.hard,
    ...(item !== undefined ? { item } : {}),
    ...(ask.candidates !== undefined
      ? { candidates: ask.candidates.map((name) => ({ name: String(name).trim() })) }
      : {}),
    ...(replaces ? { replaces } : {}),
    ...(ask.conflict !== undefined ? { conflict: ask.conflict } : {}),
    asked_on: on,
  });
  const problems = rowProblems(row, id);
  if (problems.length > 0) throw refused(problems.join("; "));
  const file = questionFile(id);
  const list = {
    shape: "folder",
    rows: [...(state.list?.rows ?? []), row],
    chosen: state.list?.chosen ?? [],
    files: { ...state.list?.files, [id]: file },
  };
  return {
    file,
    content: renderJson(row, lineWidth(root)),
    asked: {
      id,
      file,
      item: row.item ?? null,
      // Between two decided things a builder does not choose: it builds on neither.
      may_go_on: !mustAsk(row.item) && row.conflict === undefined,
      ...(row.conflict ? { conflict: row.conflict } : {}),
    },
    state: { ...state, list },
    after: sheetOf({
      ...state,
      list: {
        ...list,
        rows: [...list.rows].sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true })),
      },
    }),
  };
}

// The question of the waiting list that has this id or is about this item, or null.
export const askedIn = (state, { id, item }) =>
  (state.list?.rows ?? []).find(
    (row) => (item !== undefined && row.item === item) || row.id.toLowerCase() === id.toLowerCase(),
  ) ?? null;

// Why a question is not asked again: what the owner answered, or that it waits.
function askedBefore(row, item) {
  if (item === undefined || row.item !== item) {
    return `a question with the id ${row.id} is in the waiting list already: give another --id`;
  }
  const on = `${row.id}, by ${row.by} on ${row.on}`;
  const said = row.said ? `: ${row.said}` : "";
  if (row.answer === "keep")
    return `${item} was answered in ${on}: the owner kept it; go on with it`;
  if (row.answer === "refuse") {
    return `${item} was answered in ${on}: the owner refused it${said}; stop, and do not build on it`;
  }
  const chosen = chosenCandidate(row);
  if (chosen !== null && row.answer === "value") {
    return `${item} was answered in ${on}: the owner chose ${chosen}; build on the mark of ${chosen}, not your recommendation`;
  }
  if (row.answer === "value") {
    return `${item} was answered in ${on}, in the owner's own words${said}; stop, and build what they said, not your recommendation`;
  }
  return `${item} is asked already in ${row.id}, which waits on the owner`;
}

// What an asked question tells the agent that asked it.
function askReport(asked, written, dryRun) {
  const lines = [
    `${dryRun ? "a question would be asked" : "asked"}: ${asked.id}, ${written}`,
    asked.may_go_on
      ? "go on with your recommendation: the owner answers it on this sheet once, and the answer stays for the next time"
      : asked.conflict
        ? `stop: ${asked.conflict.join(" and ")} say two things, and which one stands is the owner's to say. Build on neither until the owner answers here`
        : `stop: ${asked.item} is the owner's call. Do not build on it until the owner keeps it here; until then the gate is red for it`,
  ];
  if (dryRun) lines.push(PREVIEW);
  return `${lines.join("\n")}\n\n`;
}

// The list of what a builder chose alone for one screen, as one new file of the waiting list, made
// in memory: `chosen-<screen>-<n>`, n the first no list and no file has. Refused, and nothing
// written, where the screen is not one of the ledger of screens, a choice is not whole or its kind
// is outside the closed list, or the repository's own copy of the tool would not read the list.
function chosenCall(root, state, call) {
  const refused = (why) => new Refusal(`${why}. Nothing was written`);
  const screen = call.flags["--screen"];
  if (screen === undefined) {
    throw refused(
      "say which screen the choices are of, by its id in the ledger of screens, or, where the repository keeps none yet, an id of your own for it: --screen ID",
    );
  }
  if (screen === SETUP) return setupChosenCall(root, state, call, refused);
  const problem = chosenScreenProblem(screen);
  if (problem) {
    throw refused(`--screen: ${problem}`);
  }
  // Where the repository keeps a ledger of screens, the list names one of its screens. Where it
  // keeps none yet, as a workspace adopted as found, the builder names its screen itself: declaring
  // is no question and stops nothing, so it is never refused for a ledger the repository lacks.
  const unledgered = ledgerText(root) === null;
  const stranger = unledgered ? null : strangerScreen(root, `${SCREEN_ITEM}${screen}:other`);
  if (stranger) throw refused(`--screen: ${stranger}`);
  if (state.list?.shape === "file") {
    throw refused(
      `the waiting list is one shared file, ${WAITING_LIST}, and a list is a file of its own: split it first, with --split`,
    );
  }
  const predates = toolPredates(root, {
    file: "waiting.mjs",
    word: "CHOICE_KINDS",
    part: "the list of what a builder chose alone (kind chosen)",
    what: "list",
  });
  if (predates) throw refused(`${predates} (init.mjs runs it), then declare again`);
  const choices = (call.flags["--choice"] ?? []).map((text, index) => {
    let entry;
    try {
      entry = JSON.parse(text);
    } catch {
      throw refused(
        `--choice ${index + 1} is not JSON: write it as '{"kind":"KIND","what":"…","where":"FILE:LINE","basis":"…"}'`,
      );
    }
    const why = choiceProblem(entry);
    if (why) throw refused(`--choice ${index + 1}: ${why}`);
    const asking = asksOwner(entry);
    if (asking) {
      throw refused(
        `--choice ${index + 1} asks the owner («${asking}»): a list of what you chose alone stops nothing and nobody answers it. Where the answer is hard to undo, ask it with decide --ask QUESTION --recommend TEXT --because TEXT --hard-to-undo --item ITEM (one of ${CLOSED_LIST}); where two decided sources say two things, with decide --ask … --conflict SOURCE --conflict SOURCE; else choose it yourself and declare the choice, saying what you chose, with no question in it`,
      );
    }
    return {
      kind: entry.kind,
      what: entry.what.trim(),
      where: entry.where.trim(),
      basis: entry.basis.trim(),
    };
  });
  const on = call.flags["--on"] ?? today();
  if (!isDay(on)) throw refused(`--on takes a day written YYYY-MM-DD, and ${on} is not one`);
  // Never over a list, a question, a row of the ledger, or any file that is there.
  const taken = new Set(
    [
      ...(state.list?.chosen ?? []).map((row) => row.id),
      ...(state.list?.rows ?? []).map((row) => row.id),
      ...state.rows.map((row) => String(row.id)),
    ].map((id) => id.toLowerCase()),
  );
  let n = 1;
  while (
    taken.has(chosenId(screen, n).toLowerCase()) ||
    existsSync(path.join(root, questionFile(chosenId(screen, n))))
  ) {
    n += 1;
  }
  const id = chosenId(screen, n);
  // A choice of a kind the owner agreed with five times running is still declared, marked quiet.
  const marked = markQuiet(choices, state.list?.chosen ?? []);
  const row = filed(root, {
    id,
    kind: "chosen",
    item: chosenItem(screen),
    choices: marked,
    chosen_on: on,
  });
  const problems = rowProblems(row, id);
  if (problems.length > 0) throw refused(problems.join("; "));
  const file = questionFile(id);
  const list = { ...state.list, shape: "folder", rows: state.list?.rows ?? [] };
  return {
    file,
    content: renderJson(row, lineWidth(root)),
    chosen: {
      id,
      file,
      screen,
      unledgered,
      choices: choices.length,
      quiet: marked.filter((entry) => entry.quiet).length,
    },
    after: sheetOf({ ...state, list: { ...list, chosen: [...(state.list?.chosen ?? []), row] } }),
  };
}

// What the setup chose alone, declared on the setup's one list (`--screen setup`, spec 0028): each
// choice with the command that changes it, added to the list the setup keeps open, so that no
// choice of the setup waits in a document, a spec or a commit message (the 26.6 re-run, case d).
// No ledger of screens is needed: the setup is no screen.
function setupChosenCall(root, state, call, refused) {
  if (state.list?.shape === "file") {
    throw refused(
      `the waiting list is one shared file, ${WAITING_LIST}, and a list is a file of its own: split it first, with --split`,
    );
  }
  // A copy of the tool that cannot read the setup's list would read the file as broken: nothing is
  // written, and the upgrade comes first (spec 0030, criterion 9).
  const predates = toolPredates(root, {
    file: "waiting.mjs",
    word: "setupChoices",
    part: "the list of what the setup chose alone",
    what: "list",
  });
  if (predates) throw refused(`${predates} (init.mjs runs it), then declare again`);
  const given = call.flags["--choice"] ?? [];
  if (given.length === 0) {
    throw refused(
      `say each choice the setup made alone with --choice '{"kind":"${SETUP}","what":"…","where":"FILE:LINE","basis":"…","change":"how to change it"}'`,
    );
  }
  const lines = given.map((text, index) => {
    let entry;
    try {
      entry = JSON.parse(text);
    } catch {
      throw refused(`--choice ${index + 1} is not JSON`);
    }
    const why =
      choiceProblem({ ...entry, kind: entry?.kind ?? SETUP }) ??
      (entry.kind !== undefined && entry.kind !== SETUP
        ? `a choice of the setup is of the kind ${SETUP}`
        : typeof entry.change !== "string" || !entry.change.trim()
          ? "a choice of the setup says the command that changes it: change"
          : null);
    if (why) throw refused(`--choice ${index + 1}: ${why}`);
    return setupLine({
      what: entry.what.trim(),
      where: entry.where.trim(),
      basis: entry.basis.trim(),
      change: entry.change.trim(),
    });
  });
  const on = call.flags["--on"] ?? today();
  if (!isDay(on)) throw refused(`--on takes a day written YYYY-MM-DD, and ${on} is not one`);
  const made = setupListFile(root, lines, { on });
  if (made === null) throw refused("every choice given is declared on the setup's list already");
  const row = JSON.parse(made.content);
  const chosen = [...(state.list?.chosen ?? []).filter((list) => list.id !== row.id), row];
  const list = { ...state.list, shape: "folder", rows: state.list?.rows ?? [], chosen };
  return {
    file: made.file,
    content: made.content,
    chosen: { id: row.id, file: made.file, screen: SETUP, choices: made.lines.length, quiet: 0 },
    after: sheetOf({ ...state, list }),
  };
}

// The texts of the file a row of the repository's own rule names, now and where this branch left
// the main one, as the gate reads them: the base undefined where nothing can be compared (outside
// git, or no commit yet), null where the main branch has no such file. The main branch is the one
// the tool data names where it has another name, as the gate compares with (item 27.3).
function conventionTexts(root, where) {
  const file = String(where).slice(0, String(where).lastIndexOf(":"));
  const now = fileInside(root, file);
  const found = branchBase(root, { main: namedMain(root), fetch: false });
  if (found === null || found.unborn) return { now, base: undefined };
  if (found.problem)
    throw new Refusal(
      `what this branch adds cannot be compared: ${found.problem}. Nothing was written`,
    );
  const shown = found.git("show", `${found.base}:./${path.posix.normalize(file)}`);
  return { now, base: shown.status === 0 ? shown.stdout : null };
}

// The row of the decision ledger that says the repository's own written rule settles one of the
// rules every screen follows (item 26.8), made in memory. Refused, and nothing written, for a rule
// the plugin does not hold, a line that says nothing, a rule the ledger or the owner settled
// already, a question about it that waits, or a repository whose tool would not take the row.
function conventionCall(root, state, call) {
  const refused = (why) => new Refusal(`${why}. Nothing was written`);
  const id = call.flags["--convention"];
  if (!OWNER_RULES.includes(id)) {
    throw refused(
      `--convention takes one of the rules every screen follows: ${OWNER_RULES.join(", ")}`,
    );
  }
  const where = call.flags["--where"];
  if (typeof where !== "string" || !/^.+:\d+$/.test(where)) {
    throw refused("--where names the line the repository writes its rule at: FILE:LINE");
  }
  const unreal = conventionProblem(where, conventionTexts(root, where));
  if (unreal) throw refused(`--where: ${unreal}`);
  if (read(root, LEDGER) === null) {
    throw refused(`this repository keeps no decision ledger, ${LEDGER}: adopt it first`);
  }
  // Settled, asked or answered already: decide says what the rules page says about it.
  const standing = actionRulesOf(root)[id];
  if (standing) throw refused(ruleLine(id, standing).replace(/\.$/, ""));
  const predates = toolPredates(root, {
    file: "waiting.mjs",
    word: "isConvention",
    part: "a rule the repository's own writing settles",
  });
  if (predates) throw refused(`${predates}, then record it again`);
  const made = {
    id,
    layer: "patterns",
    kind: "judgment",
    source: where,
    note: conventionNote(where),
  };
  return { row: made, content: mergeLedger(read(root, LEDGER), [made]) };
}

// The rules page brought along once a rule every screen follows is settled or asked: its section of
// those rules as the ledgers say it now, the rest of the page kept. Nothing where the repository has
// no rules page.
function sameRulesWritten(root) {
  const page = read(root, RULES_PAGE);
  if (page === null || !page.includes(RULES_TITLE)) return [];
  const checks = JSON.parse(read(root, THEME_FILE) ?? "{}")?.checks ?? {};
  const next = withSameSection(page, actionRulesOf(root), {
    asking: Object.hasOwn(checks, "decision-sheet"),
  });
  return next === page ? [] : writeFiles(root, { [RULES_PAGE]: next }, false);
}

// What a declared list tells the agent that declared it.
function chosenReport(chosen, dryRun) {
  const lines = [
    `${dryRun ? "a list would be declared" : "declared"}: ${chosen.id}, written to ${chosen.file}`,
    chosen.choices === 0
      ? `nothing chosen alone for the screen ${chosen.screen}: the list is empty, and says so`
      : `${chosen.choices} choice(s) made alone for ${chosen.screen === SETUP ? "the setup" : `the screen ${chosen.screen}`}${chosen.quiet > 0 ? `, ${chosen.quiet} of a quiet kind, kept off the owner's sheet` : ""}`,
    "it is no question and stops nothing: the owner reads it with the screen",
    chosen.unledgered &&
      `this repository keeps no ledger of screens (${SCREEN_LEDGER}) yet: the list names the screen ${chosen.screen} as you gave it, so give the same id on every list of that screen`,
  ].filter(Boolean);
  if (dryRun) lines.push(PREVIEW);
  return `${lines.join("\n")}\n\n`;
}

// A waiting list kept as one shared file, as one file per question. The files are made in memory
// and read back before anything is written: a question that would not come back the same stops it.
function splitCall(root, state, dryRun) {
  const refused = (why) => new Refusal(`${why}. Nothing was written`);
  if (state.list === null) throw refused(`this repository has no waiting list to split`);
  if (state.list.shape === "folder") {
    throw refused(`the waiting list is one file per question already, in ${WAITING_FOLDER}`);
  }
  const width = lineWidth(root);
  // Each row goes to its file as the shared file holds it, mark and all: the gate takes a row the
  // main branch's shared file had, and judges one a branch added there as it judges any other.
  const rows = state.list.rows;
  const files = Object.fromEntries(
    rows.map((row) => [questionFile(row.id), renderJson(row, width)]),
  );
  const lower = new Set();
  for (const row of state.list.rows) {
    const key = row.id.toLowerCase();
    if (lower.has(key)) {
      throw refused(
        `two questions, one of them ${row.id}, differ only by capitals: one file would hold both`,
      );
    }
    lower.add(key);
  }
  // An id the shared file took that cannot name a file of the folder: it would be lost there.
  const unnamed = state.list.rows.filter((row) => !ID.test(row.id)).map((row) => row.id);
  if (unnamed.length > 0) {
    throw refused(
      `${unnamed.join(", ")} cannot name a file of ${WAITING_FOLDER} (a space, a comma, a slash, or a dot first): give each another id in ${WAITING_LIST} first`,
    );
  }
  const lost = rows.filter(
    (row) => JSON.stringify(JSON.parse(files[questionFile(row.id)])) !== JSON.stringify(row),
  );
  if (lost.length > 0)
    throw refused(`${lost.map((row) => row.id).join(", ")} would not be kept as written`);
  const written = writeFiles(root, files, dryRun);
  if (!dryRun) {
    // Read back from the disk before the shared file goes: every question, as it was.
    const back = folderRows(root);
    const same =
      back.problems.length === 0 &&
      back.rows.length === rows.length &&
      rows.every((row) => {
        const found = back.rows.find((item) => item.id === row.id);
        return found && JSON.stringify(found) === JSON.stringify(row);
      });
    if (!same) {
      for (const file of Object.keys(files)) {
        if (existsSync(path.join(root, file))) unlinkSync(path.join(root, file));
      }
      throw refused(
        `the folder did not read back as ${WAITING_LIST} holds it (${back.problems[0] ?? `${back.rows.length} of ${state.list.rows.length} questions`}): the files written were taken away again, and ${WAITING_LIST} is kept`,
      );
    }
    unlinkSync(path.join(root, WAITING_LIST));
  }
  const kept = state.list.list.about;
  return {
    files: [...writtenFiles(written), fileChange(WAITING_LIST, "remove")],
    text: [
      `${dryRun ? "would split" : "split"} ${WAITING_LIST} into ${state.list.rows.length} file(s) under ${WAITING_FOLDER}:`,
      ...written.map((line) => `  ${line}`),
      `  remove    ${WAITING_LIST}`,
      ...(kept ? [`the list's own "about" is not a question and has no file: ${kept}`] : []),
      ...(dryRun ? [PREVIEW] : []),
      "",
    ].join("\n"),
  };
}

// The answers of the file the call names, put where each question lives, or a refusal that says
// why none of them was written.
function recordCall(root, state, call, only) {
  const refused = (why) => new Refusal(`${why}. Nothing was written`);
  const named = call.flags["--answers"];
  const file = path.resolve(named);
  if (!existsSync(file) || !statSync(file).isFile()) throw refused(`${named} is not a file`);
  const on = call.flags["--on"] ?? today();
  if (!isDay(on)) throw refused(`--on takes a day written YYYY-MM-DD, and ${on} is not one`);
  const by = (call.flags["--by"] ?? nameFromGit(root) ?? "").trim();
  if (by === "") {
    throw refused(
      "nobody is named as the person who answered: say who with --by NAME (git has no name for this repository)",
    );
  }
  if (/["\\]/.test(by)) throw refused("a name cannot hold a double quote or a backslash");
  // A ledger a newer plugin wrote is never written over by this one.
  const newer = newerLedgers(root);
  if (newer.length > 0) throw refused(newer.join("; "));
  try {
    const answers = parseAnswers(readFileSync(file, "utf8"));
    if (answers.length === 0) throw new Error(`${named} holds no answer`);
    return {
      by,
      on,
      ...withChannel(
        root,
        record(root, state, answers, { by, on, only }),
        by,
        on,
        call.flags["--dry-run"] === true,
      ),
    };
  } catch (error) {
    throw refused(error.message);
  }
}

// The answers as they are recorded, with the file of the owner's answers that says them (spec
// 0031, mechanism 1): one new file of design/answers/ for the words this call writes at the five
// places, which the gate reads. Never one where the call writes no such word.
// In a repository whose main branch holds the owner's keys (the signed layer), the file names the
// code of the repository and is signed with the key of the person who answered, said on the error
// stream first; where it cannot be signed, nothing is written.
function withChannel(root, { again = [], ...recorded }, by, on, dryRun) {
  const before = diskReader(root);
  const channel = answersFileFor({
    before,
    after: diskReader(root, recorded.files),
    by,
    on,
    names: before.names,
    again,
  });
  if (!channel) return recorded;
  const written = channelWrites(root, [channel], { keysOf: () => ownerKeysOnMain(root), dryRun });
  const signature = `${channel.file}${SIG}`;
  return {
    ...recorded,
    files: { ...recorded.files, ...written.files },
    changes: {
      ...recorded.changes,
      [channel.file]: [
        `the owner's answers, as the gate reads them: ${channel.data.entries.map((entry) => entry.where).join(", ")}`,
      ],
      ...(written.files[signature] === undefined
        ? {}
        : { [signature]: [`its signature, by ${by}'s key in ${OWNER_KEYS} on the main branch`] }),
    },
  };
}

// A skill newer than the gate writes no question and no list (spec 0030, item 27.2). Asked once
// the call is whole, so a wrong call, or a part the copy is known to predate, is said first.
function olderGate(root, what) {
  const older = upgradeFirst(root, what);
  if (older) throw new Refusal(`${older}. Nothing was written`);
}

function main(args) {
  const call = readCall(args, FLAGS);
  if (call.problem) return refuse(call.problem, USAGE);
  if (call.help) return void stdout.write(USAGE);
  const answering = call.flags["--answers"] !== undefined;
  const asking = call.flags["--ask"] !== undefined;
  const splitting = call.flags["--split"] === true;
  const choosing = call.flags["--chosen"] === true;
  const proposing = call.flags["--propose"] === true;
  // The owner picked a design file: its values are recorded as read from it, then applied.
  const readingFrom = call.flags["--read-from"];
  const recording = call.flags["--convention"] !== undefined;
  if (readingFrom !== undefined) {
    if ([answering, asking, splitting, choosing, proposing, recording].some(Boolean)) {
      return refuse("--read-from records a design file's values: give it alone", USAGE);
    }
    if (call.flags["--by"] !== undefined) {
      return refuse("--by says who answered; values read from a file are nobody's answer", USAGE);
    }
    const on = call.flags["--on"] ?? today();
    if (!isDay(on)) return refuse(`--on ${on} is not a day written YYYY-MM-DD`, USAGE);
    const result = recordReadFrom(call.target, readingFrom, {
      on,
      dryRun: call.flags["--dry-run"] === true,
    });
    return finish({
      json: call.json,
      result,
      text: readFromReport(result),
      work: result.applied === false,
    });
  }
  // The owner turns on the signed layer, or changes its keys (spec 0031, mechanism 3).
  if (call.flags["--owner-key"] !== undefined) {
    const strays = [answering, asking, splitting, choosing, proposing, recording].some(Boolean);
    if (strays || call.flags["--on"] !== undefined || call.flags["--only"] !== undefined) {
      return refuse(
        "--owner-key writes the owner's keys: give it alone, with --by NAME (and --dry-run, --json)",
        USAGE,
      );
    }
    const root = toolHome(call.target);
    const by = (call.flags["--by"] ?? nameFromGit(root) ?? "").trim();
    if (by === "") {
      return refuse(
        "nobody is named as the person whose key it is: say who with --by NAME, the name the answers give",
        USAGE,
      );
    }
    const dryRun = call.flags["--dry-run"] === true;
    const made = ownerKeyCall(root, { file: call.flags["--owner-key"], by, dryRun });
    const lines = writeFiles(root, made.files, dryRun);
    return finish({
      json: call.json,
      result: {
        dry_run: dryRun,
        owner_key: {
          name: made.written.name,
          type: made.written.type,
          fingerprint: fingerprintOf(made.written.key),
          first: made.first,
          signed_by: made.signer,
          unchanged: made.unchanged === true,
        },
        files: writtenFiles(lines),
      },
      text: ownerKeyReport(
        made,
        lines.filter((line) => !line.startsWith("unchanged")),
        dryRun,
      ),
      work: false,
    });
  }
  if ([answering, asking, splitting, choosing, proposing, recording].filter(Boolean).length > 1) {
    return refuse(
      "answering, asking, declaring, proposing, recording a rule and splitting are six calls: give one of --answers, --ask, --chosen, --propose, --convention, --split",
      USAGE,
    );
  }
  if (!recording && call.flags["--where"] !== undefined) {
    return refuse("--where goes with --convention", USAGE);
  }
  if (!proposing && PROPOSING.some((flag) => call.flags[flag] !== undefined)) {
    return refuse(
      `${PROPOSING.filter((flag) => call.flags[flag] !== undefined).join(", ")} go with --propose`,
      USAGE,
    );
  }
  const strays = CHOOSING.filter(
    (flag) => call.flags[flag] !== undefined && !(proposing && flag === "--screen"),
  );
  if (!choosing && strays.length > 0) {
    return refuse(`${strays.join(", ")} go with --chosen`, USAGE);
  }
  if (!asking && ASKING.some((flag) => call.flags[flag] !== undefined)) {
    return refuse(
      `${ASKING.filter((flag) => call.flags[flag] !== undefined).join(", ")} go with --ask`,
      USAGE,
    );
  }
  if ((asking || choosing || proposing) && call.flags["--by"] !== undefined) {
    return refuse("--by says who answered; it goes with --answers", USAGE);
  }
  if (
    !answering &&
    !asking &&
    !choosing &&
    !proposing &&
    (call.flags["--by"] !== undefined || call.flags["--on"] !== undefined)
  ) {
    return refuse("--by and --on say who answered and when; they go with --answers", USAGE);
  }
  // A call aimed at one package of a workspace whose design folder is at its root works there: the
  // folder where the tool's stamp is, as the version guards read it (item 27.3). Else the target.
  const root = toolHome(call.target);
  const dryRun = call.flags["--dry-run"] === true;
  const only =
    call.flags["--only"] === undefined
      ? null
      : call.flags["--only"]
          .split(",")
          .map((id) => id.trim())
          .filter(Boolean);

  // Anything this throws is a repository that cannot be read.
  const state = readState(root);
  // Before anything is written: an id --only names that the sheet does not have is a wrong call.
  let now;
  try {
    now = narrow(sheetOf(state), only);
  } catch (error) {
    throw new Refusal(error.message);
  }
  if (recording) {
    const newer = newerLedgers(root);
    if (newer.length > 0) throw new Refusal(`${newer.join("; ")}. Nothing was written`);
    const made = conventionCall(root, state, call);
    const written = writeFiles(root, { [LEDGER]: made.content }, dryRun);
    const page = dryRun ? [] : sameRulesWritten(root);
    return finish({
      json: call.json,
      result: {
        dry_run: dryRun,
        ...now,
        convention: made.row,
        files: writtenFiles([...written, ...page]),
      },
      text: `${dryRun ? "would record" : "recorded"}: ${made.row.id} is the repository's own rule at ${made.row.source}, a row of ${LEDGER}; nobody is asked what it writes, and the rules page says it\n${dryRun ? `${PREVIEW}\n` : ""}\n${report(now)}`,
      work: leavesWork(now),
    });
  }
  if (splitting) {
    const split = splitCall(root, state, dryRun);
    return finish({
      json: call.json,
      result: { dry_run: dryRun, files: split.files },
      text: split.text,
      work: false,
    });
  }
  if (asking) {
    const newer = newerLedgers(root);
    if (newer.length > 0) throw new Refusal(`${newer.join("; ")}. Nothing was written`);
    const asked = askCall(root, state, call);
    olderGate(root, "question");
    const written = writeFiles(root, { [asked.file]: asked.content }, dryRun);
    // A question about a rule every screen follows: the rules page says it waits.
    if (!dryRun && OWNER_RULES.some((id) => asked.asked.item === `decision:${id}`)) {
      written.push(...sameRulesWritten(root));
    }
    const after = narrow(asked.after, only);
    return finish({
      json: call.json,
      result: { dry_run: dryRun, ...after, asked: asked.asked, files: writtenFiles(written) },
      text: `${askReport(asked.asked, `written to ${asked.file}`, dryRun)}${report(after)}`,
      work: leavesWork(after),
    });
  }
  if (choosing) {
    const newer = newerLedgers(root);
    if (newer.length > 0) throw new Refusal(`${newer.join("; ")}. Nothing was written`);
    const made = chosenCall(root, state, call);
    olderGate(root, "list");
    const written = writeFiles(root, { [made.file]: made.content }, dryRun);
    const after = narrow(made.after, only);
    return finish({
      json: call.json,
      result: { dry_run: dryRun, ...after, chosen: made.chosen, files: writtenFiles(written) },
      text: `${chosenReport(made.chosen, dryRun)}${report(after)}`,
      work: leavesWork(after),
    });
  }
  if (proposing) {
    const newer = newerLedgers(root);
    if (newer.length > 0) throw new Refusal(`${newer.join("; ")}. Nothing was written`);
    const made = proposeOf(root, state, call);
    const written = writeFiles(root, { [made.file]: made.content }, dryRun);
    const after = narrow(
      {
        ...now,
        ...proposalsPart([...(state.list?.proposals ?? []), made.row]),
      },
      only,
    );
    return finish({
      json: call.json,
      result: { dry_run: dryRun, ...after, proposed: made.row, files: writtenFiles(written) },
      text: `${dryRun ? "a proposal that would be written" : "proposal written"}: ${made.file}, ${made.row.rule} to «${made.row.to}»; the screen goes by the rule as it stands, and the owner answers at the next verdict\n${dryRun ? `${PREVIEW}\n` : ""}\n${report(after)}`,
      // A proposal stops nothing: the call that makes it is done.
      work: false,
    });
  }
  if (!answering) {
    return finish({
      json: call.json,
      result: { dry_run: dryRun, ...now, files: [] },
      text: `${dryRun ? "preview only: no answers, so nothing to write\n\n" : ""}${report(now)}`,
      work: leavesWork(now),
    });
  }
  const recorded = recordCall(root, state, call, only);
  const written = writeFiles(root, recorded.files, dryRun);
  // The owner's word on a rule every screen follows reaches the rules page at once.
  const rules = (recorded.moved ?? []).some((item) =>
    (state.list?.rows ?? []).some(
      (row) => row.id === item.id && OWNER_RULES.some((id) => row.item === `decision:${id}`),
    ),
  );
  if (rules && !dryRun) written.push(...sameRulesWritten(root));
  // The owner's words for the colour roles reach the stylesheet through the guide.
  const roles = (recorded.moved ?? []).some((item) => COLOR_ROLES.questions[item.id]);
  const refusedApply = roles && !dryRun ? applyRoleWords(root) : null;
  if (refusedApply) {
    throw new Refusal(
      `the answers are written, and the guide could not apply the colour roles: ${refusedApply}. Run /design-assembly:new to apply them`,
    );
  }
  const after = narrow(recorded.after, only);
  // To a machine: the sheet as it is once the answers are written, the files as a list, and what
  // changes in each; never their content.
  return finish({
    json: call.json,
    result: {
      dry_run: dryRun,
      ...after,
      files: writtenFiles(written),
      recorded: {
        by: recorded.by,
        on: recorded.on,
        changes: recorded.changes,
        ...(recorded.verdicts.length > 0 ? { verdicts: recorded.verdicts } : {}),
        ...(recorded.proposals.length > 0 ? { proposals: recorded.proposals } : {}),
      },
    },
    text: `${recordReport(recorded, written, { by: recorded.by, on: recorded.on, dryRun })}${report(after)}`,
    work: leavesWork(after),
  });
}

// Something waits on the owner that an answer would settle: a question of the sheet, or a call
// another command records. A permission never counts.
const leavesWork = (result) => result.questions.length + result.elsewhere.length > 0;

await start(import.meta.url, main);
