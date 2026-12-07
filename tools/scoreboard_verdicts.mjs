// The owner's verdicts of a run go through the answers channel (spec 0031, criterion 10, choice M9;
// decision 0188). This repository's own tool, not the plugin's contract.
//
//   node tools/scoreboard_verdicts.mjs --run docs/scoreboard/runs/<id>.json --answers FILE --by NAME
//                                       [--on YYYY-MM-DD] [--dry-run]
//     the owner's words on one grading sheet, one line per screen («SCREEN WORDS», as he said them),
//     written as one file of answers for the whole sheet:
//     docs/scoreboard/verdicts/<run id>/<day>-<n>.json, marked as the plugin marks the owner's answers
//
// A verdict given on CHANNEL_DAY or after, or of a run whose day is, is read only through such a
// file: its screen, day and words must be the owner's answer on that screen's question in one of the
// run's files, and each answer there must be in a verdict. The files are judged by the plugin's own
// judgeAnswers (answers.mjs), the one place that reads the owner's answers: a file written by hand or
// changed after is red, and where this repository's main branch holds the owner's keys (the signed
// layer), the same function asks for their signature. Verdicts given before stay as they were read.
// What the channel does not hold: which label the words take (accepted) is read from the words by the
// person who passes them on, and an agent that runs this tool in the owner's name is not stopped (the
// default layer of spec 0031).
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  ANSWERS_FOLDER,
  answersMark,
  hashOf,
  judgeAnswers,
  readAnswersFile,
} from "../plugins/design-assembly/templates/tools/design-assembly/answers.mjs";
import {
  lineWidth,
  renderJson,
} from "../plugins/design-assembly/templates/tools/design-assembly/json.mjs";
import { judgedOf } from "./scoreboard_case_run.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const VERDICTS_FOLDER = "docs/scoreboard/verdicts";
// The day the answers channel came to this repository: plugin 0.131.0, pull request 309 merged on
// main. A run's own fields tell a new verdict from an old one, never the clock.
export const CHANNEL_DAY = "2026-12-07";
// Each screen's question is a question of the sheet, answered at waiting:<screen>; one of the five
// places the plugin reads, so its reading takes the file as it is.
const PLACE = "waiting:";
const NAME = /^(\d{4}-\d{2}-\d{2})-(\d+)\.json$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const WAY_IN = "verdicts come in only through node tools/scoreboard_verdicts.mjs --answers";

// What the owner is asked on one screen: both builds may be taken, or neither.
export const verdictQuestion = (screenId) =>
  `Màn ${screenId}: anh nhận A, B, cả hai hay không cái nào? Cái chưa nhận thì cần sửa gì?`;

// A verdict read through the channel: given on the channel's day or after, or of a run whose day is.
const throughChannel = (run, verdict) =>
  String(run?.day ?? "") >= CHANNEL_DAY || String(verdict?.on ?? "") >= CHANNEL_DAY;

const folderOf = (run) => `${VERDICTS_FOLDER}/${run.id}`;

// This repository as the gate reads it: the main branch where git knows it, else the disk. The
// owner's keys, when there are any, come from it.
const repositoryReader = (root) => {
  const main = spawnSync("git", ["-C", root, "rev-parse", "--verify", "--quiet", "origin/main"], {
    encoding: "utf8",
  });
  const cache = new Map();
  return (file) => {
    if (!cache.has(file)) {
      const shown =
        main.status === 0
          ? spawnSync("git", ["-C", root, "show", `origin/main:${file}`], { encoding: "utf8" })
          : null;
      const onDisk = path.join(root, file);
      cache.set(
        file,
        shown?.status === 0
          ? shown.stdout
          : !shown && existsSync(onDisk) && statSync(onDisk).isFile()
            ? readFileSync(onDisk, "utf8")
            : null,
      );
    }
    return cache.get(file);
  };
};

// Readers as judgeAnswers takes them: both see this repository the same, and the run's folder of
// verdicts as the folder of answers; the main branch side holds none of its files, so each is judged
// as a file a branch adds (its mark, and its signature where the keys ask for one).
const channelReaders = (root, run, readRepository) => {
  const folder = path.join(root, folderOf(run));
  const listed = existsSync(folder) ? readdirSync(folder).sort() : [];
  const inFolder = (file) => file.startsWith(`${ANSWERS_FOLDER}/`);
  const read = (file) => {
    if (!inFolder(file)) return readRepository(file);
    const at = path.join(folder, file.slice(ANSWERS_FOLDER.length + 1));
    return existsSync(at) ? readFileSync(at, "utf8") : null;
  };
  return {
    listed,
    base: { read: (file) => (inFolder(file) ? null : read(file)), names: () => [] },
    now: { read, names: (name) => (name === ANSWERS_FOLDER ? listed : []) },
  };
};

// The answers of the run's files that are taken, each with its day and file.
const answersOf = (root, run, listed) =>
  listed
    .filter((name) => NAME.test(name))
    .flatMap((name) => {
      const text = readFileSync(path.join(root, folderOf(run), name), "utf8");
      const file = readAnswersFile(name, text);
      if (file.problems.length > 0) return [];
      return file.data.entries.map((entry) => ({ ...entry, on: file.data.on, name }));
    });

const holds = (answer, verdict) =>
  answer.where === `${PLACE}${verdict.screen}` &&
  answer.of === hashOf(verdict.question ?? null) &&
  answer.on === verdict.on &&
  (answer.said ?? null) === (verdict.words ?? null);

// What is wrong with the verdicts of one run, as read through the channel; none for a run whose
// verdicts all came before it and that has no file of verdicts.
export function verdictChannelProblems(root, run, { read = repositoryReader(root) } = {}) {
  const given = (run?.verdicts ?? []).filter((verdict) => throughChannel(run, verdict));
  const { listed, base, now } = channelReaders(root, run, read);
  if (given.length === 0 && listed.length === 0) return [];
  const folder = folderOf(run);
  const found = judgeAnswers({ base, now }).problems.map(
    (line) => `${run.id}: ${line.replaceAll(`${ANSWERS_FOLDER}/`, `${folder}/`)}`,
  );
  const answers = answersOf(root, run, listed);
  for (const verdict of given) {
    if (answers.some((answer) => holds(answer, verdict))) continue;
    found.push(
      `${run.id}: the verdict on ${verdict.screen} ${verdict.label} (${verdict.on}, «${verdict.words}») is held by no answer of the owner in ${folder}/: ${WAY_IN}`,
    );
  }
  for (const answer of answers) {
    if (given.some((verdict) => holds(answer, verdict))) continue;
    const screen = answer.where.startsWith(PLACE) ? answer.where.slice(PLACE.length) : answer.where;
    found.push(
      `${run.id}: the owner's answer on ${screen} in ${folder}/${answer.name} (${answer.on}, «${answer.said}») is in no verdict of the run: a verdict is never left out or changed`,
    );
  }
  return found;
}

// ---- writing the owner's words of one sheet ---------------------------------------------------------

const refused = (why) => new Error(`${why}. Nothing was written`);

// The owner's answers of a sheet, one line per screen: «SCREEN WORDS». Empty lines and lines that
// start with # are skipped; one answer that cannot be taken refuses the whole file.
const parseSheet = (text, screens) => {
  const answers = [];
  for (const line of text.split(/\r?\n/).map((each) => each.trim())) {
    if (line === "" || line.startsWith("#")) continue;
    const [screen, ...rest] = line.split(/\s+/);
    const words = line.slice(screen.length).trim();
    if (rest.length === 0 || words === "")
      throw refused(`${screen} has no words of the owner: each line is the screen, then his words`);
    if (!screens.includes(screen))
      throw refused(`${screen} is no screen the run judges (${screens.join(", ")})`);
    if (answers.some((answer) => answer.screen === screen))
      throw refused(`${screen} is answered twice on one sheet`);
    answers.push({ screen, words });
  }
  if (answers.length === 0) throw refused("the file holds no answer of the owner");
  return answers;
};

// The file of answers of one sheet: { file, data }, numbered after the files of its day.
const sheetFile = (root, run, { answers, by, on }) => {
  const folder = path.join(root, folderOf(run));
  const taken = (existsSync(folder) ? readdirSync(folder) : [])
    .map((name) => NAME.exec(name))
    .filter((named) => named && named[1] === on)
    .map((named) => Number(named[2]));
  const n = taken.length === 0 ? 1 : Math.max(...taken) + 1;
  const entries = answers.map(({ screen, words }) => ({
    where: `${PLACE}${screen}`,
    of: hashOf(verdictQuestion(screen)),
    answer: "other",
    said: words,
  }));
  const data = { n, by, on, entries };
  return { file: `${folderOf(run)}/${on}-${n}.json`, data: { ...data, mark: answersMark(data) } };
};

// Writes the owner's words of one grading sheet as one file of answers, or refuses and writes
// nothing: without the owner's words, as decide --answers refuses.
export function writeVerdictAnswers({ root = ROOT, runFile, answers, by, on, dryRun = false }) {
  if (!runFile || !existsSync(runFile)) throw refused("--run names the run file the sheet judges");
  if (!answers || !existsSync(answers) || !statSync(answers).isFile())
    throw refused(
      "--answers names the file the owner's words were written to, one line per screen",
    );
  const who = String(by ?? "").trim();
  if (who === "") throw refused("--by says who answered");
  if (!DAY.test(String(on ?? ""))) throw refused(`--on takes a day written YYYY-MM-DD, not ${on}`);
  const run = JSON.parse(readFileSync(runFile, "utf8"));
  if (run.finished === true) throw refused(`${run.id} is finished: a later run adds a file`);
  const screens = judgedOf(run).map((screen) => screen.id);
  const sheet = parseSheet(readFileSync(answers, "utf8"), screens);
  const written = sheetFile(root, run, { answers: sheet, by: who, on });
  if (!dryRun) {
    const at = path.join(root, written.file);
    mkdirSync(path.dirname(at), { recursive: true });
    writeFileSync(at, renderJson(written.data, lineWidth(root)), { flag: "wx" });
  }
  return written;
}

const option = (args, name) => {
  const at = args.indexOf(name);
  return at >= 0 ? args[at + 1] : undefined;
};
const today = () => new Date().toISOString().slice(0, 10);

const main = (args) => {
  try {
    if (!args.includes("--answers") && !args.includes("--run")) {
      throw new Error(
        "usage: node tools/scoreboard_verdicts.mjs --run RUN_FILE --answers FILE --by NAME [--on YYYY-MM-DD] [--dry-run]",
      );
    }
    const written = writeVerdictAnswers({
      runFile: option(args, "--run"),
      answers: option(args, "--answers"),
      by: option(args, "--by"),
      on: option(args, "--on") ?? today(),
      dryRun: args.includes("--dry-run"),
    });
    const said = written.data.entries.map((entry) => `  ${entry.where} «${entry.said}»`);
    console.log(
      `${args.includes("--dry-run") ? "would write" : "wrote"} ${written.file}, by ${written.data.by} on ${written.data.on}:\n${said.join("\n")}`,
    );
    return 0;
  } catch (error) {
    console.error(`scoreboard_verdicts: ${error.message}`);
    return 2;
  }
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
