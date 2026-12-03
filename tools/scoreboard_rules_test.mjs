// The scoreboard of spec 0022, definition 4 and thresholds 5 (item 26.4): the consistency measures
// counted per case, the rules that judge them (each-case-at-most, cases-accepted-first-time-not-fewer)
// and the scope of the screen thresholds (choice 7a). Run with `node --test tools/scoreboard_rules_test.mjs`.
import assert from "node:assert/strict";
import { test } from "node:test";

import { judge, thresholdProblems } from "./scoreboard.mjs";
import { definition, realThresholds, thresholds, verdictOf } from "./scoreboard_fixtures.mjs";

// ---- definition 4 and thresholds 5: the consistency measures, per case (item 26.4) ----

// Five cases, a to e; e has no decider (choice 7a), so its screens have no owner's verdict.
const caseRun = () => {
  const ids = ["a", "b", "c", "d", "e"];
  return {
    cases: ids.map((id) => ({
      id,
      decider: id === "e" ? "none" : "owner",
      P: { D1: 0, D2: 0, D3: 0 },
      C: { D1: 1, D2: 1, D3: 3 },
    })),
    screens: ids.flatMap((id, n) =>
      [1, 2].map((k) => ({
        id: `${id}-${k}`,
        order: n * 2 + k,
        case: id,
        P:
          id === "e"
            ? Object.fromEntries(
                ["M1", "deviation", "M2", "M3-wrong", "M4", "new-tokens"].map((cell) => [
                  cell,
                  { not_measured: "ca e không người quyết (7a)" },
                ]),
              )
            : { M1: 0, deviation: 0, M2: 0, "M3-wrong": 0, M4: 1, "new-tokens": 100 },
        C:
          id === "e"
            ? Object.fromEntries(
                ["deviation", "M2", "M4", "new-tokens"].map((cell) => [
                  cell,
                  { not_measured: "ca e không người quyết (7a)" },
                ]),
              )
            : { deviation: 2, M2: 1, M4: 2, "new-tokens": 90 },
      })),
    ),
  };
};

test("D1, D2, D3: branch P zero in every case lives; one case above zero dies, and C is not judged", () => {
  const book = realThresholds();
  const verdicts = judge(book, caseRun());
  for (const id of ["one-need-one-component", "screens-on-their-template", "values-from-tokens"]) {
    assert.equal(verdictOf(verdicts, id).verdict, "sống", `${id}: ${verdictOf(verdicts, id).why}`);
  }
  // Case e, with no decider, is judged on the consistency measures too (choice 7a).
  const e = caseRun();
  e.cases[4].P.D3 = 1;
  const dead = verdictOf(judge(book, e), "values-from-tokens");
  assert.equal(dead.verdict, "chết");
  assert.match(dead.why, /ca e 1/);
  const open = caseRun();
  open.cases[1].P.D2 = { not_measured: "không đọc được tệp của màn" };
  const unmeasured = verdictOf(judge(book, open), "screens-on-their-template");
  assert.equal(unmeasured.verdict, "not-measured");
  assert.match(unmeasured.why, /ca b P: không đọc được tệp của màn/);
  assert.equal(
    verdictOf(judge(book, { screens: caseRun().screens }), "one-need-one-component").verdict,
    "not-measured",
  );
});

test("choice 7a: the screen thresholds judge only the cases with a decider, so case e leaves them measured", () => {
  const verdicts = judge(realThresholds(), caseRun());
  for (const v of verdicts) assert.equal(v.verdict, "sống", `${v.id}: ${v.why}`);
  // A book with no such scope reads every screen, and case e is then not measured.
  const plain = realThresholds();
  delete plain.scope;
  assert.equal(verdictOf(judge(plain, caseRun()), "words-per-screen").verdict, "not-measured");
});

test("choice 5a: first-time takes added up over the cases with a decider, each case written beside", () => {
  const run = caseRun();
  // P is taken at once on 6 of the 8 screens of a to d: case b takes none, and still the sum lives.
  run.screens
    .filter((s) => s.case === "b")
    .forEach((s) => {
      s.P.M2 = 1;
    });
  const v = verdictOf(judge(realThresholds(), run), "accepted-first-time");
  assert.equal(v.verdict, "sống", v.why);
  assert.match(v.why, /P nhận ngay 6 trên 8 màn/);
  assert.match(v.why, /ca b: P 0\/2, C 0\/2/);
  run.screens
    .filter((s) => s.case === "c")
    .forEach((s) => {
      s.P.M2 = 1;
    });
  assert.equal(verdictOf(judge(realThresholds(), run), "accepted-first-time").verdict, "chết");
});

test("a rule per case judges a measure counted per case, and a rule per screen does not", () => {
  const book = thresholds();
  book.thresholds.find((t) => t.id === "silent-decisions").rule.type = "each-case-at-most";
  assert.match(
    thresholdProblems(book, definition()).join("\n"),
    /silent-decisions: each-case-at-most judges a measure counted per case, and M1 is counted per screen/,
  );
  const other = thresholds();
  other.thresholds.find((t) => t.id === "values-from-tokens").rule.type = "each-screen-at-most";
  assert.match(
    thresholdProblems(other, definition()).join("\n"),
    /values-from-tokens: each-screen-at-most judges a measure counted per screen, and D3 is counted per case/,
  );
  const unsettled = thresholds();
  delete unsettled.scope.settled;
  assert.match(
    thresholdProblems(unsettled, definition()).join("\n"),
    /scope is settled with no words/,
  );
  const odd = thresholds();
  odd.scope.screens = "some-cases";
  assert.match(
    thresholdProblems(odd, definition()).join("\n"),
    /scope: screens is cases-with-decider/,
  );
});
