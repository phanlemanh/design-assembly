// The plugin's lengths and the owner's defaults the setup lays on every route (decision 0176): the
// stylesheet's lengths block, design/defaults.json and the rules page's section, wherever a
// stylesheet is, whether or not a route ran and whoever is there. Only the files that would change
// are given. The height of a row is the blueprint's, else the one the stylesheet already holds.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { BLUEPRINT, RULES_PAGE, stylesheetOf } from "./apply.mjs";
import { lengthsFiles, listRowIn } from "./lengths.mjs";

export function lengthsPlan(target) {
  const read = (file) =>
    existsSync(path.join(target, file)) ? readFileSync(path.join(target, file), "utf8") : null;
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
