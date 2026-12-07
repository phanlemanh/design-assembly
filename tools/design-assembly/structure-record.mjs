// The owner's answer at a delivery loop's gate, written into the structure ledger (spec 0021,
// criterion 8): one row for one entity and task, made or replaced, never a second row for the same
// pair, with the owner's words kept as said and the day. It is the one way a word given at the gate
// gets into a design ledger, so each ledger keeps one writer: this plugin. A value outside the
// approved lists, or no words, is refused, and then nothing is written.
//
// The entity `*` is a row for every entity (spec 0023), kept in `_shared.yaml` of a ledger kept as a
// folder. `--waiting ID` writes those rows as the one question for the repository proposes them,
// the moment that question is asked, each decided `waiting:ID`; the owner's words replace that.
//
// Usage: node tools/design-assembly/structure-record.mjs --entity NAME --task TASK
//          --surface SURFACE --mode MODE [--pattern NAME] [--then THEN] [--save SAVE]
//          [--screen ID] [--keys key=spelling,...] --said "<the owner's words as said>"
//          [--on YYYY-MM-DD] [--json] [--target DIR]
//        node tools/design-assembly/structure-record.mjs --waiting ID [--keys ...] [--json]
//          [--target DIR]
// `--on` is the day the owner said the words, today without it (spec 0029): a day after today, or
// one that is no day, is refused. Each call that writes adds an entry on top of the release notes,
// design/release-notes.md, and keeps every byte of the entries below.
// Ends with 0 once the row is written, and with 2 on a refusal, a wrong call, a ledger of a newer
// shape, or a repository it cannot read.
import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  realpathSync,
  statSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import process, { argv, cwd, stderr, stdout } from "node:process";
import { fileURLToPath } from "node:url";

import { answersFileFor, channelWrites, diskReader } from "./answers.mjs";
import { ownerKeysOnMain } from "./owner-calls.mjs";
import { OWNER_KEYS, readOwnerKeys, SignRefusal } from "./signatures.mjs";
import { localDay } from "./governance.mjs";
import { lineWidth, renderJson } from "./json.mjs";
import { layoutOfRows, withRecordLayout } from "./patterns.mjs";
import { notesWith, RELEASE_NOTES } from "./release-notes.mjs";
import { ledgerText } from "./screen-fragments.mjs";
import {
  ENTRIES,
  EVERY_ENTITY,
  mergeStructureRow,
  MODES,
  readScreenLedger,
  readStructure,
  REPOSITORY_TASKS,
  SAVE,
  STRUCTURE_FOLDER,
  STRUCTURE_LEDGER,
  STRUCTURE_SHARED,
  STRUCTURE_VERSION,
  SURFACES,
  THEN,
} from "./screen-ledger.mjs";
import { Refusal, STRUCTURE_KEYS, structureFactsOf } from "./structure-facts.mjs";
import { isDay, readWaiting, REPOSITORY_LAYOUT } from "./waiting.mjs";

// The shape of what --json gives, as the seam in references/contract.md states it.
export const STRUCTURE_RECORD_VERSION = 2;
const USAGE =
  'Usage: structure-record.mjs --entity NAME --task TASK --surface SURFACE --mode MODE [--pattern NAME] [--then THEN] [--save SAVE] [--entry PLACE,...] [--screen ID] [--keys key=spelling,...] --said "<words>" [--on YYYY-MM-DD] [--json] [--target DIR]\n   or: structure-record.mjs --waiting ID [--keys key=spelling,...] [--json] [--target DIR]\n--said takes the next argument as the words said, even when it starts with --\n';
const VALUES = [
  "entity",
  "task",
  "surface",
  "mode",
  "pattern",
  "then",
  "save",
  "entry",
  "screen",
  "said",
  "on",
  "waiting",
];
const LISTED = { surface: SURFACES, mode: MODES, then: THEN, save: SAVE };
const NAME = /^[\p{L}\p{N}_-]+$/u;
const PATTERN = /^[\p{L}\p{N}_-]+(#[\p{L}\p{N}_-]+)?$/u;

// The call, read against this command's flags.
export function readRecordCall(args) {
  if (args.includes("--help") || args.includes("-h")) return { help: true };
  const found = { keys: {} };
  for (let index = 0; index < args.length; index += 1) {
    const flag = args[index];
    if (flag === "--json") {
      found.json = true;
      continue;
    }
    const key = flag.slice(2);
    if (!flag.startsWith("--") || ![...VALUES, "target", "keys"].includes(key)) {
      return { problem: `${flag} is not a flag of this command` };
    }
    const value = args[index + 1];
    if (value === undefined || (value.startsWith("--") && key !== "said")) {
      return { problem: `${flag} needs a value` };
    }
    index += 1;
    if (key === "keys") {
      for (const pair of value.split(",").filter(Boolean)) {
        const [name, spelled, ...rest] = pair.split("=");
        if (!(name in STRUCTURE_KEYS) || !spelled || rest.length > 0) {
          return { problem: `--keys takes key=spelling pairs: ${pair} is not one` };
        }
        found.keys[name] = spelled;
      }
    } else found[key] = value;
  }
  const target = path.resolve(found.target ?? cwd());
  if (!existsSync(target) || !statSync(target).isDirectory()) {
    return { problem: `${target} is not a folder` };
  }
  return { ...found, target };
}

// The places of --entry, split at commas; undefined when it was not given.
const entriesOf = (value) =>
  value === undefined
    ? undefined
    : String(value)
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

// What is wrong with the answer as given, or null: every value checked before anything is written.
export function answerProblem(call, screenIds) {
  for (const key of ["entity", "task", "surface", "mode"]) {
    if (!call[key]) return `--${key} is needed`;
  }
  if (call.said === undefined || call.said.trim() === "") {
    return "--said needs the owner's words as said: nothing is written without them";
  }
  if (/[\r\n]/.test(call.said)) return "--said must be one line, as the ledger keeps it";
  for (const key of ["entity", "task"]) {
    if (!(key === "entity" && call[key] === EVERY_ENTITY) && !NAME.test(call[key])) {
      return `--${key} "${call[key]}" is not a name`;
    }
  }
  if (call.entity === EVERY_ENTITY && !REPOSITORY_TASKS.includes(call.task)) {
    return `--task "${call.task}" is not one of ${REPOSITORY_TASKS.join(", ")}: a row for every entity ("*") is for one of those, and a command stays with its entity`;
  }
  for (const [key, values] of Object.entries(LISTED)) {
    if (call[key] !== undefined && !values.includes(call[key])) {
      return `--${key} "${call[key]}" is not one of ${values.join(", ")}`;
    }
  }
  for (const place of entriesOf(call.entry) ?? []) {
    if (!ENTRIES.includes(place)) return `--entry "${place}" is not one of ${ENTRIES.join(", ")}`;
  }
  if (call.pattern !== undefined && !PATTERN.test(call.pattern)) {
    return `--pattern "${call.pattern}" is not the name of a template`;
  }
  if (call.screen !== undefined && !NAME.test(call.screen)) {
    return `--screen "${call.screen}" is not the id of a screen`;
  }
  if (call.screen !== undefined && screenIds !== null && !screenIds.includes(call.screen)) {
    return `--screen "${call.screen}" is not a screen of the ledger of screens`;
  }
  return null;
}

// Writes the answer into the repository at `root`, or refuses. Gives the file, the row and how
// many rows it replaced.
export function recordAnswer(root, call) {
  const today = localDay();
  const on = call.on ?? today;
  if (!isDay(on)) {
    throw new Refusal(
      `--on takes a day written YYYY-MM-DD, and ${on} is not one; nothing was written`,
    );
  }
  if (on > today) {
    throw new Refusal(
      `--on ${on} is after today, ${today}: words are not said ahead; nothing was written`,
    );
  }
  const made = answerText(root, call, on);
  // The file of the owner's answers that says the words (spec 0031, mechanism 1), made from the
  // repository before and after the row is written; the gate reads it.
  const before = diskReader(root);
  const follows = recordLayoutFollows(root, made.row);
  const keys = ownerKeysOnMain(root);
  const found = answersFileFor({
    before,
    after: diskReader(root, { ...follows, [made.file]: made.text }),
    by: whoSaid(root, keys.main),
    on,
    names: before.names,
  });
  // Signed before anything is written: where the key cannot sign, nothing is (spec 0031, M4).
  const channel = found ? channelWrites(root, [found], { keysOf: () => keys }).files : {};
  writeText(root, made.file, made.text);
  for (const [file, text] of Object.entries(follows)) writeText(root, file, text);
  for (const [file, text] of Object.entries(channel)) writeText(root, file, text);
  const rule = `structure:${made.row.entity}/${made.row.task}`;
  writeText(
    root,
    RELEASE_NOTES,
    notesWith(root, {
      on,
      title: `rule written: \`${rule}\``,
      what: `\`${rule}\` ${made.replaced > 0 ? "replaced" : "written"}: surface ${made.row.surface}, mode ${made.row.mode}`,
      why: `«${call.said}»`,
      screens: screensOf(root, made.row, call.keys),
      marker: { kind: "rule" },
    }),
  );
  const result = {
    version: STRUCTURE_RECORD_VERSION,
    file: made.file,
    row: made.row,
    replaced: made.replaced,
    ...(Object.keys(follows).length > 0 ? { follows: Object.keys(follows) } : {}),
  };
  // The file of answers is no key of --json, whose shape the seam keeps (version 2): a caller of the
  // plugin reads it here.
  Object.defineProperty(result, "answers", { value: found?.file ?? null, enumerable: false });
  return result;
}

// Who said the words, for the file of answers: the structure ledger names nobody, so the file names
// the person git knows for the repository, or the owner. Where the answers are signed, a person
// design/owner-keys holds on the main branch: the person git knows if listed, else the only one
// listed; with several and none of them git's, the call cannot tell whose key signs, and refuses.
function whoSaid(root, keysText = null) {
  const named = spawnSync("git", ["-C", root, "config", "user.name"], { encoding: "utf8" });
  const name = named.status === 0 ? named.stdout.trim() : "";
  if (keysText === null) return name === "" ? "owner" : name;
  const people = [...new Set(readOwnerKeys(keysText).people.map((one) => one.name))];
  if (people.includes(name)) return name;
  if (people.length === 1) return people[0];
  throw new SignRefusal(
    `the answer could not be signed: ${OWNER_KEYS} on the main branch holds ${people.join(", ")}, and git names ${name === "" ? "nobody" : name}, so the call cannot tell whose answer it is; set git's user.name to the name of the person who said it. Nothing was written`,
  );
}

const BLUEPRINT = "design/blueprint.json";
const THEME = "design/theme.json";
const readJsonAt = (root, file) => {
  try {
    return JSON.parse(readFileSync(path.join(root, file), "utf8"));
  } catch {
    return null;
  }
};

// Why the patterns layer opens a record as it does once the owner's words decide it: the words
// and the day of the structure row, and, where the layer answers more, that those answers stay the
// plugin's recommendation.
function ownersWhy(row, patterns) {
  const words = String(row.decided ?? "").startsWith("«")
    ? row.decided
    : "the row of the structure ledger";
  const others = Object.keys(patterns.choice ?? {}).filter((key) => key !== "record_panel");
  return `How a record opens is the owner's words for viewing one (${STRUCTURE_LEDGER}, * × view): ${words}.${others.length > 0 ? ` The layer's other answers (${others.join(", ")}) are the plugin's recommendation.` : ""}`;
}

// What follows the owner's words for viewing a record (row * × view): the blueprint's answer of
// how a record opens, and the RECORD_LAYOUT line of each record panel the gate reads, so that the
// three say the same and the owner's words win (the 26.6 re-run). Files whose text changes, by
// their path; none for another row, or where nothing differs.
export function recordLayoutFollows(root, row) {
  const layout = layoutOfRows([row]);
  if (!layout) return {};
  const files = {};
  const blueprint = readJsonAt(root, BLUEPRINT);
  const patterns = blueprint?.layers?.patterns;
  if (patterns && patterns.choice?.record_panel !== layout) {
    const confirmed = [...new Set([...(patterns.confirmed ?? []), "record_panel"])];
    const changed = {
      ...blueprint,
      layers: {
        ...blueprint.layers,
        patterns: {
          ...patterns,
          status: "decided",
          // The answer is now the owner's: the layer says who said it and when, and no longer
          // that the machine chose it at setup with nobody there.
          source: "user",
          choice: { ...patterns.choice, record_panel: layout },
          why: ownersWhy(row, patterns),
          confirmed,
        },
      },
    };
    files[BLUEPRINT] = renderJson(changed, lineWidth(root));
  }
  const checks = Object.values(readJsonAt(root, THEME)?.checks ?? {}).flat();
  for (const check of checks.filter((item) => item?.kind === "record-layout" && item.file)) {
    let source;
    try {
      source = readFileSync(path.join(root, check.file), "utf8");
    } catch {
      continue;
    }
    const written = withRecordLayout(source, layout);
    if (written !== null && written !== source) files[check.file] = written;
  }
  return files;
}

// The screens a row of the structure ledger reaches, as the facts of the structure trace them.
function screensOf(root, row, keys = {}) {
  try {
    return [
      ...new Set(
        structureFactsOf(root, {}, keys)
          .pairs.filter(
            (pair) =>
              (row.entity === EVERY_ENTITY || pair.entity === row.entity) && pair.task === row.task,
          )
          .flatMap((pair) => pair.screens ?? []),
      ),
    ];
  } catch {
    return row.screen ? [String(row.screen)] : [];
  }
}

// The answer as the ledger would hold it, or a refusal, and nothing written: the file, its text
// with the row, the row and how many rows it replaces. `on` is the day the words were said, today
// unless a caller that writes the words of another day says so (the decision sheet, spec 0024).
export function answerText(root, call, on = localDay()) {
  const screens = ledgerText(root);
  const screenIds =
    screens === null
      ? null
      : (readScreenLedger(screens).screens ?? [])
          .filter((item) => item?.id)
          .map((item) => String(item.id));
  const problem = answerProblem(call, screenIds);
  if (problem) throw new Refusal(problem);
  const structure = readStructure(root);
  if (structure && typeof structure.version === "number" && structure.version > STRUCTURE_VERSION) {
    throw new Refusal(
      `${structure.file} has shape ${structure.version}, newer than this plugin's ${STRUCTURE_VERSION}: update the plugin; nothing was written`,
    );
  }
  const known = structureFactsOf(root, {}, call.keys).pairs.find(
    (pair) => pair.entity === call.entity && pair.task === call.task,
  );
  const row = {
    entity: call.entity,
    task: call.task,
    actions: known?.actions ?? [],
    surface: call.surface,
    mode: call.mode,
    screen: call.screen,
    pattern: call.pattern,
    then: call.then,
    save: call.save,
    entry: entriesOf(call.entry),
    decided: `«${call.said}», ${on}`,
  };
  return { ...rowsText(root, call.entity, [row]), row };
}

// Writes rows of one entity into its file of the ledger, and gives the file and how many rows were
// replaced.
function writeRows(root, entity, rows) {
  const { file, text, replaced } = rowsText(root, entity, rows);
  writeText(root, file, text);
  return { file, replaced };
}

function writeText(root, file, text) {
  const full = path.join(root, file);
  mkdirSync(path.dirname(full), { recursive: true });
  writeFileSync(full, text);
}

// Rows of one entity put into its file of the ledger, as text, and how many rows they replace.
// The rows for every entity go in the one file, or in `_shared.yaml` of the folder, whose version
// they raise to 2: a reader of version 1 would take `*` for the name of an entity.
function rowsText(root, entity, rows) {
  const folder = existsSync(path.join(root, STRUCTURE_FOLDER, STRUCTURE_SHARED));
  const every = entity === EVERY_ENTITY;
  // The folder's reader passes over a file whose name starts with _ or a dot: the shared file
  // among them. A row written there would be lost, or would overwrite the shared part.
  if (folder && !every && /^[_.]/.test(entity)) {
    throw new Refusal(
      `--entity "${entity}" would be written to ${STRUCTURE_FOLDER}/${entity}.yaml, which the folder's reader does not read as an entity; nothing was written`,
    );
  }
  const file = folder
    ? `${STRUCTURE_FOLDER}/${every ? STRUCTURE_SHARED : `${entity}.yaml`}`
    : STRUCTURE_LEDGER;
  const full = path.join(root, file);
  let text = existsSync(full)
    ? readFileSync(full, "utf8")
    : folder
      ? "rows:\n"
      : `version: ${every ? STRUCTURE_VERSION : 1}\nrows:\n`;
  // A version 1 ledger holds no row for every entity: writing one raises it to 2.
  if (every) text = text.replace(/^version:\s*1\b.*$/m, `version: ${STRUCTURE_VERSION}`);
  let replaced = 0;
  for (const row of rows) {
    const merged = mergeStructureRow(text, row);
    text = merged.text;
    replaced += merged.replaced;
  }
  return { file, text, replaced };
}

// The rows for every entity that the one question for the repository proposes, written the moment
// it is asked, each decided `waiting:<id>`. Refused, writing nothing, when the waiting list holds
// no such question, when it is answered (the owner's words are written row by row with --said),
// when no task is left to ask, or when the proposal leaves a surface or a mode open.
export function recordWaiting(root, call) {
  const id = String(call.waiting ?? "");
  const others = VALUES.filter((key) => key !== "waiting" && call[key] !== undefined);
  if (others.length > 0) {
    throw new Refusal(
      `--waiting takes no ${others.map((key) => `--${key}`).join(", ")}: it writes the rows the question proposes; nothing was written`,
    );
  }
  let waiting;
  try {
    waiting = readWaiting(root);
  } catch (error) {
    throw new Refusal(`the waiting list cannot be read: ${error.message}; nothing was written`);
  }
  const question = (waiting?.rows ?? []).find((row) => String(row.id) === id);
  if (!question) {
    throw new Refusal(
      `--waiting ${id}: the waiting list holds no such question; nothing was written`,
    );
  }
  if (question.item !== REPOSITORY_LAYOUT) {
    throw new Refusal(
      `--waiting ${id}: the question is about ${question.item ?? "no item"}, not ${REPOSITORY_LAYOUT}; nothing was written`,
    );
  }
  if (question.answer) {
    throw new Refusal(
      `--waiting ${id}: the owner answered it; write the answer with --entity "*" --task TASK ... --said; nothing was written`,
    );
  }
  const structure = readStructure(root);
  if (structure && typeof structure.version === "number" && structure.version > STRUCTURE_VERSION) {
    throw new Refusal(
      `${structure.file} has shape ${structure.version}, newer than this plugin's ${STRUCTURE_VERSION}: update the plugin; nothing was written`,
    );
  }
  const { repository } = structureFactsOf(root, {}, call.keys);
  if (!repository) {
    throw new Refusal(
      `--waiting ${id}: every task already has its row for every entity, or needs none; nothing was written`,
    );
  }
  const open = repository.tasks.filter(
    (task) => repository.proposal[task].surface === null || repository.proposal[task].mode === null,
  );
  if (open.length > 0) {
    throw new Refusal(
      `--waiting ${id}: the question proposes no surface or mode for ${open.join(", ")}, so no row can stand for it until the owner answers; nothing was written`,
    );
  }
  const rows = repository.tasks.map((task) => ({
    entity: EVERY_ENTITY,
    task,
    ...repository.proposal[task],
    decided: `waiting:${id}`,
  }));
  const { file, replaced } = writeRows(root, EVERY_ENTITY, rows);
  writeText(
    root,
    RELEASE_NOTES,
    notesWith(root, {
      on: localDay(),
      title: `rows proposed for every entity, waiting on ${id}`,
      what: rows.map((row) => `\`structure:*/${row.task}\` ${row.surface}, ${row.mode}`).join("; "),
      why: `the question ${id} proposes them; the owner's words replace them`,
      marker: { kind: "rule" },
    }),
  );
  return { version: STRUCTURE_RECORD_VERSION, file, rows, replaced };
}

function main(args) {
  const call = readRecordCall(args);
  if (call.problem) {
    stderr.write(`design-assembly: ${call.problem}\n${USAGE}`);
    return 2;
  }
  if (call.help) {
    stdout.write(USAGE);
    return 0;
  }
  if (call.waiting !== undefined) {
    const result = recordWaiting(call.target, call);
    stdout.write(
      call.json
        ? `${JSON.stringify(result, null, 2)}\n`
        : `structure: wrote ${result.rows.map((row) => `* × ${row.task} (${row.surface}, ${row.mode})`).join(", ")} in ${result.file}, waiting on ${call.waiting}\n`,
    );
    return 0;
  }
  const result = recordAnswer(call.target, call);
  stdout.write(
    call.json
      ? `${JSON.stringify(result, null, 2)}\n`
      : `structure: ${result.replaced > 0 ? "replaced" : "wrote"} ${result.row.entity} × ${result.row.task} (${result.row.surface}, ${result.row.mode}) in ${result.file}\n${result.follows ? `how a record opens follows the owner's words: wrote ${result.follows.join(", ")}; the plugin's scripts/structure-record.mjs applies the guide at once; called here, run the guide (/design-assembly:new) to write the rules page and the record sheet's page\n` : ""}`,
  );
  return 0;
}

// Runs only when this file is the script. A refusal ends with 2 and writes nothing.
if (argv[1] && realpathSync(argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  try {
    process.exitCode = main(argv.slice(2));
  } catch (error) {
    stderr.write(
      `design-assembly: ${error instanceof Refusal || error?.name === "SignRefusal" ? error.message : `this repository cannot be read: ${String(error.message).split("\n")[0]}`}\n`,
    );
    process.exitCode = 2;
  }
}
