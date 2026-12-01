// A made-up folder of the export a design tool makes of its own variables (spec 0018, criteria 8 and
// 9): one token file for each collection and mode, in the token format of the design token group,
// with the mode's name under `$extensions["com.figma.modeName"]` and the tool's own data beside each
// token. One collection is named in its files' names with the mode after it, one is a folder of
// files named for their modes only, and one has a single mode. An alias names a token by its path,
// and one across collections also says the collection it points into. Every name and value is made
// up; nothing here is a real system's.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

// The values the tests read back.
export const BLUE_500 = "#3366cc";
export const BLUE_300 = "#6699ff";
export const SURFACE_LIGHT = "#ffffff";
export const SURFACE_DARK = "#111111";

// A colour as the export writes one: its space, its channels from 0 to 1, its alpha and its hex.
const colour = (hex, alpha = 1) => ({
  colorSpace: "srgb",
  components: [1, 3, 5].map((at) => Number((parseInt(hex.slice(at, at + 2), 16) / 255).toFixed(4))),
  alpha,
  hex: hex.toUpperCase(),
});

let ids = 0;
const token = (type, value, extra = {}) => ({
  $type: type,
  $value: value,
  $extensions: { "com.figma.variableId": `VariableID:9:${(ids += 1)}`, ...extra },
});
const across = (collection, name) => ({
  "com.figma.aliasData": { targetVariableSetName: collection, targetVariableName: name },
});
const file = (mode, tokens) => ({ ...tokens, $extensions: { "com.figma.modeName": mode } });

// Each file of the folder, by its path in the folder, as a new copy each call.
export function exportFiles() {
  ids = 0;
  const theme = (mode, primary, surface) =>
    file(mode, {
      color: {
        primary: token("color", `{blue.${primary}}`, across("Primitives", `blue/${primary}`)),
        surface: token("color", colour(surface)),
        "on-primary": token("color", "{color.surface}"),
      },
    });
  return {
    "Primitives.Value.tokens.json": file("Value", {
      blue: {
        500: token("color", colour(BLUE_500)),
        300: token("color", colour(BLUE_300)),
      },
      radius: { md: token("number", 8) },
      font: {
        size: {
          small: token("number", 14),
          body: token("number", 16),
          title: token("number", 24),
        },
      },
      motion: { reduced: token("boolean", false) },
    }),
    "Theme.Light.tokens.json": theme("Light", 500, SURFACE_LIGHT),
    "Theme.Dark.tokens.json": theme("Dark", 300, SURFACE_DARK),
    "Density/Compact.tokens.json": file("Compact", { space: { row: token("number", 28) } }),
    "Density/Comfortable.tokens.json": file("Comfortable", { space: { row: token("number", 36) } }),
  };
}

// Writes the files into a folder and gives the folder.
export function writeExport(dir, files = exportFiles()) {
  for (const [name, data] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    writeFileSync(path.join(dir, name), `${JSON.stringify(data, null, 2)}\n`);
  }
  return dir;
}
