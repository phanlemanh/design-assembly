// Item 28.3, as the owner filtered it (decision 0190): eight limits about the owner's answers, each
// held against the plugin as it stands. What the owner said stays where they said it when the guide
// runs again, only where an answer of the owner holds it and the row still says the value answered;
// a refusal with nothing in its place does not settle a slot the repository can settle; the status
// says of what it read that nothing waits; the sheet marks hard to undo by the closed list alone,
// and decide --ask says where the gate holds. What is still a limit is pinned here as it is, so
// that the note of its row stays true. Each test runs the commands on a throwaway repository.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { audit } from "../scripts/audit.mjs";
import { blueprintWithChoice, settledChoice } from "../scripts/change-decision.mjs";
import { EXIT } from "../scripts/command.mjs";
import { sheet as decisionSheet } from "../scripts/decide.mjs";
import { withoutLengths } from "../scripts/lengths.mjs";
import { status } from "../scripts/status.mjs";
import { readState, runChecks } from "../templates/tools/design-assembly/check.mjs";
import { withoutBlock } from "../templates/tools/design-assembly/theme.mjs";
import { readWaiting, WAITING_LIST } from "../templates/tools/design-assembly/waiting.mjs";
import { passingFloor, roleWords } from "./helpers/answered-roles.mjs";
import { BUILT, briefRepository, commitAll, FILES, git } from "./helpers/brief-repo.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = path.resolve(PLUGIN, "../..");
const script = (name) => path.join(PLUGIN, "scripts", name);
const reference = (file) => JSON.parse(readFileSync(path.join(PLUGIN, "references", file), "utf8"));
const LAYERS = reference("layers.json").layers;
const limitOf = (id) => reference("limits.json").limits.find((limit) => limit.id === id);
const LEDGER = "design/decisions.yaml";
const BLUEPRINT = "design/blueprint.json";
const STRUCTURE = "design/structure.yaml";
const OWNER = "Owner Of The Sample";
const DAY = "2026-12-06";

const made = [];
const removals = [];
after(() => {
  made.forEach((dir) => rmSync(dir, { recursive: true, force: true }));
  removals.forEach((remove) => remove());
});
// The small repository the brief reads, with the layout slot open: no ledger of structure.
const briefSample = () => {
  const sample = briefRepository({ [STRUCTURE]: null });
  removals.push(sample.remove);
  return sample.dir;
};
const empty = (name = "design-answered-rows-") => {
  const dir = mkdtempSync(path.join(tmpdir(), name));
  made.push(dir);
  return dir;
};
const put = (dir, file, text) => {
  mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  writeFileSync(path.join(dir, file), text);
};
const text = (dir, file) => readFileSync(path.join(dir, file), "utf8");
const node = (name, ...args) => spawnSync(execPath, [script(name), ...args], { encoding: "utf8" });
const ids = (list) => list.map((item) => item.id);
const noteOf = (dir, id) =>
  new RegExp(`  - id: ${id}\\n(?:    (?!note:).*\\n)*    note: (.*)\\n`).exec(
    text(dir, LEDGER),
  )?.[1];

// A repository the guide was applied to with every answer proposed by the guide, as the decision
// sheet's own tests build it: the rows a person answers wait as proposals. It is committed on its
// main branch, and the tests work on a branch, where the gate compares. Applying is slow, so it is
// built once.
let guided = null;
function build() {
  const dir = empty();
  put(
    dir,
    "src/index.css",
    passingFloor(withoutLengths(withoutBlock(text(ROOT, "src/index.css")))),
  );
  put(dir, "Makefile", text(ROOT, "Makefile"));
  const choices = {
    context: { product_type: "application", conformance_level: "AA" },
    patterns: { record_panel: "beside" },
    foundations: {
      source_color: "#0246ff",
      type_scale: "standard",
      spacing_unit: "4px",
      corner_radius: "small",
      text_font: "floor",
      heading_font: "text",
    },
  };
  const layers = Object.fromEntries(
    LAYERS.map((layer) => [
      layer.id,
      layer.built
        ? { status: "decided", source: "proposed", choice: choices[layer.id], why: "For the test." }
        : { status: "planned" },
    ]),
  );
  layers.foundations.roles = roleWords();
  put(dir, BLUEPRINT, JSON.stringify({ version: 1, status: "approved", layers }));
  const run = node("apply.mjs", "--target", dir);
  assert.equal(run.status, 0, run.stderr);
  git(dir, "init", "--quiet");
  git(dir, "symbolic-ref", "HEAD", "refs/heads/main");
  commitAll(dir, "The sample, as the guide wrote it");
  git(dir, "checkout", "--quiet", "-b", "work");
  return dir;
}
function repo() {
  guided ??= build();
  const dir = empty();
  cpSync(guided, dir, { recursive: true });
  return dir;
}
// The owner's answers, given through the decision sheet's own command.
function answer(dir, lines, { by = OWNER, on = DAY } = {}) {
  const file = path.join(empty(), "answers.txt");
  writeFileSync(file, `${lines.join("\n")}\n`);
  const called = node("decide.mjs", "--target", dir, "--answers", file, "--by", by, "--on", on);
  assert.ok([EXIT.done, EXIT.work].includes(called.status), called.stderr);
  return called;
}
const guide = (dir) => {
  const run = node("apply.mjs", "--target", dir);
  assert.equal(run.status, 0, run.stderr);
};
// What the gate says of the owner's words on this branch, or nothing.
const gate = (dir) =>
  runChecks(readState(dir, { fetch: false })).find((item) => item.id === "decision-sheet")
    ?.problem ?? null;
const THREE = [
  "product-type giữ",
  "source-color bác Use our brand green",
  "conformance-level AAA please",
];

// ---- decide-guide-rewrites-an-answered-row -------------------------------------------------------

test("the guide run again keeps what the owner answered in its row: the name, the day and the words stay, nothing is asked again, and the gate reads the same words", () => {
  const dir = repo();
  answer(dir, THREE);
  const rows = ["product-type", "source-color", "conformance-level"];
  const answered = rows.map((id) => noteOf(dir, id));
  assert.deepEqual(answered, [
    `"proposed by the guide; about product_type application; confirmed by ${OWNER} on ${DAY}"`,
    `"proposed by the guide; about source_color #0246ff; refused by ${OWNER} on ${DAY}: Use our brand green"`,
    `"proposed by the guide; about conformance_level AA; answered by ${OWNER} on ${DAY}: AAA please"`,
  ]);
  assert.equal(gate(dir), null);
  guide(dir);
  assert.deepEqual(
    rows.map((id) => noteOf(dir, id)),
    answered,
  );
  const waiting = ids(status(dir).waiting);
  for (const id of rows) assert.ok(!waiting.includes(id), `${id} is asked again`);
  assert.equal(gate(dir), null);
  // A second run changes nothing more.
  const ledger = text(dir, LEDGER);
  guide(dir);
  assert.equal(text(dir, LEDGER), ledger);
});

// What the review of PR 316 found: the owner's name stood on a value the owner never saw.
const withChoice = (dir, layer, key, value) => {
  const blueprint = JSON.parse(text(dir, BLUEPRINT));
  blueprint.layers[layer].choice[key] = value;
  put(dir, BLUEPRINT, JSON.stringify(blueprint));
};

test("an answer is not carried onto a value the owner never saw: the value changed by hand in the blueprint, the kept row says no name and the refused one is asked again", () => {
  const dir = repo();
  answer(dir, ["product-type giữ", "conformance-level bác We sell to the public sector"]);
  const answered = ["product-type", "conformance-level"].map((id) => noteOf(dir, id));
  withChoice(dir, "context", "product_type", "content-site");
  withChoice(dir, "context", "conformance_level", "AAA");
  guide(dir);
  // The row of a value the owner never saw says nobody's name: the guide's own row, as before.
  assert.doesNotMatch(noteOf(dir, "product-type") ?? "", new RegExp(OWNER));
  assert.equal(
    noteOf(dir, "conformance-level"),
    '"proposed by the guide; a person has not confirmed it"',
  );
  assert.ok(ids(status(dir).waiting).includes("conformance-level"));
  // What the owner answered was said in the row, held by the answer: the choice and its value.
  assert.deepEqual(answered, [
    `"proposed by the guide; about product_type application; confirmed by ${OWNER} on ${DAY}"`,
    `"proposed by the guide; about conformance_level AA; refused by ${OWNER} on ${DAY}: We sell to the public sector"`,
  ]);
});

test("an answer is carried only where an answer of the owner holds it: words written by hand on a branch are not, and words the main branch has from before the channel are", () => {
  const typeface = /( {2}- id: typeface\n(?: {4}.*\n)*?) {4}note: .*\n/;
  const byHand = `proposed by the guide; refused by ${OWNER} on ${DAY}: Another face`;
  const written = (dir) =>
    put(
      dir,
      LEDGER,
      text(dir, LEDGER).replace(typeface, `$1    note: ${JSON.stringify(byHand)}\n`),
    );
  // On a branch, with no file of answers: the gate is red, and the guide does not carry the words.
  const dir = repo();
  written(dir);
  assert.match(gate(dir) ?? "", /typeface/);
  guide(dir);
  assert.equal(noteOf(dir, "typeface"), '"proposed by the guide; a person has not confirmed it"');
  assert.equal(gate(dir), null);
  // The same words the main branch has, from before the channel: taken as they are (decision
  // 0186), on the main branch's own word, and carried.
  const old = repo();
  git(old, "checkout", "--quiet", "main");
  written(old);
  commitAll(old, "Words of the owner from before the channel");
  git(old, "checkout", "--quiet", "-b", "later");
  guide(old);
  assert.equal(noteOf(old, "typeface"), JSON.stringify(byHand));
  assert.equal(gate(old), null);
});

test("the guide's own row stands once the blueprint holds the owner's answer, and a row it proposes again stays a proposal", () => {
  const dir = repo();
  answer(dir, THREE);
  // What change --to writes once the owner keeps its question: the value, the name and the day.
  const settled = settledChoice(dir, "conformance-level");
  const changed = blueprintWithChoice(settled, "AAA", { by: OWNER, on: "2026-12-07" });
  put(dir, BLUEPRINT, JSON.stringify(changed));
  guide(dir);
  assert.equal(noteOf(dir, "conformance-level"), `"answered by ${OWNER} on 2026-12-07"`);
  // A row nobody answered is a proposal as before, and waits.
  assert.equal(noteOf(dir, "typeface"), '"proposed by the guide; a person has not confirmed it"');
  assert.ok(ids(status(dir).waiting).includes("typeface"));
});

test("an answer is kept only on the very row it was given to", async () => {
  const { keepingAnswers } = await import("../scripts/answered-rows.mjs");
  const stamp = `refused by ${OWNER} on ${DAY}: Use our brand green`;
  const proposal = "proposed by the guide; a person has not confirmed it";
  const row = { id: "source-color", layer: "foundations", kind: "judgment", source: BLUEPRINT };
  const ledger = (rows) =>
    [
      "version: 1",
      "decisions:",
      ...rows.flatMap((item) => [
        `  - id: ${item.id}`,
        `    layer: ${item.layer}`,
        `    kind: ${item.kind}`,
        `    source: ${item.source}`,
        ...(item.note ? [`    note: ${JSON.stringify(item.note)}`] : []),
      ]),
      "",
    ].join("\n");
  // By default the row names no choice of a blueprint, and an answer of the owner holds its words.
  const kept = (before, now, serves, { blueprint = null, stands = () => true } = {}) =>
    keepingAnswers(before === null ? null : ledger([before]), [now], serves, blueprint, stands)[0];
  const answered = { ...row, note: `proposed by the guide; ${stamp}` };
  // The very row, proposed again: the answer stays, and what the row keeps for people is added.
  assert.deepEqual(kept(answered, { ...row, note: proposal }, { "source-color": "Readers." }), {
    ...row,
    note: answered.note,
    serves: "Readers.",
  });
  // No ledger yet, no row there, or a row nobody answered: the guide's row as it is.
  assert.deepEqual(kept(null, { ...row, note: proposal }), { ...row, note: proposal });
  assert.deepEqual(kept({ ...row, id: "other" }, { ...row, note: proposal }).note, proposal);
  assert.equal(kept({ ...row, note: proposal }, { ...row, note: proposal }).note, proposal);
  // The row names another source, another kind or another layer: the answer was about another thing.
  for (const key of ["source", "kind", "layer"]) {
    assert.equal(
      kept({ ...answered, [key]: "another" }, { ...row, note: proposal }).note,
      proposal,
    );
  }
  // The guide writes other words than the owner answered: it is asked again.
  const other = "read from the repository; a person has not confirmed it";
  assert.equal(kept(answered, { ...row, note: other }).note, other);
  // The guide's row carries an answer of its own, from the blueprint: that one stands.
  const own = `answered by ${OWNER} on 2026-12-07`;
  assert.equal(kept(answered, { ...row, note: own }).note, own);
  // A refusal is kept only while the guide still proposes; a kept answer also where the blueprint
  // lists it as confirmed and the guide writes the row without the words of a proposal.
  assert.equal(kept(answered, row).note, undefined);
  const confirmed = `proposed by the guide. The check: it holds; confirmed by ${OWNER} on ${DAY}`;
  assert.equal(kept({ ...row, note: confirmed }, { ...row, note: "it holds" }).note, confirmed);
  assert.equal(
    kept({ ...row, note: confirmed }, { ...row, note: "it holds no more" }).note,
    "it holds no more",
  );
  // No answer of the owner holds the words (written by hand, or the row changed under them): not
  // carried. It is asked only of a row the guide would write again as answered.
  const asked = [];
  const unheld = (id) => (asked.push(id), false);
  assert.equal(kept(answered, { ...row, note: proposal }, {}, { stands: unheld }).note, proposal);
  assert.equal(kept(answered, { ...row, note: other }, {}, { stands: unheld }).note, other);
  assert.deepEqual(asked, ["source-color"]);
  // A row whose source is the blueprint alone does not say the value: the note says it, last
  // before the owner's mark, and the answer is carried only onto the value it was given about.
  const blueprintOf = (colour) => ({
    layers: { foundations: { choice: { source_color: colour } } },
  });
  const blue = { blueprint: blueprintOf("#0246ff") };
  const green = { blueprint: blueprintOf("#0a7f3f") };
  const about = { ...row, note: `proposed by the guide; about source_color #0246ff; ${stamp}` };
  assert.equal(kept(about, { ...row, note: proposal }, {}, blue).note, about.note);
  assert.equal(kept(about, { ...row, note: proposal }, {}, green).note, proposal);
  assert.equal(kept(answered, { ...row, note: proposal }, {}, blue).note, proposal);
  const keptBlue = `proposed by the guide; about source_color #0246ff; confirmed by ${OWNER} on ${DAY}`;
  assert.equal(kept({ ...row, note: keptBlue }, row, {}, blue).note, keptBlue);
  assert.equal(kept({ ...row, note: keptBlue }, row, {}, green).note, undefined);
  // A value a note cannot hold is never carried.
  const quoted = { blueprint: blueprintOf('a "quoted" colour') };
  assert.equal(kept(about, { ...row, note: proposal }, {}, quoted).note, proposal);
  // A row a family core marks is the core's to write: its note is not the guide's words.
  const marked = `inherited from the family core at 0123456789ab; proposed by the guide; confirmed by ${OWNER} on ${DAY}`;
  assert.equal(kept({ ...row, note: marked }, { ...row, note: proposal }).note, proposal);
  assert.equal(kept({ ...row, note: marked }, row).note, undefined);
});

// ---- decide-records-a-refusal-and-changes-nothing -----------------------------------------------

test("the status says nothing of a refusal it cannot follow: after the refused value is changed by hand and the guide runs, no line names the row as not carried out", () => {
  const dir = repo();
  answer(dir, ["conformance-level bác We sell to the public sector"]);
  withChoice(dir, "context", "conformance_level", "AAA");
  guide(dir);
  const said = node("status.mjs", "--target", dir);
  assert.notEqual(said.status, EXIT.wrong, said.stderr);
  assert.doesNotMatch(said.stdout, /answers not carried out/);
  const answers = JSON.parse(node("status.mjs", "--target", dir, "--json").stdout).answers;
  assert.equal(answers.not_carried_out, undefined);
  // What is left is the limit as it was: the audit counts a refused row as answered.
  const refused = repo();
  answer(refused, ["source-color bác Use our brand green"]);
  assert.equal(
    audit(refused).decisions.find((item) => item.id === "source-color").state,
    "recorded",
  );
  assert.equal(limitOf("decide-records-a-refusal-and-changes-nothing").status, "open");
});

// Spec 0033, criteria 7 and 10: the test above, its first part kept, its pin of the limit written
// again. Red before the code (spec 0033, step 1); step 3 takes the mark off and takes the test above
// away, whose last part pins the limit as it is today.
test(
  "spec 0033, criteria 7 and 10: the status says nothing of a refusal it cannot follow, a refused row the repository still holds is refused in the audit, and the limit is closed",
  { todo: "spec 0033, step 3: an answer is carried out" },
  () => {
    const dir = repo();
    answer(dir, ["conformance-level bác We sell to the public sector"]);
    withChoice(dir, "context", "conformance_level", "AAA");
    guide(dir);
    const said = node("status.mjs", "--target", dir);
    assert.notEqual(said.status, EXIT.wrong, said.stderr);
    assert.doesNotMatch(said.stdout, /answers not carried out/);
    const answers = JSON.parse(node("status.mjs", "--target", dir, "--json").stdout).answers;
    assert.equal(answers.not_carried_out, undefined);
    assert.notEqual(
      audit(dir).decisions.find((item) => item.id === "conformance-level").state,
      "refused",
    );
    const refused = repo();
    answer(refused, ["source-color bác Use our brand green"]);
    assert.equal(
      audit(refused).decisions.find((item) => item.id === "source-color").state,
      "refused",
    );
    assert.equal(limitOf("decide-records-a-refusal-and-changes-nothing").status, "closed");
  },
);

// ---- status-blind-outside-ledgers-and-waiting-list ----------------------------------------------

test("the status document says nothing waits only of what it read: the ledgers and the waiting list", () => {
  const dir = repo();
  answer(dir, ["product-type giữ", "source-color giữ", "conformance-level giữ", "typeface giữ"]);
  assert.deepEqual(status(dir).waiting, []);
  const out = empty("design-answered-rows-out-");
  const handed = node("status.mjs", "--target", dir, "--out", out);
  assert.notEqual(handed.status, EXIT.wrong, handed.stderr);
  // The sentences of the page that say nothing waits, each as it stands there.
  const said = text(out, "status-report.html").match(/[^<>]*nothing waits on its owner[^<>]*/g);
  assert.ok(said?.length > 0);
  for (const sentence of said) {
    assert.match(sentence, /nothing waits on its owner in the ledgers or the waiting list/);
  }
});

// ---- brief-any-answer-settles-a-slot --------------------------------------------------------------

const brief = (dir, ...more) => {
  const called = node("brief.mjs", BUILT, "--target", dir, "--json", ...more);
  assert.ok([EXIT.done, EXIT.work].includes(called.status), called.stderr);
  return JSON.parse(called.stdout);
};

test("a refusal with nothing said in its place does not settle a slot: the slot is open, says the refusal, and is settled once the repository says what stands there", () => {
  const dir = briefSample();
  const [asked] = brief(dir, "--queue").asked;
  assert.equal(asked.id, "layout");
  answer(dir, [`${asked.asked.id} bác`]);
  const sheet = brief(dir);
  const slot = sheet.slots.find((item) => item.id === "layout");
  assert.equal(slot.state, "open");
  assert.equal(slot.settled_by, undefined);
  assert.equal(slot.ask, undefined);
  assert.equal(slot.call, undefined);
  assert.match(
    slot.answer.at(-1).says,
    /refused the recommendation .* and said nothing in its place/,
  );
  assert.ok(
    slot.cannot_ask.startsWith(
      `the owner refused the recommendation (${asked.asked.id}) and said nothing in its place`,
    ),
    slot.cannot_ask,
  );
  assert.match(slot.cannot_ask, /ask the user what to build/);
  assert.ok(ids(sheet.open).includes("layout"));
  assert.equal(node("brief.mjs", BUILT, "--target", dir).status, EXIT.work);
  // The decision sheet does not take a second answer to the question: the slot is settled once
  // the repository says what stands there, here the ledger of structure.
  put(dir, STRUCTURE, FILES[STRUCTURE]);
  const told = brief(dir).slots.find((item) => item.id === "layout");
  assert.equal(told.state, "settled");
  assert.equal(told.cannot_ask, undefined);
  // A refusal with words in its place settles the slot, as before.
  const worded = briefSample();
  const [again] = brief(worded, "--queue").asked;
  answer(worded, [`${again.asked.id} bác A panel beside the list`]);
  assert.equal(brief(worded).slots.find((item) => item.id === "layout").state, "settled");
});

test("a slot no ledger holds is settled by a refusal with no words, as before: it would stay open for ever, and it keeps no call", () => {
  const dir = briefSample();
  const open = brief(dir).slots.find((item) => item.id === "touched-screens");
  assert.equal(open.state, "open");
  // A question about it that the waiting list holds from an earlier version of the plugin: today
  // the sheet does not take one, the choice being the builder's to declare.
  const { id, item, question, recommendation } = open.ask;
  const rows = [{ id, item, question, recommendation }];
  put(dir, WAITING_LIST, `${JSON.stringify({ version: 1, rows }, null, 2)}\n`);
  answer(dir, [`${open.ask.id} bác`]);
  const slot = brief(dir).slots.find((item) => item.id === "touched-screens");
  assert.equal(slot.state, "settled");
  assert.equal(slot.settled_by.answer, "refuse");
  assert.equal(slot.cannot_ask, undefined);
});

// ---- decide-answer-kept-in-the-note --------------------------------------------------------------

test("on a branch, a judgment whose note loses the owner's name or is taken away is red, and a note written by hand as an answer is red", () => {
  const dir = repo();
  answer(dir, THREE);
  commitAll(dir, "The owner answered");
  const base = text(dir, LEDGER);
  const said = "proposed by the guide; about source_color #0246ff";
  const refused = `${said}; refused by ${OWNER} on ${DAY}: Use our brand green`;
  assert.ok(base.includes(refused));
  put(dir, LEDGER, base.replace(refused, said));
  assert.match(gate(dir) ?? "", /a judgment this branch writes, which no person answered/);
  put(dir, LEDGER, base.replace(`    note: ${JSON.stringify(refused)}\n`, ""));
  assert.match(gate(dir) ?? "", /a judgment this branch writes, which no person answered/);
  const typeface = /( {2}- id: typeface\n(?: {4}.*\n)*?) {4}note: .*\n/;
  put(dir, LEDGER, base.replace(typeface, `$1    note: "confirmed by ${OWNER} on ${DAY}"\n`));
  assert.match(gate(dir) ?? "", /typeface/);
  put(dir, LEDGER, base);
  assert.equal(gate(dir), null);
});

test("what is left of the answer kept in the note: on a row that is no judgment, taking away the note that says nobody confirmed it turns nothing red, and the row stops waiting", () => {
  const dir = repo();
  assert.ok(ids(status(dir).waiting).includes("typeface"));
  const typeface = /( {2}- id: typeface\n(?: {4}.*\n)*?) {4}note: .*\n/;
  put(dir, LEDGER, text(dir, LEDGER).replace(typeface, "$1"));
  assert.equal(noteOf(dir, "typeface"), undefined);
  assert.equal(gate(dir), null);
  assert.ok(!ids(status(dir).waiting).includes("typeface"));
  assert.equal(limitOf("decide-answer-kept-in-the-note").status, "open");
});

// ---- decide-exceptions-not-read ------------------------------------------------------------------

test("what is left of the exceptions: a departure written beside the rule with its reason is counted by the audit, and is on no sheet of the owner", () => {
  const dir = repo();
  const before = audit(dir).departures.lint;
  put(
    dir,
    "src/Departure.tsx",
    "// eslint-disable-next-line design-assembly/no-raw-color -- the map tiles need their own colour\nexport const Departure = () => null;\n",
  );
  assert.equal(audit(dir).departures.lint, before + 1);
  const listed = decisionSheet(dir);
  assert.ok(!JSON.stringify(listed).includes("Departure"), "the sheet reads the exception");
  assert.equal(gate(dir), null);
  assert.equal(limitOf("decide-exceptions-not-read").status, "open");
});

// ---- decide-hard-to-undo-by-layer-or-by-word -----------------------------------------------------

test("the sheet marks hard to undo by the closed list alone: the root colour among the rows of the ledger, a question whose item the list names, and the question change --to asks", () => {
  const dir = repo();
  const rows = [
    { id: "Q-kind", question: "Does the product get an inbox?", item: "pattern:inbox" },
    { id: "Q-silent", question: "Which unit does the sample use for money?" },
    { id: "Q-said", question: "A scale of four?", hard_to_undo: false, item: "decision:spacing" },
    {
      id: "Q-denied",
      question: "A page of reports?",
      hard_to_undo: false,
      item: "pattern:reports",
    },
  ].map((row) => ({ recommendation: "Keep it", ...row }));
  put(dir, WAITING_LIST, `${JSON.stringify({ version: 1, rows }, null, 2)}\n`);
  const { questions } = decisionSheet(dir);
  const of = (id) => questions.find((item) => item.id === id);
  // A row of the ledger is hard to undo where the list names what it holds, whatever its layer.
  const ledger = questions.filter((item) => item.source === "ledger");
  for (const id of ["product-type", "conformance-level", "typeface"]) {
    assert.equal(of(id).hard_to_undo, false, id);
  }
  assert.deepEqual(ids(ledger.filter((item) => item.hard_to_undo === true)), ["source-color"]);
  // A question the list names is marked whatever its row says, or does not say; about anything
  // else a row that says, says, and silence is still not «easy to undo».
  assert.equal(of("Q-kind").hard_to_undo, true);
  assert.equal(of("Q-denied").hard_to_undo, true);
  assert.equal(of("Q-said").hard_to_undo, false);
  assert.equal(of("Q-silent").hard_to_undo, null);
  const printed = node("decide.mjs", "--target", dir).stdout;
  assert.match(printed, /^hard to undo: 3 marked; 1 row\(s\) of the waiting list do not say$/m);
  assert.match(printed, /^ {2}source-color \[hard to undo\]: /m);
  assert.match(printed, /^ {2}typeface: /m);
  // The question change --to puts to the owner carries the mark by the same list.
  const fresh = repo();
  const change = (id, to) => {
    const asked = node(
      "change.mjs",
      ...[id, "--to", to, "--why", "The owner said so", "--target", fresh],
    );
    assert.notEqual(asked.status, EXIT.wrong, asked.stderr);
    return readWaiting(fresh).rows.find((row) => row.item === `decision:${id}`);
  };
  assert.equal(change("conformance-level", "AAA").hard_to_undo, false);
  assert.equal(change("source-color", "#0a7f3f").hard_to_undo, true);
});

// ---- decide-ask-says-red-on-the-main-branch ------------------------------------------------------

test("decide --ask says where the gate holds an owner's item: red where it compares with a main branch that holds the ledger, green where it compares with nothing", () => {
  const stopOf = (dir, item, question) => {
    const asked = node(
      "decide.mjs",
      ...["--target", dir, "--ask", question, "--item", item],
      ...["--recommend", "Take it", "--because", "the orders come in by mail", "--hard-to-undo"],
      ...["--on", DAY],
    );
    assert.ok([EXIT.done, EXIT.work].includes(asked.status), asked.stderr);
    return asked.stdout.split("\n").find((line) => line.startsWith("stop: "));
  };
  const said = (item) =>
    `stop: ${item} is the owner's call. Do not build on it until the owner keeps it here; until then the gate is red where it compares with a main branch that holds the decision ledger (a branch that builds on it, and work not yet committed on the main branch), and green where it compares with nothing (what the main branch has committed, a repository whose main branch holds no decision ledger yet, and outside git)`;
  const red = (dir) =>
    runChecks(readState(dir, { fetch: false }))
      .filter((item) => ["owner-calls", "decision-sheet"].includes(item.id) && item.problem)
      .map((item) => item.id);
  const dir = repo();
  git(dir, "checkout", "--quiet", "main");
  assert.equal(
    stopOf(dir, "pattern:inbox", "Does the product get an inbox?"),
    said("pattern:inbox"),
  );
  // As the gate does: the question committed on the main branch, and open, turns nothing red.
  commitAll(dir, "A question to the owner");
  assert.deepEqual(red(dir), []);
  // A builder that does not stop builds on an owner's item that waits: another root colour.
  const colour = "source-color:#0a7f3f";
  const buildOn = (at) => {
    const blueprint = JSON.parse(text(at, BLUEPRINT));
    blueprint.layers.foundations.choice.source_color = "#0a7f3f";
    put(at, BLUEPRINT, JSON.stringify(blueprint));
    guide(at);
  };
  // On a branch off a main branch that holds the ledger the gate is red, as the line says.
  const branch = repo();
  assert.equal(stopOf(branch, colour, "Does the product take the brand green?"), said(colour));
  buildOn(branch);
  assert.deepEqual(red(branch), ["owner-calls"]);
  // Before the first commit the main branch holds no ledger: the same line, and the gate is green.
  const unborn = repo();
  rmSync(path.join(unborn, ".git"), { recursive: true, force: true });
  git(unborn, "init", "--quiet");
  git(unborn, "symbolic-ref", "HEAD", "refs/heads/main");
  assert.equal(stopOf(unborn, colour, "Does the product take the brand green?"), said(colour));
  buildOn(unborn);
  assert.deepEqual(red(unborn), []);
});
