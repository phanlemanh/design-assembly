// The two copies of one case of a case run (item 26.4, docs/trials/stage-26-4-baseline-sheet.md;
// copies of docs/scoreboard/tasks/v2.json). Like the copies of a run of the sample app
// (tools/scoreboard_copies.mjs, whose helpers and removal this reuses), both are made at once, in new
// neutral folders directly under a trusted root, and which is which branch stays in the notes. A
// floor case lays one floor (repo-setup) and copies it, so both start the same; a real repository is
// cloned (git clone --local), its remote removed so nothing is pushed back, and the repository itself
// is only read, at the commit the case set read. A case that uses a licensed registry gets the one
// licence line in each copy's .env, only when git ignores that file; the value is never printed,
// recorded or committed, and the builders' settings deny reading it. Branch P runs the plugin at the
// tag of the run, kept beside the notes (<notes>-plugin), outside every copy and outside the notes.
import { spawnSync } from "node:child_process";
import {
  chmodSync,
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import path from "node:path";

import { readCaseFile } from "./scoreboard_case_file.mjs";
import {
  RECORD,
  deletionBlock,
  git,
  markCopy,
  neutralName,
  removeCopies,
  rootsOf,
  run,
  snapshotLedgers,
  trustedRoot,
  untrusted,
} from "./scoreboard_copies.mjs";
import { countSilent, parseRange } from "./scoreboard_count.mjs";

const PLUGIN = "plugins/design-assembly";
const BUILDER = ["-c", "user.name=Builder", "-c", "user.email=builder@example.invalid"];
// The model and the flags of every build, the same on both branches, as in the second run.
const MODEL = "claude-opus-5-5";
const TOOLS = "Bash,Skill,Agent,Read,Edit,Write,Glob,Grep";
// A copy is a folder Claude Code has not trusted, so it ignores the permissions.allow of the copy's own
// .claude/settings.json (parked entry 31). Trusting a folder is the owner's answer to Claude Code's
// trust dialog, kept in his ~/.claude.json: the tool does not give that answer for him. A build needs
// no trust: --allowedTools gives it the tools above, and its deny list comes from --settings, a file
// the trust warning does not name.
// What a builder may not read: the copy's .env, which holds the licence line. Bash rules match the
// start of a command only, so they narrow the door; --remove refusing a leaked value closes it.
const DENY = [
  "Read(./.env)",
  "Read(./.env.*)",
  "Edit(./.env)",
  "Bash(cat .env*)",
  "Bash(head .env*)",
  "Bash(tail .env*)",
  "Bash(less .env*)",
  "Bash(grep * .env*)",
  // Builders of other copies run on the same machine at the same time: a builder stops no process by
  // name (pkill -f "playwright test" stopped another session's run in the baseline, item 26.6).
  "Bash(pkill *)",
  "Bash(killall *)",
  // The owner's containers share the machine: in the 26.6 re-run builders ran tests against his
  // crm_test and started Postgres under the real repository's container names. The runner starts a
  // temporary database per copy and hands its address in the environment (item 26.7 run sheet).
  "Bash(docker *)",
  "Bash(make db-*)",
  "Bash(bun run db:*)",
  // A copy has no remote, so nothing is pushed back; GitHub is the owner's all the same. In the 27.4
  // trial both CRM setup sessions ran gh repo view on his real repository to learn its default branch:
  // read-only, but nothing stopped them (review of PR 303).
  "Bash(gh *)",
  "Bash(git push*)",
  "Bash(git remote add*)",
  "Bash(git remote set-url*)",
  // A copy has no remote, but ls-remote and fetch take a URL too. In the 27.4 re-run CRM's P2 ran
  // git ls-remote --symref origin HEAD, which failed only for want of a remote (review of PR 305).
  // Nothing a session needs goes through them: the plugin's node scripts call git themselves, and
  // Bash rules do not reach those calls.
  "Bash(git ls-remote*)",
  "Bash(git fetch*)",
];
// Twin floor copies share one port, since their tree is one: their checks run one after the other.
const TWIN_CHECKS =
  "the two copies share one port: run their checks one after the other, never at the same time";
// Every design-assembly plugin on the machine but the run's own, which branch P gets by --plugin-dir
// from beside the notes. A builder found and ran a stale one twice: in the machine's cache (26.6
// re-run), then in the marketplace clone, listed with find and run with node (26.7 re-run). What the
// rules hold, by Claude Code's permissions page (code.claude.com/docs/en/permissions):
// - Read(...) is a gitignore pattern (~/ the home, // the root of the disk). It holds the Read, Grep
//   and Glob tools, and the Bash commands Claude Code reads as reading a file (cat, head, tail, sed;
//   ls and Glob of the cache were refused in the 26.7 re-run). It does not hold find, grep -r run
//   inside the folder, or a script (node, python) that opens the files itself. The whole plugin
//   store is denied: a builder loads no plugin from it, since --setting-sources project,local skips
//   the owner's settings and the copy's own plugins are turned off (builderSettings), so no skill
//   of a builder reads a file there; branch P's plugin comes by --plugin-dir from beside the notes.
// - Bash(...) with * matches any text, spaces included, so Bash(*<folder>*) refuses every command
//   whose text names the folder: find ~/.claude/plugins …, node <folder>/scripts/decide.mjs. A
//   command line is split at &&, ;, | and read inside $(…); bash -c '…' is not opened. ~ and $HOME
//   are not said to be expanded before the match, so a folder under the home is named twice: by its
//   whole path, and by its path from the home (dev/design-assembly), which ~/… and $HOME/… also hold.
// - Neither refuses a command that reaches a folder without naming it: find from ~ or /, cd one step
//   at a time, a relative path, a variable, a script written to a file first. Only Claude Code's
//   sandbox closes that at the system level, and it cuts the network the builds install with, so
//   the run does not turn it on; the runner's notes say whether a builder went there.
const STALE_PLUGIN = ["Read(~/.claude/plugins/**)", "Bash(*.claude/plugins*)"];
const PLUGIN_STORE = ".claude/plugins";
// The port the floor's browser check serves the built app on (repo-setup's playwright.config.ts):
// one per copy, so copies of several cases run their checks side by side (item 26.6). Ports are
// handed out above FIRST_PORT, none twice in one notes folder.
const FLOOR_PORT = 4173;
const FIRST_PORT = 41730;
const PLAYWRIGHT_CONFIG = "playwright.config.ts";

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
  // The mode of writeFileSync holds only for a new file: a .env the copy had keeps its own.
  chmodSync(file, 0o600);
};

// Beside the notes, never in them: what a builder is pointed at (the plugin, its settings, an empty
// list of cores) must not lead it to the notes, which say which copy is which branch.
const besideNotes = (notes) => `${path.resolve(notes)}-plugin`;
// The plugin at the tag, once per notes folder, outside every copy.
const pluginAt = (lab, tag, notes) => {
  const into = path.join(besideNotes(notes), tag);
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

// The owner's keys of a repository that turned on the signed layer (spec 0031): design/owner-keys
// and its signature, beside each design/ folder the plugin uses. A copy carries none (choice M9): its
// main branch then holds no key, so it runs the default layer, and nobody writes keys for a copy
// thrown away. They go in the commit the copy starts from, never on the branch a builder works on.
const OWNER_KEYS = /(^|\/)design\/owner-keys(\.sig)?$/;
// Read with -z, so a path outside ASCII comes as it is, never quoted (review of PR 312).
const ownerKeysIn = (dir) =>
  git(dir, "ls-files", "-z")
    .split("\0")
    .filter((file) => OWNER_KEYS.test(file));

const startRepository = (dir) => {
  run("git", ["init", "-q", "-b", "main", dir]);
  git(dir, "add", "-A");
  const keys = ownerKeysIn(dir);
  if (keys.length > 0) git(dir, "rm", "-q", "-f", "--", ...keys);
  git(dir, ...BUILDER, "commit", "-q", "-m", "start");
  return git(dir, "rev-parse", "HEAD");
};

// A clone's keys go in one commit on top of the commit the case set read, dated as that commit, so
// both copies start from one base: the base every count of a build reads from.
const withoutOwnerKeys = (dir) => {
  const keys = ownerKeysIn(dir);
  if (keys.length === 0) return git(dir, "rev-parse", "HEAD");
  const day = git(dir, "show", "-s", "--format=%cI", "HEAD");
  git(dir, "rm", "-q", "--", ...keys);
  const done = spawnSync(
    "git",
    ["-C", dir, ...BUILDER, "commit", "-q", "-m", "chore: the copy carries no keys of the owner"],
    { encoding: "utf8", env: { ...process.env, GIT_AUTHOR_DATE: day, GIT_COMMITTER_DATE: day } },
  );
  if (done.status !== 0) throw new Error(`git commit: ${done.stderr}`);
  return git(dir, "rev-parse", "HEAD");
};

// The ports the copies of a notes folder already serve on, from the records of its cases.
const portsTaken = (notes) => {
  if (!existsSync(notes)) return new Set();
  return new Set(
    readdirSync(notes)
      .map((name) => path.join(notes, name, RECORD))
      .filter((file) => existsSync(file))
      .flatMap((file) => JSON.parse(readFileSync(file, "utf8")).made ?? [])
      .map((copy) => copy.port)
      .filter(Number.isInteger),
  );
};
// Whether nothing on the machine serves on a port now: a run of another notes folder may hold it.
// Asked of a child process, since the copies are laid synchronously.
const portFree = (port) =>
  spawnSync(
    process.execPath,
    [
      "-e",
      `const s=require("node:net").createServer();s.once("error",()=>process.exit(1));s.listen(${port},"127.0.0.1",()=>s.close(()=>process.exit(0)));`,
    ],
    { stdio: "ignore" },
  ).status === 0;
// The floor's fixed port, made the copy's own before its first commit; null when the floor has no
// browser check on that port.
const ownPort = (dir, port) => {
  const file = path.join(dir, PLAYWRIGHT_CONFIG);
  if (!existsSync(file)) return null;
  const text = readFileSync(file, "utf8");
  const fixed = new RegExp(`\\b${FLOOR_PORT}\\b`, "g");
  if (!fixed.test(text)) return null;
  writeFileSync(file, text.replace(fixed, String(port)));
  return port;
};

// One floor, laid in the first folder and copied to the second, so both start the same but for the
// port each serves its browser check on. Twin copies (a setup trial, item 27.4) start from one commit:
// the first is committed with its port, then copied whole, git and all, so both have one base and one
// tree, and their checks run one after the other.
const layFloors = (dirs, floor, notes, twin = false) => {
  mkdirSync(dirs[0]);
  floor(dirs[0]);
  const taken = portsTaken(notes);
  let next = FIRST_PORT;
  const freePort = () => {
    while (taken.has(next) || !portFree(next)) next += 1;
    taken.add(next);
    return next;
  };
  if (twin) {
    const port = ownPort(dirs[0], freePort());
    const base = startRepository(dirs[0]);
    cpSync(dirs[0], dirs[1], { recursive: true, verbatimSymlinks: true });
    return { bases: [base, base], ports: [port, port] };
  }
  cpSync(dirs[0], dirs[1], { recursive: true, verbatimSymlinks: true });
  const ports = dirs.map((dir) => ownPort(dir, freePort()));
  return { bases: dirs.map(startRepository), ports };
};

// The real repository, cloned into each folder at the commit pinned; the clone's remote goes so
// nothing is pushed back. Gives the commit read and each copy's base, without the owner's keys.
const cloneSource = (dirs, source, commit) => {
  const read = dirs.map((dir) => {
    run("git", ["clone", "--local", "--quiet", source, dir]);
    git(dir, "remote", "remove", "origin");
    if (commit) {
      const known = spawnSync("git", ["-C", dir, "cat-file", "-e", `${commit}^{commit}`]);
      if (known.status !== 0) throw new Error(`${source} has no commit ${commit}`);
      git(dir, "reset", "-q", "--hard", commit);
    }
    return git(dir, "rev-parse", "HEAD");
  });
  return { read: read[0], bases: dirs.map(withoutOwnerKeys), ports: [] };
};

// A struck choice: what the plugin left, gone from branch C in a commit after the base.
const dropFromC = (dir, paths) => {
  if (!paths?.length) return;
  git(dir, "rm", "-r", "-q", "--ignore-unmatch", "--", ...paths);
  if (git(dir, "status", "--porcelain") === "") return;
  git(dir, ...BUILDER, "commit", "-q", "-m", "chore: remove design tooling");
};

const checkInputs = ({ tag, caseId, spec, notes, root, floor, untrustedRootOk, home }) => {
  if (!tag) throw new Error("--tag names the tag of the plugin measured");
  if (!caseId) throw new Error("--case names the case of the run");
  if (!notes) throw new Error("--notes names the run's notes folder, outside the copies");
  if (!existsSync(root) || !statSync(root).isDirectory())
    throw new Error(`${root} is not a folder`);
  if (untrusted(root, home) && !untrustedRootOk) {
    throw new Error(
      `${root} is not trusted by a headless builder: make the copies directly under ${trustedRoot(home)}, never in a temporary folder or a scratchpad`,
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

// The lab's checkouts: its main one and every worktree of it, wherever it is kept, and the lab
// itself. Each holds the plugin at another version.
const labCheckouts = (lab) => {
  const listed = spawnSync("git", ["-C", lab, "worktree", "list", "--porcelain"], {
    encoding: "utf8",
  });
  const trees =
    listed.status === 0
      ? listed.stdout
          .split("\n")
          .filter((line) => line.startsWith("worktree "))
          .map((line) => line.slice("worktree ".length))
          .map((dir) => (existsSync(dir) ? realpathSync(dir) : dir))
      : [];
  const all = [...trees, path.resolve(lab)];
  const inside = (dir, other) => dir !== other && dir.startsWith(`${other}${path.sep}`);
  return [...new Set(all)].filter((dir) => !all.some((other) => inside(dir, other)));
};
// The plugin of other runs, each beside its own notes (<notes>-plugin/<tag>), and of other tags
// beside this run's.
const otherRunPlugins = (notes, own) => {
  const parent = path.dirname(besideNotes(notes));
  if (!existsSync(parent)) return [];
  return readdirSync(parent, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name.endsWith("-plugin"))
    .flatMap((entry) =>
      readdirSync(path.join(parent, entry.name)).map((tag) => path.join(parent, entry.name, tag)),
    )
    .filter((dir) => existsSync(path.join(dir, PLUGIN)) && path.join(dir, PLUGIN) !== own);
};
// The texts a Bash rule looks for: the folder's whole path, and its path from the home when it lies
// there (~/dev/design-assembly and $HOME/dev/design-assembly both hold dev/design-assembly).
const folderTexts = (dir, home) => {
  const fromHome = path.relative(home, dir);
  const under = fromHome !== "" && !fromHome.startsWith("..") && !path.isAbsolute(fromHome);
  return under ? [dir, fromHome] : [dir];
};
const folderRules = (dir, home) => [
  `Read(/${dir}/**)`,
  ...folderTexts(dir, home).map((text) => `Bash(*${text}*)`),
];
// The rules that keep a builder off every plugin but the run's own; refused when they would keep it
// off its own too.
const stalePluginRules = ({ lab, notes, tag, home }) => {
  const own = path.join(besideNotes(notes), tag, PLUGIN);
  const folders = [...labCheckouts(lab), ...otherRunPlugins(notes, own)];
  const texts = folders.flatMap((dir) => folderTexts(dir, home));
  for (const dir of [PLUGIN_STORE, ...texts]) {
    if (own.includes(dir)) {
      throw new Error(
        `the run's own plugin ${own} lies under ${dir}, which the builders' settings deny: keep the notes outside it`,
      );
    }
  }
  return [...STALE_PLUGIN, ...folders.flatMap((dir) => folderRules(dir, home))];
};

// The settings every builder of the case runs with, on both branches: no reading .env, and each
// plugin the copies turn on turned off, so the branches differ by the plugin of branch P alone.
export const builderSettings = (dirs, stale = STALE_PLUGIN) => {
  // The copy's own settings and its local ones: both sources a builder reads.
  const on = dirs.flatMap((dir) =>
    [".claude/settings.json", ".claude/settings.local.json"].flatMap((name) => {
      const file = path.join(dir, name);
      if (!existsSync(file)) return [];
      const given = JSON.parse(readFileSync(file, "utf8")).enabledPlugins ?? {};
      return Object.keys(given).filter((plugin) => given[plugin] === true);
    }),
  );
  return {
    enabledPlugins: Object.fromEntries([...new Set(on)].sort().map((name) => [name, false])),
    permissions: { deny: [...DENY, ...stale] },
  };
};
const writeBuilderFiles = (notes, caseId, dirs, stale) => {
  const beside = besideNotes(notes);
  mkdirSync(beside, { recursive: true });
  const settings = path.join(beside, `builder-settings-${caseId}.json`);
  writeFileSync(settings, `${JSON.stringify(builderSettings(dirs, stale), null, 2)}\n`);
  // An empty list of cores, so no build reads or writes the machine's own (as in the second run).
  const cores = path.join(beside, "cores-empty.json");
  if (!existsSync(cores)) writeFileSync(cores, "");
  return { settings, cores };
};

// Both copies of one case at once, in new neutral folders directly under `root`. The notes of the
// case keep which is which, the base each starts from, and where the plugin of branch P is. Twin
// copies are a setup trial's (item 27.4): both run the plugin, as P1 and P2, from one base commit,
// and nothing is struck from either.
export function prepareCaseCopies(options) {
  const { lab, tag, caseId, spec, licence = null, root, notes, floor, home = homedir() } = options;
  const twin = options.twin === true;
  const branches = twin ? ["P1", "P2"] : ["P", "C"];
  const record = checkInputs(options);
  const line = spec.licence === true ? licenceLine(licence ?? {}) : null;
  const stale = stalePluginRules({ lab, notes, tag, home });
  const plugin = pluginAt(lab, tag, notes);
  const dirs = [];
  while (dirs.length < 2) {
    const dir = path.join(root, neutralName());
    if (!existsSync(dir) && !dirs.includes(dir)) dirs.push(dir);
  }
  let made;
  // The commit the case set read, where the copies are clones of a real repository.
  let read;
  try {
    const laid =
      spec.from === "floor"
        ? layFloors(dirs, floor, notes, twin)
        : cloneSource(dirs, spec.source, spec.commit);
    const { bases, ports } = laid;
    read = laid.read ?? null;
    made = branches.map((branch, i) => ({
      branch,
      dir: dirs[i],
      base: bases[i],
      roots: rootsOf(dirs[i]),
      marker: markCopy(dirs[i]),
      ...(Number.isInteger(ports[i]) ? { port: ports[i] } : {}),
    }));
    if (!twin) dropFromC(dirs[1], spec.drop_in_C);
    if (line) for (const dir of dirs) placeLicence(dir, line, licence.key);
  } catch (error) {
    // Half a pair is no pair: the folders this call made go, so no orphan stays under the root.
    for (const dir of dirs) rmSync(dir, { recursive: true, force: true });
    throw error;
  }
  mkdirSync(path.dirname(record), { recursive: true });
  const { settings, cores } = writeBuilderFiles(notes, caseId, dirs, stale);
  const kept = {
    case: caseId,
    tag,
    root,
    plugin,
    settings,
    cores,
    ...(spec.source ? { source: spec.source, commit: read } : {}),
    ...(spec.design_file ? { design_file: spec.design_file } : {}),
    licence: line !== null,
    ...(twin ? { twin: true } : {}),
    ...(twin && Number.isInteger(made[0].port) && made[0].port === made[1].port
      ? { checks: TWIN_CHECKS }
      : {}),
    made,
  };
  writeFileSync(record, `${JSON.stringify(kept, null, 2)}\n`);
  return made;
}

// The copies of a run of screen builds are P and C; twin copies P1 and P2 are a setup trial's, and
// a build, a snapshot or a count on them would find no copy P (review of PR 303).
const pairOf = (record, caseId, flag) => {
  const kept = JSON.parse(readFileSync(record, "utf8"));
  if (kept.twin === true)
    throw new Error(
      `the copies of case ${caseId} are twin copies of a setup trial (P1, P2): ${flag} runs on copies P and C`,
    );
  return kept;
};

// The ledgers of the case's copy P as they stand when the build of a screen starts.
export function snapshotCase({ notes, caseId, screen }) {
  const record = path.join(caseNotes(notes ?? "", caseId), RECORD);
  if (!notes || !existsSync(record)) throw new Error(`no copies are recorded in ${record}`);
  if (!screen) throw new Error("--screen names the screen whose build starts");
  const { made } = pairOf(record, caseId, "--snapshot");
  const p = made.find((copy) => copy.branch === "P");
  return snapshotLedgers(p.dir, path.join(caseNotes(notes, caseId), `ledgers-${screen}`));
}

// The commit a count of the case reads the repository at: the base the copy started from
// (copies.json), or a commit before it. A later one would read what the run's own builds made as the
// repository's: in the 26.7 re-run the deviation of branch C's second screen counted from the range's
// own base, so the sheet its first screen made was struck (8 and 6, where the base gives 9 and 7).
const commitOf = (dir, rev) => {
  const out = spawnSync("git", ["-C", dir, "rev-parse", "--verify", "--quiet", `${rev}^{commit}`], {
    encoding: "utf8",
  });
  if (out.status !== 0) throw new Error(`copy ${path.basename(dir)} has no commit ${rev}`);
  return out.stdout.trim();
};
const isAncestor = (dir, older, newer) =>
  spawnSync("git", ["-C", dir, "merge-base", "--is-ancestor", older, newer]).status === 0;
const sinceOf = (copy, given) => {
  if (given === null || given === undefined) return copy.base;
  if (typeof given !== "string" || given === "" || given.startsWith("--"))
    throw new Error("--since names a commit: leave it out to count from the copy's base");
  const at = commitOf(copy.dir, given);
  if (at === copy.base || isAncestor(copy.dir, at, copy.base)) return at;
  const base = copy.base.slice(0, 12);
  if (isAncestor(copy.dir, copy.base, at)) {
    throw new Error(
      `--since ${given} lies after the base ${base} of copy ${copy.branch} (copies.json): what the run's builds made would count as the repository's; leave --since out to count from the base`,
    );
  }
  throw new Error(
    `--since ${given} is not on the history of copy ${copy.branch} before its base ${base}`,
  );
};

// M1 of one build of the case (the copy's own ledgers), or its deviation (the ledgers of copy P as
// --snapshot took them before the screen's build), counted from the copy's base unless an earlier
// commit is given.
export function countCaseBuild({ notes, caseId, screen, branch, range, since = null, deviation }) {
  const record = path.join(caseNotes(notes ?? "", caseId), RECORD);
  if (!notes || !existsSync(record)) throw new Error(`no copies are recorded in ${record}`);
  const kept = pairOf(record, caseId, deviation ? "--deviation" : "--m1");
  if (!["P", "C"].includes(branch)) throw new Error(`--branch is P or C, not ${branch}`);
  if (!screen) throw new Error("--screen names the screen whose build is counted");
  const copy = kept.made.find((one) => one.branch === branch);
  const { base, head } = parseRange(range ?? "");
  const from = sinceOf(copy, since);
  const start = commitOf(copy.dir, base);
  if (!isAncestor(copy.dir, copy.base, start)) {
    throw new Error(
      `the range starts at ${base}, which is not at or after the base ${copy.base.slice(0, 12)} of copy ${branch} (copies.json): a build of the run starts from the copy as the run took it`,
    );
  }
  const snapshot = path.join(caseNotes(notes, caseId), `ledgers-${screen}`);
  if (deviation && !existsSync(snapshot))
    throw new Error(`no snapshot ${snapshot}: take it with --snapshot before the build of P`);
  return countSilent({
    repo: copy.dir,
    base,
    head,
    ledgers: deviation ? snapshot : null,
    since: from,
  });
}

// The command each branch's builder runs for one screen of the case: the same model, flags,
// settings and words on both; branch P adds the plugin at the tag.
const quote = (text) => `'${String(text).replaceAll("'", "'\\''")}'`;
export function builderCommands({ lab, notes, caseId, screen }) {
  const record = path.join(caseNotes(notes ?? "", caseId), RECORD);
  if (!notes || !existsSync(record)) throw new Error(`no copies are recorded in ${record}`);
  if (!String(screen ?? "").startsWith(`${caseId}-`))
    throw new Error(`${screen} is not a screen of case ${caseId}`);
  const kept = pairOf(record, caseId, "--builder");
  return kept.made.map((copy) => {
    const words = `node ${quote(path.join(lab, "tools/scoreboard_run.mjs"))} --prompt ${screen} --branch ${copy.branch} --version 2 --case ${caseId}`;
    const parts = [
      `cd ${quote(copy.dir)} &&`,
      `DESIGN_ASSEMBLY_CORES=${quote(kept.cores)}`,
      `claude -p "$(${words})"`,
      `--model ${MODEL}`,
      "--setting-sources project,local --strict-mcp-config",
      `--settings ${quote(kept.settings)}`,
      `--permission-mode acceptEdits --allowedTools ${TOOLS}`,
      ...(copy.branch === "P" ? [`--plugin-dir ${quote(kept.plugin)}`] : []),
    ];
    return { branch: copy.branch, command: parts.join(" ") };
  });
}

// The command each twin copy's setup session runs (item 27.4): the builders' model, flags, settings
// and plugin, and the same words for both, read from a file the runner keeps in the notes.
export function setupCommands({ notes, caseId, words }) {
  const record = path.join(caseNotes(notes ?? "", caseId), RECORD);
  if (!notes || !existsSync(record)) throw new Error(`no copies are recorded in ${record}`);
  const kept = JSON.parse(readFileSync(record, "utf8"));
  if (kept.twin !== true)
    throw new Error(
      `the copies of case ${caseId} are P and C: a setup trial runs on twin copies (--twin)`,
    );
  if (!words || !existsSync(words))
    throw new Error(`no words at ${words}: --words names their file`);
  return kept.made.map((copy) => {
    const parts = [
      `cd ${quote(copy.dir)} &&`,
      `DESIGN_ASSEMBLY_CORES=${quote(kept.cores)}`,
      `claude -p "$(cat ${quote(words)})"`,
      `--model ${MODEL}`,
      "--setting-sources project,local --strict-mcp-config",
      `--settings ${quote(kept.settings)}`,
      `--permission-mode acceptEdits --allowedTools ${TOOLS}`,
      `--plugin-dir ${quote(kept.plugin)}`,
    ];
    return { branch: copy.branch, command: parts.join(" ") };
  });
}

// What the builders of the case asked, kept; then the owner gets the command that deletes the case's
// copies, and only those.
export const removeCaseCopies = ({ notes, caseId, into, deleteForTestOk = false }) =>
  removeCopies({ notes: notes ? caseNotes(notes, caseId) : notes, into, deleteForTestOk });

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

// The newest repo-setup the machine has installed, by the numbers of its version.
export const newestRepoSetup = (home) => {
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

// The command line of one case: --prepare (with --twin for a setup trial), --setup, --snapshot,
// --builder, --m1, --deviation, --case-file or --remove with --case.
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
      home,
      twin: args.includes("--twin"),
      floor:
        spec.from === "floor"
          ? repoSetupFloor(option(args, "--repo-setup", null) ?? newestRepoSetup(home), floor)
          : null,
    });
    return JSON.stringify(made, null, 2);
  }
  if (flag === "--setup") {
    const lines = setupCommands({ notes, caseId, words: option(args, "--words", "") }).map(
      (line) => `${line.branch}\t${line.command}`,
    );
    const { checks } = JSON.parse(
      readFileSync(path.join(caseNotes(notes, caseId), RECORD), "utf8"),
    );
    return [...lines, ...(checks ? [`rule\t${checks}`] : [])].join("\n");
  }
  const screen = option(args, "--screen", "");
  const own = tasks.cases.find((one) => one.id === caseId).screens.map((s) => s.id);
  if (flag === "--case-file") {
    readCaseFile(path.join(caseNotes(notes, caseId), "case.json"), { caseId, screens: own });
    return `case.json of case ${caseId}: every cell a number or not_measured`;
  }
  if (["--snapshot", "--builder", "--m1", "--deviation"].includes(flag) && !own.includes(screen))
    throw new Error(`${screen} is not a screen of case ${caseId}`);
  if (["--m1", "--deviation"].includes(flag)) {
    const counted = countCaseBuild({
      notes,
      caseId,
      screen,
      branch: option(args, "--branch", ""),
      range: option(args, "--range", ""),
      since: args.includes("--since") ? (args[args.indexOf("--since") + 1] ?? "") : null,
      deviation: flag === "--deviation",
    });
    return JSON.stringify(counted, null, 2);
  }
  if (flag === "--snapshot") return snapshotCase({ notes, caseId, screen }).join("\n");
  if (flag === "--builder") {
    return builderCommands({ lab, notes, caseId, screen })
      .map((line) => `${line.branch}\t${line.command}`)
      .join("\n");
  }
  const asked = removeCaseCopies({ notes, caseId, into: option(args, "--into", "") });
  const block = deletionBlock(caseNotes(notes, caseId));
  return `${asked.length} file(s) the builders of case ${caseId} wrote, kept. The machine deletes nothing under the root: run this to delete the case's copies:\n${block}`;
};
