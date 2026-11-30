// The reader of a saved design file against hostile input (spec 0020, criterion 8, findings of the
// independent security review): a small file that would exhaust memory, time or the stack, or a
// schema whose needed fields have other types, is refused with one sentence and exit 2, inside a
// time limit, in a process with a small heap; text the file names reaches the terminal without
// control characters.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";

import { readSavedDesign, Refusal } from "../scripts/saved-design-file.mjs";
import { SAMPLE } from "./helpers/saved-design-sample.mjs";
import { designData, encodeMessage, encodeSchema, SCHEMA } from "./helpers/saved-design-writer.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const READER = path.join(PLUGIN, "scripts/saved-design-file.mjs");
const NO_NETWORK = path.join(PLUGIN, "tests/helpers/no-network.mjs");
const SMALL_HEAP = "--max-old-space-size=256";
const COMMAND_TIME_MS = 10000;
const READ_TIME_MS = 3000;

const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));
const put = (bytes) => {
  const dir = mkdtempSync(path.join(tmpdir(), "design-saved-hostile-"));
  made.push(dir);
  const file = path.join(dir, "saved.design");
  writeFileSync(file, bytes);
  return file;
};

// The command, in a process with a small heap: exit, its one line, and how long it took.
function command(bytes) {
  const started = performance.now();
  const result = spawnSync(execPath, [SMALL_HEAP, "--import", NO_NETWORK, READER, put(bytes)], {
    encoding: "utf8",
    timeout: 30000,
  });
  const took = performance.now() - started;
  assert.ok(took < COMMAND_TIME_MS, `took ${Math.round(took)} ms`);
  return { ...result, took };
}
function refusedByCommand(bytes, pattern) {
  const result = command(bytes);
  assert.equal(
    result.status,
    2,
    `exit ${result.status} (${result.signal}): ${result.stderr.slice(0, 300)}`,
  );
  assert.equal(result.stderr.trim().split("\n").length, 1, result.stderr.slice(0, 300));
  assert.doesNotMatch(
    result.stderr,
    /^\s+at\s|node:internal|FATAL|heap/im,
    result.stderr.slice(0, 300),
  );
  assert.match(result.stderr, pattern);
}
function refusedHere(bytes, pattern) {
  const started = performance.now();
  assert.throws(
    () => readSavedDesign(bytes),
    (error) => error instanceof Refusal && pattern.test(error.message),
  );
  assert.ok(performance.now() - started < READ_TIME_MS);
}

const uint = (value) => {
  const out = [];
  let rest = value;
  do {
    out.push((rest % 128) | (rest >= 128 ? 128 : 0));
    rest = Math.floor(rest / 128);
  } while (rest > 0);
  return Buffer.from(out);
};
const withParts = (schemaBytes, contentBytes) =>
  designData(null, {
    chunks: [zlib.deflateRawSync(schemaBytes), zlib.zstdCompressSync(contentBytes)],
  });
const nodes = (node, count) =>
  Buffer.concat(
    [uint(4), uint(count), Buffer.alloc(node.length * count, 0), uint(0)].map((part, index) =>
      index === 2 ? fill(part, node) : part,
    ),
  );
const fill = (buffer, pattern) => {
  for (let at = 0; at < buffer.length; at += pattern.length) pattern.copy(buffer, at);
  return buffer;
};

test("finding 1: a small schema that lists millions of definitions is refused, not run out of memory", () => {
  // Ten million empty enums are 30 MB of zeros, a few kilobytes once compressed.
  refusedByCommand(
    withParts(Buffer.concat([uint(10_000_000), Buffer.alloc(30_000_000)]), Buffer.from([0])),
    /schema|unpack/,
  );
  // A million of them fit under the schema's unpacked limit and are refused by the count.
  refusedByCommand(
    withParts(Buffer.concat([uint(1_000_000), Buffer.alloc(3_000_000)]), Buffer.from([0])),
    /schema/,
  );
});

test("finding 2: content of millions of tiny variable nodes is refused, or read past when they have no id", () => {
  const schema = encodeSchema();
  // guid {1, 1}, type VARIABLE, end: six bytes a node, five million nodes.
  refusedByCommand(
    withParts(schema, nodes(Buffer.from([1, 1, 1, 4, 28, 0]), 5_000_000)),
    /more (values|variables) than the reader/,
  );
  // Without a guid a node is not kept, so the file reads, empty.
  const result = command(withParts(schema, nodes(Buffer.from([4, 28, 0]), 5_000_000)));
  assert.equal(result.status, 0, result.stderr.slice(0, 300));
  assert.match(result.stderr, /read 0 collections, 0 variables/);
});

test("finding 3: a hundred thousand variables in one collection read in linear time", () => {
  const value = {
    entries: [
      {
        modeID: { sessionID: 1, localID: 11 },
        variableData: { value: { floatValue: 1 }, dataType: "FLOAT" },
      },
    ],
  };
  const many = Array.from({ length: 100_000 }, (_, index) => ({
    guid: { sessionID: 3, localID: index + 1 },
    type: "VARIABLE",
    name: `v/${index}`,
    variableSetID: { guid: { sessionID: 1, localID: 10 } },
    variableResolvedType: "FLOAT",
    variableDataValues: value,
  }));
  const bytes = designData({ type: "NODE_CHANGES", nodeChanges: [SAMPLE.nodeChanges[2], ...many] });
  const started = performance.now();
  const { data } = readSavedDesign(bytes);
  assert.ok(
    performance.now() - started < READ_TIME_MS,
    `took ${Math.round(performance.now() - started)} ms`,
  );
  assert.equal(
    data.meta.variableCollections["VariableCollectionId:1:10"].variableIds.length,
    100_000,
  );
});

test("finding 4: a needed field of another type or shape says the format may have changed", () => {
  const retyped = (field, type, array) =>
    SCHEMA.map((each) =>
      each.name === "NodeChange"
        ? {
            ...each,
            fields: each.fields.map((entry) =>
              entry[0] === field ? [field, type, entry[2], array] : entry,
            ),
          }
        : each,
    );
  const empty = encodeMessage({ type: "NODE_CHANGES", nodeChanges: [] });
  refusedHere(withParts(encodeSchema(retyped("name", "GUID")), empty), /format may have changed/);
  refusedHere(
    withParts(encodeSchema(retyped("variableSetModes", "VariableSetMode", false)), empty),
    /format may have changed/,
  );
  refusedHere(
    withParts(encodeSchema(retyped("isPublishable", "string")), empty),
    /format may have changed/,
  );
});

// A chain of structs, each holding the next, the last a number; NodeChange holds the first.
function chain(length) {
  const links = Array.from({ length }, (_, index) => ({
    name: `S${index}`,
    kind: "struct",
    fields: [index === length - 1 ? ["n", "uint"] : ["next", `S${index + 1}`]],
  }));
  return SCHEMA.map((each) =>
    each.name === "NodeChange" ? { ...each, fields: [...each.fields, ["chain", "S0", 95]] } : each,
  ).concat(links);
}

test("finding 4: a long chain of structs is refused with a sentence, never a stack overflow", () => {
  refusedByCommand(withParts(encodeSchema(chain(200_000)), Buffer.from([0])), /schema/);
  // Within the count, a node that reaches into the chain is refused for its depth.
  const deep = Buffer.concat([uint(4), uint(1), uint(95), Buffer.alloc(9000, 1), uint(0), uint(0)]);
  refusedHere(withParts(encodeSchema(chain(9000)), deep), /deep/);
});

test("finding 5: a name the file gives reaches the terminal without control characters", () => {
  const schema = SCHEMA.map((each) =>
    each.name === "VariableResolvedDataType"
      ? { ...each, values: { ...each.values, "\u001b[31mBAD\u0007": 17 } }
      : each,
  );
  const odd = {
    guid: { sessionID: 1, localID: 600 },
    type: "VARIABLE",
    name: "odd",
    variableSetID: { guid: { sessionID: 1, localID: 10 } },
    variableResolvedType: "\u001b[31mBAD\u0007",
  };
  const result = command(
    designData({ type: "NODE_CHANGES", nodeChanges: [SAMPLE.nodeChanges[2], odd] }, { schema }),
  );
  assert.equal(result.status, 0, result.stderr);
  // eslint-disable-next-line no-control-regex -- control characters are what is looked for
  assert.doesNotMatch(result.stderr, /[\u0000-\u0009\u000b-\u001f\u007f-\u009f]/);
  assert.match(result.stderr, /\?\[31mBAD\?/);
});

test("a path that is not a regular file is refused before it is read", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "design-saved-hostile-"));
  made.push(dir);
  const result = spawnSync(execPath, ["--import", NO_NETWORK, READER, dir], {
    encoding: "utf8",
    timeout: 10000,
  });
  assert.equal(result.status, 2, result.stderr);
  assert.match(result.stderr, /not a regular file/);
});
