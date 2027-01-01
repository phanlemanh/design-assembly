// The template uses command (spec 0038, slice 1): for each template a page of a screen kind names,
// every place of the source that draws it, the screens that reach the place, the props it passes,
// and the props the places do not pass alike. The unit is the template: a file that draws it is a
// place whether or not the page of the kind lists the file. It only reads, and keeps no file. An
// acceptance kit calls it, so its answer is a seam of the contract with a pinned shape.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { withoutTextMarks } from "../templates/tools/design-assembly/jsx-text.mjs";
import {
  codeOf,
  compared,
  drawings,
  tagProps,
  TEMPLATE_USES_VERSION,
  usesCount,
} from "../templates/tools/design-assembly/template-uses.mjs";
import { ROOT } from "./helpers/guided-repo.mjs";
import {
  FILES,
  LIST_PAGE,
  ORDERS,
  ORDERS_BEFORE,
  ORDERS_NOW,
  TEMPLATE,
} from "./helpers/template-uses-repo.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PLUGIN = path.resolve(HERE, "..");
const TOOL = path.join(PLUGIN, "templates/tools/design-assembly/template-uses.mjs");
const PINNED = JSON.parse(readFileSync(path.join(HERE, "helpers/template-uses-v1.json"), "utf8"));

const ANSWER_KEYS = ["base", "changed", "not_found", "screens_known", "templates", "version"];
const TEMPLATE_KEYS = [
  "differs",
  "file",
  "kinds",
  "name",
  "new_single_use",
  "touched_by",
  "unread",
  "uses",
];
const USE_KEYS = ["file", "props", "render", "screens", "spread"];

const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

function folder(files) {
  const dir = mkdtempSync(path.join(tmpdir(), "design-assembly-template-uses-"));
  made.push(dir);
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    writeFileSync(path.join(dir, file), content);
  }
  return dir;
}
const uses = (dir, ...args) =>
  spawnSync(execPath, [TOOL, "--target", dir, ...args], { encoding: "utf8", maxBuffer: 1 << 28 });
function answer(dir, ...args) {
  const said = uses(dir, "--json", ...args);
  assert.equal(said.status, 0, said.stderr || said.stdout);
  return JSON.parse(said.stdout);
}
const git = (dir, ...args) =>
  spawnSync(
    "git",
    ["-C", dir, "-c", "user.name=test", "-c", "user.email=test@example.com", ...args],
    { encoding: "utf8" },
  );
const keysOf = (value) => Object.keys(value).sort();
const without = (files, ...names) =>
  Object.fromEntries(Object.entries(files).filter(([file]) => !names.includes(file)));
// Every file under a folder, with its text: to see that a run wrote nothing.
function snapshot(dir) {
  const found = {};
  const walk = (at) => {
    for (const entry of readdirSync(path.join(dir, at), { withFileTypes: true })) {
      const file = path.posix.join(at, entry.name);
      if (entry.isDirectory()) walk(file);
      else found[file] = readFileSync(path.join(dir, file), "utf8");
    }
  };
  walk("");
  return found;
}

test("the answer of version 1 is the pinned one: three places of one template, each with its screens and props", () => {
  const dir = folder(FILES);
  const result = answer(dir);
  assert.equal(TEMPLATE_USES_VERSION, 1);
  assert.deepEqual(result, PINNED);
  assert.deepEqual(keysOf(result), ANSWER_KEYS);
  const [table] = result.templates;
  assert.deepEqual(keysOf(table), TEMPLATE_KEYS);
  for (const use of table.uses) assert.deepEqual(keysOf(use), USE_KEYS);
  // The page of the kind lists two files; the third place is found all the same, through the file
  // that hands the template on and under the name it has there. The file of tests is no place.
  assert.deepEqual(
    table.uses.map((use) => use.file),
    ["src/lists/Customers.tsx", "src/lists/Orders.tsx", "src/lists/Returns.tsx"],
  );
  assert.deepEqual(
    table.uses.map((use) => use.screens),
    [["customers"], ["orders"], ["returns"]],
  );
  // A value written out is kept; a computed one is `given`; a spread object is said.
  const returns = table.uses[2];
  assert.deepEqual(returns.props.density, { value: "roomy" });
  assert.deepEqual(returns.props.title, { given: true });
  assert.equal(returns.spread, true);
  assert.deepEqual(table.uses[1].props.resizable, { value: true });
  // Passed at one place of three, and written with two values: both differ. What every place
  // computes cannot be compared, and is said apart.
  assert.deepEqual(table.differs, ["density", "resizable"]);
  assert.deepEqual(table.unread, ["rows", "title"]);
});

test("a change to the template's file, to a part of it or to one place answers with every place", () => {
  const dir = folder(FILES);
  for (const file of [TEMPLATE, "src/components/table-toolbar.tsx", ORDERS]) {
    const result = answer(dir, "--files", file);
    assert.deepEqual(result.changed, [file]);
    assert.equal(result.templates.length, 1, file);
    assert.deepEqual(result.templates[0].touched_by, [file]);
    assert.equal(result.templates[0].uses.length, 3, file);
    // No commit to compare with was named: what the branch added cannot be said.
    assert.equal(result.templates[0].new_single_use, null);
  }
  // Files repeated or split by commas, as the reach command takes them.
  const both = answer(dir, "--files", `${TEMPLATE},${ORDERS}`, "--files", "src/lib/money.ts");
  assert.deepEqual(both.templates[0].touched_by, [TEMPLATE, ORDERS]);
  // A file of no template touches none.
  assert.deepEqual(answer(dir, "--files", "src/lib/money.ts").templates, []);
});

test("it answers where the reach command says run everything", () => {
  // The stylesheet reaches every screen, so the reach command asks for the whole suite; the places
  // of the template the same branch touches are still listed one by one.
  const dir = folder({
    ...FILES,
    "src/index.css": ":root {}\n",
    "design/theme.json": JSON.stringify({ version: 1, stylesheet: "src/index.css", checks: {} }),
  });
  const reach = spawnSync(
    execPath,
    [
      path.join(PLUGIN, "templates/tools/design-assembly/affected.mjs"),
      "--target",
      dir,
      "--json",
      "--files",
      `src/index.css,${TEMPLATE}`,
    ],
    { encoding: "utf8" },
  );
  assert.equal(reach.status, 0, reach.stderr);
  assert.equal(JSON.parse(reach.stdout).all, true);
  const result = answer(dir, "--files", `src/index.css,${TEMPLATE}`);
  assert.equal(result.templates[0].uses.length, 3);
});

test("with a commit to compare with, it says the prop the branch added that one place passes", () => {
  const dir = folder({ ...FILES, [ORDERS]: ORDERS_BEFORE });
  assert.equal(git(dir, "init", "-q", "-b", "main").status, 0);
  git(dir, "add", "-A");
  assert.equal(git(dir, "commit", "-q", "-m", "before").status, 0);
  git(dir, "switch", "-q", "-c", "one-screen");
  writeFileSync(path.join(dir, ORDERS), ORDERS_NOW);
  const result = answer(dir, "--base", "main");
  assert.deepEqual(result.changed, [ORDERS]);
  const [table] = result.templates;
  assert.deepEqual(table.touched_by, [ORDERS]);
  // `density` differs too, but it was there before the branch: only `resizable` is new.
  assert.deepEqual(table.new_single_use, ["resizable"]);
  assert.match(
    uses(dir, "--base", "main").stdout,
    /added since \w+ and passed at one place: resizable$/m,
  );
  // A branch that changes nothing of a template answers with none.
  git(dir, "checkout", "-q", "--", ORDERS);
  assert.deepEqual(answer(dir, "--base", "main").templates, []);
  // A commit git does not know is a wrong call.
  const lost = uses(dir, "--base", "no-such-commit");
  assert.equal(lost.status, 2);
  assert.match(lost.stderr, /^design-assembly: /);
});

test("a repository with no ledger of screens, no page of a kind, or a template whose file is not found", () => {
  // No ledger of screens: the places are listed, and which screens reach them cannot be said.
  const blind = answer(folder(without(FILES, "design/screens.yaml")));
  assert.equal(blind.screens_known, false);
  assert.deepEqual(
    blind.templates[0].uses.map((use) => use.screens),
    [null, null, null],
  );
  // No page of a kind: nothing to answer, and no failure.
  const bare = answer(folder(without(FILES, LIST_PAGE)));
  assert.deepEqual(bare.templates, []);
  assert.deepEqual(bare.not_found, []);
  // A page names a template no file of the source declares: said by name, with no place.
  const lost = answer(
    folder({
      ...FILES,
      [LIST_PAGE]: FILES[LIST_PAGE].replaceAll("Table", "Lost").replace("table", "lost"),
    }),
  );
  assert.deepEqual(lost.not_found, ["Lost"]);
  assert.deepEqual(lost.templates[0].uses, []);
  assert.match(
    uses(folder({ ...FILES, [LIST_PAGE]: FILES[LIST_PAGE].replaceAll("Table", "Lost") })).stdout,
    /a page names a template whose file was not found: Lost/,
  );
  // A page that writes no import: the one file of the source that declares the name is the file.
  const unnamed = answer(
    folder({ ...FILES, [LIST_PAGE]: FILES[LIST_PAGE].replace(/^ {2}nhap: .*\n/m, "") }),
  );
  assert.equal(unnamed.templates[0].file, TEMPLATE);
  assert.equal(unnamed.templates[0].uses.length, 3);
});

test("two pages that name one template are one template, and two drawings in one file are two places", () => {
  const dir = folder({
    ...FILES,
    "design/patterns/board.md": FILES[LIST_PAGE].replace("nhom: list", "nhom: board"),
    "src/lists/Customers.tsx": [
      'import { Table } from "@/components/table";',
      "export function Customers({ rows, t }) {",
      "  return (",
      "    <>",
      '      <Table title={t("open")} rows={rows} density="compact" />',
      '      <Table title={t("closed")} rows={rows} />',
      "    </>",
      "  );",
      "}",
      "",
    ].join("\n"),
  });
  const result = answer(dir);
  assert.equal(result.templates.length, 1);
  assert.deepEqual(result.templates[0].kinds, ["board", "list"]);
  assert.deepEqual(
    result.templates[0].uses.map((use) => `${use.file}#${use.render}`),
    [
      "src/lists/Customers.tsx#1",
      "src/lists/Customers.tsx#2",
      "src/lists/Orders.tsx#1",
      "src/lists/Returns.tsx#1",
    ],
  );
  assert.match(uses(dir).stdout, /src\/lists\/Customers\.tsx \(drawing 2\); screens: customers;/);
});

test("the props of a tag: written out, computed, spread, and what is not a drawing", () => {
  assert.deepEqual(tagProps(" a b=\"x\" c={true} d={false} e={12} f={null} g={`plain`} h={'y'} "), {
    props: {
      a: { value: true },
      b: { value: "x" },
      c: { value: true },
      d: { value: false },
      e: { value: 12 },
      f: { value: null },
      g: { value: "plain" },
      h: { value: "y" },
    },
    spread: false,
  });
  // Anything computed is `given`: a name, a call, a template with a part, an arrow with a `>`.
  assert.deepEqual(
    tagProps(
      " a={x} b={f(1)} c={`n ${x}`} d={(v) => v > 1} e={{ k: 1 }} {...rest} key={id} ref={r} ",
    ),
    {
      props: {
        a: { given: true },
        b: { given: true },
        c: { given: true },
        d: { given: true },
        e: { given: true },
      },
      spread: true,
    },
  );
  // A comment in braces is nothing; the props of the library that draws are not the template's.
  assert.deepEqual(tagProps(" {/* note */} a ").props, { a: { value: true } });
  const code = [
    "const held = useRef<Table>(null);",
    "type T = Array<Table>;",
    "const a = <Table one />;",
    "const b = <Table<Row> two={2}>child</Table>;",
    "const c = <TableRow three />;",
    "const d = cond ? <Table four={(v) => v > 1} last /> : null;",
  ].join("\n");
  assert.deepEqual(
    drawings(code, "Table").map((item) => Object.keys(item.props)),
    [["one"], ["two"], ["four", "last"]],
  );
  assert.deepEqual(drawings("<UI.Table x />", "UI.Table").length, 1);
});

test("a value before a spread is not read, and a tag whose brackets never close says more may be passed", () => {
  assert.deepEqual(tagProps(' a="x" {...rest} b="y" '), {
    props: { a: { given: true }, b: { value: "y" } },
    spread: true,
  });
  assert.deepEqual(tagProps(' a="x" b={f( c="y"'), {
    props: { a: { given: true }, b: { given: true } },
    spread: true,
  });
});

test("the words of a screen are not code: a comment after them is still a comment", () => {
  const file = (body) =>
    `import { Table } from "./table";\nexport const A = () => (\n${body}\n);\n`;
  const drawn = (body) =>
    drawings(codeOf("A.tsx", file(body)), "Table").map((item) => Object.keys(item.props));
  assert.deepEqual(drawn("<div><p>Don't</p>{/* <Table old /> */}<Table now /><p>it's</p></div>"), [
    ["now"],
  ]);
  assert.deepEqual(drawn("<div>see http://a.test <Table now /></div>"), [["now"]]);
  // A note to the next person just before a tag is not what stands before it.
  assert.deepEqual(
    drawn("on ? null : (\n// the small picture\n<p>Don't {/* <Table old /> */}<Table now /></p>)"),
    [["now"]],
  );
  assert.deepEqual(drawn("<>{on && <p>Don't {n} <b>won't</b></p>}<Table a b='c' /></>"), [
    ["a", "b"],
  ]);
});

test("what only looks like a tag is left as it is written", () => {
  for (const text of [
    "const a = i < n && m > i ? 'x' : \"y\";",
    "const held = useRef<HTMLDivElement>(null); // don't",
    "const f = <T,>(x: T) => x['a'];",
    "const f = <T extends object>(x: T) => x['a'];",
    "type F = <T>(x: T, y: 'a' | 'b') => void;\nconst c = ['it'];",
    "const r = s.replace(/[<'\"]/g, '(').split('<b>');",
    "const t = `<b>${n < 2 ? 'one' : \"it's\"}</b>`;",
    "/* <b>don't</b> */ const q = '<b>';",
  ]) {
    assert.equal(withoutTextMarks(text), text);
  }
  // A file whose name says it holds no tags is not read for any.
  assert.equal(codeOf("a.ts", "const a = <b>'x'</b>;"), "const a = <b>'x'</b>;");
  // Each index stays where it was.
  assert.equal(
    withoutTextMarks("return <b a='c'>I'm (x) {f('y')}</b>;"),
    "return <b a='c'>I m  x  {f('y')}</b>;",
  );
});

test("what differs across places, and the count the audit prints", () => {
  const use = (props) => ({ props });
  const same = [use({ a: { value: 1 } }), use({ a: { value: 1 } })];
  assert.deepEqual(compared(same), { differs: [], unread: [] });
  // A value at one place and a computed one at another: they may be equal, and are not known to be.
  assert.deepEqual(compared([use({ a: { value: 1 } }), use({ a: { given: true } })]).differs, [
    "a",
  ]);
  assert.deepEqual(compared([use({ a: { given: true } }), use({})]).differs, ["a"]);
  assert.deepEqual(compared([use({ a: { given: true } }), use({ a: { given: true } })]), {
    differs: [],
    unread: ["a"],
  });
  // One place has nothing to differ from.
  assert.deepEqual(compared([use({ a: { value: 1 }, b: { given: true } })]), {
    differs: [],
    unread: ["b"],
  });
  assert.deepEqual(usesCount({ templates: PINNED.templates }), {
    templates: 1,
    places: 3,
    differing: 2,
  });
  assert.deepEqual(usesCount({ templates: [{ name: "Lost", uses: [] }] }), {
    templates: 0,
    places: 0,
    differing: 0,
  });
});

test("it only reads, a person reads one line per place, and a wrong call ends with 2", () => {
  const dir = folder(FILES);
  const before = snapshot(dir);
  const said = uses(dir);
  assert.equal(said.status, 0, said.stderr);
  assert.match(said.stdout, /^template uses: 1 template, 3 places$/m);
  assert.match(said.stdout, /^ {2}Table \(list\), src\/components\/table\.tsx: 3 places$/m);
  assert.match(
    said.stdout,
    /^ {4}src\/lists\/Orders\.tsx; screens: orders; passes: density="compact", resizable=true, rows, title$/m,
  );
  assert.match(said.stdout, /^ {4}not passed alike: density, resizable$/m);
  assert.match(said.stdout, /^ {4}computed at every place, not compared: rows, title$/m);
  answer(dir, "--files", TEMPLATE);
  assert.deepEqual(snapshot(dir), before);
  for (const [name, args] of [
    ["an unknown flag", ["--bogus"]],
    ["a flag with no value", ["--files"]],
    ["both ways to say what changed", ["--base", "main", "--files", TEMPLATE]],
  ]) {
    const wrong = uses(dir, ...args);
    assert.equal(wrong.status, 2, name);
    assert.match(wrong.stderr, /^design-assembly: /, name);
  }
  const nowhere = spawnSync(execPath, [TOOL, "--target", path.join(dir, "not-there")], {
    encoding: "utf8",
  });
  assert.equal(nowhere.status, 2);
  const help = uses(dir, "--help");
  assert.equal(help.status, 0);
  assert.match(help.stdout, /^Usage: template-uses\.mjs/);
});

test("on this repository the answer has the keys of the seam", () => {
  const result = answer(ROOT);
  assert.deepEqual(keysOf(result), ANSWER_KEYS);
  assert.equal(result.version, 1);
  for (const template of result.templates) {
    assert.deepEqual(keysOf(template), TEMPLATE_KEYS);
    for (const use of template.uses) assert.deepEqual(keysOf(use), USE_KEYS);
  }
});

test("the make step runs the command, and the contract and the reference page say what it prints", () => {
  const step = readFileSync(path.join(PLUGIN, "templates/mk/design-assembly.mk"), "utf8");
  assert.match(step, /^design-template-uses:.*##/m);
  assert.match(step, /node tools\/design-assembly\/template-uses\.mjs/);
  const contract = readFileSync(path.join(PLUGIN, "references/contract.md"), "utf8");
  assert.match(contract, /^### template-uses, version 1$/m);
  const page = readFileSync(path.join(PLUGIN, "references/checks.md"), "utf8");
  for (const text of [contract, page]) {
    for (const key of [...ANSWER_KEYS, ...TEMPLATE_KEYS, ...USE_KEYS]) {
      assert.match(text, new RegExp(`\`${key}\``), key);
    }
  }
});
