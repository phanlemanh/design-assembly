// The export a design tool makes of its own variables, read as one source (spec 0018, item 19.1,
// criteria 8 and 9): a folder of token files, one for each collection and mode, in the token format
// of the design token group. Each file's mode is the name its tool writes under the key of
// `$extensions` that ends in `.modeName`, at the top of the file;
// its collection is its name without `.tokens.json` and without that mode at its end, or the folder
// it sits in where the file is named for its mode alone. The files are turned into the shape of an
// export of variables by collection and mode, so the one reader of that shape (outside-variables.mjs)
// reads them: light and dark by the modes' names, an alias across collections to the mode it means.
// A folder that lacks the file of a mode another collection of it has, or holds one collection's
// mode twice, is refused with the file it lacks or the two files: a light value is never taken for a
// dark one. It reads the files it is given; it calls no model and no network.
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const SUFFIX = ".tokens.json";
// The tool writes its own data under keys of `$extensions` named for it: the mode's name, and where
// an alias across collections points. Any tool's key of that ending is read.
const MODE_KEY = /\.modeName$/;
const ALIAS_KEY = /\.aliasData$/;
const ownKey = (extensions, pattern) =>
  isObject(extensions)
    ? Object.entries(extensions).find(([key]) => pattern.test(key))?.[1]
    : undefined;
// The types of a token as the types of a variable: the ones the foundations read, and the others,
// which the reader counts and never reads.
const TYPES = {
  color: "COLOR",
  number: "FLOAT",
  dimension: "FLOAT",
  string: "STRING",
  fontFamily: "STRING",
  boolean: "BOOLEAN",
};

const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const byText = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

// The token files of a folder and of its folders one level down, by their path in it.
export function exportFilesIn(dir) {
  const found = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isFile() && entry.name.endsWith(SUFFIX)) found.push(entry.name);
    if (!entry.isDirectory()) continue;
    for (const inner of readdirSync(path.join(dir, entry.name), { withFileTypes: true })) {
      if (inner.isFile() && inner.name.endsWith(SUFFIX)) found.push(`${entry.name}/${inner.name}`);
    }
  }
  return found.sort(byText);
}

// Whether a folder is the tool's own export: it holds token files of that suffix.
export const isExportFolder = (dir) => statSync(dir).isDirectory() && exportFilesIn(dir).length > 0;

// The collection a file holds, by its name and the mode it says: a file in a folder of the export is
// of that folder's collection; at the top, its name without the mode at its end, else the folder's.
function collectionOf(dir, name, mode) {
  const [inner, file] = name.includes("/") ? name.split("/") : [null, name];
  if (inner) return inner;
  const stem = file.slice(0, -SUFFIX.length);
  if (mode !== null) {
    const end = new RegExp(`[\\s._-]*${String(mode).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");
    const rest = stem.replace(end, "").trim();
    if (rest !== stem && rest !== "") return rest;
    if (rest === "") return path.basename(path.resolve(dir));
  }
  return stem;
}

// A colour as the variables shape writes one: its hex, with its alpha where it is below full; or
// its channels where it names no hex.
function colourOf(value) {
  if (typeof value === "string") return value;
  if (!isObject(value)) return value;
  const alpha = typeof value.alpha === "number" ? value.alpha : 1;
  if (typeof value.hex === "string") {
    const hex = value.hex.toLowerCase();
    if (alpha >= 1 || hex.length !== 7) return hex;
    return `${hex}${Math.round(alpha * 255)
      .toString(16)
      .padStart(2, "0")}`;
  }
  const [r, g, b] = Array.isArray(value.components) ? value.components : [];
  if ([r, g, b].every((channel) => typeof channel === "number")) return { r, g, b, a: alpha };
  return value;
}

// A value as the variables shape writes one: a length as its number and unit, a list of families as
// one stack, a colour by colourOf; anything else as it is.
function valueOf(type, value) {
  if (type === "color") return colourOf(value);
  if (isObject(value) && value.value !== undefined && value.unit !== undefined) {
    return `${value.value}${value.unit}`;
  }
  if (Array.isArray(value)) return value.join(", ");
  return value;
}

// Every token of one file, by its path, with its type (a group's type holds for what it holds),
// what it was written as and where an alias across collections says it points.
function tokensOf(data) {
  const found = [];
  const walk = (node, segments, inherited) => {
    if (!isObject(node)) return;
    const type = typeof node.$type === "string" ? node.$type : inherited;
    if ("$value" in node) {
      found.push({
        path: segments.join("."),
        type,
        value: node.$value,
        target: ownKey(node.$extensions, ALIAS_KEY)?.targetVariableSetName ?? null,
      });
      return;
    }
    for (const [key, child] of Object.entries(node)) {
      if (!key.startsWith("$")) walk(child, [...segments, key], type);
    }
  };
  walk(data, [], null);
  return found;
}

// The files of a folder, each read: its collection, its mode and its tokens; or a refusal that says
// which file could not be read.
function filesOf(dir) {
  return exportFilesIn(dir).map((name) => {
    let data;
    try {
      data = JSON.parse(readFileSync(path.join(dir, name), "utf8"));
    } catch (error) {
      throw new Error(`${name} is not JSON: ${error.message}`, { cause: error });
    }
    if (!isObject(data)) throw new Error(`${name} holds no tokens`);
    const said = ownKey(data.$extensions, MODE_KEY);
    const mode = typeof said === "string" && said.trim() !== "" ? said.trim() : null;
    return { file: name, collection: collectionOf(dir, name, mode), mode, tokens: tokensOf(data) };
  });
}

// The file a collection lacks for a mode, named as its other files are: the mode in place of the
// one it has, or in the folder it sits in.
function lackedName(file, has, wanted) {
  const at = file.lastIndexOf(has);
  if (at === -1) return null;
  return `${file.slice(0, at)}${wanted}${file.slice(at + has.length)}`;
}

// Refuses a folder where one collection's mode is held by two files, or where a collection lacks the
// file of a mode that another collection sharing a mode with it has.
function checkModes(files) {
  const byCollection = new Map();
  for (const item of files) {
    const modes = byCollection.get(item.collection) ?? new Map();
    const key = item.mode ?? "";
    if (modes.has(key)) {
      const mode = item.mode === null ? "no mode" : `mode ${item.mode}`;
      throw new Error(
        `two files hold ${item.collection} in ${mode}: ${modes.get(key).file} and ${item.file}`,
      );
    }
    modes.set(key, item);
    byCollection.set(item.collection, modes);
  }
  const lacked = [];
  for (const [collection, modes] of byCollection) {
    for (const [other, theirs] of byCollection) {
      if (other === collection) continue;
      if (![...modes.keys()].some((mode) => mode !== "" && theirs.has(mode))) continue;
      for (const mode of theirs.keys()) {
        if (
          mode === "" ||
          modes.has(mode) ||
          lacked.some((item) => item.at === `${collection}|${mode}`)
        ) {
          continue;
        }
        const [has, one] = [...modes.entries()].find(([key]) => key !== "");
        const name = lackedName(one.file, has, mode);
        lacked.push({
          at: `${collection}|${mode}`,
          said: `no file of ${collection} in mode ${mode}${name ? ` (${name})` : ""}, which ${other} has`,
        });
      }
    }
  }
  if (lacked.length > 0) {
    throw new Error(
      `the folder holds ${lacked.map((item) => item.said).join("; ")}: a value of one mode is never taken for another, so add the file the export left out`,
    );
  }
}

// The folder as an export of variables by collection and mode, with the files it was read from.
export function readExportFolder(dir) {
  const files = filesOf(dir);
  checkModes(files);
  const collections = [...new Set(files.map((item) => item.collection))].sort(byText);
  const modeId = (collection, mode) => `${collection}|${mode ?? ""}`;
  const variableCollections = {};
  for (const collection of collections) {
    const mine = files.filter((item) => item.collection === collection);
    const modes = mine.map((item) => ({
      modeId: modeId(collection, item.mode),
      name: item.mode ?? "Value",
    }));
    variableCollections[collection] = {
      id: collection,
      name: collection,
      defaultModeId: modes[0].modeId,
      modes,
    };
  }
  // Each variable once, by its collection and path; its values gathered from each mode's file.
  const variables = {};
  const holders = new Map();
  for (const item of files) {
    for (const token of item.tokens) {
      const id = `${item.collection}:${token.path}`;
      const type = TYPES[token.type] ?? String(token.type ?? "STRING").toUpperCase();
      variables[id] ??= {
        id,
        name: token.path.split(".").join("/"),
        resolvedType: type,
        variableCollectionId: item.collection,
        valuesByMode: {},
      };
      variables[id].valuesByMode[modeId(item.collection, item.mode)] = token;
      holders.set(token.path, [...new Set([...(holders.get(token.path) ?? []), item.collection])]);
    }
  }
  // An alias names a token by its path: in the collection it says it points into, else its own,
  // else the one collection that holds that path. One it cannot place names no variable.
  const aliasOf = (collection, token) => {
    const named = /^\{([^}]+)\}$/.exec(String(token.value).trim())?.[1]?.trim();
    if (!named) return null;
    const into = [
      token.target,
      collection,
      ...(holders.get(named)?.length === 1 ? holders.get(named) : []),
    ]
      .filter(Boolean)
      .find((name) => variables[`${name}:${named}`]);
    return { type: "VARIABLE_ALIAS", id: into ? `${into}:${named}` : named };
  };
  for (const variable of Object.values(variables)) {
    for (const [mode, token] of Object.entries(variable.valuesByMode)) {
      variable.valuesByMode[mode] =
        aliasOf(variable.variableCollectionId, token) ?? valueOf(token.type, token.value);
    }
  }
  return {
    data: { meta: { variables, variableCollections } },
    files: files.map(({ file, collection, mode }) => ({ file, collection, mode })),
  };
}
