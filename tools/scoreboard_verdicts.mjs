// The owner's verdicts of a run go through the answers channel (spec 0031, criterion 10, choice M9;
// decision 0188). This repository's own tool, not the plugin's contract.
//
//   node tools/scoreboard_verdicts.mjs --run docs/scoreboard/runs/<id>.json --answers FILE --by NAME
//                                       [--on YYYY-MM-DD] [--dry-run]
//     the owner's words on one grading sheet, one line per screen («SCREEN WORDS», as he said them),
//     written as one file of answers for the whole sheet:
//     docs/scoreboard/verdicts/<run id>/<day>-<n>.json, marked as the plugin marks the owner's answers
//
// A verdict given on CHANNEL_DAY or after, or of a run whose day is, and any verdict the run's file on
// the main branch does not hold, is read only through such a file: its screen, day and words must be
// the owner's answer on that screen's question, of this run under its sealed labels, in one of the
// run's files; and each answer there is one verdict under each label of its screen. The files are
// judged by the plugin's own judgeAnswers (answers.mjs), the one place that reads the owner's
// answers: a file written by hand or changed after is red, a file the main branch holds is never
// changed or taken away, and where this repository's main branch holds the owner's keys (the signed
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

// The labels of a judged screen: each answer of the owner on it is one verdict under each (finding 4
// of the review of PR 312).
const LABELS = ["A", "B"];

// What an answer is about: the question, of this run, under the labels sealed for it. An answer of
// another run, or of the same run with its labels sealed again, is about something else.
export const aboutOf = (run, question) =>
  hashOf({
    run: run?.id ?? null,
    labels_hash: run?.labels_hash ?? null,
    question: question ?? null,
  });

// A verdict read on its date: given on the channel's day or after, or of a run whose day is.
const datedSince = (run, verdict) =>
  String(run?.day ?? "") >= CHANNEL_DAY || String(verdict?.on ?? "") >= CHANNEL_DAY;

const folderOf = (run) => `${VERDICTS_FOLDER}/${run.id}`;

// This repository's main branch, as the gate reads it, where git knows origin/main: a file's text
// there, or null; and the names of a folder's files there.
const mainBranch = (root) => {
  const call = (...args) => spawnSync("git", ["-C", root, ...args], { encoding: "utf8" });
  const known = call("rev-parse", "--verify", "--quiet", "origin/main").status === 0;
  const cache = new Map();
  const show = (file) => {
    if (!known) return null;
    if (!cache.has(file)) {
      const shown = call("show", `origin/main:${file}`);
      cache.set(file, shown.status === 0 ? shown.stdout : null);
    }
    return cache.get(file);
  };
  const list = (folder) => {
    if (!known) return [];
    const listed = call("ls-tree", "-z", "--name-only", "origin/main", `${folder}/`);
    if (listed.status !== 0) return [];
    return listed.stdout
      .split("\0")
      .filter(Boolean)
      .map((file) => path.posix.basename(file))
      .sort();
  };
  return { known, show, list };
};

// The rest of this repository, the same on both sides: the main branch where git knows it, else the
// disk. The owner's keys, when there are any, come from it.
const repositoryReader = (root, main) => (file) => {
  if (main.known) return main.show(file);
  const onDisk = path.join(root, file);
  return existsSync(onDisk) && statSync(onDisk).isFile() ? readFileSync(onDisk, "utf8") : null;
};

// Readers as judgeAnswers takes them, the run's folder of verdicts standing for the folder of answers:
// on the main branch side, the folder as origin/main holds it; on this side, as it is on the disk. So
// a file the main branch holds is never changed or taken away, and a file a branch adds is judged
// with its mark (and its signature, where the owner's keys ask for one), as the plugin judges the
// owner's answers (finding 5 of the review of PR 312).
const channelReaders = (root, run, main) => {
  const folder = folderOf(run);
  const onDisk = path.join(root, folder);
  const listed = existsSync(onDisk) ? readdirSync(onDisk).sort() : [];
  const held = main.list(folder);
  const repository = repositoryReader(root, main);
  const inFolder = (file) => file.startsWith(`${ANSWERS_FOLDER}/`);
  const named = (file) => file.slice(ANSWERS_FOLDER.length + 1);
  const read = (file) => {
    if (!inFolder(file)) return repository(file);
    const at = path.join(onDisk, named(file));
    return existsSync(at) ? readFileSync(at, "utf8") : null;
  };
  const readMain = (file) =>
    inFolder(file) ? main.show(`${folder}/${named(file)}`) : repository(file);
  return {
    listed,
    held,
    base: { read: readMain, names: (name) => (name === ANSWERS_FOLDER ? held : []) },
    now: { read, names: (name) => (name === ANSWERS_FOLDER ? listed : []) },
  };
};

// The answers of the run's files on the disk that are taken, each with its day and file.
const answersOf = (root, run, listed) =>
  listed
    .filter((name) => NAME.test(name))
    .flatMap((name) => {
      const text = readFileSync(path.join(root, folderOf(run), name), "utf8");
      const file = readAnswersFile(name, text);
      if (file.problems.length > 0) return [];
      return file.data.entries.map((entry) => ({ ...entry, on: file.data.on, name }));
    });

const holds = (run, answer, verdict) =>
  answer.where === `${PLACE}${verdict.screen}` &&
  answer.of === aboutOf(run, verdict.question) &&
  answer.on === verdict.on &&
  (answer.said ?? null) === (verdict.words ?? null);

// The verdicts read through the channel: those given since its day, and every verdict the run's file
// on the main branch does not hold, whatever its day (finding 3 of the review of PR 312). Where git
// does not know the main branch, the day alone says.
// The verdicts of the run's file on the main branch: none where it has no such file, or one that
// cannot be read.
const verdictsOnMain = (file, main) => {
  const before = main.known ? main.show(file) : null;
  if (before === null) return [];
  try {
    return JSON.parse(before).verdicts ?? [];
  } catch {
    return [];
  }
};
const throughChannel = (run, file, main) => {
  const left = verdictsOnMain(file, main).map(hashOf);
  return (run?.verdicts ?? []).filter((verdict) => {
    const at = left.indexOf(hashOf(verdict));
    if (at >= 0) left.splice(at, 1);
    return datedSince(run, verdict) || (main.known && at < 0);
  });
};

// Each answer is one verdict under each label of its screen: none left out, none counted twice.
const labelProblems = (run, answers, verdicts, folder) =>
  answers.flatMap((answer) => {
    const screen = answer.where.startsWith(PLACE) ? answer.where.slice(PLACE.length) : answer.where;
    const at = `${folder}/${answer.name} (${answer.on}, «${answer.said}»)`;
    return LABELS.flatMap((label) => {
      const under = verdicts.filter(
        (verdict) => verdict.label === label && holds(run, answer, verdict),
      ).length;
      if (under === 1) return [];
      return [
        under === 0
          ? `${run.id}: the owner's answer on ${screen} in ${at} has no verdict under ${screen} ${label}: each label of a judged screen takes its verdict, and a verdict is never left out or changed`
          : `${run.id}: the verdicts on ${screen} ${label} count the owner's answer in ${at} ${under === 2 ? "twice" : `${under} times`}: one answer is one verdict per label`,
      ];
    });
  });

// What is wrong with the verdicts of one run, as read through the channel; none for a run whose
// verdicts all came before it and that has no file of verdicts, here or on the main branch. `file`
// is the run file's path in the repository.
export function verdictChannelProblems(
  root,
  run,
  { file = `docs/scoreboard/runs/${run?.id}.json` } = {},
) {
  const main = mainBranch(root);
  const given = throughChannel(run, file, main);
  const { listed, held, base, now } = channelReaders(root, run, main);
  if (given.length === 0 && listed.length === 0 && held.length === 0) return [];
  const folder = folderOf(run);
  const found = judgeAnswers({ base, now }).problems.map(
    (line) => `${run.id}: ${line.replaceAll(`${ANSWERS_FOLDER}/`, `${folder}/`)}`,
  );
  const answers = answersOf(root, run, listed);
  for (const verdict of given) {
    if (answers.some((answer) => holds(run, answer, verdict))) continue;
    found.push(
      `${run.id}: the verdict on ${verdict.screen} ${verdict.label} (${verdict.on}, «${verdict.words}») is held by no answer of the owner in ${folder}/: ${WAY_IN}`,
    );
  }
  found.push(...labelProblems(run, answers, run?.verdicts ?? [], folder));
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
    of: aboutOf(run, verdictQuestion(screen)),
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
  if (typeof run.labels_hash !== "string" || run.labels_hash === "")
    throw refused(`${run.id} has no sealed labels: seal the labels before the first verdict`);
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
