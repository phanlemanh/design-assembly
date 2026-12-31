// The places of a rule (spec 0038, slice 3, M9): a row of the decision ledger says with `applies_to`
// which places it holds for, and the tool says how many of them what holds the row reaches: a test
// that imports the file, a test that reads the source as text, a lint rule, or the shared block that
// keeps the rule itself. A place let off, and a place owed, stand in design/rule-places.json with
// their reason or the item that pays. A repository that declares nothing is read as before.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { test } from "node:test";

import {
  PLACES_FILE,
  readScope,
  rulePlacesFrom,
  rulePlacesNotes,
  rulePlacesProblem,
} from "../templates/tools/design-assembly/rule-places.mjs";
import { localNames, readingFrom } from "../templates/tools/design-assembly/template-uses.mjs";

const RULE = "submit-says-why";
const TEST = "tests/submit.test.tsx";
export const BUTTON = "src/components/button.tsx";
const form = (name, attributes = "disabled={busy}") =>
  `import { Button } from "@/components/button";\n\nexport function ${name}({ busy }) {\n  return <Button ${attributes}>a</Button>;\n}\n`;
const NAMES = ["A", "B", "C", "D", "E", "F", "G"];
const importing = (names) =>
  `// decision:${RULE}\n${names.map((name) => `import { ${name} } from "@/forms/${name}";`).join("\n")}\n`;

// Seven places draw a button that can be disabled; the test imports the first `reached` of them.
const repo = ({ reached = 6, files = {}, tests = {}, row = {}, rows, said = null } = {}) => ({
  rows: rows ?? [
    { id: RULE, kind: "closed", check: `test:${TEST}`, applies_to: "Button disabled", ...row },
  ],
  sources: {
    [BUTTON]: "export function Button(props) {\n  return <button {...props} />;\n}\n",
    ...Object.fromEntries(NAMES.map((name) => [`src/forms/${name}.tsx`, form(name)])),
    // A button that is never disabled is no place of the rule, and a test is no place at all.
    "src/forms/Plain.tsx": form("Plain", 'variant="ghost"'),
    "src/forms/A.test.tsx": form("Tried"),
    ...files,
  },
  tests: { [TEST]: importing(NAMES.slice(0, reached)), ...tests },
  said: said === null ? null : JSON.stringify({ version: 1, rules: said }),
  aliases: [["@/", "src/"]],
});
const facts = (change) => rulePlacesFrom(repo(change));
const rule = (change) => facts(change).rules[0];
const by = (one) => Object.fromEntries(one.places.map((place) => [place.file, place.by]));

test("a rule whose test reaches six places of seven says 6 of 7 and names the seventh", () => {
  const one = rule();
  assert.equal(one.total, 7);
  assert.equal(one.kept, 6);
  assert.deepEqual(one.open, ["src/forms/G.tsx"]);
  const [note] = rulePlacesNotes(facts());
  assert.match(note, /submit-says-why/);
  assert.match(note, /6 of 7 places/);
  assert.match(note, /src\/forms\/G\.tsx/);
  assert.doesNotMatch(note, /src\/forms\/A\.tsx/);
});

test("a test that reaches every place leaves nothing to say", () => {
  assert.deepEqual(rule({ reached: 7 }).open, []);
  assert.deepEqual(rulePlacesNotes(facts({ reached: 7 })), []);
  assert.equal(rulePlacesProblem(facts({ reached: 7 })), null);
});

test("a place reached through a file the test imports is reached", () => {
  const files = { "src/forms/all.ts": 'export { G } from "./G";\n' };
  const tests = {
    [TEST]: `${importing(NAMES.slice(0, 6))}import { extra } from "./extra";\n`,
    "tests/extra.ts": 'import { G } from "@/forms/all";\nexport const extra = G;\n',
  };
  assert.deepEqual(rule({ files, tests }).open, []);
});

test("a test that reads the source as text reaches the folder, the pattern or the file it names", () => {
  const reads = (call) => ({ [TEST]: `// decision:${RULE}\n${call}\n` });
  const open = (call) => rule({ tests: reads(call) }).open.length;
  assert.equal(open('const all = readdirSync("src", { recursive: true });'), 0);
  assert.equal(open('const all = readdirSync(join(ROOT, "src", "forms"));'), 0);
  assert.equal(open('const all = globSync("src/forms/**/*.tsx");'), 0);
  assert.equal(open('const all = import.meta.glob("../src/forms/*.tsx");'), 0);
  assert.equal(open('const all = readdirSync(join(ROOT, "src", "lists"));'), 7);
  assert.equal(open('const all = readdirSync("tests/fixtures");'), 7);
  // A list of files written in the test, read one by one, reaches those files and no other.
  const listed = rule({
    tests: reads('const FILES = ["src/forms/A.tsx"];\nFILES.map((file) => readFileSync(file));'),
  });
  assert.equal(listed.kept, 1);
  assert.equal(by(listed)["src/forms/A.tsx"], "text");
  // A folder named with nothing that reads a folder reaches nothing.
  assert.equal(open('const where = "src/forms";'), 7);
  // The reading may stand in a helper the test imports.
  const helped = rule({
    tests: {
      [TEST]: `// decision:${RULE}\nimport { all } from "./helpers/source";\n`,
      "tests/helpers/source.ts": 'export const all = readdirSync("src");\n',
    },
  });
  assert.deepEqual(helped.open, []);
  assert.equal(by(helped)["src/forms/G.tsx"], "text");
});

test("a lint rule reads every file, so it reaches every place", () => {
  const one = rule({ row: { check: "eslint:own/submit" }, tests: {} });
  assert.equal(one.kept, 7);
  assert.equal(by(one)["src/forms/A.tsx"], "lint");
});

const DIALOG = "src/components/form-dialog.tsx";
const dialogs = {
  [DIALOG]: "export function FormDialog(props) {\n  return <div {...props} />;\n}\n",
  "src/components/pane.tsx": "export function Pane(props) {\n  return <div {...props} />;\n}\n",
  ...Object.fromEntries(
    ["One", "Two"].map((name) => [
      `src/dialogs/${name}.tsx`,
      `import { FormDialog } from "@/components/form-dialog";\nexport const ${name} = () => <FormDialog title="a" />;\n`,
    ]),
  ),
  "src/dialogs/Side.tsx":
    'import { Pane } from "@/components/pane";\nexport const Side = () => <Pane />;\n',
};
const testsDialog = {
  [TEST]: `// decision:${RULE}\nimport { FormDialog } from "@/components/form-dialog";\n`,
};

test("a block that keeps the rule itself keeps it at every place that draws it, once a test tries it", () => {
  // Counted by imports alone, the test of the block reaches no place, though every place keeps it.
  const plain = rule({ files: dialogs, tests: testsDialog, row: { applies_to: "FormDialog" } });
  assert.equal(plain.kept, 0);
  assert.equal(plain.total, 2);
  const kept = rule({
    files: dialogs,
    tests: testsDialog,
    row: { applies_to: "block:FormDialog, Pane" },
  });
  // The other surface, which the block does not draw, is not kept by it.
  assert.deepEqual(by(kept), {
    "src/dialogs/One.tsx": "block",
    "src/dialogs/Side.tsx": null,
    "src/dialogs/Two.tsx": "block",
  });
  assert.deepEqual(kept.open, ["src/dialogs/Side.tsx"]);
  // The row says the block keeps it, and no test tries the block: nothing is kept.
  const untried = rule({
    files: dialogs,
    tests: { [TEST]: `// decision:${RULE}\n` },
    row: { applies_to: "block:FormDialog" },
  });
  assert.equal(untried.kept, 0);
  // A test that only tries a screen that draws the block does not try the block.
  const beside = rule({
    files: dialogs,
    tests: { [TEST]: `// decision:${RULE}\nimport { One } from "@/dialogs/One";\n` },
    row: { applies_to: "block:FormDialog" },
  });
  assert.deepEqual(beside.open, ["src/dialogs/Two.tsx"]);
});

test("a value of a prop narrows the scope, and a value that is computed is said, not counted", () => {
  const files = {
    "src/forms/A.tsx": form("A", 'kind="send"'),
    "src/forms/B.tsx": form("B", 'kind={"send"}'),
    "src/forms/C.tsx": form("C", "kind={kind}"),
    "src/forms/D.tsx": form("D", 'kind="other"'),
    "src/forms/E.tsx": form("E", "{...rest}"),
  };
  const one = rule({ files, row: { applies_to: "Button kind=send" } });
  assert.equal(one.total, 2);
  assert.deepEqual(one.unread, ["src/forms/C.tsx", "src/forms/E.tsx"]);
  assert.match(
    rulePlacesNotes(facts({ files, reached: 1, row: { applies_to: "Button kind=send" } }))[0],
    /cannot tell .*src\/forms\/C\.tsx/,
  );
});

test("a rule only a person judges lists its places too, and none is reached", () => {
  const one = rule({ row: { kind: "judgment", check: undefined } });
  assert.equal(one.total, 7);
  assert.equal(one.kept, 0);
  assert.equal(one.open.length, 7);
  assert.match(
    rulePlacesNotes(facts({ row: { kind: "judgment", check: undefined } }))[0],
    /no check holds it.*7 places/,
  );
});

test("a rule this tool holds itself is not counted", () => {
  const row = { check: "tool:tools/design-assembly/check.mjs" };
  assert.deepEqual(facts({ row }).rules, []);
  assert.match(rulePlacesNotes(facts({ row }))[0], /this tool holds the rule itself/);
});

test("a place let off with its reason, and a place owed with the item that pays it, are not open", () => {
  const G = "src/forms/G.tsx";
  const off = rule({ said: { [RULE]: { except: [{ file: G, why: "sends nothing" }] } } });
  assert.deepEqual(off.open, []);
  assert.deepEqual(off.let_off, [{ file: G, why: "sends nothing" }]);
  const owed = facts({ said: { [RULE]: { debt: [{ file: G, item: "NQ-F" }] } } });
  assert.deepEqual(owed.rules[0].open, []);
  assert.deepEqual(owed.rules[0].owed, [{ file: G, item: "NQ-F" }]);
  assert.equal(rulePlacesProblem(owed), null);
  // A debt is said until it is paid; the count stays what the check reaches.
  assert.match(rulePlacesNotes(owed)[0], /6 of 7 places.*owed: src\/forms\/G\.tsx \(NQ-F\)/);
});

test("an entry nothing needs any more is said, not red", () => {
  const said = {
    [RULE]: {
      except: [{ file: "src/forms/A.tsx", why: "old" }],
      debt: [{ file: "src/forms/Gone.tsx", item: "NQ-F" }],
    },
  };
  const found = facts({ reached: 7, said });
  assert.equal(rulePlacesProblem(found), null);
  const [note] = rulePlacesNotes(found);
  assert.match(note, /no longer needed: src\/forms\/A\.tsx, src\/forms\/Gone\.tsx/);
});

test("what is written wrong is red, naming the row or the entry", () => {
  const G = "src/forms/G.tsx";
  const wrong = (change) => rulePlacesProblem(facts(change));
  assert.match(wrong({ row: { applies_to: "Button = x" } }), /applies_to.*Button = x/);
  assert.match(wrong({ row: { applies_to: "Buton disabled" } }), /Buton.*no file/);
  assert.match(wrong({ row: { applies_to: "Button kind=send disabled" } }), /one prop/);
  assert.match(wrong({ said: { [RULE]: { except: [{ file: G }] } } }), /G\.tsx.*no reason \(why\)/);
  assert.match(wrong({ said: { [RULE]: { debt: [{ file: G }] } } }), /G\.tsx.*no item/);
  assert.match(wrong({ said: { [RULE]: { except: [{ why: "a" }] } } }), /names no file/);
  assert.match(wrong({ said: { "no-such-rule": {} } }), /no-such-rule/);
  assert.match(
    wrong({
      said: { [RULE]: { except: [{ file: G, why: "a" }], debt: [{ file: G, item: "b" }] } },
    }),
    /G\.tsx twice/,
  );
  assert.match(wrong({ said: { [RULE]: { let: [] } } }), /unknown key let/);
  assert.match(rulePlacesProblem(rulePlacesFrom({ ...repo(), said: "{" })), /not valid JSON/);
  for (const line of [
    wrong({ said: { "no-such-rule": {} } }),
    rulePlacesProblem(rulePlacesFrom({ ...repo(), said: "{" })),
  ])
    assert.ok(line.includes(PLACES_FILE));
});

test("a repository that declares nothing has nothing to say, and its source is not read", () => {
  const rows = [{ id: RULE, kind: "closed", check: `test:${TEST}` }];
  const found = rulePlacesFrom({
    ...repo({ rows }),
    get sources() {
      throw new Error("the source was read");
    },
  });
  assert.deepEqual(found.rules, []);
  assert.equal(rulePlacesProblem(found), null);
  assert.deepEqual(rulePlacesNotes(found), []);
});

test("the scope reads a component, a prop, a value and the block that keeps the rule", () => {
  assert.deepEqual(readScope("Button disabled, block:Dialog, Menu.Item kind=send").items, [
    { block: false, name: "Button", prop: "disabled", value: null },
    { block: true, name: "Dialog", prop: null, value: null },
    { block: false, name: "Menu.Item", prop: "kind", value: "send" },
  ]);
  for (const text of ["", "button", "Button,", "Button a=b=c", "block:"])
    assert.notEqual(readScope(text).problem, null, text);
});

test("a component the source does not declare is found by the name it is imported under", () => {
  const files = Object.fromEntries(
    ["A", "B"].map((name) => [
      `src/forms/${name}.tsx`,
      `import { Drawer as Side } from "vaul";\nexport const ${name} = () => <Side open />;\n`,
    ]),
  );
  const one = rule({ files, reached: 1, row: { applies_to: "Drawer" } });
  assert.equal(one.total, 2);
  assert.deepEqual(one.open, ["src/forms/B.tsx"]);
});

test("a file of the component library is no place", () => {
  const files = { "src/components/ui/pager.tsx": form("Pager") };
  const given = repo({ files });
  const library = (file) => file.startsWith("src/components/ui/");
  assert.equal(rulePlacesFrom({ ...given, library }).rules[0].total, 7);
});

test("two components one file declares are told apart: each has its own places", () => {
  const read = readingFrom(
    {
      "src/dialogs.tsx": "export function Ask() {}\nexport function Tell() {}\n",
      "src/one.tsx": 'import { Ask, Tell } from "./dialogs";\n',
    },
    [],
  );
  const names = (name) => localNames("src/one.tsx", { file: "src/dialogs.tsx", name }, read);
  assert.deepEqual(names("Ask"), ["Ask"]);
  assert.deepEqual(names("Tell"), ["Tell"]);
});
