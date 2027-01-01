// The check `template-use` (spec 0038, slice 2, M4 and M5): a page of a kind of screen may say what
// its template decides, in `khuon.props`: the props every place passes alike (`same`), and the ones
// each screen fills (`content`). On such a page the gate is red, naming the place and the prop, where
// a `same` prop is passed at one place and not at another, or written with two values, and where a
// place passes a prop the page puts in neither group. What cannot be read is said, and is never
// counted as checked. A page that declares nothing is read as before, so an upgrade turns nothing red.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { env, execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { KINDS_FOR_TEST, readState, runChecks } from "../templates/tools/design-assembly/check.mjs";
import { shapeProblems } from "../templates/tools/design-assembly/contract.mjs";
import { readKinds } from "../templates/tools/design-assembly/screens.mjs";
import {
  factsFrom,
  TEMPLATE_USE_CHECK,
  templateUseDone,
  templateUseNotes,
  templateUseProblem,
} from "../templates/tools/design-assembly/template-use.mjs";
import { kitFile } from "./helpers/kit.mjs";
import {
  drawn,
  FILES,
  LIST_PAGE,
  listPage,
  ORDERS,
  place,
  TEMPLATE,
} from "./helpers/template-uses-repo.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const TOOL = path.resolve(HERE, "../templates/tools/design-assembly");
const CUSTOMERS = "src/lists/Customers.tsx";
const RETURNS = "src/lists/Returns.tsx";

// What a page says its template decides, as the lines under `khuon`.
const says = ({ content = "title, rows", same = "resizable, density" } = {}) =>
  `  props:\n    content: [${content}]\n    same: [${same}]\n`;
const factsOf = (files) =>
  factsFrom({
    pages: Object.fromEntries(
      Object.entries(files).filter(([file]) => file.startsWith("design/patterns/")),
    ),
    sources: Object.fromEntries(Object.entries(files).filter(([file]) => /\.[jt]sx?$/.test(file))),
    aliases: [["@/", "src/"]],
  });
const facts = (change) => factsOf(drawn({ block: says(), ...change }));
const problem = (change) => templateUseProblem(facts(change));

const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));
const THEME = `${JSON.stringify({ version: 1, checks: { "ledger-shapes": [TEMPLATE_USE_CHECK] } })}\n`;
const LEDGER = [
  "version: 1",
  "decisions:",
  "  - id: ledger-shapes",
  "    layer: governance",
  "    kind: closed",
  "    source: the contract",
  "",
].join("\n");
function folder(files) {
  const dir = mkdtempSync(path.join(tmpdir(), "design-assembly-template-use-"));
  made.push(dir);
  const all = { "design/theme.json": THEME, "design/decisions.yaml": LEDGER, ...files };
  for (const [file, content] of Object.entries(all)) {
    mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    writeFileSync(path.join(dir, file), content);
  }
  return dir;
}
const onDisk = (dir) => runChecks(readState(dir)).find((row) => row.id === "ledger-shapes");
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

test("a prop the template decides, passed at two places of three, is red and names the third", () => {
  const said = problem({ orders: "resizable", customers: "resizable" });
  assert.match(said, /design\/patterns\/list\.md/);
  assert.match(said, /Table/);
  assert.match(said, /resizable/);
  assert.match(said, /src\/lists\/Returns\.tsx/);
  assert.doesNotMatch(said, /Orders|Customers/);
  // The other way round: one place passes it and the others do not. The one that does is named.
  const alone = problem({ orders: "resizable" });
  assert.match(
    alone,
    /resizable is passed at src\/lists\/Orders\.tsx and not at the other 2 places/,
  );
  // Whatever its value, an expression too: passed or not passed can be read.
  assert.match(
    problem({ orders: "resizable={wide}", customers: "resizable={wide}" }),
    /resizable .*src\/lists\/Returns\.tsx/,
  );
});

test("the same everywhere is green: passed alike at every place, or passed at none", () => {
  const alike = { orders: "resizable", customers: "resizable", returns: "resizable={true}" };
  assert.equal(problem(alike), null);
  assert.deepEqual(templateUseNotes(facts(alike)), []);
  assert.equal(problem({}), null);
  // What each screen fills differs freely.
  assert.equal(
    problem({ block: says({ content: "title, rows, footer" }), orders: 'footer="a"' }),
    null,
  );
});

test("two values written out are red, each with the places that write it", () => {
  const said = problem({
    orders: 'density="compact"',
    customers: 'density="compact"',
    returns: 'density={"roomy"}',
  });
  assert.match(said, /density/);
  assert.match(said, /"roomy" at src\/lists\/Returns\.tsx/);
  assert.match(said, /"compact" at src\/lists\/Customers\.tsx, src\/lists\/Orders\.tsx/);
  // The way out is named: one value everywhere, or a value that is each place's own by nature.
  assert.match(said, /one value everywhere, or value: own/);
});

test("a prop every place passes with a value of its own is held by being passed, not by its value", () => {
  const block = says({ same: "density, { name: resizable, value: own }" });
  const own = { orders: 'resizable="orders"', customers: 'resizable="customers"' };
  const whole = { block, ...own, returns: 'resizable="returns"' };
  assert.equal(problem(whole), null);
  assert.deepEqual(templateUseNotes(facts(whole)), []);
  // One place without it is red and named, in the words of any prop of `same`.
  assert.match(
    problem({ block, ...own }),
    /resizable is passed at 2 of 3 places and not at src\/lists\/Returns\.tsx/,
  );
  assert.match(
    problem({ block, orders: 'resizable="orders"' }),
    /resizable is passed at src\/lists\/Orders\.tsx and not at the other 2 places/,
  );
  // Passed nowhere is alike too.
  assert.equal(problem({ block }), null);
  // A computed value is a value: nothing of it is compared, so nothing of it is unread.
  const computed = { block, ...own, returns: "resizable={key}" };
  assert.equal(problem(computed), null);
  assert.deepEqual(templateUseNotes(facts(computed)), []);
  // A place that spreads an object and does not name the prop may pass it unseen.
  const spread = { block, ...own, returns: 'density="compact" {...rest}' };
  assert.doesNotMatch(problem(spread) ?? "", /resizable/);
  assert.match(
    templateUseNotes(facts({ ...spread, returns: "{...rest}" }))[0],
    /cannot be read: density, resizable at src\/lists\/Returns\.tsx/,
  );
  // The values of the other props of `same` are still compared.
  assert.match(
    problem({
      ...whole,
      orders: `${own.orders} density="a"`,
      customers: `${own.customers} density="b"`,
    }),
    /density is written/,
  );
});

test("a place may be let off a prop whose value is each place's own", () => {
  const block = [
    "  props:",
    "    content: [title, rows]",
    "    same:",
    "      - density",
    "      - name: resizable",
    "        value: own",
    "        except:",
    `          - file: ${RETURNS}`,
    "            why: the returns list is printed",
    "",
  ].join("\n");
  const own = { block, orders: 'resizable="orders"', customers: 'resizable="customers"' };
  assert.equal(problem(own), null);
  assert.deepEqual(templateUseNotes(facts(own)), []);
  // Once it passes the prop too, whatever its value, nothing needs the exception any more.
  assert.match(
    templateUseNotes(facts({ ...own, returns: 'resizable="returns"' }))[0],
    /no longer differs: resizable at src\/lists\/Returns\.tsx/,
  );
});

test("a value that is computed cannot be read: said, not red, and not counted as checked", () => {
  const change = {
    orders: "density={size}",
    customers: 'density="compact"',
    returns: 'density="compact"',
  };
  assert.equal(problem(change), null);
  const notes = templateUseNotes(facts(change));
  assert.equal(notes.length, 1);
  assert.match(notes[0], /Table/);
  assert.match(notes[0], /cannot be read: density at src\/lists\/Orders\.tsx/);
  // Two values written out stay red beside a computed one.
  assert.match(problem({ ...change, returns: 'density="roomy"' }), /"roomy"/);
  // A place that spreads an object may pass the prop unseen: it is not called missing.
  const spread = { orders: "resizable", customers: "resizable", returns: "{...rest}" };
  assert.equal(problem(spread), null);
  assert.match(
    templateUseNotes(facts(spread))[0],
    /cannot be read: resizable, density at src\/lists\/Returns\.tsx/,
  );
});

test("a quote, a bracket or a slash in the words of a screen hides no prop written after it", () => {
  for (const words of ["Don't", '5" wide', "one) two", "see http://a.test", "a `tick"]) {
    const title = `title={<b>${words}</b>}`;
    const alike = {
      orders: `${title} density="compact"`,
      customers: 'density="compact"',
      returns: 'density="compact"',
    };
    assert.equal(problem(alike), null, words);
    assert.match(templateUseDone(facts(alike)).join("\n"), /2 of 2 under same read alike/, words);
    // A place that does differ behind the same words is red.
    assert.match(
      problem({ ...alike, orders: `${title} density="roomy"` }) ?? "",
      /density is written .*"roomy" at src\/lists\/Orders\.tsx/,
      words,
    );
  }
});

test("a value written before an object that is spread may be replaced by it: it is not read", () => {
  const behind = {
    orders: 'density="compact" {...rest}',
    customers: 'density="compact"',
    returns: 'density="compact"',
  };
  assert.equal(problem(behind), null);
  assert.match(
    templateUseNotes(facts(behind))[0] ?? "",
    /cannot be read: resizable, density at src\/lists\/Orders\.tsx/,
  );
  assert.match(templateUseDone(facts(behind)).join("\n"), /0 of 2 under same read alike/);
  // Written after the object, the value stands whatever the object holds.
  const ahead = { ...behind, orders: '{...rest} density="compact"' };
  assert.match(templateUseNotes(facts(ahead))[0], /cannot be read: resizable at /);
  assert.match(
    problem({ ...ahead, orders: '{...rest} density="roomy"' }) ?? "",
    /"roomy" at src\/lists\/Orders\.tsx/,
  );
});

test("a prop the page puts in neither group is red on a page that declares its props", () => {
  const said = problem({ orders: 'tone="calm"' });
  assert.match(said, /tone/);
  assert.match(said, /src\/lists\/Orders\.tsx/);
  assert.match(said, /neither/);
  assert.match(said, /content/);
  assert.match(said, /same/);
  // The same place on a page that declares nothing: nothing is red and nothing is said.
  const silent = factsOf(drawn({ block: "", orders: 'tone="calm" resizable' }));
  assert.equal(templateUseProblem(silent), null);
  assert.deepEqual(templateUseNotes(silent), []);
  assert.deepEqual(templateUseDone(silent), []);
});

test("a file that draws the template twice is two places, and the drawing is named", () => {
  const twice = [
    'import { Table } from "@/components/table";',
    "export const Orders = ({ rows }) => (",
    "  <>",
    '    <Table title="open" rows={rows} resizable />',
    '    <Table title="closed" rows={rows} />',
    "  </>",
    ");",
    "",
  ].join("\n");
  const said = problem({ customers: "resizable", returns: "resizable", [ORDERS]: twice });
  assert.match(said, /resizable .*src\/lists\/Orders\.tsx \(drawing 2\)/);
});

test("a place the page lets differ is left out of that prop only", () => {
  const block = [
    "  props:",
    "    content: [title, rows]",
    "    same:",
    "      - density",
    "      - name: resizable",
    "        except:",
    `          - file: ${RETURNS}`,
    "            why: the returns list is printed",
    "",
  ].join("\n");
  const let1 = { block, orders: "resizable", customers: "resizable" };
  assert.equal(problem(let1), null);
  assert.deepEqual(templateUseNotes(facts(let1)), []);
  // The other places are still held to each other, and the place itself to every other prop.
  assert.match(
    problem({ block, orders: "resizable" }),
    /resizable is passed at src\/lists\/Orders\.tsx and not at src\/lists\/Customers\.tsx/,
  );
  assert.match(
    problem({ ...let1, returns: 'density="roomy"' }),
    /density is passed at src\/lists\/Returns\.tsx/,
  );
  // An exception nothing needs any more is said, so it does not wait open for the next change.
  const stale = { block, orders: "resizable", customers: "resizable", returns: "resizable" };
  assert.equal(problem(stale), null);
  assert.match(
    templateUseNotes(facts(stale))[0],
    /no longer differs?: resizable at src\/lists\/Returns\.tsx/,
  );
  // In the one-line style the page may be written in.
  const flow = `  props: { content: [title, rows], same: [density, { name: resizable, except: [{ file: ${RETURNS}, why: "printed, on paper" }] }] }\n`;
  assert.equal(problem({ block: flow, orders: "resizable", customers: "resizable" }), null);
});

test("a declaration that is not whole is red, and says what is wrong with it", () => {
  const same = (text) => `  props:\n    content: [title, rows]\n    same:\n${text}`;
  const cases = {
    "a name twice in a group": [says({ same: "density, density" }), /density .*twice/],
    "a name in both groups": [says({ content: "title, rows, density" }), /density .*both/],
    "no name at all": ["  props:\n    content: []\n", /names none/],
    "a list in place of the two groups": ["  props: [density]\n", /names none/],
    "an exception with no reason": [
      same(`      - name: density\n        except:\n          - file: ${ORDERS}\n`),
      /src\/lists\/Orders\.tsx .*density.*without a reason/,
    ],
    "an exception with no file": [
      same("      - name: density\n        except:\n          - why: printed\n"),
      /exception of density .*no file/,
    ],
    "an exception for a file that is not there": [
      same(
        "      - name: density\n        except:\n          - file: src/lists/Gone.tsx\n            why: printed\n",
      ),
      /src\/lists\/Gone\.tsx .*no place/,
    ],
    "an exception for a file that does not draw the template": [
      same(
        "      - name: density\n        except:\n          - file: src/lib/money.ts\n            why: printed\n",
      ),
      /src\/lib\/money\.ts .*no place/,
    ],
    "a word under value that is not own": [
      says({ same: "resizable, { name: density, value: any }" }),
      /density .*value: any.*own/,
    ],
    "a value left empty": [same("      - name: density\n        value:\n"), /density .*value.*own/],
    "a file let off twice": [
      same(
        `      - name: density\n        except:\n          - { file: ${ORDERS}, why: a }\n          - { file: ${ORDERS}, why: b }\n`,
      ),
      /src\/lists\/Orders\.tsx .*twice/,
    ],
    "a name the template does not take": [
      says({ same: "resizable, density, stripes" }),
      /Table takes no stripes/,
    ],
  };
  for (const [name, [block, said]] of Object.entries(cases)) {
    assert.match(problem({ block }) ?? "", said, name);
  }
});

test("whether the template takes a name is said only where its file can tell", () => {
  const block = says({ same: "resizable, density, stripes" });
  // The type of the props is made elsewhere: the name may be there, so nothing is red.
  const elsewhere = [
    'import type { TableProps } from "./table-props";',
    "export function Table({ title, rows, resizable, density, ...rest }: TableProps) {",
    "  return <section {...rest}>{title}{rows.length}{resizable}{density}</section>;",
    "}",
    "",
  ].join("\n");
  const read = facts({ block, [TEMPLATE]: elsewhere });
  assert.equal(templateUseProblem(read), null);
  assert.match(templateUseNotes(read)[0], /cannot tell whether .*stripes/);
  // A type made of another one, in the same file: the other may hold the name.
  const joined = elsewhere.replace(
    /^import.*\n/,
    'type TableProps = ComponentProps<"section"> & { title: string };\n',
  );
  assert.equal(templateUseProblem(facts({ block, [TEMPLATE]: joined })), null);
  // JavaScript that takes its props apart and keeps no rest: every name it takes is written there.
  const plain = elsewhere
    .replace(/^import.*\n/, "")
    .replace(", ...rest }: TableProps", " }")
    .replace(" {...rest}", "");
  assert.match(
    templateUseProblem(facts({ block, [TEMPLATE]: plain })) ?? "",
    /Table takes no stripes/,
  );
});

test("one template has one declaration, and a page that declares needs a template that is found", () => {
  const board = listPage(says()).replace("nhom: list", "nhom: board");
  const two = problem({ "design/patterns/board.md": board });
  assert.match(two, /design\/patterns\/board\.md/);
  assert.match(two, /design\/patterns\/list\.md/);
  assert.match(two, /Table/);
  // A second page that names the template and declares nothing is fine: one page speaks for it.
  const quiet = listPage("").replace("nhom: list", "nhom: board");
  assert.equal(problem({ "design/patterns/board.md": quiet }), null);
  // A template no file of the source declares: what the page says is held by nothing.
  const lost = problem({
    [LIST_PAGE]: listPage(says()).replace("ten: Table", "ten: Lost").replace("table", "lost"),
  });
  assert.match(lost, /Lost/);
  assert.match(lost, /no file/);
  const unnamed = problem({ [LIST_PAGE]: listPage(says()).replace(/^ {2}ten: .*\n/m, "") });
  assert.match(unnamed, /names no template/);
});

test("many faults are said three at a time, with the command that lists every place", () => {
  const said = problem({ orders: 'a="1" b="1" c="1" d="1"' });
  assert.match(said, /and 1 more/);
  assert.match(said, /template-uses\.mjs/);
});

test("the gate says how much is held at every place and how much is left to each screen", () => {
  const [line, ...more] = templateUseDone(facts({ orders: "density={size}" }));
  assert.deepEqual(more, []);
  assert.match(line, /^design\/patterns\/list\.md, Table, 3 places: /);
  // One of the two is not read at every place, and is not counted as held.
  assert.match(line, /1 of 2 under same read alike at every place held to it/);
  assert.match(line, /2 under content left to each screen/);
  assert.match(templateUseDone(facts({}))[0], /2 of 2 under same/);
});

test("the gate runs the check on a repository: red once the page declares, silent before", () => {
  const files = drawn({ block: "", orders: "resizable", customers: "resizable" });
  const silent = onDisk(folder(files));
  assert.equal(silent.problem, null);
  assert.equal(silent.seenFailing, true);
  assert.deepEqual(silent.notes, []);
  assert.deepEqual(silent.done, []);
  const dir = folder({ ...files, [LIST_PAGE]: listPage(says()) });
  const before = snapshot(dir);
  const red = onDisk(dir);
  assert.match(red.problem, /resizable .*src\/lists\/Returns\.tsx/);
  writeFileSync(path.join(dir, RETURNS), place("Returns", "resizable"));
  const green = onDisk(dir);
  assert.equal(green.problem, null);
  assert.equal(green.held, true);
  assert.equal(green.done.length, 1);
  // The check only reads.
  writeFileSync(path.join(dir, RETURNS), files[RETURNS]);
  assert.deepEqual(snapshot(dir), before);
});

test("the check can fail wherever it is laid: with no page of a kind, and with none that declares", () => {
  const kind = KINDS_FOR_TEST[TEMPLATE_USE_CHECK.kind];
  for (const [name, files] of Object.entries({
    "no page of a kind": { "src/app.tsx": "export const App = () => null;\n" },
    "a page that declares nothing": FILES,
    "a page that declares": drawn({ block: says() }),
  })) {
    const state = readState(folder(files));
    assert.equal(kind.run(state, TEMPLATE_USE_CHECK), null, name);
    assert.match(
      kind.run(kind.change(state, TEMPLATE_USE_CHECK), TEMPLATE_USE_CHECK) ?? "",
      /design\/patterns\/changed-copy\.md/,
      name,
    );
  }
});

test("the check starts no program and reaches for nothing outside", () => {
  const log = path.join(folder({}), "network.log");
  const dir = folder(drawn({ block: says(), orders: "resizable" }));
  const code = [
    `const { readState, runChecks } = await import(${JSON.stringify(path.join(TOOL, "check.mjs"))});`,
    `const row = runChecks(readState(${JSON.stringify(dir)})).find((item) => item.id === "ledger-shapes");`,
    "process.stdout.write(String(row.problem));",
  ].join("\n");
  const ran = spawnSync(
    execPath,
    ["--import", path.join(HERE, "helpers/no-network.mjs"), "--input-type=module", "-e", code],
    { encoding: "utf8", env: { ...env, DESIGN_ASSEMBLY_NETWORK_LOG: log } },
  );
  assert.equal(ran.status, 0, ran.stderr);
  assert.match(ran.stdout, /resizable/);
  assert.throws(() => readFileSync(log, "utf8"), /ENOENT/);
  assert.doesNotMatch(
    readFileSync(path.join(TOOL, "template-use.mjs"), "utf8"),
    /node:child_process|node:https?|\bfetch\(|writeFile/,
  );
});

// A page with every key the kit asks for, so that what the kit says of it is about `props` alone.
const whole = (block) =>
  [
    "---",
    "nhom: list",
    "doi_tuong: A screen that lists records.",
    "khuon:",
    "  ten: Table",
    '  nhap: "@/components/table"',
    `${block}nhan_dien: ["${ORDERS}", "${CUSTOMERS}"]`,
    "mau_dang_chay:",
    `  tep: ${ORDERS}`,
    "khe_bat_buoc: []",
    "cam_ngoai_khuon: []",
    "ngoai_le: []",
    "nhan_viec: Find one order",
    "---",
    "",
    "## Dùng khi",
    "",
    "A list.",
    "",
    "## Không dùng",
    "",
    "A board.",
    "",
  ].join("\n");
const NESTED = [
  "  props:",
  "    content: [title, rows]",
  "    same:",
  "      - density",
  "      - name: resizable",
  "        except:",
  `          - file: ${RETURNS}`,
  '            why: "printed: on paper"',
  "",
].join("\n");

test("the page keeps its shape: the contract takes the two groups, and no other key beside them", () => {
  assert.deepEqual(shapeProblems("screen-kinds", whole(""), LIST_PAGE), []);
  assert.deepEqual(shapeProblems("screen-kinds", whole(NESTED), LIST_PAGE), []);
  assert.deepEqual(shapeProblems("screen-kinds", whole(says()), LIST_PAGE), []);
  assert.match(
    shapeProblems("screen-kinds", whole("  props: [density]\n"), LIST_PAGE).join("; "),
    /khuon\.props is array, the contract says object/,
  );
  assert.match(
    shapeProblems("screen-kinds", whole("  props:\n    sames: [density]\n"), LIST_PAGE).join("; "),
    /khuon\.props\.sames/,
  );
  const own = (word) => whole(says({ same: `density, { name: resizable, value: ${word} }` }));
  assert.deepEqual(shapeProblems("screen-kinds", own("own"), LIST_PAGE), []);
  assert.match(
    shapeProblems("screen-kinds", own("any"), LIST_PAGE).join("; "),
    /khuon\.props\.same\[1\]\.value is "any", not one of own/,
  );
  const [kind] = readKinds({ [LIST_PAGE]: whole(NESTED) });
  assert.deepEqual(kind.props, {
    content: ["title", "rows"],
    same: [
      { name: "density", value: null, except: [] },
      { name: "resizable", value: null, except: [{ file: RETURNS, why: "printed: on paper" }] },
    ],
  });
  assert.equal(readKinds({ [LIST_PAGE]: own("own") })[0].props.same[1].value, "own");
  assert.equal(readKinds({ [LIST_PAGE]: whole("") })[0].props, null);
});

// A checkout of the kit, when one is named; elsewhere the test is skipped and says why.
const KIT = kitFile(
  env.DESIGN_ASSEMBLY_KIT && path.resolve(HERE, "../../..", env.DESIGN_ASSEMBLY_KIT),
  "scripts/ban-do-khuon.cjs",
);
test(
  "the acceptance kit reads a page that declares its props as it reads one that does not",
  { skip: !KIT && "set DESIGN_ASSEMBLY_KIT to a checkout of the acceptance kit" },
  () => {
    const read = (text) => {
      const code = `const { docBanDo } = require(${JSON.stringify(KIT)}); process.stdout.write(JSON.stringify(docBanDo(${JSON.stringify(text)}, ${JSON.stringify(LIST_PAGE)})));`;
      const ran = spawnSync(execPath, ["-e", code], { encoding: "utf8" });
      assert.equal(ran.status, 0, ran.stderr);
      return JSON.parse(ran.stdout);
    };
    const plain = read(whole(""));
    assert.equal(plain.nhom.nhom, "list");
    assert.deepEqual(plain.sai, []);
    const own = says({ same: "density, { name: resizable, value: own }" });
    for (const block of [NESTED, says(), own, "  props: { content: [title], same: [density] }\n"]) {
      assert.deepEqual(read(whole(block)), plain);
    }
    // A page whose own faults it reads is still read with them, whatever the page says of its props.
    const faulty = (block) => whole(block).replace("nhom: list\n", "");
    assert.notDeepEqual(read(faulty("")).sai, []);
    assert.deepEqual(read(faulty(NESTED)), read(faulty("")));
  },
);
