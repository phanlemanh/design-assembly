// The command that lists the places of each rule, and what a branch does to them (spec 0038,
// slice 3): a place the branch adds that nothing reaches, a rule that says for the first time where
// it applies, a rule that says nothing of it, and each place the branch lets off or owes, with its
// reason, for the card the owner is to sign.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { rulePlacesAt } from "../templates/tools/design-assembly/rule-places.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const COMMAND = path.join(PLUGIN, "templates/tools/design-assembly/rule-places.mjs");
const RULE = "submit-says-why";
const form = (name) =>
  `import { Button } from "@/components/button";\n\nexport function ${name}({ busy }) {\n  return <Button disabled={busy}>a</Button>;\n}\n`;
const importing = (names) =>
  `// decision:${RULE}\nimport { help } from "./help";\n${names.map((name) => `import { ${name} } from "../src/forms/${name}";`).join("\n")}\n`;
const row = (id, lines = []) => [
  `  - id: ${id}`,
  "    layer: components",
  "    kind: closed",
  '    source: "a"',
  ...lines,
];
const ledger = (...rows) => `version: 1\ndecisions:\n${rows.flat().join("\n")}\n`;
const SAYS = [`    check: "test:tests/submit.test.tsx"`, '    applies_to: "Button disabled"'];

const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));
const put = (dir, files) => {
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    writeFileSync(path.join(dir, file), content);
  }
};
function repo(files) {
  const dir = mkdtempSync(path.join(tmpdir(), "design-assembly-rule-places-"));
  made.push(dir);
  put(dir, {
    "design/decisions.yaml": ledger(row(RULE, SAYS)),
    "src/components/button.tsx":
      "export function Button(props) {\n  return <button {...props} />;\n}\n",
    "src/forms/A.tsx": form("A"),
    "src/forms/B.tsx": form("B"),
    "tests/submit.test.tsx": importing(["A", "B"]),
    "tests/help.ts": "export const help = 1;\n",
    ...files,
  });
  const git = (...args) => spawnSync("git", ["-C", dir, ...args], { encoding: "utf8" });
  git("init", "-q", "-b", "main");
  const commit = () => {
    git("add", "-A");
    git("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qm", "a");
  };
  commit();
  git("switch", "-qc", "work");
  return { dir, commit };
}
const run = (dir, ...args) => {
  const done = spawnSync(execPath, [COMMAND, "--target", dir, ...args], { encoding: "utf8" });
  return { ...done, json: () => JSON.parse(done.stdout) };
};

test("the places are read from the disk, the test's own helpers with them", () => {
  const { dir } = repo({
    "src/forms/C.tsx": form("C"),
    "tests/help.ts": 'import { C } from "@/forms/C";\nexport const help = C;\n',
  });
  const [rule] = rulePlacesAt(dir).rules;
  assert.equal(rule.kept, 3);
  assert.equal(rule.total, 3);
});

test("the command prints each rule with its count and every place not reached", () => {
  const { dir } = repo({ "src/forms/C.tsx": form("C") });
  const said = run(dir);
  assert.equal(said.status, 0, said.stderr);
  assert.match(said.stdout, /submit-says-why.*2 of 3/);
  assert.match(said.stdout, /src\/forms\/C\.tsx.*not reached/);
  const json = run(dir, "--json").json();
  assert.equal(json.version, 3);
  assert.equal(json.base, null);
  assert.equal(json.branch, null);
  assert.deepEqual(json.rules[0].open, ["src/forms/C.tsx"]);
});

test("a place the branch adds is named, and whether the check reaches it", () => {
  const { dir, commit } = repo({ "src/forms/Old.tsx": form("Old") });
  put(dir, { "src/forms/C.tsx": form("C") });
  // Not committed yet, and then committed: the same.
  for (const step of [() => {}, commit]) {
    step();
    const { branch, base } = run(dir, "--base", "main", "--json").json();
    assert.match(base, /^[0-9a-f]{40}$/);
    assert.deepEqual(branch.new_open, [{ rule: RULE, file: "src/forms/C.tsx" }]);
  }
  assert.match(run(dir, "--base", "main").stdout, /this branch adds src\/forms\/C\.tsx/);
  // Once the test reaches it there is nothing to say.
  put(dir, { "tests/submit.test.tsx": importing(["A", "B", "C"]) });
  assert.deepEqual(run(dir, "--base", "main", "--json").json().branch.new_open, []);
});

test("a rule that says for the first time where it applies names every place not reached", () => {
  const { dir } = repo({
    "design/decisions.yaml": ledger(row(RULE, SAYS.slice(0, 1))),
    "src/forms/Old.tsx": form("Old"),
  });
  put(dir, { "design/decisions.yaml": ledger(row(RULE, SAYS)) });
  const { branch } = run(dir, "--base", "main", "--json").json();
  assert.deepEqual(branch.new_rules, [RULE]);
  assert.deepEqual(branch.new_open, [{ rule: RULE, file: "src/forms/Old.tsx" }]);
});

test("a rule the branch adds that says nothing of its places is named", () => {
  const { dir } = repo();
  put(dir, {
    "design/decisions.yaml": ledger(
      row(RULE, SAYS),
      row("verbs-differ", [`    check: "test:tests/submit.test.tsx"`]),
      row("words-by-a-reader").map((line) => line.replace("closed", "judgment")),
      row("plug-content").map((line) =>
        line.replace("closed", "judgment").replace('"a"', '"plug:x"'),
      ),
      row("held-here", ['    check: "tool:tools/design-assembly/check.mjs"']),
    ),
  });
  const { branch } = run(dir, "--base", "main", "--json").json();
  assert.deepEqual(branch.no_scope, ["verbs-differ", "words-by-a-reader"]);
});

test("what the branch lets off and owes is listed with its reason, for the owner's card", () => {
  const says = (entry) => JSON.stringify({ version: 1, rules: { [RULE]: entry } });
  const { dir } = repo({
    "src/forms/C.tsx": form("C"),
    "src/forms/D.tsx": form("D"),
    "src/forms/E.tsx": form("E"),
    "design/rule-places.json": says({
      except: [{ file: "src/forms/C.tsx", why: "it sends nothing" }],
    }),
  });
  put(dir, {
    "design/rule-places.json": says({
      except: [
        { file: "src/forms/C.tsx", why: "it sends nothing" },
        { file: "src/forms/D.tsx", why: "a preview" },
      ],
      debt: [{ file: "src/forms/E.tsx", item: "NQ-F" }],
    }),
  });
  const said = run(dir, "--base", "main");
  const { branch } = run(dir, "--base", "main", "--json").json();
  assert.deepEqual(branch.let_off, [{ rule: RULE, file: "src/forms/D.tsx", why: "a preview" }]);
  assert.deepEqual(branch.owed, [{ rule: RULE, file: "src/forms/E.tsx", item: "NQ-F" }]);
  assert.match(said.stdout, /this branch lets off src\/forms\/D\.tsx.*a preview/);
  assert.match(said.stdout, /this branch owes src\/forms\/E\.tsx.*NQ-F/);
});

test("what the branch lets off and owes of the measured places is listed with its words, for the same card", () => {
  const one = (at, more) => ({ place: "page/item/icon-button", at, ...more });
  const old = one("/people", { widths: [360], why: "worked with the thumb" });
  const says = (measured) => JSON.stringify({ version: 1, measured });
  const { dir } = repo({ "design/rule-places.json": says({ except: [old] }) });
  const off = one("/fees", { why: "a page of its own" });
  const owed = one("/contacts", { item: "NQ-F" });
  put(dir, { "design/rule-places.json": says({ except: [old, off], debt: [owed] }) });
  const answer = run(dir, "--base", "main", "--json").json();
  assert.deepEqual(answer.measured, { let_off: [old, off], owed: [owed] });
  assert.deepEqual(answer.branch.measured, { let_off: [off], owed: [owed] });
  const said = run(dir, "--base", "main").stdout;
  assert.match(said, /^measured places: 2 let off, 1 owed$/m);
  assert.match(
    said,
    /^this branch lets off page\/item\/icon-button at \/fees: a page of its own$/m,
  );
  assert.match(said, /^this branch owes page\/item\/icon-button at \/contacts: NQ-F$/m);
  // An entry whose words changed is one the branch writes.
  put(dir, { "design/rule-places.json": says({ except: [{ ...old, why: "other words" }] }) });
  assert.equal(run(dir, "--base", "main", "--json").json().branch.measured.let_off.length, 1);
});

test("a size the branch states, or states anew, is listed for the same card; one that stood is not", () => {
  const sized = (height) =>
    ledger(
      row(RULE, SAYS),
      row("field-size", ['    measures: "page/form/field height=32"']),
      row("button-size", [`    measures: "page/page-header/button height=${height}"`]),
    );
  const { dir } = repo({ "design/decisions.yaml": sized(28) });
  put(dir, { "design/decisions.yaml": sized(32) });
  const answer = run(dir, "--base", "main", "--json").json();
  const size = (height) => ({
    rule: "button-size",
    place: "page/page-header/button",
    sizes: { height: [height] },
  });
  assert.deepEqual(answer.sizes[1], size(32));
  assert.deepEqual(answer.branch.sizes, [size(32)]);
  assert.match(
    run(dir, "--base", "main").stdout,
    /^this branch states page\/page-header\/button height=32 \(button-size\)$/m,
  );
});

test("a block the branch says keeps its rule is listed too: nothing else shows that word", () => {
  const { dir } = repo();
  put(dir, {
    "design/decisions.yaml": ledger(
      row(RULE, [SAYS[0], '    applies_to: "block:Button disabled"']),
    ),
  });
  const { branch } = run(dir, "--base", "main", "--json").json();
  assert.deepEqual(branch.blocks, [{ rule: RULE, block: "Button" }]);
});

test("a wrong call, a base git does not know and no ledger end with 2", () => {
  const { dir } = repo();
  assert.equal(run(dir, "--nope").status, 2);
  assert.equal(run(dir, "--base").status, 2);
  assert.match(run(dir, "--base", "no-such").stderr, /no-such/);
  assert.equal(run(dir, "--base", "no-such").status, 2);
  assert.equal(run(path.join(dir, "src")).status, 2);
});

// The shape of the answer is a seam of the contract: a key more or less is a new version of it.
const KEYS = {
  answer: ["version", "base", "rules", "problems", "own", "measured", "sizes", "branch"],
  rule: "id check scope total kept places open unread let_off owed stale".split(" "),
  branch: ["new_rules", "new_open", "no_scope", "let_off", "owed", "blocks", "measured", "sizes"],
};

test("the shape of the answer is pinned, and the make step, the contract and the reference page say it", () => {
  const { dir } = repo({ "src/forms/C.tsx": form("C") });
  const answer = run(dir, "--base", "main", "--json").json();
  assert.deepEqual(Object.keys(answer), KEYS.answer);
  assert.deepEqual(Object.keys(answer.rules[0]), KEYS.rule);
  assert.deepEqual(Object.keys(answer.branch), KEYS.branch);
  assert.deepEqual(answer.rules[0].places[0], { file: "src/forms/A.tsx", by: "import" });
  const text = (file) => readFileSync(path.join(PLUGIN, file), "utf8");
  const step = text("templates/mk/design-assembly.mk");
  assert.match(step, /^design-rule-places:.*##/m);
  assert.match(step, /node tools\/design-assembly\/rule-places\.mjs/);
  assert.match(text("references/contract.md"), /^### rule-places, version 3$/m);
  for (const page of [text("references/contract.md"), text("references/checks.md")])
    for (const key of new Set(Object.values(KEYS).flat()))
      assert.match(page, new RegExp(`\`${key}\``), key);
});
