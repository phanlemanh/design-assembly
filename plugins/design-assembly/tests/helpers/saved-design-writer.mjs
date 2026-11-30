// A small writer of saved design files, for the reader's tests only (spec 0020, criterion 3): a
// schema written as data, a message encoded with it, both compressed, framed behind the header and
// wrapped in a ZIP archive. Every sample the tests read is made here; no saved file of anyone goes
// into the repository. The byte layout is the one docs/trials/saved-design-file-shape-as-read.md
// records as read, and the names and numbers of the schema below are made up for the tests: the
// reader finds definitions and fields by name, so the numbers deliberately differ from a real file.
import { Buffer } from "node:buffer";
import zlib from "node:zlib";

export const PRELUDE = "fig-kiwi";
export const VERSION = 106;

const BUILTIN = {
  bool: -1,
  byte: -2,
  int: -3,
  uint: -4,
  float: -5,
  string: -6,
  int64: -7,
  uint64: -8,
};
const KIND = { enum: 0, struct: 1, message: 2 };

class Out {
  constructor() {
    this.parts = [];
  }
  byte(value) {
    this.parts.push(value & 255);
  }
  uint(value) {
    let rest = value;
    do {
      const low = rest % 128;
      rest = Math.floor(rest / 128);
      this.byte(rest > 0 ? low | 128 : low);
    } while (rest > 0);
  }
  int(value) {
    this.uint(value < 0 ? -2 * value - 1 : 2 * value);
  }
  string(text) {
    for (const each of Buffer.from(text, "utf8")) this.byte(each);
    this.byte(0);
  }
  float(value) {
    const view = new DataView(new ArrayBuffer(4));
    view.setFloat32(0, value);
    const bits = view.getUint32(0);
    if ((bits & 0x7f800000) === 0) return this.byte(0);
    const raw = ((bits >>> 23) | (bits << 9)) >>> 0;
    for (let shift = 0; shift < 32; shift += 8) this.byte(raw >>> shift);
  }
  bytes() {
    return Buffer.from(this.parts);
  }
}

// The schema of the samples, as data: enums list `name: value`, structs and messages list fields
// as [name, type, id, array?]; a struct's ids are only its order.
export const SCHEMA = [
  {
    name: "NodeType",
    kind: "enum",
    values: { NONE: 0, DOCUMENT: 1, CANVAS: 2, FRAME: 4, VARIABLE: 28, VARIABLE_SET: 31 },
  },
  { name: "NodePhase", kind: "enum", values: { CREATED: 0, REMOVED: 1 } },
  { name: "MessageType", kind: "enum", values: { JOIN_START: 0, NODE_CHANGES: 1 } },
  {
    name: "VariableDataType",
    kind: "enum",
    values: { BOOLEAN: 0, FLOAT: 1, STRING: 2, ALIAS: 3, COLOR: 4, EXPRESSION: 5 },
  },
  {
    name: "VariableResolvedDataType",
    kind: "enum",
    values: { BOOLEAN: 0, FLOAT: 1, STRING: 2, COLOR: 4, TIMING: 16 },
  },
  {
    name: "GUID",
    kind: "struct",
    fields: [
      ["sessionID", "uint"],
      ["localID", "uint"],
    ],
  },
  {
    name: "Color",
    kind: "struct",
    fields: [
      ["r", "float"],
      ["g", "float"],
      ["b", "float"],
      ["a", "float"],
    ],
  },
  {
    name: "ParentIndex",
    kind: "struct",
    fields: [
      ["guid", "GUID"],
      ["position", "string"],
    ],
  },
  {
    name: "AssetRef",
    kind: "message",
    fields: [
      ["key", "string", 1],
      ["version", "string", 2],
    ],
  },
  {
    name: "VariableID",
    kind: "message",
    fields: [
      ["guid", "GUID", 1],
      ["assetRef", "AssetRef", 2],
    ],
  },
  {
    name: "VariableSetID",
    kind: "message",
    fields: [
      ["guid", "GUID", 1],
      ["assetRef", "AssetRef", 2],
    ],
  },
  {
    name: "Expression",
    kind: "message",
    fields: [
      ["op", "uint", 1],
      ["args", "VariableData", 2, true],
    ],
  },
  {
    name: "VariableAnyValue",
    kind: "message",
    fields: [
      ["boolValue", "bool", 1],
      ["textValue", "string", 2],
      ["floatValue", "float", 3],
      ["alias", "VariableID", 4],
      ["colorValue", "Color", 5],
      ["expressionValue", "Expression", 6],
    ],
  },
  {
    name: "VariableData",
    kind: "message",
    fields: [
      ["value", "VariableAnyValue", 1],
      ["dataType", "VariableDataType", 2],
      ["resolvedDataType", "VariableResolvedDataType", 3],
    ],
  },
  {
    name: "VariableDataValuesEntry",
    kind: "message",
    fields: [
      ["modeID", "GUID", 1],
      ["variableData", "VariableData", 2],
    ],
  },
  {
    name: "VariableDataValues",
    kind: "message",
    fields: [["entries", "VariableDataValuesEntry", 1, true]],
  },
  {
    name: "VariableSetMode",
    kind: "message",
    fields: [
      ["id", "GUID", 1],
      ["name", "string", 2],
      ["sortPosition", "string", 3],
    ],
  },
  {
    name: "Paint",
    kind: "message",
    fields: [
      ["color", "Color", 1],
      ["opacity", "float", 2],
      ["visible", "bool", 3],
    ],
  },
  {
    name: "NodeChange",
    kind: "message",
    fields: [
      ["guid", "GUID", 1],
      ["phase", "NodePhase", 2],
      ["parentIndex", "ParentIndex", 3],
      ["type", "NodeType", 4],
      ["name", "string", 5],
      ["fillPaints", "Paint", 38, true],
      ["opacity", "float", 40],
      ["count", "int64", 41],
      ["big", "uint64", 42],
      ["tags", "string", 43, true],
      ["flag", "byte", 44],
      ["shift", "int", 45],
      ["key", "string", 60],
      ["sourceLibraryKey", "string", 61],
      ["isPublishable", "bool", 62],
      ["isSoftDeleted", "bool", 63],
      ["version", "string", 64],
      ["variableSetModes", "VariableSetMode", 70, true],
      ["variableSetID", "VariableSetID", 71],
      ["variableResolvedType", "VariableResolvedDataType", 72],
      ["variableDataValues", "VariableDataValues", 73],
      ["description", "string", 74],
    ],
  },
  { name: "Blob", kind: "message", fields: [["bytes", "byte", 1, true]] },
  {
    name: "Message",
    kind: "message",
    fields: [
      ["type", "MessageType", 1],
      ["sessionID", "uint", 2],
      ["nodeChanges", "NodeChange", 4, true],
      ["blobs", "Blob", 6, true],
    ],
  },
];

export function encodeSchema(schema = SCHEMA) {
  const index = new Map(schema.map((definition, at) => [definition.name, at]));
  const out = new Out();
  out.uint(schema.length);
  for (const definition of schema) {
    out.string(definition.name);
    out.byte(KIND[definition.kind]);
    if (definition.kind === "enum") {
      const values = Object.entries(definition.values);
      out.uint(values.length);
      for (const [name, value] of values) {
        out.string(name);
        out.int(0);
        out.byte(0);
        out.uint(value);
      }
      continue;
    }
    out.uint(definition.fields.length);
    definition.fields.forEach(([name, type, id, array], at) => {
      out.string(name);
      out.int(BUILTIN[type] ?? index.get(type));
      out.byte(array ? 1 : 0);
      out.uint(definition.kind === "struct" ? at + 1 : id);
    });
  }
  return out.bytes();
}

function writeValue(out, schema, type, value) {
  if (type in BUILTIN) {
    if (type === "bool") return out.byte(value ? 1 : 0);
    if (type === "byte") return out.byte(value);
    if (type === "int") return out.int(value);
    if (type === "uint" || type === "int64" || type === "uint64") return out.uint(value);
    if (type === "float") return out.float(value);
    return out.string(value);
  }
  const definition = schema.find((each) => each.name === type);
  if (definition.kind === "enum") return out.uint(definition.values[value]);
  for (const [name, fieldType, id, array] of definition.fields) {
    const given = Object.hasOwn(value, name) ? value[name] : undefined;
    if (definition.kind === "message" && given === undefined) continue;
    if (definition.kind === "message") out.uint(id);
    if (array) {
      out.uint(given.length);
      for (const each of given) writeValue(out, schema, fieldType, each);
    } else writeValue(out, schema, fieldType, given);
  }
  if (definition.kind === "message") out.uint(0);
}

export function encodeMessage(message, schema = SCHEMA) {
  const out = new Out();
  writeValue(out, schema, "Message", message);
  return out.bytes();
}

const u32 = (value) => {
  const bytes = Buffer.alloc(4);
  bytes.writeUInt32LE(value >>> 0);
  return bytes;
};

// The data part: the header, then each chunk behind its length.
export function designData(
  message,
  { schema = SCHEMA, version = VERSION, prelude = PRELUDE, chunks } = {},
) {
  const parts = chunks ?? [
    zlib.deflateRawSync(encodeSchema(schema)),
    zlib.zstdCompressSync(encodeMessage(message, schema)),
  ];
  return Buffer.concat([
    Buffer.from(prelude, "latin1"),
    u32(version),
    ...parts.flatMap((part) => [u32(part.length), part]),
  ]);
}

// A ZIP archive of entries { name, data, deflate? }, sizes in the central directory.
export function zip(entries) {
  const locals = [];
  const central = [];
  let offset = 0;
  for (const { name, data, deflate } of entries) {
    const stored = deflate ? zlib.deflateRawSync(data) : data;
    const nameBytes = Buffer.from(name, "utf8");
    const head = Buffer.alloc(30);
    head.writeUInt32LE(0x04034b50, 0);
    head.writeUInt16LE(20, 4);
    head.writeUInt16LE(0x0808, 6);
    head.writeUInt16LE(deflate ? 8 : 0, 8);
    head.writeUInt16LE(nameBytes.length, 26);
    const descriptor = Buffer.concat([
      u32(0x08074b50),
      u32(zlib.crc32(data)),
      u32(stored.length),
      u32(data.length),
    ]);
    locals.push(head, nameBytes, stored, descriptor);
    const record = Buffer.alloc(46);
    record.writeUInt32LE(0x02014b50, 0);
    record.writeUInt16LE(20, 4);
    record.writeUInt16LE(20, 6);
    record.writeUInt16LE(0x0808, 8);
    record.writeUInt16LE(deflate ? 8 : 0, 10);
    record.writeUInt32LE(zlib.crc32(data), 16);
    record.writeUInt32LE(stored.length, 20);
    record.writeUInt32LE(data.length, 24);
    record.writeUInt16LE(nameBytes.length, 28);
    record.writeUInt32LE(offset, 42);
    central.push(record, nameBytes);
    offset += head.length + nameBytes.length + stored.length + descriptor.length;
  }
  const directory = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(directory.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, directory, end]);
}

// A saved file as the tool writes it: the data first, then a picture, a small JSON note and images.
export function savedFile(message, options = {}) {
  return zip([
    {
      name: options.entryName ?? "canvas.data",
      data: designData(message, options),
      deflate: options.deflate,
    },
    { name: "thumbnail.png", data: Buffer.from("not really a picture") },
    { name: "meta.json", data: Buffer.from('{"note":"made up"}'), deflate: true },
    { name: "images/0a1b2c", data: Buffer.alloc(64, 7) },
  ]);
}
