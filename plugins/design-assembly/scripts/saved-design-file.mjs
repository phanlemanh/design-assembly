// The reader of a saved design file (spec 0020, item 15.1): it reads the variables of a design
// tool's saved file, in memory, and gives them back in the shape of the tool's export of local
// variables, `meta.variableCollections` and `meta.variables`, the shape the bridge in reads. It
// reads collections, modes, variables, their values and aliases, and nothing else; what it leaves
// out is counted. The file is not trusted: it is refused, with one sentence, when it is empty, too
// big, of an unknown header or version, cut, damaged, or would unpack past a limit. Node's own
// modules only: no package, no child process, no network. The shape of the file it reads, and
// where each point comes from, is docs/trials/saved-design-file-shape-as-read.md.
// The bridge in knows such a file by its leading bytes (isSavedDesign) and reads it here, in memory.
// Usage: node saved-design-file.mjs FILE   prints the export as JSON, with the line `read_by` that
//        names this reader and the plugin's version, for a person who keeps the export; ends with
//        0, or 2 when refused
import { Buffer } from "node:buffer";
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import process, { argv, stderr, stdout } from "node:process";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";

import { ByteReader, Decoder, readSchema, Refusal } from "./schema-binary.mjs";

export { Refusal };

const MB = 1024 * 1024;
// Each limit holds a peak of memory: the file is read whole; an entry the archive deflates, the
// schema and the content are unpacked whole; every object, list and list item kept is counted.
// The content of a real file of 219 MB unpacks to 295 MB, so the content's limit leaves room for a
// file almost twice its size; its schema unpacks to 76 KB and builds 1 791 kept nodes.
export const LIMITS = {
  fileBytes: 1024 * MB,
  entryBytes: 512 * MB,
  schemaBytes: 4 * MB,
  contentBytes: 512 * MB,
  values: 2000000,
  nodes: 200000,
  depth: 64,
};
const PRELUDE = Buffer.from("fig-kiwi", "latin1");
const HEADER_BYTES = 12;
// The versions of the format the reader was checked on; any other is refused, never guessed.
const KNOWN_VERSIONS = new Set([106]);
const TYPES = new Set(["BOOLEAN", "FLOAT", "STRING", "COLOR"]);
// What the reader needs of the schema: for each definition, each field's type, whether it is a
// list, and whether it must be there. A field that is there with another type or shape, or a
// needed one that is missing, means the format changed.
const field = (type, array = false, needed = true) => ({ type, array, needed });
const optional = (type) => field(type, false, false);
const NEEDED = {
  Message: { nodeChanges: field("NodeChange", true) },
  NodeChange: {
    guid: field("GUID"),
    type: field("NodeType"),
    name: field("string"),
    variableSetID: field("VariableSetID"),
    variableSetModes: field("VariableSetMode", true),
    variableResolvedType: field("VariableResolvedDataType"),
    variableDataValues: field("VariableDataValues"),
    phase: optional("NodePhase"),
    key: optional("string"),
    version: optional("string"),
    sourceLibraryKey: optional("string"),
    isPublishable: optional("bool"),
    isSoftDeleted: optional("bool"),
  },
  GUID: { sessionID: field("uint"), localID: field("uint") },
  AssetRef: { key: field("string"), version: optional("string") },
  VariableID: { guid: field("GUID"), assetRef: field("AssetRef") },
  VariableSetID: { guid: field("GUID"), assetRef: field("AssetRef") },
  VariableSetMode: { id: field("GUID"), name: field("string"), sortPosition: optional("string") },
  VariableDataValues: { entries: field("VariableDataValuesEntry", true) },
  VariableDataValuesEntry: { modeID: field("GUID"), variableData: field("VariableData") },
  VariableData: { value: field("VariableAnyValue"), dataType: field("VariableDataType") },
  VariableAnyValue: {
    boolValue: field("bool"),
    textValue: field("string"),
    floatValue: field("float"),
    alias: field("VariableID"),
    colorValue: field("Color"),
  },
  Color: { r: field("float"), g: field("float"), b: field("float"), a: field("float") },
};
const NODE_FIELDS = new Set(Object.keys(NEEDED.NodeChange));
const BUILTIN_TYPES = { bool: -1, byte: -2, int: -3, uint: -4, float: -5, string: -6 };
const ZIP = {
  local: 0x04034b50,
  central: 0x02014b50,
  end: 0x06054b50,
  endBytes: 22,
  maxComment: 65535,
};

const refuse = (sentence) => {
  throw new Refusal(sentence);
};
const startsWithPrelude = (bytes) =>
  bytes.length >= PRELUDE.length && PRELUDE.equals(bytes.subarray(0, PRELUDE.length));

// Whether the leading bytes are those of a saved design file: its prelude, or an archive, which is
// how the tool saves one with its images; the name of the file is never looked at. An archive that
// holds no design data is then refused by the reader, in one sentence.
export const isSavedDesign = (bytes) =>
  startsWithPrelude(bytes) || (bytes.length >= 4 && bytes.readUInt32LE(0) === ZIP.local);

// The entries of a ZIP archive, from its central directory.
function entriesOf(bytes) {
  let end = -1;
  const lowest = Math.max(0, bytes.length - ZIP.endBytes - ZIP.maxComment);
  for (let at = bytes.length - ZIP.endBytes; at >= lowest; at--) {
    if (bytes.readUInt32LE(at) === ZIP.end) {
      end = at;
      break;
    }
  }
  if (end < 0) refuse("the file is cut short: the archive has no end record");
  const count = bytes.readUInt16LE(end + 10);
  const size = bytes.readUInt32LE(end + 12);
  const start = bytes.readUInt32LE(end + 16);
  if (count === 0xffff || size === 0xffffffff || start === 0xffffffff) {
    refuse("the archive uses the large-archive layout, which the reader does not read");
  }
  if (start + size > end) refuse("the archive is damaged: its directory lies outside the file");
  const entries = [];
  let at = start;
  for (let index = 0; index < count; index++) {
    if (at + 46 > end || bytes.readUInt32LE(at) !== ZIP.central)
      refuse("the archive is damaged: its directory is broken");
    const nameLength = bytes.readUInt16LE(at + 28);
    entries.push({
      flags: bytes.readUInt16LE(at + 8),
      method: bytes.readUInt16LE(at + 10),
      crc: bytes.readUInt32LE(at + 16),
      packed: bytes.readUInt32LE(at + 20),
      size: bytes.readUInt32LE(at + 24),
      local: bytes.readUInt32LE(at + 42),
      directory: start,
    });
    at += 46 + nameLength + bytes.readUInt16LE(at + 30) + bytes.readUInt16LE(at + 32);
  }
  return entries;
}

// The packed bytes of an entry, from behind its local header.
function packedOf(bytes, entry) {
  const at = entry.local;
  if (at + 30 > entry.directory || bytes.readUInt32LE(at) !== ZIP.local)
    refuse("the archive is damaged: an entry is broken");
  const start = at + 30 + bytes.readUInt16LE(at + 26) + bytes.readUInt16LE(at + 28);
  if (start + entry.packed > entry.directory)
    refuse("the archive is damaged: an entry runs past its end");
  return bytes.subarray(start, start + entry.packed);
}

// Whether an entry starts with the prelude, looking only at its first bytes.
function holdsDesign(bytes, entry) {
  if (entry.flags & 1 || (entry.method !== 0 && entry.method !== 8)) return false;
  const packed = packedOf(bytes, entry);
  if (entry.method === 0) return startsWithPrelude(packed);
  // The input is at most 64 bytes and the output is only looked at, so this needs no cap.
  try {
    const head = zlib.inflateRawSync(packed.subarray(0, 64), {
      finishFlush: zlib.constants.Z_SYNC_FLUSH,
    });
    return startsWithPrelude(head);
  } catch {
    return false;
  }
}

function unpackEntry(bytes, entry, limits) {
  const packed = packedOf(bytes, entry);
  const data = entry.method === 0 ? packed : unpack(packed, limits.entryBytes, "raw");
  if (data.length !== entry.size || zlib.crc32(data) !== entry.crc) {
    refuse("the design data is damaged: its checksum does not match");
  }
  return data;
}

// The data part: the file itself when it starts with the prelude, else the archive's entry that does.
function dataPart(bytes, limits) {
  if (bytes.length === 0) refuse("the file is empty");
  if (startsWithPrelude(bytes)) return bytes;
  if (bytes.length < ZIP.endBytes || bytes.readUInt32LE(0) !== ZIP.local) {
    refuse("this is not a saved design file: its header is unknown");
  }
  const entry = entriesOf(bytes).find((each) => holdsDesign(bytes, each));
  if (!entry) refuse("the archive holds no design data");
  return unpackEntry(bytes, entry, limits);
}

// Unpacks one part, never past `cap` bytes. A zstd frame and a zlib stream are told by their
// first bytes; anything else is taken as raw deflate.
function unpack(bytes, cap, as) {
  const options = { maxOutputLength: cap };
  const zstd = bytes.length >= 4 && bytes.readUInt32LE(0) === 0xfd2fb528;
  const wrapped = bytes.length >= 2 && bytes[0] === 0x78 && ((bytes[0] << 8) | bytes[1]) % 31 === 0;
  try {
    if (as !== "raw" && zstd) return zlib.zstdDecompressSync(bytes, options);
    if (as !== "raw" && wrapped) return zlib.inflateSync(bytes, options);
    return zlib.inflateRawSync(bytes, options);
  } catch (error) {
    if (error instanceof RangeError || error.code === "ERR_BUFFER_TOO_LARGE") {
      refuse(`the design data would unpack past ${Math.round(cap / MB)} MB, the reader's limit`);
    }
    return refuse("the design data is damaged: a compressed part does not unpack");
  }
}

// The header's version, then each part behind its length: the schema first, the content second.
function partsOf(data) {
  if (data.length < HEADER_BYTES) refuse("the file is cut short inside its header");
  const version = data.readUInt32LE(PRELUDE.length);
  if (!KNOWN_VERSIONS.has(version)) {
    refuse(
      `this saved design file is of format version ${version}, which the reader does not know: the format may have changed`,
    );
  }
  const parts = [];
  for (let at = HEADER_BYTES; at < data.length;) {
    if (at + 4 > data.length) refuse("the file is cut short between its parts");
    const length = data.readUInt32LE(at);
    if (at + 4 + length > data.length) refuse("the file is cut short inside a part");
    parts.push(data.subarray(at + 4, at + 4 + length));
    at += 4 + length;
  }
  if (parts.length < 2) refuse("the file is cut short: it lacks its schema or its content");
  return parts;
}

function checkNeeded(schema) {
  const changed = (what) =>
    refuse(`the schema of this file ${what}, which the reader needs: the format may have changed`);
  for (const [name, fields] of Object.entries(NEEDED)) {
    const definition = schema.definitions[schema.byName.get(name)];
    if (!definition || definition.kind === "enum") changed(`lacks ${name}`);
    for (const [fieldName, want] of Object.entries(fields)) {
      const found = definition.byName.get(fieldName);
      if (!found) {
        if (want.needed) changed(`lacks ${name}.${fieldName}`);
        continue;
      }
      const type =
        want.type in BUILTIN_TYPES ? BUILTIN_TYPES[want.type] : schema.byName.get(want.type);
      if (found.type !== type || Boolean(found.array) !== want.array) {
        changed(`gives ${name}.${fieldName} another type`);
      }
    }
  }
}

// The nodes of variables and collections, read from the content; every other node, and one with
// no id, is read past and not kept, and what it built is not counted against the budget.
function variableNodes(schema, content, limits) {
  const decoder = new Decoder(schema, limits.depth, limits.values);
  const reader = new ByteReader(content);
  const message = schema.definitions[schema.byName.get("Message")];
  const nodeType = schema.byName.get("NodeChange");
  const nodes = [];
  for (let number = reader.uint(); number !== 0; number = reader.uint()) {
    const field = message.byValue.get(number);
    if (!field) refuse("the design data is damaged: a value has a field its schema does not list");
    if (field.name !== "nodeChanges") {
      decoder.field(reader, field, 1, false);
      continue;
    }
    const count = reader.uint();
    if (count > reader.left()) {
      refuse("the design data is damaged: a list claims more items than bytes are left");
    }
    for (let index = 0; index < count; index++) {
      const before = decoder.made;
      const node = decoder.value(reader, nodeType, 2, true, NODE_FIELDS);
      const kept = node.guid && (node.type === "VARIABLE" || node.type === "VARIABLE_SET");
      if (kept && nodes.length >= limits.nodes) {
        refuse(`the design data holds more variables than the reader allows (${limits.nodes})`);
      }
      if (kept) nodes.push(node);
      else decoder.made = before;
    }
  }
  if (reader.left() !== 0) refuse("the design data is damaged: bytes are left after its content");
  return nodes;
}

const idOf = (guid) => `${guid?.sessionID}:${guid?.localID}`;
const refOf = (asset) => `${asset?.key}\u0000${asset?.version ?? ""}`;
const gone = (node) => node.phase === "REMOVED" || node.isSoftDeleted === true;
const byText = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
// A 32-bit float as the shortest decimal that is the same float: 1.2, not 1.2000000476837158.
function shortest(value) {
  if (!Number.isFinite(value)) return value;
  const single = Math.fround(value);
  for (let digits = 1; digits < 10; digits++) {
    const text = Number(single.toPrecision(digits));
    if (Math.fround(text) === single) return text;
  }
  return single;
}

function collectionOf(node) {
  const modes = (node.variableSetModes ?? [])
    .filter((mode) => mode?.id)
    .map((mode, order) => ({ mode, order }))
    .sort(
      (a, b) =>
        byText(String(a.mode.sortPosition ?? ""), String(b.mode.sortPosition ?? "")) ||
        a.order - b.order,
    )
    .map(({ mode }) => ({ modeId: idOf(mode.id), name: String(mode.name ?? "") }));
  const id = `VariableCollectionId:${idOf(node.guid)}`;
  return {
    id,
    name: String(node.name ?? ""),
    ...(node.key ? { key: node.key } : {}),
    modes,
    defaultModeId: modes[0]?.modeId ?? null,
    remote: Boolean(node.sourceLibraryKey),
    hiddenFromPublishing: node.isPublishable !== true,
    variableIds: [],
  };
}

// One value: what the export writes for it, or the kind it is when the reader does not read it.
function valueOf(data, findVariable) {
  const value = data?.value ?? {};
  const kind = String(data?.dataType ?? "unknown");
  const colour = value.colorValue;
  const readers = {
    BOOLEAN: () => (typeof value.boolValue === "boolean" ? value.boolValue : undefined),
    FLOAT: () => (typeof value.floatValue === "number" ? shortest(value.floatValue) : undefined),
    STRING: () => (typeof value.textValue === "string" ? value.textValue : undefined),
    COLOR: () =>
      colour
        ? {
            r: shortest(colour.r),
            g: shortest(colour.g),
            b: shortest(colour.b),
            a: shortest(colour.a),
          }
        : undefined,
    ALIAS: () => {
      const target = findVariable(value.alias);
      return target ? { type: "VARIABLE_ALIAS", id: target } : { unresolved: true };
    },
  };
  const written = Object.hasOwn(readers, kind) ? readers[kind]() : undefined;
  return written === undefined ? { kind } : written;
}

// The export of local variables, and what was left out of it. The counts and the lists of ids are
// built in place inside this function, so many variables in one collection cost linear time.
function exportOf(nodes) {
  const sets = nodes.filter((node) => node.type === "VARIABLE_SET");
  const variables = nodes.filter((node) => node.type === "VARIABLE");
  const setByGuid = new Map(sets.map((node) => [idOf(node.guid), node]));
  const setByRef = new Map(sets.filter((node) => node.key).map((node) => [refOf(node), node]));
  const variableByGuid = new Map(variables.map((node) => [idOf(node.guid), node]));
  const variableByRef = new Map(
    variables.filter((node) => node.key).map((node) => [refOf(node), node]),
  );
  const findVariable = (ref) => {
    const node = ref?.guid
      ? variableByGuid.get(idOf(ref.guid))
      : ref?.assetRef
        ? variableByRef.get(refOf(ref.assetRef))
        : null;
    return node ? `VariableID:${idOf(node.guid)}` : null;
  };
  const left = {
    deleted: { collections: 0, variables: 0 },
    types: {},
    values: {},
    aliases: 0,
    noCollection: 0,
  };
  const count = (counts, key) => {
    counts[key] = (Object.hasOwn(counts, key) ? counts[key] : 0) + 1;
  };
  const variableCollections = {};
  const idsOf = new Map();
  for (const node of sets) {
    if (gone(node)) {
      left.deleted.collections++;
      continue;
    }
    const collection = collectionOf(node);
    variableCollections[collection.id] = collection;
    idsOf.set(collection.id, []);
  }
  const out = {};
  for (const node of variables) {
    const ref = node.variableSetID;
    const set = ref?.guid
      ? setByGuid.get(idOf(ref.guid))
      : ref?.assetRef
        ? setByRef.get(refOf(ref.assetRef))
        : null;
    if (gone(node) || (set && gone(set))) {
      left.deleted.variables++;
      continue;
    }
    if (!set) {
      left.noCollection++;
      continue;
    }
    const type = String(node.variableResolvedType);
    if (!TYPES.has(type)) {
      count(left.types, type);
      continue;
    }
    const valuesByMode = {};
    for (const entry of node.variableDataValues?.entries ?? []) {
      if (!entry?.modeID) continue;
      const written = valueOf(entry.variableData, findVariable);
      if (written?.unresolved) left.aliases++;
      else if (written?.kind && Object.keys(written).length === 1) count(left.values, written.kind);
      else valuesByMode[idOf(entry.modeID)] = written;
    }
    const id = `VariableID:${idOf(node.guid)}`;
    const collectionId = `VariableCollectionId:${idOf(set.guid)}`;
    idsOf.get(collectionId).push(id);
    out[id] = {
      id,
      name: String(node.name ?? ""),
      ...(node.key ? { key: node.key } : {}),
      variableCollectionId: collectionId,
      resolvedType: type,
      valuesByMode,
      remote: Boolean(node.sourceLibraryKey),
      hiddenFromPublishing: node.isPublishable !== true,
    };
  }
  for (const [id, ids] of idsOf)
    variableCollections[id] = { ...variableCollections[id], variableIds: ids };
  return { data: { meta: { variableCollections, variables: out } }, left };
}

// Node 22.15 and later have what the reader unpacks and checks with.
function checkNode() {
  if (typeof zlib.zstdDecompressSync !== "function" || typeof zlib.crc32 !== "function") {
    refuse("this version of Node cannot unpack the file: the reader needs Node 22.15 or later");
  }
}

// Reads the variables of a saved design file held in memory. Any fault that is not already a
// refusal becomes one, in one sentence.
export function readSavedDesign(bytes, limits = {}) {
  const held = { ...LIMITS, ...limits };
  try {
    checkNode();
    if (bytes.length > held.fileBytes) {
      refuse(`the file is too big: past the reader's limit of ${held.fileBytes} bytes`);
    }
    const [schemaPart, contentPart] = partsOf(dataPart(bytes, held));
    const schema = readSchema(unpack(schemaPart, held.schemaBytes));
    checkNeeded(schema);
    return exportOf(variableNodes(schema, unpack(contentPart, held.contentBytes), held));
  } catch (error) {
    if (error instanceof Refusal) throw error;
    throw new Refusal(
      `the design data could not be read: it holds what the reader does not expect (${clean(error?.name)})`,
      { cause: error },
    );
  }
}

export function readSavedDesignFile(file, limits = {}) {
  const held = { ...LIMITS, ...limits };
  let bytes;
  try {
    const status = statSync(file);
    if (!status.isFile()) refuse("the path is not a regular file");
    if (status.size > held.fileBytes) {
      refuse(`the file is too big: past the reader's limit of ${held.fileBytes} bytes`);
    }
    bytes = readFileSync(file);
  } catch (error) {
    if (error instanceof Refusal) throw error;
    refuse(
      `the file cannot be read: ${error.code === "ENOENT" ? "there is no such file" : clean(error.code ?? "unknown error")}`,
    );
  }
  return readSavedDesign(bytes, held);
}

// Text the file gives, made safe for a terminal: no control character, and short.
const NAME_CHARACTERS = 40;
function clean(text, length = NAME_CHARACTERS) {
  return (
    String(text)
      // eslint-disable-next-line no-control-regex -- control characters are what is looked for
      .replace(/[\u0000-\u001f\u007f-\u009f]/g, "?")
      .slice(0, length)
  );
}

const plural = (count, one) => `${count} ${one}${count === 1 ? "" : "s"}`;

export function leftLine({ data, left }) {
  const kept = `read ${plural(Object.keys(data.meta.variableCollections).length, "collection")}, ${plural(Object.keys(data.meta.variables).length, "variable")}`;
  const parts = [
    left.deleted.collections && plural(left.deleted.collections, "deleted collection"),
    left.deleted.variables && plural(left.deleted.variables, "deleted variable"),
    ...Object.entries(left.types).map(
      ([type, count]) => `${plural(count, "variable")} of type ${clean(type)}`,
    ),
    ...Object.entries(left.values).map(
      ([kind, count]) => `${plural(count, "value")} of kind ${clean(kind)}`,
    ),
    left.aliases && plural(left.aliases, "alias") + " whose target is not in the file",
    left.noCollection && plural(left.noCollection, "variable") + " outside any collection",
  ].filter(Boolean);
  return parts.length ? `${kept}; left out: ${parts.join(", ")}` : kept;
}

// The line a kept export carries: which reader read it, of which version of the plugin.
const PLUGIN_FILE = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "../.claude-plugin/plugin.json",
);
export const readByLine = () =>
  `the saved design file reader of design-assembly ${JSON.parse(readFileSync(PLUGIN_FILE, "utf8")).version}`;

// Why this reader does not read a file of a repository that adopted a later plugin, or null: the
// guard of the common contract (olderThanStamp of stamp.mjs), written again here because the
// reader imports only Node's own modules. The stamp is the nearest at or above the file's folder,
// up to the top of its checkout.
function olderThanStamp(dir) {
  const STAMP = "design/tool-stamp.json";
  let at = path.resolve(dir);
  while (!existsSync(path.join(at, STAMP))) {
    const up = path.dirname(at);
    if (existsSync(path.join(at, ".git")) || up === at) return null;
    at = up;
  }
  let stamped;
  try {
    stamped = String(JSON.parse(readFileSync(path.join(at, STAMP), "utf8")).version);
  } catch {
    return null;
  }
  const mine = JSON.parse(readFileSync(PLUGIN_FILE, "utf8")).version;
  const [a, b] = [mine, stamped].map((one) => one.split(".").map(Number));
  const first = a.findIndex((part, index) => part !== b[index]);
  if (first === -1 || !((b[first] ?? 0) > (a[first] ?? 0))) return null;
  return `this is design-assembly ${mine}, older than the ${stamped} this repository adopted (${STAMP}): it is not the plugin the repository runs. Run the one this session loaded, never a copy found elsewhere on the machine. Nothing was read`;
}

function main(args) {
  if (args.length !== 1 || args[0].startsWith("-")) {
    stderr.write(
      "usage: saved-design-file.mjs FILE: reads the variables of a saved design file, prints them as JSON\n",
    );
    return 2;
  }
  // A plugin older than the one the repository holding the file adopted reads nothing.
  const older = olderThanStamp(path.dirname(path.resolve(args[0])));
  if (older) {
    stderr.write(`saved-design-file: ${clean(older, Infinity)}\n`);
    return 2;
  }
  try {
    const read = readSavedDesignFile(args[0]);
    stdout.write(`${JSON.stringify({ read_by: readByLine(), ...read.data })}\n`);
    stderr.write(`${clean(leftLine(read), Infinity)}\n`);
    return 0;
  } catch (error) {
    const sentence =
      error instanceof Refusal
        ? error.message
        : `the file could not be read (${error?.code ?? error?.name ?? "unknown error"})`;
    stderr.write(`saved-design-file: ${clean(sentence, Infinity)}\n`);
    return 2;
  }
}

if (argv[1] && fileURLToPath(import.meta.url) === path.resolve(argv[1]))
  process.exitCode = main(argv.slice(2));
