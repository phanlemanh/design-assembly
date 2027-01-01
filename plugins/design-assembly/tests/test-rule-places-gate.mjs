// How the gate, the rate and the audit speak of the places of a rule (spec 0038, slice 3, criterion
// 8 and the two points the owner approved on 2026-12-31). The trial on a real repository found that
// far fewer than half of the places a check does not reach break the rule, so a place not reached is
// said and never red; what the repository writes wrong is red.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { audit, report } from "../scripts/audit.mjs";
import {
  KINDS_FOR_TEST,
  noteLines,
  readState,
  runChecks,
} from "../templates/tools/design-assembly/check.mjs";
import {
  ledgerProblems,
  mergeLedger,
  parseLedger,
} from "../templates/tools/design-assembly/ledger.mjs";
import { RULE_PLACES_CHECK } from "../templates/tools/design-assembly/rule-places.mjs";

const TOOL = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../templates/tools/design-assembly",
);
const RULE = "submit-says-why";
const NAMES = ["A", "B", "C", "D", "E", "F", "G"];
const at = (name) => `src/forms/${name}.tsx`;
const form = (name) =>
  `import { Button } from "@/components/button";\n\nexport function ${name}({ busy }) {\n  return <Button disabled={busy}>a</Button>;\n}\n`;
const importing = (names) =>
  `// decision:${RULE}\n${names.map((name) => `import { ${name} } from "../${at(name)}";`).join("\n")}\n`;
const row = (id, ...lines) => [`  - id: ${id}`, ...lines.map((line) => `    ${line}`)].join("\n");
const SHAPES = row("ledger-shapes", "layer: governance", "kind: closed", 'source: "a"');
const says = (scope, kind = "closed", check = 'check: "test:tests/submit.test.tsx"') =>
  row(
    RULE,
    "layer: components",
    `kind: ${kind}`,
    'source: "a"',
    ...(check ? [check] : []),
    ...(scope ? [`applies_to: "${scope}"`] : []),
  );
const ledger = (...rows) => `version: 1\ndecisions:\n${[SHAPES, ...rows].join("\n")}\n`;

const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));
const put = (dir, files) => {
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    writeFileSync(path.join(dir, file), content);
  }
};
function folder(files = {}) {
  const dir = mkdtempSync(path.join(tmpdir(), "design-assembly-rule-places-gate-"));
  made.push(dir);
  put(dir, {
    "design/theme.json": `${JSON.stringify({ version: 1, checks: { "ledger-shapes": [RULE_PLACES_CHECK] } })}\n`,
    "design/decisions.yaml": ledger(says("Button disabled")),
    "src/components/button.tsx":
      "export function Button(props) {\n  return <button {...props} />;\n}\n",
    ...Object.fromEntries(NAMES.map((name) => [at(name), form(name)])),
    "tests/submit.test.tsx": importing(NAMES.slice(0, 6)),
    ...files,
  });
  return dir;
}
const shapes = (dir) => runChecks(readState(dir)).find((item) => item.id === "ledger-shapes");
const places = (entry) => `${JSON.stringify({ version: 1, rules: { [RULE]: entry } }, null, 2)}\n`;

test("a test that reaches six places of seven: the gate says 6 of 7 with the seventh, and stays green", () => {
  const dir = folder();
  const held = shapes(dir);
  assert.equal(held.problem, null);
  assert.equal(held.held, true);
  const [line, ...more] = noteLines([held]);
  assert.match(line, /ledger-shapes, debt: submit-says-why: .*6 of 7 places.*src\/forms\/G\.tsx/);
  assert.deepEqual(more, []);
  // A place more that the test does not reach is named with it; one it reaches is not.
  put(dir, { [at("H")]: form("H") });
  assert.equal(shapes(dir).problem, null);
  assert.match(shapes(dir).notes[0], /6 of 8 places.*G\.tsx, src\/forms\/H\.tsx/);
  put(dir, { "tests/submit.test.tsx": importing([...NAMES, "H"]) });
  assert.deepEqual(shapes(dir).notes, []);
});

test("a place that breaks the rule today is owed with the item that pays it, and one let off carries its reason", () => {
  const dir = folder({
    [at("H")]: form("H"),
    "design/rule-places.json": places({
      except: [{ file: at("G"), why: "it sends nothing" }],
      debt: [{ file: at("H"), item: "row 12" }],
    }),
  });
  const held = shapes(dir);
  assert.equal(held.problem, null);
  assert.match(held.notes[0], /1 let off with a reason; owed: src\/forms\/H\.tsx \(row 12\)/);
  assert.doesNotMatch(held.notes[0], /not reached/);
});

test("a debt with no item, a reason left out and a scope that does not read are red", () => {
  const dir = folder({ "design/rule-places.json": places({ debt: [{ file: at("G") }] }) });
  assert.match(shapes(dir).problem, /G\.tsx has no item of work that pays it/);
  put(dir, { "design/rule-places.json": places({ except: [{ file: at("G"), why: " " }] }) });
  assert.match(shapes(dir).problem, /G\.tsx has no reason/);
  put(dir, { "design/rule-places.json": places({}) });
  assert.equal(shapes(dir).problem, null);
  put(dir, { "design/decisions.yaml": ledger(says("every button")) });
  assert.match(shapes(dir).problem, /applies_to .*every button.* does not read/);
});

test("spec 0039, criterion 3: a measured place let off with no reason, or owed with no item, is red in a repository whose rows say nothing of their places too", () => {
  const one = { place: "page/page-header/button", at: "/fees" };
  const measured = (entry) => `${JSON.stringify({ version: 1, measured: entry })}\n`;
  const dir = folder({
    "design/decisions.yaml": ledger(says(null)),
    "design/rule-places.json": measured({ except: [one] }),
  });
  assert.match(shapes(dir).problem, /rule-places\.json, measured: .*at \/fees has no reason/);
  put(dir, { "design/rule-places.json": measured({ debt: [one] }) });
  assert.match(shapes(dir).problem, /at \/fees has no item of work that pays it/);
  put(dir, { "design/rule-places.json": measured({ except: [{ ...one, why: "a" }] }) });
  assert.equal(shapes(dir).problem, null);
  assert.deepEqual(shapes(dir).notes, []);
});

test("a repository that declares nothing gains no red place and no line; the check can still fail there", () => {
  const kind = KINDS_FOR_TEST[RULE_PLACES_CHECK.kind];
  for (const [name, files] of Object.entries({
    "a ledger that says no place": { "design/decisions.yaml": ledger(says(null)) },
    "a ledger that says one": {},
  })) {
    const dir = folder(files);
    const state = readState(dir);
    assert.equal(kind.run(state, RULE_PLACES_CHECK), null, name);
    assert.match(
      kind.run(kind.change(state, RULE_PLACES_CHECK), RULE_PLACES_CHECK) ?? "",
      /does not read/,
      name,
    );
    if (name === "a ledger that says no place") assert.deepEqual(shapes(dir).notes, []);
  }
});

test("applies_to is a key of a row, kept when the row is written again", () => {
  const rows = parseLedger(ledger(says("Button disabled, block:FormDialog")));
  const mine = rows.find((item) => item.id === RULE);
  assert.equal(mine.applies_to, "Button disabled, block:FormDialog");
  assert.deepEqual(
    ledgerProblems(folder(), rows, null).filter((line) => line.includes("unknown key")),
    [],
  );
  const again = mergeLedger(ledger(says("Button disabled, block:FormDialog")), [
    { ...mine, note: "a" },
  ]);
  assert.match(again, /^ {4}applies_to: "Button disabled, block:FormDialog"$/m);
});

test("the rate says beside a claimed row how many of its places the check reaches", () => {
  const said = (dir) =>
    spawnSync(execPath, [path.join(TOOL, "check.mjs"), "--rate", "--target", dir], {
      encoding: "utf8",
    }).stdout;
  assert.match(
    said(folder()),
    /claimed +closed +submit-says-why {2}\(test:tests\/submit\.test\.tsx, 6 of 7 places\)/,
  );
  assert.match(
    said(folder({ "design/decisions.yaml": ledger(says(null)) })),
    /claimed +closed +submit-says-why {2}\(test:tests\/submit\.test\.tsx\)\n/,
  );
});

test("the audit counts a rule its check reaches in part apart from one it reaches in full", () => {
  const result = audit(folder());
  assert.deepEqual(result.rule_places.in_part, [{ id: RULE, kept: 6, total: 7 }]);
  assert.equal(result.rule_places.in_full, 0);
  assert.match(
    report(result),
    /^rule places: 1 rule says where it applies; 0 reached by the check at every place; 1 at only some \(submit-says-why 6 of 7\)$/m,
  );
  const full = audit(folder({ "tests/submit.test.tsx": importing(NAMES) }));
  assert.equal(full.rule_places.in_full, 1);
  assert.deepEqual(full.rule_places.in_part, []);
  // One a person judges has no check to reach a place: counted by itself.
  const judged = audit(
    folder({ "design/decisions.yaml": ledger(says("Button disabled", "judgment", null)) }),
  );
  assert.equal(judged.rule_places.judged, 1);
  assert.match(report(judged), /1 judged by a person, at 7 places$/m);
  // A repository that says no place: nothing is added to what the audit gave before.
  const silent = audit(folder({ "design/decisions.yaml": ledger(says(null)) }));
  assert.equal("rule_places" in silent, false);
  assert.doesNotMatch(report(silent), /rule places/);
});
