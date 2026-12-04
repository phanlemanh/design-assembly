// The release notes stay in the repository (spec 0029, mechanism 3, criterion 11): one page,
// design/release-notes.md, newest entry first, that many commands add to and none rewrites; and a
// check of the gate, release-notes, under the ledger-shapes row, red on a branch that changes a rule
// (a row of the decisions ledger, a row of the structure ledger, a choice of the blueprint, a block
// retired or widened, the tool stamp) and adds no entry, or that changes an entry already there.
// Every repository here is a throwaway copy with its own git.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { after, test } from "node:test";

import { KINDS_FOR_TEST } from "../templates/tools/design-assembly/check.mjs";
import {
  addEntry,
  notesFacts,
  parseNotes,
  RELEASE_NOTES,
  RELEASE_NOTES_CHECK,
  releaseNotesProblem,
  systemRelease,
} from "../templates/tools/design-assembly/release-notes.mjs";
import { briefRepository, commitAll, git } from "./helpers/brief-repo.mjs";
import {
  cleanup,
  gate,
  git as coreGit,
  guided,
  LEDGER,
  listIn,
  run,
} from "./helpers/core-family.mjs";

const removals = [];
after(() => removals.forEach((remove) => remove()));
after(cleanup);
const sample = () => {
  const made = briefRepository();
  removals.push(made.remove);
  return made.dir;
};
const put = (dir, file, text) => {
  mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  writeFileSync(path.join(dir, file), text);
};
const text = (dir, file) => readFileSync(path.join(dir, file), "utf8");
const entry = (title, extra = {}) => ({
  on: "2026-12-04",
  title,
  what: "a rule changed for the test",
  why: "«the owner's words»",
  by: "Owner",
  screens: ["orders"],
  plugin: "0.122.0",
  ...extra,
});
const ROW = '  - id: dense-rows\n    layer: patterns\n    kind: judgment\n    source: "a person"\n';

// A main branch with release notes of one entry, and a branch `work` cut from it.
function withNotes() {
  const dir = sample();
  put(
    dir,
    RELEASE_NOTES,
    addEntry(null, entry("the design system set up", { marker: { kind: "setup", to: "0.121.0" } })),
  );
  commitAll(dir, "main");
  git(dir, "checkout", "--quiet", "-b", "work");
  return dir;
}
const problemOf = (dir) => releaseNotesProblem(notesFacts(dir, { fetch: false }));

test("criterion 11: a branch that changes a row of the decisions ledger and adds no entry is red, naming the change; with an entry it is green", () => {
  const dir = withNotes();
  put(dir, "design/decisions.yaml", `${text(dir, "design/decisions.yaml")}${ROW}`);
  const red = problemOf(dir);
  assert.ok(red, "red");
  assert.match(red, /decision:dense-rows/);
  assert.match(red, new RegExp(RELEASE_NOTES.replace(".", "\\.")));
  put(
    dir,
    RELEASE_NOTES,
    addEntry(text(dir, RELEASE_NOTES), entry("rule changed: decision:dense-rows")),
  );
  assert.equal(problemOf(dir), null);
});

test("criterion 11: a row of the structure ledger, a choice of the blueprint and the tool stamp are rules too", () => {
  for (const change of [
    (dir) =>
      put(
        dir,
        "design/structure.yaml",
        text(dir, "design/structure.yaml").replace("surface: page", "surface: panel"),
      ),
    (dir) =>
      put(
        dir,
        "design/blueprint.json",
        text(dir, "design/blueprint.json").replace('"AA"', '"AAA"'),
      ),
    (dir) => put(dir, "design/tool-stamp.json", '{"version": "0.122.0", "tree": "x"}\n'),
  ]) {
    const dir = withNotes();
    change(dir);
    const red = problemOf(dir);
    assert.ok(red, change.toString());
    assert.match(red, /structure:Order\/view|choice:conformance_level|tool stamp/);
  }
});

test("criterion 11: an entry already there changed, or taken away, is red", () => {
  const dir = withNotes();
  put(dir, RELEASE_NOTES, text(dir, RELEASE_NOTES).replace("set up", "set up again"));
  assert.match(problemOf(dir), /entry/);
  const gone = withNotes();
  put(gone, RELEASE_NOTES, "# Release notes\n");
  assert.match(problemOf(gone), /entry/);
});

test("criterion 11: the setup's own branch, from a base with no release notes, is green: it brings the first entry", () => {
  const dir = sample();
  commitAll(dir, "main");
  git(dir, "checkout", "--quiet", "-b", "setup");
  put(dir, "design/decisions.yaml", `${text(dir, "design/decisions.yaml")}${ROW}`);
  put(
    dir,
    RELEASE_NOTES,
    addEntry(null, entry("the design system set up", { marker: { kind: "setup", to: "0.122.0" } })),
  );
  assert.equal(problemOf(dir), null);
  // Outside git, nothing is compared.
  assert.equal(releaseNotesProblem(notesFacts(path.join(dir, "design"), { fetch: false })), null);
});

test("an entry is added on top and every byte of the older ones is kept; the release of the system is the count of entries", () => {
  const first = addEntry(null, entry("one"));
  const second = addEntry(first, entry("two"));
  const third = addEntry(second, entry("three"));
  const entries = parseNotes(third).entries;
  assert.equal(entries.length, 3);
  assert.match(entries[0].text, /three/);
  assert.ok(
    third.endsWith(
      parseNotes(second)
        .entries.map((one) => one.text)
        .join(""),
    ),
  );
  assert.equal(systemRelease(third), 3);
  assert.equal(systemRelease(null), 0);
});

test("the check is a kind of the tool, seen failing on a changed copy", () => {
  const kind = KINDS_FOR_TEST[RELEASE_NOTES_CHECK.kind];
  assert.ok(kind, "the tool knows the check");
  const state = { releaseNotes: notesFacts(withNotes(), { fetch: false }) };
  assert.equal(kind.run(state, RELEASE_NOTES_CHECK), null);
  assert.ok(kind.run(kind.change(state, RELEASE_NOTES_CHECK), RELEASE_NOTES_CHECK));
});

// A repository set up before spec 0029: its ledger holds no `serves` and is of shape 1. The first
// run of the guide after the upgrade writes what each rule it holds serves, and raises the shape;
// no rule says anything else, so the branch owes no entry and the gate stays green.
test("review: a branch that only adds what each rule serves, and raises the ledger's shape, changes no rule", () => {
  const dir = guided();
  const before = text(dir, LEDGER)
    .replace(/^version: 2$/m, "version: 1")
    .replace(/^ {4}serves: .*\n/gm, "");
  put(dir, LEDGER, before);
  put(
    dir,
    RELEASE_NOTES,
    addEntry(null, entry("the design system set up", { marker: { kind: "setup", to: "0.121.0" } })),
  );
  coreGit(dir, "init", "--quiet", "--initial-branch", "main");
  coreGit(dir, "add", "--all");
  coreGit(dir, "commit", "--quiet", "--message", "set up before spec 0029");
  coreGit(dir, "checkout", "--quiet", "-b", "work");
  const applied = run("apply.mjs", ["--target", dir], listIn());
  assert.equal(applied.status, 0, applied.stdout + applied.stderr);
  assert.match(text(dir, LEDGER), /^ {4}serves: /m);
  assert.match(text(dir, LEDGER), /^version: 2$/m);
  assert.equal(problemOf(dir), null);
  const green = gate(dir);
  assert.doesNotMatch(green.stdout + green.stderr, /release-notes:/);
});
