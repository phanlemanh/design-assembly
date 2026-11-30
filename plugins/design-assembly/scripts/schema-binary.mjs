// Values written in a compact binary encoding whose schema travels with the data (spec 0020, item
// 15.1). The layout is the one docs/trials/saved-design-file-shape-as-read.md records as read and
// checked byte for byte: numbers in groups of seven bits, signed ones folded in zigzag, a float as
// four bytes turned so its exponent comes first (one zero byte for zero), text ended by a zero byte,
// a list behind its length, a struct as its fields in order, a message as numbered fields ended by
// zero. The data is not trusted: every count is held to the bytes left, nesting has a limit, a
// schema that cannot end is refused before any value is read, and every fault is a Refusal with
// one sentence, never a stack.

export class Refusal extends Error {}

const damaged = (what) => new Refusal(`the design data is damaged: ${what}`);
const badSchema = (what) => damaged(`its schema ${what}`);

const KINDS = ["enum", "struct", "message"];
// The built-in types, by the negative number a field's type gives.
const BUILTIN = {
  "-1": "bool",
  "-2": "byte",
  "-3": "int",
  "-4": "uint",
  "-5": "float",
  "-6": "string",
  "-7": "int64",
  "-8": "uint64",
};
const LOWEST_BUILTIN = -8;

export class ByteReader {
  constructor(bytes) {
    this.bytes = bytes;
    this.at = 0;
    this.view = new DataView(new ArrayBuffer(4));
  }
  left() {
    return this.bytes.length - this.at;
  }
  byte() {
    if (this.at >= this.bytes.length) throw damaged("it ends in the middle of a value");
    return this.bytes[this.at++];
  }
  uint() {
    let value = 0;
    let scale = 1;
    for (let count = 0; count < 5; count++) {
      const byte = this.byte();
      value += (byte & 127) * scale;
      if ((byte & 128) === 0) return value;
      scale *= 128;
    }
    throw damaged("a number runs past five bytes");
  }
  int() {
    const folded = this.uint();
    return folded % 2 === 1 ? -(folded + 1) / 2 : folded / 2;
  }
  // A 64-bit number: up to eight groups of seven bits, then a last byte of eight. Kept approximate.
  long() {
    let value = 0;
    let scale = 1;
    for (let count = 0; count < 8; count++) {
      const byte = this.byte();
      value += (byte & 127) * scale;
      if ((byte & 128) === 0) return value;
      scale *= 128;
    }
    return value + this.byte() * scale;
  }
  float() {
    const first = this.byte();
    if (first === 0) return 0;
    if (this.left() < 3) throw damaged("it ends in the middle of a number");
    const raw = (first | (this.byte() << 8) | (this.byte() << 16) | (this.byte() << 24)) >>> 0;
    this.view.setUint32(0, ((raw << 23) | (raw >>> 9)) >>> 0);
    return this.view.getFloat32(0);
  }
  string() {
    const end = this.bytes.indexOf(0, this.at);
    if (end < 0) throw damaged("a text never ends");
    const text = this.bytes.toString("utf8", this.at, end);
    this.at = end + 1;
    return text;
  }
}

// How big a schema may be, counted before anything is built: a real one has a few hundred
// definitions and at most a few hundred fields in one.
export const SCHEMA_LIMITS = { definitions: 10000, fields: 10000, allFields: 100000 };

function readDefinition(reader, room) {
  const name = reader.string();
  const kind = KINDS[reader.byte()];
  if (!kind) throw badSchema("names a kind of definition it does not have");
  const count = reader.uint();
  if (count > reader.left()) throw badSchema("claims more fields than it holds");
  if (count > SCHEMA_LIMITS.fields || count > room)
    throw badSchema("has more fields than the reader allows");
  const fields = [];
  for (let index = 0; index < count; index++) {
    const field = {
      name: reader.string(),
      type: reader.int(),
      array: reader.byte(),
      value: reader.uint(),
    };
    if (field.array > 1) throw badSchema("marks a field in a way it does not know");
    fields.push(field);
  }
  return { name, kind, fields };
}

// A struct that holds itself by value, directly or through others, can never end. Walked with a
// stack of its own, so a long chain of structs cannot overflow the call stack.
function holdsItself(definitions) {
  const held = (index) =>
    definitions[index].fields
      .filter(
        (field) => !field.array && field.type >= 0 && definitions[field.type].kind === "struct",
      )
      .map((field) => field.type);
  const state = new Array(definitions.length).fill(0); // 0 unseen, 1 open, 2 done
  for (let root = 0; root < definitions.length; root++) {
    if (definitions[root].kind !== "struct" || state[root] !== 0) continue;
    const stack = [{ index: root, next: held(root), at: 0 }];
    state[root] = 1;
    while (stack.length > 0) {
      const top = stack[stack.length - 1];
      if (top.at === top.next.length) {
        state[top.index] = 2;
        stack.pop();
        continue;
      }
      const child = top.next[top.at++];
      if (state[child] === 1) return true;
      if (state[child] === 0) {
        state[child] = 1;
        stack.push({ index: child, next: held(child), at: 0 });
      }
    }
  }
  return false;
}

function checkSchema(definitions) {
  for (const definition of definitions) {
    if (definition.kind === "enum") continue;
    if (definition.kind === "struct" && definition.fields.length === 0)
      throw badSchema("has a struct with no field");
    const ids = new Set();
    for (const field of definition.fields) {
      if (field.type < LOWEST_BUILTIN || field.type >= definitions.length) {
        throw badSchema("names a type it does not have");
      }
      if (definition.kind === "message" && (field.value === 0 || ids.has(field.value))) {
        throw badSchema("numbers two fields of a message alike, or one with zero");
      }
      ids.add(field.value);
    }
  }
  if (holdsItself(definitions)) throw badSchema("has a struct that holds itself");
}

// The schema: its definitions, each with its fields by name and, for a message, by number.
export function readSchema(bytes) {
  const reader = new ByteReader(bytes);
  const count = reader.uint();
  if (count > reader.left()) throw badSchema("claims more definitions than it holds");
  if (count > SCHEMA_LIMITS.definitions)
    throw badSchema("has more definitions than the reader allows");
  const definitions = [];
  let room = SCHEMA_LIMITS.allFields;
  for (let index = 0; index < count; index++) {
    const definition = readDefinition(reader, room);
    room -= definition.fields.length;
    definitions.push(definition);
  }
  if (reader.left() !== 0) throw badSchema("has bytes left after its last definition");
  checkSchema(definitions);
  for (const definition of definitions) {
    definition.byName = new Map(definition.fields.map((field) => [field.name, field]));
    definition.byValue = new Map(definition.fields.map((field) => [field.value, field]));
  }
  return {
    definitions,
    byName: new Map(definitions.map((definition, index) => [definition.name, index])),
  };
}

// Reads values of a schema from bytes, whole or with only some fields of a message kept.
// A field the file names `__proto__` is set as a field of its own, never as the prototype.
function put(target, name, item) {
  if (name === "__proto__") {
    Object.defineProperty(target, name, {
      value: item,
      enumerable: true,
      writable: true,
      configurable: true,
    });
  } else target[name] = item;
}

export class Decoder {
  // `budget` is how many objects, lists and list items may be built before the data is refused;
  // `made` counts them, and a caller may set it back for what it does not keep.
  constructor(schema, depthLimit, budget = Infinity) {
    this.definitions = schema.definitions;
    this.depthLimit = depthLimit;
    this.budget = budget;
    this.made = 0;
  }
  spend(count) {
    this.made += count;
    if (this.made > this.budget) {
      throw new Refusal(
        `the design data holds more values than the reader allows (${this.budget})`,
      );
    }
  }
  deeper(depth) {
    if (depth > this.depthLimit) {
      throw new Refusal(
        `the design data nests deeper than the reader allows (${this.depthLimit} levels)`,
      );
    }
  }
  builtin(reader, type) {
    switch (BUILTIN[type]) {
      case "bool":
        return reader.byte() !== 0;
      case "byte":
        return reader.byte();
      case "int":
        return reader.int();
      case "uint":
        return reader.uint();
      case "float":
        return reader.float();
      case "string":
        return reader.string();
      default:
        return reader.long();
    }
  }
  // One field's value; `keep` false reads past it and keeps nothing.
  field(reader, field, depth, keep = true) {
    if (!field.array) return this.value(reader, field.type, depth, keep);
    const count = reader.uint();
    if (count > reader.left()) throw damaged("a list claims more items than bytes are left");
    if (keep) this.spend(1 + count);
    const items = keep ? [] : undefined;
    for (let index = 0; index < count; index++) {
      const item = this.value(reader, field.type, depth, keep);
      if (keep) items.push(item);
    }
    return items;
  }
  // A value of a type; for a message, `wanted` (a set of names) keeps only those fields.
  value(reader, type, depth, keep = true, wanted = null) {
    if (type < 0) return this.builtin(reader, type);
    this.deeper(depth);
    const definition = this.definitions[type];
    if (definition.kind === "enum") {
      const number = reader.uint();
      return keep ? (definition.byValue.get(number)?.name ?? number) : undefined;
    }
    if (keep) this.spend(1);
    const out = keep ? {} : undefined;
    if (definition.kind === "struct") {
      for (const field of definition.fields) {
        const item = this.field(reader, field, depth + 1, keep);
        if (keep) put(out, field.name, item);
      }
      return out;
    }
    for (let number = reader.uint(); number !== 0; number = reader.uint()) {
      const field = definition.byValue.get(number);
      if (!field) throw damaged("a value has a field its schema does not list");
      const kept = keep && (wanted === null || wanted.has(field.name));
      const item = this.field(reader, field, depth + 1, kept);
      if (kept) put(out, field.name, item);
    }
    return out;
  }
}
