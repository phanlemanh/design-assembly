// Spec 0033, work B (criteria 6 to 9, M7, M8, M11): the owner's answer on the decision sheet is
// carried out, or said plainly not to be. A value the owner gives for a choice of the blueprint is
// written into the blueprint with their name and day, the guide runs again, the row keeps their
// name and the gate stays green, the wall of the root colour included, which takes the colour the
// tool solves from the owner's answer only where every other input of the solving is the owner's
// on this branch or as the main branch has it. A refusal, or words that read as no value, are
// recorded as today, and the audit calls the row refused while the repository keeps what was
// refused. Each test runs the commands on a throwaway repository; no model, no network.
//
// Red before the code (spec 0033, step 1): each test that is red today carries the mark of step 3,
// which takes it off. The tests that guard what must not change carry none.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

import { audit } from "../scripts/audit.mjs";
import { blueprintWithChoice, settledChoice } from "../scripts/change-decision.mjs";
import { EXIT } from "../scripts/command.mjs";
import { withoutLengths } from "../scripts/lengths.mjs";
import { status } from "../scripts/status.mjs";
import { hashOf } from "../templates/tools/design-assembly/answers.mjs";
import { readState, runChecks } from "../templates/tools/design-assembly/check.mjs";
import { rootColour } from "../templates/tools/design-assembly/owner-calls.mjs";
import { parseNotes, RELEASE_NOTES } from "../templates/tools/design-assembly/release-notes.mjs";
import {
  buildTheme,
  renderBlock,
  START,
  withoutBlock,
} from "../templates/tools/design-assembly/theme.mjs";
import { readWaiting } from "../templates/tools/design-assembly/waiting.mjs";
import { aaaFloor, passingFloor, roleWords } from "./helpers/answered-roles.mjs";
import { commitAll, git } from "./helpers/brief-repo.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = path.resolve(PLUGIN, "../..");
const script = (name) => path.join(PLUGIN, "scripts", name);
const LAYERS = JSON.parse(readFileSync(path.join(PLUGIN, "references/layers.json"), "utf8")).layers;
const LEDGER = "design/decisions.yaml";
const BLUEPRINT = "design/blueprint.json";
const THEME = "design/theme.json";
const CSS = "src/index.css";
const ANSWERS = "design/answers";
const OWNER = "Owner Of The Sample";
const DAY = "2026-12-09";
const STEP_3 = { todo: "spec 0033, step 3: an answer is carried out" };

const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));
const empty = (name = "design-answers-carried-") => {
  const dir = mkdtempSync(path.join(tmpdir(), name));
  made.push(dir);
  return dir;
};
const put = (dir, file, content) => {
  mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  writeFileSync(path.join(dir, file), content);
};
const text = (dir, file) => readFileSync(path.join(dir, file), "utf8");
const json = (dir, file) => JSON.parse(text(dir, file));
const node = (name, ...args) => spawnSync(execPath, [script(name), ...args], { encoding: "utf8" });
const ids = (list) => list.map((item) => item.id);
const noteOf = (dir, id) =>
  new RegExp(`  - id: ${id}\\n(?:    (?!note:).*\\n)*    note: (.*)\\n`).exec(
    text(dir, LEDGER),
  )?.[1];

// A repository the guide was applied to with every answer proposed by the guide, as the tests of
// item 28.3 build it (test-answered-rows-kept.mjs): committed on its main branch, the tests work on
// a branch, where the gate compares. `foundations` changes the layer the guide applies; `files` adds
// files before the guide runs. Applying is slow, so each kind is built once.
const FOUNDATIONS = {
  source_color: "#0246ff",
  type_scale: "standard",
  spacing_unit: "4px",
  corner_radius: "small",
  text_font: "floor",
  heading_font: "text",
};
const built = new Map();
function build({ foundations = {}, files = {}, floor = passingFloor } = {}) {
  const dir = empty();
  put(dir, CSS, floor(withoutLengths(withoutBlock(text(ROOT, CSS)))));
  put(dir, "Makefile", text(ROOT, "Makefile"));
  for (const [file, content] of Object.entries(files)) put(dir, file, content);
  const choices = {
    context: { product_type: "application", conformance_level: "AA" },
    patterns: { record_panel: "beside" },
    foundations: { ...FOUNDATIONS, ...foundations },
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
  return dir;
}
function applied(dir, edit = (blueprint) => blueprint) {
  put(dir, BLUEPRINT, JSON.stringify(edit(json(dir, BLUEPRINT))));
  const run = node("apply.mjs", "--target", dir);
  assert.equal(run.status, 0, run.stderr);
  git(dir, "init", "--quiet");
  git(dir, "symbolic-ref", "HEAD", "refs/heads/main");
  commitAll(dir, "The sample, as the guide wrote it");
  git(dir, "checkout", "--quiet", "-b", "work");
  return dir;
}
function repo(kind = "proposed") {
  if (!built.has(kind)) built.set(kind, KINDS[kind]());
  const dir = empty();
  cpSync(built.get(kind), dir, { recursive: true });
  return dir;
}
// A font of the sources ledger, kept as files of the repository, as test-font-source.mjs writes it.
const FONT_FILE = "src/fonts/brand-sans.woff2";
const FONT_BYTES = "wOF2 not a real font, only bytes to hash\n";
const FONT_ROW = "design/sources/brand-sans.json";
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const KINDS = {
  // The source colour, like every other choice, a proposal of the guide nobody confirmed.
  proposed: () => applied(build()),
  // The same, on a floor whose muted text reaches 7:1, so the gate can be green at level AAA.
  "aaa-floor": () => applied(build({ floor: aaaFloor })),
  // The source colour read from a design file the owner gave: never the owner's answer (decision
  // 0176), as the setup records it.
  "read-from-file": () =>
    applied(build({ files: { "design/brand.json": '{ "color": "#0246ff" }\n' } }), (blueprint) => {
      const foundations = blueprint.layers.foundations;
      foundations.source = "repo";
      foundations.read_from = "design/brand.json";
      foundations.read = ["source_color"];
      return blueprint;
    }),
  // The text in a font of the sources ledger, kept as files of the repository.
  font: () => withFont(),
};
const withFont = () => {
  const row = {
    version: 1,
    id: "brand-sans",
    kind: "font",
    title: "Brand Sans",
    family: "Brand Sans",
    pin: { files: [{ file: FONT_FILE, sha256: sha(FONT_BYTES), weight: "100 900" }] },
    licence: "Bought for this product: the owner holds the licence.",
  };
  return applied(
    build({
      foundations: { text_font: "source:brand-sans" },
      files: { [FONT_FILE]: FONT_BYTES, [FONT_ROW]: `${JSON.stringify(row, null, 2)}\n` },
    }),
  );
};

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
const checksOf = (dir) => runChecks(readState(dir, { fetch: false }));
const problemOf = (dir, id) => checksOf(dir).find((item) => item.id === id)?.problem ?? null;
const failing = (dir) =>
  checksOf(dir)
    .filter((item) => item.problem)
    .map((item) => `${item.id}: ${item.problem}`);
const waitingIds = (dir) => ids(readWaiting(dir)?.rows ?? []).sort();
const notesCount = (dir) =>
  existsSync(path.join(dir, RELEASE_NOTES))
    ? parseNotes(text(dir, RELEASE_NOTES)).entries.length
    : 0;
// Every entry of the files of answers, the newest file last.
const answerEntries = (dir) =>
  existsSync(path.join(dir, ANSWERS))
    ? readdirSync(path.join(dir, ANSWERS))
        .filter((name) => name.endsWith(".json"))
        .sort()
        .flatMap((name) => json(dir, `${ANSWERS}/${name}`).entries)
    : [];
// The root colour line the tool solves from the theme's inputs as they stand: what the guide writes.
const solvedRoot = (dir, inputs = json(dir, THEME).inputs) =>
  rootColour(renderBlock(buildTheme(inputs, text(dir, CSS))));
const rootOf = (dir) => rootColour(text(dir, CSS));
// The stylesheet with the part outside the plugin's block changed by `edit`.
const outsideBlock = (css, edit) => {
  const at = css.indexOf(START);
  return at === -1 ? edit(css) : `${edit(css.slice(0, at))}${css.slice(at)}`;
};

// ---- criterion 6: a value answered for a choice of the blueprint is carried out ------------------

// Level AAA moves the primary: criterion 6 holds the wall green for it only where the source colour
// already stands on the owner's word, so that row is kept first, on a floor whose muted text reaches
// 7:1. The source colour is carried out on the sample as the guide wrote it.
const CARRIED = [
  {
    id: "conformance-level",
    layer: "context",
    key: "conformance_level",
    value: "AAA",
    kind: "aaa-floor",
    first: ["source-color giữ"],
  },
  { id: "source-color", layer: "foundations", key: "source_color", value: "#0a7f3f" },
];

test(
  "spec 0033, criterion 6: a value answered for a choice of the blueprint is carried out: the blueprint holds it with the name and the day, the guide ran, the row stands in the owner's name and is not asked again, a release note is added, and the gate is green",
  STEP_3,
  () => {
    for (const { id, layer, key, value, kind, first = [] } of CARRIED) {
      const dir = repo(kind);
      if (first.length > 0) answer(dir, first);
      const notes = notesCount(dir);
      answer(dir, [`${id} ${value}`]);
      const blueprint = json(dir, BLUEPRINT).layers[layer];
      assert.equal(blueprint.choice[key], value, id);
      assert.deepEqual(blueprint.answered?.[key], { by: OWNER, on: DAY }, id);
      // The guide ran: the theme it writes from the blueprint reads the value.
      const inputs = json(dir, THEME).inputs;
      assert.equal(key === "source_color" ? inputs.sourceColor : inputs.conformanceLevel, value);
      // The row says the value it now holds, in the owner's name, and nothing asks it again.
      const note = noteOf(dir, id) ?? "";
      assert.ok(note.includes(`about ${key} ${value}`), note);
      assert.ok(note.includes(OWNER), note);
      assert.ok(!ids(status(dir).waiting).includes(id), `${id} is asked again`);
      // The file of answers holds the words at both places.
      const places = answerEntries(dir).map((entry) => entry.where);
      assert.ok(places.includes(`decision:${id}`), places.join(", "));
      assert.ok(places.includes(`blueprint:${key}`), places.join(", "));
      assert.ok(notesCount(dir) > notes, `${id}: no entry on the release notes`);
      assert.deepEqual(failing(dir), [], id);
      // The guide run again keeps it all.
      guide(dir);
      assert.equal(noteOf(dir, id), note, id);
      assert.ok(!ids(status(dir).waiting).includes(id), `${id} is asked again`);
      assert.deepEqual(failing(dir), [], id);
    }
  },
);

test(
  "spec 0033, criterion 6 (M7): a colour is carried out in one spelling, lower case: the blueprint, the about of the note and the file of answers all say #0a7f3f",
  STEP_3,
  () => {
    const dir = repo();
    answer(dir, ["source-color #0A7F3F"]);
    assert.equal(json(dir, BLUEPRINT).layers.foundations.choice.source_color, "#0a7f3f");
    assert.ok((noteOf(dir, "source-color") ?? "").includes("about source_color #0a7f3f"));
    const entries = answerEntries(dir);
    assert.ok(entries.some((entry) => entry.where === "decision:source-color"));
    const held = entries.filter((entry) => entry.where === "blueprint:source_color").at(-1);
    assert.equal(held?.of, hashOf("#0a7f3f"));
  },
);

// ---- criterion 6, M11: the wall of the root colour takes the colour solved from the owner's answer

test(
  "spec 0033, criterion 6 (M11): the source colour carried out passes the wall with no new question, since the root colour line is what the tool solves from it; edited by hand, or resting on words no answer holds, it is red",
  STEP_3,
  () => {
    const dir = repo();
    const asked = waitingIds(dir);
    const before = rootOf(dir);
    answer(dir, ["source-color #0a7f3f"]);
    assert.deepEqual(waitingIds(dir), asked);
    assert.equal(json(dir, THEME).inputs.sourceColor, "#0a7f3f");
    assert.notEqual(rootOf(dir), before);
    assert.equal(rootOf(dir), solvedRoot(dir));
    assert.equal(problemOf(dir, "owner-calls"), null);
    // The root colour line edited by hand afterwards.
    const css = text(dir, CSS);
    put(dir, CSS, css.replace(`--primary: ${rootOf(dir)};`, "--primary: oklch(0.5 0.2 150);"));
    assert.equal(rootOf(dir), "oklch(0.5 0.2 150)");
    assert.match(problemOf(dir, "owner-calls") ?? "", /source-color/);
    put(dir, CSS, css);
    assert.equal(problemOf(dir, "owner-calls"), null);
    // The same colour, with the owner's words on its row written by hand: no answer holds them.
    const byHand = repo();
    const blueprint = json(byHand, BLUEPRINT);
    blueprint.layers.foundations.choice.source_color = "#0a7f3f";
    put(byHand, BLUEPRINT, JSON.stringify(blueprint));
    guide(byHand);
    const said = `proposed by the guide; about source_color #0a7f3f; answered by ${OWNER} on ${DAY}: #0a7f3f`;
    put(
      byHand,
      LEDGER,
      text(byHand, LEDGER).replace(
        /( {2}- id: source-color\n(?: {4}.*\n)*?) {4}note: .*\n/,
        `$1    note: ${JSON.stringify(said)}\n`,
      ),
    );
    assert.equal(noteOf(byHand, "source-color"), JSON.stringify(said));
    assert.equal(rootOf(byHand), rootOf(dir));
    assert.match(problemOf(byHand, "owner-calls") ?? "", /source-color/);
  },
);

test(
  "spec 0033, criterion 6 (M11): once the source colour is carried out and the guide runs again, its row still stands in the owner's name, says about source_color #0a7f3f, and the wall is green",
  STEP_3,
  () => {
    const dir = repo();
    answer(dir, ["source-color #0a7f3f"]);
    guide(dir);
    const note = noteOf(dir, "source-color") ?? "";
    assert.ok(note.includes("about source_color #0a7f3f"), note);
    assert.ok(note.includes(OWNER), note);
    assert.equal(problemOf(dir, "owner-calls"), null);
  },
);

test(
  "spec 0033, criterion 6 (M11): with the source colour carried out, a branch that also changes the share of the primary on hover, the background the stylesheet declares outside the plugin's block, or a choice the owner did not answer on the branch, is red at the wall; the colour alone is green",
  STEP_3,
  () => {
    const alone = repo();
    answer(alone, ["source-color #0a7f3f"]);
    assert.equal(problemOf(alone, "owner-calls"), null);
    // The library's button paints a share of the primary on hover: the theme solves for it.
    const hover = repo();
    put(
      hover,
      "src/components/ui/button.tsx",
      'export const buttonVariants = {\n  variant: {\n    default: "bg-primary text-primary-foreground hover:bg-primary/80",\n  },\n};\n',
    );
    answer(hover, ["source-color #0a7f3f"]);
    assert.deepEqual(json(hover, THEME).inputs.primaryHover, { light: 0.8, dark: 0.8 });
    assert.equal(rootOf(hover), solvedRoot(hover));
    assert.notEqual(rootOf(hover), rootOf(alone));
    assert.match(problemOf(hover, "owner-calls") ?? "", /source-color/);
    // The background of :root the floor declares, outside the plugin's block.
    const ground = repo();
    put(
      ground,
      CSS,
      outsideBlock(text(ground, CSS), (css) =>
        css.replace("--background: oklch(1 0 0);", "--background: oklch(0.93 0 0);"),
      ),
    );
    answer(ground, ["source-color #0a7f3f"]);
    assert.equal(rootOf(ground), solvedRoot(ground));
    assert.notEqual(rootOf(ground), rootOf(alone));
    assert.match(problemOf(ground, "owner-calls") ?? "", /source-color/);
    // A choice of the blueprint that moves the primary, changed by hand on the branch with no
    // answer of the owner, and the guide run after it.
    const unasked = repo();
    answer(unasked, ["source-color #0a7f3f"]);
    const blueprint = json(unasked, BLUEPRINT);
    blueprint.layers.context.choice.conformance_level = "AAA";
    put(unasked, BLUEPRINT, JSON.stringify(blueprint));
    guide(unasked);
    assert.equal(json(unasked, THEME).inputs.conformanceLevel, "AAA");
    assert.equal(rootOf(unasked), solvedRoot(unasked));
    assert.notEqual(rootOf(unasked), rootOf(alone));
    assert.match(problemOf(unasked, "owner-calls") ?? "", /source-color/);
  },
);

test(
  "spec 0033, criterion 6 (M11): where the owner kept the source colour, the level AAA answered and carried out moves the primary, and the wall is green with no new question",
  STEP_3,
  () => {
    const dir = repo();
    answer(dir, ["source-color giữ"]);
    assert.equal(
      noteOf(dir, "source-color"),
      `"proposed by the guide; about source_color #0246ff; confirmed by ${OWNER} on ${DAY}"`,
    );
    const asked = waitingIds(dir);
    const before = rootOf(dir);
    answer(dir, ["conformance-level AAA"]);
    assert.equal(json(dir, THEME).inputs.conformanceLevel, "AAA");
    assert.notEqual(rootOf(dir), before);
    assert.equal(rootOf(dir), solvedRoot(dir));
    assert.deepEqual(waitingIds(dir), asked);
    assert.equal(problemOf(dir, "owner-calls"), null);
  },
);

test(
  "spec 0033, criterion 6 (M11): where the source colour was read from a design file and the owner never answered it, the level AAA carried out moves the primary, and the wall asks the question for the colour written, as today",
  STEP_3,
  () => {
    const dir = repo("read-from-file");
    assert.match(noteOf(dir, "source-color") ?? "", /read from the design file/);
    const before = rootOf(dir);
    answer(dir, ["conformance-level AAA"]);
    assert.equal(json(dir, THEME).inputs.conformanceLevel, "AAA");
    assert.notEqual(rootOf(dir), before);
    const wall = problemOf(dir, "owner-calls") ?? "";
    assert.ok(wall.includes(`source-color:${rootOf(dir)}`), wall);
    assert.match(wall, /decide --ask/);
  },
);

// Green today: what the wall does once the level is changed by today's road (change --to, the guide
// run after it), on a source colour nobody answered. The new road must not take it.
test("spec 0033, criterion 6 (M11): where the source colour was read from a design file, the level AAA written by today's road moves the primary, and the wall asks the question for the colour written", () => {
  const dir = repo("read-from-file");
  const before = rootOf(dir);
  const settled = settledChoice(dir, "conformance-level");
  put(dir, BLUEPRINT, JSON.stringify(blueprintWithChoice(settled, "AAA", { by: OWNER, on: DAY })));
  guide(dir);
  assert.notEqual(rootOf(dir), before);
  const wall = problemOf(dir, "owner-calls") ?? "";
  assert.ok(wall.includes(`source-color:${rootOf(dir)}`), wall);
  assert.match(wall, /holds no answer/);
});

// Green today: a branch that brings a tool whose solving differs, the data as it was. The source
// colour is answered first, so once step 3 is built the wall reads the colour solved from the
// owner's answer (the new road) and this test holds it. Step 3 must show in its pull request that
// the same repository with the copy of the tool unchanged is green at the wall (criterion 6 (M11),
// «the source colour carried out passes the wall»), so this one is red for the copy alone.
test("spec 0033, M11, condition 2: a branch whose copy of the tool solves the primary another way, the owner's colour and every other input as they were, is red at the wall", async () => {
  const dir = repo();
  answer(dir, ["source-color #0a7f3f"]);
  const copy = path.join(dir, "tools/design-assembly/theme.mjs");
  assert.ok(existsSync(copy), "the guide lays a copy of the tool in the repository");
  const solving = readFileSync(copy, "utf8");
  const other = solving.replace("AA: { text: 4.5,", "AA: { text: 6.5,");
  assert.notEqual(other, solving);
  writeFileSync(copy, other);
  const tool = await import(`${pathToFileURL(copy).href}?other`);
  const css = text(dir, CSS);
  const before = rootOf(dir);
  const moved = rootColour(tool.renderBlock(tool.buildTheme(json(dir, THEME).inputs, css)));
  assert.notEqual(moved, before);
  put(dir, CSS, css.replace(`--primary: ${before};`, `--primary: ${moved};`));
  assert.equal(rootOf(dir), moved);
  assert.match(problemOf(dir, "owner-calls") ?? "", /source-color/);
});

test(
  "spec 0033, M11, condition 3: a fault of a typeface unrelated to the colour does not turn the wall red: the colour is judged as the generated block is, solved again without the fonts",
  STEP_3,
  () => {
    const dir = repo("font");
    const before = rootOf(dir);
    answer(dir, ["source-color #0a7f3f"]);
    assert.notEqual(rootOf(dir), before);
    assert.equal(problemOf(dir, "owner-calls"), null);
    // The font file is no longer the one pinned: the typeface's fault, said under its row.
    put(dir, FONT_FILE, `${FONT_BYTES}changed`);
    assert.match(problemOf(dir, "typeface") ?? "", /not the file it was pinned with/);
    assert.equal(problemOf(dir, "generated"), null);
    assert.equal(problemOf(dir, "owner-calls"), null);
  },
);

// ---- criteria 7 and 8: a refusal, or words that read as no value, are said to be refused --------

const REFUSED = ["conformance-level AAA please", "source-color bác Use our brand green"];
// What today's recording writes on the release notes for answers like these: one entry for the
// answers of the call, since the ledger they are written in holds rules. Criterion 7 keeps it.
const NOTES_OF_A_RECORDING = 1;

test(
  "spec 0033, criterion 7: a refusal, and words that read as no value, are recorded as today and nothing else is written; the audit calls each row refused, not answered",
  STEP_3,
  () => {
    const dir = repo();
    const kept = [BLUEPRINT, THEME, CSS].map((file) => text(dir, file));
    const coverage = audit(dir).coverage.answered;
    const notes = notesCount(dir);
    const entries = answerEntries(dir).length;
    answer(dir, REFUSED);
    assert.deepEqual(
      [BLUEPRINT, THEME, CSS].map((file) => text(dir, file)),
      kept,
    );
    // The release notes as today's recording leaves them, and the file of answers holds the words
    // on the rows of the ledger only: nothing for the blueprint.
    assert.equal(notesCount(dir), notes + NOTES_OF_A_RECORDING);
    const added = answerEntries(dir).slice(entries);
    assert.ok(added.length > 0, "no entry in the file of answers");
    assert.deepEqual(
      added.filter((entry) => !entry.where.startsWith("decision:")),
      [],
    );
    assert.equal(
      noteOf(dir, "conformance-level"),
      `"proposed by the guide; about conformance_level AA; answered by ${OWNER} on ${DAY}: AAA please"`,
    );
    assert.equal(
      noteOf(dir, "source-color"),
      `"proposed by the guide; about source_color #0246ff; refused by ${OWNER} on ${DAY}: Use our brand green"`,
    );
    const decisions = audit(dir).decisions;
    const of = (id) => decisions.find((item) => item.id === id);
    assert.equal(of("conformance-level").state, "refused");
    assert.equal(of("source-color").state, "refused");
    const core = ["conformance-level", "source-color"].filter((id) => of(id).core).length;
    assert.ok(core > 0, "neither row is core, so the count of answered rows says nothing");
    assert.equal(audit(dir).coverage.answered, coverage - core);
  },
);

test(
  "spec 0033, criterion 8: the status lists each refused row with who refused it, the day, what the repository still holds and the command that changes it; changed by hand and the guide run again, the row is gone from the list and no longer refused",
  STEP_3,
  () => {
    const dir = repo();
    answer(dir, REFUSED);
    const said = node("status.mjs", "--target", dir);
    assert.notEqual(said.status, EXIT.wrong, said.stderr);
    // What the repository still holds is said as such («holds <value>»), so the refusal's own note,
    // which also names the value it was about, cannot stand in for it.
    for (const [id, key, holds] of [
      ["conformance-level", "conformance_level", /\bholds\b[^;]*?\bAA\b/],
      ["source-color", "source_color", /\bholds\b[^;]*?#0246ff\b/],
    ]) {
      const line = said.stdout.split("\n").find((one) => one.includes(id) && /refused/.test(one));
      assert.ok(line, `${id}: no line of the status names it refused`);
      assert.ok(line.includes(OWNER) && line.includes(DAY), line);
      assert.match(line, holds, key);
      assert.ok(line.includes(`change ${id} --to`), line);
    }
    const listed = () =>
      ids(JSON.parse(node("status.mjs", "--target", dir, "--json").stdout).answers.refused ?? []);
    assert.deepEqual(listed().sort(), ["conformance-level", "source-color"]);
    // The refused value changed by hand in the blueprint, and the guide run again.
    const blueprint = json(dir, BLUEPRINT);
    blueprint.layers.foundations.choice.source_color = "#0a7f3f";
    put(dir, BLUEPRINT, JSON.stringify(blueprint));
    guide(dir);
    assert.deepEqual(listed(), ["conformance-level"]);
    assert.notEqual(
      audit(dir).decisions.find((item) => item.id === "source-color").state,
      "refused",
    );
    const after = node("status.mjs", "--target", dir).stdout;
    assert.ok(
      !after.split("\n").some((one) => one.includes("source-color") && /refused/.test(one)),
      after,
    );
  },
);

// ---- criterion 9: the decision sheet says what was carried out ----------------------------------

test(
  "spec 0033, criterion 9: the decision sheet lists an answer carried out as carried out, and says «no command changes anything» only of a refusal and of words that read as no value",
  STEP_3,
  () => {
    const dir = repo();
    answer(dir, [
      "conformance-level AAA",
      "source-color bác Use our brand green",
      "product-type please",
    ]);
    const sheet = node("decide.mjs", "--target", dir);
    assert.ok([EXIT.done, EXIT.work].includes(sheet.status), sheet.stderr);
    const lines = sheet.stdout.split("\n");
    const nothing = lines.find((line) => line.includes("no command changes anything"));
    // A refusal, and words that read as no value.
    assert.ok(nothing?.includes("source-color"), sheet.stdout);
    assert.ok(nothing.includes("product-type"), nothing);
    assert.ok(!nothing.includes("conformance-level"), nothing);
    assert.ok(
      lines.some((line) => /carried out/.test(line) && line.includes("conformance-level")),
      sheet.stdout,
    );
  },
);
