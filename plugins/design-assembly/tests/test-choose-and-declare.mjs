// Choose and declare (spec 0024, item 22.2, criteria 1–8). A builder asks before it builds only
// what is hard to undo by a closed list, or where two decided sources say two things; anything
// else it chooses, builds on, and declares in a list of the waiting list, `chosen-<screen>-<n>`,
// which is no question and stops nothing. The gate asks for that list on a branch that adds or
// changes a screen. A command that queues through queue.mjs asks as before, the owner's calls stop
// the builder as before, and an easy question that waits already is read and answered as before.
// Every test runs on a throwaway repository; nothing calls a model or the network.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { rulesPage } from "../scripts/apply.mjs";
import { askAll } from "../scripts/queue.mjs";
import { readState, runChecks } from "../templates/tools/design-assembly/check.mjs";
import { sheetProblem, wallProblem } from "../templates/tools/design-assembly/owner-calls.mjs";
import {
  filedMark,
  readWaiting,
  WAITING_FOLDER,
} from "../templates/tools/design-assembly/waiting.mjs";
import {
  branchRepository,
  briefRepository,
  commitAll,
  DROPS,
  FILES,
  git,
  PLANNED,
} from "./helpers/brief-repo.mjs";
import { adopted, cleanup, gate, listIn, run as command } from "./helpers/core-family.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DECIDE = path.join(PLUGIN, "scripts/decide.mjs");
const BRIEF = path.join(PLUGIN, "scripts/brief.mjs");
const DAY = "2026-12-02";
const RULES = ".claude/rules/design-assembly.md";

const removals = [];
after(() => {
  removals.forEach((remove) => remove());
  cleanup();
});
const sample = (change, make = briefRepository) => {
  const made = make(change);
  removals.push(made.remove);
  return made.dir;
};
const node = (script, ...args) => spawnSync(execPath, [script, ...args], { encoding: "utf8" });
const decide = (dir, ...args) => node(DECIDE, "--target", dir, ...args);
const QUESTION = ["--ask", "Which way?", "--recommend", "This way", "--because", "it is shorter"];
const waitingFiles = (dir) =>
  existsSync(path.join(dir, WAITING_FOLDER)) ? readdirSync(path.join(dir, WAITING_FOLDER)) : [];
const fileOf = (dir, name) =>
  JSON.parse(readFileSync(path.join(dir, WAITING_FOLDER, name), "utf8"));
const put = (dir, file, text) => {
  mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  writeFileSync(path.join(dir, file), text);
};
const choice = (kind, more = {}) =>
  JSON.stringify({
    kind,
    what: "The empty list says «No returns yet»",
    where: "src/screens/Returns.tsx:12",
    basis: "the words ledger has no line for an empty list of returns",
    ...more,
  });
// What the sheet says and how it ends with nothing asked or declared: the sample has calls of its
// own that wait, so a list changes neither.
const sheetOf = (dir) => {
  const ran = decide(dir, "--json");
  return { status: ran.status, questions: JSON.parse(ran.stdout).questions };
};
const firstDecision = (dir) =>
  /- id: (\S+)/.exec(readFileSync(path.join(dir, "design/decisions.yaml"), "utf8"))[1];

// ---- criterion 1 ---------------------------------------------------------------------------------

test("criterion 1: --ask --easy-to-undo with no --conflict is refused, writes nothing and names --chosen", () => {
  const dir = sample();
  const ran = decide(dir, ...QUESTION, "--easy-to-undo", "--item", `screen:${PLANNED}:navigation`);
  assert.equal(ran.status, 2, ran.stdout);
  assert.match(ran.stderr, /--chosen/);
  assert.deepEqual(waitingFiles(dir), []);
});

test("criterion 1: a command that queues through queue.mjs still writes an easy question", () => {
  const dir = sample();
  const { files, queued } = askAll(
    dir,
    [
      {
        question: "Take the table of the outside source in?",
        recommendation: "Take it",
        basis: "it answers the need",
        hard_to_undo: false,
        id: "intake-table",
      },
    ],
    { on: DAY, who: "intake" },
  );
  assert.equal(queued[0].id, "intake-table");
  assert.equal(JSON.parse(files[`${WAITING_FOLDER}/intake-table.json`]).hard_to_undo, false);
});

// ---- criterion 2 ---------------------------------------------------------------------------------

test("criterion 2: --hard-to-undo about an item outside the closed list is refused the same way", () => {
  for (const item of [`screen:${PLANNED}:navigation`, "screens:principles", "decision:density"]) {
    const dir = sample();
    const ran = decide(dir, ...QUESTION, "--hard-to-undo", "--item", item);
    assert.equal(ran.status, 2, `${item}\n${ran.stdout}`);
    assert.match(ran.stderr, /--chosen/, item);
    assert.deepEqual(waitingFiles(dir), [], item);
  }
});

test("criterion 2: --hard-to-undo about an item of the closed list is written as before", () => {
  for (const item of [
    "screens:layout:*",
    "screens:layout:Order.create",
    "pattern:wizard",
    "source-color:#112233",
    "logo:main-mark",
    "icon-set:outline",
  ]) {
    const dir = sample();
    const ran = decide(dir, ...QUESTION, "--hard-to-undo", "--item", item, "--on", DAY, "--json");
    assert.equal(ran.status, 1, `${item}\n${ran.stderr}`);
    const [name] = waitingFiles(dir);
    const row = fileOf(dir, name);
    assert.equal(row.item, item);
    assert.equal(row.hard_to_undo, true);
  }
});

test("criterion 2: --hard-to-undo with no --item is refused and names the item to give", () => {
  const dir = sample();
  const ran = decide(dir, ...QUESTION, "--hard-to-undo");
  assert.equal(ran.status, 2, ran.stdout);
  assert.match(ran.stderr, /--item/);
  assert.match(ran.stderr, /screens:layout:/);
  assert.deepEqual(waitingFiles(dir), []);
});

test("criterion 2: a change to what the main branch's data model has is asked; an addition is refused", () => {
  const dir = sample({}, branchRepository);
  // cancelOrder is an action of the main branch; Return and refundOrder are in no model yet.
  const changing = decide(
    dir,
    ...QUESTION,
    "--hard-to-undo",
    "--item",
    "screens:model-changes:cancelOrder",
    "--on",
    DAY,
  );
  assert.equal(changing.status, 1, changing.stderr);
  assert.equal(waitingFiles(dir).length, 1);
  const adding = decide(
    dir,
    ...QUESTION,
    "--hard-to-undo",
    "--item",
    "screens:model-changes:Return+refundOrder",
  );
  assert.equal(adding.status, 2, adding.stdout);
  assert.match(adding.stderr, /--chosen/);
  assert.equal(waitingFiles(dir).length, 1);
});

// ---- criterion 3 ---------------------------------------------------------------------------------

test("criterion 3: two decided sources that conflict are asked, easy or hard to undo, with both named", () => {
  for (const flag of ["--easy-to-undo", "--hard-to-undo"]) {
    const dir = sample();
    const sources = [`decision:${firstDecision(dir)}`, `${RULES}:1`];
    const ran = decide(
      dir,
      ...QUESTION,
      flag,
      "--conflict",
      sources[0],
      "--conflict",
      sources[1],
      "--on",
      DAY,
      "--json",
    );
    assert.equal(ran.status, 1, ran.stderr);
    const result = JSON.parse(ran.stdout);
    const row = fileOf(dir, `${result.asked.id}.json`);
    assert.deepEqual(row.conflict, sources);
    assert.equal(row.hard_to_undo, flag === "--hard-to-undo");
    // Between two decided things a builder does not choose.
    assert.equal(result.asked.may_go_on, false);
  }
});

test("criterion 3: an answer of the owner is a source too", () => {
  const dir = sample();
  put(
    dir,
    `${WAITING_FOLDER}/money-unit.json`,
    `${JSON.stringify({ id: "money-unit", question: "Which unit?", answer: "keep", by: "Owner", on: DAY })}\n`,
  );
  const ran = decide(
    dir,
    ...QUESTION,
    "--easy-to-undo",
    "--conflict",
    "answer:money-unit",
    "--conflict",
    `${RULES}:1`,
  );
  assert.equal(ran.status, 1, ran.stderr);
});

test("criterion 3: a source that points at nothing real, or one source alone, is refused", () => {
  for (const sources of [
    ["decision:no-such-row", `${RULES}:1`],
    ["answer:no-such-question", `${RULES}:1`],
    [`${RULES}:99999`, "decision:no-such-row"],
    ["no/such/file.md:3", `${RULES}:1`],
    [`${RULES}:1`],
    [`${RULES}:1`, `${RULES}:1`],
  ]) {
    const dir = sample();
    const ran = decide(
      dir,
      ...QUESTION,
      "--easy-to-undo",
      ...sources.flatMap((source) => ["--conflict", source]),
    );
    assert.equal(ran.status, 2, `${sources.join(" ")}\n${ran.stdout}`);
    assert.deepEqual(waitingFiles(dir), [], sources.join(" "));
  }
});

// ---- criterion 4 ---------------------------------------------------------------------------------

test("criterion 4: --chosen writes one new list, chosen-<screen>-<n>, and never over one that is there", () => {
  const dir = sample();
  const plain = sheetOf(dir);
  const first = decide(
    dir,
    "--chosen",
    "--screen",
    PLANNED,
    "--choice",
    choice("words"),
    "--choice",
    choice("other", { what: "The table sorts by day, newest first" }),
    "--on",
    DAY,
    "--json",
  );
  // A list is no question: nothing more waits on the owner because of it.
  assert.equal(first.status, plain.status, first.stderr);
  assert.deepEqual(waitingFiles(dir), [`chosen-${PLANNED}-1.json`]);
  const row = fileOf(dir, `chosen-${PLANNED}-1.json`);
  assert.equal(row.id, `chosen-${PLANNED}-1`);
  assert.equal(row.kind, "chosen");
  assert.equal(row.item, `chosen:${PLANNED}`);
  assert.equal(row.choices.length, 2);
  for (const entry of row.choices) {
    assert.deepEqual(Object.keys(entry).sort(), ["basis", "kind", "what", "where"]);
  }
  const result = JSON.parse(first.stdout);
  assert.deepEqual(result.questions, plain.questions);
  assert.equal(result.chosen.file, `${WAITING_FOLDER}/chosen-${PLANNED}-1.json`);

  const before = readFileSync(path.join(dir, WAITING_FOLDER, `chosen-${PLANNED}-1.json`), "utf8");
  const second = decide(dir, "--chosen", "--screen", PLANNED, "--choice", choice("states"));
  assert.equal(second.status, plain.status, second.stderr);
  assert.deepEqual(waitingFiles(dir), [`chosen-${PLANNED}-1.json`, `chosen-${PLANNED}-2.json`]);
  assert.equal(
    readFileSync(path.join(dir, WAITING_FOLDER, `chosen-${PLANNED}-1.json`), "utf8"),
    before,
  );
  // The waiting list still reads, and gives the lists apart from the questions.
  const list = readWaiting(dir);
  assert.deepEqual(list.rows, []);
  assert.deepEqual(
    list.chosen.map((entry) => entry.id),
    [`chosen-${PLANNED}-1`, `chosen-${PLANNED}-2`],
  );
});

test("criterion 4: a kind outside the closed list, a choice not whole, or a screen the ledger lacks is refused", () => {
  for (const args of [
    ["--screen", PLANNED, "--choice", choice("layout")],
    ["--screen", PLANNED, "--choice", choice("colour")],
    ["--screen", PLANNED, "--choice", JSON.stringify({ kind: "words", what: "Only this" })],
    ["--screen", PLANNED, "--choice", "not json"],
    ["--screen", "no-such-screen", "--choice", choice("words")],
    ["--choice", choice("words")],
  ]) {
    const dir = sample();
    const ran = decide(dir, "--chosen", ...args);
    assert.equal(ran.status, 2, `${args.join(" ")}\n${ran.stdout}`);
    assert.deepEqual(waitingFiles(dir), [], args.join(" "));
  }
});

test("criterion 4: an empty list is a list, and says that nothing was chosen alone", () => {
  const dir = sample();
  const ran = decide(dir, "--chosen", "--screen", PLANNED, "--on", DAY);
  assert.equal(ran.status, sheetOf(dir).status, ran.stderr);
  assert.match(ran.stdout, /nothing chosen alone/);
  assert.deepEqual(fileOf(dir, `chosen-${PLANNED}-1.json`).choices, []);
});

// ---- criterion 5 ---------------------------------------------------------------------------------

test("criterion 5: brief --queue asks the open layout and none of principles, touched-screens, model-changes", () => {
  const dir = sample({ ...DROPS.principles, ...DROPS.layout });
  const shown = node(BRIEF, PLANNED, "--target", dir, "--json");
  const before = JSON.parse(shown.stdout);
  const open = Object.fromEntries(before.open.map((slot) => [slot.id, slot]));
  for (const id of ["principles", "touched-screens", "model-changes"]) {
    assert.ok(open[id], `${id} is open on the sample`);
    assert.equal(open[id].call, undefined, id);
    assert.match(open[id].chosen, /decide\.mjs' --target '.+' --chosen --screen 'returns'/, id);
    assert.ok(open[id].chosen.includes(`"kind":"${id}"`), open[id].chosen);
  }
  assert.match(open.layout.call, /--ask .+ --hard-to-undo --item 'screens:layout:/);
  assert.doesNotMatch(node(BRIEF, PLANNED, "--target", dir).stdout, /--easy-to-undo/);

  const queued = node(BRIEF, PLANNED, "--target", dir, "--queue", "--json");
  assert.equal(queued.status, 1, queued.stderr);
  const items = waitingFiles(dir).map((name) => fileOf(dir, name).item);
  assert.equal(items.length, 1, items.join(", "));
  assert.match(items[0], /^screens:layout:/);
  const after = JSON.parse(queued.stdout);
  assert.deepEqual(
    after.asked.map((slot) => slot.id),
    ["layout"],
  );
  for (const id of ["principles", "touched-screens", "model-changes"]) {
    assert.ok(
      after.open.some((slot) => slot.id === id && slot.chosen),
      id,
    );
  }
});

// ---- criterion 6 ---------------------------------------------------------------------------------

test("criterion 6: the rules page says choose and declare, gives the --chosen call, and no easy --ask", () => {
  const page = rulesPage({ "decision-sheet": [{ kind: "decision-sheet" }] }, () => false);
  assert.match(page, /decide --chosen --screen/);
  assert.match(page, /choose/i);
  assert.match(page, /declare/i);
  assert.doesNotMatch(page, /--easy-to-undo/);
  assert.match(page, /--hard-to-undo/);
  assert.match(page, /--conflict/);
});

// ---- criterion 7 ---------------------------------------------------------------------------------

const CHECK = { kind: "decision-sheet", blueprint: "design/blueprint.json", sources: "src" };
const branch = (more = {}) => ({
  base: "abc",
  main: "main",
  pages_added: [],
  colour: { base: null, now: null },
  judgments: [],
  ...more,
});
// A list as decide files it, with the mark of the plugin (item 26.8).
const list = (screen, n = 1, choices = []) => {
  const row = {
    id: `chosen-${screen}-${n}`,
    kind: "chosen",
    item: `chosen:${screen}`,
    choices,
    chosen_on: DAY,
  };
  return { ...row, filed: filedMark(row) };
};

test("criterion 7: a branch that adds or changes a screen with no list of its own is red, naming the screen and --chosen", () => {
  const given = (waiting, more) =>
    sheetProblem({
      ledger: [],
      branch: branch({ screens_touched: ["returns"], lists_before: [], ...more }),
      waiting,
      blueprint: null,
      sources: {},
      tagged: [],
    });
  const red = given({ rows: [], chosen: [] });
  assert.match(red, /returns/);
  assert.match(red, /decide --chosen --screen returns/);
  assert.equal(given({ rows: [], chosen: [list("returns")] }), null);
  // A list of another screen, or one the main branch had already, is not this build's.
  assert.match(given({ rows: [], chosen: [list("orders")] }), /returns/);
  assert.match(
    given({ rows: [], chosen: [list("returns")] }, { lists_before: ["chosen-returns-1"] }),
    /returns/,
  );
  // A branch that touches no screen owes no list.
  assert.equal(
    sheetProblem({
      ledger: [],
      branch: branch({ screens_touched: [], lists_before: [] }),
      waiting: { rows: [], chosen: [] },
      blueprint: null,
      sources: {},
      tagged: [],
    }),
    null,
  );
});

test("criterion 7 in a repository: red until the list is declared, even an empty one", () => {
  const dir = sample(
    { "design/theme.json": `${JSON.stringify({ checks: { "decision-sheet": [CHECK] } })}\n` },
    branchRepository,
  );
  const held = () => runChecks(readState(dir)).find((item) => item.id === "decision-sheet");
  assert.equal(held().problem, null);
  // The branch adds the planned screen to the ledger of screens.
  put(dir, "design/screens.yaml", FILES["design/screens.yaml"]);
  const red = held().problem;
  assert.match(red, new RegExp(`${PLANNED}.*decide --chosen --screen ${PLANNED}`));
  assert.doesNotMatch(red, /orders/);
  assert.notEqual(decide(dir, "--chosen", "--screen", PLANNED).status, 2);
  assert.equal(held().problem, null);
  // Merged, a later branch that changes the row owes a list of its own.
  commitAll(dir, "The returns screen");
  git(dir, "checkout", "--quiet", "main");
  git(dir, "merge", "--quiet", "--ff-only", "work");
  git(dir, "checkout", "--quiet", "-b", "later");
  assert.equal(held().problem, null);
  put(
    dir,
    "design/screens.yaml",
    FILES["design/screens.yaml"].replace(`route: /${PLANNED}`, `route: /${PLANNED}-desk`),
  );
  assert.notEqual(
    FILES["design/screens.yaml"],
    readFileSync(path.join(dir, "design/screens.yaml"), "utf8"),
  );
  assert.match(held().problem, new RegExp(`decide --chosen --screen ${PLANNED}`));
  // The same empty list as the merged branch declared is a list of this branch, not one kept from
  // before (spec 0032, criterion 7 reuses only a list this branch added).
  const again = decide(dir, "--chosen", "--screen", PLANNED, "--json");
  assert.notEqual(again.status, 2, again.stderr);
  assert.notEqual(JSON.parse(again.stdout).chosen.kept, true);
  assert.equal(held().problem, null);
  assert.notEqual(
    decide(dir, "--chosen", "--screen", PLANNED, "--choice", choice("words")).status,
    2,
  );
  assert.equal(held().problem, null);
});

test("criterion 7, regression: adopting again and upgrading turn no line of the gate red", () => {
  const dir = adopted();
  const reds = () =>
    gate(dir)
      .stdout.split("\n")
      .filter((line) => /--chosen/.test(line));
  assert.deepEqual(reds(), []);
  const lists = listIn();
  for (const script of ["adopt.mjs", "upgrade.mjs"]) {
    const ran = command(script, ["--target", dir], lists);
    assert.notEqual(ran.status, 2, `${script}: ${ran.stderr}`);
    assert.deepEqual(reds(), [], script);
    assert.equal(gate(dir).status, 0, `${script}: ${gate(dir).stdout}${gate(dir).stderr}`);
  }
});

// ---- criterion 8 ---------------------------------------------------------------------------------

test("criterion 8, regression: an owner's call stops the builder, and the wall is red until that item is kept", () => {
  for (const item of [
    "pattern:wizard",
    "source-color:#112233",
    "logo:main-mark",
    "icon-set:outline",
  ]) {
    const dir = sample();
    const ran = decide(dir, ...QUESTION, "--hard-to-undo", "--item", item, "--on", DAY, "--json");
    assert.equal(ran.status, 1, ran.stderr);
    const result = JSON.parse(ran.stdout);
    assert.equal(result.asked.may_go_on, false, item);
  }
  const adds = branch({ pages_added: ["wizard"] });
  const asked = { id: "pattern-wizard", question: "A wizard?", item: "pattern:wizard" };
  assert.match(wallProblem({ branch: adds, waiting: { rows: [] } }), /wizard/);
  assert.match(wallProblem({ branch: adds, waiting: { rows: [asked] } }), /wizard/);
  const other = { ...asked, item: "pattern:board", answer: "keep", by: "Owner", on: DAY };
  assert.match(wallProblem({ branch: adds, waiting: { rows: [other] } }), /wizard/);
  const kept = { ...asked, answer: "keep", by: "Owner", on: DAY };
  assert.equal(wallProblem({ branch: adds, waiting: { rows: [kept] } }), null);
});

test("criterion 8, regression: an easy question that waits already is read and answered as before", () => {
  const dir = sample();
  const plain = sheetOf(dir);
  const waits = {
    id: `screen-${PLANNED}-navigation`,
    question: "Where does it go in the menu?",
    recommendation: "Last",
    basis: "the order as it stands",
    hard_to_undo: false,
    item: `screen:${PLANNED}:navigation`,
    asked_on: "2026-11-30",
  };
  put(dir, `${WAITING_FOLDER}/${waits.id}.json`, `${JSON.stringify(waits, null, 2)}\n`);
  const read = decide(dir, "--json");
  assert.equal(read.status, 1, read.stderr);
  const question = JSON.parse(read.stdout).questions.find((entry) => entry.id === waits.id);
  assert.ok(question, read.stdout);
  assert.equal(question.hard_to_undo, false);
  // The brief reads it as asked, and the builder goes on with its recommendation.
  const brief = JSON.parse(node(BRIEF, PLANNED, "--target", dir, "--json").stdout);
  assert.equal(brief.slots.find((slot) => slot.id === "navigation").state, "asked");
  const answers = path.join(dir, "answers.txt");
  writeFileSync(answers, `${waits.id} keep\n`);
  const answered = decide(dir, "--answers", answers, "--by", "Owner", "--on", DAY, "--json");
  assert.equal(answered.status, plain.status, answered.stderr);
  assert.equal(fileOf(dir, `${waits.id}.json`).answer, "keep");
});

// Criterion 9 (answer 6a): the gate holds the three machine counts on what this branch builds.
const SCREENS_YAML = [
  "version: 1",
  "screens:",
  "  - id: returns",
  "    route: /returns",
  "    title: Returns",
  "    family: null",
  "    status: built",
  "    states: [ready, empty, no-results]",
].join("\n");
const counted = (more = {}) =>
  sheetProblem({
    ledger: [],
    branch: branch({
      screens_touched: ["returns"],
      lists_before: [],
      sources_changed: [],
      ...more.branch,
    }),
    waiting: { rows: [], chosen: [list("returns")] },
    blueprint: null,
    sources: more.sources ?? {},
    tagged: [],
    registry: more.registry ?? JSON.stringify({ components: [{ name: "Button" }] }),
    behaviors:
      more.behaviors ??
      "- Empty: the list is empty, say so and offer the next step.\n- When no-results, show the search words.\n",
    screens: more.screens ?? SCREENS_YAML,
  });

test("criterion 9: a colour code inside style={{…}} on a file this branch writes is red with its file and line", () => {
  const sources = {
    "src/pages/Returns.tsx":
      'export function Returns() {\n  return <div style={{ color: "#ff0000" }} />;\n}\n',
  };
  const red = counted({ sources, branch: { sources_changed: ["src/pages/Returns.tsx"] } });
  assert.match(red, /src\/pages\/Returns\.tsx:2: a colour code inside style=\{\{…\}\}: #ff0000/);
  // The same file the branch does not write is not this branch's.
  assert.equal(counted({ sources }), null);
});

test("criterion 9: a component of the library the component ledger lacks is red with its file and line", () => {
  const sources = {
    "src/components/ui/Chip.tsx": "export function Chip() { return null; }\n",
    "src/pages/Returns.tsx":
      'import { Chip } from "@/components/ui/Chip";\nexport const Returns = () => <Chip />;\n',
  };
  const red = counted({ sources, branch: { sources_changed: ["src/pages/Returns.tsx"] } });
  assert.match(
    red,
    /src\/pages\/Returns\.tsx:2: Chip is a component of the library the component ledger does not have/,
  );
  const known = JSON.stringify({ components: [{ name: "Chip" }] });
  assert.equal(
    counted({ sources, registry: known, branch: { sources_changed: ["src/pages/Returns.tsx"] } }),
    null,
  );
});

test("criterion 9: a state of the ledger of screens the behaviours page does not tell is red; told without brackets is green", () => {
  // The sample screen tells its states in plain list lines, with no brackets: green.
  assert.equal(counted(), null);
  const red = counted({ behaviors: "- **Empty (empty):** say so.\n" });
  assert.match(
    red,
    /design\/screens\.yaml:8: state no-results of screen returns is not told in design\/behaviors\.md/,
  );
  assert.doesNotMatch(red, /state empty /);
  // A screen this branch does not touch is not counted.
  assert.equal(counted({ behaviors: "", branch: { screens_touched: [] } }), null);
});

test("criterion 9, after review: a tag that ends its line, a named export list, and a quoted screen id are all read", () => {
  const changed = { branch: { sources_changed: ["src/pages/Returns.tsx"] } };
  // A tag whose name ends the line, its props on the lines below.
  const page = 'export const Returns = () => (\n  <Chip\n    tone="neutral"\n  />\n);\n';
  const lastOnLine = counted({
    ...changed,
    sources: {
      "src/components/ui/Chip.tsx": "export function Chip() { return null; }\n",
      "src/pages/Returns.tsx": page,
    },
  });
  assert.match(lastOnLine, /src\/pages\/Returns\.tsx:2: Chip is a component of the library/);
  // A library file that exports through a list at its end, renamed or not.
  for (const library of [
    "function Chip() { return null; }\nexport { Chip };\n",
    "function Inner() { return null; }\nexport { Button, Inner as Chip };\n",
  ]) {
    const red = counted({
      ...changed,
      sources: { "src/components/ui/Chip.tsx": library, "src/pages/Returns.tsx": page },
    });
    assert.match(red, /Chip is a component of the library/, library);
    assert.doesNotMatch(red, /Inner|Button is a component/, library);
  }
  // A quoted id, and a state the ledger writes as a number, not a string.
  const quoted = SCREENS_YAML.replace("id: returns", 'id: "returns"').replace(
    "states: [ready, empty, no-results]",
    "states: [ready, empty, 404]",
  );
  const red = counted({ screens: quoted, behaviors: "- Empty: say so.\n" });
  assert.match(red, /design\/screens\.yaml:\d+: state 404 of screen returns is not told/);
});

// ---- spec 0027, criterion 3: the plug the owner chose is declared as used, or why not -----------

const PLUG_ROW = {
  id: "plug-screen-build",
  layer: "governance",
  kind: "judgment",
  source: "plug:frontend-design",
  note: "answered by The Owner on 2026-12-04",
};
const used = (basis, kind = "rules") => ({
  kind,
  what: "Built with the skill frontend-design",
  where: "src/screens/Returns.tsx:1",
  basis,
});
const plugSheet = (ledger, choices) =>
  sheetProblem({
    ledger,
    branch: branch({ screens_touched: ["returns"], lists_before: [] }),
    waiting: { rows: [], chosen: [list("returns", 1, choices)] },
    blueprint: null,
    sources: {},
    tagged: [],
  });

test("spec 0027, criterion 3: a screen of this branch whose list does not rest on the chosen plug is red, naming the screen and the plug", () => {
  const red = plugSheet([PLUG_ROW], []);
  assert.match(red, /screen returns/);
  assert.match(red, /frontend-design/);
  assert.match(red, /decision:plug-screen-build/);
  // A choice that rests on something else does not say the plug was used.
  assert.match(plugSheet([PLUG_ROW], [used("the words ledger")]), /frontend-design/);
  // Used, or why not: either rests on the plug's row, and the gate is green.
  assert.equal(plugSheet([PLUG_ROW], [used("decision:plug-screen-build")]), null);
  assert.equal(
    plugSheet(
      [PLUG_ROW],
      [{ ...used("decision:plug-screen-build"), what: "Not used: the skill is not here" }],
    ),
    null,
  );
});

test("spec 0027, criterion 3: the plugin's own plug, or an empty socket, owes no line", () => {
  for (const source of ["plug:rules-page", "plug:none"]) {
    assert.equal(plugSheet([{ ...PLUG_ROW, source }], []), null, source);
  }
});

// ---- spec 0032, criterion 9: an eye the owner chose is declared for each screen, looked or not --
// Red before the code (spec 0032, step 2); step 5 takes the mark off.
const STEP_5 = { todo: "spec 0032, step 5: the rules page and the gate know the eyes" };
const plugAt = (socket, plug) => ({ ...PLUG_ROW, id: `plug-${socket}`, source: `plug:${plug}` });
const looked = (row) => ({
  ...used(`decision:${row.id}`),
  what: `${row.source.slice(5)} looked at the pictures: 2 findings`,
});

test(
  "spec 0032, criterion 9: a screen of this branch whose list says nothing of an eye the owner chose is red, at any socket a builder meets",
  STEP_5,
  () => {
    for (const row of [
      plugAt("design-review", "design-critique"),
      plugAt("accessibility-report", "accessibility-review"),
    ]) {
      const red = plugSheet([row], []);
      assert.match(red ?? "", /screen returns/, row.id);
      assert.match(red ?? "", new RegExp(row.source.slice(5)), row.id);
      assert.match(red ?? "", new RegExp(`decision:${row.id}`), row.id);
      // Looked, or why not: either rests on the plug's row, and the gate is green.
      assert.equal(plugSheet([row], [looked(row)]), null, row.id);
      assert.equal(
        plugSheet([row], [{ ...looked(row), what: "Did not look: the session has not the skill" }]),
        null,
        row.id,
      );
    }
  },
);

// Green before the code: it holds what must stay so, and fails the suite the day it does not.
test("spec 0032, criterion 9: a plug that only writes at a socket not every screen meets owes no line, nor does the plugin's own eye", () => {
  assert.equal(plugSheet([plugAt("accessibility-report", "axe")], []), null);
  assert.equal(plugSheet([plugAt("design-review", "review")], []), null);
});

// ---- spec 0027, criterion 8: a component the branch writes outside the library ------------------

const CUSTOMERS = {
  "src/screens.ts":
    'export const SCREENS = [\n  { path: "/customers", load: () => import("./customers/Customers") },\n];\n',
  "src/customers/CustomerTable.tsx": "export function CustomerTable() {\n  return <table />;\n}\n",
  "src/customers/Customers.tsx":
    'import { CustomerTable } from "./CustomerTable";\nexport const Customers = () => <CustomerTable />;\n',
};
const writes = {
  branch: { sources_changed: ["src/customers/CustomerTable.tsx", "src/customers/Customers.tsx"] },
};

test("spec 0027, criterion 8: a component this branch writes outside the library, that a screen uses and the ledger lacks, is red with its file and name", () => {
  const red = counted({ ...writes, sources: CUSTOMERS });
  assert.match(red, /src\/customers\/CustomerTable\.tsx:1: CustomerTable/);
  assert.match(red, /outside the library/);
  // The ledger has a component for the same need: it is named.
  const near = counted({
    ...writes,
    sources: CUSTOMERS,
    registry: JSON.stringify({ components: [{ name: "Button" }, { name: "TypedTable" }] }),
  });
  assert.match(near, /TypedTable/);
  // In the library and in the ledger: green.
  assert.equal(
    counted({
      ...writes,
      sources: CUSTOMERS,
      registry: JSON.stringify({ components: [{ name: "CustomerTable" }] }),
    }),
    null,
  );
  // A file this branch does not write is not this branch's.
  assert.equal(counted({ sources: CUSTOMERS }), null);
});

// Review of 0027: a component one file deeper than the screen is seen too, through what the screen
// imports, as a sheet inside a table, or a client view under an app router's page.
test("spec 0027, criterion 8: a component nested one level under a screen is red, as the one the screen uses", () => {
  const sources = {
    ...CUSTOMERS,
    "src/customers/CustomerSheet.tsx":
      "export function CustomerSheet() {\n  return <aside />;\n}\n",
    "src/customers/CustomerTable.tsx":
      'import { CustomerSheet } from "./CustomerSheet";\nexport function CustomerTable() {\n  return <CustomerSheet />;\n}\n',
  };
  const red = counted({
    branch: {
      sources_changed: ["src/customers/CustomerSheet.tsx", ...writes.branch.sources_changed],
    },
    sources,
  });
  assert.match(red, /src\/customers\/CustomerSheet\.tsx:1: CustomerSheet/);
  assert.match(red, /src\/customers\/CustomerTable\.tsx:2: CustomerTable/);
});

test("spec 0027, criterion 8: a component under an app router's page, one folder down, is red", () => {
  const sources = {
    "app/customers/page.tsx":
      'import { CustomersView } from "./view/CustomersView";\nexport default function Page() {\n  return <CustomersView />;\n}\n',
    "app/customers/view/CustomersView.tsx":
      'import { ClientRow } from "./ClientRow";\nexport function CustomersView() {\n  return <ClientRow />;\n}\n',
    "app/customers/view/ClientRow.tsx": "export function ClientRow() {\n  return <tr />;\n}\n",
  };
  const red = counted({
    branch: { sources_changed: Object.keys(sources) },
    sources,
  });
  assert.match(red, /app\/customers\/view\/ClientRow\.tsx:1: ClientRow/);
  // The view the page renders as its root, in a file only that page uses, is the screen itself
  // (decision 0169): it is not a component to put in the library. What it imports still is.
  assert.doesNotMatch(red, /CustomersView\.tsx:\d+: CustomersView/);
  assert.match(red, /used by .*app\/customers\/view\/CustomersView\.tsx/);
});

test("spec 0027, criterion 8: a view two pages render is a component, and red", () => {
  const view =
    'import { ClientRow } from "./ClientRow";\nexport function CustomersView() {\n  return <ClientRow />;\n}\n';
  const page = (from) =>
    `import { CustomersView } from "${from}";\nexport default function Page() {\n  return <CustomersView />;\n}\n`;
  const sources = {
    "app/customers/page.tsx": page("./view/CustomersView"),
    "app/archive/page.tsx": page("../customers/view/CustomersView"),
    "app/customers/view/CustomersView.tsx": view,
    "app/customers/view/ClientRow.tsx": "export function ClientRow() {\n  return <tr />;\n}\n",
  };
  const red = counted({ branch: { sources_changed: Object.keys(sources) }, sources });
  assert.match(red, /app\/customers\/view\/CustomersView\.tsx:2: CustomersView/);
  assert.match(red, /app\/customers\/view\/ClientRow\.tsx:1: ClientRow/);
});
