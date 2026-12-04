// The owner's verdict on a screen, on the decision sheet (spec 0024, mechanisms 3 and 1). A verdict
// answers the list of what the screen's builder chose alone: taken, and every choice the owner saw
// is agreed; not taken, with the owner's words as said, and the machine's reading of those words
// says which choices they change and which one row of the repository they become: the row for
// every entity of one task in the structure ledger, or a judgment of the decisions ledger. The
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
// and the verdict where one was given; and the count of each kind. Nothing where there is no list.
export function listsPart(chosen) {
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
      `    ID ${READING} JSON           with «chưa nhận», the machine's reading of the words: {"changed": [N, ...], "structure": {"task": TASK, "surface": ..., ...}} or {"changed": [...], "judgment": {"id": ID, "layer": LAYER}}`,
    );
  }
  return lines;
}

// The reading of the owner's words, read and checked: the numbers of the choices it changes, and
// the row it makes. Throws where it cannot be taken.
function readingOf(text, list) {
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
    (key) => !["changed", "structure", "judgment"].includes(key),
  );
  if (stranger) throw new Error(`${list.id}: the reading has no key '${stranger}'`);
  const changed = data.changed;
  if (
    !Array.isArray(changed) ||
    new Set(changed).size !== changed.length ||
    !changed.every((n) => Number.isInteger(n) && n >= 1 && n <= list.choices.length)
  ) {
    throw new Error(
      `${list.id}: changed lists the numbers of the choices the words touch, each once, from 1 to ${list.choices.length}; [] where they touch none`,
    );
  }
  if ((data.structure === undefined) === (data.judgment === undefined)) {
    throw new Error(
      `${list.id}: the reading makes one row: a row for every entity of the structure ledger ("structure") or a judgment of ${LEDGER} ("judgment")`,
    );
  }
  return { changed, structure: data.structure, judgment: data.judgment };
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

// Whether a row of the decisions ledger was written from a verdict: its source is a list of what
// was chosen alone.
export const fromVerdict = (row) =>
  new RegExp(`^${WAITING_FOLDER}/chosen-[^/]+\\.json$`).test(String(row.source ?? ""));

// The list once its verdict is given: each choice marked, and who gave it, when and with which
// words.
function judged(list, { verdict, said, changed }, { by, on }) {
  const mark = (entry, index) => {
    if (verdict === "taken") return entry.quiet ? entry : { ...entry, verdict: "agreed" };
    return { ...entry, verdict: changed.includes(index + 1) ? "changed" : "no-verdict" };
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

// The verdicts of an answers file put where each list lives, and the row each not taken makes.
// `answers` are the lines whose id is a list, and the readings; `texts` the files as the other
// answers leave them. Gives the files to write, what changes in each, the lists once judged, and
// the judgments written. A verdict not taken whose row replaces a row an earlier verdict wrote is
// marked `repeats` on its list, where the repository's tool knows the key (`marksRepeats`).
// Throws, and nothing is written, where one cannot be taken.
export function verdictsOf(
  root,
  state,
  answers,
  { by, on, texts, lineWidth, render, marksRepeats = true },
) {
  const lists = state.list?.chosen ?? [];
  const readings = answers.filter((item) => item.answer === READING);
  const given = answers.filter((item) => item.answer !== READING);
  for (const item of readings) {
    const list = lists.find((row) => row.id === item.id);
    if (!list) throw new Error(`${item.id}: a reading goes with a list of what was chosen alone`);
    if (!given.some((other) => other.id === item.id)) {
      throw new Error(
        `${item.id}: a reading goes with the owner's verdict «chưa nhận» and their words on the same list; with no words of the owner no row is written`,
      );
    }
  }
  const files = {};
  const changes = {};
  const say = (file, what) => (changes[file] = [...(changes[file] ?? []), what]);
  let ledger = texts[LEDGER];
  let rows = parseLedger(ledger ?? "");
  const judgments = [];
  const judgedLists = [];
  let structureWritten = false;
  for (const item of given) {
    const list = lists.find((row) => row.id === item.id);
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
    const text = readings.find((entry) => entry.id === list.id)?.reading;
    if (verdict.verdict === "taken" && text !== undefined) {
      throw new Error(`${list.id}: a reading goes with a screen not taken, not with «nhận»`);
    }
    let changed = [];
    let repeats = null;
    if (verdict.verdict === "not-taken") {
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
      const read = readingOf(text, list);
      changed = read.changed;
      const at = { said: verdict.said, by, on };
      if (read.structure !== undefined) {
        if (structureWritten) {
          throw new Error(
            `${list.id}: one verdict's row of the structure ledger per call; give the other in a second call`,
          );
        }
        structureWritten = true;
        const made = structureRow(root, list, read.structure, at);
        files[made.file] = made.text;
        // How a record opens follows the owner's words (row * × view).
        Object.assign(files, recordLayoutFollows(root, made.row));
        // The row for every entity of this task an earlier verdict not taken wrote: these words
        // replace it, and the list says so (a complaint repeated, spec 0029).
        const before = repositoryRow(readStructure(root)?.rows ?? [], read.structure.task);
        if (
          before &&
          String(before.entity) === EVERY_ENTITY &&
          lists.some(
            (other) =>
              other.verdict === "not-taken" &&
              other.said &&
              String(before.decided) === `«${other.said}», ${other.on}`,
          )
        ) {
          repeats = `structure:${EVERY_ENTITY}/${read.structure.task}`;
        }
        say(
          made.file,
          `${made.row.entity} × ${made.row.task}: ${made.replaced > 0 ? "replaced" : "written"} from the verdict on ${list.id}, decided ${made.row.decided}`,
        );
      } else {
        if (judgments.some((row) => row.id === read.judgment.id)) {
          throw new Error(
            `${list.id}: two verdicts of one call write the judgment ${read.judgment.id}`,
          );
        }
        const row = judgmentRow(rows, list, read.judgment, at);
        if (rows.some((one) => String(one.id) === row.id)) repeats = row.id;
        ledger = mergeLedger(ledger, [row]);
        rows = parseLedger(ledger);
        files[LEDGER] = ledger;
        judgments.push(row);
        say(LEDGER, `${row.id}: a judgment from the verdict on ${list.id}, note "${row.note}"`);
      }
    }
    const after = {
      ...judged(list, { ...verdict, changed }, { by, on }),
      ...(repeats && marksRepeats ? { repeats } : {}),
    };
    const problems = rowProblems(after, after.id);
    if (problems.length > 0) throw new Error(problems.join("; "));
    const file = questionFile(list.id);
    files[file] = render(after, lineWidth);
    say(
      file,
      `${list.id}: ${verdict.verdict} by ${by} on ${on}${verdict.said ? `: «${verdict.said}»` : ""}`,
    );
    judgedLists.push(after);
  }
  return {
    files,
    changes,
    lists: lists.map((row) => judgedLists.find((after) => after.id === row.id) ?? row),
    judgments,
    moved: judgedLists.map((list) => ({
      id: list.id,
      source: "waiting-list",
      verdict: list.verdict,
      said: list.said ?? null,
      by,
      on,
    })),
  };
}

// The rows written from verdicts, as the brief of a screen gives them: each judgment of the
// decisions ledger whose source is a list, and each row for every entity of the structure ledger
// whose decided is the words of a verdict not taken, with those words and their day.
export function verdictRows(root, { ledgerRows, structureRows, lists }) {
  const notTaken = lists.filter((list) => list.verdict === "not-taken" && list.said);
  const judgments = ledgerRows.filter(fromVerdict).map((row) => {
    const list = notTaken.find((item) => questionFile(item.id) === row.source);
    return list
      ? {
          kind: "judgment",
          id: String(row.id),
          layer: row.layer,
          said: list.said,
          on: list.on,
          by: list.by,
          list: list.id,
        }
      : null;
  });
  const structures = structureRows
    .filter((row) => String(row?.entity) === EVERY_ENTITY)
    .map((row) => {
      const list = notTaken.find((item) => String(row.decided) === `«${item.said}», ${item.on}`);
      return list
        ? {
            kind: "structure",
            task: String(row.task),
            row,
            said: list.said,
            on: list.on,
            by: list.by,
            list: list.id,
          }
        : null;
    });
  return [...judgments, ...structures].filter(Boolean);
}
