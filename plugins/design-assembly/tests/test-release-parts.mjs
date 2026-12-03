// How far a repository reaches the seven parts of «Bản design system» (spec 0025, criteria 2 and
// 3, open questions 3a and 5a): `audit --parts` prints one line a part, each reached (tới), on its
// fallback (lùi) or not reached (chưa tới), with a reason. It reads and writes nothing. Every
// repository here is a throwaway copy: the floor this repository is built on, the same with one
// thing taken away, and a repository with no design folder at all.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  lstatSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { execPath } from "node:process";
import { after, test } from "node:test";

import { releaseParts, PARTS, STATES } from "../scripts/release-parts.mjs";
import { cleanup, empty, json, put, ROOT, SCRIPTS, sha, text } from "./helpers/core-family.mjs";

after(cleanup);

const AUDIT = path.join(SCRIPTS, "audit.mjs");
const RULES = ".claude/rules/design-assembly.md";
const PACKAGES = "node_modules";
// What the floor of this repository is made of: its design folder, its code, its data model, its
// tests, its copy of the tool, its gate and the rules page the plugin wrote for it.
const FLOOR = [
  "design",
  "src",
  "ontology",
  "tests",
  "tools/design-assembly",
  "mk/design-assembly.mk",
  "mk/design.mk",
  "Makefile",
  "package.json",
  "eslint.config.js",
  "tsconfig.json",
  "DESIGN.md",
  RULES,
];

// A copy of the floor this repository is built on, with its installed packages beside it: the
// checks read what the stylesheet imports from them.
function floor() {
  const dir = path.join(empty(), "floor-app");
  for (const item of FLOOR.filter((each) => existsSync(path.join(ROOT, each)))) {
    cpSync(path.join(ROOT, item), path.join(dir, item), { recursive: true });
  }
  if (existsSync(path.join(ROOT, PACKAGES))) {
    symlinkSync(path.join(ROOT, PACKAGES), path.join(dir, PACKAGES));
  }
  return dir;
}

// Every file of a repository with the hash of its bytes, its packages and git folder left out.
function files(dir, at = "") {
  return readdirSync(path.join(dir, at))
    .filter((name) => ![PACKAGES, ".git"].includes(name))
    .sort()
    .flatMap((name) => {
      const relative = path.posix.join(at, name);
      if (lstatSync(path.join(dir, relative)).isDirectory())
        return [`${relative}/`, ...files(dir, relative)];
      return [`${relative} ${sha(readFileSync(path.join(dir, relative)))}`];
    });
}

// A repository with no design folder at all: a package and a source file.
function bare() {
  const dir = path.join(empty(), "bare-app");
  put(dir, "package.json", json({ name: "bare-app", private: true }));
  put(dir, "src/main.ts", "export {};\n");
  return dir;
}

const run = (...args) => spawnSync(execPath, [AUDIT, ...args], { encoding: "utf8" });
const part = (result, id) => result.parts.find((each) => each.id === id);
const WORDS = Object.values(STATES);

test("the seven parts, in order, each with its name", () => {
  assert.deepEqual(
    PARTS.map((each) => each.id),
    ["P1", "P2", "P3", "P4", "P5", "P6", "P7"],
  );
  assert.deepEqual(WORDS, ["tới", "lùi", "chưa tới"]);
});

test("a repository built from the floor reaches or falls back on every part, none not reached", () => {
  const result = releaseParts(floor());
  assert.equal(result.parts.length, 7);
  for (const each of result.parts) {
    assert.ok(WORDS.includes(each.state), `${each.id}: ${each.state}`);
    assert.notEqual(each.state, STATES.missing, `${each.id}: ${each.reason}`);
    assert.ok(each.reason.length > 0, each.id);
  }
});

test("a fallback says whether the declared list holds it", () => {
  const result = releaseParts(floor());
  for (const each of result.parts.filter((one) => one.state === STATES.fallback)) {
    assert.equal(each.declared, false, each.id);
    assert.match(each.reason, /not declared/, each.id);
  }
});

test("without the rules page, the contract with the builder is not reached", () => {
  const dir = floor();
  rmSync(path.join(dir, RULES));
  const result = releaseParts(dir);
  assert.equal(part(result, "P5").state, STATES.missing);
  assert.match(part(result, "P5").reason, /\.claude\/rules\/design-assembly\.md/);
  // What is decided does not reach the builder either: no part of P1 to P4 is reached.
  for (const id of ["P1", "P2", "P3", "P4"]) {
    assert.notEqual(part(result, id).state, STATES.reached, id);
  }
});

test("a choice of plug the rules page does not read leaves the contract not reached", () => {
  const dir = floor();
  const ledger = text(dir, "design/decisions.yaml");
  put(
    dir,
    "design/decisions.yaml",
    `${ledger.trimEnd()}\n  - id: plug-review\n    layer: governance\n    kind: judgment\n    source: "the owner chose a plug for review"\n`,
  );
  const result = releaseParts(dir);
  assert.equal(part(result, "P5").state, STATES.missing);
  assert.match(part(result, "P5").reason, /plug-review/);
});

test("with no frame to draw from, the frame part is not reached", () => {
  const dir = floor();
  rmSync(path.join(dir, "src/components/app-frame.tsx"));
  const result = releaseParts(dir);
  assert.equal(part(result, "P3").state, STATES.missing);
  assert.match(part(result, "P3").reason, /frame/);
});

test("a stamp of an older plugin leaves the version part not reached", () => {
  const dir = floor();
  const stamp = JSON.parse(text(dir, "design/tool-stamp.json"));
  put(dir, "design/tool-stamp.json", json({ ...stamp, version: "0.0.1" }));
  const result = releaseParts(dir);
  assert.equal(part(result, "P7").state, STATES.missing);
  assert.match(part(result, "P7").reason, /0\.0\.1/);
});

test("a repository with no design folder says what each part lacks", () => {
  const result = releaseParts(bare());
  const lacks = {
    P1: /design\/decisions\.yaml/,
    P2: /design\/tokens\.json/,
    P3: /frame/,
    P4: /design\/component-registry\.json/,
    P5: /\.claude\/rules\/design-assembly\.md/,
    P6: /tools\/design-assembly/,
    P7: /design\/tool-stamp\.json/,
  };
  for (const [id, said] of Object.entries(lacks)) {
    assert.equal(part(result, id).state, STATES.missing, id);
    assert.match(part(result, id).reason, said, id);
  }
});

test("the command prints seven lines, ends with 0 and writes nothing", () => {
  for (const dir of [floor(), bare()]) {
    const before = files(dir);
    const said = run("--target", dir, "--parts");
    assert.equal(said.status, 0, said.stderr);
    const lines = said.stdout.trimEnd().split("\n");
    assert.equal(lines.length, 7, said.stdout);
    lines.forEach((line, index) =>
      assert.match(line, new RegExp(`^P${index + 1} (tới|lùi|chưa tới) — .+$`)),
    );
    const data = run("--target", dir, "--parts", "--json");
    assert.equal(data.status, 0, data.stderr);
    const parsed = JSON.parse(data.stdout);
    assert.equal(parsed.parts.length, 7);
    assert.deepEqual(files(dir), before);
  }
});

test("a path that is not a repository ends with 2 and prints no answer", () => {
  const file = path.join(empty(), "not-a-folder.txt");
  writeFileSync(file, "x\n");
  const said = run("--target", file, "--parts");
  assert.equal(said.status, 2);
  assert.equal(said.stdout, "");
  assert.match(said.stderr, /not a folder/);
});

test("the parts are asked alone: no document, no list of every decision beside them", () => {
  const dir = bare();
  for (const extra of [["--all"], ["--out", path.join(empty(), "out")]]) {
    const said = run("--target", dir, "--parts", ...extra);
    assert.equal(said.status, 2, extra.join(" "));
    assert.equal(said.stdout, "");
    assert.match(said.stderr, /--parts/);
  }
});
