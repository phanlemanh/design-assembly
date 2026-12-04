// The two commands of the structure ledger a delivery loop calls at its gate (spec 0021, criteria 7
// to 9): structure-facts reads, for each entity and task the work touches, the decided row or a
// question ready for the gate's card; structure-record writes the owner's answer as one row, so the
// question is not asked twice. Both are held to the seam the contract writes down, the read one by
// a pinned answer: changing the shape turns this test red. Adopt lays the gate's row where the
// repository has screens.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { env, execPath } from "node:process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { patternsPlan } from "../scripts/apply.mjs";
import { readStructure } from "../templates/tools/design-assembly/screen-ledger.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const TOOLS = path.join(HERE, "../templates/tools/design-assembly");
const FACTS = path.join(TOOLS, "structure-facts.mjs");
const RECORD = path.join(TOOLS, "structure-record.mjs");
const FIXED_DAY = path.join(HERE, "helpers/fixed-day.mjs");
const PINNED = path.join(HERE, "helpers/structure-facts-v2.json");
const DAY = "2026-11-30";
const DAY_BEFORE = "2026-11-29";

const SCREENS = `version: 1
screens:
  - id: inventory
    route: /inventory
    title: null
    family: null
    status: built
    entry: viewListings
    actions:
      - createListing
      - publishListing
      - addPhoto
  - id: owners
    route: /owners
    title: null
    family: null
    status: built
    entry: viewOwners
    actions:
      - createOwner
`;

const action = (name, entity, kind) =>
  `  - name: ${name}\n    entity: ${entity}\n    kind: ${kind}\n    roles:\n      - agent\n`;
const ACTIONS = `actions:\n${[
  action("viewListings", "Listing", "query"),
  action("createListing", "Listing", "create"),
  action("publishListing", "Listing", "command"),
  action("removeListing", "Listing", "delete"),
  action("addPhoto", "Photo", "create"),
  action("viewOwners", "Owner", "query"),
  action("createOwner", "Owner", "create"),
].join("")}`;

// Removing a listing is never done; a photo lives by its listing.
const ENTITIES = {
  "ontology/entities/Listing.yaml":
    "name: Listing\nlifecycle:\n  delete:\n    never: kept for the record\n",
  "ontology/entities/Photo.yaml": "name: Photo\nlifecycle:\n  via: Listing\n",
  "ontology/entities/Owner.yaml": "name: Owner\n",
};

const STRUCTURE = `version: 1
rows:
  - entity: Listing
    task: view
    surface: page
    mode: read
    screen: inventory
    decided: "«a page of its own», 2026-11-29"
  - entity: Owner
    task: create
    surface: panel
    mode: draft
    screen: owners
`;

function repo(files) {
  const root = mkdtempSync(path.join(tmpdir(), "structure-facts-"));
  for (const [file, text] of Object.entries(files)) {
    if (text === undefined) continue;
    mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    writeFileSync(path.join(root, file), text);
  }
  return root;
}

const sample = (extra = {}) =>
  repo({
    "design/screens.yaml": SCREENS,
    "ontology/actions.yaml": ACTIONS,
    "design/patterns/record-panel.md": "# Record panel\n",
    "design/structure.yaml": STRUCTURE,
    ...ENTITIES,
    ...extra,
  });

const run = (tool, root, args) =>
  spawnSync(execPath, ["--import", FIXED_DAY, tool, "--target", root, ...args], {
    encoding: "utf8",
    env: { ...env, DESIGN_ASSEMBLY_TEST_DAY: DAY },
  });
const facts = (root, args = []) => {
  const result = run(FACTS, root, ["--json", ...args]);
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
};
const pair = (answer, entity, task) =>
  answer.pairs.find((item) => item.entity === entity && item.task === task);

test("structure-facts --json gives the shape the seam pins, the same answer as the fixture", () => {
  const answer = facts(sample());
  assert.deepEqual(answer, JSON.parse(readFileSync(PINNED, "utf8")));
});

test("a pair not yet decided carries a question for the gate's card and candidates, and ends with 0", () => {
  const answer = facts(sample());
  const create = pair(answer, "Listing", "create");
  assert.equal(create.status, "undecided");
  assert.equal(create.row, null);
  assert.match(create.question, /Listing × create/);
  assert.match(create.question, /page, panel, dialog, inline, steps or in-parent/);
  assert.deepEqual(create.candidates.patterns, ["record-panel"]);
  assert.deepEqual(create.candidates.surfaces, [
    { surface: "panel", mode: "draft", used_by: ["Owner"] },
  ]);
  // Never done: no pair. Lives by its listing: the question says in-parent.
  assert.equal(pair(answer, "Listing", "remove"), undefined);
  assert.match(pair(answer, "Photo", "create").question, /in-parent/);
  const decided = pair(answer, "Listing", "view");
  assert.equal(decided.status, "decided");
  assert.equal(decided.question, null);
  assert.equal(decided.row.decided, "«a page of its own», 2026-11-29");
});

test("the work is named by screen, entity or action; names it does not know are listed, still 0", () => {
  const root = sample();
  const byScreen = facts(root, ["--screens", "owners"]);
  assert.deepEqual(
    byScreen.pairs.map((item) => `${item.entity}:${item.task}`),
    ["Owner:view", "Owner:create"],
  );
  const byEntity = facts(root, ["--entities", "Photo"]);
  assert.deepEqual(
    byEntity.pairs.map((item) => item.task),
    ["create"],
  );
  const byAction = facts(root, ["--actions", "publishListing,nothere", "--screens", "nowhere"]);
  assert.deepEqual(
    byAction.pairs.map((item) => item.task),
    ["publishListing"],
  );
  assert.deepEqual(byAction.unknown, { screens: ["nowhere"], entities: [], actions: ["nothere"] });
});

test("a repository with no object × task source is told so once; it ends with 2 only when it cannot read", () => {
  const root = repo({ "design/screens.yaml": SCREENS, "design/structure.yaml": STRUCTURE });
  const answer = facts(root);
  assert.equal(answer.source, null);
  assert.match(answer.note, /^no object × task source/);
  const text = run(FACTS, root, []);
  assert.equal(text.status, 0);
  assert.equal(text.stdout.split("no object × task source").length - 1, 1);
  // The hand-written rows are still read.
  assert.equal(pair(answer, "Owner", "create").status, "decided");
  const newer = sample({ "design/structure.yaml": "version: 3\nrows:\n" });
  assert.equal(run(FACTS, newer, ["--json"]).status, 2);
  assert.equal(run(FACTS, path.join(newer, "absent"), ["--json"]).status, 2);
});

test("structure-record writes one row with the owner's words and the day; the question does not repeat", () => {
  const root = sample();
  const said = 'Tạo căn trong ngăn, như "hồ sơ" — bản nháp';
  const result = run(RECORD, root, [
    "--entity",
    "Listing",
    "--task",
    "create",
    "--surface",
    "panel",
    "--mode",
    "draft",
    "--pattern",
    "record-panel",
    "--then",
    "same-surface-read",
    "--save",
    "whole",
    "--screen",
    "inventory",
    "--said",
    said,
  ]);
  assert.equal(result.status, 0, result.stderr);
  const create = pair(facts(root), "Listing", "create");
  assert.equal(create.status, "decided");
  assert.equal(create.question, null);
  assert.deepEqual(create.row, {
    surface: "panel",
    mode: "draft",
    screen: "inventory",
    pattern: "record-panel",
    then: "same-surface-read",
    save: "whole",
    entry: null,
    decided: `«${said}», ${DAY}`,
  });
  // Said again, otherwise: the row of the pair is replaced, never a second one.
  const again = run(RECORD, root, [
    "--entity",
    "Listing",
    "--task",
    "create",
    "--surface",
    "dialog",
    "--mode",
    "edit",
    "--said",
    "Hộp thoại thôi",
  ]);
  assert.equal(again.status, 0, again.stderr);
  const rows = readStructure(root).rows.filter(
    (row) => row.entity === "Listing" && row.task === "create",
  );
  assert.equal(rows.length, 1);
  assert.equal(rows[0].surface, "dialog");
  assert.deepEqual(rows[0].actions, ["createListing"]);
  // The other rows are kept as they were.
  assert.match(
    readFileSync(path.join(root, "design/structure.yaml"), "utf8"),
    /«a page of its own», 2026-11-29/,
  );
});

test("structure-record refuses a value outside the approved lists and empty words, and writes nothing", () => {
  const root = sample();
  const before = readFileSync(path.join(root, "design/structure.yaml"), "utf8");
  const base = ["--entity", "Listing", "--task", "create", "--mode", "draft"];
  for (const args of [
    [...base, "--surface", "drawer", "--said", "ngăn kéo"],
    [...base, "--surface", "panel", "--said", "   "],
    [...base, "--surface", "panel"],
    [...base, "--surface", "panel", "--then", "home", "--said", "về trang chủ"],
    [
      "--entity",
      "Listing",
      "--task",
      "create",
      "--surface",
      "panel",
      "--mode",
      "write",
      "--said",
      "x",
    ],
  ]) {
    const result = run(RECORD, root, args);
    assert.equal(result.status, 2, `${args.join(" ")} was not refused`);
    assert.match(result.stderr, /design-assembly:/);
  }
  assert.equal(readFileSync(path.join(root, "design/structure.yaml"), "utf8"), before);
});

test("structure-record writes a ledger kept as a folder into the file of the entity", () => {
  const root = sample({
    "design/structure.yaml": "",
    "design/structure/_shared.yaml": "version: 1\n",
    "design/structure/Owner.yaml":
      "rows:\n  - entity: Owner\n    task: create\n    surface: panel\n    mode: draft\n",
  });
  const result = run(RECORD, root, [
    "--entity",
    "Photo",
    "--task",
    "create",
    "--surface",
    "in-parent",
    "--mode",
    "edit",
    "--said",
    "Ảnh sửa trong hồ sơ căn",
  ]);
  assert.equal(result.status, 0, result.stderr);
  const read = readStructure(root);
  assert.deepEqual(read.faults, []);
  assert.equal(pair(facts(root), "Photo", "create").status, "decided");
  assert.match(readFileSync(path.join(root, "design/structure/Photo.yaml"), "utf8"), /in-parent/);
});

// A model that keeps object × task in a block of its own, `vong_doi`, with the cells `them`, `xem`,
// `sua`, `go` and `rieng`, and gives each action a scope by role instead of a list of roles; its
// ledger of screens spells the actions of a screen `hanh_dong`. Built here, in that shape.
const OWN = {
  "design/screens.yaml": `version: 1
screens:
  - id: kho-can
    route: /kho-can
    title: null
    family: null
    status: built
    hanh_dong:
      - themCan
      - duyetCan
`,
  "ontology/actions.yaml": `actions:
  - name: themCan
    scope:
      agent: own
  - name: xemCan
    scope:
      agent: all
  - name: suaCan
    scope:
      agent: own
  - name: duyetCan
    scope:
      manager: all
`,
  "ontology/entities/Can.yaml": `name: Can
vong_doi:
  them: themCan
  xem: xemCan
  sua:
    - suaCan
  go:
    never: giu de doi soat
  rieng:
    - duyetCan
`,
};
const OWN_KEYS =
  "lifecycle=vong_doi,create=them,view=xem,edit=sua,remove=go,command=rieng,actions=hanh_dong";

test("--keys reads a model that spells object × task its own way", () => {
  const root = repo(OWN);
  const plain = facts(root);
  assert.deepEqual(plain.pairs, []);
  assert.deepEqual(plain.keys_not_found, [{ key: "lifecycle", looked_for: "lifecycle" }]);
  const read = facts(root, ["--keys", OWN_KEYS]);
  assert.deepEqual(read.keys_not_found, []);
  assert.deepEqual(
    read.pairs.map((item) => [item.entity, item.task, item.actions]),
    [
      ["Can", "create", ["themCan"]],
      ["Can", "view", ["xemCan"]],
      ["Can", "edit", ["suaCan"]],
      ["Can", "duyetCan", ["duyetCan"]],
    ],
  );
  const onScreen = facts(root, ["--keys", OWN_KEYS, "--screens", "kho-can"]);
  assert.deepEqual(
    onScreen.pairs.map((item) => item.task),
    ["create", "duyetCan"],
  );
  assert.deepEqual(onScreen.pairs[0].screens, ["kho-can"]);
  const wrong = run(FACTS, root, ["--keys", "colour=mau"]);
  assert.equal(wrong.status, 2);
});

test("adopt lays structure-coverage where the repository has screens, and only when it holds today", () => {
  const covered = sample({
    "design/structure.yaml": `${STRUCTURE}${[
      "Listing:create",
      "Listing:publishListing",
      "Owner:view",
    ]
      .map((item) => {
        const [entity, task] = item.split(":");
        return `  - entity: ${entity}\n    task: ${task}\n    surface: page\n    mode: edit\n`;
      })
      .join("")}  - entity: Photo\n    task: create\n    mode: edit\n`,
  });
  const laid = patternsPlan(covered, { starter: false });
  assert.deepEqual(laid.held["structure-coverage"]?.checks, [
    { kind: "structure-coverage", file: "design/screens.yaml", model: "ontology" },
  ]);
  // Pairs without a row: not laid, said under failing with the pairs named; never a red gate.
  const open = patternsPlan(sample(), { starter: false });
  assert.equal(open.held["structure-coverage"], undefined);
  const why = open.failing.find((item) => item.id === "structure-coverage")?.why ?? "";
  assert.match(why, /Listing × create on inventory/);
  // Screens and no table of actions: laid; the gate tells it once and the audit counts it open.
  const sourceless = repo({ "design/screens.yaml": SCREENS, "design/structure.yaml": STRUCTURE });
  assert.ok(patternsPlan(sourceless, { starter: false }).held["structure-coverage"]);
  // Screens and no structure ledger yet: the ledger is born with its first entry; until then
  // nothing is laid and nothing is said to fail, so a repository that upgrades or adopts again
  // reads as before.
  const unborn = sample({ "design/structure.yaml": undefined });
  const before = patternsPlan(unborn, { starter: false });
  assert.equal(before.held["structure-coverage"], undefined);
  assert.equal(
    before.failing.find((item) => item.id === "structure-coverage"),
    undefined,
  );
  // No screens: nothing to lay.
  assert.equal(patternsPlan(repo({}), { starter: false }).held["structure-coverage"], undefined);
});

test("the owner's words survive verbatim: a quote, a backslash, ': ' and '#' read back exactly", () => {
  const root = sample();
  const said = 'he said "no" \\ ok: fine # really';
  const result = run(RECORD, root, [
    "--entity",
    "Listing",
    "--task",
    "create",
    "--surface",
    "panel",
    "--mode",
    "draft",
    "--said",
    said,
  ]);
  assert.equal(result.status, 0, result.stderr);
  const text = readFileSync(path.join(root, "design/structure.yaml"), "utf8");
  assert.match(text, /decided: "«he said \\"no\\" \\\\ ok: fine # really», 2026-11-30"/);
  const [row] = readStructure(root).rows.filter(
    (item) => item.task === "create" && item.entity === "Listing",
  );
  assert.equal(row.decided, `«${said}», ${DAY}`);
  assert.equal(pair(facts(root), "Listing", "create").row.decided, `«${said}», ${DAY}`);
});

test("a screen or a template that is not a name is refused even with no ledger of screens", () => {
  const root = sample({ "design/screens.yaml": undefined });
  const before = readFileSync(path.join(root, "design/structure.yaml"), "utf8");
  const base = [
    "--entity",
    "Listing",
    "--task",
    "create",
    "--surface",
    "panel",
    "--mode",
    "draft",
    "--said",
    "ok",
  ];
  for (const extra of [
    ["--screen", "x: y # z"],
    ["--pattern", "a b"],
  ]) {
    const result = run(RECORD, root, [...base, ...extra]);
    assert.equal(result.status, 2, `${extra.join(" ")} was not refused`);
  }
  assert.equal(readFileSync(path.join(root, "design/structure.yaml"), "utf8"), before);
});

test("in a ledger kept as a folder, an entity whose file would be the shared one is refused", () => {
  const root = sample({
    "design/structure.yaml": undefined,
    "design/structure/_shared.yaml": "version: 1\n",
  });
  const result = run(RECORD, root, [
    "--entity",
    "_shared",
    "--task",
    "create",
    "--surface",
    "panel",
    "--mode",
    "draft",
    "--said",
    "ok",
  ]);
  assert.equal(result.status, 2);
  assert.equal(
    readFileSync(path.join(root, "design/structure/_shared.yaml"), "utf8"),
    "version: 1\n",
  );
});

// ---- spec 0029, criterion 13: words said another day keep their day ------------------------------

test("criterion 13: --on keeps the day the owner spoke; a day after today or no day is refused; without it, today", () => {
  const call = (root, ...extra) =>
    run(RECORD, root, [
      "--entity",
      "Listing",
      "--task",
      "create",
      "--surface",
      "panel",
      "--mode",
      "draft",
      "--said",
      "trong ngăn",
      ...extra,
    ]);
  const root = sample();
  const said = call(root, "--on", "2026-11-28");
  assert.equal(said.status, 0, said.stderr);
  assert.equal(pair(facts(root), "Listing", "create").row.decided, "«trong ngăn», 2026-11-28");
  for (const day of ["2999-12-31", "28/11/2026", "2026-02-30"]) {
    const other = sample();
    const before = readFileSync(path.join(other, "design/structure.yaml"), "utf8");
    const refused = call(other, "--on", day);
    assert.equal(refused.status, 2, day);
    assert.match(refused.stderr, /--on/, day);
    assert.equal(readFileSync(path.join(other, "design/structure.yaml"), "utf8"), before, day);
  }
  const plain = sample();
  assert.equal(call(plain).status, 0);
  assert.equal(pair(facts(plain), "Listing", "create").row.decided, `«trong ngăn», ${DAY}`);
});

// In Vietnam from 00:00 to 07:00 the day there is a day after the one in UTC: the day the owner
// speaks is the local one, so today is not refused as ahead and no day is not yesterday.
test("review: at 01:00 in Asia/Ho_Chi_Minh, --on today is today, and without it the row carries today", () => {
  const at = (root, ...extra) =>
    spawnSync(
      execPath,
      [
        "--import",
        FIXED_DAY,
        RECORD,
        "--target",
        root,
        "--entity",
        "Listing",
        "--task",
        "create",
        "--surface",
        "panel",
        "--mode",
        "draft",
        "--said",
        "trong ngăn",
        ...extra,
      ],
      {
        encoding: "utf8",
        env: {
          ...env,
          TZ: "Asia/Ho_Chi_Minh",
          DESIGN_ASSEMBLY_TEST_INSTANT: `${DAY_BEFORE}T18:00:00Z`,
        },
      },
    );
  const given = sample();
  const said = at(given, "--on", DAY);
  assert.equal(said.status, 0, said.stderr);
  assert.equal(pair(facts(given), "Listing", "create").row.decided, `«trong ngăn», ${DAY}`);
  const plain = sample();
  assert.equal(at(plain).status, 0);
  assert.equal(pair(facts(plain), "Listing", "create").row.decided, `«trong ngăn», ${DAY}`);
});
