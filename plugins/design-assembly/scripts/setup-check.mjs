// The repository's check, run by the setup (spec 0030, mechanism 3): the setup ends green, or does
// not commit. The check is the command the session gives (`--check`), else the `check` target of
// the Makefile, else the `check` script of the package file. It is split into parts with names: a
// Makefile's check down to each target with a recipe, read from make's own database (`make -pnq`:
// it prints the database and runs none of the check's recipes, though make still runs a recipe
// line marked `+` or calling $(MAKE), and remakes an included makefile that is out of date); a
// given command at each `&&`, each part run on its own from the root, so a part that changes the
// folder (`cd`) is refused; a script as one part. A red run names the
// part, never the whole command. The setup runs it at BASE, before it writes a file, and in
// `--finish`, before it commits; a part red once is run again before it counts as red. What a run
// writes that git does not keep yet is said, and left out of the commit.
// This is the one place the setup runs the repository's own code: the command the draft prints
// under `check`, and nothing else.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { env } from "node:process";

import {
  CHECK_COMMAND,
  CHECK_SCRIPTS,
  gateHost,
  readGateStep,
  readMakefile,
  readPackage,
} from "../templates/tools/design-assembly/host-make.mjs";
import { Refusal } from "./command.mjs";

// The target of a Makefile, and the script of a package file, that are the repository's check.
const CHECK = "check";
// The target the plugin's gate step adds to make check.
const GATE_TARGET = "design-assembly";
// What a part says when it could not run at all, as opposed to running and failing: a command or a
// package that is not there.
const CANNOT_STATUS = new Set([126, 127]);
const CANNOT =
  /command not found|Cannot find module|ERR_MODULE_NOT_FOUND|Cannot find package|No rule to make target|Error 127|: not found/;
// A part of a given command that changes the folder: each part runs on its own, from the root.
const CHANGES_FOLDER = /^(cd|pushd|popd)(\s|$)/;
// How much of a part's output a red run keeps, from its end.
const TAIL = 1500;

// The package manager a repository runs its scripts with, by its lockfile.
function runnerOf(root) {
  if (["bun.lock", "bun.lockb"].some((file) => existsSync(path.join(root, file)))) return "bun";
  if (existsSync(path.join(root, "pnpm-lock.yaml"))) return "pnpm";
  if (existsSync(path.join(root, "yarn.lock"))) return "yarn";
  return "npm";
}
const scriptsOf = (root) => {
  try {
    return JSON.parse(readPackage(root) ?? "null")?.scripts ?? {};
  } catch {
    return {};
  }
};

// The rules of make's database for a target: each target with a rule, its prerequisites, the ones
// only its order needs, and whether it has a recipe. Null where make says nothing of the target.
export function makeRules(root, target = CHECK) {
  const ran = spawnSync("make", ["-pnq", target], { cwd: root, encoding: "utf8", env });
  const text = ran.stdout ?? "";
  const at = text.indexOf("\n# Files\n");
  if (at === -1) return null;
  const rules = new Map();
  for (const entry of text.slice(at).split(/\n\s*\n/)) {
    const lines = entry.split("\n").filter((line) => line !== "");
    if (lines[0] === "# Not a target:") continue;
    const head = lines.find((line) => !line.startsWith("#") && !line.startsWith("\t"));
    const rule = head ? /^([^\s:#=]+):(?!=)(?::)?\s*(.*)$/.exec(head) : null;
    if (!rule) continue;
    const [normal, ordered = ""] = rule[2].split("|");
    const words = (value) => value.split(/\s+/).filter(Boolean);
    rules.set(rule[1], {
      needs: words(normal),
      before: words(ordered),
      recipe: lines.some((line) => /^# {1,2}(commands|recipe) to execute/.test(line)),
    });
  }
  return rules.has(target) ? rules : null;
}

// The parts of a target, in the order make runs them: each target with a recipe, after the parts
// it needs; a target only an order needs runs first, once.
export function makeParts(rules, target = CHECK) {
  const parts = [];
  const seen = new Set();
  const visit = (name) => {
    if (seen.has(name)) return;
    seen.add(name);
    const rule = rules.get(name);
    if (!rule) return;
    rule.before.forEach(visit);
    rule.needs.forEach(visit);
    if (rule.recipe) parts.push(name);
  };
  visit(target);
  return parts;
}

// How make runs one part alone: every other part is taken as done (`-o`), so it runs only its own
// recipe.
const makeRun = (part, all) =>
  ["make", ...all.filter((each) => each !== part).flatMap((each) => ["-o", each]), part]
    .map((word) => (/^[\w./:=@-]+$/.test(word) ? word : `'${word.replaceAll("'", "'\\''")}'`))
    .join(" ");

// The repository's check, found: the command, where it came from and its parts, each with its
// name and how it runs. Null where the repository has none and the session gave none.
export function findCheck(root, given = null) {
  if (given !== null && given !== undefined) {
    const parts = String(given)
      .split("&&")
      .map((each) => each.trim())
      .filter(Boolean);
    const moving = parts.find((each) => CHANGES_FOLDER.test(each));
    if (moving) {
      throw new Refusal(
        `--check runs each part between && on its own, from the repository's root, so the part «${moving}» changes the folder for no other part: give parts that run from the root (as npm --prefix <folder> test, or make -C <folder> check). Nothing was written`,
      );
    }
    return {
      command: String(given).trim(),
      from: "given",
      parts: parts.map((each) => ({ name: each, run: each })),
    };
  }
  if (readMakefile(root) !== null) {
    const rules = makeRules(root);
    if (rules) {
      const names = makeParts(rules);
      return {
        command: "make check",
        from: "make",
        parts: names.map((name) => ({ name, run: makeRun(name, names) })),
      };
    }
  }
  if (typeof scriptsOf(root)[CHECK] === "string") {
    const command = `${runnerOf(root)} run ${CHECK}`;
    return { command, from: "script", parts: [{ name: CHECK, run: command }] };
  }
  return null;
}

// The gate the setup laid, as a part of its own where the repository's check does not run it yet:
// the gate step's target where the Makefile reads every mk file, else the gate's script, run as
// the script runs it. Null where there is no gate, or the check already runs it.
export function gatePart(root, check) {
  const host = gateHost(root);
  if (host.kind === "make") {
    if (readGateStep(root) === null) return null;
    if (check.from === "make" && check.parts.some((part) => part.name === GATE_TARGET)) return null;
    if (check.from === "given" && check.command.includes(GATE_TARGET)) return null;
    return { name: GATE_TARGET, run: `make ${GATE_TARGET}` };
  }
  const scripts = scriptsOf(root);
  const name = CHECK_SCRIPTS.find((each) => scripts[each]?.trim() === CHECK_COMMAND);
  if (!name) return null;
  if (check.command.includes(name) || check.command.includes(CHECK_COMMAND)) return null;
  if (check.from === "script" && String(scripts[CHECK]).includes(name)) return null;
  return { name, run: CHECK_COMMAND };
}

// One run of a part: green, red, or not run at all (a command or a package missing), with the end
// of what it said.
function runPart(root, part) {
  const ran = spawnSync("sh", ["-c", part.run], {
    cwd: root,
    encoding: "utf8",
    env,
    maxBuffer: 64 * 1024 * 1024,
  });
  const said = `${ran.stdout ?? ""}${ran.stderr ?? ""}${ran.error ? ran.error.message : ""}`;
  if (ran.status === 0) return { state: "green", said: "" };
  const cannot = CANNOT_STATUS.has(ran.status) || CANNOT.test(said);
  return { state: cannot ? "cannot" : "red", said: said.slice(-TAIL) };
}

// The files git sees changed or new now, by their path from the root: what a run of the check
// wrote is what is new after it.
function changedNow(root) {
  const prefix = spawnSync("git", ["-C", root, "rev-parse", "--show-prefix"], {
    encoding: "utf8",
    env,
  }).stdout.trim();
  const ran = spawnSync(
    "git",
    ["-C", root, "status", "--porcelain", "-z", "--untracked-files=all", "--", "."],
    { encoding: "utf8", env },
  );
  const parts = (ran.stdout ?? "").split("\0");
  const found = [];
  for (let index = 0; index < parts.length; index += 1) {
    const entry = parts[index];
    if (!entry) continue;
    if (entry[0] === "R" || entry[0] === "C") index += 1;
    const file = entry.slice(3);
    found.push({
      file: file.startsWith(prefix) ? file.slice(prefix.length) : file,
      new: entry.startsWith("??"),
    });
  }
  return found;
}

// Runs every part once, and a part red once again: green the second time, it is flaky. Gives each
// part's state, and the files new after the run that git does not keep (what the check wrote).
export function runCheck(root, parts) {
  const before = new Set(changedNow(root).map((entry) => entry.file));
  const results = parts.map((part) => {
    const first = runPart(root, part);
    if (first.state === "green") return { name: part.name, state: "green" };
    const second = runPart(root, part);
    if (second.state === "green") return { name: part.name, state: "flaky" };
    return { name: part.name, state: second.state, said: second.said };
  });
  const wrote = changedNow(root)
    .filter((entry) => entry.new && !before.has(entry.file))
    .map((entry) => entry.file)
    .sort();
  return { results, wrote };
}

const named = (results, state) =>
  results.filter((result) => result.state === state).map((result) => result.name);

// The run at BASE, before anything is written: a part that cannot run, or every part red, stops
// the setup; a part red here is named and does not stop it. Gives what the journal keeps.
export function checkAtBase(root, check) {
  const { results, wrote } = runCheck(root, check.parts);
  const cannot = named(results, "cannot");
  if (cannot.length > 0) {
    const said = results.find((result) => result.state === "cannot").said.trim();
    return {
      stop: `the repository's check could not run at BASE: ${cannot.join(", ")} (${said.split("\n").filter(Boolean).at(-1) ?? "no output"}). Install what it needs (the repository's packages, the tools its check calls), then run this again. Nothing was written`,
    };
  }
  const red = named(results, "red");
  if (results.length > 0 && red.length === results.length) {
    return {
      stop: `every part of the repository's check is red at BASE (${red.join(", ")}), before the setup wrote anything: mend it, or give the command that is green with --check, then run this again. Nothing was written`,
    };
  }
  return {
    command: check.command,
    from: check.from,
    parts: check.parts.map((part) => part.name),
    red_at_base: red,
    flaky: named(results, "flaky"),
    wrote,
  };
}

// The run in --finish, before the commit: the repository's parts and the gate the setup laid. A
// part green at BASE (or new) and red now stops the commit. Gives what the report and the commit
// say.
export function checkAtFinish(root, check, base) {
  const gate = gatePart(root, check);
  const parts = [...check.parts, ...(gate ? [gate] : [])];
  const { results, wrote } = runCheck(root, parts);
  const atBase = new Set(base?.red_at_base ?? []);
  const red = results.filter(
    (result) => ["red", "cannot"].includes(result.state) && !atBase.has(result.name),
  );
  return {
    command: check.command,
    parts: parts.map((part) => part.name),
    red: red.map((result) => result.name),
    said: red.map((result) => `${result.name}:\n${result.said.trim()}`),
    red_at_base: results
      .filter((result) => result.state !== "green" && atBase.has(result.name))
      .map((result) => result.name),
    flaky: named(results, "flaky"),
    wrote,
  };
}

// The part names as a line says them.
export const partsLine = (parts) => (parts.length > 0 ? parts.join(", ") : "none");
