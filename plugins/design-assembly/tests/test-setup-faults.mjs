// The faults of the setup the 26.6 re-run showed (plan item 26.7): one need, one component after
// setup; the repository's own check green after setup; the library's settings in the setup's one
// commit; every owner question in the waiting queue; the colour roles answered on the sheet; the
// root of a workspace taken as a floor; the owner's words on how a record opens winning over the
// blueprint; and the owner's taste of 2026-12-04 in the plugin's defaults. Every repository is a
// fixture in a temporary folder; the network is unreachable.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { builtinModules } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { env, execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { TOASTLESS } from "../scripts/apply.mjs";
import { setupBlueprint } from "../scripts/setup-foundation.mjs";
import { existingRowHeight } from "../scripts/setup-lengths.mjs";
import { cellProblems } from "../templates/tools/design-assembly/columns.mjs";
import { channelsProblem } from "../templates/tools/design-assembly/patterns.mjs";
import { KINDS_FOR_TEST } from "../templates/tools/design-assembly/check.mjs";
import { withRecordLayout, RECORD_LINE } from "../templates/tools/design-assembly/patterns.mjs";
import { withoutBlock } from "../templates/tools/design-assembly/theme.mjs";
import { withoutLengths } from "../scripts/lengths.mjs";
import { bornFloor, cleanupFoundation, questionsOf } from "./helpers/foundation-repo.mjs";
import { own } from "./helpers/guided-repo.mjs";
import { beforeRoleCards } from "./helpers/role-cards-shift-0.124.0.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PLUGIN = path.resolve(HERE, "..");
const ROOT = path.resolve(PLUGIN, "../..");
const SCRIPTS = path.join(PLUGIN, "scripts");
const TOOLS = path.join(PLUGIN, "templates/tools/design-assembly");
const NO_NETWORK = path.join(HERE, "helpers/no-network.mjs");
const ON = "2026-12-04";

const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));
after(cleanupFoundation);
const scratch = (name) => {
  const dir = mkdtempSync(path.join(tmpdir(), `design-setup-faults-${name}-`));
  made.push(dir);
  return dir;
};
const put = (dir, file, content) => {
  mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  writeFileSync(path.join(dir, file), content);
};
const text = (dir, file) => readFileSync(path.join(dir, file), "utf8");
const pretty = (data) => `${JSON.stringify(data, null, 2)}\n`;

const gitConfig = () => {
  const file = path.join(scratch("git"), "config");
  writeFileSync(file, "[user]\n\tname = Test\n\temail = test@example.invalid\n");
  return file;
};
const gitEnv = { GIT_CONFIG_GLOBAL: gitConfig(), GIT_CONFIG_NOSYSTEM: "1" };

function run(script, args, folder = SCRIPTS) {
  return spawnSync(execPath, ["--import", NO_NETWORK, path.join(folder, script), ...args], {
    encoding: "utf8",
    env: { ...env, ...gitEnv, DESIGN_ASSEMBLY_CORES: path.join(scratch("cores"), "cores.json") },
  });
}
// The repository's check the setup runs in git (spec 0030): one that passes and reads nothing of
// the network, never the fixture's own make check, whose parts install a browser.
const QUICK_CHECK = ["--check", "node -e 0"];
const withCheck = (args) => (args.includes("--check") ? args : [...args, ...QUICK_CHECK]);
const init = (dir, args) => run("init.mjs", ["--target", dir, "--on", ON, ...withCheck(args)]);
const json = (ran) => {
  assert.notEqual(ran.status, 2, ran.stderr);
  return JSON.parse(ran.stdout);
};
const sheetOf = (dir) => json(run("decide.mjs", ["--target", dir, "--json"]));

// The floor's typeface, installed, so that the setup lays its foundation alone.
const GEIST = "@fontsource-variable/geist";
function withFloorFont(dir) {
  const installed = { tailwindcss: "4.1.0", "tw-animate-css": "1.3.0", shadcn: "3.0.0" };
  const all = { ...installed, [GEIST]: "5.2.8" };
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
  return dir;
}
// The setup with no one there: init --starter on the floor.
function setUpAlone(dir) {
  withFloorFont(dir);
  const ran = init(dir, ["--starter"]);
  assert.notEqual(ran.status, 2, ran.stderr);
  return ran;
}

// ---- 1. one need, one component ------------------------------------------------------------------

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

test("a floor whose screens draw the library's table keeps one table: the list page names it", () => {
  const dir = bornFloor({ "src/pages/List.tsx": TABLE_SCREEN });
  setUpAlone(dir);
  const page = text(dir, "design/patterns/list.md");
  assert.match(page, /^ {2}ten: Table$/m, page.split("---")[1]);
  assert.match(page, /^ {2}nhap: "@\/components\/ui\/table"$/m);
  assert.doesNotMatch(page, /^cam_ngoai_khuon: \[.*\bTable\b/m, "the page forbids the table");
  assert.doesNotMatch(page, /TypedTable/);
  assert.ok(
    !existsSync(path.join(dir, "src/components/ui/typed-table.tsx")),
    "a second table component was laid",
  );
  // What every list shares still comes: loading, trying again, filtering.
  assert.ok(existsSync(path.join(dir, "src/lib/list.ts")), "useList was not laid");
});

// ---- 2. the repository's own check stays green after setup ---------------------------------------

// The packages the floor declares once it is installed, as repo-setup installs it: no toast.
const FLOOR_DEPENDENCIES = {
  dependencies: {
    "@base-ui/react": "^1.9.0",
    [GEIST]: "^5.3.0",
    "class-variance-authority": "^0.7.1",
    cn: "^0.5.2",
    "lucide-react": "^1.87.0",
    react: "^19.3.1",
    "react-dom": "^19.3.1",
    "tw-animate-css": "^1.4.0",
  },
  devDependencies: {
    "@axe-core/playwright": "^4.14.1",
    "@playwright/test": "^1.65.2",
    "@testing-library/jest-dom": "^8.0.0",
    "@testing-library/react": "^16.3.3",
    prettier: "^3.10.2",
    shadcn: "^4.23.0",
    tailwindcss: "^4.3.5",
    vitest: "^5.1.2",
  },
};
const SOURCE_FILE = /\.(?:[cm]?[jt]sx?)$/;
const walk = (dir, folder) => {
  const full = path.join(dir, folder);
  if (!existsSync(full)) return [];
  return readdirSync(full, { withFileTypes: true }).flatMap((entry) => {
    const file = path.posix.join(folder, entry.name);
    if (entry.isDirectory()) return entry.name === "node_modules" ? [] : walk(dir, file);
    return SOURCE_FILE.test(entry.name) ? [file] : [];
  });
};
// The packages a text imports by name: scoped by its first two parts, else by its first.
const importedPackages = (source) =>
  [...source.matchAll(/(?:from|import)\s*\(?\s*["']([^"'./][^"']*)["']/g)]
    .map((found) => found[1])
    .filter((name) => !name.startsWith("@/") && !name.startsWith("node:"))
    .filter((name) => !builtinModules.includes(name))
    .map((name) =>
      name.startsWith("@") ? name.split("/").slice(0, 2).join("/") : name.split("/")[0],
    );

test("setup writes no file that imports a package the repository does not have", () => {
  const dir = bornFloor({
    "package.json": JSON.stringify(FLOOR_DEPENDENCIES),
    "src/components/ui/sonner.tsx": null,
  });
  const before = new Set([...walk(dir, "src"), ...walk(dir, "tests")]);
  setUpAlone(dir);
  const declared = new Set(
    Object.keys({ ...FLOOR_DEPENDENCIES.dependencies, ...FLOOR_DEPENDENCIES.devDependencies }),
  );
  const floorOwn = new Set([...before].flatMap((file) => importedPackages(text(dir, file))));
  const written = [...walk(dir, "src"), ...walk(dir, "tests")].filter((file) => !before.has(file));
  assert.ok(written.length > 0, "the setup wrote no code");
  const strangers = written.flatMap((file) =>
    importedPackages(text(dir, file))
      .filter((name) => !declared.has(name) && !floorOwn.has(name))
      .map((name) => `${file} imports ${name}`),
  );
  assert.deepEqual(strangers, []);
  // The frame is still laid: it draws no toaster where there is no toast.
  const frame = text(dir, "src/components/app-frame.tsx");
  assert.doesNotMatch(frame, /Toaster|notify/);
});

// The repository's own formatter, when it is installed next to this plugin.
const PRETTIER = path.join(ROOT, "node_modules/.bin/prettier");

test(
  "the code the setup lays is laid out as the floor's formatter leaves it",
  { skip: !existsSync(PRETTIER) && "the formatter is not installed here" },
  () => {
    const dir = scratch("format");
    put(dir, ".prettierrc.json", own(".prettierrc.json"));
    const owned = path.join(PLUGIN, "templates/owned");
    const files = readdirSync(owned)
      .filter((name) => /\.(?:tsx?|css)\.template$/.test(name))
      .map((name) => {
        const file = name.replace(/\.template$/, "");
        put(dir, file, readFileSync(path.join(owned, name), "utf8"));
        return path.join(dir, file);
      });
    const checked = spawnSync(PRETTIER, ["--check", ...files], { encoding: "utf8", cwd: dir });
    assert.equal(checked.status, 0, checked.stdout + checked.stderr);
  },
);

// ---- 3. the library's settings go in the setup's one commit -------------------------------------

test("init --finish commits the library's settings the setup changed", () => {
  const dir = bornFloor({ "components.json": own("components.json") });
  const git = (...args) =>
    spawnSync("git", ["-C", dir, ...args], { encoding: "utf8", env: { ...env, ...gitEnv } });
  for (const args of [
    ["init", "-b", "main"],
    ["add", "-A"],
    ["commit", "-m", "chore: the floor"],
  ]) {
    const done = git(...args);
    assert.equal(done.status, 0, done.stderr);
  }
  setUpAlone(dir);
  // The session declares a registry of blocks in the library's settings during the setup.
  const settings = JSON.parse(text(dir, "components.json"));
  put(
    dir,
    "components.json",
    pretty({ ...settings, registries: { "@reui": "https://reui.io/r/{name}.json" } }),
  );
  const finished = init(dir, ["--finish"]);
  assert.notEqual(finished.status, 2, finished.stderr);
  const committed = git("show", "--name-only", "--format=", "HEAD").stdout;
  assert.match(committed, /^components\.json$/m, committed);
  assert.doesNotMatch(git("status", "--porcelain").stdout, /components\.json/);
});

// ---- 4. every owner question goes to the waiting queue ------------------------------------------

test("a choice the setup made alone is declared on the setup's list, not as a screen's", () => {
  const dir = bornFloor();
  setUpAlone(dir);
  const choice = {
    kind: "setup",
    what: "two words of the book kept: «lấy từ» and «mở ô»",
    where: "design/book-words.json:3",
    basis: "the upgrade to 0.122.0 reads them; the book had no word for either",
    change: "edit design/book-words.json",
  };
  const ran = run("decide.mjs", [
    "--target",
    dir,
    "--chosen",
    "--screen",
    "setup",
    "--choice",
    JSON.stringify(choice),
    "--on",
    ON,
  ]);
  assert.notEqual(ran.status, 2, ran.stderr);
  const lines = questionsOf(dir)
    .filter((row) => row.item === "chosen:setup")
    .flatMap((row) => row.choices);
  assert.ok(
    lines.some((line) => line.where === choice.where && line.change === choice.change),
    JSON.stringify(lines),
  );
});

test("the setup's words send every owner question to the waiting queue, never into a document", () => {
  for (const skill of ["init", "upgrade"]) {
    const words = readFileSync(path.join(PLUGIN, "skills", skill, "SKILL.md"), "utf8");
    assert.match(words, /decide\.mjs[^`\n]*--chosen --screen setup/, `${skill}: no way to declare`);
    assert.match(words, /decide\.mjs[^`\n]*--ask/, `${skill}: no way to ask`);
    assert.match(
      words,
      /never\s+(?:in|into)\s+a\s+spec,\s+a\s+document,\s+a\s+wiki\s+page\s+or\s+a\s+commit\s+message/i,
      `${skill}: questions may still go into a document`,
    );
  }
});

// ---- 5. the colour roles are answered on the sheet, in words -------------------------------------

test("the colour roles wait on the one sheet, and an answer in words is recorded there", () => {
  const dir = bornFloor();
  setUpAlone(dir);
  const sheet = sheetOf(dir);
  const roles = (part) => sheet[part].filter((item) => item.id.startsWith("color-roles-"));
  assert.deepEqual(
    roles("elsewhere").map((item) => `${item.id}: ${item.answer_with}`),
    [],
    "a colour role is answered with another command",
  );
  const asked = roles("questions").map((item) => item.id);
  assert.ok(asked.includes("color-roles-chart"), JSON.stringify(asked));
  const answers = path.join(scratch("answers"), "answers.txt");
  writeFileSync(answers, "color-roles-chart giữ\n");
  const ran = run("decide.mjs", [
    "--target",
    dir,
    "--answers",
    answers,
    "--by",
    "Owner Name",
    "--on",
    ON,
  ]);
  assert.notEqual(ran.status, 2, ran.stderr);
  const blueprint = JSON.parse(text(dir, "design/blueprint.json"));
  assert.deepEqual(blueprint.layers.foundations.roles["color-roles-chart"], {
    source: "floor",
    by: "Owner Name",
    on: ON,
  });
  const theme = JSON.parse(text(dir, "design/theme.json"));
  assert.equal(
    theme.inputs.colorRoles?.["color-roles-chart"],
    "floor",
    "the guide did not apply it",
  );
  assert.ok(!sheetOf(dir).questions.some((item) => item.id === "color-roles-chart"));
});

// ---- 6. the root of a workspace is a floor -------------------------------------------------------

const workspaceRoot = () => {
  const dir = scratch("workspace");
  const files = {
    "package.json": pretty({ name: "suite", private: true, workspaces: ["apps/*", "packages/*"] }),
    "apps/app/package.json": pretty({ name: "app", private: true }),
    "apps/app/components.json": pretty({
      tailwind: { css: "../../packages/ui/src/styles/globals.css" },
      aliases: { components: "@/components", ui: "@suite/ui/components" },
    }),
    "apps/app/src/routes/index.tsx": "export function Home() {\n  return <main />;\n}\n",
    "packages/ui/package.json": pretty({ name: "@suite/ui", private: true }),
    "packages/ui/components.json": pretty({
      tailwind: { css: "src/styles/globals.css" },
      aliases: { components: "@/components", ui: "@/components/ui" },
    }),
    "packages/ui/src/styles/globals.css": withoutLengths(withoutBlock(own("src/index.css"))),
    "packages/ui/src/components/ui/button.tsx": own("src/components/ui/button.tsx"),
  };
  for (const [file, content] of Object.entries(files)) put(dir, file, content);
  return dir;
};

test("init takes the root of a workspace whose library keeps the stylesheet as a floor", () => {
  const dir = workspaceRoot();
  const result = json(init(dir, ["--dry-run", "--json"]));
  assert.notEqual(result.route.name, "nothing", result.route.why);
  assert.doesNotMatch(result.route.why, /src\/index\.css is missing/);
});

// ---- 7. the owner's words on how a record opens win over the blueprint ---------------------------

const PANEL = "src/components/record-panel.tsx";
const panelText = (layout) =>
  withRecordLayout(
    readFileSync(path.join(PLUGIN, "templates/owned/record-panel.tsx.template"), "utf8"),
    layout,
  );
const blueprintSaying = (layout) =>
  JSON.stringify({
    layers: {
      patterns: { status: "decided", source: "proposed", choice: { record_panel: layout } },
    },
  });
const viewRow = (surface) => ({ entity: "*", task: "view", surface, mode: "read" });

test("the gate fails where the blueprint opens a record otherwise than the structure ledger says", () => {
  const check = { kind: "record-layout", file: PANEL, blueprint: "design/blueprint.json" };
  const state = (surface, layout) => ({
    files: { [PANEL]: panelText(layout), "design/blueprint.json": blueprintSaying(layout) },
    structure: { file: "design/structure.yaml", faults: [], rows: [viewRow(surface)] },
  });
  const kind = KINDS_FOR_TEST["record-layout"];
  assert.equal(kind.run(state("dialog", "over"), check), null);
  const problem = kind.run(state("dialog", "beside"), check);
  assert.ok(problem, "the conflict is not caught");
  assert.match(problem, /design\/structure\.yaml/);
});

test("the owner's words for viewing a record write the blueprint and the record panel", () => {
  const dir = scratch("structure");
  put(dir, "design/blueprint.json", pretty(JSON.parse(blueprintSaying("beside"))));
  put(dir, PANEL, panelText("beside"));
  put(
    dir,
    "design/theme.json",
    pretty({
      checks: {
        "record-layout": [
          { kind: "record-layout", file: PANEL, blueprint: "design/blueprint.json" },
        ],
      },
    }),
  );
  const ran = run(
    "structure-record.mjs",
    [
      "--target",
      dir,
      "--entity",
      "*",
      "--task",
      "view",
      "--surface",
      "dialog",
      "--mode",
      "read",
      "--said",
      "mở bản ghi trong hộp thoại",
      "--on",
      ON,
    ],
    TOOLS,
  );
  assert.equal(ran.status, 0, ran.stderr);
  const blueprint = JSON.parse(text(dir, "design/blueprint.json"));
  assert.equal(blueprint.layers.patterns.choice.record_panel, "over");
  assert.equal(RECORD_LINE.exec(text(dir, PANEL))?.[1], "over");
});

test("the setup's blueprint opens a record as the structure ledger already says", () => {
  const dir = bornFloor({
    "design/structure.yaml": [
      "version: 2",
      "rows:",
      '  - entity: "*"',
      "    task: view",
      "    surface: dialog",
      "    mode: read",
      '    decided: "«mở bản ghi trong hộp thoại», 2026-12-04"',
      "",
    ].join("\n"),
  });
  const { blueprint } = setupBlueprint(dir, { on: ON });
  assert.equal(blueprint.layers.patterns.choice.record_panel, "over");
});

// ---- 8. the owner's taste of 2026-12-04 ----------------------------------------------------------

test("a dense row of the typed table is as tall as a clear row, as the owner chose", () => {
  const source = readFileSync(
    path.join(PLUGIN, "templates/owned/typed-table.tsx.template"),
    "utf8",
  );
  const dense = /dense:\s*"h-(\d+)\b/.exec(source)?.[1];
  assert.ok(dense, "the dense row says no height");
  assert.ok(Number(dense) * 4 >= 44, `a dense row is ${Number(dense) * 4}px tall`);
});

test("the rules page says a record's name in its row reads in the neutral foreground", () => {
  const dir = bornFloor();
  setUpAlone(dir);
  const rules = text(dir, ".claude/rules/design-assembly.md");
  assert.match(
    rules,
    /name in its row[^\n]*text-foreground/,
    "the name may still take the brand colour",
  );
});

test("the owner's words of 2026-12-04 are kept where the plugin keeps its standard", () => {
  const standard = JSON.parse(
    readFileSync(path.join(PLUGIN, "references/standard-decisions.json"), "utf8"),
  );
  const [id, words] =
    Object.entries(standard.sources).find(
      ([, source]) => typeof source === "string" && source.includes("2026-12-04"),
    ) ?? [];
  assert.ok(id, "no source holds the owner's words of 2026-12-04");
  assert.match(words, /trung tính/);
  assert.match(words, /chiều cao từng hàng/);
  const cites = (decision) =>
    standard.decisions.find((row) => row.id === decision)?.sources.includes(id);
  assert.ok(cites("table-density"), "table-density does not cite the owner's words");
  assert.ok(cites("record-panel"), "record-panel does not cite the owner's words");
});

// ---- the independent review of item 26.7 ---------------------------------------------------------

test("review: the recordings' allowance splits a next line only where its count and names are the cards'", () => {
  const cards = [
    "  1. source-color: Which source color?",
    "     answer with: /design-assembly:decide",
    "  2. color-roles-chart: Which chart colours?",
    "     answer with: /design-assembly:decide",
  ];
  const said = (line) => [...cards, line].join("\n");
  const split = beforeRoleCards(
    said(
      "next: /design-assembly:decide, 2 answers wait on the owner (source-color, color-roles-chart)",
    ),
    "guided",
  );
  assert.match(
    split,
    /^next: \/design-assembly:decide, 1 answer waits on the owner \(source-color\)\nthen: \/design-assembly:new, 1 answer waits on the owner \(color-roles-chart\)$/m,
  );
  // A line that counts or names other than the cards is left as printed, so a recording sees it.
  for (const line of [
    "next: /design-assembly:decide, 3 answers wait on the owner (source-color, color-roles-chart)",
    "next: /design-assembly:decide, 2 answers wait on the owner (source-color, Q9)",
  ]) {
    assert.ok(beforeRoleCards(said(line), "guided").endsWith(`\n${line}`), line);
  }
});

// A screen of the floor whose name, in the first cell of each row, opens the record as a link does.
const LINKED_TABLE_SCREEN = TABLE_SCREEN.replace(
  "<TableCell>One</TableCell>",
  '<TableCell>\n              <Button variant="link">One</Button>\n            </TableCell>',
);

test("review: on a floor with a Table screen the row height its table has reaches the library's table", () => {
  const dir = bornFloor({ "src/pages/List.tsx": TABLE_SCREEN });
  // The screen draws the library's table already: its rows keep the height they have (the
  // machine's choice M8 of spec 0030), declared on the setup's list.
  const kept = existingRowHeight(dir);
  assert.ok(kept, "the screen draws the library's table");
  setUpAlone(dir);
  const blueprint = JSON.parse(text(dir, "design/blueprint.json"));
  assert.equal(blueprint.layers.foundations.choice.list_row, kept);
  const css = text(dir, "src/index.css");
  // The height is a token of the plugin's lengths, which the library's rows take (decision 0176).
  assert.ok(css.includes(`--list-row: ${kept};`), kept);
  assert.match(
    css,
    /\[data-slot="table-body"\] \[data-slot="table-row"\] \{\n\s+height: var\(--list-row\);/,
    "the stylesheet gives the library's rows no height",
  );
  // The block is the guide's, and the gate reads it again from the blueprint.
  const gate = spawnSync(
    execPath,
    [path.join(dir, "tools/design-assembly/check.mjs"), "--target", dir],
    { encoding: "utf8" },
  );
  assert.doesNotMatch(gate.stdout + gate.stderr, /generated block|blueprint\.json decides/);
  // The page every builder reads says it too, with the name's colour.
  const page = text(dir, "design/patterns/list.md");
  assert.match(page, /44px/);
  assert.match(page, /text-foreground/);
});

test("review: a fresh floor with no Table screen still gets the typed table, and the default row height", () => {
  const dir = bornFloor();
  setUpAlone(dir);
  const page = text(dir, "design/patterns/list.md");
  assert.match(page, /^ {2}ten: TypedTable$/m);
  assert.match(page, /^cam_ngoai_khuon: \[.*\bTable\b/m);
  assert.ok(existsSync(path.join(dir, "src/components/ui/typed-table.tsx")));
  const blueprint = JSON.parse(text(dir, "design/blueprint.json"));
  assert.equal(blueprint.layers.foundations.choice.list_row, undefined);
  // The owner's default height stands in the plugin's lengths all the same (decision 0176).
  assert.match(text(dir, "src/index.css"), /--list-row: 2\.75rem;/);
});

test("review: the gate holds the name of a row in the neutral colour, on any table", () => {
  const skip = ["src/components/ui/"];
  const at = (source) => ({ "src/pages/List.tsx": source });
  assert.match(cellProblems(at(LINKED_TABLE_SCREEN), "name", skip) ?? "", /List\.tsx/);
  const primary = TABLE_SCREEN.replace(
    "<TableCell>One</TableCell>",
    '<TableCell>\n              <button className="text-primary">One</button>\n            </TableCell>',
  );
  assert.ok(cellProblems(at(primary), "name", skip), "a brand-coloured name passes");
  const typed = [
    "<TypedRow>",
    '  <TypedCell field="Item.name">',
    '    <Button variant="link" className="-ml-2">{item.name}</Button>',
    "  </TypedCell>",
    "</TypedRow>",
  ].join("\n");
  assert.ok(cellProblems(at(typed), "name", skip), "a linked name of the typed table passes");
  // The neutral name passes, a link made neutral passes, and a later cell's link is not the name.
  const neutral = LINKED_TABLE_SCREEN.replace(
    'variant="link"',
    'variant="link" className="text-foreground"',
  );
  assert.equal(cellProblems(at(neutral), "name", skip), null);
  assert.equal(cellProblems(at(TABLE_SCREEN), "name", skip), null);
  const later = TABLE_SCREEN.replace(
    "<TableCell>One</TableCell>",
    '<TableCell>One</TableCell>\n            <TableCell>\n              <Button variant="link">Open</Button>\n            </TableCell>',
  );
  assert.equal(cellProblems(at(later), "name", skip), null);
  // The setup lays the check where the record panel is held.
  const dir = bornFloor({ "src/pages/List.tsx": TABLE_SCREEN });
  setUpAlone(dir);
  const checks = JSON.parse(text(dir, "design/theme.json")).checks["record-panel"] ?? [];
  assert.ok(
    checks.some((check) => check.kind === "cells" && check.rule === "name"),
    JSON.stringify(checks),
  );
});

test("review: the owner's words for viewing a record make the blueprint's answer the owner's", () => {
  const dir = scratch("structure-source");
  put(
    dir,
    "design/blueprint.json",
    pretty({
      layers: {
        patterns: {
          status: "decided",
          source: "proposed",
          choice: { record_panel: "beside" },
          why: "Chosen by the machine at setup from the plugin's recommendation; nobody reviewed it.",
        },
      },
    }),
  );
  const ran = run(
    "structure-record.mjs",
    [
      "--target",
      dir,
      "--entity",
      "*",
      "--task",
      "view",
      "--surface",
      "dialog",
      "--mode",
      "read",
      "--said",
      "mở bản ghi trong hộp thoại",
      "--on",
      ON,
    ],
    TOOLS,
  );
  assert.equal(ran.status, 0, ran.stderr);
  const patterns = JSON.parse(text(dir, "design/blueprint.json")).layers.patterns;
  assert.equal(patterns.source, "user");
  assert.doesNotMatch(patterns.why, /nobody reviewed it/);
  assert.match(patterns.why, /mở bản ghi trong hộp thoại/);
  assert.match(patterns.why, new RegExp(ON));
});

test("review: the toastless frame is laid from the templates or not at all", () => {
  const owned = (name) => readFileSync(path.join(PLUGIN, "templates/owned", name), "utf8");
  for (const name of ["app-frame.tsx.template", "app-frame.test.tsx.template"]) {
    const laid = TOASTLESS[name](owned(name));
    assert.doesNotMatch(laid, /notify|Toaster|sonner/, name);
    // A template that no longer holds a text the cut names fails loudly, never silently.
    assert.throws(() => TOASTLESS[name]("// another frame\n"), /toast/);
  }
  const dir = bornFloor({
    "package.json": JSON.stringify(FLOOR_DEPENDENCIES),
    "src/components/ui/sonner.tsx": null,
  });
  setUpAlone(dir);
  const frameTests = walk(dir, "tests").filter((file) => /frame\.test\.tsx$/.test(file));
  assert.ok(frameTests.length > 0, "no test of the frame was laid");
  for (const file of frameTests) assert.doesNotMatch(text(dir, file), /notify/, file);
});

test("review: a screen that tells a result through a toaster nobody mounted turns the gate red", () => {
  // The toast package added after a toastless setup: the module is there, the frame draws none.
  const files = {
    "src/lib/notify.ts":
      'import { toast } from "sonner";\nexport const notifyDone = (m: string) => toast(m);\n',
    "src/pages/List.tsx":
      'import { notifyDone } from "@/lib/notify";\nexport const Save = () => <button onClick={() => notifyDone("Saved")} />;\n',
    "src/components/app-frame.tsx": "export function AppFrame() {\n  return <main />;\n}\n",
  };
  assert.match(channelsProblem(files, ["src/components/ui/"]) ?? "", /toaster is drawn nowhere/);
  const limits = JSON.parse(readFileSync(path.join(PLUGIN, "references/limits.json"), "utf8"));
  const row = limits.limits.find((item) => item.id === "frame-toastless-stays-toastless");
  assert.equal(row?.status, "closed", "the limit still says no check holds it");
});
