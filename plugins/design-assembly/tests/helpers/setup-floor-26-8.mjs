// The floor the tests of plan item 26.8 set up, as repo-setup 0.10.4 lays it (no toast, its own
// button, its reference implementation, a screen that draws the library's table), and the calls
// they make on it: the setup, git, the gate. Every repository is a fixture in a temporary folder;
// the network is unreachable. Shared by the tests of the setup's faults and of their review.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { env, execPath } from "node:process";
import { fileURLToPath } from "node:url";

import { withoutBlock } from "../../templates/tools/design-assembly/theme.mjs";
import { KEPT_ROW, withoutLengths } from "../../scripts/lengths.mjs";
import { bornFloor, cleanupFoundation } from "./foundation-repo.mjs";
import { own } from "./guided-repo.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const PLUGIN = path.resolve(HERE, "../..");
export const ROOT = path.resolve(PLUGIN, "../..");
const SCRIPTS = path.join(PLUGIN, "scripts");
const NO_NETWORK = path.join(HERE, "no-network.mjs");
export const ON = "2026-12-04";
export const OWNER = "owner-verdicts-2026-12-04";
export const LATER_OWNER = "owner-verdicts-2026-12-05";
export const RULES = ".claude/rules/design-assembly.md";
export const DEFAULTS = "design/defaults.json";

const made = [];
export function cleanupSetupFloor() {
  made.forEach((dir) => rmSync(dir, { recursive: true, force: true }));
  made.length = 0;
  cleanupFoundation();
}
export const scratch = (name) => {
  const dir = mkdtempSync(path.join(tmpdir(), `design-setup-26-8-${name}-`));
  made.push(dir);
  return dir;
};
export const put = (dir, file, content) => {
  mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  writeFileSync(path.join(dir, file), content);
};
export const text = (dir, file) => readFileSync(path.join(dir, file), "utf8");
export const pretty = (data) => `${JSON.stringify(data, null, 2)}\n`;
export const fixture = (name) => readFileSync(path.join(HERE, "..", "fixtures", name), "utf8");

const gitConfig = () => {
  const file = path.join(scratch("git"), "config");
  writeFileSync(file, "[user]\n\tname = Test\n\temail = test@example.invalid\n");
  return file;
};
const gitEnv = { GIT_CONFIG_GLOBAL: gitConfig(), GIT_CONFIG_NOSYSTEM: "1" };
export const gitOf =
  (dir) =>
  (...args) =>
    spawnSync("git", ["-C", dir, ...args], { encoding: "utf8", env: { ...env, ...gitEnv } });

export function run(script, args, folder = SCRIPTS) {
  return spawnSync(execPath, ["--import", NO_NETWORK, path.join(folder, script), ...args], {
    encoding: "utf8",
    env: { ...env, ...gitEnv, DESIGN_ASSEMBLY_CORES: path.join(scratch("cores"), "cores.json") },
  });
}
// The repository's check the setup runs in git (spec 0030): one that passes and reads nothing of
// the network, never the fixture's own make check, whose parts install a browser.
const QUICK_CHECK = ["--check", "node -e 0"];
const withCheck = (args) => (args.includes("--check") ? args : [...args, ...QUICK_CHECK]);
export const init = (dir, args) =>
  run("init.mjs", ["--target", dir, "--on", ON, ...withCheck(args)]);
export const json = (ran) => {
  assert.notEqual(ran.status, 2, ran.stderr);
  return JSON.parse(ran.stdout);
};

// The floor's typeface, installed, so that the setup lays its foundation alone.
const GEIST = "@fontsource-variable/geist";
export function withFloorFont(dir) {
  const all = {
    tailwindcss: "4.1.0",
    "tw-animate-css": "1.3.0",
    shadcn: "3.0.0",
    [GEIST]: "5.2.8",
  };
  put(
    dir,
    "package-lock.json",
    pretty({
      name: "sample",
      lockfileVersion: 3,
      packages: {
        "": { name: "sample" },
        ...Object.fromEntries(
          Object.entries(all).map(([name, version]) => [`node_modules/${name}`, { version }]),
        ),
      },
    }),
  );
  for (const [name, version] of Object.entries(all)) {
    put(dir, `node_modules/${name}/package.json`, pretty({ name, version }));
  }
  put(
    dir,
    `node_modules/${GEIST}/index.css`,
    '@font-face {\n  font-family: "Geist Variable";\n  src: url(./files/geist-latin-wght-normal.woff2) format("woff2-variations");\n}\n',
  );
  put(dir, ".gitignore", "node_modules/\n");
  return dir;
}
export function setUpAlone(dir, args = []) {
  withFloorFont(dir);
  const ran = init(dir, ["--starter", ...args]);
  assert.notEqual(ran.status, 2, ran.stderr);
  return ran;
}
// A floor in git on main, its first commit made.
export function inGit(dir) {
  const git = gitOf(dir);
  withFloorFont(dir);
  for (const args of [
    ["init", "-b", "main"],
    ["add", "-A"],
    ["commit", "-m", "chore: the floor"],
  ]) {
    const done = git(...args);
    assert.equal(done.status, 0, done.stderr);
  }
  return git;
}
export const gate = (dir) =>
  spawnSync(execPath, [path.join(dir, "tools/design-assembly/check.mjs"), "--target", dir], {
    encoding: "utf8",
  });

// A screen of the floor that draws its list with the library's table, as the floor's sample does.
const TABLE_SCREEN = [
  'import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";',
  "",
  "export function Page() {",
  "  return (",
  "    <main>",
  "      <Table>",
  "        <TableHeader>",
  "          <TableRow>",
  "            <TableHead>Name</TableHead>",
  "          </TableRow>",
  "        </TableHeader>",
  "        <TableBody>",
  "          <TableRow>",
  "            <TableCell>One</TableCell>",
  "          </TableRow>",
  "        </TableBody>",
  "      </Table>",
  "    </main>",
  "  );",
  "}",
  "",
].join("\n");

// The packages the floor declares once it is installed, as repo-setup installs it: no toast.
const FLOOR_PACKAGE = JSON.stringify({
  dependencies: {
    "@base-ui/react": "^1.9.0",
    [GEIST]: "^5.3.0",
    "class-variance-authority": "^0.7.1",
    "lucide-react": "^1.87.0",
    react: "^19.3.1",
    "react-dom": "^19.3.1",
    "tw-animate-css": "^1.4.0",
  },
  devDependencies: {
    "@axe-core/playwright": "^4.14.1",
    "@playwright/test": "^1.65.2",
    shadcn: "^4.23.0",
    tailwindcss: "^4.3.5",
    vitest: "^5.1.2",
  },
});
// The floor as repo-setup 0.10.4 lays it: no toast, its own button, its reference implementation.
export const sampleFloor = (extra = {}) =>
  bornFloor({
    "package.json": FLOOR_PACKAGE,
    "src/components/ui/sonner.tsx": null,
    "src/components/ui/button.tsx": fixture("floor-button.tsx.txt"),
    "src/pages/List.tsx": TABLE_SCREEN,
    ...extra,
  });

// A floor whose stylesheet carries a brand colour of its own: the setup takes the adopt route.
export const brandedFloor = () =>
  sampleFloor({
    "src/index.css": withoutLengths(withoutBlock(own("src/index.css"))).replace(
      /(:root \{[^}]*?--primary: )[^;]+;/,
      "$1#0246ff;",
    ),
  });

// The stylesheet defines the focus ring's width, and the rules page names the tokens.
export function ringHeld(dir) {
  assert.match(text(dir, "src/index.css"), /--focus-ring-width:\s*3px;/);
  const rules = text(dir, RULES);
  assert.match(rules, /ring-\(length:--focus-ring-width\)/);
  assert.match(rules, /never `ring-\[3px\]`/);
  assert.match(rules, /h-\(--list-row\)/);
}

// The owner's defaults of 2026-12-04 are in design/, in the stylesheet and on the rules page.
export function defaultsHeld(dir) {
  const defaults = JSON.parse(text(dir, DEFAULTS)).defaults;
  const owners = defaults.filter((item) => item.source === OWNER);
  assert.deepEqual(
    owners.map((item) => item.id).filter((id) => id !== "list-row"),
    ["row-name-colour"],
  );
  // The row height is the owner's default, or, where a screen draws the library's table already,
  // the height its rows have (the machine's choice M8 of spec 0030).
  const row = defaults.find((item) => item.id === "list-row");
  assert.ok(row && [OWNER, KEPT_ROW].includes(row.source), JSON.stringify(row));
  // The owner's verdict of 2026-12-05 (item 26.8, the builder's contract): a list's search and its
  // filters clearly apart. It has no length of its own, so no token; the rules page says it.
  const later = defaults.filter((item) => item.source === LATER_OWNER);
  assert.deepEqual(
    later.map((item) => item.id),
    ["search-and-filters"],
  );
  const css = text(dir, "src/index.css");
  for (const item of defaults) {
    if (item.token !== undefined) {
      assert.ok(
        css.includes(`${item.token}:`),
        `${item.id}: ${item.token} is not in the stylesheet`,
      );
    }
    assert.ok(text(dir, RULES).includes(item.use), `${item.id}: the rules page does not name it`);
  }
}
