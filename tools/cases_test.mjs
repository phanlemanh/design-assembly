import { test } from "node:test";
import assert from "node:assert/strict";
import { AXES, caseProblems, coverage, realFamilies } from "./cases.mjs";

const floorCase = (over = {}) => ({
  id: "a",
  kind: "throwaway",
  route: "new",
  axes: {
    stage: "new",
    foundation: "floor",
    components: "floor",
    frames: "none",
    builder: "claude-code",
    decider: "owner",
  },
  ...over,
});

const realCase = (over = {}) => ({
  id: "c",
  kind: "real",
  repository: "crm-onehub",
  family: "onehub",
  read_only: true,
  copy: "git clone --local into a folder of its own under ~/dev",
  route: "adopt",
  axes: {
    stage: "running-no-ledger",
    foundation: "repo-code",
    components: "repo-library",
    frames: "repo-code",
    builder: "delivery-loop",
    decider: "owner",
  },
  ...over,
});

test("a set with a throwaway case and a real case read on a copy has no problem", () => {
  // Arrange
  const set = { version: 1, cases: [floorCase(), realCase()] };

  // Act
  const found = caseProblems(set);

  // Assert
  assert.deepEqual(found, []);
});

test("a case missing an axis, or with a value the axis does not have, is named", () => {
  const broken = floorCase();
  delete broken.axes.decider;
  broken.axes.builder = "cursor";

  const found = caseProblems({ version: 1, cases: [broken] });

  assert.ok(found.some((line) => line.includes("case a") && line.includes("decider")));
  assert.ok(found.some((line) => line.includes("case a") && line.includes("cursor")));
});

test("two cases with one id are named", () => {
  const found = caseProblems({ version: 1, cases: [floorCase(), floorCase()] });

  assert.ok(found.some((line) => line.includes("twice")));
});

test("a real repository that is not read only, or has no copy, is named", () => {
  const found = caseProblems({
    version: 1,
    cases: [realCase({ read_only: false }), realCase({ id: "d", copy: "" })],
  });

  assert.ok(found.some((line) => line.includes("case c") && line.includes("read only")));
  assert.ok(found.some((line) => line.includes("case d") && line.includes("copy")));
});

test("a route that does not fit the repository's stage is named", () => {
  const found = caseProblems({
    version: 1,
    cases: [floorCase({ route: "adopt" }), realCase({ id: "d", route: "upgrade" })],
  });

  assert.ok(found.some((line) => line.includes("case a") && line.includes("adopt")));
  assert.ok(found.some((line) => line.includes("case d") && line.includes("upgrade")));
});

test("the starter route is the one where no one decides", () => {
  const found = caseProblems({
    version: 1,
    cases: [floorCase({ route: "starter" })],
  });

  assert.ok(found.some((line) => line.includes("starter") && line.includes("no one")));
});

test("a value the repository's stage cannot have is named: a new repository has no ledger", () => {
  const found = caseProblems({
    version: 1,
    cases: [floorCase({ axes: { ...floorCase().axes, foundation: "ledger" } })],
  });

  assert.ok(found.some((line) => line.includes("case a") && line.includes("ledger")));
});

test("pairs no repository can have are not counted as gaps", () => {
  const { pairs } = coverage({ version: 1, cases: [floorCase()] });

  assert.ok(!pairs.uncovered.includes("stage=new with foundation=ledger"));
  assert.ok(pairs.uncovered.includes("stage=new with foundation=design-file"));
});

test("coverage names every axis value no case reaches, and counts value pairs", () => {
  const set = { version: 1, cases: [floorCase(), realCase()] };

  const { missing, pairs } = coverage(set);

  assert.ok(missing.stage.includes("ledger-older"));
  assert.ok(!missing.stage.includes("new"));
  const axisPairs = (Object.keys(AXES).length * (Object.keys(AXES).length - 1)) / 2;
  assert.equal(pairs.covered, 2 * axisPairs);
  assert.ok(pairs.total > pairs.covered);
  assert.equal(pairs.uncovered.length, pairs.total - pairs.covered);
});

test("real repositories are grouped by family, so one family alone shows", () => {
  const set = {
    version: 1,
    cases: [floorCase(), realCase(), realCase({ id: "d", repository: "onehub-inventory" })],
  };

  const families = realFamilies(set);

  assert.deepEqual(families, { onehub: ["crm-onehub", "onehub-inventory"] });
});
