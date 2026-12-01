// The plan of record is held by a command: where the work stands, and whether a branch says which
// item of the plan it serves. Run with `node --test tools/plan_test.mjs`.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import {
  commitProblems,
  finished,
  parkedByGroup,
  planProblems,
  position,
  report,
  standing,
  trailers,
} from "./plan.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const real = () => JSON.parse(readFileSync(path.join(ROOT, "docs/plan/plan.json"), "utf8"));
// The plan of record as it stood on the day it was approved: stage 0 open, nothing started. The
// rules are tested from there, so they keep holding as the real plan moves on.
const fresh = () => {
  const plan = real();
  plan.stages.forEach((stage, index) => {
    stage.state = index === 0 ? "current" : "next";
    delete stage.closed;
    for (const item of stage.items) item.state = "todo";
  });
  return plan;
};
const copy = (change) => {
  const plan = fresh();
  change(plan);
  return plan;
};

// Every stage of the plan closed, each with its items done and its evidence written down.
const allClosed = () =>
  copy((plan) => {
    for (const stage of plan.stages) {
      stage.state = "done";
      stage.closed = { on: "2026-11-29", evidence: "each done-when line was shown by a command" };
      for (const item of stage.items) item.state = "done";
    }
  });

test("the plan of record has no problem: one stage is the current one, or every stage is closed", () => {
  const plan = real();
  assert.deepEqual(planProblems(plan), []);
  const currents = plan.stages.filter((stage) => stage.state === "current");
  if (finished(plan)) {
    assert.equal(currents.length, 0);
    assert.equal(position(plan).current, null);
  } else {
    assert.equal(currents.length, 1);
    assert.ok(position(plan).current.items.length > 0);
  }
});

test("a plan whose every stage is closed is finished, and that is in order", () => {
  const plan = allClosed();
  assert.equal(finished(plan), true);
  assert.deepEqual(planProblems(plan), []);
  const { current, beside, next } = position(plan);
  assert.equal(current, null);
  assert.deepEqual(beside, []);
  assert.equal(next, null);
  assert.equal(standing(plan), "every stage is closed");
  const page = report(plan, 0).join("\n");
  assert.match(page, /every stage is closed: the plan of record is finished/);
  assert.match(page, /off-plan/);
  assert.doesNotMatch(page, /open now/);
  // The plan that is still running says which stage is open, as before.
  assert.equal(finished(fresh()), false);
  assert.equal(standing(fresh()), "stage 0 open");
  assert.match(report(fresh(), 0).join("\n"), /open now: stage 0/);
});

test("a plan is not finished while one stage is not closed, and then one stage is the current one", () => {
  // Every stage closed but the last, which nobody opened: the rule of one current stage holds.
  const oneLeft = copy((plan) => {
    const closed = allClosed();
    plan.stages = closed.stages;
    const last = plan.stages.at(-1);
    last.state = "later";
    delete last.closed;
    for (const item of last.items) item.state = "todo";
  });
  assert.equal(finished(oneLeft), false);
  assert.match(planProblems(oneLeft).join("\n"), /no stage is current/);
  // A plan with no stage at all has finished nothing.
  const empty = copy((plan) => (plan.stages = []));
  assert.equal(finished(empty), false);
  assert.match(planProblems(empty).join("\n"), /no stage is current/);
  // A closed stage still needs its items done and its evidence, finished plan or not.
  const hollow = copy((plan) => {
    plan.stages = allClosed().stages;
    delete plan.stages.at(-1).closed;
  });
  assert.match(
    planProblems(hollow).join("\n"),
    /is done with no record of when and on what evidence/,
  );
});

test("once the plan is finished a branch still says what it serves: off the plan and why, or a closed item", () => {
  const plan = allClosed();
  const item = plan.stages.at(-1).items[0].id;
  assert.match(
    commitProblems(plan, ["feat: something nice"]).join("\n"),
    /no commit of this branch names an item of the plan/,
  );
  assert.deepEqual(commitProblems(plan, ["feat: x\n\nPlan: off-plan — the owner asked today"]), []);
  assert.deepEqual(commitProblems(plan, [`docs: the last stage closes\n\nPlan: ${item}`]), []);
  assert.match(
    commitProblems(plan, ["feat: x\n\nPlan: 99.9"]).join("\n"),
    /Plan: 99\.9 names no item of the plan/,
  );
});

test("a plan nobody approved, or with no way to say a stage is done, is a problem", () => {
  assert.match(
    planProblems(copy((plan) => delete plan.approved)).join("\n"),
    /no person approved this plan/,
  );
  assert.match(
    planProblems(copy((plan) => (plan.stages[1].done_when = []))).join("\n"),
    /stage 1 does not say when it is done/,
  );
});

test("work in a later stage before the current one closes is a problem, unless it runs beside it", () => {
  // Named by its id: the file lists stages in the order they closed, which is not their numbers'.
  const ahead = copy((plan) => {
    const stage = plan.stages.find((each) => each.id === 3);
    stage.items.find((item) => item.id === "3.1").state = "doing";
  });
  assert.match(planProblems(ahead).join("\n"), /item 3\.1 is doing while stage 0 is still open/);
  // Stage 2 runs beside stage 1: once stage 1 is the current one, work in stage 2 is in order.
  const beside = copy((plan) => {
    const [zero, one, two] = plan.stages;
    for (const item of zero.items) item.state = "done";
    zero.state = "done";
    zero.closed = { on: "2026-11-16", evidence: "make check green five times" };
    one.state = "current";
    two.items[0].state = "doing";
  });
  assert.deepEqual(planProblems(beside), []);
});

test("a stage is closed only with every item done and the evidence written down", () => {
  const early = copy((plan) => {
    plan.stages[0].state = "done";
    plan.stages[1].state = "current";
  });
  const found = planProblems(early).join("\n");
  assert.match(found, /stage 0 is done but item 0\.\d is not/);
  assert.match(found, /stage 0 is done with no record of when and on what evidence/);
});

test("two current stages, or none, is a problem", () => {
  assert.match(
    planProblems(copy((plan) => (plan.stages[1].state = "current"))).join("\n"),
    /2 stages are current/,
  );
  assert.match(
    planProblems(copy((plan) => (plan.stages[0].state = "next"))).join("\n"),
    /no stage is current/,
  );
});

test("something set aside names the stage it waits for", () => {
  const lost = copy((plan) => (plan.parked[0].stage = 42));
  assert.match(
    planProblems(lost).join("\n"),
    /set aside for stage 42, which the plan does not have/,
  );
});

test("what is set aside is shown by group, in the order the plan gives its groups", () => {
  const grouped = copy((plan) => {
    plan.parked_groups = [
      { id: "seam", name: "The seam" },
      { id: "small", name: "Small things" },
      { id: "empty", name: "Nothing here" },
    ];
    plan.parked = [
      { what: "one", stage: 0, why_not_now: "later", group: "small" },
      { what: "two", stage: 0, why_not_now: "later", group: "seam" },
      { what: "three", stage: 0, why_not_now: "later" },
      { what: "four", stage: 0, why_not_now: "later", group: "seam" },
    ];
  });
  assert.deepEqual(planProblems(grouped), []);
  assert.deepEqual(
    parkedByGroup(grouped).map((group) => [group.name, group.entries.map((entry) => entry.what)]),
    [
      ["The seam", ["two", "four"]],
      ["Small things", ["one"]],
      [null, ["three"]],
    ],
  );
  // A plan that names no groups shows what is set aside as one list, in its own order.
  const flat = copy((plan) => delete plan.parked_groups);
  assert.equal(parkedByGroup(flat).length, 1);
  assert.equal(parkedByGroup(flat)[0].entries.length, flat.parked.length);
});

test("something set aside in a group the plan does not have, or a group named twice, is a problem", () => {
  const lost = copy((plan) => {
    plan.parked_groups = [{ id: "seam", name: "The seam" }];
    plan.parked[0].group = "nowhere";
  });
  assert.match(
    planProblems(lost).join("\n"),
    /is set aside in the group nowhere, which the plan does not have/,
  );
  const twice = copy((plan) => {
    plan.parked_groups = [
      { id: "seam", name: "The seam" },
      { id: "seam", name: "Again" },
    ];
  });
  assert.match(
    planProblems(twice).join("\n"),
    /the group seam of what is set aside is named twice/,
  );
  const unnamed = copy((plan) => (plan.parked_groups = [{ id: "seam" }]));
  assert.match(planProblems(unnamed).join("\n"), /the group seam of what is set aside has no name/);
});

// Stage 19, item 19.3: what is set aside ends with an outcome, handed off or waiting on the owner,
// and what reopens it; a word that is neither is a problem, and the report counts what has none.
test("something set aside carries an outcome and what reopens it, or the report counts it as without", () => {
  const plan = copy((plan) => {
    plan.parked = [
      {
        what: "one",
        stage: 0,
        why_not_now: "later",
        outcome: "handed-off",
        outcome_note: "to the other repository",
        reopen_when: "it reports back",
      },
      {
        what: "two",
        stage: 0,
        why_not_now: "later",
        outcome: "waits-on-owner",
        outcome_note: "he would allow a sitting",
        reopen_when: "a repository asks for it",
      },
      { what: "three", stage: 0, why_not_now: "later" },
    ];
  });
  assert.deepEqual(planProblems(plan), []);
  const lines = report(plan, 0);
  assert.ok(
    lines.includes("set aside, not lost: 3 (2 with an outcome and what reopens it, 1 without)"),
    lines.join("\n"),
  );
  assert.ok(
    lines.some((line) =>
      line.includes(
        "one (later) — handed off: to the other repository; reopens when it reports back",
      ),
    ),
    lines.join("\n"),
  );
  assert.ok(
    lines.some((line) =>
      line.includes(
        "two (later) — waits on the owner: he would allow a sitting; reopens when a repository asks for it",
      ),
    ),
    lines.join("\n"),
  );
  // Every entry with an outcome: the report says the line the stage's third done-when asks for.
  const whole = copy((plan) => {
    plan.parked = [
      {
        what: "one",
        stage: 0,
        why_not_now: "later",
        outcome: "handed-off",
        outcome_note: "x",
        reopen_when: "y",
      },
    ];
  });
  assert.ok(
    report(whole, 0).includes(
      "set aside, not lost: 1 (each with a stage, an outcome and what reopens it)",
    ),
  );
  // A word that is no outcome, or an outcome with nothing that reopens it, is a problem.
  const wrong = copy((plan) => {
    plan.parked[0].outcome = "later";
    plan.parked[0].reopen_when = "y";
    plan.parked[1].outcome = "handed-off";
    plan.parked[1].outcome_note = "x";
    delete plan.parked[1].reopen_when;
  });
  const found = planProblems(wrong).join("\n");
  assert.match(
    found,
    /is set aside with the outcome later, which is neither handed-off nor waits-on-owner/,
  );
  assert.match(found, /is set aside as handed-off with nothing that says what reopens it/);
  // An outcome that says neither to whom nor what it waits on is a problem too.
  const unsaid = copy((plan) => {
    plan.parked[0].outcome = "handed-off";
    plan.parked[0].reopen_when = "y";
    plan.parked[0].outcome_note = " ";
    plan.parked[1].outcome = "constructor";
    plan.parked[1].reopen_when = "y";
  });
  const said = planProblems(unsaid).join("\n");
  assert.match(
    said,
    /is set aside as handed-off with nothing that says to whom or what it waits on/,
  );
  assert.match(
    said,
    /with the outcome constructor, which is neither handed-off nor waits-on-owner/,
  );
});

test("the plan of record: every entry set aside names a stage the plan has", () => {
  const plan = real();
  const ids = new Set(plan.stages.map((stage) => stage.id));
  for (const entry of plan.parked) assert.ok(ids.has(entry.stage), entry.what);
});

test("a commit's trailer is read from its last lines", () => {
  assert.deepEqual(trailers("fix: a thing\n\nBody.\n\nPlan: 0.1\nCo-Authored-By: someone"), [
    "0.1",
  ]);
  assert.deepEqual(trailers("fix: a thing\n\nPlan: off-plan — the owner asked for it"), [
    "off-plan — the owner asked for it",
  ]);
  assert.deepEqual(trailers("fix: a thing\n\nThe plan: nothing"), []);
});

test("a branch says which item it serves, or that it is off the plan and why", () => {
  const plan = real();
  const said = ["feat: the status command\n\nPlan: 0.2"];
  assert.deepEqual(commitProblems(plan, said), []);
  // No commit yet is not a problem: there is nothing to tie.
  assert.deepEqual(commitProblems(plan, []), []);
  assert.match(
    commitProblems(plan, ["feat: something nice"]).join("\n"),
    /no commit of this branch names an item of the plan/,
  );
  assert.match(
    commitProblems(plan, ["feat: x\n\nPlan: 9.9"]).join("\n"),
    /Plan: 9\.9 names no item of the plan/,
  );
  assert.match(
    commitProblems(plan, ["feat: x\n\nPlan: off-plan"]).join("\n"),
    /off-plan with no reason/,
  );
  assert.deepEqual(commitProblems(plan, ["feat: x\n\nPlan: off-plan — the owner asked today"]), []);
  // An item of a stage that is not open yet is named as such: the first such item of the plan of
  // record, whichever stage is open today. When the open stage is the last one, no stage of the
  // plan of record waits, so the case is read on a copy of it with one more stage at the end.
  const { open } = position(plan);
  const waits = (stage) =>
    stage.state !== "done" && !open.has(stage.id) && (stage.items ?? []).length > 0;
  const stageAfterTheLast = {
    id: 99,
    name: "A stage after the last",
    state: "later",
    parallel: [],
    items: [{ id: "99.1", what: "An item that waits", state: "todo" }],
    done_when: ["Something is shown by a command"],
    needs_owner: [],
  };
  const withOneWaiting = plan.stages.some(waits)
    ? plan
    : { ...plan, stages: [...plan.stages, stageAfterTheLast] };
  const later = withOneWaiting.stages.find(waits);
  const item = later.items[0].id;
  assert.match(
    commitProblems(withOneWaiting, [`feat: x\n\nPlan: ${item}`]).join("\n"),
    new RegExp(
      `Plan: ${item.replace(".", "\\.")} is an item of stage ${later.id}, which is not open`,
    ),
  );
});
