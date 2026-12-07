// The owner's verdicts of a new run go through the answers channel (spec 0031, criterion 10, test
// 12): one file of answers for the whole grading sheet, marked as the plugin marks the owner's
// answers, and judged by the plugin's own reading of them (answers.mjs), so the signed layer reaches
// it with no change here. The runs already recorded stay as they are.
// Every test works in temporary folders. Run with `node --test tools/scoreboard_signed_verdicts_test.mjs`.
import assert from "node:assert/strict";
import {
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

import { answersMark } from "../plugins/design-assembly/templates/tools/design-assembly/answers.mjs";
import { readRuns, verdictQuestion } from "./scoreboard_run.mjs";
import {
  CHANNEL_DAY,
  VERDICTS_FOLDER,
  verdictChannelProblems,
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
const NEW_DAY = "2026-12-08";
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
  // Every run on record was judged before the channel: green with no file of verdicts.
  for (const { run } of readRuns()) {
    assert.ok(
      (run.verdicts ?? []).every((given) => given.on < CHANNEL_DAY) && run.day < CHANNEL_DAY,
    );
    assert.deepEqual(verdictChannelProblems(ROOT, run), [], run.id);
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
