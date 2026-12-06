// The plugin's lengths and the owner's defaults the setup lays on every route (decision 0176): the
// stylesheet's lengths block, design/defaults.json and the rules page's section, wherever a
// stylesheet is, whether or not a route ran and whoever is there. Only the files that would change
// are given. The height of a row is the blueprint's, else the one the stylesheet already holds,
// else, where the repository's screens already draw the library's table, the height those rows
// have (spec 0030, the machine's choice M8): no row that exists changes, and a new screen takes the
// same token.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { BLUEPRINT, RULES_PAGE, stylesheetOf } from "./apply.mjs";
import { runningTableOf } from "./foundation.mjs";
import {
  DEFAULTS_FILE,
  KEPT_ROW,
  LENGTHS_END,
  LENGTHS_START,
  LIST_ROW,
  lengthsFiles,
  listRowIn,
} from "./lengths.mjs";

const reader = (target) => (file) =>
  existsSync(path.join(target, file)) ? readFileSync(path.join(target, file), "utf8") : null;

// A height of the framework's scale (`h-10`) or written out (`h-[44px]`), as a length.
const HEIGHT_CLASS = /(?:^|[\s"'`])h-(\d+(?:\.\d+)?|\[\d+(?:\.\d+)?(?:rem|px)\])(?=[\s"'`]|$)/;
const lengthOf = (word) => {
  if (word.startsWith("[")) return word.slice(1, -1);
  return `${Number((Number(word) * 0.25).toFixed(4))}rem`;
};

// The height the rows of the library's table already have where a screen of the repository draws
// it: the height its row component writes, or `auto` where it writes none and a row is as tall as
// what it holds. Null where no screen draws the library's table yet: the owner's height stands.
export function existingRowHeight(root) {
  const table = runningTableOf(root);
  if (!table) return null;
  const source = reader(root)(table.file) ?? "";
  const at = source.search(/function\s+TableRow\b|const\s+TableRow\b/);
  if (at === -1) return "auto";
  const next = source.slice(at + 1).search(/\nfunction\s|\nconst\s+[A-Z]/);
  const body = next === -1 ? source.slice(at) : source.slice(at, at + 1 + next);
  const found = HEIGHT_CLASS.exec(body);
  return found ? lengthOf(found[1]) : "auto";
}

// The files the lengths would change. `kept`, where given, is the height of a row the repository's
// screens already have, read before the setup wrote anything; the blueprint's height comes first.
export function lengthsPlan(target, { kept = null } = {}) {
  const read = reader(target);
  const stylesheet = stylesheetOf(target);
  const css = read(stylesheet);
  if (css === null) return {};
  const foundations = JSON.parse(read(BLUEPRINT) ?? "{}").layers?.foundations;
  const listRow = foundations?.choice?.list_row ?? listRowIn(css) ?? kept;
  const held =
    (foundations?.kept ?? []).includes("list_row") || (kept !== null && listRow === kept)
      ? true
      : undefined;
  const files = lengthsFiles(read, {
    stylesheet,
    rules: RULES_PAGE,
    ...(listRow ? { listRow } : {}),
    ...(held ? { kept: true } : {}),
  });
  return Object.fromEntries(Object.entries(files).filter(([file, text]) => read(file) !== text));
}

// What the lengths block of the stylesheet sets, where the setup changed that stylesheet; null where
// it did not. In a workspace the stylesheet can be the library's, shared by every application: the
// setup's report names it, never silent on a change every screen sees (decision 0176, its review).
export function lengthsSet(target, changed) {
  const stylesheet = stylesheetOf(target);
  if (!changed.includes(stylesheet)) return null;
  const read = reader(target);
  const css = read(stylesheet);
  const at = css?.indexOf(LENGTHS_START) ?? -1;
  if (at === -1) return null;
  const block = css.slice(at, css.indexOf(LENGTHS_END, at));
  const kept = (() => {
    try {
      const row = JSON.parse(read(DEFAULTS_FILE) ?? "null")?.defaults?.find(
        (item) => item?.id === "list-row",
      );
      return row?.source === KEPT_ROW;
    } catch {
      return false;
    }
  })();
  return {
    stylesheet,
    focus_ring_width: /--focus-ring-width:\s*([^;]+);/.exec(block)?.[1].trim() ?? null,
    list_row: listRowIn(css),
    kept,
  };
}

// That change as a person reads it, after the verb the report gives.
export const lengthsLine = (lengths, verb) =>
  `stylesheet ${verb}: ${lengths.stylesheet}: its lengths block sets --focus-ring-width ${lengths.focus_ring_width} and --list-row ${lengths.list_row}; ${
    lengths.kept
      ? `the height the rows of the library's table already have on the screens that exist, so no body row of the library's table on the screens that exist changes, and a new screen's rows are as tall (the owner's ${LIST_ROW} is one line of chosen:setup away)`
      : `every body row of the library's table drawn with it is ${lengths.list_row} tall, on the screens that exist too`
  }`;
