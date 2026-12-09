// The owner's verdict on a screen, and the row it becomes (spec 0024, item 22.3, criteria 10–17).
// The owner's verdict on a screen answers the list of what its builder chose alone, on the decision
// sheet: taken, every choice shown is agreed; not taken, with the owner's words, the choices the
// machine's reading names are changed and the rest have no verdict, and the words become one row
// of the repository the next builds follow: a row for every entity of the structure ledger, or a
// judgment of the decisions ledger. The sheet counts each kind of choice, and a kind the owner
// agreed with five times running goes quiet. Every test runs on a throwaway repository; nothing
// calls a model or the network, and the browser serves pages from this machine.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import path from "node:path";
import { execPath } from "node:process";
import { after, before, test } from "node:test";
import { fileURLToPath, URL } from "node:url";

import { adapter as browser } from "../templates/tools/design-assembly/adapters/playwright.mjs";
import { parseLedger } from "../templates/tools/design-assembly/ledger.mjs";
import { sheetProblem } from "../templates/tools/design-assembly/owner-calls.mjs";
import {
  checkRulesScreen,
  rulesPlanOf,
} from "../templates/tools/design-assembly/structure-rules.mjs";
import { readWaiting, WAITING_FOLDER } from "../templates/tools/design-assembly/waiting.mjs";
import { briefRepository, BUILT, PLANNED } from "./helpers/brief-repo.mjs";
import { adopted, cleanup, gate, listIn, run as command } from "./helpers/core-family.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = path.resolve(PLUGIN, "../..");
const require = createRequire(path.join(ROOT, "package.json"));
const DECIDE = path.join(PLUGIN, "scripts/decide.mjs");
const BRIEF = path.join(PLUGIN, "scripts/brief.mjs");
const STATUS = path.join(PLUGIN, "scripts/status.mjs");
const RECORD = path.join(PLUGIN, "templates/tools/design-assembly/structure-record.mjs");
const DAY = "2026-12-03";
const OWNER = "Owner";
const WORDS = "Tôi đã có hình dung trong đầu là detail sheet xuống hiện bên phải";

const removals = [];
after(() => {
  removals.forEach((remove) => remove());
  cleanup();
});
const sample = (change) => {
  const made = briefRepository(change);
  removals.push(made.remove);
  return made.dir;
};
const node = (script, ...args) => spawnSync(execPath, [script, ...args], { encoding: "utf8" });
const decide = (dir, ...args) => node(DECIDE, "--target", dir, ...args);
const put = (dir, file, text) => {
  mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  writeFileSync(path.join(dir, file), text);
};
const text = (dir, file) =>
  existsSync(path.join(dir, file)) ? readFileSync(path.join(dir, file), "utf8") : null;
const listOf = (dir, id) => JSON.parse(text(dir, `${WAITING_FOLDER}/${id}.json`));
const choice = (kind, what = `A ${kind} chosen alone`) =>
  JSON.stringify({
    kind,
    what,
    where: "src/screens/Returns.tsx:12",
    basis: "no ledger says it",
  });
// Declares a list for a screen, as a builder does once the screen is built.
const declare = (dir, screen, ...choices) => {
  const ran = decide(
    dir,
    "--chosen",
    "--screen",
    screen,
    ...choices.flatMap((one) => ["--choice", one]),
    "--on",
    DAY,
    "--json",
  );
  assert.notEqual(ran.status, 2, ran.stderr);
  return JSON.parse(ran.stdout).chosen;
};
// Gives the owner's answers, one line each, as the decision sheet takes them.
const answer = (dir, ...lines) => {
  const file = path.join(dir, "answers.txt");
  writeFileSync(file, `${lines.join("\n")}\n`);
  return decide(dir, "--answers", file, "--by", OWNER, "--on", DAY, "--json");
};
const reading = (data) => JSON.stringify(data);
// Everything a refused verdict could have written: the waiting list and both ledgers.
const written = (dir) => ({
  waiting: readdirSync(path.join(dir, WAITING_FOLDER))
    .sort()
    .map((name) => text(dir, `${WAITING_FOLDER}/${name}`)),
  decisions: text(dir, "design/decisions.yaml"),
  structure: text(dir, "design/structure.yaml"),
});
// A list as a repository keeps it once the owner gave a verdict, written straight to the folder.
const kept = (dir, id, screen, choices, verdict = null) =>
  put(
    dir,
    `${WAITING_FOLDER}/${id}.json`,
    `${JSON.stringify(
      {
        id,
        kind: "chosen",
        item: `chosen:${screen}`,
        choices: choices.map(([kind, mark]) => ({
          kind,
          what: `${kind} chosen alone`,
          where: "src/screens/Orders.tsx:1",
          basis: "no ledger says it",
          ...(mark === "quiet" ? { quiet: true } : mark ? { verdict: mark } : {}),
        })),
        chosen_on: verdict?.on ?? DAY,
        ...(verdict ? { by: OWNER, ...verdict } : {}),
      },
      null,
      2,
    )}\n`,
  );
// Five lists the owner took, each with one choice of components, on five days running.
const fiveTaken = (dir, kind = "components") => {
  for (let n = 1; n <= 5; n += 1) {
    kept(dir, `chosen-${BUILT}-${n}`, BUILT, [[kind, "agreed"]], {
      verdict: "taken",
      on: `2026-11-2${n}`,
    });
  }
};
// The structure ledger with a row for every entity for viewing, written from the repository's one
// question, and the order's own row for editing.
const SHARED_VIEW = [
  "version: 2",
  "rows:",
  '  - entity: "*"',
  "    task: view",
  "    surface: page",
  "    mode: read",
  '    decided: "«Lists are pages», 2026-12-01"',
  "  - entity: Order",
  "    task: edit",
  "    surface: dialog",
  "    mode: edit",
  `    screen: ${BUILT}`,
  "",
].join("\n");

// ---- criterion 10 --------------------------------------------------------------------------------

test("criterion 10: «nhận» writes verdict taken, every choice shown agreed, with the name, the day and the words", () => {
  const dir = sample();
  const { id } = declare(dir, PLANNED, choice("words"), choice("components"));
  const ran = answer(dir, `${id} nhận, gọn và đúng ý`);
  assert.notEqual(ran.status, 2, ran.stderr);
  const list = listOf(dir, id);
  assert.equal(list.verdict, "taken");
  assert.equal(list.by, OWNER);
  assert.equal(list.on, DAY);
  assert.equal(list.said, "gọn và đúng ý");
  assert.deepEqual(
    list.choices.map((one) => one.verdict),
    ["agreed", "agreed"],
  );
  // The English word and the sheet's own «keep» are the same verdict.
  for (const word of ["taken", "keep"]) {
    const other = sample();
    const made = declare(other, PLANNED, choice("words"));
    assert.notEqual(answer(other, `${made.id} ${word}`).status, 2, word);
    assert.equal(listOf(other, made.id).verdict, "taken", word);
    assert.equal(listOf(other, made.id).said, undefined, word);
  }
});

test("criterion 10: «chưa nhận» writes not-taken, the words as said, changed where the reading says, no-verdict elsewhere", () => {
  const dir = sample();
  const { id } = declare(dir, PLANNED, choice("words"), choice("components"), choice("other"));
  const ran = answer(
    dir,
    `${id} chưa nhận: ${WORDS}`,
    `${id} reading ${reading({ changed: [2], judgment: { id: "detail-on-the-right", layer: "patterns" } })}`,
  );
  assert.notEqual(ran.status, 2, ran.stderr);
  const list = listOf(dir, id);
  assert.equal(list.verdict, "not-taken");
  assert.equal(list.said, WORDS);
  assert.equal(list.by, OWNER);
  assert.equal(list.on, DAY);
  assert.deepEqual(
    list.choices.map((one) => one.verdict),
    ["no-verdict", "changed", "no-verdict"],
  );
});

test("criterion 10: «chưa nhận» with no words is refused, and nothing is written", () => {
  const dir = sample();
  const { id } = declare(dir, PLANNED, choice("words"));
  const before = written(dir);
  for (const lines of [
    [
      `${id} chưa nhận`,
      `${id} reading ${reading({ changed: [1], judgment: { id: "x", layer: "content" } })}`,
    ],
    [`${id} not-taken`],
    [`${id} refuse`],
  ]) {
    const ran = answer(dir, ...lines);
    assert.equal(ran.status, 2, `${lines.join(" | ")}\n${ran.stdout}`);
    assert.match(ran.stderr, /words|said/i, lines.join(" | "));
    assert.deepEqual(written(dir), before, lines.join(" | "));
  }
});

// Criterion 10 of spec 0024 as spec 0034, answer 3a, rewrites it: the refusals of a choice the list
// lacks and of a verdict already given are kept; «nhận: lời» with a reading writes its row.
test("spec 0034, criterion 4: a choice the reading names that the list lacks, and a verdict already given, are refused; «nhận: lời» with a reading writes its row", () => {
  const dir = sample();
  const { id } = declare(dir, PLANNED, choice("words"));
  const before = written(dir);
  const outside = answer(
    dir,
    `${id} chưa nhận: ${WORDS}`,
    `${id} reading ${reading({ changed: [3], judgment: { id: "x", layer: "content" } })}`,
  );
  assert.equal(outside.status, 2, outside.stdout);
  assert.deepEqual(written(dir), before);
  const withTaken = answer(
    dir,
    `${id} nhận: ${WORDS}`,
    `${id} reading ${reading({ changed: [1], judgment: { id: "x", layer: "content" } })}`,
  );
  assert.notEqual(withTaken.status, 2, withTaken.stderr);
  const list = listOf(dir, id);
  assert.equal(list.verdict, "taken");
  assert.equal(list.said, WORDS);
  assert.deepEqual(
    list.choices.map((one) => one.verdict),
    ["changed"],
  );
  const row = parseLedger(text(dir, "design/decisions.yaml")).find((one) => one.id === "x");
  assert.equal(row.source, `${WAITING_FOLDER}/${id}.json`);
  assert.equal(row.note, `answered by ${OWNER} on ${DAY}: «${WORDS}»`);
  const again = answer(dir, `${id} nhận`);
  assert.equal(again.status, 2, again.stdout);
  assert.match(again.stderr, new RegExp(`${id}.*${OWNER}.*${DAY}`));
});

test("spec 0034: a reading with «nhận» and no words, kept with «nhận», a choice both changed and kept, and praise of a what with a double quote are refused, and nothing is written", () => {
  const dir = sample();
  const { id } = declare(
    dir,
    PLANNED,
    choice("words"),
    choice("components", 'The badge says "Paid"'),
    choice("other"),
  );
  const before = written(dir);
  for (const [why, ...lines] of [
    [
      /takes the owner's words/,
      `${id} nhận`,
      `${id} reading ${reading({ changed: [1], judgment: { id: "x", layer: "content" } })}`,
    ],
    [
      /kept goes with «chưa nhận»/,
      `${id} nhận: ${WORDS}`,
      `${id} reading ${reading({ changed: [1], kept: [3], judgment: { id: "x", layer: "content" } })}`,
    ],
    [
      /in changed and in kept/,
      `${id} chưa nhận: ${WORDS}`,
      `${id} reading ${reading({ changed: [1], kept: [1], judgment: { id: "x", layer: "content" } })}`,
    ],
    [
      /double quote/,
      `${id} chưa nhận: ${WORDS}`,
      `${id} reading ${reading({ changed: [1], kept: [2], judgment: { id: "x", layer: "content" } })}`,
    ],
  ]) {
    const ran = answer(dir, ...lines);
    assert.equal(ran.status, 2, `${lines.join(" | ")}\n${ran.stdout}`);
    assert.match(ran.stderr, why, lines.join(" | "));
    assert.deepEqual(written(dir), before, lines.join(" | "));
  }
});

test("spec 0034: on a repository whose copy of the tool predates judged-list.mjs, a reading with «nhận» and a kept with «chưa nhận» are refused, naming the upgrade, and nothing is written", () => {
  const dir = sample();
  const copy = path.join(dir, "tools/design-assembly");
  cpSync(path.join(PLUGIN, "templates/tools/design-assembly"), copy, { recursive: true });
  rmSync(path.join(copy, "judged-list.mjs"));
  const { id } = declare(dir, PLANNED, choice("words"), choice("components"));
  const before = written(dir);
  for (const lines of [
    [
      `${id} nhận: ${WORDS}`,
      `${id} reading ${reading({ changed: [1], judgment: { id: "x", layer: "content" } })}`,
    ],
    [
      `${id} chưa nhận: ${WORDS}`,
      `${id} reading ${reading({ changed: [1], kept: [2], judgment: { id: "x", layer: "content" } })}`,
    ],
  ]) {
    const ran = answer(dir, ...lines);
    assert.equal(ran.status, 2, `${lines.join(" | ")}\n${ran.stdout}`);
    assert.match(ran.stderr, /bring the tool up with upgrade first/, lines.join(" | "));
    assert.deepEqual(written(dir), before, lines.join(" | "));
  }
  // A verdict of the shape before spec 0034 is still taken there.
  const ran = answer(
    dir,
    `${id} chưa nhận: ${WORDS}`,
    `${id} reading ${reading({ changed: [1], judgment: { id: "x", layer: "content" } })}`,
  );
  assert.notEqual(ran.status, 2, ran.stderr);
  assert.equal(listOf(dir, id).verdict, "not-taken");
});

test("criterion 10: «nhận» begins a verdict only alone or before «:» or «,»: «nhận xét: …» is no verdict and writes nothing", () => {
  const dir = sample();
  const { id } = declare(dir, PLANNED, choice("words"));
  const before = written(dir);
  for (const line of [`${id} nhận xét: Hàng này rộng quá`, `${id} taken aback by the badge`]) {
    const ran = answer(dir, line);
    assert.equal(ran.status, 2, `${line}\n${ran.stdout}`);
    assert.deepEqual(written(dir), before, line);
  }
  assert.notEqual(answer(dir, `${id} nhận, ${WORDS}`).status, 2);
  const taken = listOf(dir, id);
  assert.equal(taken.verdict, "taken");
  assert.equal(taken.said, WORDS);
});

// ---- criterion 11 --------------------------------------------------------------------------------

test("criterion 11: decide --json and status --json count each kind; five agreed running make components quiet, a change keeps words not", () => {
  const dir = sample();
  fiveTaken(dir);
  kept(dir, `chosen-${PLANNED}-1`, PLANNED, [["words", "changed"]], {
    verdict: "not-taken",
    said: WORDS,
    on: "2026-11-26",
  });
  const sheet = decide(dir, "--json");
  assert.notEqual(sheet.status, 2, sheet.stderr);
  const kinds = JSON.parse(sheet.stdout).choice_kinds;
  assert.deepEqual(kinds.components, { declared: 5, agreed: 5, changed: 0, quiet: true });
  assert.deepEqual(kinds.words, { declared: 1, agreed: 0, changed: 1, quiet: false });
  const status = node(STATUS, "--target", dir, "--json");
  assert.notEqual(status.status, 2, status.stderr);
  assert.deepEqual(JSON.parse(status.stdout).choice_kinds, kinds);
  // Four agreed are not five: not quiet yet.
  const four = sample();
  fiveTaken(four);
  kept(four, `chosen-${BUILT}-5`, BUILT, [["components"]]);
  const counted = JSON.parse(decide(four, "--json").stdout).choice_kinds.components;
  assert.deepEqual(counted, { declared: 5, agreed: 4, changed: 0, quiet: false });
});

test("criterion 11: a repository with no list has no count, as before", () => {
  const dir = sample();
  assert.equal(JSON.parse(decide(dir, "--json").stdout).choice_kinds, undefined);
  assert.equal(JSON.parse(node(STATUS, "--target", dir, "--json").stdout).choice_kinds, undefined);
});

// ---- criterion 12 --------------------------------------------------------------------------------

test("criterion 12: a choice of a quiet kind is still declared, marked quiet, kept off the sheet but counted, and «nhận» does not agree it", () => {
  const dir = sample();
  fiveTaken(dir);
  const quietWhat = "The row of a return uses the compact Badge";
  const made = declare(dir, PLANNED, choice("components", quietWhat), choice("words"));
  const list = listOf(dir, made.id);
  assert.equal(list.choices[0].quiet, true);
  assert.equal(list.choices[1].quiet, undefined);
  const sheet = decide(dir);
  assert.doesNotMatch(sheet.stdout, new RegExp(quietWhat));
  assert.match(sheet.stdout, /1 quiet/);
  const listed = JSON.parse(decide(dir, "--json").stdout).chosen_lists.find(
    (entry) => entry.id === made.id,
  );
  assert.equal(listed.quiet, 1);
  assert.notEqual(answer(dir, `${made.id} nhận`).status, 2);
  const taken = listOf(dir, made.id);
  assert.equal(taken.choices[0].verdict, undefined);
  assert.equal(taken.choices[1].verdict, "agreed");
  // Not seen, so not counted as agreed: components stays at five.
  const kinds = JSON.parse(decide(dir, "--json").stdout).choice_kinds;
  assert.equal(kinds.components.agreed, 5);
  assert.equal(kinds.components.declared, 6);
});

test("criterion 12: one change of a quiet kind ends its quiet at the next declaration", () => {
  const dir = sample();
  fiveTaken(dir);
  const made = declare(dir, PLANNED, choice("components"));
  assert.equal(listOf(dir, made.id).choices[0].quiet, true);
  const ran = answer(
    dir,
    `${made.id} chưa nhận: ${WORDS}`,
    `${made.id} reading ${reading({ changed: [1], judgment: { id: "detail-on-the-right", layer: "components" } })}`,
  );
  assert.notEqual(ran.status, 2, ran.stderr);
  assert.equal(listOf(dir, made.id).choices[0].verdict, "changed");
  assert.equal(JSON.parse(decide(dir, "--json").stdout).choice_kinds.components.quiet, false);
  const next = declare(dir, PLANNED, choice("components"));
  assert.equal(listOf(dir, next.id).choices[0].quiet, undefined);
});

test("criterion 12: other is never quiet", () => {
  const dir = sample();
  fiveTaken(dir, "other");
  assert.equal(JSON.parse(decide(dir, "--json").stdout).choice_kinds.other.quiet, false);
  const made = declare(dir, PLANNED, choice("other"));
  assert.equal(listOf(dir, made.id).choices[0].quiet, undefined);
});

test("criterion 12: quiet counts verdicts, not choices: one list with five choices of a kind, taken, is one verdict and not quiet", () => {
  const dir = sample();
  kept(dir, `chosen-${BUILT}-1`, BUILT, Array(5).fill(["components", "agreed"]), {
    verdict: "taken",
    on: "2026-11-21",
  });
  const kinds = JSON.parse(decide(dir, "--json").stdout).choice_kinds;
  assert.deepEqual(kinds.components, { declared: 5, agreed: 5, changed: 0, quiet: false });
  const made = declare(dir, PLANNED, choice("components"));
  assert.equal(listOf(dir, made.id).choices[0].quiet, undefined);
  // A list that changes one choice of a kind and leaves another with no verdict is one change.
  const mixed = sample();
  fiveTaken(mixed);
  kept(
    mixed,
    `chosen-${PLANNED}-1`,
    PLANNED,
    [
      ["components", "no-verdict"],
      ["components", "changed"],
    ],
    {
      verdict: "not-taken",
      said: WORDS,
      on: "2026-11-26",
    },
  );
  assert.equal(JSON.parse(decide(mixed, "--json").stdout).choice_kinds.components.quiet, false);
});

// ---- criterion 13 --------------------------------------------------------------------------------

test("criterion 13: words about the structure become the row for every entity, copied from the old row, the words and the day as decided", () => {
  const dir = sample({ "design/structure.yaml": SHARED_VIEW });
  const made = declare(dir, BUILT, choice("components"));
  const ran = answer(
    dir,
    `${made.id} chưa nhận: ${WORDS}`,
    `${made.id} reading ${reading({ changed: [], structure: { task: "view", surface: "panel" } })}`,
  );
  assert.notEqual(ran.status, 2, ran.stderr);
  const ledger = text(dir, "design/structure.yaml");
  assert.match(ledger, /entity: "\*"\n\s+task: view\n\s+surface: panel\n\s+mode: read/);
  assert.ok(ledger.includes(`«${WORDS}», ${DAY}`), ledger);
  assert.doesNotMatch(ledger, /Lists are pages/);
  // The order's own row is not touched.
  assert.match(ledger, /entity: Order\n\s+task: edit\n\s+surface: dialog/);
  // The next screen's brief gives the row as decided, with the words, and a reading to declare.
  const brief = JSON.parse(node(BRIEF, BUILT, "--target", dir, "--json").stdout);
  const layout = brief.slots.find((slot) => slot.id === "layout");
  assert.ok(
    layout.answer.some(
      (line) => /surface panel, mode read/.test(line.says) && line.says.includes(WORDS),
    ),
    JSON.stringify(layout.answer),
  );
  assert.equal(brief.readings.length, 1);
  assert.equal(brief.readings[0].said, WORDS);
  assert.equal(JSON.parse(brief.readings[0].choice).kind, "reading");
  assert.match(brief.readings[0].call, /--chosen --screen 'orders' --choice '\{"kind":"reading"/);
});

test("criterion 13: other words become a judgment the decision sheet reads as answered, and the brief gives it with the words", () => {
  const dir = sample();
  const made = declare(dir, PLANNED, choice("words"));
  const ran = answer(
    dir,
    `${made.id} chưa nhận: ${WORDS}`,
    `${made.id} reading ${reading({ changed: [1], judgment: { id: "detail-on-the-right", layer: "patterns" } })}`,
  );
  assert.notEqual(ran.status, 2, ran.stderr);
  const row = parseLedger(text(dir, "design/decisions.yaml")).find(
    (one) => one.id === "detail-on-the-right",
  );
  assert.equal(row.kind, "judgment");
  assert.equal(row.layer, "patterns");
  assert.equal(row.source, `${WAITING_FOLDER}/${made.id}.json`);
  assert.equal(row.note, `answered by ${OWNER} on ${DAY}: «${WORDS}»`);
  // The gate's decision-sheet line is green on it, as a judgment this branch writes.
  const held = sheetProblem({
    ledger: parseLedger(text(dir, "design/decisions.yaml")),
    branch: {
      base: "abc",
      main: "main",
      pages_added: [],
      colour: { base: null, now: null },
      judgments: ["detail-on-the-right"],
    },
    waiting: readWaiting(dir),
    blueprint: null,
    sources: {},
    tagged: [],
  });
  assert.equal(held, null);
  // The sheet reads it as answered, and takes no answer for it.
  const sheet = JSON.parse(decide(dir, "--json").stdout);
  assert.ok(sheet.answered.some((one) => one.id === "detail-on-the-right"));
  // The next screen's brief gives it among the rules, with the words, and a reading to declare.
  const brief = JSON.parse(node(BRIEF, BUILT, "--target", dir, "--json").stdout);
  const rules = brief.slots.find((slot) => slot.id === "rules");
  const line = rules.answer.find((one) => one.source.row === "detail-on-the-right");
  assert.ok(line, JSON.stringify(rules.answer));
  assert.ok(line.says.includes(WORDS), line.says);
  assert.equal(brief.readings.length, 1);
  assert.equal(JSON.parse(brief.readings[0].choice).kind, "reading");
  // Once a list declares the reading, the brief offers it no more.
  declare(dir, BUILT, brief.readings[0].choice);
  const later = JSON.parse(node(BRIEF, BUILT, "--target", dir, "--json").stdout);
  assert.equal(later.readings, undefined);
});

test("criterion 13: a reading that names no row, or a row the ledgers cannot take, is refused and writes nothing", () => {
  const dir = sample({ "design/structure.yaml": SHARED_VIEW });
  const made = declare(dir, BUILT, choice("components"));
  const before = written(dir);
  for (const data of [
    { changed: [] },
    { changed: [], structure: { task: "view", surface: "sideways" } },
    { changed: [], structure: { task: "fly", surface: "panel" } },
    { changed: [], judgment: { id: "labels", layer: "content" } },
    { changed: [], judgment: { id: "Not An Id", layer: "content" } },
    { changed: [], judgment: { id: "x", layer: "nowhere" } },
    {
      changed: [],
      structure: { task: "view", surface: "panel" },
      judgment: { id: "x", layer: "content" },
    },
  ]) {
    const ran = answer(
      dir,
      `${made.id} chưa nhận: ${WORDS}`,
      `${made.id} reading ${reading(data)}`,
    );
    assert.equal(ran.status, 2, `${JSON.stringify(data)}\n${ran.stdout}`);
    assert.deepEqual(written(dir), before, JSON.stringify(data));
  }
});

// ---- criterion 14 --------------------------------------------------------------------------------

test("criterion 14: with no word of the owner no row is written, from a recommendation or a declared list alike", () => {
  const dir = sample({ "design/structure.yaml": SHARED_VIEW });
  const before = {
    decisions: text(dir, "design/decisions.yaml"),
    structure: text(dir, "design/structure.yaml"),
  };
  declare(dir, BUILT, choice("components"), choice("words"));
  decide(dir);
  decide(dir, "--json");
  const made = declare(dir, PLANNED, choice("words"));
  // Taken: the owner gave no words that change anything, so no row.
  assert.notEqual(answer(dir, `${made.id} nhận`).status, 2);
  assert.deepEqual(
    {
      decisions: text(dir, "design/decisions.yaml"),
      structure: text(dir, "design/structure.yaml"),
    },
    before,
  );
  // A reading alone, with no verdict, is refused.
  const other = declare(dir, BUILT, choice("words"));
  const alone = answer(
    dir,
    `${other.id} reading ${reading({ changed: [], structure: { task: "view", surface: "panel" } })}`,
  );
  assert.equal(alone.status, 2, alone.stdout);
  assert.deepEqual(
    {
      decisions: text(dir, "design/decisions.yaml"),
      structure: text(dir, "design/structure.yaml"),
    },
    before,
  );
});

test("criterion 14: a row from a verdict is replaced by a later verdict, and not by the repository's question or the sheet", () => {
  const dir = sample({ "design/structure.yaml": SHARED_VIEW });
  const first = declare(dir, BUILT, choice("components"));
  answer(
    dir,
    `${first.id} chưa nhận: ${WORDS}`,
    `${first.id} reading ${reading({ changed: [], structure: { task: "view", surface: "panel" } })}`,
  );
  const ledger = text(dir, "design/structure.yaml");
  // The repository's one question writes no row over it.
  put(
    dir,
    `${WAITING_FOLDER}/screens-layout-repository.json`,
    `${JSON.stringify({ id: "screens-layout-repository", question: "Which layout?", recommendation: "page", basis: "b", hard_to_undo: true, item: "screens:layout:*", asked_on: DAY }, null, 2)}\n`,
  );
  const waited = node(RECORD, "--waiting", "screens-layout-repository", "--target", dir);
  assert.equal(waited.status, 2, waited.stdout);
  assert.equal(text(dir, "design/structure.yaml"), ledger);
  // A judgment from a verdict takes no answer on the sheet.
  const second = declare(dir, PLANNED, choice("words"));
  answer(
    dir,
    `${second.id} chưa nhận: Chữ rỗng phải nói bước kế tiếp`,
    `${second.id} reading ${reading({ changed: [1], judgment: { id: "empty-says-next", layer: "content" } })}`,
  );
  const changeIt = answer(dir, "empty-says-next bác");
  assert.equal(changeIt.status, 2, changeIt.stdout);
  // A later verdict replaces the row, with its own words.
  const third = declare(dir, BUILT, choice("components"));
  const later = "Xem một mục thì mở hộp thoại";
  answer(
    dir,
    `${third.id} chưa nhận: ${later}`,
    `${third.id} reading ${reading({ changed: [], structure: { task: "view", surface: "dialog" } })}`,
  );
  const now = text(dir, "design/structure.yaml");
  assert.match(now, /task: view\n\s+surface: dialog/);
  assert.ok(now.includes(`«${later}», ${DAY}`));
  assert.ok(!now.includes(WORDS));
});

// ---- criterion 15 --------------------------------------------------------------------------------

// The pages a browser opens: a list whose button opens a dialog or a panel with a way to close it.
const opener = (action, surface) => {
  const opened =
    surface === "dialog"
      ? '<div role="dialog" aria-label="Details"><p>Details</p><button>Close</button></div>'
      : '<aside aria-label="Details"><p>Details</p><button>Close</button></aside>';
  return `<!doctype html><html lang="en"><head><title>t</title></head><body><main><h1>List</h1><button data-model-action="${action}" onclick="this.insertAdjacentHTML('afterend', ${JSON.stringify(opened).replaceAll('"', "&quot;")})">Open</button></main></body></html>`;
};
const PAGES = {
  "/returns-dialog": opener("viewReturn", "dialog"),
  "/returns-panel": opener("viewReturn", "panel"),
  "/refunds-dialog": opener("viewRefund", "dialog"),
  "/refunds-panel": opener("viewRefund", "panel"),
};
// A page that keeps its surface in the document, hidden, and shows it on the press.
const revealer = (action, hiding) =>
  `<!doctype html><html lang="en"><head><title>t</title></head><body><main><h1>List</h1><button data-model-action="${action}" onclick="const d = document.getElementById('details'); d.hidden = false; d.style.visibility = 'visible'">Open</button></main><div id="details" role="dialog" aria-label="Details" ${hiding}><p>Details</p><button>Close</button></div></body></html>`;
PAGES["/returns-hidden-dialog"] = revealer("viewReturn", "hidden");
PAGES["/returns-invisible-dialog"] = revealer("viewReturn", 'style="visibility: hidden"');
let server;
let base;
let launched;
before(async () => {
  server = createServer((request, response) => {
    const body = PAGES[new URL(request.url, "http://x").pathname];
    response.writeHead(body ? 200 : 404, { "content-type": "text/html; charset=utf-8" });
    response.end(body ?? "");
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  base = `http://127.0.0.1:${server.address().port}`;
  launched = await browser.launch(require);
});
after(async () => {
  await launched?.close();
  await new Promise((done) => server.close(done));
});

// A repository whose structure ledger puts viewing a return on a panel and viewing a refund in a
// dialog, each opened from a button on the screen.
const STRUCTURE = [
  "version: 1",
  "rows:",
  "  - entity: Return",
  "    task: view",
  "    actions: [viewReturn]",
  "    surface: panel",
  "    mode: read",
  "    entry: [screen]",
  "  - entity: Refund",
  "    task: view",
  "    actions: [viewRefund]",
  "    surface: dialog",
  "    mode: read",
  "",
].join("\n");

async function checked(route) {
  const dir = sample({ "design/structure.yaml": STRUCTURE });
  const screen = { id: route.slice(1), route };
  const plan = rulesPlanOf(dir, [{ id: screen.id, path: route }]);
  const context = await launched.newContext({ baseURL: base });
  try {
    return await checkRulesScreen(await context.newPage(), screen, plan);
  } finally {
    await context.close();
  }
}

test("criterion 15: pressing a task's entry that opens a dialog where the row says panel is red, and a panel where it says dialog", async () => {
  const wrongDialog = await checked("/returns-dialog");
  assert.equal(wrongDialog.problems.length, 1, wrongDialog.problems.join("\n"));
  assert.match(wrongDialog.problems[0], /«Open».*viewReturn.*dialog.*panel.*Return × view/);
  const wrongPanel = await checked("/refunds-panel");
  assert.equal(wrongPanel.problems.length, 1, wrongPanel.problems.join("\n"));
  assert.match(wrongPanel.problems[0], /«Open».*viewRefund.*panel.*dialog.*Refund × view/);
});

test("criterion 15: a surface always in the page, hidden until the press shows it, is read as opened", async () => {
  for (const route of ["/returns-hidden-dialog", "/returns-invisible-dialog"]) {
    const said = await checked(route);
    assert.equal(said.problems.length, 1, `${route}\n${said.problems.join("\n")}`);
    assert.match(said.problems[0], /«Open».*viewReturn.*dialog.*panel.*Return × view/, route);
  }
});

test("criterion 15: a screen that opens what its row says is green", async () => {
  assert.deepEqual((await checked("/returns-panel")).problems, []);
  assert.deepEqual((await checked("/refunds-dialog")).problems, []);
});

test("criterion 15: what a press opens is read for its way back too", async () => {
  const dir = sample({ "design/structure.yaml": STRUCTURE });
  PAGES["/no-way-out"] = opener("viewReturn", "panel").replace("<button>Close</button>", "");
  const plan = rulesPlanOf(dir, [{ id: "no-way-out", path: "/no-way-out" }]);
  const context = await launched.newContext({ baseURL: base });
  try {
    const said = await checkRulesScreen(
      await context.newPage(),
      { id: "no-way-out", route: "/no-way-out" },
      plan,
    );
    assert.equal(said.problems.length, 1, said.problems.join("\n"));
    assert.match(said.problems[0], /^way-back: on no-way-out .*panel/);
  } finally {
    await context.close();
  }
});

test("criterion 15: checks.md, the limit and the browser test say the press is read", () => {
  const checks = readFileSync(path.join(PLUGIN, "references/checks.md"), "utf8");
  assert.doesNotMatch(checks, /a dialog or panel that opens only after a press;/);
  assert.match(checks, /presses the button that opens/);
  assert.match(checks, /runs the real button/);
  const release = JSON.parse(
    readFileSync(path.join(PLUGIN, "references/releases.json"), "utf8"),
  ).releases.find((one) => one.version === "0.117.0");
  assert.match(release.note, /presses/);
  assert.match(release.note, /structure row/);
  const limit = JSON.parse(
    readFileSync(path.join(PLUGIN, "references/limits.json"), "utf8"),
  ).limits.find((one) => one.id === "structure-rules-record-pages-not-read");
  assert.match(limit.note, /press/);
  assert.doesNotMatch(limit.note, /\b20\d\d-\d\d-\d\d\b/);
  const spec = readFileSync(
    path.join(PLUGIN, "templates/owned/structure-rules.spec.ts.template"),
    "utf8",
  );
  assert.match(spec, /surface the structure\s+(\/\/\s+)?ledger decides/);
});

// ---- criterion 16 --------------------------------------------------------------------------------

test("criterion 16, regression: upgrading a repository with no list and no row from a verdict turns no line of the gate red", () => {
  const dir = adopted();
  const reds = () =>
    gate(dir)
      .stdout.split("\n")
      .filter((line) => /✗|fail|red/i.test(line));
  const before = reds();
  assert.equal(gate(dir).status, 0, gate(dir).stdout);
  const ran = command("upgrade.mjs", ["--target", dir], listIn());
  assert.notEqual(ran.status, 2, ran.stderr);
  assert.deepEqual(reds(), before);
  assert.equal(gate(dir).status, 0, `${gate(dir).stdout}${gate(dir).stderr}`);
});

test("criterion 16, regression: a list declared before verdicts reads as it did, with no verdict and no count of agreement", () => {
  const dir = sample();
  kept(dir, `chosen-${PLANNED}-1`, PLANNED, [["words"]]);
  const list = readWaiting(dir);
  assert.equal(list.chosen.length, 1);
  assert.equal(list.chosen[0].verdict, undefined);
  const kinds = JSON.parse(decide(dir, "--json").stdout).choice_kinds;
  assert.deepEqual(kinds.words, { declared: 1, agreed: 0, changed: 0, quiet: false });
});

// ---- criterion 17 --------------------------------------------------------------------------------

test("criterion 17, regression: structure-record --said writes the row for every entity as before, same flags and same JSON", () => {
  const dir = sample({ "design/structure.yaml": SHARED_VIEW });
  // The usage gained --on (spec 0029), which no older call gives: every old call reads as before.
  const help = node(RECORD, "--help");
  assert.equal(
    help.stdout,
    'Usage: structure-record.mjs --entity NAME --task TASK --surface SURFACE --mode MODE [--pattern NAME] [--then THEN] [--save SAVE] [--entry PLACE,...] [--screen ID] [--keys key=spelling,...] --said "<words>" [--on YYYY-MM-DD] [--json] [--target DIR]\n   or: structure-record.mjs --waiting ID [--keys key=spelling,...] [--json] [--target DIR]\n--said takes the next argument as the words said, even when it starts with --\n',
  );
  const ran = node(
    RECORD,
    "--entity",
    "*",
    "--task",
    "view",
    "--surface",
    "panel",
    "--mode",
    "read",
    "--said",
    WORDS,
    "--json",
    "--target",
    dir,
  );
  assert.equal(ran.status, 0, ran.stderr);
  const result = JSON.parse(ran.stdout);
  assert.deepEqual(Object.keys(result), ["version", "file", "row", "replaced"]);
  assert.equal(result.version, 2);
  assert.equal(result.file, "design/structure.yaml");
  assert.equal(result.replaced, 1);
  assert.equal(result.row.entity, "*");
  assert.match(result.row.decided, new RegExp(`^«${WORDS}», \\d{4}-\\d{2}-\\d{2}$`));
  assert.match(text(dir, "design/structure.yaml"), /^version: 2\n/);
  const refused = node(
    RECORD,
    "--entity",
    "*",
    "--task",
    "view",
    "--surface",
    "panel",
    "--mode",
    "read",
    "--target",
    dir,
  );
  assert.equal(refused.status, 2);
});
