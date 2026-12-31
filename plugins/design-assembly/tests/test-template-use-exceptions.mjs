// An exception of a page of a kind of screen is the owner's word (spec 0038, slice 2, M7): a branch
// that lets a file out of a kind, or lets one place differ on a prop the template decides, is red
// at the wall until the waiting list holds the owner's kept answer to that very item, and so is one
// that goes around it: a prop the page held as `same` made each screen's own or dropped, what a page
// says of its template taken away, or a new prop opened for one place alone. The builder queues the
// question and goes on. The answer is held as every answer is: to a file of answers, and with the
// owner's keys to a signature.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { after, test } from "node:test";

import { readState, runChecks } from "../templates/tools/design-assembly/check.mjs";
import {
  exceptionsOf,
  factsFrom,
  TEMPLATE_USE_CHECK,
} from "../templates/tools/design-assembly/template-use.mjs";
import {
  hardToUndo,
  itemProblem,
  mustAsk,
  WAITING_FOLDER,
} from "../templates/tools/design-assembly/waiting.mjs";
import {
  answer,
  cleanup,
  commitAll,
  decide,
  git,
  json,
  keysOnMain,
  put,
  sample,
  SIGNS,
  THEME,
  THEME_FILE,
} from "./helpers/signed-repo.mjs";
import { ORDERS, place, TEMPLATE } from "./helpers/template-uses-repo.mjs";

after(cleanup);

const CUSTOMERS = "src/lists/Customers.tsx";
const RETURNS = "src/lists/Returns.tsx";
const LIST = "design/patterns/list.md";
const TABLE = [
  "type Props = { title: string; rows: unknown[]; resizable?: boolean; sortKey?: string };",
  "export function Table({ title, rows, resizable, sortKey }: Props) {",
  "  return <section data-key={sortKey}>{title}{rows.length}{resizable}</section>;",
  "}",
  "",
].join("\n");

// The page of the kind, with what it says of its template and the files it leaves out.
const page = ({ props = "", left = [] } = {}) =>
  [
    "---",
    "nhom: list",
    "doi_tuong: A screen that lists records.",
    "khuon:",
    "  ten: Table",
    '  nhap: "@/components/table"',
    `${props}nhan_dien: ["${ORDERS}", "${CUSTOMERS}"]`,
    "mau_dang_chay:",
    `  tep: ${ORDERS}`,
    "khe_bat_buoc: []",
    "cam_ngoai_khuon: []",
    ...(left.length === 0 ? ["ngoai_le: []"] : ["ngoai_le:", ...left.map((one) => `  - ${one}`)]),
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
const says = (same, content = "title, rows") =>
  `  props: { content: [${content}], same: [${same}] }\n`;
const letOff = (file, why = "printed on paper") =>
  `{ name: resizable, except: [{ file: ${file}, why: ${why} }] }`;

// ---- what a branch adds, from the pages alone -------------------------------------------------

const sources = (attributes = {}) => ({
  [TEMPLATE]: TABLE,
  [ORDERS]: place("Orders", attributes.orders),
  [CUSTOMERS]: place("Customers", attributes.customers),
  [RETURNS]: place("Returns", attributes.returns),
});
// What the wall asks of a branch that turns the page `before` into `now`: the items, and the words
// and notes beside them. `moved` maps a file of today to the file it was at the base.
function added(before, now, { places, table, moved = {}, ...change } = {}) {
  const code = { ...sources(places), ...(table ? { [TEMPLATE]: table } : {}) };
  const pages = now === null ? {} : { [LIST]: now };
  return exceptionsOf({
    before: before === null ? {} : { [LIST]: before },
    now: pages,
    renamed: [],
    templates: factsFrom({ pages, sources: code, aliases: [["@/", "src/"]] }).templates,
    there: (file) => file in code || Object.keys(moved).includes(file),
    was: (file) => (file in code || Object.values(moved).includes(file)) && !(file in moved),
    ...change,
  });
}
const items = (...args) => Object.keys(added(...args).asked);

test("each exception a branch adds is one item: a file that leaves the kind, a part of it, and a prop a place is let off", () => {
  const bare = page();
  const props = says("resizable");
  const told = page({ props });
  assert.deepEqual(items(bare, bare), []);
  assert.deepEqual(items(told, page({ props, left: [`{ tep: ${RETURNS}, ly_do: a report }`] })), [
    `kind:list/${RETURNS}`,
  ]);
  assert.deepEqual(
    items(
      told,
      page({
        props,
        left: [
          `{ tep: ${RETURNS}, khoi: [filter-bar, footer], ly_do: a report }`,
          `{ tep: ${ORDERS}, khoi: tabs, ly_do: one tab }`,
        ],
      }),
    ),
    [`kind:list/${RETURNS}#filter-bar`, `kind:list/${RETURNS}#footer`, `kind:list/${ORDERS}#tabs`],
  );
  const { asked } = added(told, page({ props: says(letOff(RETURNS)) }));
  assert.deepEqual(Object.keys(asked), [`kind:list/${RETURNS}#resizable`]);
  assert.match(asked[`kind:list/${RETURNS}#resizable`], /Table/);
  // A page that says for the first time what its template decides still asks for each place it lets
  // off, and a page that is new and says it asks for all it leaves out.
  assert.deepEqual(items(bare, page({ props: says(letOff(RETURNS)) })), [
    `kind:list/${RETURNS}#resizable`,
  ]);
  assert.deepEqual(items(null, page({ props, left: [`{ tep: ${RETURNS}, ly_do: a report }`] })), [
    `kind:list/${RETURNS}`,
  ]);
});

test("a file left out of a kind is asked only where its page says what the template decides", () => {
  const left = [
    `{ tep: ${RETURNS}, ly_do: a report }`,
    `{ tep: ${ORDERS}, khoi: tabs, ly_do: one }`,
  ];
  const both = [`kind:list/${RETURNS}`, `kind:list/${ORDERS}#tabs`];
  const props = says("resizable");
  // The page says nothing of its template, before or now, or is new and says nothing.
  assert.deepEqual(items(page(), page({ left })), []);
  assert.deepEqual(items(null, page({ left })), []);
  // It says it now, or said it until this branch.
  assert.deepEqual(items(page(), page({ props, left })), both);
  assert.deepEqual(items(page({ props }), page({ left })), [...both, "kind:list"]);
  // What it left out before it said anything is not asked once it does.
  assert.deepEqual(items(page({ left }), page({ props, left })), []);
});

test("an exception the base had is not asked again, nor one narrowed, nor one whose words change", () => {
  const props = says(letOff(RETURNS));
  assert.deepEqual(items(page({ props }), page({ props })), []);
  assert.deepEqual(
    items(page({ props }), page({ props: says(letOff(RETURNS, "printed, and mailed too")) })),
    [],
  );
  const held = says("resizable");
  const whole = page({ props: held, left: [`{ tep: ${RETURNS}, ly_do: a report }`] });
  const part = page({ props: held, left: [`{ tep: ${RETURNS}, khoi: footer, ly_do: a report }`] });
  assert.deepEqual(items(whole, part), []);
  // The other way it widens: the file kept one part apart, and now leaves the kind.
  assert.deepEqual(items(part, whole), [`kind:list/${RETURNS}`]);
  // Taking an exception away asks nothing.
  assert.deepEqual(items(page({ props }), page({ props: says("resizable") })), []);
  assert.deepEqual(items(whole, page({ props: held })), []);
});

test("an exception whose file was only moved is not asked again; a second one, another reason or a file still there is", () => {
  const OLD = "src/lists/OldReturns.tsx";
  const from = (why) => page({ props: says(letOff(OLD, why)) });
  const to = page({ props: says(letOff(RETURNS)) });
  const moved = { [RETURNS]: OLD };
  assert.deepEqual(items(from(), to, { moved }), []);
  assert.deepEqual(items(from("another reason"), to, { moved }), [
    `kind:list/${RETURNS}#resizable`,
  ]);
  // The old file is still there: the exception was copied, not moved.
  assert.deepEqual(items(from(), to, { moved, there: () => true }), [
    `kind:list/${RETURNS}#resizable`,
  ]);
  // The file was there before the branch: nothing moved to it.
  assert.deepEqual(items(from(), to, { moved, was: () => true }), [
    `kind:list/${RETURNS}#resizable`,
  ]);
  // One exception moved carries one: the second file is a new exception.
  const two = page({
    props: says(
      `{ name: resizable, except: [{ file: ${RETURNS}, why: printed on paper }, { file: ${ORDERS}, why: printed on paper }] }`,
    ),
  });
  assert.equal(items(from(), two, { moved: { [RETURNS]: OLD, [ORDERS]: OLD } }).length, 1);
  // The same for a file that left the kind.
  const left = (file) => page({ left: [`{ tep: ${file}, ly_do: a report }`] });
  assert.deepEqual(items(left(OLD), left(RETURNS), { moved }), []);
});

test("a prop the page held as the same cannot be let go without the owner: each screen's own, a value of each place's own, or dropped", () => {
  const held = page({ props: says("resizable") });
  const expected = ["kind:list#resizable"];
  assert.deepEqual(items(held, page({ props: says("", "title, rows, resizable") })), expected);
  assert.deepEqual(items(held, page({ props: says("{ name: resizable, value: own }") })), expected);
  assert.deepEqual(items(held, page({ props: says("sortKey") })), expected);
  // Tightening asks nothing: a value once each place's own held to one, a prop of a screen's own
  // held as the same, a prop added to the held ones.
  assert.deepEqual(items(page({ props: says("{ name: resizable, value: own }") }), held), []);
  assert.deepEqual(items(page({ props: says("", "title, rows, resizable") }), held), []);
  assert.deepEqual(items(held, page({ props: says("resizable, sortKey") })), []);
  // What a page says of its template taken away whole, or with the page, is one item.
  assert.deepEqual(items(held, page()), ["kind:list"]);
  assert.deepEqual(items(held, null), ["kind:list"]);
  // A page that said nothing asks nothing when it goes.
  assert.deepEqual(items(page(), null), []);
  // The template no longer takes the prop: there is nothing left to hold.
  const table = TABLE.replaceAll(/ ?resizable\??(?:: boolean;|,)/g, "").replace("{resizable}", "");
  assert.doesNotMatch(table, /resizable/);
  assert.deepEqual(items(held, page({ props: says("sortKey") }), { table }), []);
  // The page speaks for another template now: what it held of the old one is let go all the same.
  const other = page({ props: says("sortKey") }).replace("ten: Table", "ten: Grid");
  const { asked } = added(held, other, { table });
  assert.deepEqual(Object.keys(asked), expected);
  assert.match(asked[expected[0]], /at every place of Table, now named nowhere/);
});

test("a prop a branch newly puts in content on a page that said something is said, with the places that pass it", () => {
  const before = page({ props: says("resizable") });
  const opened = page({ props: says("resizable", "title, rows, sortKey") });
  const two = { places: { orders: 'sortKey="date"', customers: 'sortKey="name"' } };
  const { asked, opened: notes } = added(before, opened, two);
  assert.deepEqual(asked, {});
  assert.equal(notes.length, 1);
  assert.match(notes[0], /design\/patterns\/list\.md/);
  assert.match(notes[0], /sortKey .*2 of 3 places/);
  // The page said nothing before: this is where it starts to say.
  assert.deepEqual(added(page(), opened, two), { asked: {}, opened: [] });
  // The base had it in content already, or it is held as the same now.
  assert.deepEqual(added(opened, opened, two), { asked: {}, opened: [] });
  assert.deepEqual(added(before, page({ props: says("resizable, sortKey") }), two), {
    asked: {},
    opened: [],
  });
});

test("a new prop left to each screen and passed at one place of several is asked; at two, at none, or where the page starts to say it is not", () => {
  const before = page({ props: says("resizable") });
  const opened = page({ props: says("resizable", "title, rows, sortKey") });
  const one = { places: { orders: 'sortKey="date"' } };
  const { asked, opened: notes } = added(before, opened, one);
  assert.deepEqual(Object.keys(asked), ["kind:list#sortKey"]);
  assert.match(asked["kind:list#sortKey"], /at one place of 3 \(src\/lists\/Orders\.tsx\)/);
  // Asked, so not said beside it.
  assert.deepEqual(notes, []);
  // No place passes it yet: said.
  assert.deepEqual(items(before, opened), []);
  assert.match(added(before, opened).opened.join(), /0 of 3 places/);
  // The page said nothing before, or spoke for another template: here it says it the first time.
  assert.deepEqual(items(page(), opened, one), []);
  const other = before.replace("ten: Table", "ten: Grid").replace("same: [resizable]", "same: []");
  assert.deepEqual(items(other, opened, one), []);
  // The page has it already: the place that first passes it opens nothing.
  assert.deepEqual(items(opened, opened, one), []);
  // The same prop held at every place asks nothing of the owner: the check of places judges it.
  assert.deepEqual(items(before, page({ props: says("resizable, sortKey") }), one), []);
  // A template drawn at one place only has no other place to differ from.
  const alone = factsFrom({
    pages: { [LIST]: opened },
    sources: { [TEMPLATE]: TABLE, [ORDERS]: place("Orders", 'sortKey="date"') },
    aliases: [["@/", "src/"]],
  }).templates;
  assert.deepEqual(items(before, opened, { templates: alone }), []);
});

test("a page renamed on the branch is compared with its old self", () => {
  const before = page({ props: says(letOff(RETURNS)) });
  const at = (now) =>
    exceptionsOf({
      before: { [LIST]: before },
      now: { "design/patterns/orders.md": now },
      renamed: [{ from: "list", to: "orders" }],
      templates: {},
      there: () => true,
      was: () => true,
    });
  assert.deepEqual(at(before), { asked: {}, opened: [] });
  assert.deepEqual(Object.keys(at(page()).asked), ["kind:orders"]);
});

test("the item is one a question can name, on the closed list of what is asked first, and the builder goes on", () => {
  for (const item of [
    "kind:list",
    "kind:list#resizable",
    `kind:list/${RETURNS}`,
    `kind:list/${RETURNS}#filter-bar`,
    "kind:list/src/app/(shop)/[id]/page.tsx#aria-label",
  ]) {
    assert.equal(itemProblem(item), null, item);
    assert.equal(hardToUndo(item), true, item);
    assert.equal(mustAsk(item), false, item);
  }
  for (const item of ["kind:", "kind:/src/a.tsx", "kind:list#", "kind:list/", "kind:a list"]) {
    assert.match(itemProblem(item) ?? "", /does not name one kind/, item);
  }
});

// ---- on a branch, with the owner's answers -------------------------------------------------------

const FILES = {
  [THEME_FILE]: json({ checks: { ...THEME.checks, "ledger-shapes": [TEMPLATE_USE_CHECK] } }),
  [LIST]: page({ props: says("resizable") }),
  ...sources({ orders: "resizable", customers: "resizable", returns: "resizable" }),
};
const repository = (change = {}) => sample({ ...FILES, ...change });
const row = (dir, id) => runChecks(readState(dir)).find((item) => item.id === id);
const wall = (dir) => row(dir, "owner-calls").problem;
const ITEM = `kind:list/${RETURNS}#resizable`;
// The branch lets one list be: it no longer passes the prop, and the page says why.
function letOne(dir) {
  put(dir, RETURNS, place("Returns"));
  put(dir, LIST, page({ props: says(letOff(RETURNS)) }));
}
const ASK = (item, ...more) => [
  "--ask",
  "May the list of returns do without columns a person can drag?",
  "--item",
  item,
  "--recommend",
  "yes, it is printed",
  "--because",
  "the list is a page of paper",
  "--hard-to-undo",
  ...more,
];

test("an exception a branch adds is red until the owner keeps that very item, and the builder goes on meanwhile", () => {
  const dir = repository();
  assert.equal(wall(dir), null);
  letOne(dir);
  assert.equal(row(dir, "ledger-shapes").problem, null);
  const said = wall(dir);
  assert.match(said, /kind:list\/src\/lists\/Returns\.tsx#resizable/);
  assert.match(said, /the owner's call/);
  // What to run is said, whole.
  assert.match(
    said,
    new RegExp(`decide --ask --hard-to-undo --item '${ITEM.replace(".", "\\.")}'`),
  );
  // Asked: the question is filed, and the builder may go on.
  const asked = decide(dir, ASK(ITEM, "--json"));
  assert.ok(asked.status === 0 || asked.status === 1, asked.stderr);
  const { asked: filed } = JSON.parse(asked.stdout);
  assert.equal(filed.item, ITEM);
  assert.equal(filed.may_go_on, true);
  assert.match(wall(dir), new RegExp(`${filed.id} waits on the owner's answer`));
  // Kept through decide: green, with the file of answers it came through.
  const kept = answer(dir, [`${filed.id} giữ`]);
  assert.ok(kept.status === 0 || kept.status === 1, kept.stderr);
  assert.equal(wall(dir), null);
  assert.equal(row(dir, "ledger-shapes").problem, null);
  // On the main branch, once merged, nothing is asked of it again.
  commitAll(dir, "The returns list is printed");
  git(dir, "checkout", "--quiet", "main");
  git(dir, "merge", "--quiet", "work");
  git(dir, "checkout", "--quiet", "-b", "next");
  put(dir, ORDERS, `// Orders\n${place("Orders", "resizable")}`);
  assert.equal(wall(dir), null);
});

test("an answer refused, and an answer nobody gave, keep the wall shut", () => {
  const refused = repository();
  letOne(refused);
  assert.ok(decide(refused, ASK(ITEM, "--id", "returns")).status < 2);
  assert.ok(answer(refused, ["returns bác cuộn như các bảng khác"]).status < 2);
  assert.match(wall(refused), /the owner refused in returns/);
  // Written by hand into the question: it came through no answer.
  const forged = repository();
  letOne(forged);
  assert.ok(decide(forged, ASK(ITEM, "--id", "returns")).status < 2);
  const file = path.join(forged, WAITING_FOLDER, "returns.json");
  const question = JSON.parse(readFileSync(file, "utf8"));
  writeFileSync(file, json({ ...question, answer: "keep", by: "Owner", on: "2026-12-06" }));
  assert.match(wall(forged), /returns came through no answer of design\/answers\//);
});

test("with the owner's keys on the main branch, only a signed answer opens it", SIGNS, () => {
  const dir = repository();
  keysOnMain(dir);
  git(dir, "checkout", "--quiet", "-b", "printed");
  letOne(dir);
  assert.ok(decide(dir, ASK(ITEM, "--id", "returns")).status < 2);
  assert.ok(answer(dir, ["returns giữ"]).status < 2);
  assert.equal(wall(dir), null);
  // The same answer without its signature is no answer.
  rmSync(path.join(dir, "design/answers/2026-12-06-1.json.sig"));
  assert.match(wall(dir), /returns/);
});

test("a new prop one list alone passes is red until the owner keeps it, and the same prop at a second list is not", () => {
  const dir = repository();
  put(dir, ORDERS, place("Orders", 'resizable sortKey="date"'));
  put(dir, LIST, page({ props: says("resizable", "title, rows, sortKey") }));
  // The check of places has nothing against it: the prop is each screen's own.
  assert.equal(row(dir, "ledger-shapes").problem, null);
  assert.match(wall(dir), /kind:list#sortKey: .* at one place of 3 .* is the owner's call/);
  assert.ok(decide(dir, ASK("kind:list#sortKey", "--id", "sort")).status < 2);
  assert.match(wall(dir), /sort waits on the owner's answer/);
  assert.ok(answer(dir, ["sort giữ"]).status < 2);
  assert.equal(wall(dir), null);
});

test("a new prop two places pass is said and not asked", () => {
  const dir = repository();
  put(dir, ORDERS, place("Orders", 'resizable sortKey="date"'));
  put(dir, CUSTOMERS, place("Customers", 'resizable sortKey="name"'));
  put(dir, LIST, page({ props: says("resizable", "title, rows, sortKey") }));
  assert.equal(wall(dir), null);
  assert.match(row(dir, "owner-calls").notes.join("\n"), /sortKey .*2 of 3 places/);
});

test("a page renamed on a branch takes its exceptions with it, and one deleted with what it said is asked", () => {
  const dir = repository({
    [LIST]: page({ props: says(letOff(RETURNS)) }),
    [RETURNS]: place("Returns"),
  });
  const renamed = page({ props: says(letOff(RETURNS)) }).replace("nhom: list", "nhom: orders");
  rmSync(path.join(dir, LIST));
  put(dir, "design/patterns/orders.md", renamed);
  assert.equal(wall(dir), null);
  rmSync(path.join(dir, "design/patterns/orders.md"));
  assert.match(
    wall(dir),
    /kind:list: taking away what design\/patterns\/list\.md says Table decides/,
  );
});

test("where the repository meets the plugin nothing is asked, and an exception without the check of places is still held", () => {
  // No decision ledger on the main branch: the setup runs with the person who answers.
  const dir = repository();
  git(dir, "checkout", "--quiet", "main");
  rmSync(path.join(dir, "design/decisions.yaml"));
  commitAll(dir, "Before the plugin");
  git(dir, "checkout", "--quiet", "-b", "setup");
  put(dir, "design/decisions.yaml", "version: 1\ndecisions: []\n");
  letOne(dir);
  assert.equal(wall(dir), null);
  // A repository whose tool data has the wall and not the check of the places.
  const wallOnly = repository({ [THEME_FILE]: json(THEME) });
  letOne(wallOnly);
  assert.match(wall(wallOnly), /kind:list\/src\/lists\/Returns\.tsx#resizable/);
});

test("on a repository whose copy of the tool predates the item, decide writes nothing and names upgrade first", () => {
  const dir = repository();
  letOne(dir);
  mkdirSync(path.join(dir, "tools/design-assembly"), { recursive: true });
  put(dir, "tools/design-assembly/waiting.mjs", "export const iconSetItem = (id) => id;\n");
  const asked = decide(dir, ASK(ITEM, "--id", "returns"));
  assert.equal(asked.status, 2);
  assert.match(
    asked.stderr,
    /predates the item kind:<page>\/<file> of the waiting list, so its gate would read the question as broken: bring the tool up with upgrade first, then ask again\. Nothing was written/,
  );
});
