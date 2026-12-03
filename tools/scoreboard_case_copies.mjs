// The two copies of one case of a case run (item 26.4, docs/trials/stage-26-4-baseline-sheet.md;
// copies of docs/scoreboard/tasks/v2.json). Like the copies of a run of the sample app
// (tools/scoreboard_copies.mjs, whose helpers and removal this reuses), both are made at once, in new
// neutral folders directly under a trusted root, and which is which branch stays in the notes. A
// floor case lays one floor (repo-setup) and copies it, so both start the same; a real repository is
// cloned (git clone --local), its remote removed so nothing is pushed back, and the repository itself
// is only read. A case that uses a licensed registry gets the one licence line in each copy's .env,
// only when git ignores that file; the value is never printed, recorded or committed. Branch P runs
// the plugin at the tag of the run, kept in the notes, outside every copy.
import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";

import {
  RECORD,
  git,
  neutralName,
  removeCopies,
  rootsOf,
  run,
  snapshotLedgers,
  trustedRoot,
  untrusted,
} from "./scoreboard_copies.mjs";

const PLUGIN = "plugins/design-assembly";
const BUILDER = ["-c", "user.name=Builder", "-c", "user.email=builder@example.invalid"];

export const caseNotes = (notes, caseId) => path.join(notes, `case-${caseId}`);

const expandHome = (value, home) =>
  typeof value === "string" && (value === "~" || value.startsWith("~/"))
    ? path.join(home, value.slice(1))
    : value;

// How the copies of a case are made, as task set 2 says, with ~ read as the home folder.
export const caseSpec = (tasks, caseId, home) => {
  const copies = tasks?.copies ?? {};
  const given = copies.cases?.[caseId];
  if (!given) throw new Error(`task set 2 has no copies for case ${caseId}`);
  const spec = Object.fromEntries(
    Object.entries(given).map(([key, value]) => [key, expandHome(value, home)]),
  );
  const licence =
    given.licence === true
      ? { from: expandHome(copies.licence?.from, home), key: copies.licence?.key }
      : null;
  return { spec, licence, root: expandHome(copies.root, home), floor: copies.floor ?? null };
};

// The one line of the licence, read from its file; refused unless there is exactly one. No message
// carries the line.
const licenceLine = ({ from, key }) => {
  if (!from || !existsSync(from)) throw new Error(`the licence file ${from} is not there`);
  const lines = readFileSync(from, "utf8")
    .split(/\r?\n/)
    .filter((line) => line.startsWith(`${key}=`));
  if (lines.length === 0) throw new Error(`${from} has no ${key} line`);
  if (lines.length > 1) throw new Error(`${from} has ${lines.length} ${key} lines, not one`);
  return lines[0];
};
const placeLicence = (dir, line, key) => {
  const ignored = spawnSync("git", ["-C", dir, "check-ignore", "-q", ".env"]);
  if (ignored.status !== 0) {
    throw new Error(
      `${path.basename(dir)}: .env is not ignored by git, so the ${key} line is not written`,
    );
  }
  const file = path.join(dir, ".env");
  const before = existsSync(file) ? readFileSync(file, "utf8") : "";
  if (before.split(/\r?\n/).some((each) => each.startsWith(`${key}=`)))
    throw new Error(`${path.basename(dir)}: .env already holds a ${key} line`);
  const joint = before === "" || before.endsWith("\n") ? "" : "\n";
  writeFileSync(file, `${before}${joint}${line}\n`, { mode: 0o600 });
};

// The plugin at the tag, once per notes folder, outside every copy.
const pluginAt = (lab, tag, notes) => {
  const into = path.join(notes, `plugin-${tag}`);
  if (!existsSync(path.join(into, PLUGIN))) {
    mkdirSync(into, { recursive: true });
    const archive = spawnSync("git", ["-C", lab, "archive", "--format=tar", tag, PLUGIN], {
      maxBuffer: 1 << 30,
    });
    if (archive.status !== 0) throw new Error(`git archive ${tag} ${PLUGIN}: ${archive.stderr}`);
    run("tar", ["-x", "-C", into], { input: archive.stdout, encoding: "buffer" });
  }
  return path.join(into, PLUGIN);
};

const startRepository = (dir) => {
  run("git", ["init", "-q", "-b", "main", dir]);
  git(dir, "add", "-A");
  git(dir, ...BUILDER, "commit", "-q", "-m", "start");
  return git(dir, "rev-parse", "HEAD");
};

// One floor, laid in the first folder and copied to the second, so both start the same.
const layFloors = (dirs, floor) => {
  mkdirSync(dirs[0]);
  floor(dirs[0]);
  cpSync(dirs[0], dirs[1], { recursive: true, verbatimSymlinks: true });
  return dirs.map(startRepository);
};

// The real repository, cloned into each folder; the clone's remote goes so nothing is pushed back.
const cloneSource = (dirs, source) =>
  dirs.map((dir) => {
    run("git", ["clone", "--local", "--quiet", source, dir]);
    git(dir, "remote", "remove", "origin");
    return git(dir, "rev-parse", "HEAD");
  });

// A struck choice: what the plugin left, gone from branch C in a commit after the base.
const dropFromC = (dir, paths) => {
  if (!paths?.length) return;
  git(dir, "rm", "-r", "-q", "--ignore-unmatch", "--", ...paths);
  if (git(dir, "status", "--porcelain") === "") return;
  git(dir, ...BUILDER, "commit", "-q", "-m", "chore: remove design tooling");
};

const checkInputs = ({ tag, caseId, spec, notes, root, floor, untrustedRootOk }) => {
  if (!tag) throw new Error("--tag names the tag of the plugin measured");
  if (!caseId) throw new Error("--case names the case of the run");
  if (!notes) throw new Error("--notes names the run's notes folder, outside the copies");
  if (!existsSync(root) || !statSync(root).isDirectory())
    throw new Error(`${root} is not a folder`);
  if (untrusted(root) && !untrustedRootOk) {
    throw new Error(
      `${root} is not trusted by a headless builder: make the copies directly under ${trustedRoot()}, never in a temporary folder or a scratchpad`,
    );
  }
  const record = path.join(caseNotes(notes, caseId), RECORD);
  if (existsSync(record)) throw new Error(`${record} already names the copies of case ${caseId}`);
  if (spec.design_file && !existsSync(spec.design_file))
    throw new Error(`the design file ${spec.design_file} is not there`);
  if (spec.from === "floor" && typeof floor !== "function")
    throw new Error(`case ${caseId} lays a floor, and no floor is given`);
  if (spec.from === "clone" && !existsSync(path.join(spec.source ?? "", ".git")))
    throw new Error(`case ${caseId} clones ${spec.source}, which is not a repository`);
  if (!["floor", "clone"].includes(spec.from))
    throw new Error(`case ${caseId}: a copy comes from floor or clone, not ${spec.from}`);
  return record;
};

// Both copies of one case at once, in new neutral folders directly under `root`. The notes of the
// case keep which is which, the base each starts from, and where the plugin of branch P is.
export function prepareCaseCopies(options) {
  const { lab, tag, caseId, spec, licence = null, root, notes, floor } = options;
  const record = checkInputs(options);
  const line = spec.licence === true ? licenceLine(licence ?? {}) : null;
  const plugin = pluginAt(lab, tag, notes);
  const dirs = [];
  while (dirs.length < 2) {
    const dir = path.join(root, neutralName());
    if (!existsSync(dir) && !dirs.includes(dir)) dirs.push(dir);
  }
  let made;
  try {
    const bases = spec.from === "floor" ? layFloors(dirs, floor) : cloneSource(dirs, spec.source);
    made = ["P", "C"].map((branch, i) => ({
      branch,
      dir: dirs[i],
      base: bases[i],
      roots: rootsOf(dirs[i]),
    }));
    dropFromC(dirs[1], spec.drop_in_C);
    if (line) for (const dir of dirs) placeLicence(dir, line, licence.key);
  } catch (error) {
    // Half a pair is no pair: the folders this call made go, so no orphan stays under the root.
    for (const dir of dirs) rmSync(dir, { recursive: true, force: true });
    throw error;
  }
  mkdirSync(path.dirname(record), { recursive: true });
  const kept = {
    case: caseId,
    tag,
    root,
    plugin,
    ...(spec.source ? { source: spec.source } : {}),
    ...(spec.design_file ? { design_file: spec.design_file } : {}),
    licence: line !== null,
    made,
  };
  writeFileSync(record, `${JSON.stringify(kept, null, 2)}\n`);
  return made;
}

// The ledgers of the case's copy P as they stand when the build of a screen starts.
export function snapshotCase({ notes, caseId, screen }) {
  const record = path.join(caseNotes(notes ?? "", caseId), RECORD);
  if (!notes || !existsSync(record)) throw new Error(`no copies are recorded in ${record}`);
  if (!screen) throw new Error("--screen names the screen whose build starts");
  const { made } = JSON.parse(readFileSync(record, "utf8"));
  const p = made.find((copy) => copy.branch === "P");
  return snapshotLedgers(p.dir, path.join(caseNotes(notes, caseId), `ledgers-${screen}`));
}

// What the builders of the case asked, kept; then the case's copies go, and only those.
export const removeCaseCopies = ({ notes, caseId, into }) =>
  removeCopies({ notes: notes ? caseNotes(notes, caseId) : notes, into });

// The floor repo-setup lays, by the preset task set 2 names; the same words in every copy.
export const repoSetupFloor = (dir, floor) => (target) =>
  run("python3", [
    "-I",
    path.join(dir, "scripts/apply.py"),
    "--target",
    target,
    "--preset",
    floor.preset,
    "--level",
    floor.level,
    ...(floor.with?.length ? ["--with", floor.with.join(",")] : []),
    "--var",
    "project_name=workbench",
    "--var",
    "description=Workbench",
    "--var",
    "owner=Builder",
  ]);

// The newest repo-setup the machine has installed.
const newestRepoSetup = (home) => {
  const folder = path.join(home, ".claude/plugins/cache/repo-standards/repo-setup");
  const versions = existsSync(folder)
    ? readdirSync(folder).filter((v) => /^\d+(\.\d+)*$/.test(v))
    : [];
  if (versions.length === 0)
    throw new Error(`no repo-setup in ${folder}: name one with --repo-setup`);
  const parts = (v) => v.split(".").map(Number);
  const newer = (a, b) => {
    const [x, y] = [parts(a), parts(b)];
    for (let i = 0; i < Math.max(x.length, y.length); i += 1) {
      if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) - (y[i] ?? 0);
    }
    return 0;
  };
  return path.join(folder, versions.sort(newer).at(-1));
};

const option = (args, name, fallback) => {
  const at = args.indexOf(name);
  return at >= 0 && args[at + 1] !== undefined ? args[at + 1] : fallback;
};

// The command line of one case: --prepare, --snapshot or --remove with --case.
export const caseCommand = (flag, args, { lab, tasks, home }) => {
  const caseId = option(args, "--case", "");
  if (!(tasks?.cases ?? []).some((one) => one.id === caseId))
    throw new Error(`task set 2 has no case ${caseId}`);
  const notes = option(args, "--notes", "");
  if (flag === "--prepare") {
    const { spec, licence, root, floor } = caseSpec(tasks, caseId, home);
    const made = prepareCaseCopies({
      lab,
      tag: option(args, "--tag", ""),
      caseId,
      spec,
      licence,
      root: option(args, "--root", root),
      notes,
      floor:
        spec.from === "floor"
          ? repoSetupFloor(option(args, "--repo-setup", null) ?? newestRepoSetup(home), floor)
          : null,
    });
    return JSON.stringify(made, null, 2);
  }
  if (flag === "--snapshot") {
    const screen = option(args, "--screen", "");
    const own = tasks.cases.find((one) => one.id === caseId).screens.map((s) => s.id);
    if (!own.includes(screen)) throw new Error(`${screen} is not a screen of case ${caseId}`);
    return snapshotCase({ notes, caseId, screen }).join("\n");
  }
  const asked = removeCaseCopies({ notes, caseId, into: option(args, "--into", "") });
  return `${asked.length} file(s) the builders of case ${caseId} wrote, kept; its copies are removed`;
};
