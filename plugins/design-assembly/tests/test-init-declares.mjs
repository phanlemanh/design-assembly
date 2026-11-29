// What init stands on besides the command (spec 0019, slice 14.2): the capability table declares
// the two files at the repository's root that init writes, and only the script of that route writes
// them; this plugin's own way to be got has the shape of a plugin way of a plug file (decision
// 0138); and the merge of a JSON file adds members and changes no byte of the ones already there.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import {
  readCapabilities,
  REPO_FILES,
  repoFileProblems,
  scriptFiles,
  wayProblems,
} from "../scripts/capabilities.mjs";
import { addMember, membersOf } from "../scripts/json-merge.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("the capability table declares the two files init writes at the repository's root, and no other script writes them", () => {
  const { table } = readCapabilities();
  assert.deepEqual(REPO_FILES, [".claude/settings.json", ".mcp.json"]);
  const route = table.routes.find((item) => item.id === "init");
  assert.equal(route.script, "scripts/init.mjs");
  assert.deepEqual(route.repo_files, REPO_FILES);
  const scripts = scriptFiles();
  assert.deepEqual(repoFileProblems(table, scripts), []);
  // Taken out of the table, the route's writes are seen undeclared, file by file.
  const bare = { ...table, routes: table.routes.filter((item) => item.id !== "init") };
  assert.deepEqual(repoFileProblems(bare, scripts), [
    "scripts/init.mjs: can write and names .claude/settings.json, which no route of this script declares in repo_files",
    "scripts/init.mjs: can write and names .mcp.json, which no route of this script declares in repo_files",
  ]);
  // A declared file its script never names is said too.
  const extra = {
    ...table,
    routes: table.routes.map((item) =>
      item.id === "adopt" ? { ...item, repo_files: [".mcp.json"] } : item,
    ),
  };
  assert.deepEqual(repoFileProblems(extra, scripts), [
    "adopt: declares .mcp.json in repo_files, and scripts/adopt.mjs is not seen writing it",
  ]);
});

test("this plugin's own way to be got is a plugin way of the shape decision 0138 fixed", () => {
  const own = JSON.parse(readFileSync(path.join(PLUGIN, "references/own-plugin.json"), "utf8"));
  assert.equal(own.kind, "plugin");
  assert.equal(own.plugin, "design-assembly");
  assert.deepEqual(wayProblems(own, 0, "references/own-plugin.json"), []);
  // The README installs from the same marketplace and source.
  const readme = readFileSync(path.join(PLUGIN, "README.md"), "utf8");
  assert.ok(readme.includes(`/plugin marketplace add ${own.source}`));
  assert.ok(readme.includes(`/plugin install ${own.plugin}@${own.marketplace}`));
  const broken = { ...own, headers: { a: "b" } };
  assert.notDeepEqual(wayProblems(broken, 0, "references/own-plugin.json"), []);
});

test("a member is added to an object of a JSON text, every byte of the rest kept", () => {
  const text = '{\n  "a": { "x": 1 },\n  "b": [1, 2]\n}\n';
  const added = addMember(text, [], "c", { d: true });
  assert.equal(added, '{\n  "a": { "x": 1 },\n  "b": [1, 2],\n  "c": {\n    "d": true\n  }\n}\n');
  const inner = addMember(text, ["a"], "y", 2);
  assert.equal(inner, '{\n  "a": { "x": 1, "y": 2 },\n  "b": [1, 2]\n}\n');
  const empty = addMember('{\n  "a": {}\n}\n', ["a"], "k", "v");
  assert.equal(empty, '{\n  "a": {\n    "k": "v"\n  }\n}\n');
  assert.equal(addMember("{}", [], "k", 1), '{\n  "k": 1\n}');
  assert.deepEqual(
    membersOf(text, []).map((member) => member.key),
    ["a", "b"],
  );
  // A key that holds a brace or a quote in a string is read as a string.
  const tricky = '{"s": "}{\\"", "t": 1}';
  assert.deepEqual(
    membersOf(tricky, []).map((member) => member.key),
    ["s", "t"],
  );
  assert.equal(JSON.parse(addMember(tricky, [], "u", 2)).u, 2);
});
