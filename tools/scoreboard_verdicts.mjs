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
// run's files; and each answer there is one verdict under each label of its screen, the verdicts of
// a label following his answers on it in order (by day, then by file). The files are
// judged by the plugin's own judgeAnswers (answers.mjs), the one place that reads the owner's
// answers: a file written by hand or changed after is red, a file the main branch holds is never
// changed or taken away, and where this repository's main branch holds the owner's keys (the signed
// layer), the same function asks for their signature: there the tool signs each file it writes
// with the plugin's own signer (channelWrites), by the key of the person who answered, and writes
// nothing where no key of his signs. Verdicts given before stay as they were read.
// What the channel does not hold: which label the words take (accepted) is read from the words by the
// person who passes them on, and an agent that runs this tool in the owner's name is not stopped (the
// default layer of spec 0031).
import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  ANSWERS_FOLDER,
  answersMark,
  channelWrites,
  hashOf,
  judgeAnswers,
  readAnswersFile,
} from "../plugins/design-assembly/templates/tools/design-assembly/answers.mjs";
import {
  OWNER_KEYS,
  SIG,
} from "../plugins/design-assembly/templates/tools/design-assembly/signatures.mjs";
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
// A file of the folder that holds a number of its day: a file of answers or its signature, one left
// there alone too (the review of 286d784).
const NUMBERED = /^(\d{4}-\d{2}-\d{2})-(\d+)\.json(\.sig)?$/;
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
      return file.data.entries.map((entry) => ({
        ...entry,
        on: file.data.on,
        n: Number(NAME.exec(name)[2]),
        name,
      }));
    });

// The plugin's lines name its own commands; a file of verdicts comes in only through this tool.
const THIS_TOOL = "node tools/scoreboard_verdicts.mjs --answers";
export const OWN_WAY = [
  [
    "the owner's answers come in only through decide --answers or structure-record --said, which sign them with the key of the person who answered",
    `verdicts come in only through ${THIS_TOOL}, which signs them with the key of the person who answered`,
  ],
  [
    "the owner's words come in only through decide --answers or structure-record --said",
    `verdicts come in only through ${THIS_TOOL}`,
  ],
  [
    "the owner answers again with decide, which writes a new file",
    `the owner answers again, and ${THIS_TOOL} writes a new file`,
  ],
];
const inOwnWords = (line) => OWN_WAY.reduce((said, [from, to]) => said.replaceAll(from, to), line);

const holds = (run, answer, verdict) =>
  answer.where === `${PLACE}${verdict.screen}` &&
  answer.of === aboutOf(run, verdict.question) &&
  answer.on === verdict.on &&
  (answer.said ?? null) === (verdict.words ?? null);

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

const labelKey = (verdict) => `${verdict.screen}\u0000${verdict.label}`;

// Each verdict of the run, in the run file's order, with whether the main branch holds it: the
// verdicts of one label of one screen, as the main branch lists them, are the first of that label
// here, in the same order (M2 counts them in that order). A verdict changed, moved before another of
// its label, or added is one the main branch does not hold.
const readVerdicts = (run, file, main) => {
  const before = new Map();
  for (const verdict of verdictsOnMain(file, main)) {
    before.set(labelKey(verdict), [...(before.get(labelKey(verdict)) ?? []), hashOf(verdict)]);
  }
  const at = new Map();
  const broken = new Set();
  return (run?.verdicts ?? []).map((verdict) => {
    const key = labelKey(verdict);
    const index = at.get(key) ?? 0;
    at.set(key, index + 1);
    if ((before.get(key) ?? [])[index] !== hashOf(verdict)) broken.add(key);
    return { verdict, onMain: main.known && !broken.has(key) };
  });
};

// The verdicts read through the channel: those given since its day, and every verdict the main branch
// does not hold, whatever its day (finding 3 of the review of PR 312). Where git does not know the
// main branch, the day alone says.
const throughChannel = (run, read, main) =>
  read.filter(({ verdict, onMain }) => datedSince(run, verdict) || (main.known && !onMain));

// The owner's answers on each screen, in the order he gave them: by day, then by the number of the
// file of that day.
const answersByScreen = (answers) => {
  const by = new Map();
  for (const answer of answers) {
    const screen = answer.where.startsWith(PLACE) ? answer.where.slice(PLACE.length) : answer.where;
    by.set(screen, [...(by.get(screen) ?? []), answer]);
  }
  for (const list of by.values()) {
    list.sort((a, b) => (a.on === b.on ? a.n - b.n : a.on < b.on ? -1 : 1));
  }
  return by;
};

// The verdicts of each label of each screen pair with the owner's answers on that screen, in order:
// the first verdict with his first answer, and so on, one verdict per label for each answer. So two
// rounds in the very same words are two pairs, and a later round listed first is not his order (the
// approval of PR 312). A verdict of before the channel (the main branch holds it, it is dated before
// CHANNEL_DAY, and no answer of its screen says its words on its day) pairs with none.
// The line for verdict i + 1 of a label that is not the owner's answer i + 1 on its screen.
const pairLine = ({ run, screen, label, theirs, folder }, i, answer, verdict) => {
  const said = answer && `${folder}/${answer.name} (${answer.on}, «${answer.said}»)`;
  const stated = verdict && `(${verdict.on}, «${verdict.words}»)`;
  if (answer && verdict) {
    return `${run.id}: verdict ${i + 1} on ${screen} ${label} ${stated} is not the owner's answer ${i + 1} on ${screen}, in ${said}: the verdicts of a label follow his answers in order, one verdict per label for each answer`;
  }
  if (answer) {
    return `${run.id}: the owner's answer on ${screen} in ${said} has no verdict under ${screen} ${label}: each label of a judged screen takes its verdict, and a verdict is never left out or changed`;
  }
  if (theirs.some((one) => holds(run, one, verdict))) {
    return `${run.id}: the verdicts on ${screen} ${label} count an answer of the owner twice ${stated}: one answer is one verdict per label`;
  }
  return `${run.id}: the verdict on ${screen} ${label} ${stated} is held by no answer of the owner in ${folder}/: ${WAY_IN}`;
};

const pairProblems = (run, read, given, answers, folder) => {
  const byScreen = answersByScreen(answers);
  const saysIt = (verdict) =>
    (byScreen.get(verdict.screen) ?? []).some((answer) => holds(run, answer, verdict));
  const paired = read
    .filter((item) => given.includes(item) || saysIt(item.verdict))
    .map(({ verdict }) => verdict);
  const screens = [...new Set([...byScreen.keys(), ...paired.map((verdict) => verdict.screen)])];
  return screens.flatMap((screen) =>
    LABELS.flatMap((label) => {
      const theirs = byScreen.get(screen) ?? [];
      const verdicts = paired.filter(
        (verdict) => verdict.screen === screen && verdict.label === label,
      );
      const where = { run, screen, label, theirs, folder };
      return Array.from({ length: Math.max(theirs.length, verdicts.length) }, (_, i) => i)
        .filter((i) => !(theirs[i] && verdicts[i] && holds(run, theirs[i], verdicts[i])))
        .map((i) => pairLine(where, i, theirs[i], verdicts[i]));
    }),
  );
};

// What is wrong with the verdicts of one run, as read through the channel; none for a run whose
// verdicts all came before it and that has no file of verdicts, here or on the main branch. `file`
// is the run file's path in the repository. On GitHub Actions the main branch must be known: the
// day alone is never the rule there.
export function verdictChannelProblems(
  root,
  run,
  { file = `docs/scoreboard/runs/${run?.id}.json`, env = process.env } = {},
) {
  const main = mainBranch(root);
  const found = [];
  if (env.GITHUB_ACTIONS === "true" && !main.known && (run?.verdicts ?? []).length > 0) {
    found.push(
      `${run.id}: git does not know origin/main here, on GitHub Actions: the verdicts are read against the main branch, never by their day alone; check out with the history of main (fetch-depth: 0)`,
    );
  }
  const read = readVerdicts(run, file, main);
  const given = throughChannel(run, read, main);
  const { listed, held, base, now } = channelReaders(root, run, main);
  if (given.length === 0 && listed.length === 0 && held.length === 0) return found;
  const folder = folderOf(run);
  found.push(
    ...judgeAnswers({ base, now }).problems.map(
      (line) => `${run.id}: ${inOwnWords(line).replaceAll(`${ANSWERS_FOLDER}/`, `${folder}/`)}`,
    ),
  );
  found.push(...pairProblems(run, read, given, answersOf(root, run, listed), folder));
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

// The file of answers of one sheet: { file, data }, numbered after the files of its day and their
// signatures, so a new file never stands beside a signature that is not its own.
const sheetFile = (root, run, { answers, by, on }) => {
  const folder = path.join(root, folderOf(run));
  const taken = (existsSync(folder) ? readdirSync(folder) : [])
    .map((name) => NUMBERED.exec(name))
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

// The owner's keys as channelWrites reads them: on the main branch, as the check reads them (where
// git knows origin/main, else on the disk), and on the disk. A branch whose keys on the disk are not
// those of the main branch carries no answer, as the plugin says.
const ownerKeys = (root) => {
  const onDisk = path.join(root, OWNER_KEYS);
  const disk = existsSync(onDisk) ? readFileSync(onDisk, "utf8") : null;
  const branch = mainBranch(root);
  return { main: branch.known ? branch.show(OWNER_KEYS) : disk, disk };
};

// Writes each file new, or none: one that cannot be written takes away those written before it.
const writeAll = (root, files) => {
  const written = [];
  try {
    for (const [file, text] of Object.entries(files)) {
      const at = path.join(root, file);
      mkdirSync(path.dirname(at), { recursive: true });
      writeFileSync(at, text, { flag: "wx" });
      written.push(at);
    }
  } catch (error) {
    written.forEach((at) => rmSync(at, { force: true }));
    throw refused(error.message);
  }
};

// Writes the owner's words of one grading sheet as one file of answers, or refuses and writes
// nothing: without the owner's words, as decide --answers refuses. Where the main branch holds the
// owner's keys, the file names the repository's code and comes with its signature, made by the
// plugin's signer with a key of the person who answered; where no key of his signs, nothing is
// written.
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
  const sheetOfFile = sheetFile(root, run, { answers: sheet, by: who, on });
  const there = [sheetOfFile.file, `${sheetOfFile.file}${SIG}`].filter((file) =>
    existsSync(path.join(root, file)),
  );
  if (there.length > 0) throw refused(`${there.join(" and ")} is there already`);
  let made;
  try {
    made = channelWrites(root, [sheetOfFile], { keysOf: () => ownerKeys(root), dryRun });
  } catch (error) {
    throw refused(error.message);
  }
  if (!dryRun) writeAll(root, made.files);
  return { ...made.channels[0], signed: Object.keys(made.files).length > 1 };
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
        "usage: node tools/scoreboard_verdicts.mjs --run RUN_FILE --answers FILE --by NAME [--on YYYY-MM-DD] [--root DIR] [--dry-run]",
      );
    }
    const written = writeVerdictAnswers({
      root: option(args, "--root") ? path.resolve(option(args, "--root")) : ROOT,
      runFile: option(args, "--run"),
      answers: option(args, "--answers"),
      by: option(args, "--by"),
      on: option(args, "--on") ?? today(),
      dryRun: args.includes("--dry-run"),
    });
    const said = written.data.entries.map((entry) => `  ${entry.where} «${entry.said}»`);
    console.log(
      `${args.includes("--dry-run") ? "would write" : "wrote"} ${written.file}${written.signed ? " and its signature" : ""}, by ${written.data.by} on ${written.data.on}:\n${said.join("\n")}`,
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
