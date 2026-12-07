// A pull request as the hosting service holds it and as continuous integration checks it out, for
// the tests of the signed layer's base branch (spec 0031, item 28.2): the remote with its HEAD on
// the default branch and the merge commit of `feat` into the base under refs/pull/1/merge; the
// checkout the action makes (the merge commit, detached, no origin/HEAD, at depth 1 or with every
// branch fetched); and the decision sheet read there with GITHUB_BASE_REF set or not.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { env } from "node:process";

import { commitAll, git, sheet } from "./signed-repo.mjs";

// The repository of the run, as the hosting service names it (GITHUB_REPOSITORY), and the end of
// the remote's address.
export const REPOSITORY = "acme/shop";

export const run = (...args) => {
  const ran = spawnSync("git", args, { encoding: "utf8" });
  assert.equal(ran.status, 0, `git ${args.join(" ")}: ${ran.stderr}`);
  return ran.stdout;
};

// Pull requests made in the folder `scratch`.
export function pullRequests(scratch) {
  let folders = 0;
  const folder = (name) => path.join(scratch, `${name}-${(folders += 1)}`);

  // The remote: its HEAD on `head`, the pull request of `from` into `base` merged.
  function hosted(dir, { head, base = head, from = "feat" }) {
    if (git(dir, "status", "--porcelain").trim() !== "") commitAll(dir, "the branch as pushed");
    const bare = path.join(folder("host"), `${REPOSITORY}.git`);
    mkdirSync(path.dirname(bare), { recursive: true });
    run("clone", "--quiet", "--bare", dir, bare);
    run("-C", bare, "symbolic-ref", "HEAD", `refs/heads/${head}`);
    const merging = folder("merging");
    run("clone", "--quiet", bare, merging);
    run("-C", merging, "checkout", "--quiet", base);
    const who = ["-c", "user.name=Host", "-c", "user.email=host@example.com"];
    run("-C", merging, ...who, "merge", "--quiet", "--no-ff", "--no-edit", `origin/${from}`);
    run("-C", merging, "push", "--quiet", "origin", "HEAD:refs/pull/1/merge");
    return bare;
  }

  // The checkout of continuous integration, at depth 1 or with every branch and every tag fetched
  // first (fetch-depth 0); for a pull request its merge commit, for a push the branch `pushed`.
  function checkoutOf(bare, { full, pushed = null }) {
    const dir = folder(`${pushed ? "push" : "ci"}-${full ? "full" : "depth-1"}`);
    run("init", "--quiet", dir);
    run("-C", dir, "remote", "add", "origin", `file://${bare}`);
    const fetch = ["-C", dir, "fetch", "--quiet", "--no-tags"];
    if (full)
      run(...fetch, "origin", "+refs/heads/*:refs/remotes/origin/*", "+refs/tags/*:refs/tags/*");
    const ref = pushed ? `refs/remotes/origin/${pushed}` : "refs/remotes/pull/1/merge";
    const from = pushed ? `refs/heads/${pushed}` : "refs/pull/1/merge";
    run(...fetch, ...(full ? [] : ["--depth=1"]), "origin", `+${from}:${ref}`);
    run("-C", dir, "checkout", "--quiet", "--force", ref);
    return dir;
  }
  const pullRequest = (bare, { full }) => checkoutOf(bare, { full });
  const pushOf = (bare, pushed, { full }) => checkoutOf(bare, { full, pushed });
  const checkouts = (bare) => ({
    "at depth 1": pullRequest(bare, { full: false }),
    "in full": pullRequest(bare, { full: true }),
  });

  return { checkouts, folder, hosted, pullRequest, pushOf };
}

// The variables the hosting service sets for a run, as a run of a pull request into `baseRef` sets
// them, or, with `pushed`, as a run of a push of that branch does; with neither, a run on a person's
// machine, outside continuous integration.
function runOf(baseRef, pushed) {
  const none = {
    GITHUB_ACTIONS: undefined,
    GITHUB_BASE_REF: undefined,
    GITHUB_EVENT_NAME: undefined,
    GITHUB_EVENT_PATH: undefined,
    GITHUB_REF: undefined,
    GITHUB_REPOSITORY: REPOSITORY,
  };
  if (pushed !== null && pushed !== undefined) {
    return {
      ...none,
      GITHUB_ACTIONS: "true",
      GITHUB_EVENT_NAME: "push",
      GITHUB_REF: `refs/heads/${pushed}`,
    };
  }
  if (baseRef === null || baseRef === undefined) return none;
  return {
    ...none,
    GITHUB_ACTIONS: "true",
    GITHUB_BASE_REF: baseRef,
    GITHUB_EVENT_NAME: "pull_request",
    GITHUB_REF: "refs/pull/1/merge",
  };
}

// A check read with the run's variables set (undefined: not set), and the process's own put back.
function inRun(read, dir, set) {
  const before = Object.fromEntries(Object.keys(set).map((name) => [name, env[name]]));
  const put = (values) => {
    for (const [name, value] of Object.entries(values)) {
      if (value === undefined) delete env[name];
      else env[name] = value;
    }
  };
  put(set);
  try {
    return read(dir);
  } finally {
    put(before);
  }
}

// The decision sheet of a checkout of continuous integration, with GITHUB_BASE_REF as the hosting
// service sets it for a pull request into `baseRef` (null: a person's machine), and
// GITHUB_REPOSITORY; with `pushed`, as the run of a push of that branch.
export const ciSheet = (dir, baseRef, { pushed = null } = {}) =>
  inRun(sheet, dir, runOf(baseRef, pushed));
// The decision sheet as a run of continuous integration of the event `event` reads it, on `ref`,
// with no GITHUB_BASE_REF, and the event's file at `eventPath` where one is given.
export const eventSheet = (dir, { event, ref, eventPath }) =>
  inRun(sheet, dir, {
    ...runOf(null, null),
    GITHUB_ACTIONS: "true",
    GITHUB_EVENT_NAME: event,
    GITHUB_REF: ref,
    GITHUB_EVENT_PATH: eventPath,
  });
