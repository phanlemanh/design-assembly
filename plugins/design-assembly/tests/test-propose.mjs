// The lane that proposes a change of a rule (spec 0029, mechanism 1, criteria 1–5): a builder that
// finds a decided rule outdated builds the screen by the rule first, then proposes the change with
// `decide --propose`: one new file of the waiting list, of kind proposal, which stops nothing. The
// owner answers it once on the decision sheet: taken, the rule changes for every screen through the
// one writer of that rule; refused, the words become a row of the decisions ledger, the brief of
// each screen the rule reaches carries it, and the same proposal is not made again. Every test runs
// on a throwaway repository; nothing calls a model or the network.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { parseLedger } from "../templates/tools/design-assembly/ledger.mjs";
import { WAITING_FOLDER } from "../templates/tools/design-assembly/waiting.mjs";
import { briefRepository, BUILT, PLANNED } from "./helpers/brief-repo.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DECIDE = path.join(PLUGIN, "scripts/decide.mjs");
const BRIEF = path.join(PLUGIN, "scripts/brief.mjs");
const DAY = "2026-12-04";
const OWNER = "Owner";
const NOTES = "design/release-notes.md";

const removals = [];
after(() => removals.forEach((remove) => remove()));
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
const waiting = (dir) =>
  existsSync(path.join(dir, WAITING_FOLDER))
    ? readdirSync(path.join(dir, WAITING_FOLDER)).sort()
    : [];
// Every file a refused call could have written.
const everything = (dir) => ({
  waiting: waiting(dir).map((name) => text(dir, `${WAITING_FOLDER}/${name}`)),
  decisions: text(dir, "design/decisions.yaml"),
  structure: text(dir, "design/structure.yaml"),
  blueprint: text(dir, "design/blueprint.json"),
  notes: text(dir, NOTES),
});
const propose = (dir, ...args) => decide(dir, "--propose", ...args, "--on", DAY, "--json");
// The sample keeps a call only a person makes waiting, so an accepted answers file ends 1, not 0.
const answer = (dir, ...lines) => {
  const file = path.join(dir, "answers.txt");
  writeFileSync(file, `${lines.join("\n")}\n`);
  return decide(dir, "--answers", file, "--by", OWNER, "--on", DAY, "--json");
};
const WHY = "the detail of an order reads better beside the list than on a page of its own";
const STRUCTURE = [
  "--rule",
  "structure:Order/view",
  "--to",
  "surface=panel,mode=read",
  "--why",
  WHY,
  "--screen",
  BUILT,
];
const proposalOf = (dir, id) => JSON.parse(text(dir, `${WAITING_FOLDER}/${id}.json`));

// ---- criterion 1 --------------------------------------------------------------------------------

test("criterion 1: --propose writes one file of kind proposal with the rule as decided, what it serves, the change, why, the screens it reaches and the trial", () => {
  const dir = sample();
  put(dir, "shots/compliant.png", "png");
  put(dir, "shots/trial.png", "png");
  const before = everything(dir);
  const ran = propose(
    dir,
    ...STRUCTURE,
    "--shot",
    "shots/compliant.png",
    "--shot",
    "shots/trial.png",
  );
  assert.equal(ran.status, 0, ran.stderr);
  const out = JSON.parse(ran.stdout);
  assert.equal(out.files.length, 1);
  const file = out.files[0].path;
  assert.match(file, /^design\/waiting\/propose-structure-order-view-1\.json$/);
  const row = proposalOf(dir, "propose-structure-order-view-1");
  assert.equal(row.kind, "proposal");
  assert.equal(row.rule, "structure:Order/view");
  // The rule as it is decided, word for word from the ledger.
  assert.match(row.as_decided, /surface: page/);
  assert.match(row.as_decided, /mode: read/);
  assert.equal(typeof row.serves, "string");
  assert.ok(row.serves.length > 0);
  // A row a person wrote has no serves of its own: the machine says it read the purpose itself.
  assert.equal(row.serves_by, "machine");
  assert.equal(row.to, "surface=panel,mode=read");
  assert.equal(row.why, WHY);
  assert.equal(row.screen, BUILT);
  assert.ok(row.scope.includes(BUILT), JSON.stringify(row.scope));
  assert.deepEqual(row.shots, ["shots/compliant.png", "shots/trial.png"]);
  assert.equal(row.proposed_on, DAY);
  // Nothing else was touched.
  const after = everything(dir);
  assert.equal(after.decisions, before.decisions);
  assert.equal(after.structure, before.structure);
  assert.equal(after.blueprint, before.blueprint);
  assert.equal(after.notes, before.notes);
  assert.equal(after.waiting.length, before.waiting.length + 1);
});

test("criterion 1: with no shot, the file says why there is no trial", () => {
  const dir = sample();
  const ran = propose(
    dir,
    "--rule",
    "choice:conformance-level",
    "--to",
    "AAA",
    "--why",
    "the product is read by people who need more contrast",
    "--screen",
    BUILT,
  );
  assert.equal(ran.status, 0, ran.stderr);
  const row = proposalOf(dir, "propose-choice-conformance-level-1");
  assert.equal(row.shots, undefined);
  assert.equal(typeof row.no_trial, "string");
  assert.ok(row.no_trial.length > 0);
  // A choice of the blueprint reaches every screen of the ledger.
  assert.deepEqual([...row.scope].sort(), [BUILT, PLANNED].sort());
  assert.equal(row.as_decided, "conformance_level: AA");
});

// ---- criterion 2 --------------------------------------------------------------------------------

test("criterion 2: an unknown rule, no --why, a screen outside the ledger, a rule with a proposal waiting and one the owner refused are refused with 2, nothing written", () => {
  const dir = sample();
  const before = everything(dir);
  const calls = [
    [
      ["--rule", "decision:no-such-row", "--to", "x", "--why", WHY, "--screen", BUILT],
      /no-such-row/,
    ],
    [
      ["--rule", "structure:Order/fly", "--to", "surface=panel", "--why", WHY, "--screen", BUILT],
      /Order\/fly/,
    ],
    [
      ["--rule", "choice:no-such-choice", "--to", "x", "--why", WHY, "--screen", BUILT],
      /no-such-choice/,
    ],
    [["--rule", "nowhere:x", "--to", "x", "--why", WHY, "--screen", BUILT], /decision:ID/],
    [["--rule", "structure:Order/view", "--to", "surface=panel", "--screen", BUILT], /--why/],
    [
      [
        "--rule",
        "structure:Order/view",
        "--to",
        "surface=panel",
        "--why",
        WHY,
        "--screen",
        "nowhere",
      ],
      /nowhere/,
    ],
    [
      [
        "--rule",
        "structure:Order/view",
        "--to",
        "surface=sideways",
        "--why",
        WHY,
        "--screen",
        BUILT,
      ],
      /sideways/,
    ],
  ];
  for (const [args, said] of calls) {
    const ran = propose(dir, ...args);
    assert.equal(ran.status, 2, `${args.join(" ")}: ${ran.stdout}`);
    assert.match(ran.stderr, said, args.join(" "));
  }
  assert.deepEqual(everything(dir), before);

  // A rule with a proposal that waits takes no second one.
  assert.equal(propose(dir, ...STRUCTURE).status, 0);
  const waits = everything(dir);
  const again = propose(
    dir,
    ...STRUCTURE.map((arg) =>
      arg === "surface=panel,mode=read" ? "surface=dialog,mode=read" : arg,
    ),
  );
  assert.equal(again.status, 2);
  assert.match(again.stderr, /propose-structure-order-view-1/);
  assert.deepEqual(everything(dir), waits);

  // Refused once, the same change of the same rule is not proposed again; the refusal's row is named.
  const refused = answer(dir, "propose-structure-order-view-1 bác: trang riêng là đúng ý tôi");
  assert.notEqual(refused.status, 2, refused.stderr);
  const kept = everything(dir);
  const same = propose(dir, ...STRUCTURE);
  assert.equal(same.status, 2);
  assert.match(same.stderr, /structure-order-view-1-refused/);
  assert.deepEqual(everything(dir), kept);
  // Another change of the same rule may be proposed.
  const other = propose(
    dir,
    ...STRUCTURE.map((arg) =>
      arg === "surface=panel,mode=read" ? "surface=dialog,mode=read" : arg,
    ),
  );
  assert.equal(other.status, 0, other.stderr);
  assert.ok(waiting(dir).includes("propose-structure-order-view-2.json"));
});

// ---- criterion 3 --------------------------------------------------------------------------------

test("criterion 3: taken, a structure proposal replaces the row, decided with the owner's words and the proposal's id, and a release note lists the screens", () => {
  const dir = sample();
  assert.equal(propose(dir, ...STRUCTURE).status, 0);
  const ran = answer(dir, "propose-structure-order-view-1 nhận: bên phải là được");
  assert.notEqual(ran.status, 2, ran.stderr);
  const structure = text(dir, "design/structure.yaml");
  assert.match(structure, /surface: panel/);
  assert.match(structure, /bên phải là được/);
  assert.match(structure, /propose-structure-order-view-1/);
  assert.match(structure, new RegExp(DAY));
  // One row for the pair still.
  assert.equal(structure.match(/entity: Order\n\s+task: view/g)?.length, 1, structure);
  const row = proposalOf(dir, "propose-structure-order-view-1");
  assert.equal(row.answer, "taken");
  assert.equal(row.by, OWNER);
  assert.equal(row.on, DAY);
  const notes = text(dir, NOTES);
  assert.ok(notes, "the release notes are written");
  assert.match(notes, /structure:Order\/view/);
  assert.match(notes, new RegExp(BUILT));
  assert.match(notes, /bên phải là được/);
});

test("criterion 3: taken, a choice proposal writes the blueprint as change --to does, and a decision proposal writes a judgment with the owner's words", () => {
  const dir = sample();
  assert.equal(
    propose(
      dir,
      "--rule",
      "choice:conformance-level",
      "--to",
      "AAA",
      "--why",
      WHY,
      "--screen",
      BUILT,
    ).status,
    0,
  );
  assert.equal(
    propose(
      dir,
      "--rule",
      "decision:terms",
      "--to",
      "terms come from the glossary",
      "--why",
      WHY,
      "--screen",
      BUILT,
    ).status,
    0,
  );
  const ran = answer(
    dir,
    "propose-choice-conformance-level-1 nhận",
    "propose-decision-terms-1 nhận: dùng từ điển",
  );
  assert.notEqual(ran.status, 2, ran.stderr);
  const blueprint = JSON.parse(text(dir, "design/blueprint.json"));
  assert.equal(blueprint.layers.context.choice.conformance_level, "AAA");
  assert.deepEqual(blueprint.layers.context.answered.conformance_level, { by: OWNER, on: DAY });
  const rows = parseLedger(text(dir, "design/decisions.yaml"));
  const judgment = rows.find((row) => row.id === "decision-terms-1-taken");
  assert.ok(judgment, JSON.stringify(rows.map((row) => row.id)));
  assert.equal(judgment.kind, "judgment");
  assert.match(judgment.note, /^answered by Owner on 2026-12-04: «dùng từ điển»/);
  assert.match(judgment.note, /decision:terms/);
  // Two answers, two entries.
  assert.equal(text(dir, NOTES).match(/^## /gm)?.length, 2);
});

// Only «nhận» (or nhan, taken), alone or before «:» or «,», takes a proposal. The natural ways to
// refuse («giữ nguyên», «giữ luật như cũ») and a word that only starts like it («nhận xét») refuse
// it, with the whole answer kept as the owner's words.
for (const said of ["giữ nguyên, không đổi", "giữ luật như cũ", "nhận xét: chưa ổn", "keep"]) {
  test(`review: «${said}» does not take a proposal; it is refused with those words`, () => {
    const dir = sample();
    assert.equal(propose(dir, ...STRUCTURE).status, 0);
    const ran = answer(dir, `propose-structure-order-view-1 ${said}`);
    assert.notEqual(ran.status, 2, ran.stderr);
    assert.match(text(dir, "design/structure.yaml"), /surface: page/);
    assert.equal(proposalOf(dir, "propose-structure-order-view-1").answer, "refused");
    const row = parseLedger(text(dir, "design/decisions.yaml")).find(
      (one) => one.id === "structure-order-view-1-refused",
    );
    assert.ok(row);
    assert.ok(row.note.startsWith(`refused by ${OWNER} on ${DAY}: «${said}»`), row.note);
  });
}

// ---- criterion 4 --------------------------------------------------------------------------------

test("criterion 4: refused, a judgment with the owner's words, the day and the proposal's id, which the brief of a screen the rule reaches carries", () => {
  const dir = sample();
  assert.equal(propose(dir, ...STRUCTURE).status, 0);
  const said = "trang riêng là đúng ý tôi";
  const ran = answer(dir, `propose-structure-order-view-1 bác: ${said}`);
  assert.notEqual(ran.status, 2, ran.stderr);
  // The rule itself is as it was.
  assert.match(text(dir, "design/structure.yaml"), /surface: page/);
  const row = parseLedger(text(dir, "design/decisions.yaml")).find(
    (one) => one.id === "structure-order-view-1-refused",
  );
  assert.ok(row);
  assert.equal(row.kind, "judgment");
  assert.equal(row.source, `${WAITING_FOLDER}/propose-structure-order-view-1.json`);
  assert.ok(row.note.startsWith(`refused by ${OWNER} on ${DAY}: «${said}»`), row.note);
  assert.match(row.note, /propose-structure-order-view-1/);
  const brief = JSON.parse(node(BRIEF, BUILT, "--target", dir, "--json").stdout);
  const rules = brief.slots.find((slot) => slot.id === "rules");
  const line = rules.answer.find((one) => one.source.row === "structure-order-view-1-refused");
  assert.ok(line, JSON.stringify(rules.answer));
  assert.ok(line.says.includes(said), line.says);
});

// ---- criterion 5 --------------------------------------------------------------------------------

test("criterion 5: the sheet shows a proposal apart from the questions, one card with its shots, and --json does not count it as waiting", () => {
  const dir = sample();
  put(dir, "shots/compliant.png", "png");
  put(dir, "shots/trial.png", "png");
  // What waits on the owner before: the sample has a call only a person makes, and no question.
  const before = decide(dir);
  const waitsBefore = JSON.parse(decide(dir, "--json").stdout);
  assert.equal(
    propose(dir, ...STRUCTURE, "--shot", "shots/compliant.png", "--shot", "shots/trial.png").status,
    0,
  );
  const plain = decide(dir);
  assert.equal(plain.status, before.status, plain.stdout);
  assert.equal(plain.stdout.split("\n")[0], before.stdout.split("\n")[0]);
  assert.match(plain.stdout, /propose-structure-order-view-1/);
  assert.match(plain.stdout, /shots\/compliant\.png/);
  assert.match(plain.stdout, /shots\/trial\.png/);
  const data = JSON.parse(decide(dir, "--json").stdout);
  assert.equal(data.questions.length, waitsBefore.questions.length);
  assert.equal(data.elsewhere.length, waitsBefore.elsewhere.length);
  assert.equal(data.proposals.length, 1);
  assert.equal(data.proposals[0].id, "propose-structure-order-view-1");
  assert.deepEqual(data.proposals[0].shots, ["shots/compliant.png", "shots/trial.png"]);
});
