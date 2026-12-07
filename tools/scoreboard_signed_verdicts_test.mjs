// The owner's verdicts of a new run go through the answers channel (spec 0031, criterion 10, test
// 12): one file of answers for the whole grading sheet, marked as the plugin marks the owner's
// answers, and judged by the plugin's own reading of them (answers.mjs), so the signed layer reaches
// it with no change here. The runs already recorded stay as they are.
// Every test works in temporary folders. Run with `node --test tools/scoreboard_signed_verdicts_test.mjs`.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import {
  answersMark,
  hashOf,
} from "../plugins/design-assembly/templates/tools/design-assembly/answers.mjs";
import { readRuns, verdictQuestion } from "./scoreboard_run.mjs";
import {
  CHANNEL_DAY,
  OWN_WAY,
  VERDICTS_FOLDER,
  verdictChannelProblems as channelProblems,
  writeVerdictAnswers,
} from "./scoreboard_verdicts.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));
const temp = (name) => {
  const dir = mkdtempSync(path.join(tmpdir(), `scoreboard-verdicts-${name}-`));
  made.push(dir);
  return dir;
};
// The check of one run, read outside GitHub Actions: these tests make repositories of their own, most
// with no main branch, and the test that asks for GitHub Actions says so.
// Every line it says is kept, for the test of the tool's own words at the end of this file.
const SAID = [];
const verdictChannelProblems = (root, run, options = {}) => {
  const found = channelProblems(root, run, { env: {}, ...options });
  SAID.push(...found);
  return found;
};
const NEW_DAY = "2026-12-08";
const RECORDED = [
  "2026-12-02-first",
  "2026-12-02-second",
  "2026-12-03-baseline",
  "2026-12-04-rerun",
  "2026-12-04-rerun-267",
  "2026-12-05-rerun-268",
];
const OLD_DAY = "2026-12-05";

// One verdict as the run file keeps it: the owner's words on a screen, under one label.
const verdict = (screen, label, accepted, words, on = NEW_DAY) => ({
  screen,
  label,
  accepted,
  words,
  on,
  question: verdictQuestion(screen),
});
// A run with two judged screens, written to the run folder of a temporary repository.
const newRun = (root, verdicts, more = {}) => {
  const run = {
    id: `${NEW_DAY}-next`,
    day: NEW_DAY,
    screens: [{ id: "a-customers" }, { id: "a-orders" }],
    labels_hash: "5".repeat(64),
    verdicts,
    ...more,
  };
  const file = path.join(root, "docs/scoreboard/runs", `${run.id}.json`);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(run, null, 2)}\n`);
  return { run, file };
};
// The owner's words, one line per screen, as the person who passes them on writes them down.
const wordsFile = (root, text) => {
  const file = path.join(root, "words.txt");
  writeFileSync(file, text);
  return file;
};
const folderOf = (root, run) => path.join(root, VERDICTS_FOLDER, run.id);
const filesOf = (root, run) =>
  existsSync(folderOf(root, run)) ? readdirSync(folderOf(root, run)).sort() : [];
const SHEET = "a-customers Chọn B\na-orders Chọn B, tôi không thích filter của A\n";
const VERDICTS = [
  verdict("a-customers", "A", false, "Chọn B"),
  verdict("a-customers", "B", true, "Chọn B"),
  verdict("a-orders", "A", false, "Chọn B, tôi không thích filter của A"),
  verdict("a-orders", "B", true, "Chọn B, tôi không thích filter của A"),
];
const write = (root, runFile, text = SHEET, more = {}) =>
  writeVerdictAnswers({
    root,
    runFile,
    answers: wordsFile(root, text),
    by: "owner",
    on: NEW_DAY,
    ...more,
  });

test("a verdict of a new run is read through the answers channel", () => {
  const root = temp("channel");
  const { run, file } = newRun(root, VERDICTS);
  // No file of answers: every verdict of the new run is red, by screen and label.
  const none = verdictChannelProblems(root, run).join("\n");
  assert.match(none, /a-customers A/);
  assert.match(none, /a-orders B/);
  assert.match(none, /tools\/scoreboard_verdicts\.mjs/);
  // One file for the whole grading sheet, written by the tool from the owner's words: green.
  const written = write(root, file);
  assert.equal(written.file, `${VERDICTS_FOLDER}/${run.id}/${NEW_DAY}-1.json`);
  assert.deepEqual(filesOf(root, run), [`${NEW_DAY}-1.json`]);
  const data = JSON.parse(readFileSync(path.join(root, written.file), "utf8"));
  assert.equal(data.by, "owner");
  assert.equal(data.on, NEW_DAY);
  assert.equal(data.entries.length, 2);
  assert.equal(data.mark, answersMark(data), "the plugin's own mark");
  assert.deepEqual(verdictChannelProblems(root, run), []);
  // A verdict whose words, day or screen the file does not hold is red.
  const reworded = { ...run, verdicts: [...VERDICTS.slice(0, 3), { ...VERDICTS[3], words: "B" }] };
  assert.match(verdictChannelProblems(root, reworded).join("\n"), /a-orders B/);
  const redated = {
    ...run,
    verdicts: [{ ...VERDICTS[0], on: "2026-12-09" }, ...VERDICTS.slice(1)],
  };
  assert.match(verdictChannelProblems(root, redated).join("\n"), /a-customers A/);
  // An answer the owner gave that no verdict carries is red: a verdict is never left out.
  const dropped = { ...run, verdicts: VERDICTS.slice(0, 2) };
  assert.match(verdictChannelProblems(root, dropped).join("\n"), /a-orders.*no verdict/);
});

test("a file of verdicts changed by hand, or written by hand, is red by the plugin's own reading", () => {
  const root = temp("hand");
  const { run, file } = newRun(root, VERDICTS);
  const written = write(root, file);
  const at = path.join(root, written.file);
  const data = JSON.parse(readFileSync(at, "utf8"));
  // The words changed after, the mark left: the mark is not that of the words.
  data.entries[0].said = "Chọn A";
  writeFileSync(at, `${JSON.stringify(data, null, 2)}\n`);
  assert.match(verdictChannelProblems(root, run).join("\n"), /mark/);
  // A file written by hand, with no mark of its words.
  rmSync(at);
  const hand = { ...data, entries: [data.entries[1]], mark: "0".repeat(16) };
  writeFileSync(at, `${JSON.stringify(hand, null, 2)}\n`);
  assert.match(verdictChannelProblems(root, run).join("\n"), /mark/);
  // Two files of one day and number cannot be told apart: the plugin's own judging says so.
  rmSync(at);
  write(root, file);
  const twin = path.join(folderOf(root, run), `${NEW_DAY}-01.json`);
  writeFileSync(twin, readFileSync(at, "utf8"));
  assert.match(verdictChannelProblems(root, run).join("\n"), /cannot be told/);
});

test("a second grading sheet of the same day is a new file, and each verdict is held by its own sheet", () => {
  const root = temp("second");
  const first = VERDICTS.slice(0, 2);
  const { file } = newRun(root, first);
  write(root, file, "a-customers Chọn B\n");
  const again = verdict("a-orders", "A", true, "Cả hai");
  const { run } = newRun(root, [...first, again, { ...again, label: "B" }]);
  const second = write(root, file, "a-orders Cả hai\n");
  assert.equal(second.file, `${VERDICTS_FOLDER}/${run.id}/${NEW_DAY}-2.json`);
  assert.deepEqual(verdictChannelProblems(root, run), []);
});

test("the verdicts are written only with the owner's words, as decide answers only with them", () => {
  const root = temp("refuse");
  const { run, file } = newRun(root, VERDICTS);
  const refused = [
    [() => writeVerdictAnswers({ root, runFile: file, by: "owner", on: NEW_DAY }), /--answers/],
    [() => write(root, file, ""), /no answer/],
    [() => write(root, file, "# only a note\n\n"), /no answer/],
    [() => write(root, file, "a-customers\n"), /words/],
    [() => write(root, file, "a-unknown Chọn B\n"), /a-unknown/],
    [() => write(root, file, "a-customers Chọn B\na-customers Chọn A\n"), /twice/],
    [() => write(root, file, SHEET, { by: "" }), /--by/],
    [() => write(root, file, SHEET, { on: "mai" }), /--on/],
  ];
  for (const [call, why] of refused) assert.throws(call, why);
  const { file: done } = newRun(root, VERDICTS, { finished: true });
  assert.throws(() => write(root, done), /finished/);
  assert.deepEqual(filesOf(root, run), [], "nothing is written when one answer cannot be taken");
});

test("the runs already recorded stay as they are, and a verdict given since the channel is read through it", () => {
  // The six runs on record were judged before the channel: green with no file of verdicts. A run
  // recorded later reads its verdicts through the channel, and is green too.
  const runs = readRuns();
  for (const id of RECORDED) {
    const { run } = runs.find((one) => one.run.id === id);
    assert.ok(
      (run.verdicts ?? []).every((given) => given.on < CHANNEL_DAY) && run.day < CHANNEL_DAY,
      id,
    );
  }
  for (const { file, run } of runs) {
    assert.deepEqual(verdictChannelProblems(ROOT, run, { file }), [], run.id);
  }
  // An old run, by its day and its verdicts' days, reads its verdicts as before.
  const root = temp("old");
  const old = {
    id: `${OLD_DAY}-old`,
    day: OLD_DAY,
    screens: [{ id: "a-customers" }],
    verdicts: [verdict("a-customers", "A", true, "Chọn A", OLD_DAY)],
  };
  assert.deepEqual(verdictChannelProblems(root, old), []);
  // A verdict an old run gets on the day of the channel or after is read through it.
  const later = {
    ...old,
    verdicts: [...old.verdicts, verdict("a-customers", "B", true, "B", CHANNEL_DAY)],
  };
  assert.match(verdictChannelProblems(root, later).join("\n"), /a-customers B/);
});

// ---- after the review of PR 312 ---------------------------------------------------------------------

const gitIn = (dir, ...args) => {
  const out = spawnSync("git", ["-C", dir, ...args], { encoding: "utf8" });
  assert.equal(out.status, 0, out.stderr);
  return out.stdout.trim();
};
// A repository whose main branch is what origin/main names, as in a pull request's run.
const repository = (name) => {
  const dir = temp(name);
  gitIn(dir, "init", "-q", "-b", "main");
  return dir;
};
const onMain = (dir, message) => {
  gitIn(dir, "add", "-A");
  gitIn(dir, "-c", "user.name=T", "-c", "user.email=t@example.invalid", "commit", "-qm", message);
  gitIn(dir, "update-ref", "refs/remotes/origin/main", "HEAD");
};
const saved = (root, run) => {
  const file = path.join(root, "docs/scoreboard/runs", `${run.id}.json`);
  writeFileSync(file, `${JSON.stringify(run, null, 2)}\n`);
  return run;
};

test("make scoreboard-check reads the verdicts of every run through the channel (review of PR 312, finding 1)", () => {
  // A copy of the scoreboard with one new run: the run of 2026-12-05 judged again on 2026-12-08.
  const root = temp("check");
  cpSync(path.join(ROOT, "docs/scoreboard"), path.join(root, "docs/scoreboard"), {
    recursive: true,
  });
  const runs = path.join(root, "docs/scoreboard/runs");
  const run = JSON.parse(readFileSync(path.join(runs, "2026-12-05-rerun-268.json"), "utf8"));
  run.id = `${NEW_DAY}-again`;
  run.day = NEW_DAY;
  run.verdicts = run.verdicts.map((given) => ({ ...given, on: NEW_DAY }));
  const file = path.join(runs, `${run.id}.json`);
  writeFileSync(file, `${JSON.stringify(run, null, 2)}\n`);
  const check = () =>
    spawnSync(
      process.execPath,
      [path.join(ROOT, "tools/scoreboard_run.mjs"), "--check", "--root", root],
      {
        encoding: "utf8",
      },
    );
  const channel = (out) =>
    out.stderr.split("\n").filter((line) => line.includes(`${run.id}: the verdict on`));
  const red = check();
  assert.equal(red.status, 1);
  assert.equal(channel(red).length, run.verdicts.length, red.stderr);
  // The owner's words of the sheet, through the tool: no line of the channel is left.
  const said = new Map(run.verdicts.map((given) => [given.screen, given.words]));
  writeVerdictAnswers({
    root,
    runFile: file,
    answers: wordsFile(root, [...said].map(([screen, words]) => `${screen} ${words}\n`).join("")),
    by: "owner",
    on: NEW_DAY,
  });
  const after = check();
  assert.deepEqual(channel(after), [], after.stderr);
  assert.doesNotMatch(after.stderr, new RegExp(`${run.id}: the owner's answer`));
});

test("a verdict the main branch does not hold goes through the channel, whatever its day (review of PR 312, finding 3)", () => {
  const root = repository("backdated");
  // An old run on the main branch, not finished, judged before the channel: green as it is.
  mkdirSync(path.join(root, "docs/scoreboard/runs"), { recursive: true });
  const old = saved(root, {
    id: `${OLD_DAY}-old`,
    day: OLD_DAY,
    screens: [{ id: "a-customers" }, { id: "a-orders" }],
    labels_hash: "5".repeat(64),
    verdicts: [
      verdict("a-customers", "A", false, "Chọn B", OLD_DAY),
      verdict("a-customers", "B", true, "Chọn B", OLD_DAY),
    ],
  });
  onMain(root, "an old run");
  assert.deepEqual(verdictChannelProblems(root, old), []);
  // A verdict added by hand on a branch, dated the day before the channel: red.
  const late = saved(root, {
    ...old,
    verdicts: [
      ...old.verdicts,
      verdict("a-orders", "A", true, "Cả hai", "2026-12-06"),
      verdict("a-orders", "B", true, "Cả hai", "2026-12-06"),
    ],
  });
  assert.match(verdictChannelProblems(root, late).join("\n"), /a-orders A/);
  // A verdict of the main branch changed on a branch: red.
  const changed = saved(root, {
    ...old,
    verdicts: [{ ...old.verdicts[0], accepted: true }, old.verdicts[1]],
  });
  assert.match(verdictChannelProblems(root, changed).join("\n"), /a-customers A/);
  // A new run dated before the channel, whatever its seal says: red.
  const backdated = saved(root, {
    ...old,
    id: "2026-12-06-backdated",
    day: "2026-12-06",
    verdicts: old.verdicts.map((given) => ({ ...given, on: "2026-12-06" })),
  });
  assert.match(verdictChannelProblems(root, backdated).join("\n"), /a-customers A/);
});

test("an answer holds one verdict per label, of its own run and its own sealed labels (review of PR 312, finding 4)", () => {
  const root = temp("bound");
  const { run, file } = newRun(root, VERDICTS);
  const written = write(root, file);
  assert.deepEqual(verdictChannelProblems(root, run), []);
  // What an answer is about names the run, its sealed labels and the question.
  const data = JSON.parse(readFileSync(path.join(root, written.file), "utf8"));
  assert.notEqual(data.entries[0].of, hashOf(verdictQuestion("a-customers")));
  // The same sheet copied into another run of the same day: red.
  const other = { ...run, id: `${NEW_DAY}-other` };
  mkdirSync(folderOf(root, other), { recursive: true });
  cpSync(folderOf(root, run), folderOf(root, other), { recursive: true });
  assert.match(verdictChannelProblems(root, other).join("\n"), /a-customers A/);
  // The same run with its labels sealed again: red.
  const resealed = { ...run, labels_hash: "6".repeat(64) };
  assert.match(verdictChannelProblems(root, resealed).join("\n"), /a-customers A/);
  // One answer counted twice under one label: red.
  const twice = { ...run, verdicts: [...VERDICTS, VERDICTS[0]] };
  assert.match(verdictChannelProblems(root, twice).join("\n"), /a-customers A.*twice/);
  // A label of a judged screen left without its verdict: red.
  const half = { ...run, verdicts: VERDICTS.slice(0, 3) };
  assert.match(verdictChannelProblems(root, half).join("\n"), /a-orders B/);
  // The sheet refuses a run whose labels are not sealed.
  const { file: open } = newRun(root, [], { id: `${NEW_DAY}-open`, labels_hash: undefined });
  assert.throws(() => write(root, open), /seal/);
});

test("a file of verdicts the main branch holds is never changed or taken away (review of PR 312, finding 5)", () => {
  const root = repository("held");
  const { run, file } = newRun(root, VERDICTS);
  const written = write(root, file);
  onMain(root, "a run judged through the channel");
  assert.deepEqual(verdictChannelProblems(root, run), []);
  // The words changed and the mark made again by hand, the verdicts changed to match: red.
  const at = path.join(root, written.file);
  const data = JSON.parse(readFileSync(at, "utf8"));
  const { mark, ...rest } = data;
  void mark;
  const edited = { ...rest, entries: [{ ...rest.entries[0], said: "Chọn A" }, rest.entries[1]] };
  writeFileSync(at, `${JSON.stringify({ ...edited, mark: answersMark(edited) }, null, 2)}\n`);
  const flipped = saved(root, {
    ...run,
    verdicts: [
      verdict("a-customers", "A", true, "Chọn A"),
      verdict("a-customers", "B", false, "Chọn A"),
      ...VERDICTS.slice(2),
    ],
  });
  assert.match(verdictChannelProblems(root, flipped).join("\n"), /changes a file of answers/);
  // The file taken away with its verdicts: red.
  rmSync(at);
  const none = saved(root, { ...run, verdicts: [] });
  assert.match(verdictChannelProblems(root, none).join("\n"), /takes away a file of answers/);
});

// ---- after the approval of PR 312: the verdicts follow the owner's answers in order -------------------

test("two rounds of one screen on one day, in the very same words, are two answers and two verdicts per label", () => {
  const root = temp("same-words");
  const first = VERDICTS.slice(0, 2);
  const round = (accepted) => [
    verdict("a-orders", "A", accepted, "Sửa lại bộ lọc"),
    verdict("a-orders", "B", false, "Sửa lại bộ lọc"),
  ];
  const { file } = newRun(root, [...first, ...round(false)]);
  write(root, file, "a-customers Chọn B\na-orders Sửa lại bộ lọc\n");
  const { run } = newRun(root, [...first, ...round(false), ...round(true)]);
  write(root, file, "a-orders Sửa lại bộ lọc\n");
  assert.deepEqual(verdictChannelProblems(root, run), []);
});

test("the verdicts of a label follow the owner's answers in order, so M2 reads them as he said them", () => {
  const root = temp("order");
  const LATER = "2026-12-09";
  const round1 = [
    verdict("a-orders", "A", false, "Sửa bộ lọc của A"),
    verdict("a-orders", "B", true, "Sửa bộ lọc của A"),
  ];
  const round2 = [
    verdict("a-orders", "A", true, "Nhận A", LATER),
    verdict("a-orders", "B", true, "Nhận A", LATER),
  ];
  const { file } = newRun(root, [...VERDICTS.slice(0, 2), ...round1]);
  write(root, file, "a-customers Chọn B\na-orders Sửa bộ lọc của A\n");
  const { run } = newRun(root, [...VERDICTS.slice(0, 2), ...round1, ...round2]);
  write(root, file, "a-orders Nhận A\n", { on: LATER });
  assert.deepEqual(verdictChannelProblems(root, run), []);
  // The second round listed first: M2 of A would read 0 rounds, not 1. Red.
  const swapped = { ...run, verdicts: [...VERDICTS.slice(0, 2), ...round2, ...round1] };
  assert.match(verdictChannelProblems(root, swapped).join("\n"), /a-orders A.*in order/);
});

test("the verdicts of a label on the main branch keep their order on a branch", () => {
  const root = repository("main-order");
  mkdirSync(path.join(root, "docs/scoreboard/runs"), { recursive: true });
  const twoRounds = [
    verdict("a-orders", "A", false, "Sửa bộ lọc", OLD_DAY),
    verdict("a-orders", "B", true, "Sửa bộ lọc", OLD_DAY),
    verdict("a-orders", "A", true, "Nhận", OLD_DAY),
    verdict("a-orders", "B", true, "Nhận", OLD_DAY),
  ];
  const old = saved(root, {
    id: `${OLD_DAY}-rounds`,
    day: OLD_DAY,
    screens: [{ id: "a-orders" }],
    labels_hash: "5".repeat(64),
    verdicts: twoRounds,
  });
  onMain(root, "an old run with two rounds");
  assert.deepEqual(verdictChannelProblems(root, old), []);
  // The A and B lines of one round swapped: no label's order changes, nor M2. Green.
  const sides = saved(root, {
    ...old,
    verdicts: [twoRounds[1], twoRounds[0], ...twoRounds.slice(2)],
  });
  assert.deepEqual(verdictChannelProblems(root, sides), []);
  // The rounds of label A swapped: red.
  const swapped = saved(root, {
    ...old,
    verdicts: [twoRounds[2], twoRounds[1], twoRounds[0], twoRounds[3]],
  });
  assert.match(verdictChannelProblems(root, swapped).join("\n"), /a-orders A/);
});

test("on GitHub Actions, a check that cannot read the main branch is red, not read by the day alone", () => {
  const root = temp("ci");
  const old = {
    id: `${OLD_DAY}-old`,
    day: OLD_DAY,
    screens: [{ id: "a-customers" }],
    verdicts: [verdict("a-customers", "A", true, "Chọn A", OLD_DAY)],
  };
  assert.deepEqual(verdictChannelProblems(root, old), []);
  const ci = { env: { GITHUB_ACTIONS: "true" } };
  assert.match(verdictChannelProblems(root, old, ci).join("\n"), /origin\/main/);
});

// ---- the signed layer (plugin 0.132.0, PR 310) ----------------------------------------------------

// Throwaway keys only, made here: the owner's, in a home of the test's own, and a stranger's. Nothing
// reads ~/.ssh or the ssh-agent of the person running the tests: every ssh-keygen and every run of
// the tool goes without SSH_AUTH_SOCK, and the tool runs with HOME set to the test's home.
const QUIET = Object.fromEntries(
  Object.entries(process.env).filter(([name]) => name !== "SSH_AUTH_SOCK"),
);
const sshHere = () => {
  const probe = spawnSync("ssh-keygen", ["-?"], { encoding: "utf8", env: QUIET });
  return !probe.error && /-Y verify/.test(`${probe.stdout}${probe.stderr}`);
};
const SIGNS = sshHere() ? {} : { skip: "ssh-keygen of OpenSSH 8.2 or later is not here" };
const CODE = "0123456789abcdef0123456789abcdef";
const ANSWER_SPACE = "design-assembly-answer";
const homeWithKey = (name) => {
  const home = temp(`home-${name}`);
  mkdirSync(path.join(home, ".ssh"));
  const key = path.join(home, ".ssh", name);
  const made = spawnSync("ssh-keygen", ["-q", "-t", "ed25519", "-N", "", "-C", "", "-f", key], {
    encoding: "utf8",
    env: QUIET,
  });
  assert.equal(made.status, 0, made.stderr);
  const pub = readFileSync(`${key}.pub`, "utf8").trim().split(" ").slice(0, 2).join(" ");
  return { home, key, pub };
};
const signedBy = (text, key) => {
  const ran = spawnSync("ssh-keygen", ["-Y", "sign", "-f", key, "-n", ANSWER_SPACE], {
    input: text,
    encoding: "utf8",
    env: QUIET,
  });
  assert.equal(ran.status, 0, ran.stderr);
  return ran.stdout;
};
const TOOL = path.join(ROOT, "tools/scoreboard_verdicts.mjs");
// The tool as the person who passes the words on runs it, in `root`, with `home` as his home.
const passOn = (root, runFile, home, text = SHEET) =>
  spawnSync(
    process.execPath,
    [TOOL, "--root", root, "--run", runFile, "--answers", wordsFile(root, text)].concat([
      "--by",
      "owner",
      "--on",
      NEW_DAY,
    ]),
    { encoding: "utf8", env: { ...QUIET, HOME: home } },
  );
// A repository whose main branch holds the owner's keys, and a new run with its verdicts; with
// `board`, the scoreboard of this repository too, so scoreboard_run.mjs --check reads it whole.
const keyedRepository = (owner, { board = false } = {}) => {
  const root = repository("keyed");
  if (board) {
    cpSync(path.join(ROOT, "docs/scoreboard"), path.join(root, "docs/scoreboard"), {
      recursive: true,
    });
  }
  mkdirSync(path.join(root, "design"));
  writeFileSync(
    path.join(root, "design/owner-keys"),
    `# design-assembly repo ${CODE}\n"owner" ${owner.pub}\n`,
  );
  onMain(root, "the owner's keys");
  return { root, ...newRun(root, VERDICTS) };
};

test(
  "where the main branch holds the owner's keys, the tool signs the file of verdicts with the plugin's signer, and the check takes it",
  SIGNS,
  () => {
    const owner = homeWithKey("owner");
    const { root, run, file } = keyedRepository(owner);
    const out = passOn(root, file, owner.home);
    assert.equal(out.status, 0, out.stderr);
    assert.deepEqual(filesOf(root, run), [`${NEW_DAY}-1.json`, `${NEW_DAY}-1.json.sig`]);
    const json = path.join(folderOf(root, run), `${NEW_DAY}-1.json`);
    assert.equal(JSON.parse(readFileSync(json, "utf8")).repo, CODE, "the code its keys name");
    assert.deepEqual(verdictChannelProblems(root, run), []);
  },
);

test(
  "an unsigned, wrongly signed, or changed file of verdicts is red, and the line names this tool",
  SIGNS,
  () => {
    const owner = homeWithKey("owner");
    const stranger = homeWithKey("stranger");
    const { root, run, file } = keyedRepository(owner, { board: true });
    assert.equal(passOn(root, file, owner.home).status, 0);
    const json = path.join(folderOf(root, run), `${NEW_DAY}-1.json`);
    const sig = `${json}.sig`;
    const [text, signature] = [readFileSync(json, "utf8"), readFileSync(sig, "utf8")];
    const red = (why) => {
      const lines = verdictChannelProblems(root, run).join("\n");
      assert.match(lines, why);
      assert.match(lines, /tools\/scoreboard_verdicts\.mjs/);
      assert.doesNotMatch(lines, /decide/);
    };
    // No signature: through make scoreboard-check too.
    rmSync(sig);
    red(/no signature/);
    const check = spawnSync(
      process.execPath,
      [path.join(ROOT, "tools/scoreboard_run.mjs"), "--check", "--root", root],
      { encoding: "utf8", env: QUIET },
    );
    assert.equal(check.status, 1);
    SAID.push(...check.stderr.split("\n").filter(Boolean));
    assert.match(check.stderr, new RegExp(`${run.id}: .*no signature.*scoreboard_verdicts\\.mjs`));
    // Signed by a key the main branch does not hold for the person who answered.
    writeFileSync(sig, signedBy(text, stranger.key));
    red(/not signed by/);
    // Changed after it was signed, its mark made again and the verdicts changed to match.
    const data = JSON.parse(text);
    const said = "Chọn A";
    const entries = data.entries.map((entry, at) => (at === 0 ? { ...entry, said } : entry));
    const { mark, ...rest } = { ...data, entries };
    void mark;
    writeFileSync(json, `${JSON.stringify({ ...rest, mark: answersMark(rest) }, null, 2)}\n`);
    writeFileSync(sig, signature);
    saved(root, {
      ...run,
      verdicts: run.verdicts.map((one) =>
        one.screen === "a-customers" ? { ...one, words: said } : one,
      ),
    });
    red(/does not check/);
  },
);

test("where the person who answered has no key on this machine, nothing is written", SIGNS, () => {
  const owner = homeWithKey("owner");
  const { root, run, file } = keyedRepository(owner);
  const out = passOn(root, file, temp("empty-home"));
  assert.equal(out.status, 2);
  assert.match(out.stderr, /could not be signed/);
  assert.match(out.stderr, /Nothing was written/);
  assert.deepEqual(filesOf(root, run), []);
});

// ---- after the review of 286d784 -------------------------------------------------------------------

test(
  "a signature left on disk with no file of its own is never paired with a new file: the next number is taken",
  SIGNS,
  () => {
    const owner = homeWithKey("owner");
    const { root, run, file } = keyedRepository(owner);
    const folder = folderOf(root, run);
    mkdirSync(folder, { recursive: true });
    const orphan = path.join(folder, `${NEW_DAY}-1.json.sig`);
    writeFileSync(orphan, "left here\n");
    const out = passOn(root, file, owner.home);
    assert.equal(out.status, 0, out.stderr);
    assert.deepEqual(filesOf(root, run), [
      `${NEW_DAY}-1.json.sig`,
      `${NEW_DAY}-2.json`,
      `${NEW_DAY}-2.json.sig`,
    ]);
    assert.equal(readFileSync(orphan, "utf8"), "left here\n", "the file left there is not touched");
    // With no keys too, the number after the signature left there.
    const bare = temp("orphan-bare");
    const plain = newRun(bare, VERDICTS);
    mkdirSync(folderOf(bare, plain.run), { recursive: true });
    writeFileSync(path.join(folderOf(bare, plain.run), `${NEW_DAY}-1.json.sig`), "left here\n");
    assert.equal(
      write(bare, plain.file).file,
      `${VERDICTS_FOLDER}/${plain.run.id}/${NEW_DAY}-2.json`,
    );
  },
);

test(
  "a branch whose owner's keys on disk are not those of the main branch writes no verdicts",
  SIGNS,
  () => {
    const owner = homeWithKey("owner");
    const stranger = homeWithKey("stranger");
    const { root, run, file } = keyedRepository(owner);
    writeFileSync(
      path.join(root, "design/owner-keys"),
      `# design-assembly repo ${CODE}\n"owner" ${owner.pub}\n"stranger" ${stranger.pub}\n`,
    );
    assert.throws(() => write(root, file), /carries no answer.*Nothing was written/s);
    assert.deepEqual(filesOf(root, run), []);
  },
);

test(
  "--dry-run where the owner's keys are on the main branch writes no file and signs nothing",
  SIGNS,
  () => {
    const owner = homeWithKey("owner");
    const { root, run, file } = keyedRepository(owner);
    const out = spawnSync(
      process.execPath,
      [TOOL, "--root", root, "--run", file, "--answers", wordsFile(root, SHEET)].concat([
        "--by",
        "owner",
        "--on",
        NEW_DAY,
        "--dry-run",
      ]),
      { encoding: "utf8", env: { ...QUIET, HOME: temp("dry-home") } },
    );
    assert.equal(out.status, 0, out.stderr);
    assert.match(out.stdout, /would write/);
    assert.deepEqual(filesOf(root, run), []);
  },
);

test("every phrase of the plugin this tool says in its own words is still the plugin's", () => {
  const plugin = path.join(ROOT, "plugins/design-assembly/templates/tools/design-assembly");
  const source = ["answers.mjs", "signatures.mjs"]
    .map((name) => readFileSync(path.join(plugin, name), "utf8"))
    .join("\n");
  assert.ok(OWN_WAY.length > 0);
  for (const [from] of OWN_WAY)
    assert.ok(source.includes(from), `the plugin no longer says: ${from}`);
});

// Last, after every red case of this file: none of their lines sends the owner's words to a command
// of the plugin.
test("no red line about a file of verdicts names decide --answers or structure-record", () => {
  const kinds = [/mark/, /changes a file of answers/, /takes away a file of answers/];
  const signed = SIGNS.skip ? [] : [/no signature/, /not signed by/, /does not check/];
  for (const kind of [...kinds, ...signed]) {
    assert.ok(
      SAID.some((line) => kind.test(line)),
      `no red line ${kind} was gathered`,
    );
  }
  const named = SAID.filter((line) => /decide --answers|structure-record/.test(line));
  assert.deepEqual(named, []);
});
