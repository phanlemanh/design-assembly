// A test the guide writes into a repository passes that repository's strict type check (item 16.7,
// limit structure-rules-test-untyped): every module of the tool such a test imports ships with a
// declaration file beside it, written wherever the module is written, and the two agree on what is
// exported. Nothing calls a model or the network.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { vendored } from "../scripts/apply.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OWNED = path.join(PLUGIN, "templates/owned");
const TOOL = "tools/design-assembly/";
const read = (file) => readFileSync(file, "utf8");

// Each module of the tool a written test imports, with the names it takes from it.
function importsOfWrittenTests() {
  const found = new Map();
  for (const name of readdirSync(OWNED).filter((file) =>
    /\.(spec|test)\.tsx?\.template$/.test(file),
  )) {
    const text = read(path.join(OWNED, name));
    for (const [, names, from] of text.matchAll(/import\s*\{([^}]*)\}\s*from\s*"([^"]+)"/g)) {
      const at = from.indexOf(TOOL);
      if (at === -1) continue;
      const module = from.slice(at);
      const taken = names
        .split(",")
        .map(
          (item) =>
            item
              .trim()
              .replace(/^type\s+/, "")
              .split(/\s+as\s+/)[0],
        )
        .filter(Boolean);
      found.set(module, { tests: [...(found.get(module)?.tests ?? []), name], names: taken });
    }
  }
  return found;
}

// The names a module exports, read from its text: declarations and lists.
const exportedBy = (text) => [
  ...[
    ...text.matchAll(/^export\s+(?:async\s+)?(?:function|const|let|class)\s+([A-Za-z_$][\w$]*)/gm),
  ].map((match) => match[1]),
  ...[...text.matchAll(/^export\s*\{([^}]*)\}/gm)].flatMap((match) =>
    match[1]
      .split(",")
      .map((item) =>
        item
          .trim()
          .split(/\s+as\s+/)
          .at(-1),
      )
      .filter(Boolean),
  ),
];
// The values and the types a declaration file declares.
const declaredBy = (text) => ({
  values: [
    ...text.matchAll(/^export\s+declare\s+(?:function|const|let|class)\s+([A-Za-z_$][\w$]*)/gm),
  ].map((match) => match[1]),
  types: [
    ...text.matchAll(/^export\s+(?:declare\s+)?(?:interface|type)\s+([A-Za-z_$][\w$]*)/gm),
  ].map((match) => match[1]),
});

test("the written tests import modules of the tool, the structure rules' adapter among them", () => {
  const modules = [...importsOfWrittenTests().keys()];
  assert.ok(modules.includes(`${TOOL}adapters/playwright-structure-rules.mjs`), modules.join(", "));
  assert.ok(modules.length >= 4, modules.join(", "));
});

test("every module of the tool a written test imports has a declaration file, written with the tool", () => {
  const written = vendored();
  for (const [module, { tests }] of importsOfWrittenTests()) {
    const declaration = module.replace(/\.mjs$/, ".d.mts");
    assert.ok(
      existsSync(path.join(PLUGIN, "templates", declaration)),
      `${module} has no ${path.basename(declaration)}: ${tests.join(", ")} would fail a strict type check`,
    );
    assert.ok(declaration in written, `${declaration} is not written with the tool`);
  }
});

test("a declaration file and its module agree: what a test takes is declared, and every declared value is exported", () => {
  for (const [module, { names, tests }] of importsOfWrittenTests()) {
    const file = path.join(PLUGIN, "templates", module);
    const declaration = file.replace(/\.mjs$/, ".d.mts");
    if (!existsSync(declaration)) continue;
    const exported = exportedBy(read(file));
    const { values, types } = declaredBy(read(declaration));
    for (const name of names) {
      assert.ok(
        [...values, ...types].includes(name),
        `${tests.join(", ")} takes ${name} from ${module}, which its declaration file does not declare`,
      );
    }
    for (const name of values) {
      assert.ok(
        exported.includes(name),
        `${module} does not export ${name}, which its declaration file declares`,
      );
    }
  }
});
