// Every file of the setup is written by a command (spec 0030, criteria 3, 5, 6 and 7): no step of a
// setup skill writes by hand; a registry and the linters' ignores are written by init; the setup's
// commit carries its tree, and status reads it; the guard holds while the setup is open, and
// init --abandon is the way out; no answer is written in the owner's name. Every repository is a
// fixture in a temporary folder; the network is unreachable.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { env, execPath } from "node:process";
import { after, test } from "node:test";

import { withoutLengths } from "../scripts/lengths.mjs";
import { cleanup as cleanupFamily } from "./helpers/core-family.mjs";
import { cleanupFoundation } from "./helpers/foundation-repo.mjs";
import {
  CHECK,
  cleanupFixed,
  commitOf,
  GIT_ENV,
  gitOf,
  init,
  PLUGIN,
  pretty,
  put,
  run,
  SAMPLES,
  SCRIPTS,
  sourceOf,
  text,
  twoClones,
} from "./helpers/fixed-result.mjs";
import { own } from "./helpers/guided-repo.mjs";
import { sampleFloor, withFloorFont } from "./helpers/setup-floor-26-8.mjs";

after(cleanupFixed);
after(cleanupFoundation);
after(cleanupFamily);

// ---- 6. no step of a setup skill writes by hand -------------------------------------------------

const SKILLS = ["init", "new", "adopt", "upgrade", "bring-in", "decide"];
// What the setup lays and only its commands write.
const LAID =
  /design\/|blueprint|stylesheet|index\.css|rules page|\.claude\/|components\.json|eslint|oxlint|prettier|lint config|decisions\.yaml|ledger|kinds? of screen/i;
const NEGATED = /\b(never|not|no one|nobody|don't|cannot|no)\b/i;
// A sentence that tells the session to write, change or delete a file itself.
const BY_HAND =
  /\bby hand\b|\byou (write|add|edit|change|delete|remove)\b|^(write|add|edit|change|delete|remove|set)\b|\boffer to (write|add|edit|change)\b|\b(write|add) (one|it|them) with\b/i;

test("no step of a setup skill writes by hand", () => {
  const found = [];
  for (const name of SKILLS) {
    const page = readFileSync(path.join(PLUGIN, "skills", name, "SKILL.md"), "utf8");
    const sentences = page
      .replace(/```[\s\S]*?```/g, " ")
      .split(/\n\s*\n/)
      .flatMap((block) => block.replace(/\s+/g, " ").split(/(?<=[.:;])\s+|\s+-\s+|^\d+\.\s+/));
    for (const raw of sentences) {
      const sentence = raw.replace(/^[-*\d.\s]+|\*\*/g, "").trim();
      if (BY_HAND.test(sentence) && LAID.test(sentence) && !NEGATED.test(sentence)) {
        found.push(`${name}: ${sentence}`);
      }
    }
  }
  assert.deepEqual(found, []);
});

// ---- 7. a registry and the linters' ignores are written by the command ---------------------------

const REGISTRY = "@reui=https://reui.io/r/{name}.json";

test("a registry and the linters' ignores are written by the command", () => {
  const dir = withFloorFont(sampleFloor());
  put(dir, "components.json", own("components.json"));
  put(dir, ".oxlintrc.json", pretty({ rules: {} }));
  put(dir, ".prettierignore", "dist/\n");
  const args = ["--starter", "--registry", REGISTRY, "--registry-key", "@reui=REUI_LICENSE_KEY"];
  const draft = init(dir, [...args, "--dry-run", "--json"]);
  assert.notEqual(draft.status, 2, draft.stderr);
  const promised = JSON.parse(draft.stdout).files.map((file) => file.path);
  for (const file of ["components.json", ".oxlintrc.json", ".prettierignore"]) {
    assert.ok(promised.includes(file), `${file} is not in the draft: ${promised.join(", ")}`);
  }
  assert.notEqual(init(dir, args).status, 2);
  const settings = JSON.parse(text(dir, "components.json"));
  assert.deepEqual(settings.registries["@reui"], {
    url: "https://reui.io/r/{name}.json",
    headers: { Authorization: "Bearer ${REUI_LICENSE_KEY}" },
  });
  assert.ok(
    JSON.parse(text(dir, ".oxlintrc.json")).ignorePatterns.includes("tools/design-assembly/**"),
  );
  assert.match(text(dir, ".prettierignore"), /^tools\/design-assembly\/$/m);
  // A value that looks like a key is refused, and never printed.
  const secret = "sk_live_0123456789abcdef";
  const refused = init(dir, [
    "--starter",
    "--registry",
    REGISTRY,
    "--registry-key",
    `@reui=${secret}`,
  ]);
  assert.equal(refused.status, 2);
  assert.ok(!`${refused.stdout}${refused.stderr}`.includes(secret), "the value was printed");
});

// ---- 5. the setup commit carries its tree, and status reads it -----------------------------------

const status = (dir) => run("status.mjs", ["--target", dir, "--json"]);

test("the setup commit carries its tree and status reads it", () => {
  const sample = SAMPLES["an empty floor, no one there"];
  const [onBranch, detached] = twoClones(sourceOf(sample), sample.prepare);
  assert.notEqual(init(onBranch, ["--starter", ...CHECK, "--finish"]).status, 2);
  const made = commitOf(onBranch);
  assert.match(made.message, new RegExp(`^Design-Assembly-Tree: ${made.tree}$`, "m"));
  assert.match(made.message, /^Design-Assembly-Start: main$/m);
  const kept = JSON.parse(status(onBranch).stdout);
  assert.equal(kept.setup.state, "kept");
  assert.match(run("status.mjs", ["--target", onBranch]).stdout, /^setup: kept/m);
  // The lengths block taken out, the commit amended: the setup is changed after it.
  put(onBranch, "src/index.css", withoutLengths(text(onBranch, "src/index.css")));
  const git = gitOf(onBranch);
  assert.equal(git("commit", "-a", "--amend", "--no-edit").status, 0);
  const changed = run("status.mjs", ["--target", onBranch]);
  assert.match(changed.stdout, /^setup: changed after the setup: .*src\/index\.css/m);
  assert.equal(JSON.parse(status(onBranch).stdout).setup.state, "changed");

  const base = gitOf(detached)("rev-parse", "HEAD").stdout.trim();
  assert.equal(gitOf(detached)("checkout", "--quiet", "--detach").status, 0);
  assert.notEqual(init(detached, ["--starter", ...CHECK, "--finish"]).status, 2);
  assert.match(
    commitOf(detached).message,
    new RegExp(`^Design-Assembly-Start: detached at ${base.slice(0, 12)}$`, "m"),
  );
});

// ---- 6. the guard holds while the setup is open --------------------------------------------------

const GUARD = path.join(SCRIPTS, "setup-guard.mjs");
// The hook as Claude Code calls it: the input on stdin, the reason on stderr with 2.
function hook(dir, input) {
  return spawnSync(execPath, [GUARD, "--hook"], {
    encoding: "utf8",
    input: JSON.stringify({ cwd: dir, ...input }),
    env: { ...env, ...GIT_ENV },
  });
}
const bash = (command) => ({ tool_name: "Bash", tool_input: { command } });
const edit = (dir, tool = "Edit") => ({
  tool_name: tool,
  tool_input: { file_path: path.join(dir, "src/pages/List.tsx") },
});
// What the guard refuses while the setup is open.
const REFUSED_OPEN = (dir) => [
  edit(dir),
  edit(dir, "Write"),
  bash("git commit -m 'chore: by hand'"),
  bash("git reset --hard"),
  bash("git checkout -b mine"),
  bash("cat > design/waiting/x.json"),
];
const LET = [
  bash(`node ${path.join(SCRIPTS, "init.mjs")} --finish`),
  bash(`node ${path.join(SCRIPTS, "decide.mjs")} --target .`),
];

function refusedAll(dir, inputs) {
  for (const input of inputs) {
    const said = hook(dir, input);
    assert.equal(said.status, 2, `${JSON.stringify(input)} was let through`);
    assert.match(said.stderr, /init(\.mjs)? --abandon/, said.stderr);
  }
}
function letAll(dir, inputs) {
  for (const input of inputs) {
    const said = hook(dir, input);
    assert.equal(said.status, 0, `${JSON.stringify(input)}: ${said.stderr}`);
  }
}

test("the guard holds while the setup is open, and the way out puts every file back", () => {
  const sample = SAMPLES["an empty floor, no one there"];
  const dir = sourceOf(sample);
  const git = gitOf(dir);
  // A file changed before the setup, and a file git ignores that the setup merges into.
  put(dir, "README.md", "# A product\n");
  put(dir, ".gitignore", `${text(dir, ".gitignore")}.claude/settings.json\n`);
  assert.equal(git("add", "README.md", ".gitignore").status, 0);
  assert.equal(git("commit", "-qm", "chore: a readme, and the settings ignored").status, 0);
  put(dir, "README.md", "changed before the setup\n");
  const settings = pretty({ env: { KEEP: "1" } });
  put(dir, ".claude/settings.json", settings);
  const tracked = text(dir, "src/index.css");
  assert.notEqual(init(dir, ["--starter", ...CHECK]).status, 2);
  assert.notEqual(text(dir, ".claude/settings.json"), settings, "the setup merged nothing");
  refusedAll(dir, REFUSED_OPEN(dir));
  letAll(dir, LET);
  for (const input of REFUSED_OPEN(dir)) {
    assert.match(hook(dir, input).stderr, /init\.mjs|decide\.mjs/);
  }
  // The way out.
  const preview = init(dir, ["--abandon", "--dry-run"]);
  assert.equal(preview.status, 0, preview.stderr);
  assert.notEqual(text(dir, "src/index.css"), tracked, "the preview changed a file");
  const out = init(dir, ["--abandon"]);
  assert.equal(out.status, 0, out.stderr);
  assert.match(out.stdout, /src\/index\.css/);
  assert.match(out.stdout, /README\.md/);
  letAll(dir, [...REFUSED_OPEN(dir), ...LET]);
  assert.equal(text(dir, "src/index.css"), tracked);
  assert.equal(text(dir, "README.md"), "changed before the setup\n");
  assert.equal(text(dir, ".claude/settings.json"), settings);
  assert.equal(existsSync(path.join(dir, "design/blueprint.json")), false);
  assert.equal(git("status", "--porcelain").stdout, " M README.md\n");
});

test("the guard after the setup's commit, over a later commit, and on a stale journal", () => {
  const sample = SAMPLES["an empty floor, no one there"];
  const [mine, stale] = twoClones(sourceOf(sample), sample.prepare);
  assert.notEqual(init(mine, ["--starter", ...CHECK, "--finish"]).status, 2);
  refusedAll(mine, [bash("git commit --amend --no-edit")]);
  letAll(mine, [edit(mine)]);
  put(mine, "notes.md", "a later change\n");
  const git = gitOf(mine);
  assert.equal(git("add", "notes.md").status, 0);
  assert.equal(git("commit", "-qm", "docs: a later change").status, 0);
  letAll(mine, [bash("git commit --amend --no-edit"), edit(mine)]);

  // A journal opened on a commit that is no longer HEAD: stale, and nothing is refused.
  assert.notEqual(init(stale, ["--starter", ...CHECK]).status, 2);
  const other = gitOf(stale);
  assert.equal(other("stash", "push", "--include-untracked", "--quiet").status, 0);
  put(stale, "notes.md", "moved on\n");
  assert.equal(other("add", "notes.md").status, 0);
  assert.equal(other("commit", "-qm", "docs: moved on").status, 0);
  letAll(stale, [...REFUSED_OPEN(stale), ...LET]);
  assert.match(
    run("status.mjs", ["--target", stale]).stdout,
    /setup journal is stale: init --abandon clears it/,
  );
});

test("init --abandon after the commit: back to the branch it started on, or one commit that undoes it", () => {
  const sample = SAMPLES["an empty floor, no one there"];
  const [ownBranch, shared] = twoClones(sourceOf(sample), sample.prepare);
  // The setup made a branch of its own: back to main, the setup's branch kept.
  assert.notEqual(init(ownBranch, ["--starter", ...CHECK, "--finish"]).status, 2);
  const setupCommit = gitOf(ownBranch)("rev-parse", "HEAD").stdout.trim();
  const back = init(ownBranch, ["--abandon"]);
  assert.equal(back.status, 0, back.stderr);
  assert.equal(gitOf(ownBranch)("rev-parse", "--abbrev-ref", "HEAD").stdout.trim(), "main");
  assert.equal(
    gitOf(ownBranch)("rev-parse", "design-assembly/setup").stdout.trim(),
    setupCommit,
    "the setup's branch was not kept",
  );

  // The setup's commit on the branch it started on: one commit that undoes it.
  const git = gitOf(shared);
  assert.equal(git("checkout", "--quiet", "-b", "work").status, 0);
  const base = git("rev-parse", "HEAD^{tree}").stdout.trim();
  assert.notEqual(init(shared, ["--starter", ...CHECK, "--finish"]).status, 2);
  const made = git("rev-parse", "HEAD").stdout.trim();
  const undone = init(shared, ["--abandon"]);
  assert.equal(undone.status, 0, undone.stderr);
  assert.equal(git("rev-list", "--count", "main..HEAD").stdout.trim(), "2");
  assert.equal(git("rev-parse", "HEAD^").stdout.trim(), made);
  assert.equal(git("rev-parse", "HEAD^{tree}").stdout.trim(), base);
  assert.match(
    git("log", "-1", "--format=%B").stdout,
    new RegExp(`^Design-Assembly-Abandoned: ${made}$`, "m"),
  );
  assert.match(run("status.mjs", ["--target", shared]).stdout, /^setup: abandoned/m);
});

// ---- 7. no answer is written in the owner's name ------------------------------------------------

// Every entry of design/ and .claude/rules/ that carries the owner's word, as `file: key`.
function ownersWords(dir) {
  const found = [];
  const walk = (folder) => {
    const full = path.join(dir, folder);
    if (!existsSync(full)) return;
    for (const name of readdirSync(full)) {
      const file = `${folder}/${name}`;
      if (statSync(path.join(dir, file)).isDirectory()) walk(file);
      else {
        const said = readFileSync(path.join(dir, file), "utf8");
        for (const pattern of [
          /"answered"/g,
          /"confirmed"/g,
          /"source":\s*"user"/g,
          /chủ repo chọn/g,
        ]) {
          for (const match of said.match(pattern) ?? []) found.push(`${file}: ${match}`);
        }
      }
    }
  };
  walk("design");
  walk(".claude/rules");
  return found.sort();
}

test("no answer is written in the owner's name", () => {
  for (const [name, sample] of Object.entries(SAMPLES).filter(([, each]) => !each.person)) {
    const dir = sample.source();
    sample.prepare(dir);
    const before = ownersWords(dir);
    const ran = init(dir, ["--starter"]);
    assert.notEqual(ran.status, 2, `${name}: ${ran.stderr}`);
    assert.deepEqual(ownersWords(dir), before, name);
  }
});
