// The copies of a case run (item 26.4, docs/trials/stage-26-4-baseline-sheet.md): each case gets two
// copies, P and C, in neutral folders of a trusted root; a floor case lays one floor for both, a real
// repository is cloned and never written to or pushed back; the licence line goes into the copy's
// ignored .env and is never printed or kept elsewhere; snapshot and remove work per case.
// Every test works in temporary folders. Run with `node --test tools/scoreboard_case_copies_test.mjs`.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  realpathSync,
  renameSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, test } from "node:test";

import { deletionBlock } from "./scoreboard_copies.mjs";
import {
  builderCommands,
  caseCommand,
  caseNotes,
  caseSpec,
  countCaseBuild,
  newestRepoSetup,
  prepareCaseCopies,
  removeCaseCopies,
  snapshotCase,
} from "./scoreboard_case_copies.mjs";
import * as caseCopies from "./scoreboard_case_copies.mjs";
import { countSilent } from "./scoreboard_count.mjs";

const made = [];
// The plugin of branch P sits beside a notes folder, in <notes>-plugin: gone with it.
after(() =>
  made.forEach((dir) => {
    rmSync(dir, { recursive: true, force: true });
    rmSync(`${dir}-plugin`, { recursive: true, force: true });
  }),
);
const temp = (name) => {
  const dir = mkdtempSync(path.join(tmpdir(), `scoreboard-${name}-`));
  made.push(dir);
  return dir;
};
const git = (dir, ...args) => {
  const out = spawnSync("git", ["-C", dir, ...args], { encoding: "utf8" });
  assert.equal(out.status, 0, out.stderr);
  return out.stdout.trim();
};
const write = (dir, files) => {
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    writeFileSync(path.join(dir, file), text);
  }
};
const commitAll = (dir, message) => {
  git(dir, "add", "-A");
  git(
    dir,
    "-c",
    "user.name=Sample",
    "-c",
    "user.email=s@example.invalid",
    "commit",
    "-qm",
    message,
  );
};
const KEY = "REUI_LICENSE_KEY";
const VALUE = "fake-test-key-0000";

// The lab: this repository at a tag, holding the plugin that branch P runs.
const sampleLab = () => {
  const dir = temp("lab");
  write(dir, { "plugins/design-assembly/README.md": "plugin\n", "src/app.tsx": "x\n" });
  git(dir, "init", "-q", "-b", "main");
  commitAll(dir, "lab");
  git(dir, "tag", "v9.9.9");
  return dir;
};
// A real repository of the case set, with history and a remote of its own.
const sampleReal = () => {
  const dir = temp("real");
  write(dir, {
    ".gitignore": ".env\n.env.*\n",
    ".claude/settings.json": JSON.stringify({
      enabledPlugins: { "feature-loop@kit": true, "superpowers@official": true, "old@kit": false },
    }),
    "design/patterns/grid.md": "grid\n",
    "design/tool-stamp.json": '{"version": "0.76.0"}\n',
    "src/page.tsx": "page\n",
  });
  git(dir, "init", "-q", "-b", "main");
  commitAll(dir, "one");
  write(dir, { "src/other.tsx": "other\n" });
  commitAll(dir, "two");
  git(dir, "remote", "add", "origin", "https://example.invalid/real.git");
  return dir;
};
const sampleEnv = () => {
  const dir = temp("env");
  write(dir, { ".env": `DATABASE_URL=postgres://nothing\n${KEY}=${VALUE}\nOTHER=1\n` });
  return path.join(dir, ".env");
};
// A floor, as repo-setup lays one: the same files in both copies.
const floor = (dir) =>
  write(dir, { ".gitignore": ".env\n", "src/index.css": ":root{}\n", Makefile: "check:\n" });
const prepare = (options) =>
  prepareCaseCopies({ lab: sampleLab(), tag: "v9.9.9", untrustedRootOk: true, floor, ...options });
const tree = (dir) =>
  git(dir, "ls-files")
    .split("\n")
    .map((file) => `${file} ${readFileSync(path.join(dir, file), "utf8")}`)
    .join("\n");
const branchOf = (copies, branch) => copies.find((copy) => copy.branch === branch).dir;

test("a floor case: one floor laid in both copies, neutral folders, one commit, no remote, the record in the case's notes", () => {
  const root = temp("root");
  const notes = temp("notes");
  assert.throws(
    () =>
      prepareCaseCopies({
        lab: sampleLab(),
        tag: "v9.9.9",
        caseId: "a",
        spec: { from: "floor" },
        root,
        notes,
        floor,
      }),
    /not trusted/,
  );
  const copies = prepare({ caseId: "a", spec: { from: "floor" }, root, notes });
  assert.deepEqual(copies.map((copy) => copy.branch).sort(), ["C", "P"]);
  for (const copy of copies) {
    assert.equal(path.dirname(copy.dir), root);
    assert.match(path.basename(copy.dir), /^workbench-[0-9a-f]{6}$/);
    assert.equal(git(copy.dir, "rev-list", "--count", "HEAD"), "1");
    assert.equal(git(copy.dir, "remote"), "");
    assert.equal(git(copy.dir, "rev-parse", "HEAD"), copy.base);
  }
  assert.equal(tree(branchOf(copies, "P")), tree(branchOf(copies, "C")));
  const record = JSON.parse(readFileSync(path.join(caseNotes(notes, "a"), "copies.json"), "utf8"));
  assert.equal(record.case, "a");
  assert.equal(record.made.length, 2);
  // Branch P runs the plugin at the tag, kept in a folder beside the notes: never inside a copy, and
  // never inside the notes, whose questions and ledgers the plugin's own tools could read.
  assert.equal(existsSync(path.join(record.plugin, "README.md")), true);
  assert.ok(record.plugin.startsWith(`${notes}-plugin${path.sep}`), record.plugin);
  assert.equal(existsSync(path.join(branchOf(copies, "P"), "plugins")), false);
  assert.throws(() => prepare({ caseId: "a", spec: { from: "floor" }, root, notes }), /already/);
});

test("a real repository is cloned with its history, its remote removed, and the repository itself left as it was", () => {
  const real = sampleReal();
  const head = git(real, "rev-parse", "HEAD");
  const refs = git(real, "show-ref");
  const root = temp("root");
  const notes = temp("notes");
  const copies = prepare({ caseId: "d", spec: { from: "clone", source: real }, root, notes });
  for (const copy of copies) {
    assert.equal(git(copy.dir, "rev-list", "--count", "HEAD"), "2");
    assert.equal(copy.base, head);
    assert.equal(git(copy.dir, "remote"), "", "nothing can be pushed back");
    assert.equal(existsSync(path.join(copy.dir, "design/tool-stamp.json")), true);
  }
  assert.equal(git(real, "rev-parse", "HEAD"), head);
  assert.equal(git(real, "show-ref"), refs);
  assert.equal(git(real, "status", "--porcelain"), "");
  assert.equal(git(real, "remote", "get-url", "origin"), "https://example.invalid/real.git");
});

test("a struck choice can strip the plugin from branch C of a real repository, in a commit after the base", () => {
  const real = sampleReal();
  const root = temp("root");
  const notes = temp("notes");
  const copies = prepare({
    caseId: "d",
    spec: { from: "clone", source: real, drop_in_C: ["design/tool-stamp.json"] },
    root,
    notes,
  });
  const [p, c] = ["P", "C"].map((branch) => copies.find((copy) => copy.branch === branch));
  assert.equal(existsSync(path.join(p.dir, "design/tool-stamp.json")), true);
  assert.equal(existsSync(path.join(c.dir, "design/tool-stamp.json")), false);
  assert.equal(existsSync(path.join(c.dir, "design/patterns/grid.md")), true);
  // The base is where the copy stood when it was handed over, before the stripping.
  assert.equal(c.base, p.base);
  assert.equal(git(c.dir, "rev-list", "--count", `${c.base}..HEAD`), "1");
  assert.equal(git(c.dir, "status", "--porcelain"), "");
});

test("the licence line goes only into each copy's ignored .env, never into git, the record or a message", () => {
  const root = temp("root");
  const notes = temp("notes");
  const licence = { from: sampleEnv(), key: KEY };
  const copies = prepare({
    caseId: "b",
    spec: { from: "floor", licence: true },
    licence,
    root,
    notes,
  });
  for (const copy of copies) {
    assert.equal(readFileSync(path.join(copy.dir, ".env"), "utf8"), `${KEY}=${VALUE}\n`);
    assert.equal(git(copy.dir, "status", "--porcelain"), "");
    assert.doesNotMatch(git(copy.dir, "log", "-p", "--all"), new RegExp(VALUE));
  }
  const record = readFileSync(path.join(caseNotes(notes, "b"), "copies.json"), "utf8");
  assert.doesNotMatch(record, new RegExp(VALUE));
  assert.match(record, /"licence": true/);
});

test("a copy whose .env git would track, or a missing licence line, makes no copy and never says the value", () => {
  const root = temp("root");
  const notes = temp("notes");
  const licence = { from: sampleEnv(), key: KEY };
  const open = (dir) =>
    write(dir, { ".gitignore": "node_modules/\n", "src/index.css": ":root{}\n" });
  let said = "";
  try {
    prepareCaseCopies({
      lab: sampleLab(),
      tag: "v9.9.9",
      caseId: "b",
      spec: { from: "floor", licence: true },
      licence,
      root,
      notes,
      floor: open,
      untrustedRootOk: true,
    });
  } catch (error) {
    said = error.message;
  }
  assert.match(said, /\.env is not ignored by git/);
  assert.doesNotMatch(said, new RegExp(VALUE));
  assert.deepEqual(readdirSync(root), [], "half a pair is no pair: nothing stays under the root");
  const bare = temp("env");
  write(bare, { ".env": "OTHER=1\n" });
  assert.throws(
    () =>
      prepare({
        caseId: "c",
        spec: { from: "clone", source: sampleReal(), licence: true },
        licence: { from: path.join(bare, ".env"), key: KEY },
        root,
        notes: temp("notes"),
      }),
    /has no REUI_LICENSE_KEY line/,
  );
  assert.deepEqual(readdirSync(root), []);
});

test("a design file named by the case must be there; it is recorded, never copied into a copy", () => {
  const root = temp("root");
  const notes = temp("notes");
  assert.throws(
    () =>
      prepare({
        caseId: "b",
        spec: { from: "floor", design_file: "/nowhere/system.fig" },
        root,
        notes,
      }),
    /the design file \/nowhere\/system\.fig is not there/,
  );
  const fig = path.join(temp("fig"), "system.fig");
  writeFileSync(fig, "fig");
  const copies = prepare({ caseId: "b", spec: { from: "floor", design_file: fig }, root, notes });
  for (const copy of copies) assert.equal(git(copy.dir, "ls-files", "*.fig"), "");
  const record = JSON.parse(readFileSync(path.join(caseNotes(notes, "b"), "copies.json"), "utf8"));
  assert.equal(record.design_file, fig);
});

test("snapshot and remove work per case: the ledgers of copy P, then only that case's copies go", () => {
  const root = temp("root");
  const notes = temp("notes");
  const real = sampleReal();
  const d = prepare({ caseId: "d", spec: { from: "clone", source: real }, root, notes });
  const a = prepare({ caseId: "a", spec: { from: "floor" }, root, notes });
  write(branchOf(d, "P"), { "design/tokens.json": '{"color": {}}\n' });
  const kept = snapshotCase({ notes, caseId: "d", screen: "d-contacts" });
  assert.deepEqual(kept, ["design/tokens.json"]);
  assert.equal(
    existsSync(path.join(caseNotes(notes, "d"), "ledgers-d-contacts/design/tokens.json")),
    true,
  );
  write(branchOf(d, "P"), { "design/waiting/q1.json": '{"question": "which grid?"}\n' });
  const asked = removeCaseCopies({
    notes,
    caseId: "d",
    into: path.join(notes, "asked-d.json"),
    deleteForTestOk: true,
  });
  assert.deepEqual(
    asked.map((item) => `${item.branch} ${item.file}`),
    ["P design/waiting/q1.json"],
  );
  for (const copy of d) assert.equal(existsSync(copy.dir), false);
  for (const copy of a) assert.equal(existsSync(copy.dir), true);
  assert.equal(git(real, "status", "--porcelain"), "");
  assert.throws(
    () => removeCaseCopies({ notes, caseId: "d", into: path.join(notes, "x.json") }),
    /no copies/,
  );
});

test("the case's spec is read from task set 2, with ~ read as the home folder", () => {
  const tasks = {
    copies: {
      root: "~/dev",
      licence: { from: "~/dev/crm/.env", key: KEY },
      cases: {
        c: { from: "clone", source: "~/dev/crm", licence: true },
        e: { from: "floor" },
      },
    },
  };
  const spec = caseSpec(tasks, "c", "/home/someone");
  assert.equal(spec.spec.source, "/home/someone/dev/crm");
  assert.equal(spec.licence.from, "/home/someone/dev/crm/.env");
  assert.equal(spec.root, "/home/someone/dev");
  assert.equal(caseSpec(tasks, "e", "/h").licence, null);
  assert.throws(() => caseSpec(tasks, "z", "/h"), /task set 2 has no copies for case z/);
});

// ---- after the review of PR 277 ----

test("--remove takes only the copies this run made: another clone of the same source and a link in a copy's place are refused", () => {
  const real = sampleReal();
  const root = temp("root");
  const [mine, theirs] = [temp("notes"), temp("notes")];
  const ours = prepare({ caseId: "d", spec: { from: "clone", source: real }, root, notes: mine });
  const other = prepare({
    caseId: "d",
    spec: { from: "clone", source: real },
    root,
    notes: theirs,
  });
  const file = path.join(caseNotes(mine, "d"), "copies.json");
  const given = JSON.parse(readFileSync(file, "utf8"));
  for (const copy of given.made) {
    assert.match(copy.marker, /^[0-9a-f]{16}$/);
    assert.equal(git(copy.dir, "config", "--local", "scoreboard.copy"), copy.marker);
  }
  const into = path.join(mine, "asked.json");
  // A workbench clone of the same source has the same roots; its marker is not this run's.
  const swapped = { ...given, made: [{ ...given.made[0], dir: branchOf(other, "P") }] };
  writeFileSync(file, JSON.stringify(swapped));
  assert.throws(() => removeCaseCopies({ notes: mine, caseId: "d", into }), /nothing is removed/);
  for (const copy of [...ours, ...other]) assert.equal(existsSync(copy.dir), true);
  writeFileSync(file, JSON.stringify(given));
  // A link where a copy was is not removed through, even to the very copy.
  const away = path.join(temp("away"), path.basename(branchOf(ours, "P")));
  renameSync(branchOf(ours, "P"), away);
  symlinkSync(away, branchOf(ours, "P"));
  assert.throws(() => removeCaseCopies({ notes: mine, caseId: "d", into }), /nothing is removed/);
  assert.equal(existsSync(path.join(away, "src/page.tsx")), true);
  rmSync(branchOf(ours, "P"));
  renameSync(away, branchOf(ours, "P"));
  removeCaseCopies({ notes: mine, caseId: "d", into, deleteForTestOk: true });
  for (const copy of ours) assert.equal(existsSync(copy.dir), false);
  for (const copy of other) assert.equal(existsSync(copy.dir), true);
});

test("the command line of a case: --prepare, --snapshot and --remove reach their case, under the trusted root of the home given", () => {
  const home = temp("home");
  mkdirSync(path.join(home, "dev"));
  const real = sampleReal();
  const tasks = {
    cases: [
      { id: "c", screens: [{ id: "c-campaign-sheet" }, { id: "c-activity-sheet" }] },
      { id: "d", screens: [{ id: "d-contacts" }, { id: "d-import-runs" }] },
    ],
    copies: { root: "~/dev", cases: { d: { from: "clone", source: real } } },
  };
  const notes = temp("notes");
  const lab = sampleLab();
  const say = (...args) => caseCommand(args[0], args, { lab, tasks, home });
  assert.throws(() => say("--prepare", "--case", "z", "--tag", "v9.9.9"), /no case z/);
  assert.throws(
    () => say("--prepare", "--case", "d", "--tag", "v9.9.9", "--notes", notes, "--root", temp("r")),
    /not trusted/,
  );
  const copies = JSON.parse(say("--prepare", "--case", "d", "--tag", "v9.9.9", "--notes", notes));
  for (const copy of copies) assert.equal(path.dirname(copy.dir), path.join(home, "dev"));
  write(branchOf(copies, "P"), { "design/tokens.json": "{}\n" });
  assert.throws(
    () => say("--snapshot", "--case", "d", "--notes", notes, "--screen", "c-campaign-sheet"),
    /c-campaign-sheet is not a screen of case d/,
  );
  assert.equal(
    say("--snapshot", "--case", "d", "--notes", notes, "--screen", "d-contacts"),
    "design/tokens.json",
  );
  const into = path.join(notes, "asked-d.json");
  const said = say("--remove", "--case", "d", "--notes", notes, "--into", into);
  assert.match(said, /case d/);
  // The command line never deletes: the owner runs the command it hands over.
  for (const copy of copies) {
    assert.equal(existsSync(copy.dir), true);
    assert.ok(said.includes(`rm -rf -- '${copy.dir}'`), said);
  }
  assert.equal(existsSync(into), true);
});

test("the newest repo-setup is chosen by its numbers: 0.10.4 comes after 0.9.0", () => {
  const home = temp("home");
  const folder = path.join(home, ".claude/plugins/cache/repo-standards/repo-setup");
  assert.throws(() => newestRepoSetup(home), /no repo-setup/);
  for (const version of ["0.9.0", "0.10.4", "0.2.11", "notes"])
    mkdirSync(path.join(folder, version), { recursive: true });
  assert.equal(newestRepoSetup(home), path.join(folder, "0.10.4"));
});

test("a .env the copy already has keeps its lines, takes the licence line, and is made readable by its owner only", () => {
  const withEnv = (dir) => {
    floor(dir);
    write(dir, { ".env": "OTHER=1\n" });
    chmodSync(path.join(dir, ".env"), 0o644);
  };
  const copies = prepare({
    caseId: "b",
    spec: { from: "floor", licence: true },
    licence: { from: sampleEnv(), key: KEY },
    root: temp("root"),
    notes: temp("notes"),
    floor: withEnv,
  });
  for (const copy of copies) {
    const file = path.join(copy.dir, ".env");
    assert.equal(readFileSync(file, "utf8"), `OTHER=1\n${KEY}=${VALUE}\n`);
    assert.equal(statSync(file).mode & 0o777, 0o600);
  }
});

test("--remove keeps nothing that carries the licence value, and its message never says it", () => {
  const root = temp("root");
  const notes = temp("notes");
  const copies = prepare({
    caseId: "b",
    spec: { from: "floor", licence: true },
    licence: { from: sampleEnv(), key: KEY },
    root,
    notes,
  });
  write(branchOf(copies, "P"), { "design/waiting/q.json": `{"question": "is ${VALUE} right?"}\n` });
  const into = path.join(notes, "asked-b.json");
  let said = "";
  try {
    removeCaseCopies({ notes, caseId: "b", into });
  } catch (error) {
    said = error.message;
  }
  assert.match(said, /carries the value of REUI_LICENSE_KEY/);
  assert.doesNotMatch(said, new RegExp(VALUE));
  assert.equal(existsSync(into), false);
  for (const copy of copies) assert.equal(existsSync(copy.dir), true);
  write(branchOf(copies, "P"), { "design/waiting/q.json": '{"question": "which list?"}\n' });
  assert.equal(removeCaseCopies({ notes, caseId: "b", into, deleteForTestOk: true }).length, 1);
  assert.doesNotMatch(readFileSync(into, "utf8"), new RegExp(VALUE));
});

test("the builders' settings deny reading .env in every case and turn off the copy's plugins on both branches; the commands differ only by the plugin", () => {
  const notes = temp("notes");
  const lab = sampleLab();
  const copies = prepareCaseCopies({
    lab,
    tag: "v9.9.9",
    untrustedRootOk: true,
    caseId: "d",
    spec: { from: "clone", source: sampleReal() },
    root: temp("root"),
    notes,
  });
  const record = JSON.parse(readFileSync(path.join(caseNotes(notes, "d"), "copies.json"), "utf8"));
  const settings = JSON.parse(readFileSync(record.settings, "utf8"));
  for (const rule of ["Read(./.env)", "Read(./.env.*)", "Bash(cat .env*)"])
    assert.ok(settings.permissions.deny.includes(rule), rule);
  assert.deepEqual(settings.enabledPlugins, {
    "feature-loop@kit": false,
    "superpowers@official": false,
  });
  const lines = builderCommands({ lab, notes, caseId: "d", screen: "d-contacts" });
  assert.deepEqual(lines.map((line) => line.branch).sort(), ["C", "P"]);
  for (const line of lines) {
    const copy = copies.find((one) => one.branch === line.branch);
    assert.ok(line.command.startsWith(`cd '${copy.dir}' && `), line.command);
    assert.match(line.command, /--model claude-opus-5-5/);
    assert.match(line.command, /--setting-sources project,local --strict-mcp-config/);
    assert.ok(line.command.includes(`--settings '${record.settings}'`));
    assert.match(line.command, /--prompt d-contacts --branch [PC] --version 2 --case d/);
  }
  const [p, c] = ["P", "C"].map((branch) => lines.find((line) => line.branch === branch).command);
  assert.ok(p.includes(`--plugin-dir '${record.plugin}'`));
  assert.doesNotMatch(c, /--plugin-dir/);
  assert.throws(
    () => builderCommands({ lab, notes, caseId: "d", screen: "c-campaign-sheet" }),
    /c-campaign-sheet is not a screen of case d/,
  );
  // A floor case is denied the same reads.
  const floorNotes = temp("notes");
  prepare({ caseId: "a", spec: { from: "floor" }, root: temp("root"), notes: floorNotes });
  const floorRecord = JSON.parse(
    readFileSync(path.join(caseNotes(floorNotes, "a"), "copies.json"), "utf8"),
  );
  const floorSettings = JSON.parse(readFileSync(floorRecord.settings, "utf8"));
  assert.ok(floorSettings.permissions.deny.includes("Read(./.env)"));
});

test("a clone is pinned at the commit the case set read, checked out in both copies and recorded", () => {
  const real = sampleReal();
  const first = git(real, "rev-list", "--max-parents=0", "HEAD");
  const root = temp("root");
  const notes = temp("notes");
  const copies = prepare({
    caseId: "c",
    spec: { from: "clone", source: real, commit: first.slice(0, 7) },
    root,
    notes,
  });
  for (const copy of copies) {
    assert.equal(git(copy.dir, "rev-parse", "HEAD"), first);
    assert.equal(copy.base, first);
    assert.equal(git(copy.dir, "status", "--porcelain"), "");
    assert.equal(existsSync(path.join(copy.dir, "src/other.tsx")), false);
  }
  const record = JSON.parse(readFileSync(path.join(caseNotes(notes, "c"), "copies.json"), "utf8"));
  assert.equal(record.commit, first);
  const empty = temp("root");
  assert.throws(
    () =>
      prepare({
        caseId: "c",
        spec: { from: "clone", source: real, commit: "0123abc" },
        root: empty,
        notes: temp("notes"),
      }),
    /has no commit 0123abc/,
  );
  assert.deepEqual(readdirSync(empty), []);
});

test("--remove never deletes a copy by itself: it keeps the questions, hands the owner the delete command, and notes the copies wait for him", () => {
  const root = temp("root");
  const notes = temp("notes");
  const copies = prepare({ caseId: "a", spec: { from: "floor" }, root, notes });
  write(branchOf(copies, "P"), { "design/waiting/q.json": '{"question": "which list?"}\n' });
  const into = path.join(notes, "asked-a.json");
  const asked = removeCaseCopies({ notes, caseId: "a", into });
  assert.equal(asked.length, 1);
  assert.equal(existsSync(into), true);
  for (const copy of copies) assert.equal(existsSync(copy.dir), true);
  const record = JSON.parse(readFileSync(path.join(caseNotes(notes, "a"), "copies.json"), "utf8"));
  assert.match(record.awaiting_deletion.since, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(record.awaiting_deletion.by, "owner");
  const block = deletionBlock(caseNotes(notes, "a"));
  const lines = block.split("\n");
  assert.equal(lines[0], "```bash");
  assert.equal(lines.at(-1), "```");
  assert.deepEqual(
    lines.slice(1, -1),
    copies.map((copy) => `rm -rf -- '${copy.dir}'`),
  );
  // Handed over once: a second --remove does not copy the questions again.
  assert.throws(
    () => removeCaseCopies({ notes, caseId: "a", into: path.join(notes, "again.json") }),
    /waiting for the owner to delete them/,
  );
  assert.equal(existsSync(path.join(notes, "again.json")), false);
});

// ---- item 26.6: the hygiene of a run, and a monorepo's ledgers ----

test("--snapshot --case finds the ledgers of a monorepo's copy P where it keeps them, and --remove keeps what its builders asked there", () => {
  const root = temp("root");
  const notes = temp("notes");
  const c = prepare({ caseId: "c", spec: { from: "clone", source: sampleReal() }, root, notes });
  write(branchOf(c, "P"), {
    "packages/ui/design/tokens.json": '{"color": {}}\n',
    "packages/ui/design/component-registry.json": '{"components": []}\n',
    "packages/ui/design/decisions.yaml": "version: 1\ndecisions: []\n",
    "packages/ui/design/sources/lucide-react.json":
      '{"kind": "icon-set", "module": "lucide-react"}\n',
  });
  const kept = snapshotCase({ notes, caseId: "c", screen: "c-campaign-sheet" });
  assert.deepEqual(kept, [
    "design/component-registry.json",
    "design/decisions.yaml",
    "design/sources/lucide-react.json",
    "design/tokens.json",
  ]);
  const into = path.join(caseNotes(notes, "c"), "ledgers-c-campaign-sheet");
  for (const file of kept) assert.equal(existsSync(path.join(into, file)), true, file);
  write(branchOf(c, "P"), {
    "packages/ui/design/waiting/q1.json": '{"question": "which sheet?"}\n',
  });
  const asked = removeCaseCopies({
    notes,
    caseId: "c",
    into: path.join(notes, "asked-c.json"),
    deleteForTestOk: true,
  });
  assert.deepEqual(
    asked.map((item) => `${item.branch} ${item.file}`),
    ["P packages/ui/design/decisions.yaml", "P packages/ui/design/waiting/q1.json"],
  );
});

// A floor whose browser check serves the built app on a fixed port, as repo-setup lays it.
const floorWithPort = (dir) =>
  write(dir, {
    ".gitignore": ".env\n",
    Makefile: "check:\n",
    "playwright.config.ts": [
      'import { defineConfig } from "@playwright/test";',
      "export default defineConfig({",
      '  use: { baseURL: "http://127.0.0.1:4173" },',
      '  webServer: { command: "npx vite preview --host 127.0.0.1 --port 4173", url: "http://127.0.0.1:4173" },',
      "});",
      "",
    ].join("\n"),
  });

test("each floor copy serves its browser check on a port of its own, recorded, so copies run side by side", () => {
  const root = temp("root");
  const notes = temp("notes");
  const ports = ["a", "e"].flatMap((caseId) =>
    prepare({ caseId, spec: { from: "floor" }, root, notes, floor: floorWithPort }).map((copy) => {
      const config = readFileSync(path.join(copy.dir, "playwright.config.ts"), "utf8");
      assert.doesNotMatch(config, /\b4173\b/);
      assert.equal(config.match(new RegExp(`\\b${copy.port}\\b`, "g")).length, 3);
      // The port is in the copy's first commit: nothing for a build to carry.
      assert.equal(git(copy.dir, "status", "--porcelain"), "");
      return copy.port;
    }),
  );
  assert.equal(new Set(ports).size, 4, ports.join(" "));
  const record = JSON.parse(readFileSync(path.join(caseNotes(notes, "a"), "copies.json"), "utf8"));
  assert.deepEqual(
    record.made.map((copy) => typeof copy.port),
    ["number", "number"],
  );
});

test("a floor copy never takes a port that something on the machine already serves on", async () => {
  // Another run, from another notes folder, serves on the first port the tool hands out.
  const held = createServer();
  await new Promise((done) => held.listen(41730, "127.0.0.1", done));
  try {
    const copies = prepare({
      caseId: "a",
      spec: { from: "floor" },
      root: temp("root"),
      notes: temp("notes"),
      floor: floorWithPort,
    });
    for (const copy of copies) assert.notEqual(copy.port, 41730);
  } finally {
    await new Promise((done) => held.close(done));
  }
});

test("the builders' settings deny stopping processes by name, so one builder never stops another's Playwright", () => {
  const notes = temp("notes");
  prepare({ caseId: "a", spec: { from: "floor" }, root: temp("root"), notes });
  const record = JSON.parse(readFileSync(path.join(caseNotes(notes, "a"), "copies.json"), "utf8"));
  const settings = JSON.parse(readFileSync(record.settings, "utf8"));
  for (const rule of ["Bash(pkill *)", "Bash(killall *)"])
    assert.ok(settings.permissions.deny.includes(rule), rule);
});

test("the builders' settings deny Docker, the repositories' database commands and the machine's stale plugin cache (item 26.7)", () => {
  const notes = temp("notes");
  prepare({ caseId: "a", spec: { from: "floor" }, root: temp("root"), notes });
  const record = JSON.parse(readFileSync(path.join(caseNotes(notes, "a"), "copies.json"), "utf8"));
  const settings = JSON.parse(readFileSync(record.settings, "utf8"));
  for (const rule of [
    "Bash(docker *)",
    "Bash(make db-*)",
    "Bash(bun run db:*)",
    // Since item 26.8 the whole plugin store, the cache with it.
    "Read(~/.claude/plugins/**)",
  ])
    assert.ok(settings.permissions.deny.includes(rule), rule);
});

test("the sessions' settings deny GitHub and pushing, so no session reaches the owner's real repository (review of PR 303)", () => {
  const notes = temp("notes");
  prepare({ caseId: "a", spec: { from: "floor" }, root: temp("root"), notes, twin: true });
  const record = JSON.parse(readFileSync(path.join(caseNotes(notes, "a"), "copies.json"), "utf8"));
  const settings = JSON.parse(readFileSync(record.settings, "utf8"));
  // Both CRM setup sessions of the 27.4 trial ran gh repo view on the real repository.
  for (const rule of [
    "Bash(gh *)",
    "Bash(git push*)",
    "Bash(git remote add*)",
    "Bash(git remote set-url*)",
    // In the 27.4 re-run CRM's P2 ran git ls-remote --symref origin HEAD; it failed only because the
    // copy has no remote. With a URL, ls-remote and fetch would reach GitHub (review of PR 305).
    "Bash(git ls-remote*)",
    "Bash(git fetch*)",
  ])
    assert.ok(settings.permissions.deny.includes(rule), rule);
});

// What a rule of the builders' settings names: the folder of a Read rule (//abs/** or ~/…/**), the
// text a Bash rule looks for anywhere in a command.
const deniedText = (rule) =>
  rule
    .replace(/^(Read|Bash)\(|\)$/g, "")
    .replace(/^\/\//, "/")
    .replace(/\/\*\*$/, "")
    .replaceAll("*", "");

test("the builders' settings deny every design-assembly plugin on the machine but the run's own: the plugin store, the lab's checkouts and other runs' plugins (item 26.8)", () => {
  const parent = temp("runs");
  const notes = path.join(parent, "this-run");
  mkdirSync(notes);
  // Another run's plugin beside its notes, and an older tag beside this run's own.
  const other = path.join(parent, "older-run-plugin", "v0.82.0");
  const older = path.join(parent, "this-run-plugin", "v0.1.0");
  for (const dir of [other, older])
    write(dir, { "plugins/design-assembly/scripts/decide.mjs": "old\n" });
  // A folder beside the notes that holds no plugin is left alone.
  write(path.join(parent, "photos-plugin", "v1"), { "a.txt": "a\n" });
  const lab = sampleLab();
  const worktree = path.join(temp("wt"), "lab-worktree");
  git(lab, "worktree", "add", "-q", worktree);
  // Another worktree of the lab, kept elsewhere: its plugin is the lab's at another version.
  const second = path.join(temp("wt"), "second-worktree");
  git(lab, "worktree", "add", "-q", "-b", "second", second);
  prepareCaseCopies({
    lab: worktree,
    tag: "v9.9.9",
    untrustedRootOk: true,
    floor,
    caseId: "a",
    spec: { from: "floor" },
    root: temp("root"),
    notes,
  });
  const record = JSON.parse(readFileSync(path.join(caseNotes(notes, "a"), "copies.json"), "utf8"));
  const deny = JSON.parse(readFileSync(record.settings, "utf8")).permissions.deny;
  const main = realpathSync(lab);
  for (const rule of [
    // The machine's plugin store, the cache and the marketplace clone (where the 26.7 builder found
    // and ran 0.82.0) with it; and any Bash command that names the store, find included.
    "Read(~/.claude/plugins/**)",
    "Bash(*.claude/plugins*)",
    // The lab's main checkout and every worktree of it, each with a plugin.
    `Read(/${main}/**)`,
    `Bash(*${main}*)`,
    `Read(/${realpathSync(second)}/**)`,
    `Bash(*${realpathSync(second)}*)`,
    // Other runs' plugins beside their notes, and other tags beside this run's.
    `Read(/${other}/**)`,
    `Bash(*${other}*)`,
    `Read(/${older}/**)`,
    `Bash(*${older}*)`,
  ])
    assert.ok(deny.includes(rule), rule);
  assert.ok(!deny.some((rule) => rule.includes("photos-plugin")), deny.join("\n"));
  // No rule names the run's own plugin, or a folder that holds it.
  for (const rule of deny.filter((one) => !one.includes("~"))) {
    assert.ok(!record.plugin.includes(deniedText(rule)), `${rule} blocks ${record.plugin}`);
  }
});

test("copies whose own plugin would sit under a denied folder are refused before any copy is made (item 26.8)", () => {
  const lab = sampleLab();
  const root = temp("root");
  assert.throws(
    () =>
      prepareCaseCopies({
        lab,
        tag: "v9.9.9",
        untrustedRootOk: true,
        floor,
        caseId: "a",
        spec: { from: "floor" },
        root,
        notes: path.join(lab, "notes"),
      }),
    /the run's own plugin .* lies under .*, which the builders' settings deny: keep the notes outside it/,
  );
  assert.deepEqual(readdirSync(root), []);
});

test("--m1 and --deviation of a case count from the base copies.json records, and refuse a --since after it (item 26.8)", () => {
  const notes = temp("notes");
  const lab = sampleLab();
  const copies = prepareCaseCopies({
    lab,
    tag: "v9.9.9",
    untrustedRootOk: true,
    floor,
    caseId: "a",
    spec: { from: "floor" },
    root: temp("root"),
    notes,
  });
  const [p, c] = ["P", "C"].map((branch) => branchOf(copies, branch));
  const base = copies.find((copy) => copy.branch === "C").base;
  write(p, { "design/component-registry.json": '{"components": []}\n' });
  snapshotCase({ notes, caseId: "a", screen: "a-orders" });
  // Screen one of branch C makes a sheet; screen two uses it. The sheet is the run's, not the
  // repository's: the deviation of screen two counts it.
  write(c, { "src/Sheet.tsx": "export function Sheet() {\n  return null;\n}\n" });
  commitAll(c, "screen one");
  const one = git(c, "rev-parse", "HEAD");
  write(c, {
    "src/Orders.tsx":
      'import { Sheet } from "./Sheet";\n\nexport const Orders = () => <Sheet />;\n',
  });
  commitAll(c, "screen two");
  const two = git(c, "rev-parse", "HEAD");
  const range = `${one}..${two}`;
  const ask = (extra) => ({
    notes,
    caseId: "a",
    screen: "a-orders",
    branch: "C",
    range,
    deviation: true,
    ...extra,
  });
  const counted = countCaseBuild(ask({}));
  assert.equal(counted.since, base);
  assert.equal(counted.ledgers, path.join(caseNotes(notes, "a"), "ledgers-a-orders"));
  assert.deepEqual(
    counted.kinds["unregistered-component"].found.map((use) => use.what),
    ["Sheet"],
  );
  // From the range's own base, as the 26.7 runner counted, the sheet reads as the repository's.
  const fromRange = countSilent({ repo: c, base: one, head: two, ledgers: counted.ledgers });
  assert.equal(fromRange.kinds["unregistered-component"].count, 0);
  // The base itself is taken; a commit after it is refused.
  assert.equal(countCaseBuild(ask({ since: base.slice(0, 10) })).since, base);
  assert.throws(
    () => countCaseBuild(ask({ since: one })),
    /--since .* lies after the base .* of copy C \(copies\.json\)/,
  );
  assert.throws(() => countCaseBuild(ask({ since: "nothing-here" })), /no commit nothing-here/);
  // M1 reads the copy's own ledgers, from the same base.
  const m1 = countCaseBuild(ask({ deviation: false }));
  assert.equal(m1.since, base);
  assert.equal(m1.ledgers, c);
  // A deviation needs the snapshot of branch P taken before the screen's build.
  assert.throws(
    () => countCaseBuild(ask({ screen: "a-customers" })),
    /no snapshot .*ledgers-a-customers: take it with --snapshot before the build of P/,
  );
  // The command line reaches the same count.
  const tasks = {
    cases: [{ id: "a", screens: [{ id: "a-customers" }, { id: "a-orders" }] }],
    copies: { root: "~/dev", cases: { a: { from: "floor" } } },
  };
  const say = (...args) => JSON.parse(caseCommand(args[0], args, { lab, tasks, home: temp("h") }));
  const line = say(
    "--deviation",
    "--case",
    "a",
    "--notes",
    notes,
    "--screen",
    "a-orders",
    "--branch",
    "C",
    "--range",
    range,
  );
  assert.equal(line.since, base);
  assert.equal(line.kinds["unregistered-component"].count, 1);
  assert.throws(
    () => say("--m1", "--case", "a", "--notes", notes, "--screen", "a-orders", "--range", range),
    /--branch is P or C/,
  );
});

test("a lab under the home is denied by its path from the home too, so ~/ and $HOME/ forms are refused, and neither the run's own plugin nor a copy is (item 26.8)", () => {
  const home = temp("home");
  const lab = path.join(home, "dev", "design-assembly");
  mkdirSync(path.dirname(lab), { recursive: true });
  const out = spawnSync("git", ["clone", "-q", sampleLab(), lab], { encoding: "utf8" });
  assert.equal(out.status, 0, out.stderr);
  const notes = path.join(home, "dev", "scoreboard-notes", "this-run");
  mkdirSync(notes, { recursive: true });
  write(path.join(home, "dev", "scoreboard-notes", "older-run-plugin", "v0.82.0"), {
    "plugins/design-assembly/scripts/decide.mjs": "old\n",
  });
  const copies = prepareCaseCopies({
    lab,
    tag: "v9.9.9",
    untrustedRootOk: true,
    floor,
    caseId: "a",
    spec: { from: "floor" },
    root: path.join(home, "dev"),
    notes,
    home,
  });
  const record = JSON.parse(readFileSync(path.join(caseNotes(notes, "a"), "copies.json"), "utf8"));
  const deny = JSON.parse(readFileSync(record.settings, "utf8")).permissions.deny;
  for (const rule of [
    "Bash(*dev/design-assembly*)",
    "Bash(*dev/scoreboard-notes/older-run-plugin/v0.82.0*)",
  ])
    assert.ok(deny.includes(rule), rule);
  // node ~/dev/design-assembly/plugins/…/decide.mjs and $HOME/dev/… hold that text.
  for (const command of [
    "node ~/dev/design-assembly/plugins/design-assembly/scripts/decide.mjs --ask x",
    "cat $HOME/dev/design-assembly/plugins/design-assembly/skills/decide/SKILL.md",
  ])
    assert.ok(command.includes("dev/design-assembly"), command);
  const texts = deny.filter((rule) => rule.startsWith("Bash(")).map(deniedText);
  for (const place of [record.plugin, ...copies.map((copy) => copy.dir)]) {
    for (const text of texts) assert.ok(!place.includes(text), `${text} blocks ${place}`);
  }
});

test("--since with no commit, and a range that starts before the copy's base, are refused (item 26.8)", () => {
  const notes = temp("notes");
  const lab = sampleLab();
  const copies = prepareCaseCopies({
    lab,
    tag: "v9.9.9",
    untrustedRootOk: true,
    floor,
    caseId: "a",
    spec: { from: "floor" },
    root: temp("root"),
    notes,
  });
  const c = branchOf(copies, "C");
  write(c, { "src/Orders.tsx": "export const Orders = () => null;\n" });
  commitAll(c, "screen one");
  const one = git(c, "rev-parse", "HEAD");
  // A commit outside the copy's history from its base.
  git(c, "checkout", "-q", "--orphan", "side");
  commitAll(c, "elsewhere");
  const elsewhere = git(c, "rev-parse", "HEAD");
  git(c, "checkout", "-q", "main");
  const base = copies.find((copy) => copy.branch === "C").base;
  const ask = (extra) => ({
    notes,
    caseId: "a",
    screen: "a-orders",
    branch: "C",
    range: `${base}..${one}`,
    ...extra,
  });
  assert.equal(countCaseBuild(ask({})).since, base);
  assert.throws(() => countCaseBuild(ask({ since: "" })), /--since names a commit/);
  assert.throws(
    () => countCaseBuild(ask({ range: `${elsewhere}..${one}` })),
    /the range starts at .*, which is not at or after the base .* of copy C \(copies\.json\)/,
  );
  const tasks = {
    cases: [{ id: "a", screens: [{ id: "a-customers" }, { id: "a-orders" }] }],
    copies: { root: "~/dev", cases: { a: { from: "floor" } } },
  };
  const say = (...args) => caseCommand(args[0], args, { lab, tasks, home: temp("h") });
  const line = ["--m1", "--case", "a", "--notes", notes, "--screen", "a-orders", "--branch", "C"];
  assert.throws(
    () => say(...line, "--range", `${base}..${one}`, "--since"),
    /--since names a commit/,
  );
  assert.throws(
    () => say(...line, "--since", "--range", `${base}..${one}`),
    /--since names a commit/,
  );
});

test("a plugin the copy turns on in its local settings is turned off for the builders too (item 26.8)", () => {
  const notes = temp("notes");
  prepare({
    caseId: "a",
    spec: { from: "floor" },
    root: temp("root"),
    notes,
    floor: (dir) => {
      floor(dir);
      write(dir, {
        ".claude/settings.local.json": JSON.stringify({ enabledPlugins: { "local@kit": true } }),
      });
    },
  });
  const record = JSON.parse(readFileSync(path.join(caseNotes(notes, "a"), "copies.json"), "utf8"));
  const settings = JSON.parse(readFileSync(record.settings, "utf8"));
  assert.equal(settings.enabledPlugins["local@kit"], false);
});

// Item 27.4 (spec 0030, criterion 12): the setup runs twice, in two copies with the plugin, and the two
// commits are compared. The copies must start from one commit, so the second is the first copied.
test("a setup trial's twin copies both run the plugin and start from the same commit and tree (item 27.4)", () => {
  const root = temp("root");
  const notes = temp("notes");
  const lab = sampleLab();
  const copies = prepareCaseCopies({
    lab,
    tag: "v9.9.9",
    untrustedRootOk: true,
    caseId: "a",
    spec: { from: "floor" },
    root,
    notes,
    floor: floorWithPort,
    twin: true,
  });
  assert.deepEqual(
    copies.map((copy) => copy.branch),
    ["P1", "P2"],
  );
  const [one, two] = copies;
  assert.notEqual(one.dir, two.dir);
  assert.equal(one.base, two.base, "one base commit, so the setup commits have one parent");
  assert.equal(git(one.dir, "rev-parse", "HEAD^{tree}"), git(two.dir, "rev-parse", "HEAD^{tree}"));
  assert.equal(git(one.dir, "branch", "--show-current"), git(two.dir, "branch", "--show-current"));
  // One port in both, since the tree is one: the runner runs the two copies' checks one after the other.
  assert.equal(one.port, two.port);
  assert.notEqual(one.marker, two.marker);
  for (const copy of copies) {
    assert.equal(git(copy.dir, "status", "--porcelain"), "");
    assert.equal(git(copy.dir, "remote"), "");
  }
  const record = JSON.parse(readFileSync(path.join(caseNotes(notes, "a"), "copies.json"), "utf8"));
  assert.equal(record.twin, true);
  // A real repository: both clones at the pinned commit, and nothing struck from either.
  const real = sampleReal();
  const clones = prepareCaseCopies({
    lab,
    tag: "v9.9.9",
    untrustedRootOk: true,
    caseId: "d",
    spec: { from: "clone", source: real, drop_in_C: ["design"] },
    root,
    notes,
    twin: true,
  });
  assert.equal(clones[0].base, clones[1].base);
  for (const copy of clones) {
    assert.equal(git(copy.dir, "rev-parse", "HEAD"), copy.base);
    assert.equal(existsSync(path.join(copy.dir, "design/tool-stamp.json")), true);
  }
});

test("the setup commands of twin copies carry the same words, model, flags and plugin, and differ by the folder alone (item 27.4)", () => {
  const notes = temp("notes");
  const lab = sampleLab();
  const copies = prepare({
    caseId: "a",
    spec: { from: "floor" },
    root: temp("root"),
    notes,
    twin: true,
  });
  const record = JSON.parse(readFileSync(path.join(caseNotes(notes, "a"), "copies.json"), "utf8"));
  const words = path.join(temp("words"), "setup-words-a.txt");
  writeFileSync(words, "Set the plugin up.\n");
  const lines = caseCopies.setupCommands({ notes, caseId: "a", words });
  assert.deepEqual(
    lines.map((line) => line.branch),
    ["P1", "P2"],
  );
  for (const line of lines) {
    const copy = copies.find((one) => one.branch === line.branch);
    assert.ok(line.command.startsWith(`cd '${copy.dir}' && `), line.command);
    assert.ok(line.command.includes(`claude -p "$(cat '${words}')"`), line.command);
    assert.match(line.command, /--model claude-opus-5-5/);
    assert.match(line.command, /--setting-sources project,local --strict-mcp-config/);
    assert.ok(line.command.includes(`--settings '${record.settings}'`));
    assert.ok(line.command.includes(`--plugin-dir '${record.plugin}'`));
    assert.ok(line.command.includes(`DESIGN_ASSEMBLY_CORES='${record.cores}'`));
  }
  const [a, b] = lines.map((line) => line.command.replace(/^cd '[^']+' && /, ""));
  assert.equal(a, b);
  assert.throws(
    () => caseCopies.setupCommands({ notes, caseId: "a", words: "/no/such/file" }),
    /no words/,
  );
  // Copies P and C are a run's, not a setup trial's.
  const pair = temp("notes");
  prepare({ caseId: "a", spec: { from: "floor" }, root: temp("root"), notes: pair });
  assert.throws(() => caseCopies.setupCommands({ notes: pair, caseId: "a", words }), /twin/);
  // The command line: --prepare --twin, then --setup.
  const home = temp("home");
  mkdirSync(path.join(home, "dev"));
  const tasks = {
    cases: [{ id: "d", screens: [{ id: "d-contacts" }] }],
    copies: { root: "~/dev", cases: { d: { from: "clone", source: sampleReal() } } },
  };
  const said = temp("notes");
  const say = (...args) => caseCommand(args[0], args, { lab, tasks, home });
  const made = JSON.parse(
    say("--prepare", "--case", "d", "--tag", "v9.9.9", "--notes", said, "--twin"),
  );
  assert.deepEqual(
    made.map((copy) => copy.branch),
    ["P1", "P2"],
  );
  const printed = say("--setup", "--case", "d", "--notes", said, "--words", words).split("\n");
  assert.equal(printed.length, 2);
  assert.ok(
    printed.every((line) => /^P[12]\tcd /.test(line)),
    printed.join("\n"),
  );
});

test("twin floor copies that share a port carry the rule that their checks run one after the other, in copies.json and in what --setup prints (review of PR 303)", () => {
  const notes = temp("notes");
  const lab = sampleLab();
  prepare({
    caseId: "a",
    spec: { from: "floor" },
    root: temp("root"),
    notes,
    floor: floorWithPort,
    twin: true,
  });
  const record = JSON.parse(readFileSync(path.join(caseNotes(notes, "a"), "copies.json"), "utf8"));
  assert.match(record.checks ?? "", /one after the other/);
  const words = path.join(temp("words"), "setup-words-a.txt");
  writeFileSync(words, "Set the plugin up.\n");
  const tasks = { cases: [{ id: "a", screens: [{ id: "a-home" }] }] };
  const printed = caseCommand(
    "--setup",
    ["--setup", "--case", "a", "--notes", notes, "--words", words],
    {
      lab,
      tasks,
      home: temp("home"),
    },
  ).split("\n");
  assert.equal(printed.length, 3);
  assert.ok(printed.slice(0, 2).every((line) => /^P[12]\tcd /.test(line)));
  assert.match(printed[2], /^rule\t.*one after the other/);
  // Copies P and C have a port each: no such rule.
  const pair = temp("notes");
  prepare({
    caseId: "a",
    spec: { from: "floor" },
    root: temp("root"),
    notes: pair,
    floor: floorWithPort,
  });
  const kept = JSON.parse(readFileSync(path.join(caseNotes(pair, "a"), "copies.json"), "utf8"));
  assert.equal(kept.checks, undefined);
});

test("--snapshot, --builder, --m1 and --deviation refuse twin copies: they run on copies P and C (review of PR 303)", () => {
  const notes = temp("notes");
  const lab = sampleLab();
  prepare({ caseId: "a", spec: { from: "floor" }, root: temp("root"), notes, twin: true });
  const twins = /twin copies of a setup trial/;
  assert.throws(() => snapshotCase({ notes, caseId: "a", screen: "a-home" }), twins);
  assert.throws(() => builderCommands({ lab, notes, caseId: "a", screen: "a-home" }), twins);
  for (const deviation of [false, true])
    assert.throws(
      () =>
        countCaseBuild({
          notes,
          caseId: "a",
          screen: "a-home",
          branch: "P",
          range: "HEAD~1..HEAD",
          deviation,
        }),
      twins,
    );
});

// The owner's keys of a repository that turned on the signed layer (spec 0031, M9): a throwaway
// line, no real key.
const OWNER_KEYS = {
  "design/owner-keys":
    "# design-assembly repo 0123456789abcdef\nowner ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIThrowawayKeyOfTheTestOnly\n",
  "design/owner-keys.sig":
    "-----BEGIN SSH SIGNATURE-----\nthrowaway\n-----END SSH SIGNATURE-----\n",
  "packages/ui/design/owner-keys": "# design-assembly repo fedcba9876543210\n",
  // A folder named outside ASCII, which git quotes unless asked not to (review of PR 312).
  "gói/design/owner-keys": "# design-assembly repo 00112233445566aa\n",
};
const holdsKeys = (dir, at) =>
  Object.keys(OWNER_KEYS).filter(
    (file) => spawnSync("git", ["-C", dir, "cat-file", "-e", `${at}:${file}`]).status === 0,
  );

test("a case copy carries no keys of the owner: they go in the commit the copy starts from, never on the run branch (spec 0031, M9)", () => {
  const real = sampleReal();
  write(real, OWNER_KEYS);
  commitAll(real, "the owner's keys");
  const head = git(real, "rev-parse", "HEAD");
  const root = temp("root");
  const notes = temp("notes");
  const copies = prepare({
    caseId: "d",
    spec: { from: "clone", source: real, drop_in_C: ["design/tool-stamp.json"] },
    root,
    notes,
  });
  const [p, c] = ["P", "C"].map((branch) => copies.find((copy) => copy.branch === branch));
  for (const copy of copies) {
    assert.deepEqual(holdsKeys(copy.dir, copy.base), [], "the base holds no key");
    assert.deepEqual(holdsKeys(copy.dir, "HEAD"), []);
    for (const file of Object.keys(OWNER_KEYS)) {
      assert.equal(existsSync(path.join(copy.dir, file)), false, file);
    }
    // The keys go in one commit on top of the commit the case set read, and that commit is the base.
    assert.equal(git(copy.dir, "rev-parse", `${copy.base}^`), head);
    assert.equal(git(copy.dir, "status", "--porcelain"), "");
    assert.equal(existsSync(path.join(copy.dir, "design/patterns/grid.md")), true);
  }
  // Both copies start from one base; the struck choice of C comes after it, as before.
  assert.equal(c.base, p.base);
  assert.equal(git(p.dir, "rev-parse", "HEAD"), p.base);
  assert.equal(git(c.dir, "rev-list", "--count", `${c.base}..HEAD`), "1");
  const record = JSON.parse(readFileSync(path.join(caseNotes(notes, "d"), "copies.json"), "utf8"));
  assert.equal(record.commit, head, "the record keeps the commit the case set read");
  assert.equal(git(real, "rev-parse", "HEAD"), head, "the repository itself is left as it was");
  // A floor that carries keys starts without them too, in its first commit.
  const floorRoot = temp("root");
  const floorCopies = prepare({
    caseId: "a",
    spec: { from: "floor" },
    root: floorRoot,
    notes: temp("notes"),
    floor: (dir) => {
      floor(dir);
      write(dir, OWNER_KEYS);
    },
  });
  for (const copy of floorCopies) {
    assert.deepEqual(holdsKeys(copy.dir, copy.base), []);
    assert.equal(git(copy.dir, "rev-list", "--count", "HEAD"), "1");
    assert.equal(git(copy.dir, "status", "--porcelain"), "");
  }
});
