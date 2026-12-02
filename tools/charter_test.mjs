import assert from "node:assert/strict";
import { test } from "node:test";

import {
  FIRST_SPEC_UNDER_CHARTER,
  FIRST_STAGE_UNDER_CHARTER,
  fitProblems,
  idsOf,
} from "./charter.mjs";

const CHARTER = [
  "## Goals",
  "",
  "| Mã  | Mục tiêu | Chỉ số |",
  "| --- | -------- | ------ |",
  "| G1  | Nhận ngay | K2 |",
  "| G2  | Ít xuất hiện | K1 |",
  "",
  "## Principles",
  "",
  "**N1. Người quyết, máy kiểm.** Tự chọn rồi khai hơn hỏi trước.",
  "",
  "**N2. Điều đã quyết thì tuân thủ tuyệt đối.**",
].join("\n");

const spec = (number, body) => ({
  file: `wiki/specs/${String(number).padStart(4, "0")}-a-spec.md`,
  number,
  text: body,
});
const fit = (words) =>
  `## Intent\n\nSomething.\n\n## Charter fit\n\n${words}\n\n## Plan\n\nSteps.\n`;
const stage = (id, serves) => ({
  id,
  name: "A stage",
  ...(serves === undefined ? {} : { serves }),
});

test("reads the goals and the principles the charter names", () => {
  // Act
  const ids = idsOf(CHARTER);

  // Assert
  assert.deepEqual(ids.goals, ["G1", "G2"]);
  assert.deepEqual(ids.principles, ["N1", "N2"]);
});

test("says nothing when a new spec and a new stage name what the charter has", () => {
  // Arrange
  const specs = [spec(FIRST_SPEC_UNDER_CHARTER, fit("Serves G1 by N2; goes against none."))];
  const plan = { stages: [stage(FIRST_STAGE_UNDER_CHARTER, ["G2"])] };

  // Act
  const problems = fitProblems({ charter: CHARTER, specs, plan });

  // Assert
  assert.deepEqual(problems, []);
});

test("leaves a spec and a stage from before the charter alone", () => {
  // Arrange
  const specs = [spec(FIRST_SPEC_UNDER_CHARTER - 1, "## Intent\n\nOld.\n")];
  const plan = { stages: [stage(FIRST_STAGE_UNDER_CHARTER - 1)] };

  // Act
  const problems = fitProblems({ charter: CHARTER, specs, plan });

  // Assert
  assert.deepEqual(problems, []);
});

test("names a new spec that has no charter fit section", () => {
  // Arrange
  const specs = [
    spec(FIRST_SPEC_UNDER_CHARTER, "## Intent\n\nNew, and silent about the charter.\n"),
  ];

  // Act
  const problems = fitProblems({ charter: CHARTER, specs, plan: { stages: [] } });

  // Assert
  assert.equal(problems.length, 1);
  assert.match(problems[0], /0025-a-spec\.md has no section "## Charter fit"/);
});

test("names a charter fit section that points at nothing of the charter", () => {
  // Arrange
  const specs = [spec(FIRST_SPEC_UNDER_CHARTER, fit("It is a good idea."))];

  // Act
  const problems = fitProblems({ charter: CHARTER, specs, plan: { stages: [] } });

  // Assert
  assert.equal(problems.length, 1);
  assert.match(problems[0], /names no goal or principle of the charter/);
});

test("names a goal or a principle the charter does not have", () => {
  // Arrange
  const specs = [spec(FIRST_SPEC_UNDER_CHARTER, fit("Serves G1 and G9, by N7."))];

  // Act
  const problems = fitProblems({ charter: CHARTER, specs, plan: { stages: [] } });

  // Assert
  assert.equal(problems.length, 1);
  assert.match(problems[0], /names G9, N7, which the charter does not have/);
});

test("reads only the charter fit section, not the sections after it", () => {
  // Arrange: the only known id sits in a later section
  const body = "## Charter fit\n\nNothing named here.\n\n## Plan\n\nG1 is mentioned too late.\n";
  const specs = [spec(FIRST_SPEC_UNDER_CHARTER, body)];

  // Act
  const problems = fitProblems({ charter: CHARTER, specs, plan: { stages: [] } });

  // Assert
  assert.equal(problems.length, 1);
  assert.match(problems[0], /names no goal or principle/);
});

test("names a new stage that serves no goal, or a goal the charter does not have", () => {
  // Arrange
  const plan = {
    stages: [
      stage(FIRST_STAGE_UNDER_CHARTER),
      stage(FIRST_STAGE_UNDER_CHARTER + 1, []),
      stage(FIRST_STAGE_UNDER_CHARTER + 2, ["G1", "G7"]),
      stage(FIRST_STAGE_UNDER_CHARTER + 3, ["N1"]),
    ],
  };

  // Act
  const problems = fitProblems({ charter: CHARTER, specs: [], plan });

  // Assert
  assert.equal(problems.length, 4);
  assert.match(problems[0], /stage 26 does not say which goal of the charter it serves/);
  assert.match(problems[1], /stage 27 does not say which goal/);
  assert.match(problems[2], /stage 28 serves G7, which the charter does not have/);
  assert.match(problems[3], /stage 29 serves N1, which the charter does not have/);
});

test("says the charter is missing, and stops there", () => {
  // Act
  const problems = fitProblems({ charter: null, specs: [], plan: { stages: [] } });

  // Assert
  assert.deepEqual(problems, ["wiki/charter.md is missing: nothing can be held against it"]);
});

test("says a charter that names no goal or no principle cannot be followed", () => {
  // Act
  const problems = fitProblems({
    charter: "## Goals\n\nNone yet.\n",
    specs: [],
    plan: { stages: [] },
  });

  // Assert
  assert.deepEqual(problems, [
    "wiki/charter.md names no goal (a table row | G1 | …)",
    "wiki/charter.md names no principle (a paragraph **N1. …**)",
  ]);
});
