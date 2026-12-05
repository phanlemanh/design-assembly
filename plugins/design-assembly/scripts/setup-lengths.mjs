// The plugin's lengths and the owner's defaults the setup lays on every route (decision 0176): the
// stylesheet's lengths block, design/defaults.json and the rules page's section, wherever a
// stylesheet is, whether or not a route ran and whoever is there. Only the files that would change
// are given. The height of a row is the blueprint's, else the one the stylesheet already holds.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { BLUEPRINT, RULES_PAGE, stylesheetOf } from "./apply.mjs";
import { LENGTHS_END, LENGTHS_START, lengthsFiles, listRowIn } from "./lengths.mjs";

const reader = (target) => (file) =>
  existsSync(path.join(target, file)) ? readFileSync(path.join(target, file), "utf8") : null;

export function lengthsPlan(target) {
  const read = reader(target);
  const stylesheet = stylesheetOf(target);
  const css = read(stylesheet);
  if (css === null) return {};
  const blueprint = JSON.parse(read(BLUEPRINT) ?? "{}");
  const listRow = blueprint.layers?.foundations?.choice?.list_row ?? listRowIn(css);
  const files = lengthsFiles(read, {
    stylesheet,
    rules: RULES_PAGE,
    ...(listRow ? { listRow } : {}),
  });
  return Object.fromEntries(Object.entries(files).filter(([file, text]) => read(file) !== text));
}

// What the lengths block of the stylesheet sets, where the setup changed that stylesheet; null where
// it did not. In a workspace the stylesheet can be the library's, shared by every application: the
// setup's report names it, never silent on a change every screen sees (decision 0176, its review).
export function lengthsSet(target, changed) {
  const stylesheet = stylesheetOf(target);
  if (!changed.includes(stylesheet)) return null;
  const css = reader(target)(stylesheet);
  const at = css?.indexOf(LENGTHS_START) ?? -1;
  if (at === -1) return null;
  const block = css.slice(at, css.indexOf(LENGTHS_END, at));
  return {
    stylesheet,
    focus_ring_width: /--focus-ring-width:\s*([^;]+);/.exec(block)?.[1].trim() ?? null,
    list_row: listRowIn(css),
  };
}

// That change as a person reads it, after the verb the report gives.
export const lengthsLine = (lengths, verb) =>
  `stylesheet ${verb}: ${lengths.stylesheet}: its lengths block sets --focus-ring-width ${lengths.focus_ring_width} and --list-row ${lengths.list_row}; every body row of the library's table drawn with it is ${lengths.list_row} tall, on the screens that exist too`;
