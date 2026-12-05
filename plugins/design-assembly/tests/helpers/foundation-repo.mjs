// A repository the way Repo Standards leaves it once the floor is laid, with the library parts the
// plugin's own frame and templates draw on (spec 0026): the floor's stylesheet, gate, lint and
// guards, two screens of one kind, the button, dialog, table and toast of the library, and the
// toast package among its dependencies. Shared by the tests of the foundation decided once, so the
// fixture is written once. Nothing here calls a model or the network.
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { execPath } from "node:process";
import { fileURLToPath } from "node:url";

import { withoutBlock } from "../../templates/tools/design-assembly/theme.mjs";
import { withoutLengths } from "../../scripts/lengths.mjs";
import { own, REGISTRY, SOURCE } from "./guided-repo.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const ADOPT = path.join(PLUGIN, "scripts/adopt.mjs");
export const PATTERNS = "design/patterns";

const made = [];
export const cleanupFoundation = () =>
  made.forEach((dir) => rmSync(dir, { recursive: true, force: true }));

// The library parts the owned frame, record sheet and table import.
const LIBRARY = ["button", "dialog", "sonner", "table"].map(
  (name) => `src/components/ui/${name}.tsx`,
);

export function bornFloor(extra = {}) {
  const dir = mkdtempSync(path.join(tmpdir(), "design-assembly-foundation-"));
  made.push(dir);
  const files = {
    "src/index.css": withoutLengths(withoutBlock(own("src/index.css"))),
    Makefile: own("Makefile"),
    "eslint.config.js": own("eslint.config.js"),
    "tools/design_guards.mjs": own("tools/design_guards.mjs"),
    "mk/design.mk": own("mk/design.mk"),
    "design/terms.json": own("design/terms.json"),
    "tests/e2e/floor.spec.ts": own("tests/e2e/floor.spec.ts"),
    "tests/e2e/routes.ts": 'export const ROUTES = ["/", "/archive"];\n',
    "package.json": JSON.stringify({
      dependencies: { sonner: "^2.0.0" },
      devDependencies: { "@axe-core/playwright": "^4.0.0" },
    }),
    "src/screens.ts": REGISTRY,
    "src/pages/List.tsx": SOURCE,
    "src/pages/Archive.tsx": SOURCE,
    ...Object.fromEntries(LIBRARY.map((file) => [file, own(file)])),
    ...extra,
  };
  for (const [file, content] of Object.entries(files)) {
    if (content === null) continue;
    mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    writeFileSync(path.join(dir, file), content);
  }
  return dir;
}

export const starterOn = (dir, ...args) =>
  spawnSync(execPath, [ADOPT, "--target", dir, "--starter", ...args], { encoding: "utf8" });

// The pages of the folder of templates, by name, as text.
export function pagesOf(dir) {
  const folder = path.join(dir, PATTERNS);
  let names;
  try {
    names = readdirSync(folder).filter((name) => name.endsWith(".md"));
  } catch {
    return {};
  }
  return Object.fromEntries(
    names.map((name) => [name.replace(/\.md$/, ""), readFileSync(path.join(folder, name), "utf8")]),
  );
}

// The questions of the waiting list, each as its file says it.
export function questionsOf(dir) {
  const folder = path.join(dir, "design/waiting");
  let names;
  try {
    names = readdirSync(folder).filter((name) => name.endsWith(".json"));
  } catch {
    return [];
  }
  return names.map((name) => JSON.parse(readFileSync(path.join(folder, name), "utf8")));
}
