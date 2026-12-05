// The bridge in reads a saved design file itself (spec 0020, criteria 9 to 13): it knows the file by
// its leading bytes, reads it in memory through the plugin's reader and goes the way of an export of
// variables; it refuses such a file inside the repository; a kept export is still the JSON, with the
// line of the reader that read it; the plug file and the skill say the way as it is; and the three
// samples of the bridge print what plugin 0.80.0 printed. Every saved file is built by the tests'
// own writer; no command reaches the network.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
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
import { execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { candidateFrom } from "../scripts/bring-in.mjs";
import { readSavedDesign } from "../scripts/saved-design-file.mjs";
import { specimenPlan } from "../scripts/specimen.mjs";
import { kindOf } from "../scripts/outside-tokens.mjs";
import { withoutBlock } from "../templates/tools/design-assembly/theme.mjs";
import { withoutLengths } from "../scripts/lengths.mjs";
import { observe, readSamplesRecord, THREE_SAMPLES } from "./helpers/bring-in-kinds.mjs";
import { SAMPLE } from "./helpers/saved-design-sample.mjs";
import { designData, savedFile } from "./helpers/saved-design-writer.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PLUGIN = path.resolve(HERE, "..");
const ROOT = path.resolve(PLUGIN, "../..");
const NO_NETWORK = path.join(HERE, "helpers/no-network.mjs");
const VERSION = JSON.parse(
  readFileSync(path.join(PLUGIN, ".claude-plugin/plugin.json"), "utf8"),
).version;

const made = [];
after(() => {
  for (const dir of made) rmSync(dir, { recursive: true, force: true });
});
const fresh = (name) => {
  const dir = realpathSync(mkdtempSync(path.join(tmpdir(), `design-saved-${name}-`)));
  made.push(dir);
  return dir;
};
const put = (dir, file, content) => {
  mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  writeFileSync(path.join(dir, file), content);
  return path.join(dir, file);
};
const repository = () => {
  const dir = fresh("repo");
  put(
    dir,
    "src/index.css",
    withoutLengths(withoutBlock(readFileSync(path.join(ROOT, "src/index.css"), "utf8"))),
  );
  return dir;
};
// A run that hangs, as a read of a named pipe would, is ended rather than waited on.
const run = (script, args) =>
  spawnSync(execPath, ["--import", NO_NETWORK, path.join(PLUGIN, "scripts", script), ...args], {
    encoding: "utf8",
    timeout: 20_000,
  });
const filesOf = (dir) => readdirSync(dir, { recursive: true }).sort();
const withoutFile = ({ source, ...rest }) => ({ ...rest, kind: source.kind });

test("bring-in knows a saved design file by its leading bytes and reads it as the export of its variables", () => {
  const outside = fresh("outside");
  // Neither name says what the file is: the bytes do.
  const archived = put(outside, "brand.data", savedFile(SAMPLE));
  const bare = put(fresh("bare"), "brand.data", designData(SAMPLE));
  const exported = put(
    fresh("json"),
    "brand.data",
    JSON.stringify(readSavedDesign(savedFile(SAMPLE)).data),
  );
  const expected = withoutFile(candidateFrom(exported));
  assert.equal(expected.kind, "variables");
  assert.deepEqual(withoutFile(candidateFrom(archived)), expected);
  assert.deepEqual(withoutFile(candidateFrom(bare)), expected);

  const repo = repository();
  const before = filesOf(repo);
  const shown = run("bring-in.mjs", ["--target", repo, "--from", archived, "--dry-run", "--json"]);
  assert.equal(shown.status, 0, shown.stderr);
  const result = JSON.parse(shown.stdout);
  assert.equal(result.candidate.source.kind, "variables");
  assert.deepEqual(
    filesOf(repo),
    before,
    "no file, temporary or not, was written in the repository",
  );
});

test("bring-in refuses a saved design file inside the repository, saying it should not be there", () => {
  const repo = repository();
  const inside = put(repo, "design/outside/brand.data", savedFile(SAMPLE));
  const shown = run("bring-in.mjs", ["--target", repo, "--from", inside, "--dry-run"]);
  assert.equal(shown.status, 2);
  assert.match(shown.stderr, /saved design file/);
  assert.match(shown.stderr, /should not be in the repository/);
  assert.equal(shown.stdout, "");
});

test("a link outside the repository to a saved design file inside it is refused as that file", () => {
  const repo = repository();
  const inside = put(repo, "brand.data", savedFile(SAMPLE));
  const link = path.join(fresh("link"), "link.data");
  symlinkSync(inside, link);
  const shown = run("bring-in.mjs", ["--target", repo, "--from", link, "--dry-run"]);
  assert.equal(shown.status, 2, shown.stdout);
  assert.match(shown.stderr, /should not be in the repository/);
  // A link to the repository given as its target hides nothing either.
  const target = path.join(fresh("target"), "repo");
  symlinkSync(repo, target);
  const outside = put(fresh("outside"), "brand.data", savedFile(SAMPLE));
  const throughLink = run("bring-in.mjs", ["--target", target, "--from", inside, "--dry-run"]);
  assert.equal(throughLink.status, 2, throughLink.stdout);
  const fine = run("bring-in.mjs", ["--target", target, "--from", outside, "--dry-run"]);
  assert.equal(fine.status, 0, fine.stderr);
});

test("a path that is neither a file nor a folder is refused before it is read", () => {
  const pipe = path.join(fresh("pipe"), "brand.data");
  assert.equal(spawnSync("mkfifo", [pipe]).status, 0);
  const shown = run("bring-in.mjs", ["--target", repository(), "--from", pipe, "--dry-run"]);
  assert.equal(shown.status, 2);
  assert.match(shown.stderr, /is neither a file nor a folder/);
});

test("a saved design file that cannot be read is refused by the reader's sentence", () => {
  const broken = put(fresh("broken"), "brand.data", savedFile(SAMPLE).subarray(0, 40));
  const shown = run("bring-in.mjs", ["--target", repository(), "--from", broken, "--dry-run"]);
  assert.equal(shown.status, 2);
  assert.match(shown.stderr, /brand\.data cannot be read: /);
});

test("a kept export of a saved design file is the JSON of its variables, naming the reader that read it", () => {
  const saved = put(fresh("outside"), "brand.data", savedFile(SAMPLE));
  const read = run("saved-design-file.mjs", [saved]);
  assert.equal(read.status, 0, read.stderr);
  const repo = repository();
  const kept = put(repo, "design/outside/variables.json", read.stdout);
  assert.equal(kindOf(kept, read.stdout), "variables");
  const data = JSON.parse(read.stdout);
  assert.equal(data.read_by, `the saved design file reader of design-assembly ${VERSION}`);
  assert.deepEqual(
    { ...data, read_by: undefined },
    {
      read_by: undefined,
      ...readSavedDesign(savedFile(SAMPLE)).data,
    },
  );

  const pinned = run("variables-source.mjs", [
    "--target",
    repo,
    "--file",
    "design/outside/variables.json",
    "--dry-run",
    "--json",
  ]);
  assert.equal(pinned.status, 0, pinned.stderr);
  assert.match(pinned.stdout, /design\/outside\/variables\.json/);

  // The saved design file itself is never pinned.
  put(repo, "design/outside/brand.data", savedFile(SAMPLE));
  const refused = run("variables-source.mjs", [
    "--target",
    repo,
    "--file",
    "design/outside/brand.data",
    "--dry-run",
  ]);
  assert.equal(refused.status, 2);
  assert.match(refused.stderr, /a design file itself is never pinned/);
});

test("the sheet draws a saved design file as it draws the export of its variables", () => {
  const repo = repository();
  const saved = put(fresh("outside"), "brand.data", savedFile(SAMPLE));
  const exported = put(
    fresh("json"),
    "brand.data",
    JSON.stringify(readSavedDesign(savedFile(SAMPLE)).data),
  );
  const sheet = (file) =>
    JSON.stringify(specimenPlan(repo, { section: "direction", from: [file] })).replaceAll(
      file,
      "<from>",
    );
  assert.equal(sheet(saved), sheet(exported));
});

test("the plug file's first way says the plugin reads the saved file itself, and needs no reader built", () => {
  const plug = JSON.parse(readFileSync(path.join(PLUGIN, "references/plugs/figma.json"), "utf8"));
  const [first] = plug.ways;
  assert.equal(first.id, "saved-file");
  assert.match(first.how, /bring-in reads the \.fig file itself/);
  assert.doesNotMatch(first.how, /reader yourself/);
  assert.match(plug.machine, /Save local copy/);
  assert.match(plug.machine, /format/);
  // The reader that was tried and its licence, which the plug file names for the clean-core check.
  const [, ...reader] = plug.names;
  for (const gone of [...reader, "build", "runs themself"]) {
    assert.doesNotMatch(plug.machine, new RegExp(gone), `machine still says ${gone}`);
  }
});

test("the skill says the plugin reads the saved design file itself, and keeps the export as JSON", () => {
  const skill = readFileSync(path.join(PLUGIN, "skills/bring-in/SKILL.md"), "utf8");
  const flat = skill.replace(/\s+/g, " ");
  assert.match(flat, /the plugin reads the saved design file itself/);
  assert.match(flat, /scripts\/saved-design-file\.mjs <saved file>/);
  assert.match(flat, /should not be in the repository/);
  assert.doesNotMatch(flat, /hands over the JSON it leaves/);
  assert.doesNotMatch(flat, /Never download, install, build or run a reader/);
});

test("the three samples of the bridge print, byte for byte, what plugin 0.80.0 printed", () => {
  assert.deepEqual(observe(made, { kinds: THREE_SAMPLES, sheet: false }), readSamplesRecord());
});
