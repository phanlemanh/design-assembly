// The owner's answer at a delivery loop's gate, written into the structure ledger (spec 0021,
// criterion 8): one row for one entity and task, made or replaced, never a second row for the same
// pair, with the owner's words kept as said and the day. It is the one way a word given at the gate
// gets into a design ledger, so each ledger keeps one writer: this plugin. A value outside the
// approved lists, or no words, is refused, and then nothing is written.
//
// Usage: node tools/design-assembly/structure-record.mjs --entity NAME --task TASK
//          --surface SURFACE --mode MODE [--pattern NAME] [--then THEN] [--save SAVE]
//          [--screen ID] [--keys key=spelling,...] --said "<the owner's words as said>"
//          [--json] [--target DIR]
// Ends with 0 once the row is written, and with 2 on a refusal, a wrong call, a ledger of a newer
// shape, or a repository it cannot read.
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

import { ledgerText } from "./screen-fragments.mjs";
import {
  ENTRIES,
  mergeStructureRow,
  MODES,
  readScreenLedger,
  readStructure,
  SAVE,
  STRUCTURE_FOLDER,
  STRUCTURE_LEDGER,
  STRUCTURE_SHARED,
  STRUCTURE_VERSION,
  SURFACES,
  THEN,
} from "./screen-ledger.mjs";
import { Refusal, STRUCTURE_KEYS, structureFactsOf } from "./structure-facts.mjs";

// The shape of what --json gives, as the seam in references/contract.md states it.
export const STRUCTURE_RECORD_VERSION = 2;
const USAGE =
  'Usage: structure-record.mjs --entity NAME --task TASK --surface SURFACE --mode MODE [--pattern NAME] [--then THEN] [--save SAVE] [--entry PLACE,...] [--screen ID] [--keys key=spelling,...] --said "<words>" [--json] [--target DIR]\n--said takes the next argument as the words said, even when it starts with --\n';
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
    if (!NAME.test(call[key])) return `--${key} "${call[key]}" is not a name`;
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
    decided: `«${call.said}», ${new Date().toISOString().slice(0, 10)}`,
  };
  const folder = existsSync(path.join(root, STRUCTURE_FOLDER, STRUCTURE_SHARED));
  // The folder's reader passes over a file whose name starts with _ or a dot: the shared file
  // among them. A row written there would be lost, or would overwrite the shared part.
  if (folder && /^[_.]/.test(call.entity)) {
    throw new Refusal(
      `--entity "${call.entity}" would be written to ${STRUCTURE_FOLDER}/${call.entity}.yaml, which the folder's reader does not read as an entity; nothing was written`,
    );
  }
  const file = folder ? `${STRUCTURE_FOLDER}/${call.entity}.yaml` : STRUCTURE_LEDGER;
  const full = path.join(root, file);
  const before = existsSync(full)
    ? readFileSync(full, "utf8")
    : folder
      ? "rows:\n"
      : `version: ${STRUCTURE_VERSION}\nrows:\n`;
  const { text, replaced } = mergeStructureRow(before, row);
  mkdirSync(path.dirname(full), { recursive: true });
  writeFileSync(full, text);
  return { version: STRUCTURE_RECORD_VERSION, file, row, replaced };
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
  const result = recordAnswer(call.target, call);
  stdout.write(
    call.json
      ? `${JSON.stringify(result, null, 2)}\n`
      : `structure: ${result.replaced > 0 ? "replaced" : "wrote"} ${result.row.entity} × ${result.row.task} (${result.row.surface}, ${result.row.mode}) in ${result.file}\n`,
  );
  return 0;
}

// Runs only when this file is the script. A refusal ends with 2 and writes nothing.
if (argv[1] && realpathSync(argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  try {
    process.exitCode = main(argv.slice(2));
  } catch (error) {
    stderr.write(
      `design-assembly: ${error instanceof Refusal ? error.message : `this repository cannot be read: ${String(error.message).split("\n")[0]}`}\n`,
    );
    process.exitCode = 2;
  }
}
