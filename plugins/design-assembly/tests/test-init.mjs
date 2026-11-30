// init, the one command to start with (spec 0019, slice 14.2, criteria 8 to 17): it detects the
// repository, the session and the machine without asking, shows one whole draft, puts the choice of
// what the repository declares to the owner on the waiting list, and once they answered merges that
// set into .claude/settings.json and .mcp.json, never writing over what a team keeps there. Every
// call runs on a throwaway repository with a folder of stand-in programs for PATH: no network, and
// no program of the machine but node and git.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { after, test } from "node:test";

import { readCapabilities } from "../scripts/capabilities.mjs";
import { recommendedPlugs } from "../scripts/init.mjs";
import { TOOL_COPY, treeHash } from "../scripts/stamp.mjs";
import { cleanup, put, snapshot, text } from "./helpers/core-family.mjs";
import { answerDeclares, fakePath, init, INIT, KINDS, ON, OWNER } from "./helpers/init-repo.mjs";

after(cleanup);

const SETTINGS = ".claude/settings.json";
const MCP = ".mcp.json";
const QUESTION = "design/waiting/repo-declares.json";
const SELF = "design-assembly@design-assembly";
const data = (run) => {
  assert.notEqual(run.status, 2, run.stderr);
  return JSON.parse(run.stdout);
};
// The files that are new or hold other bytes in the second snapshot.
function changed(before, afterwards) {
  const was = new Set(before);
  return afterwards
    .filter((line) => !line.endsWith("/") && !was.has(line))
    .map((line) => line.slice(0, line.lastIndexOf(" ")))
    .sort();
}
const paths = (files) => files.map((file) => file.path).sort();
// A repository whose owner answered the question of init, and the run that asked it.
function answered(kind, fields, args = []) {
  const dir = KINDS[kind]();
  const first = init(dir, ["--on", ON, ...args]);
  assert.equal(first.status, 1, first.stderr);
  answerDeclares(dir, fields);
  return dir;
}

// ---- criterion 8 -------------------------------------------------------------------------------

test("criterion 8: the dry run names the right route and why on four kinds of repository, and asks nothing", () => {
  const expected = {
    nothing: { name: "new", why: /grey default/ },
    own: { name: "adopt", why: /record what the repository already has/ },
    older: { name: "upgrade", why: /0\.0\.1/ },
    latest: { name: "nothing", why: /installed plugin's/ },
  };
  for (const [kind, { name, why }] of Object.entries(expected)) {
    const dir = KINDS[kind]();
    const before = snapshot(dir);
    // Its standard input is closed: a command that asked would end without an answer.
    const run = init(dir, ["--dry-run", "--json", "--on", ON], { input: "" });
    const result = data(run);
    assert.equal(result.route.name, name, `${kind}: ${run.stdout}`);
    assert.match(result.route.why, why, kind);
    assert.equal(result.dry_run, true, kind);
    assert.deepEqual(snapshot(dir), before, `${kind}: a dry run wrote`);
    const shown = init(dir, ["--dry-run", "--on", ON]);
    assert.match(shown.stdout, new RegExp(`^route: ${name}, `, "m"), kind);
  }
});

test("criterion 8: a repository with no design floor is told so, and init has nothing to hand to", () => {
  const dir = KINDS.bare();
  const result = data(init(dir, ["--dry-run", "--json", "--on", ON]));
  assert.equal(result.route.name, "nothing");
  assert.match(result.missing, /no design floor/);
  assert.match(result.route.why, /does not lay one/);
});

// ---- criterion 9 -------------------------------------------------------------------------------

test("criterion 9: the draft lists every file it will write, and the real run writes exactly those", () => {
  const cases = [
    { kind: "nothing", args: [] },
    { kind: "own", args: ["--starter"] },
    { kind: "script", args: ["--starter"] },
  ];
  for (const { kind, args } of cases) {
    const dir = KINDS[kind]();
    const before = snapshot(dir);
    const planned = data(init(dir, ["--dry-run", "--json", "--on", ON, ...args]));
    assert.ok(planned.files.length > 0, kind);
    const real = init(dir, ["--json", "--on", ON, ...args]);
    const done = data(real);
    assert.deepEqual(changed(before, snapshot(dir)), paths(planned.files), kind);
    assert.deepEqual(done.files, planned.files, kind);
    assert.equal(done.dry_run, false, kind);
  }
  // Once the owner answered, the declarations and the row are on the list, and only they.
  const dir = answered("nothing", { answer: "value", said: "design-assembly, mobbin" });
  const before = snapshot(dir);
  const planned = data(init(dir, ["--dry-run", "--json", "--on", ON]));
  assert.deepEqual(paths(planned.files), [MCP, SETTINGS, "design/decisions.yaml", QUESTION].sort());
  assert.equal(planned.files.find((file) => file.path === QUESTION).change, "delete");
  init(dir, ["--json", "--on", ON]);
  const after = snapshot(dir);
  assert.deepEqual(changed(before, after), [MCP, SETTINGS, "design/decisions.yaml"].sort());
  assert.ok(!after.some((line) => line.startsWith(QUESTION)), "the answered question stays");
});

// ---- criterion 10 ------------------------------------------------------------------------------

test("criterion 10: on the machine only the read-only probes of the plug files run, each result printed, and nothing is installed", () => {
  const caps = readCapabilities();
  const probes = caps.plugs
    .flatMap((plug) => plug.get ?? [])
    .filter((way) => way.kind === "machine")
    .map((way) => way.probe);
  assert.ok(probes.length > 0, "a plug file lists a probe");
  const fake = fakePath({ python: true, pip: false, claude: [{ id: SELF, enabled: true }] });
  const dir = KINDS.latest();
  const run = init(dir, ["--dry-run", "--on", ON], { path: fake });
  assert.equal(run.status, 1, run.stderr);
  const calls = fake.calls().trim().split("\n").sort();
  assert.deepEqual(calls, [...probes, "claude plugin list --json"].sort());
  assert.ok(!/install/.test(fake.calls()), "an install line ran");
  // Each result is printed: found with what the program said, missing with how to get it.
  assert.match(run.stdout, /^ {2}python3 --version: found \(Python 3\.12\.0\)$/m);
  const pip = caps.plugs.flatMap((plug) => plug.get ?? []).find((way) => /pip/.test(way.probe));
  assert.ok(run.stdout.includes(`  ${pip.probe}: missing: ${pip.thing}; get it: ${pip.install}`));
  assert.match(run.stdout, /^ {2}claude plugin list --json: 1 plugin installed$/m);
  // Without the programs: each probe says so, and nothing else is tried.
  const none = fakePath({ python: false, claude: null });
  const bare = init(dir, ["--dry-run", "--json", "--on", ON], { path: none });
  const result = data(bare);
  assert.ok(result.machine.probes.every((probe) => probe.found === false));
  assert.equal(result.machine.plugins.listed, false);
  assert.equal(none.calls(), "");
});

test("criterion 10: the count of plugins says what a person installed, disabled ones apart, and not the ones Claude Code carries itself", () => {
  // The shape the trial of slice 14.3 saw: a root array, four entries Claude Code carries itself
  // at the marketplace builtin with the version unknown, and here one plugin installed and
  // disabled besides this one.
  const builtIn = ["one", "two", "three", "four"].map((name) => ({
    id: `${name}@builtin`,
    version: "unknown",
    scope: "user",
    enabled: true,
  }));
  const listed = [
    ...builtIn,
    { id: SELF, version: "0.82.0", scope: "user", enabled: true },
    {
      id: "frontend-design@claude-plugins-official",
      version: "1.0.0",
      scope: "user",
      enabled: false,
    },
  ];
  const fake = fakePath({ claude: listed });
  const dir = KINDS.latest();
  const run = init(dir, ["--dry-run", "--on", ON], { path: fake });
  assert.equal(run.status, 1, run.stderr);
  assert.match(
    run.stdout,
    /^ {2}claude plugin list --json: 2 plugins installed \(1 disabled\); 4 built into Claude Code, not counted$/m,
  );
  // Whether a plug's plugin is on the machine is still read by its id, disabled or not.
  const result = data(init(dir, ["--dry-run", "--json", "--on", ON], { path: fake }));
  const frontend = result.plugs.find((plug) => plug.id === "frontend-design");
  assert.equal(frontend.on_machine, true);
  assert.equal(result.plugs.find((plug) => plug.id === "figma").on_machine, false);
  assert.deepEqual(result.machine.plugins.installed, [...listed.map((entry) => entry.id)].sort());
  // Only the ones Claude Code carries itself: none installed by a person.
  const bare = init(dir, ["--dry-run", "--on", ON], { path: fakePath({ claude: builtIn }) });
  assert.match(
    bare.stdout,
    /^ {2}claude plugin list --json: 0 plugins installed; 4 built into Claude Code, not counted$/m,
  );
});

// ---- criterion 11 ------------------------------------------------------------------------------

const TEAM_SETTINGS = `{
  "permissions": { "allow": ["Bash(make:*)"], "ask": ["Bash(gh release create:*)"] },
  "enabledPlugins": {
    "team-tool@team-market": true
  },
  "env": {"A": "1"}
}
`;

test("criterion 11: .claude/settings.json is merged, every byte of the team's keys kept", () => {
  const dir = answered("latest", { answer: "keep" });
  put(dir, SETTINGS, TEAM_SETTINGS);
  const run = init(dir, ["--on", ON]);
  assert.notEqual(run.status, 2, run.stderr);
  const written = text(dir, SETTINGS);
  const settings = JSON.parse(written);
  assert.equal(settings.enabledPlugins[SELF], true);
  assert.equal(settings.enabledPlugins["team-tool@team-market"], true);
  assert.deepEqual(settings.extraKnownMarketplaces["design-assembly"], {
    source: { source: "github", repo: "phanlemanh/design-assembly" },
  });
  // The team's lines stand as they were, byte for byte: only lines were added.
  const kept = TEAM_SETTINGS.split("\n").filter((line) => !/^\s*\}?,?$/.test(line));
  for (const line of kept) assert.ok(written.includes(line.replace(/,$/, "")), line);
  assert.ok(
    written.includes(
      '"permissions": { "allow": ["Bash(make:*)"], "ask": ["Bash(gh release create:*)"] },',
    ),
  );
  assert.ok(written.includes('"env": {"A": "1"}'));
});

test("criterion 11: a .claude/settings.json that is not JSON is refused with 2, and nothing is written", () => {
  for (const broken of ["{ not json", "[1, 2]"]) {
    const dir = answered("latest", { answer: "keep" });
    put(dir, SETTINGS, broken);
    const before = snapshot(dir);
    for (const mode of [["--json"], []]) {
      const run = init(dir, ["--on", ON, ...mode]);
      assert.equal(run.status, 2, run.stdout);
      assert.equal(run.stdout, "");
      assert.match(run.stderr, /^design-assembly: \.claude\/settings\.json /m);
      assert.match(run.stderr, /Nothing was written/);
    }
    assert.deepEqual(snapshot(dir), before);
  }
  // Refused before anything is asked, too.
  const dir = KINDS.latest();
  put(dir, SETTINGS, "{ not json");
  const before = snapshot(dir);
  assert.equal(init(dir, ["--on", ON]).status, 2);
  assert.deepEqual(snapshot(dir), before);
});

test("criterion 11: a marketplace the team declares from another source is kept and said", () => {
  const dir = answered("latest", { answer: "keep" });
  const team = `{
  "extraKnownMarketplaces": {
    "design-assembly": { "source": { "source": "github", "repo": "team/fork" } }
  }
}
`;
  put(dir, SETTINGS, team);
  const run = init(dir, ["--on", ON]);
  assert.notEqual(run.status, 2, run.stderr);
  const settings = JSON.parse(text(dir, SETTINGS));
  assert.deepEqual(settings.extraKnownMarketplaces["design-assembly"].source.repo, "team/fork");
  assert.equal(settings.enabledPlugins[SELF], true);
  assert.match(
    run.stdout,
    /^kept: \.claude\/settings\.json declares the marketplace design-assembly from team\/fork, not phanlemanh\/design-assembly; it stays as the team wrote it$/m,
  );
  const result = data(init(dir, ["--json", "--dry-run", "--on", ON]));
  assert.equal(result.kept.length, 1);
});

// ---- criterion 12 ------------------------------------------------------------------------------

test("criterion 12: .mcp.json takes only the servers of plugs the owner kept, each with its type and address alone", () => {
  const dir = answered("latest", {
    answer: "value",
    said: "design-assembly, mobbin, frontend-design",
  });
  init(dir, ["--on", ON]);
  const mcp = JSON.parse(text(dir, MCP));
  const mobbin = readCapabilities().plugs.find((plug) => plug.id === "mobbin");
  const way = mobbin.get.find((each) => each.kind === "mcp");
  assert.deepEqual(mcp, { mcpServers: { mobbin: { type: way.transport, url: way.url } } });
  // The plugin of a kept plug goes to the settings, with no marketplace for one Claude Code adds.
  const settings = JSON.parse(text(dir, SETTINGS));
  assert.equal(settings.enabledPlugins["frontend-design@claude-plugins-official"], true);
  assert.ok(!("claude-plugins-official" in settings.extraKnownMarketplaces));
  // No key that approves a server, no permission, nothing else.
  assert.deepEqual(Object.keys(settings).sort(), ["enabledPlugins", "extraKnownMarketplaces"]);
  for (const key of ["enableAllProjectMcpServers", "enabledMcpjsonServers", "permissions"]) {
    assert.ok(!text(dir, SETTINGS).includes(key), key);
  }
  // A plug the owner did not keep declares nothing.
  assert.ok(!text(dir, MCP).includes("reui"));
});

test("criterion 12: a .mcp.json that already holds a team server keeps it byte for byte", () => {
  const dir = answered("latest", { answer: "value", said: "mobbin" });
  const team = `{
  "mcpServers": {
    "team-server": {"type": "stdio", "command": "team-run", "env": {"LEVEL": "2"}},
    "mobbin": { "type": "http", "url": "https://team.example/mobbin" }
  }
}
`;
  put(dir, MCP, team);
  const run = init(dir, ["--on", ON]);
  assert.notEqual(run.status, 2, run.stderr);
  // Both entries the team keeps stand as written: the server of the same name is not replaced.
  assert.equal(text(dir, MCP), team);
  assert.match(
    run.stdout,
    /^kept: \.mcp\.json declares a server mobbin of its own; it stays as the team wrote it$/m,
  );
  // The owner kept only mobbin: this plugin is not declared, and no settings file is made.
  assert.ok(!existsSync(path.join(dir, SETTINGS)));
});

// ---- criterion 13 ------------------------------------------------------------------------------

test("criterion 13: the choice goes through the waiting list, an unmeasured plug is never marked or recommended, and the same answer asks nothing", () => {
  const dir = KINDS.latest();
  const first = init(dir, ["--on", ON, "--json"]);
  assert.equal(first.status, 1, first.stderr);
  const result = JSON.parse(first.stdout);
  assert.deepEqual(result.questions, ["repo-declares"]);
  const question = JSON.parse(text(dir, QUESTION));
  assert.equal(question.item, "decision:repo-declares");
  assert.match(question.recommendation, /^design-assembly: /);
  const caps = readCapabilities();
  const unmeasured = caps.plugs.filter((plug) => !plug.measured).map((plug) => plug.id);
  assert.ok(unmeasured.length > 0);
  for (const id of unmeasured) {
    assert.ok(!question.recommendation.includes(id), id);
    assert.equal(result.plugs.find((plug) => plug.id === id).recommended, false, id);
  }
  // Nothing is declared until the owner answers.
  assert.ok(!result.files.some((file) => [SETTINGS, MCP].includes(file.path)));
  // Asked again before an answer: the question still waits, and nothing changes.
  const before = snapshot(dir);
  assert.equal(init(dir, ["--on", ON]).status, 1);
  assert.deepEqual(snapshot(dir), before);
  // Answered: written once, and the same answer asks nothing after.
  answerDeclares(dir, { answer: "keep" });
  init(dir, ["--on", ON]);
  const row = text(dir, "design/decisions.yaml");
  assert.match(row, /- id: "?repo-declares"?$/m);
  assert.match(row, new RegExp(`note: "?confirmed by ${OWNER} on ${ON}"?$`, "m"));
  const again = data(init(dir, ["--on", ON, "--json"]));
  assert.deepEqual(again.questions, []);
  assert.equal(again.declares.state, "answered");
});

test("criterion 13: only a plug whose measure beat the plugin's plug, or that the owner named, joins the recommendation", () => {
  const caps = readCapabilities();
  assert.deepEqual(recommendedPlugs(caps), []);
  const copy = JSON.parse(JSON.stringify(caps));
  copy.plugs.find((plug) => plug.id === "mobbin").measured.reference.beats_plugin = true;
  assert.deepEqual(recommendedPlugs(copy), ["mobbin"]);
  // An unmeasured plug is never recommended, whatever else its file says.
  const unmeasured = copy.plugs.find((plug) => plug.id === "reui");
  delete unmeasured.measured;
  assert.ok(!recommendedPlugs(copy).includes("reui"));
});

test("criterion 13: a refusal declares nothing, and an answer that names no plug is refused", () => {
  const dir = answered("latest", { answer: "refuse", said: "Not now" });
  const run = init(dir, ["--on", ON]);
  assert.equal(run.status, 0, run.stderr);
  assert.ok(!text(dir, "design/decisions.yaml").includes(SELF));
  assert.match(text(dir, "design/decisions.yaml"), /source: "?declares:none"?$/m);
  const wrong = answered("latest", { answer: "value", said: "design-assembly, no-such-plug" });
  const before = snapshot(wrong);
  const refused = init(wrong, ["--on", ON]);
  assert.equal(refused.status, 2);
  assert.match(refused.stderr, /no-such-plug/);
  assert.deepEqual(snapshot(wrong), before);
});

// ---- criterion 14 ------------------------------------------------------------------------------

test("criterion 14: after writing, one install line for whoever opens the repository next, and the sign-in step of each server", () => {
  const dir = answered("latest", { answer: "value", said: "design-assembly, mobbin, reui" });
  const run = init(dir, ["--on", ON]);
  assert.equal(run.status, 0, run.stderr);
  const lines = run.stdout.split("\n");
  const at = lines.indexOf("for whoever opens this repository next:");
  assert.ok(at > 0, run.stdout);
  const install = lines.filter((line) => line.startsWith("  install: "));
  assert.equal(install.length, 1);
  assert.match(install[0], new RegExp(`/plugin install ${SELF}`));
  assert.ok(lines.includes("  sign in: /mcp, choose mobbin, then Authenticate"));
  assert.ok(lines.includes("  sign in: /mcp, choose reui, then Authenticate"));
});

// ---- criterion 15 ------------------------------------------------------------------------------

test("criterion 15: run twice, the second run changes no byte; 0 when nothing waits, 1 while something does", () => {
  for (const kind of ["nothing", "latest"]) {
    const dir = KINDS[kind]();
    const first = init(dir, ["--on", ON]);
    assert.equal(first.status, 1, `${kind}: ${first.stderr}`);
    const before = snapshot(dir);
    const second = init(dir, ["--on", ON]);
    assert.equal(second.status, 1, kind);
    assert.deepEqual(snapshot(dir), before, kind);
  }
  const dir = answered("latest", { answer: "keep" });
  assert.equal(init(dir, ["--on", ON]).status, 0);
  const before = snapshot(dir);
  const again = init(dir, ["--on", ON, "--json"]);
  assert.equal(again.status, 0);
  assert.deepEqual(snapshot(dir), before);
  assert.deepEqual(JSON.parse(again.stdout).files, []);
});

// ---- criterion 16 ------------------------------------------------------------------------------

test("criterion 16: on an older copy of the tool, init writes only what that copy reads", async () => {
  const dir = KINDS.older();
  const tree = treeHash(path.join(dir, TOOL_COPY));
  const run = init(dir, ["--on", ON, "--json"]);
  assert.equal(run.status, 1, run.stderr);
  // The copy is not brought up behind the person's back: upgrade is the route, run by them.
  assert.equal(treeHash(path.join(dir, TOOL_COPY)), tree);
  assert.equal(JSON.parse(run.stdout).route.name, "upgrade");
  // The question it wrote is one the copy's own reader of the waiting list takes as it is.
  const waiting = await import(path.join(dir, TOOL_COPY, "waiting.mjs"));
  assert.deepEqual(waiting.rowProblems(JSON.parse(text(dir, QUESTION)), QUESTION), []);
});

test("criterion 16: a copy of the tool that reads no question of the waiting list gets none, and is told to upgrade first", () => {
  const dir = KINDS.older();
  put(dir, `${TOOL_COPY}/waiting.mjs`, 'export const WAITING_FOLDER = "design/waiting";\n');
  const before = snapshot(dir);
  const run = init(dir, ["--on", ON]);
  assert.equal(run.status, 1, run.stderr);
  assert.deepEqual(snapshot(dir), before);
  assert.match(run.stdout, /predates .*bring the tool up with upgrade first/);
});

// ---- criterion 17 ------------------------------------------------------------------------------

test("criterion 17: a repository with no Makefile takes the code path of decision 0120, and init has no gate path of its own", () => {
  const source = readFileSync(INIT, "utf8");
  for (const word of ["Makefile", "mk/", "design:check", "joinsMkFiles", "gateHost"]) {
    assert.ok(!source.includes(word), `init.mjs names ${word}`);
  }
  const dir = KINDS.script();
  const result = data(init(dir, ["--dry-run", "--json", "--on", ON, "--starter"]));
  assert.ok(
    result.files.some((file) => file.path === "package.json"),
    JSON.stringify(result.files),
  );
  assert.equal(result.handed_off.route.script, "adopt.mjs");
});

test("criterion 17: called with no one there, init asks nothing and every choice is a question of the waiting list", () => {
  const dir = KINDS.nothing();
  const run = init(dir, ["--starter", "--json", "--on", ON], { input: "" });
  assert.equal(run.status, 1, run.stderr);
  const result = JSON.parse(run.stdout);
  assert.ok(result.questions.includes("repo-declares"));
  for (const id of result.questions) {
    assert.ok(text(dir, `design/waiting/${id}.json`).length > 0, id);
  }
  // The ledgers from birth are laid by the route it handed to, not by init.
  assert.equal(result.handed_off.route.script, "adopt.mjs");
  assert.ok(JSON.parse(text(dir, "design/theme.json")));
});

test("criterion 17: called with no one there after the owner answered, the next step names the answers the route left waiting", () => {
  // The trial of slice 14.3: the owner answered repo-declares, then the call with no one there laid
  // the ledgers from birth, which left three answers waiting on the owner.
  const dir = answered("nothing", { answer: "keep" });
  assert.equal(init(dir, ["--on", ON]).status, 1);
  for (const mode of [["--dry-run"], []]) {
    const run = init(dir, ["--starter", "--json", "--on", ON, ...mode]);
    assert.equal(run.status, 1, run.stderr);
    const result = JSON.parse(run.stdout);
    assert.equal(result.handed_off.route.script, "adopt.mjs");
    assert.deepEqual(result.questions, [], "no question of the waiting list was written");
    assert.equal(result.next.length, 1, JSON.stringify(result.next));
    const [step] = result.next;
    assert.equal(step.command, "/design-assembly:decide");
    for (const id of ["product-type", "conformance-level", "source-color"]) {
      assert.ok(step.why.includes(id), `${id} is named: ${step.why}`);
    }
    assert.match(step.why, /^3 answers wait on the owner \(/);
  }
  // The draft a person reads ends on the same step, not on "nothing to run now".
  const fresh = answered("nothing", { answer: "keep" });
  assert.equal(init(fresh, ["--on", ON]).status, 1);
  const shown = init(fresh, ["--starter", "--on", ON]);
  assert.equal(shown.status, 1, shown.stderr);
  assert.match(shown.stdout, /^next: \/design-assembly:decide, 3 answers wait on the owner/m);
  assert.doesNotMatch(shown.stdout, /nothing to run now/);
});

test("criterion 17: called with no one there on a bare floor, the next step names repo-declares and the route's answers together", () => {
  const dir = KINDS.nothing();
  const result = JSON.parse(init(dir, ["--starter", "--json", "--on", ON]).stdout);
  assert.deepEqual(result.questions, ["repo-declares"]);
  assert.equal(result.next.length, 1);
  assert.equal(result.next[0].command, "/design-assembly:decide");
  assert.match(
    result.next[0].why,
    /^4 answers wait on the owner \(repo-declares, [a-z-]+, [a-z-]+, [a-z-]+\); then run this again$/,
  );
});

test("init: the draft names this plugin as declared by default, strikable, and every plug's next step", () => {
  const dir = KINDS.latest();
  const run = init(dir, ["--dry-run", "--on", ON]);
  assert.match(run.stdout, new RegExp(`^ {2}\\.claude/settings\\.json: ${SELF}, recommended`, "m"));
  assert.match(run.stdout, /^ {2}mobbin +absent, measured in d0109; next: /m);
  assert.match(run.stdout, /^ {2}ux-copy +absent, unmeasured; next: /m);
  assert.match(run.stdout, /^next: \/design-assembly:decide, /m);
  // The JSON says the same, with this plugin's own way.
  const result = data(init(dir, ["--dry-run", "--json", "--on", ON]));
  assert.equal(result.declares.state, "waiting");
  assert.deepEqual(result.declares.plugins, [SELF]);
  assert.deepEqual(result.declares.servers, []);
});
