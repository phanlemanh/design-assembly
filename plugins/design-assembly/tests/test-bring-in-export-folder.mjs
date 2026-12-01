// The bridge in reads the export a design tool makes of its own variables, the second way (spec 0018,
// item 19.1, criteria 8 and 9): a folder of token files, one for each collection and mode, is read as
// one source. The collection comes from the file's name, or from its folder where the file is named
// for its mode; the mode comes from `$extensions["com.figma.modeName"]`; modes that read light and
// dark become the candidate's light and dark. A folder that lacks the file of a mode another file of
// the folder has is refused with the file it lacks, and a light value is never taken for a dark one.
// Every sample is made up; nothing calls a model or the network.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { candidateFrom, report } from "../scripts/bring-in.mjs";
import { readOutside } from "../scripts/outside-tokens.mjs";
import {
  BLUE_300,
  BLUE_500,
  exportFiles,
  SURFACE_DARK,
  SURFACE_LIGHT,
  writeExport,
} from "./helpers/export-folder.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BRING_IN = path.join(PLUGIN, "scripts/bring-in.mjs");
const NO_NETWORK = path.join(PLUGIN, "tests/helpers/no-network.mjs");

const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));
const empty = () => {
  const dir = mkdtempSync(path.join(tmpdir(), "design-export-folder-"));
  made.push(dir);
  return dir;
};
const folder = (files) => writeExport(empty(), files);
const valueOf = (tokens, token) => tokens.find((item) => item.token === token)?.value;
const cli = (...args) =>
  spawnSync(execPath, ["--import", NO_NETWORK, BRING_IN, ...args], { encoding: "utf8" });
const without = (files, ...names) =>
  Object.fromEntries(Object.entries(files).filter(([name]) => !names.includes(name)));

test("0018 criterion 8: a folder of the tool's own export is read as one source, collection from the file's name and mode from its extension", () => {
  const read = readOutside(folder());
  assert.equal(read.kind, "variables");
  const { tokens, unread } = read;
  assert.deepEqual(unread, []);
  // The modes named light and dark become the light and dark of the tokens.
  assert.equal(valueOf(tokens, "Theme:color.primary@light"), BLUE_500);
  assert.equal(valueOf(tokens, "Theme:color.primary@dark"), BLUE_300);
  assert.equal(valueOf(tokens, "Theme:color.surface@light"), SURFACE_LIGHT);
  assert.equal(valueOf(tokens, "Theme:color.surface@dark"), SURFACE_DARK);
  // An alias inside a collection stays in its mode; one across collections reaches the collection
  // it names.
  assert.equal(valueOf(tokens, "Theme:color.on-primary@dark"), SURFACE_DARK);
  assert.equal(valueOf(tokens, "Primitives:blue.500"), BLUE_500);
  // A collection of files named for their modes only takes its folder's name.
  assert.deepEqual(
    read.variables.kept.map((item) => item.label),
    ["Density", "Primitives", "Theme"],
  );
  // Each file is said with the collection and mode it was read as.
  assert.deepEqual(read.variables.files, [
    { file: "Density/Comfortable.tokens.json", collection: "Density", mode: "Comfortable" },
    { file: "Density/Compact.tokens.json", collection: "Density", mode: "Compact" },
    { file: "Primitives.Value.tokens.json", collection: "Primitives", mode: "Value" },
    { file: "Theme.Dark.tokens.json", collection: "Theme", mode: "Dark" },
    { file: "Theme.Light.tokens.json", collection: "Theme", mode: "Light" },
  ]);
});

test("0018 criterion 8: the mode is the one the file says, not the one its name suggests", () => {
  const files = exportFiles();
  const swapped = {
    "Primitives.Value.tokens.json": files["Primitives.Value.tokens.json"],
    "Theme/first.tokens.json": files["Theme.Dark.tokens.json"],
    "Theme/second.tokens.json": files["Theme.Light.tokens.json"],
  };
  const { tokens } = readOutside(folder(swapped));
  assert.equal(valueOf(tokens, "Theme:color.primary@light"), BLUE_500);
  assert.equal(valueOf(tokens, "Theme:color.primary@dark"), BLUE_300);
  // A folder that is one collection's export, its files named for their modes, is that collection.
  const one = path.join(empty(), "Look");
  writeExport(one, {
    "Light.tokens.json": files["Theme.Light.tokens.json"],
    "Dark.tokens.json": files["Theme.Dark.tokens.json"],
  });
  const look = readOutside(one);
  assert.equal(look.kind, "variables");
  assert.deepEqual(
    look.variables.files.map(({ collection, mode }) => `${collection}@${mode}`),
    ["Look@Dark", "Look@Light"],
  );
});

test("0018 criterion 8: the folder becomes one candidate with a light and a dark colour, and the command reads it offline", () => {
  const dir = folder();
  const candidate = candidateFrom(dir);
  assert.equal(candidate.values.source_color, BLUE_500);
  assert.equal(candidate.dark?.source_color, BLUE_300);
  assert.ok(!candidate.assumed.includes("corner_radius"), JSON.stringify(candidate.assumed));
  const text = report({ candidate, questions: [] });
  assert.match(text, /^ {2}read from a folder: 5 files, each one collection in one mode$/m);
  assert.match(
    text,
    /^ {2}mode axis not carried: Density \(Comfortable, Compact\): took Comfortable$/m,
  );
  // The same through the command, with the network unreachable; a bare --from is enough.
  const run = cli("--target", empty(), "--from", dir, "--json", "--dry-run");
  assert.equal(run.status, 0, run.stderr);
  const data = JSON.parse(run.stdout);
  assert.equal(data.candidate.values.source_color, BLUE_500);
  assert.equal(data.candidate.dark.source_color, BLUE_300);
  assert.equal(data.candidate.source.kind, "variables");
});

test("0018 criterion 9: a folder that lacks the file of a mode another file has is refused with the file it lacks", () => {
  const files = exportFiles();
  // Brand has light and dark; Theme has only its light file left.
  const brand = (mode) => ({
    ...files["Theme.Light.tokens.json"],
    $extensions: { "com.figma.modeName": mode },
  });
  const lacking = {
    ...without(files, "Theme.Dark.tokens.json"),
    "Brand.Light.tokens.json": brand("Light"),
    "Brand.Dark.tokens.json": brand("Dark"),
  };
  const dir = folder(lacking);
  assert.throws(() => readOutside(dir), /Theme\.Dark\.tokens\.json/);
  const run = cli("--target", empty(), "--from", dir, "--json");
  assert.equal(run.status, 2);
  assert.equal(run.stdout, "");
  assert.match(
    run.stderr,
    /the folder holds no file of Theme in mode Dark \(Theme\.Dark\.tokens\.json\), which Brand has/,
  );
  // A collection of a folder lacks its file the same way, said by the folder's path.
  const short = folder({
    ...files,
    "Brand/Light.tokens.json": brand("Light"),
  });
  assert.throws(
    () => readOutside(short),
    /no file of Brand in mode Dark \(Brand\/Dark\.tokens\.json\), which Theme has/,
  );
});

test("0018 criterion 9: a value missing from the dark file is counted, never taken from the light one", () => {
  const files = exportFiles();
  delete files["Theme.Dark.tokens.json"].color.primary;
  const dir = folder(files);
  const read = readOutside(dir);
  assert.equal(valueOf(read.tokens, "Theme:color.primary@light"), BLUE_500);
  assert.equal(valueOf(read.tokens, "Theme:color.primary@dark"), undefined);
  const candidate = candidateFrom(dir);
  assert.notEqual(candidate.dark?.source_color, BLUE_500);
  assert.match(
    report({ candidate, questions: [] }),
    /no value in the export: 1 value is missing in a mode of its collection/,
  );
});

test("0018 criterion 9: two files of one collection and mode are refused, each named", () => {
  const files = exportFiles();
  const dir = folder({ ...files, "Theme/again.tokens.json": files["Theme.Dark.tokens.json"] });
  assert.throws(
    () => readOutside(dir),
    /two files hold Theme in mode Dark: Theme\.Dark\.tokens\.json and Theme\/again\.tokens\.json/,
  );
  assert.ok(existsSync(dir));
});

test("0018 criteria 8 and 9: the skill says a folder of the export is read, refused when it lacks a mode, and not kept with a pin yet", () => {
  const skill = readFileSync(path.join(PLUGIN, "skills/bring-in/SKILL.md"), "utf8").replace(
    /\s+/g,
    " ",
  );
  assert.match(skill, /a folder of `\.tokens\.json` files, the tool's own export of its variables/);
  assert.match(skill, /refused with the file it lacks/);
  assert.match(skill, /A folder of the tool's own export cannot be kept with a pin yet/);
});

// After the independent review: a mode two collections share that is no light or dark (the tool
// names a new collection's mode «Mode 1») asks no file of the other; a file that names no mode
// beside files that do is refused; a folder whose files sit deeper says where it looked.
const moded = (mode, tokens = { x: { $type: "number", $value: 1 } }) => ({
  ...tokens,
  $extensions: { "com.figma.modeName": mode },
});

test("review: a mode two collections share that reads neither light nor dark asks no file of the other", () => {
  const dir = folder({
    "A.Mode 1.tokens.json": moded("Mode 1"),
    "B.Mode 1.tokens.json": moded("Mode 1"),
    "B.Mode 2.tokens.json": moded("Mode 2"),
  });
  const read = readOutside(dir);
  assert.deepEqual(
    read.variables.files.map(({ collection, mode }) => `${collection}@${mode}`),
    ["A@Mode 1", "B@Mode 1", "B@Mode 2"],
  );
  // Light without dark is still refused where another collection has both, whatever they share.
  const files = exportFiles();
  const lacking = folder({
    ...without(files, "Theme.Dark.tokens.json"),
    "Look.Light.tokens.json": moded("Light"),
    "Look.Dark.tokens.json": moded("Dark"),
  });
  assert.throws(
    () => readOutside(lacking),
    /no file of Theme in mode Dark \(Theme\.Dark\.tokens\.json\), which Look has/,
  );
});

test("review: a file that names no mode beside files that do is refused, each named", () => {
  const files = exportFiles();
  const { $extensions, ...bare } = files["Theme.Dark.tokens.json"];
  assert.ok($extensions);
  const dir = folder({
    ...without(files, "Theme.Dark.tokens.json"),
    "Theme.Dark.tokens.json": bare,
  });
  assert.throws(
    () => readOutside(dir),
    /Theme\.Dark\.tokens\.json names no mode, while 4 files of the folder do/,
  );
  // A folder where no file names a mode reads each file as a collection of one mode.
  const plain = folder({ "A.tokens.json": { x: { $type: "number", $value: 1 } } });
  assert.deepEqual(readOutside(plain).variables.files, [
    { file: "A.tokens.json", collection: "A", mode: null },
  ]);
});

test("review: a folder of neither tokens.json nor token files at its top or one folder down says where it looked", () => {
  const dir = empty();
  writeExport(path.join(dir, "Export/inner"), { "Theme.Light.tokens.json": moded("Light") });
  assert.throws(
    () => readOutside(dir),
    /holds no tokens\.json, and no \.tokens\.json file at its top or one folder down/,
  );
});

test("review: an alias that names no token, or one held by two other collections, is unread and says why; an empty file's mode is counted missing", () => {
  const dir = folder({
    "A.Light.tokens.json": moded("Light", {
      lost: { $type: "color", $value: "{nowhere.at.all}" },
      both: { $type: "color", $value: "{shade}" },
    }),
    "A.Dark.tokens.json": moded("Dark", {}),
    "B.Value.tokens.json": moded("Value", { shade: { $type: "color", $value: "#111111" } }),
    "C.Value.tokens.json": moded("Value", { shade: { $type: "color", $value: "#222222" } }),
  });
  const read = readOutside(dir);
  const why = (token) => read.unread.find((item) => item.token === token)?.why;
  assert.match(why("A:lost@light"), /\{nowhere\.at\.all\} names no token/);
  assert.match(why("A:both@light"), /\{shade\} names no token/);
  // The dark file holds neither: two values missing in a mode, counted.
  assert.equal(read.variables.no_value.missing, 2);
});
