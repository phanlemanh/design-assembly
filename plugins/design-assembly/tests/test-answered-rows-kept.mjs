// Item 28.3, as the owner filtered it (decision 0190): six limits about the owner's answers, each
// held against the plugin as it stands. What the owner said stays where they said it when the guide
// runs again; a refusal with nothing in its place does not settle a slot of the brief; the status
// names the answers no command carried out, and says of what it read that nothing waits. What is
// still a limit is pinned here as it is, so that the note of its row stays true. Each test runs the
// commands on a throwaway repository.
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
    `"proposed by the guide; confirmed by ${OWNER} on ${DAY}"`,
    `"proposed by the guide; refused by ${OWNER} on ${DAY}: Use our brand green"`,
    `"proposed by the guide; answered by ${OWNER} on ${DAY}: AAA please"`,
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
  const kept = (before, now, serves) =>
    keepingAnswers(before === null ? null : ledger([before]), [now], serves)[0];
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
  // A row a family core marks is the core's to write: its note is not the guide's words.
  const marked = `inherited from the family core at 0123456789ab; proposed by the guide; confirmed by ${OWNER} on ${DAY}`;
  assert.equal(kept({ ...row, note: marked }, { ...row, note: proposal }).note, proposal);
  assert.equal(kept({ ...row, note: marked }, row).note, undefined);
});

// ---- decide-records-a-refusal-and-changes-nothing -----------------------------------------------

test("the status names each answer no command carried out: the row, the words, who and when, and where the value still stands", () => {
  const dir = repo();
  answer(dir, THREE);
  const said = node("status.mjs", "--target", dir);
  assert.notEqual(said.status, EXIT.wrong, said.stderr);
  const line = said.stdout.split("\n").find((item) => item.startsWith("answers not carried out: "));
  assert.ok(line, "the status has no line «answers not carried out»");
  assert.ok(
    line.includes(
      `source-color (refused by ${OWNER} on ${DAY}: Use our brand green; the row names ${BLUEPRINT})`,
    ),
    line,
  );
  assert.ok(line.includes(`conformance-level (answered by ${OWNER} on ${DAY}: AAA please;`), line);
  assert.ok(!line.includes("product-type"), line);
  assert.match(line, /no command changed the value/);
  assert.match(line, /\/design-assembly:change ID --to VALUE/);
  const answersOf = (where) =>
    JSON.parse(node("status.mjs", "--target", where, "--json").stdout).answers;
  assert.deepEqual(ids(answersOf(dir).not_carried_out), ["conformance-level", "source-color"]);
  // Carried out through change --to, the row is the guide's again and leaves the line.
  const settled = settledChoice(dir, "conformance-level");
  put(
    dir,
    BLUEPRINT,
    JSON.stringify(blueprintWithChoice(settled, "AAA", { by: OWNER, on: "2026-12-07" })),
  );
  guide(dir);
  assert.deepEqual(ids(answersOf(dir).not_carried_out), ["source-color"]);
  // A repository where nothing was refused has no such line and no such key.
  const quiet = repo();
  assert.doesNotMatch(node("status.mjs", "--target", quiet).stdout, /answers not carried out/);
  assert.equal(answersOf(quiet).not_carried_out, undefined);
  // What is left is a limit, written down: the audit still counts the row as answered.
  const counted = audit(dir).decisions.find((item) => item.id === "source-color");
  assert.equal(counted.state, "recorded");
  assert.equal(limitOf("decide-records-a-refusal-and-changes-nothing").status, "open");
});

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

// ---- decide-answer-kept-in-the-note --------------------------------------------------------------

test("on a branch, a judgment whose note loses the owner's name or is taken away is red, and a note written by hand as an answer is red", () => {
  const dir = repo();
  answer(dir, THREE);
  commitAll(dir, "The owner answered");
  const base = text(dir, LEDGER);
  const refused = `proposed by the guide; refused by ${OWNER} on ${DAY}: Use our brand green`;
  put(dir, LEDGER, base.replace(refused, "proposed by the guide"));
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
