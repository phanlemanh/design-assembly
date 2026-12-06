// What the tests of init share (spec 0019, slice 14.2): the kinds of repository the criteria name,
// a folder of programs that stands in for the machine's PATH, and the call of the command. Every
// repository is a fixture in a temporary folder; nothing here calls a model or the network, and no
// program of the machine but node and git is ever reachable from a call of init.
import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, readFileSync, symlinkSync } from "node:fs";
import path from "node:path";
import { env, execPath } from "node:process";

import { TOOL_COPY, treeHash } from "../../scripts/stamp.mjs";
import { adopted, empty, floor, json, put, SCRIPTS, text } from "./core-family.mjs";

const NO_NETWORK = path.join(SCRIPTS, "../tests/helpers/no-network.mjs");
export const INIT = path.join(SCRIPTS, "init.mjs");
export const ON = "2026-11-29";
export const OWNER = "Owner Name";

// The four kinds of repository criterion 8 names, and two more criteria 8 and 17 reach.
export const KINDS = {
  // Nothing of the design yet: the floor the setup lays, a grey primary colour role, no ledger.
  nothing: () => floor("nothing-app"),
  // A stylesheet with a colour of its own and a screen, and no ledger.
  own: () => {
    const dir = floor("own-app");
    put(
      dir,
      "src/index.css",
      text(dir, "src/index.css").replace(
        "--primary: oklch(0.205 0 0);",
        "--primary: oklch(0.5 0.2 262);",
      ),
    );
    put(dir, "src/screens/home.tsx", "export function Home() {\n  return null;\n}\n");
    return dir;
  },
  // Adopted on an older plugin: one file of its copy of the tool is another, and the stamp names
  // an older version.
  older: () => {
    const dir = adopted();
    put(dir, `${TOOL_COPY}/scale.mjs`, `${text(dir, `${TOOL_COPY}/scale.mjs`)}// older\n`);
    put(
      dir,
      "design/tool-stamp.json",
      json({ version: "0.0.1", tree: treeHash(path.join(dir, TOOL_COPY)) }),
    );
    return dir;
  },
  // Adopted on the installed plugin.
  latest: () => adopted(),
  // No design floor at all: a package and a source file.
  bare: () => {
    const dir = path.join(empty(), "bare-app");
    put(dir, "package.json", json({ name: "bare-app", private: true }));
    put(dir, "src/main.ts", "export {};\n");
    return dir;
  },
  // No Makefile: the floor's stylesheet in a package (decision 0120).
  script: () => {
    const dir = path.join(empty(), "script-app");
    put(dir, "package.json", json({ name: "script-app", private: true, scripts: {} }));
    put(dir, "src/index.css", text(floor("script-floor"), "src/index.css"));
    return dir;
  },
};

// A folder of programs to stand for PATH: node and git as the machine has them, and the probes'
// programs as stand-ins that write each call to a log and run nothing. `python` says whether the
// programming language is there, `pip` whether its drawing library is, `claude` what the program
// of Claude Code lists as installed (null: no such program on this machine).
export function fakePath({ python = true, pip = false, claude = [] } = {}) {
  const bin = path.join(empty(), "bin");
  const log = path.join(path.dirname(bin), "calls.log");
  mkdirSync(bin, { recursive: true });
  symlinkSync(execPath, path.join(bin, "node"));
  // The shell and make, which the setup runs the repository's check with (spec 0030).
  symlinkSync("/bin/sh", path.join(bin, "sh"));
  const make = spawnSync("/usr/bin/which", ["make"], { encoding: "utf8" }).stdout.trim();
  if (make) symlinkSync(make, path.join(bin, "make"));
  const git = spawnSync("/usr/bin/which", ["git"], { encoding: "utf8" }).stdout.trim();
  if (git) symlinkSync(git, path.join(bin, "git"));
  const program = (name, body) => {
    put(bin, name, `#!/bin/sh\necho "${name} $*" >> "${log}"\n${body}\n`);
    chmodSync(path.join(bin, name), 0o755);
  };
  if (python) {
    program(
      "python3",
      [
        'if [ "$1" = "--version" ]; then echo "Python 3.12.0"; exit 0; fi',
        pip
          ? 'if [ "$1" = "-m" ]; then echo "Name: cairocffi"; echo "Version: 1.7.1"; exit 0; fi'
          : 'if [ "$1" = "-m" ]; then echo "WARNING: Package(s) not found: cairocffi" >&2; exit 1; fi',
        "exit 3",
      ].join("\n"),
    );
  }
  if (claude !== null) {
    program("claude", `printf '%s\\n' '${JSON.stringify(claude)}'`);
  }
  return { bin, log, calls: () => (existsSync(log) ? readFileSync(log, "utf8") : "") };
}

// A call of init on a repository, with the stand-in PATH: never the machine's own programs.
export function init(dir, args = [], { path: fake = fakePath(), input = "" } = {}) {
  return spawnSync(execPath, ["--import", NO_NETWORK, INIT, "--target", dir, ...args], {
    encoding: "utf8",
    input,
    env: { ...env, PATH: fake.bin, DESIGN_ASSEMBLY_CORES: path.join(empty(), "cores.json") },
  });
}

// The question of what the repository declares as a plugin before 0.121.0 left it on the waiting
// list, answered the way the decision sheet writes an answer back: since spec 0028 init asks it no
// more, and reads an answer such a plugin left as the owner's.
export function answerDeclares(dir, fields) {
  const file = "design/waiting/repo-declares.json";
  const asked = {
    id: "repo-declares",
    kind: "question",
    group: "setup",
    question: "Which plugins and servers does this repository declare for everyone who opens it?",
    recommendation: "design-assembly: this plugin alone",
    basis: "spec 0019, open question 2",
    hard_to_undo: false,
    where: ".claude/settings.json and .mcp.json at the repository's root",
    if_refused: "nothing is declared",
    item: "decision:repo-declares",
    asked_on: ON,
  };
  put(dir, file, json({ ...asked, ...fields, by: OWNER, on: ON }));
}
