// The copies of a case run (item 26.4, docs/trials/stage-26-4-baseline-sheet.md): each case gets two
// copies, P and C, in neutral folders of a trusted root; a floor case lays one floor for both, a real
// repository is cloned and never written to or pushed back; the licence line goes into the copy's
// ignored .env and is never printed or kept elsewhere; snapshot and remove work per case.
// Every test works in temporary folders. Run with `node --test tools/scoreboard_case_copies_test.mjs`.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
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

import {
  caseNotes,
  caseSpec,
  prepareCaseCopies,
  removeCaseCopies,
  snapshotCase,
} from "./scoreboard_case_copies.mjs";

const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));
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
  // Branch P runs the plugin at the tag, kept beside the notes, never inside a copy.
  assert.equal(existsSync(path.join(record.plugin, "README.md")), true);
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
  const asked = removeCaseCopies({ notes, caseId: "d", into: path.join(notes, "asked-d.json") });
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
