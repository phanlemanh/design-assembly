// The reader of a saved design file (spec 0020, item 15.1, criteria 2 to 7): from a sample the test
// writes itself, it gives back the export of variables the bridge reads; it imports nothing but
// Node's own modules and stays small; a damaged, cut, swollen or unknown file is refused with one
// sentence, exit 2 and no stack, in a bounded time; an unknown version of the format is refused
// with a sentence that says the format may have changed. Nothing reaches the network.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { spawnSync } from "node:child_process";
import { builtinModules } from "node:module";
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";

import { readVariables } from "../scripts/outside-variables.mjs";
import { evaluate } from "../scripts/outside-tokens.mjs";
import { readSavedDesign, readSavedDesignFile, Refusal } from "../scripts/saved-design-file.mjs";
import { EXPECTED, EXPECTED_LEFT, SAMPLE } from "./helpers/saved-design-sample.mjs";
import {
  designData,
  encodeMessage,
  encodeSchema,
  savedFile,
  SCHEMA,
  zip,
} from "./helpers/saved-design-writer.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const READER = path.join(PLUGIN, "scripts/saved-design-file.mjs");
const NO_NETWORK = path.join(PLUGIN, "tests/helpers/no-network.mjs");
const SIZE_LIMIT = 100 * 1024;
const TIME_LIMIT_MS = 2000;

const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));
const put = (bytes) => {
  const dir = mkdtempSync(path.join(tmpdir(), "design-saved-file-"));
  made.push(dir);
  const file = path.join(dir, "saved.design");
  writeFileSync(file, bytes);
  return file;
};
const run = (...args) =>
  spawnSync(execPath, ["--import", NO_NETWORK, READER, ...args], {
    encoding: "utf8",
    timeout: 20000,
  });

// Read in this process: the result, or the Refusal; any other error fails the test.
function attempt(bytes, limits) {
  const started = performance.now();
  let outcome;
  try {
    outcome = readSavedDesign(bytes, limits);
  } catch (error) {
    if (!(error instanceof Refusal))
      throw new Error(`not a refusal: ${error.stack}`, { cause: error });
    outcome = error;
  }
  const took = performance.now() - started;
  assert.ok(took < TIME_LIMIT_MS, `took ${Math.round(took)} ms`);
  return outcome;
}
const refused = (bytes, pattern, limits) => {
  const outcome = attempt(bytes, limits);
  assert.ok(outcome instanceof Refusal, "was read, not refused");
  assert.equal(outcome.message.split("\n").length, 1, "one sentence");
  if (pattern) assert.match(outcome.message, pattern);
  return outcome.message;
};

test("criteria 2 and 3: a written sample reads back as the export of variables the bridge reads", () => {
  const { data, left } = readSavedDesign(savedFile(SAMPLE));
  assert.deepEqual(data, EXPECTED);
  assert.deepEqual(left, EXPECTED_LEFT);
  assert.deepEqual(readSavedDesignFile(put(savedFile(SAMPLE))), { data, left });
  // The bridge reads it as it reads an export: names in collections, aliases followed.
  const { tokens } = readVariables(JSON.parse(JSON.stringify(data)), evaluate);
  assert.ok(tokens.length > 0, "the bridge read no token");
});

test("the data part is found by its header, not by its name, inside or outside an archive", () => {
  const expected = readSavedDesign(savedFile(SAMPLE)).data;
  assert.deepEqual(
    readSavedDesign(savedFile(SAMPLE, { entryName: "any/name.bin" })).data,
    expected,
  );
  assert.deepEqual(readSavedDesign(savedFile(SAMPLE, { deflate: true })).data, expected);
  assert.deepEqual(readSavedDesign(designData(SAMPLE)).data, expected);
  // A data part whose schema chunk is wrapped as zlib reads the same.
  const zlibbed = designData(SAMPLE, {
    chunks: [zlib.deflateSync(encodeSchema()), zlib.zstdCompressSync(encodeMessage(SAMPLE))],
  });
  assert.deepEqual(readSavedDesign(zlibbed).data, expected);
});

test("the command prints the export and a line of what it left, and ends with 0", () => {
  const result = run(put(savedFile(SAMPLE)));
  assert.equal(result.status, 0, result.stderr);
  // The export, after the line that names the reader and the plugin's version (spec 0020,
  // criterion 11).
  const { read_by: readBy, ...printed } = JSON.parse(result.stdout);
  assert.match(readBy, /^the saved design file reader of design-assembly \d+\.\d+\.\d+$/);
  assert.deepEqual(printed, EXPECTED);
  assert.equal(result.stderr.trim().split("\n").length, 1, result.stderr);
  assert.match(result.stderr, /6 collections, 12 variables/);
});

// The reader's own files: the entry and every module it imports by a relative path.
function readerFiles(entry = READER, seen = new Set()) {
  if (seen.has(entry)) return seen;
  seen.add(entry);
  for (const name of importsOf(readFileSync(entry, "utf8")).filter((each) =>
    each.startsWith("."),
  )) {
    readerFiles(path.resolve(path.dirname(entry), name), seen);
  }
  return seen;
}
function importsOf(text) {
  const found = [];
  const patterns = [
    /\bimport\s+(?:[\w*{}\s,]+\s+from\s+)?["']([^"']+)["']/g,
    /\bexport\s+[\w*{}\s,]+\s+from\s+["']([^"']+)["']/g,
    /\bimport\s*\(\s*([^)]*)\)/g,
    /\brequire\s*\(\s*([^)]*)\)/g,
  ];
  for (const pattern of patterns) {
    for (const match of text.matchAll(pattern)) found.push(match[1].replace(/^["'`]|["'`]$/g, ""));
  }
  return found;
}
const BUILTINS = new Set(builtinModules.flatMap((name) => [name, `node:${name}`]));
const FORBIDDEN =
  /^(node:)?(child_process|cluster|worker_threads|net|tls|http|https|http2|dgram|dns|inspector|vm)(\/|$)/;
function importProblems(files) {
  const problems = [];
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    for (const name of importsOf(text)) {
      if (name.startsWith(".")) continue;
      if (!BUILTINS.has(name))
        problems.push(`${path.basename(file)} imports ${name}, not a module of Node`);
      else if (FORBIDDEN.test(name)) problems.push(`${path.basename(file)} imports ${name}`);
    }
    if (/\bfetch\s*\(|\bprocess\.binding\b|\beval\s*\(|new\s+Function\b/.test(text)) {
      problems.push(`${path.basename(file)} reaches the network or runs code it builds`);
    }
  }
  return problems;
}

test("criterion 4: the reader imports only Node's own modules, starts no process, calls no network, and stays under 100 KB", (t) => {
  const files = [...readerFiles()];
  assert.deepEqual(importProblems(files), []);
  const size = files.reduce((sum, file) => sum + statSync(file).size, 0);
  assert.ok(size < SIZE_LIMIT, `the reader is ${size} bytes`);
  t.diagnostic(`reader: ${files.length} files, ${size} bytes`);
  // The check bites: an outside package, a child process, a socket and a fetch are each named.
  const dir = mkdtempSync(path.join(tmpdir(), "design-saved-imports-"));
  made.push(dir);
  const bad = path.join(dir, "bad.mjs");
  writeFileSync(
    bad,
    'import pad from "left-pad";\nimport { spawn } from "node:child_process";\nconst net = await import("node:net");\nfetch("x");\n',
  );
  assert.deepEqual(importProblems([bad]), [
    "bad.mjs imports left-pad, not a module of Node",
    "bad.mjs imports node:child_process",
    "bad.mjs imports node:net",
    "bad.mjs reaches the network or runs code it builds",
  ]);
});

test("criterion 5: a cut file is refused at every length tried, with one sentence, in time", () => {
  const whole = savedFile(SAMPLE);
  const step = Math.max(1, Math.floor(whole.length / 60));
  for (let length = 0; length < whole.length; length += step) refused(whole.subarray(0, length));
  const data = designData(SAMPLE);
  for (let length = 0; length < data.length; length += Math.max(1, Math.floor(data.length / 60))) {
    refused(data.subarray(0, length));
  }
});

test("criterion 5: bytes changed at many places are refused or read, never a crash or a hang", () => {
  const whole = savedFile(SAMPLE);
  let seed = 15;
  const next = () => (seed = (seed * 1103515245 + 12345) % 2 ** 31);
  let refusals = 0;
  for (let round = 0; round < 300; round++) {
    const changed = Buffer.from(whole);
    for (let count = 1 + (next() % 3); count > 0; count--)
      changed[next() % changed.length] ^= 1 + (next() % 255);
    if (attempt(changed) instanceof Refusal) refusals++;
  }
  assert.ok(refusals > 150, `only ${refusals} of 300 were refused`);
  // Inside the data part, which a checksum guards, every change is refused.
  const data = designData(SAMPLE);
  for (const place of [0, 3, 8, 9, 12, 14, 20, 40, data.length - 1, Math.floor(data.length / 2)]) {
    const changed = Buffer.from(savedFile(SAMPLE));
    const start = changed.indexOf(data);
    changed[start + place] ^= 0x5a;
    refused(changed);
  }
});

test("criterion 5: an unknown header, an empty or random file and an archive with no design data are refused", () => {
  refused(Buffer.alloc(0), /empty/);
  refused(
    Buffer.from("just some text that is not a design file at all"),
    /not a saved design file/,
  );
  refused(designData(SAMPLE, { prelude: "fig-jam." }), /not a saved design file/);
  refused(zip([{ name: "a.txt", data: Buffer.from("hello") }]), /no design data/);
  const random = Buffer.alloc(4096);
  let seed = 7;
  for (let index = 0; index < random.length; index++)
    random[index] = (seed = (seed * 69069 + 1) % 2 ** 32) >>> 24;
  refused(random);
});

test("criterion 5: a file that swells past the limit when unpacked, or is too big, is refused", () => {
  const swell = zlib.zstdCompressSync(Buffer.alloc(8 * 1024 * 1024));
  const swollen = designData(SAMPLE, { chunks: [zlib.deflateRawSync(encodeSchema()), swell] });
  refused(swollen, /unpack past 1 MB/, { contentBytes: 1024 * 1024 });
  const schemaSwell = designData(SAMPLE, {
    chunks: [zlib.deflateRawSync(Buffer.alloc(4 * 1024 * 1024)), swell],
  });
  refused(schemaSwell, /unpack past 1 MB/, { schemaBytes: 1024 * 1024 });
  refused(savedFile(SAMPLE), /too big/, { fileBytes: 1000 });
});

test("criterion 5: a schema or message that would loop, nest without end or claim more than it holds is refused", () => {
  const withSchema = (schema, message = SAMPLE) => designData(message, { schema });
  // A struct with no field, and a struct that holds itself.
  refused(withSchema([...SCHEMA, { name: "Empty", kind: "struct", fields: [] }]), /schema/);
  const looping = SCHEMA.map((each) =>
    each.name === "GUID" ? { ...each, fields: [...each.fields, ["inner", "GUID"]] } : each,
  );
  const nested = Buffer.concat([Buffer.from([4, 1, 1]), Buffer.alloc(400)]);
  refused(
    designData(SAMPLE, {
      chunks: [zlib.deflateRawSync(encodeSchema(looping)), zlib.zstdCompressSync(nested)],
    }),
    /schema|deep/,
  );
  // An array that claims more items than bytes are left.
  const claim = Buffer.from([4, 0xff, 0xff, 0xff, 0x0f, 0]);
  refused(
    designData(SAMPLE, {
      chunks: [zlib.deflateRawSync(encodeSchema()), zlib.zstdCompressSync(claim)],
    }),
    /damaged/,
  );
  // A message field the schema does not have, and a type index past the schema.
  refused(
    designData(SAMPLE, {
      chunks: [zlib.deflateRawSync(encodeSchema()), zlib.zstdCompressSync(Buffer.from([99, 0]))],
    }),
    /damaged/,
  );
  const pastEnd = Buffer.concat([
    encodeSchema().subarray(0, 0),
    Buffer.from([1, 65, 0, 2, 1, 66, 0, 100, 0, 1]),
  ]);
  refused(
    designData(SAMPLE, {
      chunks: [zlib.deflateRawSync(pastEnd), zlib.zstdCompressSync(Buffer.from([0]))],
    }),
    /schema/,
  );
  // Nesting deeper than the limit, through an array of expressions inside values.
  let data = { value: { floatValue: 1 }, dataType: "FLOAT", resolvedDataType: "FLOAT" };
  for (let depth = 0; depth < 80; depth++)
    data = {
      value: { expressionValue: { op: 1, args: [data] } },
      dataType: "EXPRESSION",
      resolvedDataType: "FLOAT",
    };
  const deep = {
    type: "NODE_CHANGES",
    nodeChanges: [
      {
        guid: { sessionID: 1, localID: 1 },
        type: "VARIABLE",
        variableDataValues: {
          entries: [{ modeID: { sessionID: 1, localID: 2 }, variableData: data }],
        },
      },
    ],
  };
  refused(designData(deep), /deep/);
});

test("criterion 5: names the file gives that an object holds on its own are read as plain names", () => {
  const schema = SCHEMA.map((each) => {
    if (each.name === "NodeChange")
      return {
        ...each,
        fields: [...each.fields, ["__proto__", "Paint", 90], ["constructor", "string", 91]],
      };
    if (each.name === "VariableDataType")
      return { ...each, values: { ...each.values, constructor: 9, toString: 10 } };
    return each;
  });
  const odd = (dataType) => ({ value: { floatValue: 3 }, dataType, resolvedDataType: "FLOAT" });
  const message = {
    type: "NODE_CHANGES",
    nodeChanges: [
      ...SAMPLE.nodeChanges.slice(0, 3),
      {
        guid: { sessionID: 1, localID: 500 },
        phase: "CREATED",
        type: "VARIABLE",
        name: "odd",
        isPublishable: true,
        variableSetID: { guid: { sessionID: 1, localID: 10 } },
        variableResolvedType: "FLOAT",
        ["__proto__"]: { opacity: 1 },
        constructor: "x",
        variableDataValues: {
          entries: [
            { modeID: { sessionID: 1, localID: 11 }, variableData: odd("constructor") },
            { modeID: { sessionID: 1, localID: 11 }, variableData: odd("toString") },
          ],
        },
      },
    ],
  };
  const { data, left } = readSavedDesign(designData(message, { schema }));
  assert.deepEqual(data.meta.variables["VariableID:1:500"].valuesByMode, {});
  assert.deepEqual(left.values, { constructor: 1, toString: 1 });
  assert.equal(Object.getPrototypeOf(data.meta.variables["VariableID:1:500"]), Object.prototype);
});

test("criterion 6: a version of the format the reader does not know is refused with a sentence that says it may have changed", () => {
  const message = refused(designData(SAMPLE, { version: 107 }), /format may have changed/);
  assert.match(message, /107/);
  refused(savedFile(SAMPLE, { version: 52 }), /format may have changed/);
  // A schema without the definitions the reader needs says the same.
  const without = SCHEMA.filter((each) => each.name !== "VariableDataValues").map((each) =>
    each.name === "NodeChange"
      ? { ...each, fields: each.fields.filter(([name]) => name !== "variableDataValues") }
      : each,
  );
  refused(
    designData({ type: "NODE_CHANGES", nodeChanges: [] }, { schema: without }),
    /format may have changed/,
  );
});

test("criteria 5 and 6 through the command: exit 2, one sentence, no stack, in time", () => {
  const cases = [
    put(Buffer.alloc(0)),
    put(savedFile(SAMPLE).subarray(0, 500)),
    put(designData(SAMPLE, { version: 999 })),
    put(Buffer.from("PK\u0003\u0004 not really")),
    path.join(tmpdir(), "no-such-saved-design-file"),
  ];
  for (const file of cases) {
    const started = performance.now();
    const result = run(file);
    assert.ok(performance.now() - started < 10000, file);
    assert.equal(result.status, 2, `${file}: ${result.stderr}`);
    assert.equal(result.stdout, "");
    const lines = result.stderr.trim().split("\n");
    assert.equal(lines.length, 1, result.stderr);
    assert.doesNotMatch(result.stderr, /^\s+at\s|Error:|node:internal/m, result.stderr);
  }
  assert.equal(run().status, 2);
});

test("criterion 7: the reader and its tests name neither the outside tool nor its file's ending", () => {
  const plugs = path.join(PLUGIN, "references/plugs");
  const names = readdirSync(plugs)
    .filter((name) => name.endsWith(".json"))
    .flatMap((name) => JSON.parse(readFileSync(path.join(plugs, name), "utf8")).names ?? []);
  assert.ok(names.length > 0, "no plug names were read");
  // The ending is spelt only in the plug file; here it is put together, so this file does not name it.
  const ending = new RegExp(`\\.${["f", "i", "g"].join("")}\\b`, "i");
  const files = [
    ...readerFiles(),
    fileURLToPath(import.meta.url),
    path.join(PLUGIN, "tests/helpers/saved-design-writer.mjs"),
    path.join(PLUGIN, "tests/helpers/saved-design-sample.mjs"),
  ];
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    assert.doesNotMatch(text, ending, file);
    for (const name of names)
      assert.ok(!text.toLowerCase().includes(name.toLowerCase()), `${file} names ${name}`);
  }
});
