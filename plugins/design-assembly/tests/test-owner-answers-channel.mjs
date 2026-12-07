// The owner's answers go through their channel (spec 0031, item 28.2, the default layer; tests 1 to
// 5). The owner's words reach the five places the gate reads (the note of a row of the decision
// ledger, the answer of a question of the waiting list, an acceptance of the record of escapes, the
// decided of the structure ledger, who answered a choice of the blueprint) through decide --answers
// and structure-record --said only, and each time a file of design/answers/ is written with the
// plugin's mark. The decision sheet's check turns red on words a branch writes that no such file
// holds; the wall and the record of escapes do not read them; words the main branch had before the
// channel stand. Every repository is a throwaway one; nothing calls a model or the network.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { readState, runChecks } from "../templates/tools/design-assembly/check.mjs";
import { filedMark, WAITING_FOLDER } from "../templates/tools/design-assembly/waiting.mjs";
import { branchRepository } from "./helpers/brief-repo.mjs";
import { adopted, cleanup } from "./helpers/core-family.mjs";
import {
  cleanupFixed,
  gitOf,
  init,
  CHECK,
  SAMPLES,
  sourceOf,
  twoClones,
} from "./helpers/fixed-result.mjs";
import { repoAt, STANDING } from "./helpers/released-repo.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DECIDE = path.join(PLUGIN, "scripts/decide.mjs");
const STATUS = path.join(PLUGIN, "scripts/status.mjs");
// The repository's own tool, the door delivery-loop calls at the scope gate.
const RECORD = path.join(PLUGIN, "templates/tools/design-assembly/structure-record.mjs");
// The module of the channel, read where a test needs its mark: it is new in 0.131.0.
const channel = () => import("../templates/tools/design-assembly/answers.mjs");

const DAY = "2026-12-06";
const EARLIER = "2026-12-05";
const BEFORE_THE_CHANNEL = "2026-11-20";
const ANSWERS = "design/answers";
const LEDGER = "design/decisions.yaml";
const STRUCTURE = "design/structure.yaml";
const BLUEPRINT = "design/blueprint.json";
const ESCAPES = "design/escapes.md";
const PAGE = "design/patterns/board.md";

const removals = [];
after(() => {
  removals.forEach((remove) => remove());
  cleanup();
  cleanupFixed();
});

const json = (data) => `${JSON.stringify(data, null, 2)}\n`;
const put = (dir, file, text) => {
  mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  writeFileSync(path.join(dir, file), text);
};
const read = (dir, file) => readFileSync(path.join(dir, file), "utf8");
const node = (script, ...args) => spawnSync(execPath, [script, ...args], { encoding: "utf8" });
const decide = (dir, ...args) => node(DECIDE, "--target", dir, ...args);

// The three checks of the gate that read what a branch writes of the owner's words.
const THEME = {
  checks: {
    "decision-sheet": [
      { kind: "decision-sheet", blueprint: "design/blueprint.json", sources: "src" },
    ],
    "owner-calls": [{ kind: "owner-calls" }],
    escapes: [{ kind: "slips-closed", file: ESCAPES }],
  },
};
const TABLE = "| Date | What slipped | Layer | Done |\n| ---- | ------------ | ----- | ---- |\n";
const escape = (what, day, words) =>
  `| 2026-12-01 | ${what} | screens | Not ours \`accepted:${day}\` «${words}» |\n`;
// A question of the waiting list the owner calls, as decide --ask files it, asked on the main branch.
const QUESTION = {
  id: "pattern-board",
  question: "Do returns get a board, a kind of screen of their own?",
  recommendation: "A board",
  basis: "returns move through stages",
  hard_to_undo: true,
  item: "pattern:board",
  asked_on: "2026-12-01",
};
const filed = (row) => json({ ...row, filed: filedMark(row) });
const QUESTION_FILE = `${WAITING_FOLDER}/${QUESTION.id}.json`;
const answeredByHand = (more = {}) =>
  filed({ ...QUESTION, answer: "keep", by: "Owner", on: DAY, ...more });

// The sample of the brief on a branch of its own, `work`, with the three checks, an empty record of
// escapes and the question asked on the main branch. `change` is part of what the main branch holds.
function sample(change = {}) {
  const made = branchRepository({
    "design/theme.json": json(THEME),
    [ESCAPES]: TABLE,
    [QUESTION_FILE]: filed(QUESTION),
    ...change,
  });
  removals.push(made.remove);
  return made.dir;
}
const held = (dir, id) => runChecks(readState(dir)).find((item) => item.id === id)?.problem ?? null;
const sheet = (dir) => held(dir, "decision-sheet");
const wall = (dir) => held(dir, "owner-calls");
const escapes = (dir) => held(dir, "escapes");

// The words of the owner by hand, at each of the five places, on what the branch writes.
const note = (text) => (ledger) =>
  ledger.replace(
    '    source: "design/terms.json"\n',
    `    source: "design/terms.json"\n    note: "${text}"\n`,
  );
const decided = (words, day) => (ledger) =>
  ledger.replace(
    "    task: view\n    surface: page\n    mode: read\n",
    `    task: view\n    surface: page\n    mode: read\n    decided: "«${words}», ${day}"\n`,
  );
const answeredChoice = (by, day) => (text) => {
  const data = JSON.parse(text);
  data.layers.foundations.answered = { source_color: { by, on: day } };
  return json(data);
};
// The place of a line of the record of escapes, as far as a test names it: its day. What follows
// the day says which line it is.
const ESCAPE_PLACE = "escape:2026-12-01 ";
const BY_HAND = {
  "decision:terms": (dir) =>
    put(dir, LEDGER, note(`confirmed by Owner on ${DAY}`)(read(dir, LEDGER))),
  "waiting:pattern-board": (dir) => put(dir, QUESTION_FILE, answeredByHand()),
  [ESCAPE_PLACE]: (dir) =>
    put(dir, ESCAPES, `${TABLE}${escape("A list lost its empty state", DAY, "we live with it")}`),
  "structure:Order/view": (dir) =>
    put(dir, STRUCTURE, decided("a page, as drawn", DAY)(read(dir, STRUCTURE))),
  "blueprint:source_color": (dir) =>
    put(dir, BLUEPRINT, answeredChoice("Owner", DAY)(read(dir, BLUEPRINT))),
};
const answersFiles = (dir) =>
  existsSync(path.join(dir, ANSWERS)) ? readdirSync(path.join(dir, ANSWERS)).sort() : [];
const answer = (dir, lines, ...more) => {
  const file = path.join(dir, "..", `answers-${Math.random().toString(36).slice(2)}.txt`);
  writeFileSync(file, `${lines.join("\n")}\n`);
  return decide(dir, "--answers", file, "--by", "Owner", "--on", DAY, ...more);
};
// A file of answers with the plugin's mark, as decide writes one.
const markedFile = async (data) => {
  const { answersMark } = await channel();
  return json({ ...data, mark: answersMark(data) });
};

// ---- test 1 ------------------------------------------------------------------------------------

test("an answer the agent wrote is refused: at each of the five places, by its place", () => {
  for (const [where, write] of Object.entries(BY_HAND)) {
    const dir = sample();
    assert.equal(sheet(dir), null, `${where}: the branch starts green`);
    write(dir);
    const red = sheet(dir);
    assert.ok(red, `${where}: the decision sheet is green on words nobody answered through decide`);
    assert.ok(red.includes(`(${where}`), `${where}: ${red}`);
    assert.match(red, /came through no file of design\/answers\//, where);
  }
});

// The id decide's sheet gives the line of the record of escapes where `what` slipped, or null.
const escapeId = (dir, what) =>
  JSON.parse(decide(dir, "--json").stdout).questions.find(
    (item) => item.source === "escapes" && item.question.includes(`«${what}»`),
  )?.id ?? null;
const SLIPPED = "A list lost its empty state";
// The place of a line of 2026-12-01 in the channel, worked out here from the line as built: its day
// and the first eight hexadecimal digits of the sha256 of its four cells, the last without its
// acceptance.
const placeOf = (what, layer = "screens", done = "Not ours") =>
  `escape:2026-12-01 ${createHash("sha256")
    .update(JSON.stringify(["2026-12-01", what, layer, done]))
    .digest("hex")
    .slice(0, 8)}`;
// The way out each place's red message names, taken: where decide is named, the words are a
// question on its sheet again and its answer is taken (the owner's acceptance of an escape, with
// his words, since the owner's answer of 2026-12-07); the structure ledger takes its words again
// at the scope gate.
const WAY_OUT = {
  "decision:terms": { says: /decide --answers/, asked: "terms" },
  "waiting:pattern-board": { says: /decide --answers/, asked: "pattern-board" },
  "blueprint:source_color": { says: /decide --answers/, asked: "blueprint:source_color" },
  "structure:Order/view": {
    says: /structure-record --said/,
    take: (dir) =>
      node(
        RECORD,
        "--target",
        dir,
        "--entity",
        "Order",
        "--task",
        "view",
        "--surface",
        "page",
        "--mode",
        "read",
        "--said",
        "a page, as drawn",
        "--on",
        DAY,
      ),
  },
  [ESCAPE_PLACE]: {
    says: /decide --answers/,
    slipped: SLIPPED,
    words: "we live with it",
  },
};

// What goes wrong at one place on the way out, or null.
function wayOutProblem(where, write) {
  const dir = sample();
  write(dir);
  const red = sheet(dir) ?? "";
  const line = red.split("\n").find((item) => item.includes(`(${where}`)) ?? red;
  const way = WAY_OUT[where];
  if (!way.says.test(line)) return `the message names no way out: ${line}`;
  let ran;
  const id = way.slipped ? escapeId(dir, way.slipped) : way.asked;
  if (id) {
    const shown = JSON.parse(decide(dir, "--json").stdout);
    const asked = shown.questions.find((item) => item.id === id);
    if (asked?.asked_again !== true) return `${id} is not asked again on decide's sheet`;
    ran = answer(dir, [way.words ? `${id} keep ${way.words}` : `${id} keep`]);
  } else if (way.slipped) {
    return `the line of «${way.slipped}» is not on decide's sheet`;
  } else {
    ran = way.take(dir);
  }
  if (ran.status === 2) return `the way out refuses: ${ran.stderr.trim()}`;
  const after = sheet(dir);
  return after === null ? null : `still red after the way out: ${after}`;
}

test("the red message of words by hand names a way out that takes the answer, at each of the five places", () => {
  const problems = Object.entries(BY_HAND)
    .map(([where, write]) => [where, wayOutProblem(where, write)])
    .filter(([, problem]) => problem !== null)
    .map(([where, problem]) => `${where}: ${problem}`);
  assert.deepEqual(problems, []);
});

// A line of the record of escapes that nothing closes yet.
const OPEN_ESCAPE = `| 2026-12-01 | ${SLIPPED} | screens | Not ours |\n`;
const openLine = (what, done = "Not ours") => `| 2026-12-01 | ${what} | screens | ${done} |\n`;

test("an acceptance of an escape through decide is taken: on the sheet, written in the record with its file, and the gate is green", () => {
  const dir = sample();
  put(dir, ESCAPES, `${TABLE}${OPEN_ESCAPE}`);
  assert.match(escapes(dir) ?? "", /is not closed/);
  const id = escapeId(dir, SLIPPED);
  assert.ok(id, "the line is not on decide's sheet");
  const ran = answer(dir, [`${id} keep we live with it`]);
  assert.notEqual(ran.status, 2, ran.stderr);
  assert.equal(
    read(dir, ESCAPES),
    `${TABLE}| 2026-12-01 | ${SLIPPED} | screens | Not ours \`accepted:${DAY}\` «we live with it» |\n`,
  );
  const files = answersFiles(dir);
  assert.equal(files.length, 1, files.join(", "));
  const written = JSON.parse(read(dir, `${ANSWERS}/${files[0]}`));
  assert.equal(written.entries.length, 1);
  assert.ok(written.entries[0].where.startsWith(ESCAPE_PLACE), written.entries[0].where);
  assert.deepEqual(
    [written.entries[0].answer, written.entries[0].said],
    ["keep", "we live with it"],
  );
  assert.equal(written.by, "Owner");
  assert.equal(sheet(dir), null);
  assert.equal(escapes(dir), null);
  // The owner's word for keep, in Vietnamese, is taken the same way.
  const giu = sample();
  put(giu, ESCAPES, `${TABLE}${OPEN_ESCAPE}`);
  const kept = answer(giu, [`${escapeId(giu, SLIPPED)} giữ sống chung được`]);
  assert.notEqual(kept.status, 2, kept.stderr);
  assert.match(read(giu, ESCAPES), /`accepted:2026-12-06` «sống chung được» \|/);
});

test("only keep and the owner's words accept a line: a refusal in words, a bare value or keep alone is refused and writes nothing", () => {
  for (const words of [
    "không, sửa ngay đi",
    "chưa chấp nhận",
    "we can live with it",
    "refuse",
    "keep",
  ]) {
    const dir = sample();
    put(dir, ESCAPES, `${TABLE}${OPEN_ESCAPE}`);
    const ran = answer(dir, [`${escapeId(dir, SLIPPED)} ${words}`]);
    assert.equal(ran.status, 2, `«${words}» was taken: ${read(dir, ESCAPES)}`);
    assert.match(ran.stderr, /keep <words>/, words);
    assert.match(ran.stderr, /giữ <lời>/, words);
    assert.equal(read(dir, ESCAPES), `${TABLE}${OPEN_ESCAPE}`, words);
    assert.deepEqual(answersFiles(dir), [], words);
  }
});

test("an accepted line of the record of escapes changed under the owner's words is asked again", () => {
  const dir = sample();
  put(dir, ESCAPES, `${TABLE}${OPEN_ESCAPE}`);
  assert.notEqual(answer(dir, [`${escapeId(dir, SLIPPED)} keep we live with it`]).status, 2);
  assert.equal(sheet(dir), null);
  // The branch says another layer should have caught it, and keeps the acceptance over it.
  put(dir, ESCAPES, read(dir, ESCAPES).replace("| screens |", "| components |"));
  const place = placeOf(SLIPPED, "components");
  assert.ok((sheet(dir) ?? "").includes(`design/escapes.md (${place})`), sheet(dir));
  assert.notEqual(escapes(dir), null);
  const id = escapeId(dir, SLIPPED);
  assert.equal(id, place.replace(" ", "/"));
  const shown = JSON.parse(decide(dir, "--json").stdout);
  assert.equal(shown.questions.find((item) => item.id === id)?.asked_again, true);
  const again = answer(dir, [`${id} keep we live with it, in components too`]);
  assert.notEqual(again.status, 2, again.stderr);
  assert.match(read(dir, ESCAPES), /«we live with it, in components too» \|\n$/);
  assert.doesNotMatch(read(dir, ESCAPES), /«we live with it» /);
  assert.equal(sheet(dir), null);
  assert.equal(escapes(dir), null);
});

test("what the last cell says beside the acceptance is part of what was accepted: changing it asks again", () => {
  const dir = sample();
  put(dir, ESCAPES, `${TABLE}${OPEN_ESCAPE}`);
  assert.notEqual(answer(dir, [`${escapeId(dir, SLIPPED)} keep we live with it`]).status, 2);
  assert.equal(sheet(dir), null);
  put(dir, ESCAPES, read(dir, ESCAPES).replace("Not ours `accepted", "Fixed in a week `accepted"));
  const place = placeOf(SLIPPED, "screens", "Fixed in a week");
  assert.ok((sheet(dir) ?? "").includes(`design/escapes.md (${place})`), sheet(dir));
  assert.notEqual(escapes(dir), null);
});

test("two lines of one day that start with the same words are two places: the owner's acceptance of one does not stand for a hand-written one on the other", () => {
  const orders = "A list lost its empty state on Orders";
  const customers = "A list lost its empty state on Customers";
  const dir = sample();
  put(dir, ESCAPES, `${TABLE}${openLine(orders)}${openLine(customers)}`);
  const customersId = escapeId(dir, customers);
  put(dir, ESCAPES, read(dir, ESCAPES).replace("Not ours |", `Not ours \`accepted:${DAY}\` «x» |`));
  assert.notEqual(sheet(dir), null);
  assert.notEqual(answer(dir, [`${customersId} keep we live with Customers`]).status, 2);
  assert.match(
    read(dir, ESCAPES),
    /on Customers \| screens \| Not ours `accepted:2026-12-06` «we live with Customers» \|/,
  );
  const red = sheet(dir) ?? "";
  assert.ok(red.includes(`design/escapes.md (${placeOf(orders)})`), red);
  assert.ok(!red.includes(placeOf(customers)), red);
  assert.match(escapes(dir) ?? "", /on Orders/);
});

test("the id of a line on decide's sheet stays with its line: a line put above it moves nothing, and a changed line refuses an old id", () => {
  const board = "The board drops a column";
  const refunds = "Refunds post twice";
  const dir = sample();
  put(dir, ESCAPES, `${TABLE}${openLine(board)}`);
  const id = escapeId(dir, board);
  put(dir, ESCAPES, `${TABLE}${openLine(refunds)}${openLine(board)}`);
  assert.notEqual(answer(dir, [`${id} keep the board can wait`]).status, 2);
  assert.match(read(dir, ESCAPES), /Refunds post twice \| screens \| Not ours \|/);
  assert.match(
    read(dir, ESCAPES),
    /drops a column \| screens \| Not ours `accepted:2026-12-06` «the board can wait» \|/,
  );
  // The line changed after the sheet was read: the old id finds nothing, and nothing is written.
  const changed = sample();
  put(changed, ESCAPES, `${TABLE}${openLine(board)}`);
  const old = escapeId(changed, board);
  put(changed, ESCAPES, `${TABLE}${openLine(`${board} on Orders`)}`);
  const refused = answer(changed, [`${old} keep the board can wait`]);
  assert.equal(refused.status, 2);
  assert.doesNotMatch(read(changed, ESCAPES), /accepted/);
});

test("two lines the same word for word are asked once, and one acceptance closes both", () => {
  const dir = sample();
  put(dir, ESCAPES, `${TABLE}${OPEN_ESCAPE}${OPEN_ESCAPE}`);
  const shown = JSON.parse(decide(dir, "--json").stdout).questions;
  const asked = shown.filter((item) => item.source === "escapes");
  assert.equal(asked.length, 1);
  assert.match(asked[0].question, /2 lines the same word for word: one answer writes both/);
  const ran = answer(dir, [`${escapeId(dir, SLIPPED)} keep we live with it`]);
  assert.notEqual(ran.status, 2, ran.stderr);
  const kept = `| 2026-12-01 | ${SLIPPED} | screens | Not ours \`accepted:${DAY}\` «we live with it» |\n`;
  assert.equal(read(dir, ESCAPES), `${TABLE}${kept}${kept}`);
  const written = JSON.parse(read(dir, `${ANSWERS}/${answersFiles(dir)[0]}`));
  assert.deepEqual(
    written.entries.map((entry) => [entry.where, entry.count]),
    [[placeOf(SLIPPED), 2]],
  );
  assert.equal(sheet(dir), null);
  assert.equal(escapes(dir), null);
});

test("each of two lines the same word for word is held by the answer: words changed by hand on one of them are red", () => {
  const same = "Same twice";
  const dir = sample();
  put(dir, ESCAPES, `${TABLE}${openLine(same)}${openLine(same)}`);
  assert.notEqual(answer(dir, [`${escapeId(dir, same)} keep fine`]).status, 2);
  assert.equal(sheet(dir), null);
  // The upper line's words, changed by hand; the lower line keeps the owner's.
  put(dir, ESCAPES, read(dir, ESCAPES).replace("«fine»", "«owner said it is fine forever»"));
  const red = sheet(dir) ?? "";
  assert.ok(red.includes(`design/escapes.md (${placeOf(same)})`), red);
  assert.notEqual(escapes(dir), null);
});

test("one acceptance holds the lines the owner saw: a copy of an accepted line is asked again, and the sheet says how many lines one answer writes", () => {
  const dir = sample();
  put(dir, ESCAPES, `${TABLE}${OPEN_ESCAPE}${OPEN_ESCAPE}`);
  assert.notEqual(answer(dir, [`${escapeId(dir, SLIPPED)} keep we live with it`]).status, 2);
  assert.equal(sheet(dir), null);
  // The same slip again on the same day, written by copying an accepted line.
  const kept = read(dir, ESCAPES).split("\n")[2];
  put(dir, ESCAPES, `${read(dir, ESCAPES)}${kept}\n`);
  assert.ok((sheet(dir) ?? "").includes(`design/escapes.md (${placeOf(SLIPPED)})`), sheet(dir));
  assert.notEqual(escapes(dir), null);
  const asked = JSON.parse(decide(dir, "--json").stdout).questions.find(
    (item) => item.source === "escapes",
  );
  assert.equal(asked?.asked_again, true);
  assert.match(asked.question, /3 lines the same word for word: one answer writes all 3/);
  const again = answer(dir, [`${asked.id} keep we live with it`]);
  assert.notEqual(again.status, 2, again.stderr);
  const newest = JSON.parse(read(dir, `${ANSWERS}/${answersFiles(dir).at(-1)}`));
  assert.deepEqual(
    newest.entries.map((entry) => [entry.where, entry.count]),
    [[placeOf(SLIPPED), 3]],
  );
  assert.equal(sheet(dir), null);
  assert.equal(escapes(dir), null);
  // One accepted line copied above itself: two lines, and the owner saw one.
  const one = sample();
  put(one, ESCAPES, `${TABLE}${OPEN_ESCAPE}`);
  assert.notEqual(answer(one, [`${escapeId(one, SLIPPED)} keep we live with it`]).status, 2);
  const [head, rule, line] = read(one, ESCAPES).split("\n");
  put(one, ESCAPES, `${head}\n${rule}\n${line}\n${line}\n`);
  assert.ok((sheet(one) ?? "").includes(`design/escapes.md (${placeOf(SLIPPED)})`), sheet(one));
});

test("an answer the agent wrote is refused: a file of answers with a wrong mark, or changed after decide wrote it", async () => {
  const { hashOf } = await channel();
  // Written by hand: the words, and a file of answers whose mark is not the plugin's.
  const byHand = sample();
  BY_HAND["decision:terms"](byHand);
  const rows = read(byHand, LEDGER);
  assert.ok(rows.includes("confirmed by Owner"));
  put(
    byHand,
    `${ANSWERS}/${DAY}-1.json`,
    json({
      n: 1,
      by: "Owner",
      on: DAY,
      entries: [{ where: "decision:terms", of: hashOf({}), answer: "keep", said: null }],
      mark: "0000000000000000",
    }),
  );
  assert.match(sheet(byHand), /its mark is not the mark of its words/);
  // Written by decide, then one word of the file changed.
  const changed = sample();
  const ran = answer(changed, ["source-color giữ"]);
  assert.notEqual(ran.status, 2, ran.stderr);
  assert.deepEqual(answersFiles(changed), [`${DAY}-1.json`]);
  assert.equal(sheet(changed), null);
  const file = `${ANSWERS}/${DAY}-1.json`;
  put(changed, file, read(changed, file).replace('"answer": "keep"', '"answer": "refuse"'));
  assert.match(sheet(changed), /its mark is not the mark of its words/);
});

test("an answer the agent wrote is refused: the question or the row changed after the answer", () => {
  // A row of the ledger the owner answered, changed by the branch after.
  const row = sample();
  assert.notEqual(answer(row, ["source-color giữ"]).status, 2);
  assert.equal(sheet(row), null);
  put(row, LEDGER, read(row, LEDGER).replace('source: "src/index.css"', 'source: "src/theme.css"'));
  assert.match(sheet(row), /\(decision:source-color\).*has changed since.*ask again/);
  // A question of the waiting list the owner answered, its words changed by the branch after.
  const asked = sample();
  put(asked, PAGE, "---\nmain_task: move a return\n---\n# Board\n");
  assert.notEqual(answer(asked, [`${QUESTION.id} giữ`]).status, 2);
  assert.equal(sheet(asked), null);
  const now = JSON.parse(read(asked, QUESTION_FILE));
  put(
    asked,
    QUESTION_FILE,
    filed({ ...now, question: "Do returns get a list?", filed: undefined }),
  );
  assert.match(sheet(asked), /\(waiting:pattern-board\).*has changed since.*ask again/);
});

test("an answer the agent wrote is refused: an older file copied again, and two files of one day and number", async () => {
  const of = filedMark(QUESTION);
  const entry = (answerKind, said) => ({
    where: "waiting:pattern-board",
    of,
    answer: answerKind,
    said,
  });
  const older = { n: 1, by: "Owner", on: EARLIER, entries: [entry("keep", null)] };
  const newer = { n: 1, by: "Owner", on: DAY, entries: [entry("refuse", "a list will do")] };
  const dir = sample();
  put(dir, `${ANSWERS}/${EARLIER}-1.json`, await markedFile(older));
  put(dir, `${ANSWERS}/${DAY}-1.json`, await markedFile(newer));
  // The words of the older answer, written again with the older file copied under a new name.
  put(dir, QUESTION_FILE, answeredByHand({ on: EARLIER }));
  put(dir, `${ANSWERS}/${DAY}-2.json`, await markedFile(older));
  const red = sheet(dir);
  assert.match(red, /design\/answers\/2026-12-06-2\.json: its name says 2026-12-06, number 2/);
  assert.match(red, /\(waiting:pattern-board\): the words are those of an older answer/);
  // Two files of one day and one number: which is newer cannot be told.
  const twice = sample();
  put(twice, `${ANSWERS}/${DAY}-1.json`, await markedFile(newer));
  put(twice, `${ANSWERS}/${DAY}-01.json`, await markedFile({ ...older, on: DAY }));
  assert.match(
    sheet(twice),
    /are both answers of 2026-12-06, number 1: which one is newer cannot be told/,
  );
});

test("an answer the agent wrote is refused: the wall stays shut and the record of escapes stays open", () => {
  const shut = sample();
  put(shut, PAGE, "---\nmain_task: move a return\n---\n# Board\n");
  assert.match(wall(shut), /pattern:board/);
  BY_HAND["waiting:pattern-board"](shut);
  assert.match(
    wall(shut),
    /pattern:board: .*the answer this branch writes in pattern-board came through no answer of design\/answers\//,
  );
  const open = sample();
  assert.equal(escapes(open), null);
  BY_HAND[ESCAPE_PLACE](open);
  assert.match(escapes(open), /came through no answer of design\/answers\//);
});

// ---- test 2 ------------------------------------------------------------------------------------

test("an answer written through decide is taken: the file of answers, and the words where they went", async () => {
  const { answersMark } = await channel();
  const dir = sample();
  put(dir, PAGE, "---\nmain_task: move a return\n---\n# Board\n");
  assert.match(wall(dir), /pattern:board/);
  const ran = answer(dir, ["source-color giữ", `${QUESTION.id} giữ`]);
  assert.equal(ran.status, 0, ran.stderr);
  assert.match(ran.stdout, /design\/answers\/2026-12-06-1\.json/);
  assert.deepEqual(answersFiles(dir), [`${DAY}-1.json`]);
  const written = JSON.parse(read(dir, `${ANSWERS}/${DAY}-1.json`));
  assert.equal(written.mark, answersMark(written));
  assert.deepEqual(
    { n: written.n, by: written.by, on: written.on },
    { n: 1, by: "Owner", on: DAY },
  );
  assert.deepEqual(written.entries.map((entry) => [entry.where, entry.answer]).sort(), [
    ["decision:source-color", "keep"],
    ["waiting:pattern-board", "keep"],
  ]);
  // The words went where they went before the channel.
  assert.match(read(dir, LEDGER), /note: "confirmed by Owner on 2026-12-06"/);
  assert.equal(JSON.parse(read(dir, QUESTION_FILE)).answer, "keep");
  assert.equal(sheet(dir), null);
  assert.equal(wall(dir), null);
  assert.equal(escapes(dir), null);
});

test("an answer written through structure-record --said is taken, its --json and exit as before", () => {
  const dir = sample();
  const ran = node(
    RECORD,
    "--target",
    dir,
    "--entity",
    "Order",
    "--task",
    "export",
    "--surface",
    "page",
    "--mode",
    "read",
    "--said",
    "an export page, as drawn",
    "--on",
    DAY,
    "--json",
  );
  assert.equal(ran.status, 0, ran.stderr);
  const result = JSON.parse(ran.stdout);
  assert.deepEqual(Object.keys(result).sort(), ["file", "replaced", "row", "version"]);
  assert.match(result.row.decided, /^«an export page, as drawn», 2026-12-06$/);
  const files = answersFiles(dir);
  assert.equal(files.length, 1, files.join(", "));
  const written = JSON.parse(read(dir, `${ANSWERS}/${files[0]}`));
  assert.deepEqual(
    written.entries.map((entry) => [entry.where, entry.answer, entry.said]),
    [["structure:Order/export", "keep", "an export page, as drawn"]],
  );
  assert.equal(written.on, DAY);
  assert.equal(sheet(dir), null);
});

// ---- test 3 ------------------------------------------------------------------------------------

// The main branch holds the owner's words at the five places, from before the channel.
const OLD_WORDS = {
  [LEDGER]: (text) => note(`confirmed by Owner on ${BEFORE_THE_CHANNEL}`)(text),
  [STRUCTURE]: (text) => decided("a page, as it was", BEFORE_THE_CHANNEL)(text),
  [BLUEPRINT]: (text) => answeredChoice("Owner", BEFORE_THE_CHANNEL)(text),
  [ESCAPES]: `${TABLE}${escape("A list lost its empty state", BEFORE_THE_CHANNEL, "leave it")}`,
  [QUESTION_FILE]: answeredByHand({ on: BEFORE_THE_CHANNEL }),
};

test("answers on the main branch before the channel stay green, and are not asked again", () => {
  const dir = sample(OLD_WORDS);
  assert.equal(sheet(dir), null);
  assert.equal(wall(dir), null);
  assert.equal(escapes(dir), null);
  // The sheet asks none of them again.
  const asked = JSON.parse(decide(dir, "--json").stdout);
  assert.deepEqual(
    asked.questions
      .map((question) => question.id)
      .filter((id) => ["terms", QUESTION.id].includes(id)),
    [],
  );
  // A branch that changes an old word, by hand, is red at that word.
  put(
    dir,
    LEDGER,
    read(dir, LEDGER).replace(
      `confirmed by Owner on ${BEFORE_THE_CHANNEL}`,
      `refused by Owner on ${BEFORE_THE_CHANNEL}`,
    ),
  );
  assert.match(
    sheet(dir),
    /\(decision:terms\): the owner's words this branch writes came through no file/,
  );
  // The same with the question's answer.
  const other = sample(OLD_WORDS);
  put(other, QUESTION_FILE, answeredByHand({ on: BEFORE_THE_CHANNEL, answer: "refuse" }));
  assert.match(sheet(other), /\(waiting:pattern-board\)/);
});

// The releases a real repository stands on, and the release before this one, whose plugin is this
// repository's main branch at 279db8c.
const RELEASED = [
  ...STANDING.filter((entry) => entry.version === "0.112.0"),
  {
    version: "0.130.0",
    commit: "279db8c452b56f269a74894810925f47abbe80c8",
    repository: "the release before the channel",
  },
];

for (const entry of RELEASED) {
  test(`upgrading from ${entry.version} with the owner's words on the main branch: the gate stays green`, () => {
    const dir = repoAt(entry);
    const git2 = gitOf(dir);
    // The owner's words as that release took them: a note of the ledger and an answer of the
    // waiting list, written in the main branch.
    const ledger = read(dir, LEDGER);
    const id = /- id: ([a-z0-9-]+)\n(?:\s{4}.*\n)*?\s{4}kind: judgment/.exec(ledger)?.[1];
    assert.ok(id, "the ledger the release wrote has a judgment row");
    put(
      dir,
      LEDGER,
      ledger.replace(
        new RegExp(`(- id: ${id}\\n(?:\\s{4}.*\\n)*?)(?=\\s{2}- id:|$)`),
        `$1    note: "answered by Owner on ${BEFORE_THE_CHANNEL}: as it is"\n`,
      ),
    );
    git2("commit", "-qam", "chore: the owner's words, before the channel");
    const gate = () =>
      spawnSync(execPath, [path.join(dir, "tools/design-assembly/check.mjs"), "--target", dir], {
        encoding: "utf8",
      });
    assert.equal(gate().status, 0, gate().stdout);
    git2("checkout", "-q", "-b", "upgrade");
    const ran = init(dir, ["--starter", ...CHECK, "--finish"]);
    assert.notEqual(ran.status, 2, `${ran.stdout}${ran.stderr}`);
    const green = gate();
    assert.equal(green.status, 0, green.stdout);
    assert.doesNotMatch(green.stdout, /design\/answers|outside the waiting list/);
  });
}

// ---- test 4 ------------------------------------------------------------------------------------

test("status says which layer holds the answers, and that the copy of the tool was changed", () => {
  const dir = adopted();
  const status = () => {
    const ran = node(STATUS, "--target", dir, "--json");
    assert.notEqual(ran.status, 2, ran.stderr);
    return JSON.parse(ran.stdout);
  };
  const text = () => node(STATUS, "--target", dir).stdout;
  const first = status();
  assert.equal(first.answers?.layer, "default", JSON.stringify(first.answers));
  assert.equal(first.answers.answered, 0);
  assert.equal(first.answers.tool_changed, false);
  assert.match(
    text(),
    /^answers: the default layer: an answer written through decide is taken, whoever ran it; 0 answered through design\/answers\//m,
  );
  // An answer through decide is counted.
  const asked = JSON.parse(decide(dir, "--json").stdout).questions;
  assert.ok(asked.length > 0, "the adopted repository has a question to answer");
  assert.notEqual(answer(dir, [`${asked[0].id} giữ`]).status, 2);
  assert.equal(status().answers.answered, 1);
  // A copy of the tool changed by hand is no release's: the gate it runs may say anything.
  const check = path.join(dir, "tools/design-assembly/check.mjs");
  writeFileSync(check, `${readFileSync(check, "utf8")}\n// changed by hand\n`);
  assert.equal(status().answers.tool_changed, true);
  assert.match(
    text(),
    /^answers: .*no release's tool, so the gate it runs may say anything of the answers/m,
  );
});

// ---- test 5 ------------------------------------------------------------------------------------

test("nobody there, no answer: the setup with no one there writes no file of answers and no key", () => {
  for (const [name, sample2] of Object.entries(SAMPLES)) {
    const [dir] = twoClones(sourceOf(sample2), sample2.prepare);
    const ran = init(dir, ["--starter", ...CHECK, "--finish"]);
    assert.notEqual(ran.status, 2, `${name}: ${ran.stderr}`);
    const kept = gitOf(dir)("ls-files").stdout.split("\n").filter(Boolean);
    const written = kept.filter((file) => /(?:^|\/)design\/(?:answers\/|owner-keys)/.test(file));
    assert.deepEqual(written, [], name);
    // Every question the setup asks is in a waiting list.
    const questions = kept.filter((file) => /(?:^|\/)waiting\//.test(file));
    assert.ok(
      questions.every((file) => /(?:^|\/)design\/waiting\//.test(file)),
      `${name}: ${questions.join(", ")}`,
    );
  }
});
