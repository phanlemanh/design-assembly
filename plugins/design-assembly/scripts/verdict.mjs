// The owner's verdict on a screen, on the decision sheet (spec 0024, mechanisms 3 and 1). A verdict
// answers the list of what the screen's builder chose alone: taken, and every choice the owner saw
// is agreed; not taken, with the owner's words as said, and the machine's reading of those words
// says which choices they change and which one row of the repository they become: the row for
// every entity of one task in the structure ledger, or a judgment of the decisions ledger. Since
// spec 0034 the reading also says which choices the words praise (`kept`, answer 2a): agreed, and
// a second judgment; and «nhận» with words and a reading writes its row too (answer 3a). The
// words are the owner's; the reading is the machine's, and the next build declares it. No row is
// ever written without the owner's words. The counts of each kind of choice come from the lists
// alone: no ledger keeps them.
import {
  LAYERS as ROW_LAYERS,
  LEDGER,
  mergeLedger,
  parseLedger,
} from "../templates/tools/design-assembly/ledger.mjs";
import {
  EVERY_ENTITY,
  readStructure,
  repositoryRow,
  REPOSITORY_TASKS,
} from "../templates/tools/design-assembly/screen-ledger.mjs";
import { Refusal as StructureRefusal } from "../templates/tools/design-assembly/structure-facts.mjs";
import {
  answerText,
  recordLayoutFollows,
} from "../templates/tools/design-assembly/structure-record.mjs";
import {
  chosenItem,
  choiceKinds,
  questionFile,
  rowProblems,
  WAITING_FOLDER,
} from "../templates/tools/design-assembly/waiting.mjs";
import { waitingLine } from "./kept-shots.mjs";
import { toolPredates } from "./tool-knows.mjs";

// The words a verdict starts with, in the two languages the sheet is answered in, alone or before
// «:» or «,»; what follows is the owner's words. «nhận xét: …» is no verdict. «Chưa nhận» is read
// before «nhận», which it ends with.
const AFTER = "\\s*(?:$|[:,]\\s*)";
const NOT_TAKEN = new RegExp(`^(?:chưa\\s+nhận|chua\\s+nhan|not-taken|not\\s+taken)${AFTER}`, "iu");
const TAKEN = new RegExp(`^(?:nhận|nhan|taken|take)${AFTER}`, "iu");
// The cells of the row for every entity a reading may name, beside its task.
const CELLS = ["surface", "mode", "pattern", "then", "save", "entry"];
const JUDGMENT_ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;
// What the ledger's readers cannot keep in a note.
const UNKEPT = /["\\]/;
export const READING = "reading";
// What the note of the judgment of praise adds after the owner's words (spec 0034, answer 2a).
const KEPT = " kept: ";

// The verdict an answer of the sheet gives a list, or null where it gives none: the sheet's own
// «keep» and «refuse», or the words of a verdict, and the owner's words after them.
export function verdictOf({ answer, said }) {
  const words = (text) => (text && text.trim() !== "" ? text.trim() : null);
  if (answer === "keep") return { verdict: "taken", said: words(said) };
  if (answer === "refuse") return { verdict: "not-taken", said: words(said) };
  if (answer !== "value") return null;
  for (const [pattern, verdict] of [
    [NOT_TAKEN, "not-taken"],
    [TAKEN, "taken"],
  ]) {
    const found = pattern.exec(said);
    if (found) return { verdict, said: words(said.slice(found[0].length)) };
  }
  return null;
}

// The lists of what was chosen alone, as the sheet shows them: each with its screen, its choices
// counted, the ones the owner is shown (numbered as the file keeps them) and how many are quiet,
// and the verdict where one was given, or else the pictures kept for it (`shots`, by id, spec
// 0034); and the count of each kind. Nothing where there is no list.
export function listsPart(chosen, shots = {}) {
  if (chosen.length === 0) return {};
  const lists = chosen.map((row) => ({
    id: row.id,
    screen: row.item.slice(chosenItem("").length),
    choices: row.choices.length,
    chosen_on: row.chosen_on ?? null,
    shown: row.choices
      .map((entry, index) => ({ number: index + 1, ...entry }))
      .filter((entry) => !entry.quiet),
    quiet: row.choices.filter((entry) => entry.quiet).length,
    verdict: row.verdict ?? null,
    ...(row.verdict ? { by: row.by, on: row.on, said: row.said ?? null } : {}),
    ...(!row.verdict && shots[row.id] ? { kept_pictures: shots[row.id] } : {}),
  }));
  return { chosen_lists: lists, choice_kinds: choiceKinds(chosen) };
}

// The choices of a new list with those of a quiet kind marked quiet: still declared, kept off the
// owner's sheet.
export function markQuiet(choices, chosen) {
  const kinds = choiceKinds(chosen);
  return choices.map((entry) => (kinds[entry.kind]?.quiet ? { ...entry, quiet: true } : entry));
}

// The lines of the sheet for the lists: each list that waits for the owner's verdict with the
// choices shown and the quiet ones counted, the verdicts given, the counts of each kind, and how a
// verdict is given. No list is a question: none of this is counted as waiting.
export function listLines(result) {
  const lists = result.chosen_lists ?? [];
  if (lists.length === 0) return [];
  const choices = lists.reduce((sum, item) => sum + item.choices, 0);
  const open = lists.filter((item) => item.verdict === null);
  const lines = [
    `chosen alone and declared, no question: ${lists.length} list(s), ${choices} choice(s), in ${WAITING_FOLDER}/chosen-<screen>-<n>.json; ${open.length} wait(s) for your verdict on the screen`,
  ];
  for (const item of open) {
    lines.push(
      `  ${item.id}, the screen ${item.screen}: ${item.shown.length} choice(s) shown${item.quiet > 0 ? `, ${item.quiet} quiet behind them, not shown` : ""}`,
      ...(item.kept_pictures ? [waitingLine(item.kept_pictures)] : []),
      ...item.shown.map(
        (entry) =>
          `      ${entry.number}. [${entry.kind}] ${entry.what} (${entry.where}); because ${entry.basis}`,
      ),
    );
  }
  for (const item of lists.filter((entry) => entry.verdict !== null)) {
    lines.push(
      `  ${item.id}: ${item.verdict} by ${item.by} on ${item.on}${item.said ? `: «${item.said}»` : ""}`,
    );
  }
  const kinds = Object.entries(result.choice_kinds ?? {});
  if (kinds.length > 0) {
    lines.push(
      "  by kind (declared, agreed, changed):",
      ...kinds.map(
        ([kind, count]) =>
          `    ${kind}: ${count.declared}, ${count.agreed}, ${count.changed}${count.quiet ? "; quiet" : ""}`,
      ),
    );
  }
  if (open.length > 0) {
    lines.push(
      "  to give a verdict, one line per screen in the --answers file:",
      "    ID nhận [WORDS]           the screen is taken: every choice shown is agreed (or: taken)",
      "    ID chưa nhận: WORDS       not taken, with your words as said (or: not-taken)",
      `    ID ${READING} JSON           with «chưa nhận», or «nhận: WORDS», the machine's reading of the words: {"changed": [N, ...], "structure": {"task": TASK, "surface": ..., ...}} or {"changed": [...], "judgment": {"id": ID, "layer": LAYER}}; with «chưa nhận», "kept": [N, ...] for the choices the words praise`,
    );
  }
  return lines;
}

// The numbers of choices a reading names under one key, each once, from 1 to the list's length.
function numbersOf(data, key, list) {
  const numbers = data[key];
  if (
    !Array.isArray(numbers) ||
    new Set(numbers).size !== numbers.length ||
    !numbers.every((n) => Number.isInteger(n) && n >= 1 && n <= list.choices.length)
  ) {
    throw new Error(
      `${list.id}: ${key} lists the numbers of the choices the words ${key === "kept" ? "praise" : "touch"}, each once, from 1 to ${list.choices.length}; [] where they ${key === "kept" ? "praise" : "touch"} none`,
    );
  }
  return numbers;
}

// The reading of the owner's words, read and checked: the numbers of the choices it changes and,
// on a screen not taken, of those it keeps, and the row it makes. Throws where it cannot be taken.
function readingOf(text, list, verdict) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`${list.id}: the reading is not JSON`);
  }
  if (data === null || typeof data !== "object" || Array.isArray(data)) {
    throw new Error(`${list.id}: the reading is one JSON object`);
  }
  const stranger = Object.keys(data).find(
    (key) => !["changed", "kept", "structure", "judgment"].includes(key),
  );
  if (stranger) throw new Error(`${list.id}: the reading has no key '${stranger}'`);
  const changed = numbersOf(data, "changed", list);
  if (data.kept !== undefined && verdict === "taken") {
    throw new Error(
      `${list.id}: kept goes with «chưa nhận»: a screen taken agrees every choice shown already`,
    );
  }
  const kept = data.kept === undefined ? [] : numbersOf(data, "kept", list);
  const both = kept.find((n) => changed.includes(n));
  if (both !== undefined) {
    throw new Error(`${list.id}: choice ${both} is in changed and in kept: the words do one`);
  }
  if ((data.structure === undefined) === (data.judgment === undefined)) {
    throw new Error(
      `${list.id}: the reading makes one row: a row for every entity of the structure ledger ("structure") or a judgment of ${LEDGER} ("judgment")`,
    );
  }
  return { changed, kept, structure: data.structure, judgment: data.judgment };
}

// The row for every entity the reading makes: the repository's row of that task copied whole, the
// cells the words touch changed, and the owner's words and the day as decided, as the structure
// ledger's own seam writes it. Nothing is written here.
function structureRow(root, list, structure, { said, on }) {
  if (structure === null || typeof structure !== "object" || Array.isArray(structure)) {
    throw new Error(`${list.id}: structure is an object: the task and the cells the words touch`);
  }
  const stranger = Object.keys(structure).find((key) => key !== "task" && !CELLS.includes(key));
  if (stranger) {
    throw new Error(`${list.id}: structure takes task and ${CELLS.join(", ")}; not '${stranger}'`);
  }
  if (!REPOSITORY_TASKS.includes(structure.task)) {
    throw new Error(`${list.id}: structure's task is one of ${REPOSITORY_TASKS.join(", ")}`);
  }
  const old = repositoryRow(readStructure(root)?.rows ?? [], structure.task) ?? {};
  const cell = (key) => structure[key] ?? old[key];
  const entry = cell("entry");
  const call = {
    entity: EVERY_ENTITY,
    task: structure.task,
    ...Object.fromEntries(
      ["surface", "mode", "pattern", "then", "save"]
        .filter((key) => cell(key) !== undefined && cell(key) !== null)
        .map((key) => [key, String(cell(key))]),
    ),
    ...(entry === undefined || entry === null
      ? {}
      : { entry: (Array.isArray(entry) ? entry : [entry]).map(String).join(",") }),
    said,
    keys: {},
  };
  try {
    return answerText(root, call, on);
  } catch (error) {
    if (error instanceof StructureRefusal) {
      throw new Error(`${list.id}: ${error.message}`, { cause: error });
    }
    throw error;
  }
}

// The judgment the reading makes, as a row of the decisions ledger: the owner's words in its note,
// the list as its source. A row of that id is replaced only where an earlier verdict wrote it.
function judgmentRow(rows, list, judgment, { said, by, on }) {
  if (judgment === null || typeof judgment !== "object" || Array.isArray(judgment)) {
    throw new Error(`${list.id}: judgment is an object: its id and its layer`);
  }
  const stranger = Object.keys(judgment).find((key) => !["id", "layer"].includes(key));
  if (stranger) throw new Error(`${list.id}: judgment takes id and layer; not '${stranger}'`);
  if (typeof judgment.id !== "string" || !JUDGMENT_ID.test(judgment.id)) {
    throw new Error(`${list.id}: judgment's id is lowercase words joined by dashes`);
  }
  if (!ROW_LAYERS.includes(judgment.layer)) {
    throw new Error(`${list.id}: judgment's layer is one of ${ROW_LAYERS.join(", ")}`);
  }
  const there = rows.find((row) => String(row.id) === judgment.id);
  if (there && !fromVerdict(there)) {
    throw new Error(
      `${list.id}: ${LEDGER} has a row ${judgment.id} no verdict wrote; give the reading another id`,
    );
  }
  if (UNKEPT.test(said)) {
    throw new Error(
      `${list.id}: a note of the ledger cannot keep a double quote or a backslash; the words go in a judgment as said, so say them without`,
    );
  }
  return {
    id: judgment.id,
    layer: judgment.layer,
    kind: "judgment",
    source: questionFile(list.id),
    note: `answered by ${by} on ${on}: «${said}»`,
  };
}

// The second judgment of a verdict whose words praise choices of the list (spec 0034, answer 2a):
// the same source and the owner's words, then «kept:» and what each choice praised says. Its id is
// the machine's, the list's own with -kept; its layer the reading's judgment's, or patterns where
// the reading makes a row of the structure ledger.
function praiseRow(rows, list, read, at) {
  const what = read.kept.map((n) => list.choices[n - 1].what);
  if (what.some((text) => UNKEPT.test(text))) {
    throw new Error(
      `${list.id}: a note of the ledger cannot keep a double quote or a backslash, and what a choice kept says has one; the praise cannot be written`,
    );
  }
  const layer = read.judgment?.layer ?? "patterns";
  const row = judgmentRow(rows, list, { id: `${list.id}-kept`, layer }, at);
  return { ...row, note: `${row.note}${KEPT}${what.join("; ")}` };
}

// Whether a row of the decisions ledger was written from a verdict: its source is a list of what
// was chosen alone.
export const fromVerdict = (row) =>
  new RegExp(`^${WAITING_FOLDER}/chosen-[^/]+\\.json$`).test(String(row.source ?? ""));

// The list once its verdict is given: each choice marked, and who gave it, when and with which
// words. Changed where the reading touches it; taken, every other choice shown agreed and a quiet
// one unmarked; not taken, agreed where the words praise it and no verdict elsewhere.
function judged(list, { verdict, said, changed, kept }, { by, on }) {
  const mark = (entry, index) => {
    if (changed.includes(index + 1)) return { ...entry, verdict: "changed" };
    if (verdict === "taken") return entry.quiet ? entry : { ...entry, verdict: "agreed" };
    return { ...entry, verdict: kept.includes(index + 1) ? "agreed" : "no-verdict" };
  };
  return {
    ...list,
    choices: list.choices.map(mark),
    verdict,
    ...(said ? { said } : {}),
    by,
    on,
  };
}

// The reading that goes with a verdict, read, or null where the verdict takes none. Not taken
// takes words and a reading; taken takes a reading only with words (spec 0034, answer 3a), and
// none is as before. Throws where they cannot be taken.
function readingFor(list, verdict, text) {
  if (verdict.verdict === "taken") {
    if (text === undefined) return null;
    if (!verdict.said) {
      throw new Error(
        `${list.id}: a reading with «nhận» takes the owner's words, as «nhận: WORDS»: no row is written without them`,
      );
    }
    return readingOf(text, list, verdict.verdict);
  }
  if (!verdict.said) {
    throw new Error(
      `${list.id}: «chưa nhận» takes the owner's words, as said: nothing is written without them`,
    );
  }
  if (text === undefined) {
    throw new Error(
      `${list.id}: «chưa nhận» takes the machine's reading of the words, on a line ${list.id} ${READING} JSON: which choices they change and which row they become`,
    );
  }
  return readingOf(text, list, verdict.verdict);
}

// Why the repository's copy of the tool cannot read the list a verdict writes, or null: words with
// «nhận» and praise in words not taking a screen mark a list as only the rule of judged-list.mjs
// reads it (spec 0034).
function newShape(root, verdict, read) {
  if (!read || (verdict.verdict !== "taken" && read.kept.length === 0)) return null;
  return toolPredates(root, {
    file: "judged-list.mjs",
    word: "choiceMarksProblem",
    part: "a reading with «nhận» and praise in a verdict (spec 0034)",
    what: "list",
  });
}

// The row for every entity a reading makes, written into `out`, and the row it replaces where an
// earlier verdict with words wrote it (a complaint repeated, spec 0029), or null.
function writeStructure(root, out, { list, lists, read, at }) {
  if (out.structureWritten) {
    throw new Error(
      `${list.id}: one verdict's row of the structure ledger per call; give the other in a second call`,
    );
  }
  out.structureWritten = true;
  const made = structureRow(root, list, read.structure, at);
  out.files[made.file] = made.text;
  // How a record opens follows the owner's words (row * × view).
  Object.assign(out.files, recordLayoutFollows(root, made.row));
  const before = repositoryRow(readStructure(root)?.rows ?? [], read.structure.task);
  const replaces =
    before &&
    String(before.entity) === EVERY_ENTITY &&
    lists.some(
      (other) =>
        other.verdict && other.said && String(before.decided) === `«${other.said}», ${other.on}`,
    );
  out.say(
    made.file,
    `${made.row.entity} × ${made.row.task}: ${made.replaced > 0 ? "replaced" : "written"} from the verdict on ${list.id}, decided ${made.row.decided}`,
  );
  return replaces ? `structure:${EVERY_ENTITY}/${read.structure.task}` : null;
}

// Judgments of the decisions ledger written into `out`: the reading's own where it makes one, and
// the judgment of praise where the words keep choices. Gives the id of a row an earlier verdict
// wrote that the reading's judgment replaces, or null.
function writeJudgments(out, { list, read, at }) {
  let repeats = null;
  const made = [];
  if (read.judgment !== undefined) {
    if (out.judgments.some((row) => row.id === read.judgment.id)) {
      throw new Error(
        `${list.id}: two verdicts of one call write the judgment ${read.judgment.id}`,
      );
    }
    const row = judgmentRow(out.rows, list, read.judgment, at);
    if (out.rows.some((one) => String(one.id) === row.id)) repeats = row.id;
    made.push(row);
  }
  if (read.kept.length > 0) made.push(praiseRow(out.rows, list, read, at));
  for (const row of made) {
    out.ledger = mergeLedger(out.ledger, [row]);
    out.rows = parseLedger(out.ledger);
    out.files[LEDGER] = out.ledger;
    out.judgments.push(row);
    out.say(LEDGER, `${row.id}: a judgment from the verdict on ${list.id}, note "${row.note}"`);
  }
  return repeats;
}

// A reading goes with a list of what was chosen alone and with a verdict on that list.
function readingsHeld(readings, given, lists) {
  for (const item of readings) {
    if (!lists.some((row) => row.id === item.id)) {
      throw new Error(`${item.id}: a reading goes with a list of what was chosen alone`);
    }
    if (!given.some((other) => other.id === item.id)) {
      throw new Error(
        `${item.id}: a reading goes with the owner's verdict on the same list, «chưa nhận» or «nhận», and their words; with no words of the owner no row is written`,
      );
    }
  }
}

// The verdict an answer gives a list that has none yet, or a throw.
function verdictGiven(list, item) {
  if (list.verdict) {
    throw new Error(
      `${list.id} was given its verdict by ${list.by} on ${list.on}; this command does not change a recorded verdict`,
    );
  }
  const verdict = verdictOf(item);
  if (!verdict) {
    throw new Error(
      `${list.id} is a list of what was chosen alone: answer it with «nhận» (taken), or «chưa nhận» and your words (not taken)`,
    );
  }
  return verdict;
}

// The verdicts of an answers file put where each list lives, and the row each reading makes.
// `answers` are the lines whose id is a list, and the readings; `texts` the files as the other
// answers leave them. Gives the files to write, what changes in each, the lists once judged, and
// the judgments written. A verdict whose row replaces a row an earlier verdict wrote is marked
// `repeats` on its list, where the repository's tool knows the key (`marksRepeats`). Throws, and
// nothing is written, where one cannot be taken.
export function verdictsOf(
  root,
  state,
  answers,
  { by, on, texts, lineWidth, render, marksRepeats = true },
) {
  const lists = state.list?.chosen ?? [];
  const readings = answers.filter((item) => item.answer === READING);
  const given = answers.filter((item) => item.answer !== READING);
  readingsHeld(readings, given, lists);
  const out = {
    files: {},
    changes: {},
    ledger: texts[LEDGER],
    rows: parseLedger(texts[LEDGER] ?? ""),
    judgments: [],
    structureWritten: false,
  };
  out.say = (file, what) => (out.changes[file] = [...(out.changes[file] ?? []), what]);
  const judgedLists = [];
  const wrote = new Set();
  for (const item of given) {
    const list = lists.find((row) => row.id === item.id);
    const verdict = verdictGiven(list, item);
    const read = readingFor(list, verdict, readings.find((one) => one.id === list.id)?.reading);
    const older = newShape(root, verdict, read);
    if (older) throw new Error(`${list.id}: ${older}, then give the verdict again`);
    const at = { said: verdict.said, by, on };
    let repeats = null;
    if (read?.structure !== undefined)
      repeats = writeStructure(root, out, { list, lists, read, at });
    if (read) repeats = writeJudgments(out, { list, read, at }) ?? repeats;
    const after = {
      ...judged(
        list,
        { ...verdict, changed: read?.changed ?? [], kept: read?.kept ?? [] },
        { by, on },
      ),
      ...(repeats && marksRepeats ? { repeats } : {}),
    };
    const problems = rowProblems(after, after.id);
    if (problems.length > 0) throw new Error(problems.join("; "));
    const file = questionFile(list.id);
    out.files[file] = render(after, lineWidth);
    out.say(
      file,
      `${list.id}: ${verdict.verdict} by ${by} on ${on}${verdict.said ? `: «${verdict.said}»` : ""}`,
    );
    judgedLists.push(after);
    if (read) wrote.add(list.id);
  }
  return {
    files: out.files,
    changes: out.changes,
    lists: lists.map((row) => judgedLists.find((after) => after.id === row.id) ?? row),
    judgments: out.judgments,
    moved: judgedLists.map((list) => ({
      id: list.id,
      source: "waiting-list",
      verdict: list.verdict,
      said: list.said ?? null,
      wrote: wrote.has(list.id),
      by,
      on,
    })),
  };
}

// The verdicts of one call that wrote a row, as the release notes name them: each list with its
// verdict and the owner's words.
export const ruledBy = (verdicts) =>
  verdicts
    .filter((item) => item.wrote)
    .map(
      ({ id, verdict, said }) => `${id} ${verdict.replace("-", " ")}${said ? `: «${said}»` : ""}`,
    );

// The rows written from verdicts, as the brief of a screen gives them: each judgment of the
// decisions ledger whose source is a list, and each row for every entity of the structure ledger
// whose decided is the words of a verdict, with those words and their day. A verdict with words is
// read, taken or not (spec 0034, answer 3a); a judgment of praise also gives what it kept.
export function verdictRows(root, { ledgerRows, structureRows, lists }) {
  const worded = lists.filter((list) => list.verdict && list.said);
  const judgments = ledgerRows.filter(fromVerdict).map((row) => {
    const list = worded.find((item) => questionFile(item.id) === row.source);
    const note = String(row.note ?? "");
    const kept = note.indexOf(`»${KEPT}`);
    return list
      ? {
          kind: "judgment",
          id: String(row.id),
          layer: row.layer,
          said: list.said,
          on: list.on,
          by: list.by,
          list: list.id,
          verdict: list.verdict,
          ...(kept === -1 ? {} : { kept: note.slice(kept + 1 + KEPT.length) }),
        }
      : null;
  });
  const structures = structureRows
    .filter((row) => String(row?.entity) === EVERY_ENTITY)
    .map((row) => {
      const list = worded.find((item) => String(row.decided) === `«${item.said}», ${item.on}`);
      return list
        ? {
            kind: "structure",
            task: String(row.task),
            row,
            said: list.said,
            on: list.on,
            by: list.by,
            list: list.id,
            verdict: list.verdict,
          }
        : null;
    });
  return [...judgments, ...structures].filter(Boolean);
}
