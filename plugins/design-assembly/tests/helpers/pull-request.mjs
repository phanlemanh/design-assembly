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

  // The remote: its HEAD on `head`, the pull request of `feat` into `base` merged.
  function hosted(dir, { head, base = head }) {
    if (git(dir, "status", "--porcelain").trim() !== "") commitAll(dir, "the branch as pushed");
    const bare = path.join(folder("host"), `${REPOSITORY}.git`);
    mkdirSync(path.dirname(bare), { recursive: true });
    run("clone", "--quiet", "--bare", dir, bare);
    run("-C", bare, "symbolic-ref", "HEAD", `refs/heads/${head}`);
    const merging = folder("merging");
    run("clone", "--quiet", bare, merging);
    run("-C", merging, "checkout", "--quiet", base);
    const who = ["-c", "user.name=Host", "-c", "user.email=host@example.com"];
    run("-C", merging, ...who, "merge", "--quiet", "--no-ff", "--no-edit", "origin/feat");
    run("-C", merging, "push", "--quiet", "origin", "HEAD:refs/pull/1/merge");
    return bare;
  }

  // The checkout of continuous integration, at depth 1 or with every branch fetched first.
  function pullRequest(bare, { full }) {
    const dir = folder(full ? "ci-full" : "ci-depth-1");
    run("init", "--quiet", dir);
    run("-C", dir, "remote", "add", "origin", `file://${bare}`);
    const fetch = ["-C", dir, "fetch", "--quiet", "--no-tags"];
    if (full) run(...fetch, "origin", "+refs/heads/*:refs/remotes/origin/*");
    const merge = "+refs/pull/1/merge:refs/remotes/pull/1/merge";
    run(...fetch, ...(full ? [] : ["--depth=1"]), "origin", merge);
    run("-C", dir, "checkout", "--quiet", "--force", "refs/remotes/pull/1/merge");
    return dir;
  }
  const checkouts = (bare) => ({
    "at depth 1": pullRequest(bare, { full: false }),
    "in full": pullRequest(bare, { full: true }),
  });

  return { checkouts, folder, hosted, pullRequest };
}

// The decision sheet of a checkout of continuous integration, with GITHUB_BASE_REF as the hosting
// service sets it for a pull request into `baseRef` (null: not set), and GITHUB_REPOSITORY.
export function ciSheet(dir, baseRef) {
  const before = { GITHUB_BASE_REF: env.GITHUB_BASE_REF, GITHUB_REPOSITORY: env.GITHUB_REPOSITORY };
  if (baseRef === null) delete env.GITHUB_BASE_REF;
  else env.GITHUB_BASE_REF = baseRef;
  env.GITHUB_REPOSITORY = REPOSITORY;
  try {
    return sheet(dir);
  } finally {
    for (const [name, value] of Object.entries(before)) {
      if (value === undefined) delete env[name];
      else env[name] = value;
    }
  }
}
