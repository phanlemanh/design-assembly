// Setup in one sitting (spec 0028): the draft says the destination first and counts the owner's
// cards; nothing easy to undo is asked, it is chosen and declared; no licence is asked anywhere;
// the build does not stop; with no one there the foundation is still laid; setup is one change on
// a branch of its own; and the codes of the plugin's limits stay with the machine. Every
// repository is a fixture in a temporary folder; the network is unreachable, and PATH holds only
// node and a git that writes each call down.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { env, execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { PERSON_CALLS } from "../scripts/audit.mjs";
import { candidateFrom } from "../scripts/bring-in.mjs";
import { PARTS, STATES } from "../scripts/release-parts.mjs";
import { readBlock } from "../templates/tools/design-assembly/theme.mjs";
import { bornFloor, cleanupFoundation, questionsOf } from "./helpers/foundation-repo.mjs";
import { noteWritten, openJournal, openSetup } from "../scripts/setup-journal.mjs";
import { SAMPLE } from "./helpers/saved-design-sample.mjs";
import { savedFile } from "./helpers/saved-design-writer.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PLUGIN = path.resolve(HERE, "..");
const SCRIPTS = path.join(PLUGIN, "scripts");
const NO_NETWORK = path.join(HERE, "helpers/no-network.mjs");
const ON = "2026-12-04";
const OWNER = "Owner Name";
const UNREVIEWED = "máy chọn, chưa ai duyệt";
const NOT_STATED = "không nêu";

const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));
after(cleanupFoundation);
const scratch = (name) => {
  const dir = mkdtempSync(path.join(tmpdir(), `design-one-sitting-${name}-`));
  made.push(dir);
  return dir;
};
const put = (dir, file, content) => {
  mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  writeFileSync(path.join(dir, file), content);
};
const text = (dir, file) => readFileSync(path.join(dir, file), "utf8");
const pretty = (data) => `${JSON.stringify(data, null, 2)}\n`;

// A folder of programs to stand for PATH: node, the shell, and a git that writes each call to a log
// before it runs the machine's own git. No other program of the machine is reachable.
function fakePath() {
  const bin = path.join(scratch("bin"), "bin");
  const log = path.join(path.dirname(bin), "calls.log");
  mkdirSync(bin, { recursive: true });
  symlinkSync(execPath, path.join(bin, "node"));
  // The shell and make, which the setup runs the repository's check with (spec 0030).
  symlinkSync("/bin/sh", path.join(bin, "sh"));
  const make = spawnSync("/usr/bin/which", ["make"], { encoding: "utf8" }).stdout.trim();
  if (make) symlinkSync(make, path.join(bin, "make"));
  const git = spawnSync("/usr/bin/which", ["git"], { encoding: "utf8" }).stdout.trim();
  writeFileSync(
    path.join(bin, "git"),
    `#!/bin/sh\necho "git $*" >> "${log}"\nexec "${git}" "$@"\n`,
  );
  chmodSync(path.join(bin, "git"), 0o755);
  return { bin, calls: () => (existsSync(log) ? readFileSync(log, "utf8") : "") };
}
// Git as the tests run it, with a configuration of their own: nothing of the person's is read.
const gitConfig = () => {
  const file = path.join(scratch("git"), "config");
  writeFileSync(file, "[user]\n\tname = Test\n\temail = test@example.invalid\n");
  return file;
};
const GIT_CONFIG = gitConfig();
const gitEnv = { GIT_CONFIG_GLOBAL: GIT_CONFIG, GIT_CONFIG_NOSYSTEM: "1" };

// A script of the plugin, run with the network unreachable and the stand-in PATH.
function run(script, args, { fake = fakePath() } = {}) {
  return spawnSync(execPath, ["--import", NO_NETWORK, path.join(SCRIPTS, script), ...args], {
    encoding: "utf8",
    env: {
      ...env,
      ...gitEnv,
      PATH: fake.bin,
      DESIGN_ASSEMBLY_CORES: path.join(scratch("cores"), "cores.json"),
    },
  });
}
// A check that is always green: these repositories declare none, and the setup runs one (spec 0030).
const CHECK = "true";
const init = (dir, args, options) =>
  run("init.mjs", ["--target", dir, "--on", ON, ...args], options);
const json = (ran) => {
  assert.notEqual(ran.status, 2, ran.stderr);
  return JSON.parse(ran.stdout);
};
// The state of each of the seven parts, by its id, as audit --parts reads it.
const partsOf = (dir) =>
  Object.fromEntries(
    json(run("audit.mjs", ["--target", dir, "--parts", "--json"])).parts.map((part) => [
      part.id,
      part.state,
    ]),
  );
const sheetOf = (dir) => json(run("decide.mjs", ["--target", dir, "--json"]));
const cardsOf = (sheet) => [...sheet.questions, ...sheet.elsewhere];
// The lists of choices the setup declared, from the waiting list.
const setupLists = (dir) => questionsOf(dir).filter((row) => row.item === "chosen:setup");
const setupChoices = (dir) => setupLists(dir).flatMap((list) => list.choices);

// ---- 1. the draft says the destination first ---------------------------------------------------

test("the draft says the destination first", () => {
  const dir = bornFloor();
  const today = partsOf(dir);
  const draft = init(dir, ["--starter", "--dry-run"]);
  assert.notEqual(draft.status, 2, draft.stderr);
  const lines = draft.stdout.split("\n");
  assert.equal(lines[0], "destination:", draft.stdout);
  const promised = {};
  PARTS.forEach((part, index) => {
    const line = lines[index + 1];
    const said = new RegExp(`^  ${part.id} ${part.name}: (.+) → (.+)$`).exec(line);
    assert.ok(said, `${part.id}: ${line}`);
    assert.equal(said[1], today[part.id], `${part.id} today`);
    assert.ok(Object.values(STATES).includes(said[2]), `${part.id}: ${said[2]}`);
    promised[part.id] = said[2];
  });
  const real = init(dir, ["--starter"]);
  assert.notEqual(real.status, 2, real.stderr);
  assert.deepEqual(partsOf(dir), promised);
});

// ---- 2. the draft counts the owner's cards -----------------------------------------------------

test("the draft counts the owner's cards", () => {
  const dir = bornFloor();
  const draft = init(dir, ["--starter", "--dry-run"]);
  const said = /^cards: (\d+) for the owner, on one sheet/m.exec(draft.stdout);
  assert.ok(said, draft.stdout);
  assert.match(draft.stdout, /^one branch, one commit/m);
  const real = init(dir, ["--starter"]);
  assert.notEqual(real.status, 2, real.stderr);
  assert.equal(cardsOf(sheetOf(dir)).length, Number(said[1]));
});

// ---- 3. nothing easy to undo is asked at setup -------------------------------------------------

test("nothing easy to undo is asked at setup", () => {
  assert.deepEqual(Object.keys(PERSON_CALLS), ["source-color"]);
  for (const args of [[], ["--starter"]]) {
    const dir = bornFloor();
    const ran = init(dir, args);
    assert.notEqual(ran.status, 2, ran.stderr);
    const waiting = questionsOf(dir);
    assert.ok(!waiting.some((row) => row.id === "repo-declares"), `${args}: repo-declares asked`);
    const asked = cardsOf(sheetOf(dir)).map((card) => card.id);
    for (const id of ["repo-declares", "product-type", "conformance-level"]) {
      assert.ok(!asked.includes(id), `${args}: ${id} is a card: ${asked.join(", ")}`);
    }
    assert.ok(!asked.some((id) => id.startsWith("plug-")), `${args}: ${asked.join(", ")}`);
    // Each is a line of the list the setup declared: what was chosen, on what, and how to change.
    const choices = setupChoices(dir);
    // One setup writes one list, its writers adding to it (the coordinator's review of spec 0028).
    assert.deepEqual(
      setupLists(dir).map((list) => list.id),
      ["chosen-setup-1"],
      `${args}: one list of what the setup chose`,
    );
    for (const id of ["repo-declares", "product-type", "conformance-level"]) {
      const line = choices.find((choice) => choice.where === `decision:${id}`);
      assert.ok(line, `${args}: no declared line for ${id}: ${JSON.stringify(choices)}`);
      assert.equal(line.kind, "setup");
      for (const key of ["what", "basis", "change"]) assert.ok(line[key]?.trim(), `${id}.${key}`);
    }
  }
});

// ---- 4. no licence is asked anywhere -----------------------------------------------------------

const INTER = "@fontsource/inter";
function withFontPackage(dir) {
  put(
    dir,
    "package-lock.json",
    pretty({
      name: "sample",
      lockfileVersion: 3,
      packages: {
        "": { name: "sample" },
        [`node_modules/${INTER}`]: { version: "5.0.0" },
        "node_modules/lucide-react": { version: "0.400.0", license: "ISC" },
      },
    }),
  );
  put(dir, `node_modules/${INTER}/package.json`, pretty({ name: INTER, version: "5.0.0" }));
  put(dir, "src/icons/star.svg", '<svg xmlns="http://www.w3.org/2000/svg"></svg>\n');
  return dir;
}

test("no licence is asked anywhere", () => {
  const dir = withFontPackage(bornFloor());
  assert.notEqual(init(dir, ["--starter"]).status, 2);
  const font = run("font-source.mjs", ["--target", dir, "--family", "Inter", "--package", INTER]);
  assert.notEqual(font.status, 2, font.stderr);
  const icons = run("icon-source.mjs", ["--target", dir, "--folder", "src/icons"]);
  assert.notEqual(icons.status, 2, icons.stderr);
  for (const file of ["design/sources/inter.json", "design/sources/icons.json"]) {
    const row = JSON.parse(text(dir, file));
    assert.equal(row.licence, NOT_STATED, file);
    assert.ok(row.licence_from, `${file} says where it looked`);
  }
  // Nothing on the waiting list, the sheet or the status asks a licence.
  assert.deepEqual(
    questionsOf(dir)
      .map((row) => row.id)
      .filter((id) => /licen[cs]e/i.test(id)),
    [],
  );
  const cards = cardsOf(sheetOf(dir));
  assert.deepEqual(
    cards.filter((card) => /licen[cs]e/i.test(`${card.id} ${card.question}`)).map((c) => c.id),
    [],
  );
  const status = run("status.mjs", ["--target", dir]);
  assert.doesNotMatch(status.stdout, /licence-|Which licence|Who holds the right/);
  // The gate holds the two rows: their pins hold, and no sentence of a person is missing.
  const gate = spawnSync(
    execPath,
    [path.join(dir, "tools/design-assembly/check.mjs"), "--target", dir],
    { encoding: "utf8" },
  );
  const said = `${gate.stdout}${gate.stderr}`;
  assert.doesNotMatch(said, /design\/sources\/(inter|icons)\.json[^\n]*licen/);
  // No skill tells the agent to ask anyone a licence.
  for (const name of readdirSync(path.join(PLUGIN, "skills"))) {
    const page = text(path.join(PLUGIN, "skills", name), "SKILL.md");
    const asks = page
      .replace(/\s+/g, " ")
      .split(/(?<=[.:;])\s/)
      .filter((sentence) => /\bask(s|ed)?\b/i.test(sentence) && /licen[cs]e/i.test(sentence))
      .filter((sentence) => !/\b(nobody|no one|never)\b/i.test(sentence));
    assert.deepEqual(asks, [], name);
  }
});

// ---- 5. the build step does not stop ------------------------------------------------------------

test("the build step does not stop", () => {
  const dir = withFontPackage(bornFloor());
  put(
    dir,
    "node_modules/lucide-react/package.json",
    pretty({ name: "lucide-react", version: "0.400.0", license: "ISC" }),
  );
  assert.notEqual(init(dir, []).status, 2);
  // The card of the icon set is on the one sheet before anything is built.
  const card = questionsOf(dir).find((row) => row.item === "icon-set:lucide-react");
  assert.ok(card, JSON.stringify(questionsOf(dir).map((row) => row.item)));
  assert.ok(cardsOf(sheetOf(dir)).some((each) => each.id === card.id));
  const answers = path.join(scratch("answers"), "answers.txt");
  writeFileSync(answers, `${card.id} giữ\n`);
  const answered = run("decide.mjs", [
    "--target",
    dir,
    "--answers",
    answers,
    "--by",
    OWNER,
    "--on",
    ON,
  ]);
  assert.notEqual(answered.status, 2, answered.stderr);
  // The build writes the row of the set the owner kept, and asks nothing more.
  const built = run("icon-source.mjs", ["--target", dir, "--recommended"]);
  assert.equal(built.status, 0, `${built.stdout}${built.stderr}`);
  assert.doesNotMatch(built.stdout, /Stop/);
  const open = questionsOf(dir).filter(
    (row) => String(row.item ?? "").startsWith("icon-set:") && row.answer === undefined,
  );
  assert.deepEqual(open, []);
  assert.doesNotMatch(text(path.join(PLUGIN, "skills/new"), "SKILL.md"), /Stop there/);
});

// ---- 6. no one there still lays a foundation ----------------------------------------------------

// The packages the floor's stylesheet imports, as a laid floor has them: installed, and pinned by
// the lockfile; the typeface's package declares its face.
const GEIST = "@fontsource-variable/geist";
const FLOOR_PACKAGES = { tailwindcss: "4.1.0", "tw-animate-css": "1.3.0", shadcn: "3.0.0" };
function withFloorFont(dir) {
  const installed = { ...FLOOR_PACKAGES, [GEIST]: "5.2.8" };
  put(
    dir,
    "package-lock.json",
    pretty({
      name: "sample",
      lockfileVersion: 3,
      packages: {
        "": { name: "sample" },
        ...Object.fromEntries(
          Object.entries(installed).map(([name, version]) => [`node_modules/${name}`, { version }]),
        ),
      },
    }),
  );
  for (const [name, version] of Object.entries(installed)) {
    put(dir, `node_modules/${name}/package.json`, pretty({ name, version }));
  }
  put(
    dir,
    `node_modules/${GEIST}/index.css`,
    '@font-face {\n  font-family: "Geist Variable";\n  src: url(./files/geist-latin-wght-normal.woff2) format("woff2-variations");\n}\n',
  );
  return dir;
}

function laidAlone(dir) {
  withFloorFont(dir);
  const ran = init(dir, ["--starter"]);
  assert.notEqual(ran.status, 2, ran.stderr);
  const block = readBlock(text(dir, "src/index.css"));
  assert.ok(block, "the stylesheet has no generated block");
  assert.ok(block.includes(UNREVIEWED), block.split("\n")[0]);
  const blueprint = JSON.parse(text(dir, "design/blueprint.json"));
  assert.equal(blueprint.layers.context.principles.length, 3);
  const parts = partsOf(dir);
  for (const id of ["P1", "P2"]) {
    assert.ok([STATES.reached, STATES.fallback].includes(parts[id]), `${id}: ${parts[id]}`);
  }
  return blueprint;
}

test("no one there still lays a foundation", () => {
  const plain = laidAlone(bornFloor());
  assert.ok(plain.layers.foundations.direction, "the recommended direction is named");
  const sourced = bornFloor();
  put(sourced, "design/brand.fig", savedFile(SAMPLE));
  const colour = candidateFrom(path.join(sourced, "design/brand.fig")).values.source_color;
  const blueprint = laidAlone(sourced);
  assert.equal(
    String(blueprint.layers.foundations.choice.source_color).toLowerCase(),
    colour.toLowerCase(),
  );
  assert.equal(blueprint.layers.foundations.source, "repo");
});

// ---- 7. setup is one change ---------------------------------------------------------------------

test("setup is one change", () => {
  const dir = bornFloor();
  const fake = fakePath();
  const git = (...args) =>
    spawnSync("git", ["-C", dir, ...args], { encoding: "utf8", env: { ...env, ...gitEnv } });
  const remote = scratch("remote");
  assert.equal(spawnSync("git", ["init", "--bare", remote]).status, 0);
  put(dir, "README.md", "# A product\n");
  for (const args of [
    ["init", "-b", "main"],
    ["add", "-A"],
    ["commit", "-m", "chore: the floor"],
    ["remote", "add", "origin", remote],
  ]) {
    const done = git(...args);
    assert.equal(done.status, 0, done.stderr);
  }
  const ran = init(dir, ["--starter", "--check", CHECK], { fake });
  assert.notEqual(ran.status, 2, ran.stderr);
  // Two files are changed by hand while the setup is open: the setup's own (decision 0176), so they
  // go in its one commit and are named; nothing is left out.
  put(dir, "notes.md", "a note written during the setup\n");
  put(dir, "README.md", "# A product, renamed\n");
  const finished = init(dir, ["--finish"], { fake });
  assert.notEqual(finished.status, 2, finished.stderr);
  assert.notEqual(git("rev-parse", "--abbrev-ref", "HEAD").stdout.trim(), "main");
  assert.equal(git("rev-list", "--count", "main..HEAD").stdout.trim(), "1");
  assert.equal(git("status", "--porcelain").stdout, "");
  assert.match(finished.stdout, /^also committed: .*README\.md/m);
  assert.match(finished.stdout, /^also committed: .*notes\.md/m);
  const committed = git("show", "--name-only", "--format=", "HEAD").stdout;
  for (const file of ["README.md", "notes.md"])
    assert.match(committed, new RegExp(`^${file}$`, "m"));
  assert.match(committed, /^design\/release-notes\.md$/m);
  const notes = git("show", "HEAD:design/release-notes.md").stdout;
  assert.equal(notes.match(/^## /gm)?.length, 1, notes);
  assert.doesNotMatch(fake.calls(), /^git push/m);
});

test("on the person route the colour is taken on the one sheet, never by a second command", () => {
  const dir = bornFloor();
  assert.notEqual(init(dir, []).status, 2);
  const said = run("status.mjs", ["--target", dir]);
  assert.notEqual(said.status, 2, said.stderr);
  assert.doesNotMatch(said.stdout, /adopt --record/);
  assert.doesNotMatch(said.stdout, /^next: \/design-assembly:adopt/m);
  const sheet = sheetOf(dir);
  assert.ok(
    sheet.questions.some((item) => item.id === "source-color"),
    "asked on the sheet",
  );
  assert.ok(!sheet.elsewhere.some((item) => item.id === "source-color"));
});

// A floor made a git repository on main, in one commit, with git run as the tests run it.
function committedFloor() {
  const dir = bornFloor();
  const git = (...args) =>
    spawnSync("git", ["-C", dir, ...args], { encoding: "utf8", env: { ...env, ...gitEnv } });
  for (const args of [
    ["init", "-b", "main"],
    ["add", "-A"],
    ["commit", "-m", "chore: the floor"],
  ]) {
    const done = git(...args);
    assert.equal(done.status, 0, done.stderr);
  }
  return { dir, git };
}
const recordOf = (dir) => path.join(dir, ".git", "design-assembly-setup.json");

test("a run on a repository set up already opens no record and sends no one to --finish", () => {
  const { dir } = committedFloor();
  const fake = fakePath();
  assert.notEqual(init(dir, ["--starter", "--check", CHECK], { fake }).status, 2);
  const finished = init(dir, ["--finish"], { fake });
  assert.equal(finished.status, 0, finished.stderr);
  assert.equal(existsSync(recordOf(dir)), false);
  for (const args of [["--starter"], []]) {
    const again = init(dir, args, { fake });
    assert.notEqual(again.status, 2, again.stderr);
    assert.match(again.stdout, /^route: nothing/m, args.join(" "));
    assert.equal(existsSync(recordOf(dir)), false, `a record was opened by init ${args.join(" ")}`);
    assert.doesNotMatch(again.stdout, /--finish/, args.join(" "));
    assert.match(again.stdout, /^one branch, one commit: this run wrote nothing/m);
  }
});

test("--finish that finds nothing left to commit closes the record and commits nothing", () => {
  const { dir, git } = committedFloor();
  const fake = fakePath();
  assert.notEqual(init(dir, ["--starter", "--check", CHECK], { fake }).status, 2);
  assert.ok(existsSync(recordOf(dir)));
  // The person commits what the setup wrote by hand.
  assert.equal(git("add", "-A").status, 0);
  assert.equal(git("commit", "-m", "chore: by hand").status, 0);
  const head = git("rev-parse", "HEAD").stdout;
  const finished = init(dir, ["--finish"], { fake });
  assert.equal(finished.status, 0, finished.stderr);
  assert.match(finished.stdout, /nothing the setup wrote is left to commit/);
  assert.match(finished.stdout, /the record of the setup is closed/);
  assert.equal(existsSync(recordOf(dir)), false);
  assert.equal(git("rev-parse", "HEAD").stdout, head);
  assert.equal(git("status", "--porcelain").stdout, "");
});

test("the record takes a file written through another spelling of the same folder", () => {
  const real = scratch("record-real");
  mkdirSync(path.join(real, ".git"));
  const link = path.join(scratch("record-link"), "app");
  symlinkSync(real, link);
  openJournal(link, []);
  noteWritten(real, ["design/a.json"]);
  noteWritten(link, ["design/b.json"]);
  noteWritten(realpathSync(real), ["design/c.json"]);
  assert.deepEqual(openSetup(real).files, ["design/a.json", "design/b.json", "design/c.json"]);
});

// ---- 8. limit codes stay with the machine -------------------------------------------------------

const LIMIT_IDS = JSON.parse(readFileSync(path.join(PLUGIN, "references/limits.json"), "utf8"))
  .limits.map((limit) => limit.id)
  .filter((id) => id.split("-").length > 2);
const named = (out) => LIMIT_IDS.filter((id) => out.includes(id));

test("limit codes stay with the machine", () => {
  const dir = bornFloor();
  assert.notEqual(init(dir, ["--starter"]).status, 2);
  const calls = {
    decide: ["decide.mjs", ["--target", dir]],
    status: ["status.mjs", ["--target", dir]],
    audit: ["audit.mjs", ["--target", dir]],
    init: ["init.mjs", ["--target", dir, "--on", ON, "--dry-run"]],
  };
  for (const [name, [script, args]] of Object.entries(calls)) {
    const quiet = run(script, args);
    assert.notEqual(quiet.status, 2, `${name}: ${quiet.stderr}`);
    assert.deepEqual(named(quiet.stdout), [], name);
    const full = run(script, [...args, "--limits"]);
    assert.notEqual(full.status, 2, `${name} --limits: ${full.stderr}`);
  }
  for (const name of ["decide", "status"]) {
    const [script, args] = calls[name];
    assert.ok(named(run(script, [...args, "--limits"]).stdout).length > 0, name);
  }
});
