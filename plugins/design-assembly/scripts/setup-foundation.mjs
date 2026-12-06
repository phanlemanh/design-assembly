// The foundation a setup lays when nobody is there to review it (spec 0028, mechanism 5 and choice
// 2a): the blueprint the guide would have proposed, written whole, so the route does not stop at a
// draft. A source the owner put in the repository is the owner's word, so its values are applied:
// a saved design file (.fig) the repository keeps. With none, the first recommended direction is
// applied. Either way the blueprint says nobody reviewed it (`status: unreviewed`), the stylesheet
// says «máy chọn, chưa ai duyệt», three principles the machine chose by the product type are
// proposed, and the choices easy to change again are declared, not asked. The owner's cards still
// wait on the sheet; once they answer, the guide applies again. No model is called and nothing is
// fetched: the same repository always gives the same blueprint. A design file the owner gives from
// outside the repository (init --design-file) is read the same way; what it answers is recorded as
// read from it (`read_from`, `read`), never as the owner's answer.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { recordLayout, UNREVIEWED_STATUS } from "./apply.mjs";
import { decidedRecordLayout, runningTableOf } from "./foundation.mjs";
import { existingRowHeight } from "./setup-lengths.mjs";
import { candidateFrom } from "./bring-in.mjs";
import { directionsFor } from "./directions.mjs";
import { CATALOG, FEWEST, recommendations } from "./principles.mjs";

// The height of a clear row, as the owner chose it on a phone (2026-12-04).
const LIST_ROW = "2.75rem";
const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const LAYERS = JSON.parse(readFileSync(path.join(PLUGIN, "references/layers.json"), "utf8")).layers;
// The choices a question of the table of colour roles writes: never chosen here (they stay cards).
const ASKED_BY_ROLES = new Set(
  LAYERS.flatMap((layer) => layer.choices ?? [])
    .filter((choice) => choice.asked_by)
    .map((choice) => choice.key),
);
// The product type the machine takes where nobody says, and the level of the standard: the
// recommendations the guide already makes (principles.mjs).
const PRODUCT_TYPE = "application";
const CONFORMANCE = "AA";
// The extension of a saved design file the owner put in the repository.
const DESIGN_FILE = /\.fig$/i;
// Folders a design file is never looked for in, and how deep the look goes.
const SKIPPED = new Set(["node_modules", "dist", "build", "coverage", "out"]);
const DEEPEST = 4;
// The choices of each built layer the setup chooses alone and declares (choice 1a): everything but
// the taste the owner keeps, which is the principles, the direction (source colour, type, corner
// radius), the icon set and the words of a mark. The floor's motion and both theme modes are the
// floor's values, declared too (spec 0030, mechanism 2): no session writes them.
const DECLARED = {
  context: ["product_type", "conformance_level"],
  foundations: ["spacing_unit", "text_font", "heading_font", "motion", "theme_modes"],
  patterns: ["record_panel"],
};
// The floor's own motion and modes, as the guide's questions name them.
const FLOOR_MOTION = "floor";
const FLOOR_MODES = "light-and-dark";

// The saved design files of the repository, by path from its root, in order.
export function designFiles(root) {
  const found = [];
  const walk = (dir, depth) => {
    let entries;
    try {
      entries = readdirSync(path.join(root, dir), { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
      if (entry.name.startsWith(".") || SKIPPED.has(entry.name)) continue;
      const file = dir ? `${dir}/${entry.name}` : entry.name;
      if (entry.isDirectory() && depth < DEEPEST) walk(file, depth + 1);
      else if (entry.isFile() && DESIGN_FILE.test(entry.name)) found.push(file);
    }
  };
  walk("", 0);
  return found;
}

// The source the foundation's values come from: the first design file the repository keeps that
// can be read, or null. A file that cannot be read is said, and passed over.
export function placedSource(root) {
  const passed = [];
  for (const file of designFiles(root)) {
    try {
      const candidate = candidateFrom(path.join(root, file));
      return { file, values: candidate.values, passed };
    } catch (error) {
      passed.push(`${file}: ${error.message}`);
    }
  }
  return passed.length > 0 ? { file: null, values: null, passed } : null;
}

// The source of a design file the owner gave from outside the repository (a path on this
// machine): its values, under the file's name only, so no path of the machine is written. A file
// that cannot be read stops the setup: the owner gave it, and laying another source in silence
// would not be what they gave.
export function givenSource(file) {
  const candidate = candidateFrom(path.resolve(file));
  return { file: path.basename(file), values: candidate.values, passed: [], outside: true };
}

// The principles the machine proposes: those the direction follows, then the catalog's order of
// those that suit the product type, three in all.
function principlesFor(type, follows = []) {
  const suits = CATALOG.filter((principle) => principle.suits.includes(type)).map((p) => p.id);
  const ids = [...new Set([...follows, ...suits])].slice(0, FEWEST);
  return ids.map((id) => ({ id, source: "proposed" }));
}

// The blueprint of the setup, and what its foundation rests on. `keptRow` is the height of a row
// the repository's screens already have, read before the setup wrote anything; not given, it is
// read here.
export function setupBlueprint(root, { on, designFile = null, keptRow }) {
  const placed = designFile ? givenSource(designFile) : placedSource(root);
  const context = {
    status: "decided",
    source: "proposed",
    choice: { product_type: PRODUCT_TYPE, conformance_level: CONFORMANCE },
    why: "Chosen by the machine at setup from the plugin's recommendation; nobody reviewed it.",
    rejected: [],
  };
  const start = { version: 1, layers: { context } };
  const direction = placed?.values ? null : directionsFor(start)[0];
  context.principles = principlesFor(PRODUCT_TYPE, direction?.follows ?? []);
  context.declared = DECLARED.context;
  const values = placed?.values ?? direction.values;
  const standard = Object.fromEntries(
    recommendations({ ...start, layers: { ...start.layers, foundations: { choice: values } } })
      .filter((item) => item.layer === "foundations" && !ASKED_BY_ROLES.has(item.key))
      .map((item) => [item.key, item.option]),
  );
  const foundations = {
    status: "decided",
    source: placed?.values ? "repo" : "proposed",
    choice: {
      spacing_unit: "4px",
      text_font: "floor",
      heading_font: "text",
      ...standard,
      ...values,
      motion: FLOOR_MOTION,
      theme_modes: FLOOR_MODES,
    },
    why: placed?.values
      ? `The values of ${placed.file}, the design file the owner ${placed.outside ? "gave from outside the repository" : "put in the repository"}; read from it, nobody chose them here.`
      : `The first recommended direction, ${direction.name}: ${direction.character} Chosen by the machine at setup; nobody reviewed it.`,
    rejected: [],
    ...(direction ? { direction: direction.id } : {}),
    // What the design file answers is recorded as read from it: never a person's answer, and not
    // asked again (the 26.7 re-run, case b).
    ...(placed?.values ? { read_from: placed.file, read: Object.keys(placed.values) } : {}),
    declared: DECLARED.foundations,
  };
  if (foundations.choice.type_scale !== "modular") delete foundations.choice.type_ratio;
  // Where the screens already draw the library's table, its rows keep the height they have (spec
  // 0030, the machine's choice M8): no row that exists changes, and a new screen takes the same
  // token. The owner's 44px of 2026-12-04 is the height where no screen draws one yet.
  const kept = keptRow === undefined ? existingRowHeight(root) : keptRow;
  if (kept !== null && runningTableOf(root)) {
    foundations.choice.list_row = kept;
    foundations.kept = ["list_row"];
    foundations.why = `${foundations.why} The rows of the library's table the screens draw keep the height they have (${kept}), so none of them changes; the owner's ${LIST_ROW} is one line of chosen:setup away (spec 0030, M8).`;
  }
  const layers = Object.fromEntries(
    LAYERS.map((layer) => {
      if (!layer.built) return [layer.id, { status: "planned" }];
      if (layer.id === "context") return [layer.id, context];
      if (layer.id === "foundations") return [layer.id, foundations];
      // The owner's words in the structure ledger win over the plugin's recommendation.
      const said = decidedRecordLayout(root);
      return [
        layer.id,
        {
          status: "decided",
          source: "proposed",
          choice: { record_panel: said ?? recordLayout({ layers: { context } }).layout },
          why: said
            ? "How a record opens, as the owner's words in the structure ledger say it (row * × view): the setup follows them."
            : "The plugin's recommendation for the product type: how a record opens. Chosen by the machine at setup; nobody reviewed it.",
          rejected: [],
          declared: DECLARED[layer.id] ?? [],
        },
      ];
    }),
  );
  return {
    blueprint: {
      version: 1,
      status: UNREVIEWED_STATUS,
      depth: "hand",
      declared_on: on,
      layers,
    },
    from: placed?.values
      ? { kind: "design-file", file: placed.file }
      : { kind: "direction", id: direction.id, name: direction.name },
    passed: placed?.passed ?? [],
  };
}
