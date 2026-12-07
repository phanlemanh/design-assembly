// init, the one command to start with (spec 0019, slice 14.2, criteria 8 to 17; spec 0028): it
// detects the repository, the session and the machine without asking, shows one whole draft,
// chooses what the repository declares by the recommendation and declares it on the setup's list
// (spec 0028 changed criteria 13 and 17: nothing is asked), reads an answer an older plugin left on
// the waiting list as the owner's, and merges the set into .claude/settings.json and .mcp.json,
// never writing over what a team keeps there. Every
// call runs on a throwaway repository with a folder of stand-in programs for PATH: no network, and
// no program of the machine but node and git.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { after, test } from "node:test";

import { readCapabilities } from "../scripts/capabilities.mjs";
import { DECLARED_NOTE } from "../templates/tools/design-assembly/waiting.mjs";
import { recommendedPlugs } from "../scripts/init.mjs";
import { installedTree, readStamp, TOOL_COPY, treeHash, VERSION } from "../scripts/stamp.mjs";
import { cleanup, put, snapshot, text } from "./helpers/core-family.mjs";
import { answerDeclares, fakePath, init, INIT, KINDS, ON } from "./helpers/init-repo.mjs";

after(cleanup);

const SETTINGS = ".claude/settings.json";
const MCP = ".mcp.json";
const QUESTION = "design/waiting/repo-declares.json";
const SELF = "design-assembly@design-assembly";
// The plugin that brings ux-copy, the plug the owner named at the content socket (decision 0188).
const OWNER_NAMED = "design@knowledge-work-plugins";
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
// A repository whose owner answered the question an older plugin asked about what it declares.
function answered(kind, fields) {
  const dir = KINDS[kind]();
  answerDeclares(dir, fields);
  return dir;
}
// The lines of the setup's list, from the waiting list.
const setupLines = (dir) =>
  readdirSync(path.join(dir, "design/waiting"))
    .filter((name) => /^chosen-setup-\d+\.json$/.test(name))
    .flatMap((name) => JSON.parse(text(dir, `design/waiting/${name}`)).choices);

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
    assert.match(shown.stdout, /^destination:$/m, kind);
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
  // An answer an older plugin left: the declarations and the row are on the list, and the
  // answered question is taken away.
  const dir = answered("latest", { answer: "value", said: "design-assembly, mobbin" });
  const before = snapshot(dir);
  const planned = data(init(dir, ["--dry-run", "--json", "--on", ON]));
  // The fixture predates the lengths: the setup lays them, as on every route but upgrade.
  const lengths = [".claude/rules/design-assembly.md", "design/defaults.json", "src/index.css"];
  assert.deepEqual(
    paths(planned.files),
    [MCP, SETTINGS, "design/decisions.yaml", QUESTION, ...lengths].sort(),
  );
  assert.equal(planned.files.find((file) => file.path === QUESTION).change, "delete");
  init(dir, ["--json", "--on", ON]);
  const after = snapshot(dir);
  assert.deepEqual(
    changed(before, after),
    [MCP, SETTINGS, "design/decisions.yaml", ...lengths].sort(),
  );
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
  assert.notEqual(run.status, 2, run.stderr);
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
  assert.notEqual(run.status, 2, run.stderr);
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

test("criterion 13: the choice is declared, not asked: the recommendation, an unmeasured plug never in it, and the same run changes nothing", () => {
  const dir = KINDS.latest();
  const first = init(dir, ["--on", ON, "--json"]);
  assert.notEqual(first.status, 2, first.stderr);
  const result = JSON.parse(first.stdout);
  // Nothing is asked (spec 0028): no question waits, the row is written and declared.
  assert.ok(!result.questions.includes("repo-declares"));
  assert.ok(!existsSync(path.join(dir, QUESTION)));
  assert.equal(result.declares.state, "declared");
  const row = text(dir, "design/decisions.yaml");
  assert.match(row, /- id: "?repo-declares"?$/m);
  // This plugin, then the plug the owner named at a socket (decision 0188): ux-copy at content.
  const caps = readCapabilities();
  const names = [SELF.split("@")[0], ...recommendedPlugs(caps)];
  assert.deepEqual(names, ["design-assembly", "ux-copy"]);
  assert.match(row, new RegExp(`source: "?declares:${names.join(",")}"?$`, "m"));
  assert.ok(row.includes(DECLARED_NOTE));
  // Its line on the setup's list says what was chosen, on what, and how to change it.
  const line = setupLines(dir).find((each) => each.where === "decision:repo-declares");
  assert.ok(line, JSON.stringify(setupLines(dir)));
  assert.match(line.what, /^the repository declares design-assembly, ux-copy /);
  assert.match(line.change, /run init\.mjs again$/);
  const unmeasured = caps.plugs.filter((plug) => !plug.measured).map((plug) => plug.id);
  assert.ok(unmeasured.length > 0);
  for (const id of unmeasured) {
    assert.ok(!line.what.includes(id), id);
    assert.equal(result.plugs.find((plug) => plug.id === id).recommended, false, id);
  }
  // Declared, so merged: this plugin is in the settings, and the plugin ux-copy comes in.
  const enabled = JSON.parse(text(dir, SETTINGS)).enabledPlugins;
  assert.equal(enabled[SELF], true);
  assert.equal(enabled[OWNER_NAMED], true);
  // Run again: the row stands, and nothing changes.
  const before = snapshot(dir);
  const again = data(init(dir, ["--on", ON, "--json"]));
  assert.deepEqual(snapshot(dir), before);
  assert.equal(again.declares.state, "answered");
});

test("criterion 13: only a plug whose measure beat the plugin's plug, or that the owner named, joins the recommendation", () => {
  const caps = readCapabilities();
  // As shipped: no plug beat the plugin's plug by a plugin or a server, and the owner named one,
  // ux-copy at the content socket (decision 0188).
  assert.deepEqual(recommendedPlugs(caps), ["ux-copy"]);
  const copy = JSON.parse(JSON.stringify(caps));
  // Its measure did not beat the plugin's plug: without the owner's word it is not recommended.
  const named = copy.plugs.find((plug) => plug.id === "ux-copy");
  assert.equal(named.measured.content.beats_plugin, false);
  delete named.recommended_by_owner;
  assert.deepEqual(recommendedPlugs(copy), []);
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
  // The repository's own cards still wait on the sheet: 1, never 2.
  assert.equal(run.status, 1, run.stderr);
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
  assert.equal(run.status, 1, run.stderr);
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
    const first = init(dir, ["--on", ON, "--json"]);
    assert.notEqual(first.status, 2, `${kind}: ${first.stderr}`);
    const before = snapshot(dir);
    const second = init(dir, ["--on", ON, "--json"]);
    const result = data(second);
    // 1 while a card waits on the owner or a route waits on a person, else 0.
    const waits = result.cards > 0 || result.next.some((step) => step.command.startsWith("/"));
    assert.equal(second.status, waits ? 1 : 0, `${kind}: ${second.stdout}`);
    assert.deepEqual(snapshot(dir), before, kind);
  }
  const dir = answered("latest", { answer: "keep" });
  assert.notEqual(init(dir, ["--on", ON]).status, 2);
  const before = snapshot(dir);
  const again = init(dir, ["--on", ON, "--json"]);
  assert.notEqual(again.status, 2);
  assert.deepEqual(snapshot(dir), before);
  assert.deepEqual(JSON.parse(again.stdout).files, []);
});

// ---- criterion 16 ------------------------------------------------------------------------------
// Since spec 0030 (criterion 9) init runs the upgrade first on an older copy of the tool, so what
// the setup writes is read by the copy the repository then has.

test("criterion 16: on an older copy of the tool, init brings the tool up first, and the copy reads what the setup wrote", async () => {
  const dir = KINDS.older();
  const run = init(dir, ["--on", ON, "--json"]);
  assert.equal(run.status, 1, run.stderr);
  assert.equal(JSON.parse(run.stdout).route.name, "upgrade");
  // The copy is the plugin's own now: the upgrade ran inside init.
  assert.equal(treeHash(path.join(dir, TOOL_COPY)), installedTree());
  assert.equal(readStamp(dir).version, VERSION);
  // The list of the setup it wrote is one the copy's own reader of the waiting list takes as it is.
  const waiting = await import(path.join(dir, TOOL_COPY, "waiting.mjs"));
  const lists = readdirSync(path.join(dir, "design/waiting")).filter((name) =>
    name.startsWith("chosen-setup-"),
  );
  assert.ok(lists.length > 0);
  for (const name of lists) {
    const file = `design/waiting/${name}`;
    assert.deepEqual(waiting.rowProblems(JSON.parse(text(dir, file)), file), []);
  }
});

test("criterion 16: a copy of the tool that reads no list of the setup is brought up before the list is written", async () => {
  const dir = KINDS.older();
  put(dir, `${TOOL_COPY}/waiting.mjs`, 'export const WAITING_FOLDER = "design/waiting";\n');
  const run = init(dir, ["--on", ON]);
  assert.equal(run.status, 1, run.stderr);
  assert.equal(treeHash(path.join(dir, TOOL_COPY)), installedTree());
  const waiting = await import(path.join(dir, TOOL_COPY, "waiting.mjs"));
  assert.equal(typeof waiting.rowProblems, "function");
  assert.ok(
    readdirSync(path.join(dir, "design/waiting")).some((name) => name.startsWith("chosen-setup-")),
  );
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

test("criterion 17: called with no one there, init asks nothing: what is easy to change again is declared, and the owner's cards wait on one sheet", () => {
  const dir = KINDS.nothing();
  const run = init(dir, ["--starter", "--json", "--on", ON], { input: "" });
  assert.notEqual(run.status, 2, run.stderr);
  const result = JSON.parse(run.stdout);
  assert.ok(!result.questions.includes("repo-declares"));
  for (const id of result.questions) {
    assert.ok(text(dir, `design/waiting/${id}.json`).length > 0, id);
  }
  const declared = setupLines(dir).map((line) => line.where);
  for (const where of ["decision:repo-declares", "decision:product-type"]) {
    assert.ok(declared.includes(where), `${where}: ${declared.join(", ")}`);
  }
  // The ledgers from birth are laid by the route it handed to, not by init.
  assert.equal(result.handed_off.route.script, "adopt.mjs");
  assert.ok(JSON.parse(text(dir, "design/theme.json")));
});

test("criterion 17: called with no one there after an older plugin's answer, the next step is the one sheet of the owner's cards", () => {
  const dir = answered("nothing", { answer: "keep" });
  for (const mode of [["--dry-run"], []]) {
    const run = init(dir, ["--starter", "--json", "--on", ON, ...mode]);
    assert.equal(run.status, 1, run.stderr);
    const result = JSON.parse(run.stdout);
    assert.equal(result.handed_off.route.script, "adopt.mjs");
    const [step] = result.next;
    assert.equal(step.command, "/design-assembly:decide");
    assert.equal(step.why, `${result.cards} card(s) wait on the owner, on one sheet`);
    assert.ok(result.cards > 0);
  }
  // The draft a person reads ends on the same step, not on "nothing to run now".
  const fresh = answered("nothing", { answer: "keep" });
  const shown = init(fresh, ["--starter", "--on", ON]);
  assert.equal(shown.status, 1, shown.stderr);
  assert.match(shown.stdout, /^next: \/design-assembly:decide, \d+ card\(s\) wait on the owner/m);
  assert.doesNotMatch(shown.stdout, /nothing to run now/);
});

test("init: the draft names this plugin as declared by default, how to change it, and every plug's next step", () => {
  const dir = KINDS.latest();
  const run = init(dir, ["--dry-run", "--on", ON]);
  assert.match(
    run.stdout,
    new RegExp(
      `^ {2}\\.claude/settings\\.json: ${SELF}, ${OWNER_NAMED}, chosen by the machine and declared`,
      "m",
    ),
  );
  assert.match(
    run.stdout,
    /^ {2}the repository declares design-assembly, ux-copy .*; to change: /m,
  );
  assert.match(run.stdout, /^ {2}mobbin +absent, measured in d0109; next: /m);
  assert.match(run.stdout, /^ {2}ux-copy +absent, measured in d0161; next: /m);
  // The JSON says the same, with this plugin's own way.
  const result = data(init(dir, ["--dry-run", "--json", "--on", ON]));
  assert.equal(result.declares.state, "declared");
  assert.deepEqual(result.declares.plugins, [SELF, OWNER_NAMED]);
  assert.deepEqual(result.declares.servers, []);
});
