// What the tests of spec 0030 share (the setup has a fixed result): the sample repositories its
// criteria name, each made once and cloned twice, the calls of the setup's commands on a fixed
// day, and what git says of the commit the setup made. Every repository is a fixture in a
// temporary folder; the network is unreachable, and the clock reads the day the test names.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { env, execPath } from "node:process";
import { fileURLToPath } from "node:url";

import { withoutLengths } from "../../scripts/lengths.mjs";
import { withoutBlock } from "../../templates/tools/design-assembly/theme.mjs";
import { own } from "./guided-repo.mjs";
import { SAMPLE } from "./saved-design-sample.mjs";
import { savedFile } from "./saved-design-writer.mjs";
import { KINDS } from "./init-repo.mjs";
import { sampleFloor, withFloorFont } from "./setup-floor-26-8.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const PLUGIN = path.resolve(HERE, "../..");
export const SCRIPTS = path.join(PLUGIN, "scripts");
const NO_NETWORK = path.join(HERE, "no-network.mjs");
const FIXED_DAY = path.join(HERE, "fixed-day.mjs");
export const DAY = "2026-12-06";
export const OWNER = "Owner Name";
// The repository's check the samples answer with: it passes, and reads nothing of the network.
export const CHECK = ["--check", "node -e 0"];
// The twelve inputs of the setup, in the order the draft and the commit say them (spec 0030).
export const INPUT_KEYS = [
  "plugin",
  "base",
  "route",
  "person",
  "skills",
  "servers",
  "design-file",
  "registry",
  "check",
  "default-branch",
  "on",
  "answers",
];

const made = [];
export const cleanupFixed = () => {
  made.forEach((dir) => rmSync(dir, { recursive: true, force: true }));
  made.length = 0;
};
export const scratch = (name) => {
  const dir = mkdtempSync(path.join(tmpdir(), `design-fixed-${name}-`));
  made.push(dir);
  return dir;
};
export const put = (dir, file, content) => {
  mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  writeFileSync(path.join(dir, file), content);
};
export const text = (dir, file) => readFileSync(path.join(dir, file), "utf8");
export const pretty = (data) => `${JSON.stringify(data, null, 2)}\n`;

// Git as the tests run it, with a configuration of their own: nothing of the person's is read.
const gitConfig = () => {
  const file = path.join(scratch("git"), "config");
  writeFileSync(file, "[user]\n\tname = Test\n\temail = test@example.invalid\n");
  return file;
};
export const GIT_ENV = { GIT_CONFIG_GLOBAL: gitConfig(), GIT_CONFIG_NOSYSTEM: "1" };
export const gitOf =
  (dir) =>
  (...args) =>
    spawnSync("git", ["-C", dir, ...args], { encoding: "utf8", env: { ...env, ...GIT_ENV } });

// A script of the plugin on a fixed day (noon there, or the instant given), the network
// unreachable. `more` is added to the environment.
export function run(script, args, { day = DAY, instant = null, more = {}, input = "" } = {}) {
  return spawnSync(
    execPath,
    ["--import", NO_NETWORK, "--import", FIXED_DAY, path.join(SCRIPTS, script), ...args],
    {
      encoding: "utf8",
      input,
      env: {
        ...env,
        ...GIT_ENV,
        DESIGN_ASSEMBLY_TEST_DAY: day,
        ...(instant ? { DESIGN_ASSEMBLY_TEST_INSTANT: instant } : {}),
        DESIGN_ASSEMBLY_CORES: path.join(scratch("cores"), "cores.json"),
        ...more,
      },
    },
  );
}
export const init = (dir, args, options) =>
  run("init.mjs", ["--target", dir, "--on", DAY, ...args], options);
export const json = (ran) => {
  assert.notEqual(ran.status, 2, ran.stderr);
  return JSON.parse(ran.stdout);
};

// A folder made a git repository on main, in one commit.
export function committed(dir, branch = "main") {
  const git = gitOf(dir);
  for (const args of [
    ["init", "-b", branch],
    ["add", "-A"],
    ["commit", "-m", "chore: the repository before the setup"],
  ]) {
    const done = git(...args);
    assert.equal(done.status, 0, done.stderr);
  }
  return git;
}

// Two clones of one repository, in folders of different names, each with what git does not keep
// (the installed packages) laid again by `prepare`.
export function twoClones(source, prepare = () => {}) {
  return ["first", "second"].map((name) => {
    const dir = path.join(scratch(`clone-${name}`), `copy-${name}`);
    const cloned = spawnSync("git", ["clone", "--quiet", source, dir], {
      encoding: "utf8",
      env: { ...env, ...GIT_ENV },
    });
    assert.equal(cloned.status, 0, cloned.stderr);
    prepare(dir);
    return dir;
  });
}

// A workspace whose library keeps the one stylesheet every application draws with, with a colour
// of its own, as the CRM does.
export const SHARED = "packages/ui/src/styles/globals.css";
export function brandedWorkspace() {
  const dir = scratch("workspace");
  const files = {
    "package.json": pretty({ name: "suite", private: true, workspaces: ["apps/*", "packages/*"] }),
    "apps/app/package.json": pretty({ name: "app", private: true }),
    "apps/app/components.json": pretty({
      tailwind: { css: "../../packages/ui/src/styles/globals.css" },
      aliases: { components: "@/components", ui: "@suite/ui/components" },
    }),
    "apps/app/src/routes/index.tsx": "export function Home() {\n  return <main />;\n}\n",
    "packages/ui/package.json": pretty({ name: "@suite/ui", private: true }),
    "packages/ui/components.json": pretty({
      tailwind: { css: "src/styles/globals.css" },
      aliases: { components: "@/components", ui: "@/components/ui" },
    }),
    [SHARED]: withoutLengths(withoutBlock(own("src/index.css"))).replace(
      /(:root \{[^}]*?--primary: )[^;]+;/,
      "$1#0246ff;",
    ),
    "packages/ui/src/components/ui/button.tsx": own("src/components/ui/button.tsx"),
  };
  for (const [file, content] of Object.entries(files)) put(dir, file, content);
  return dir;
}

// The five sample repositories of criterion 1, each as a source to clone, the calls that set it up
// and what git does not keep that each copy lays again.
export const SAMPLES = {
  "an empty floor, a person there": {
    source: () => sampleFloor(),
    prepare: withFloorFont,
    person: true,
  },
  "an empty floor, no one there": {
    source: () => sampleFloor(),
    prepare: withFloorFont,
    person: false,
  },
  "a floor with a design file": {
    source: () => {
      const dir = sampleFloor();
      put(dir, "design/brand.fig", savedFile(SAMPLE));
      return dir;
    },
    prepare: withFloorFont,
    person: false,
  },
  "the root of a workspace with values of its own": {
    source: brandedWorkspace,
    prepare: () => {},
    person: false,
  },
  "a repository on an older plugin": {
    source: () => KINDS.older(),
    prepare: () => {},
    person: false,
  },
};

// A sample as a repository to clone: its files, then its one commit.
export function sourceOf(sample) {
  const dir = sample.source();
  sample.prepare(dir);
  committed(dir);
  return dir;
}

// The setup of a sample on one copy, the way its route goes: with no one there one call; with a
// person there the run, the owner's answers to every card from a file the test wrote, and the
// commit. Gives the draft, and the files the answers wrote.
export function setUpCopy(dir, sample, extra = [], options = {}) {
  const person = sample.person ? [] : ["--starter"];
  const draft = init(dir, [...person, ...CHECK, ...extra, "--dry-run", "--json"], options);
  assert.notEqual(draft.status, 2, draft.stderr);
  if (!sample.person) {
    const ran = init(dir, [...person, ...CHECK, ...extra, "--finish"], options);
    assert.notEqual(ran.status, 2, ran.stderr);
    return { draft: JSON.parse(draft.stdout), answered: [] };
  }
  const ran = init(dir, [...CHECK, ...extra], options);
  assert.notEqual(ran.status, 2, ran.stderr);
  const sheet = json(run("decide.mjs", ["--target", dir, "--json"], options));
  const cards = [...sheet.questions, ...sheet.elsewhere].map((card) => card.id);
  const answers = path.join(scratch("answers"), "answers.txt");
  writeFileSync(answers, cards.map((id) => `${id} giữ\n`).join(""));
  const decided = run(
    "decide.mjs",
    ["--target", dir, "--answers", answers, "--by", OWNER, "--on", DAY, "--json"],
    options,
  );
  assert.notEqual(decided.status, 2, decided.stderr);
  const finished = init(dir, ["--finish"], options);
  assert.notEqual(finished.status, 2, finished.stderr);
  return {
    draft: JSON.parse(draft.stdout),
    answered: (JSON.parse(decided.stdout).files ?? []).map((file) => file.path),
  };
}

// What git says of the commit at HEAD: its tree, its message, its parent and its branch.
export function commitOf(dir) {
  const git = gitOf(dir);
  const said = (...args) => git(...args).stdout.trim();
  return {
    tree: said("rev-parse", "HEAD^{tree}"),
    message: git("log", "-1", "--format=%B").stdout,
    parent: said("rev-parse", "HEAD^"),
    branch: said("rev-parse", "--abbrev-ref", "HEAD"),
    files: said("show", "--name-only", "--format=", "HEAD").split("\n").filter(Boolean).sort(),
  };
}
