// Where a plug comes from (specification 0019, slice 14.1, criteria 1 to 7): each plug file says
// where to get its plug in a key `get`, a list of ways of five kinds; the shape check is red, naming
// the file, when a way lacks a field of its kind, carries a field it does not know, is of no kind, or
// is an mcp way that carries a header, an environment value or a secret; the plug board prints a
// `next:` line under each plug from outside that is not here, the sign-in step for one that waits
// for a sign-in, and nothing new for one that is here; and apart from those lines, it and the other
// commands print what plugin 0.80.0 printed. Nothing calls a model or the network.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { after, test } from "node:test";

import {
  coreFiles,
  coreProblems,
  plugProblems,
  readCapabilities,
  WAY_KINDS,
} from "../scripts/capabilities.mjs";
import { boardOf, carryOut, plan, report } from "../scripts/plugs.mjs";
import { cleanup, empty, PLUGIN, ROOT } from "./helpers/core-family.mjs";
import { KINDS, observe, readRecord } from "./helpers/plug-board.mjs";
import { beforeCoreShift } from "./helpers/core-shift-0.88.0.mjs";

after(cleanup);

const real = readCapabilities();
const { table } = real;
const ON = "2026-11-29";
const NEXT = /^ {6}next: /;
const VERSION = JSON.parse(
  readFileSync(path.join(PLUGIN, ".claude-plugin/plugin.json"), "utf8"),
).version;

// A plug of the fixture, with one way of each kind it is given.
const at = "references/plugs/fixture.json";
const base = {
  id: "fixture",
  about: "A fixture plug.",
  sockets: ["handoff"],
  names: ["fixture"],
  needs: [],
  file: at,
};
const read = { read_on: ON, read_from: "https://example.com/docs" };
const ways = {
  plugin: {
    kind: "plugin",
    plugin: "fixture",
    marketplace: "fixture-market",
    source: "maker/fixture-market",
    ...read,
  },
  mcp: {
    kind: "mcp",
    server: "fixture",
    transport: "http",
    url: "https://mcp.example.com/mcp",
    ...read,
  },
  package: { kind: "package", package: "@maker/fixture", registry: "npm", ...read },
  machine: {
    kind: "machine",
    thing: "Fixture 1",
    probe: "fixture --version",
    install: "https://example.com/download",
    ...read,
  },
  service: { kind: "service", url: "https://example.com/signup", ...read },
};
const problems = (get) => plugProblems([{ ...base, get }], table);

test("criterion 1: every plug file says where to get its plug, in ways of the five kinds", () => {
  assert.deepEqual(Object.keys(WAY_KINDS).sort(), [
    "machine",
    "mcp",
    "package",
    "plugin",
    "service",
  ]);
  assert.equal(real.plugs.length, 12);
  for (const plug of real.plugs) {
    assert.ok(Array.isArray(plug.get) && plug.get.length > 0, `${plug.id}: no get`);
    for (const way of plug.get) assert.ok(way.kind in WAY_KINDS, `${plug.id}: ${way.kind}`);
  }
  assert.deepEqual(plugProblems(real.plugs, table), []);
  assert.deepEqual(problems(Object.values(ways)), []);
});

test("criterion 1, broken: a way that lacks a field, carries an unknown one or is of no kind is red with its file", () => {
  const noUrl = Object.fromEntries(Object.entries(ways.service).filter(([key]) => key !== "url"));
  const cases = [
    [undefined, `${at}: get is a list of the ways to get the plug, each of one kind`],
    [[], `${at}: get is a list of the ways to get the plug, each of one kind`],
    [[noUrl], `${at}: get way 1 (service) lacks url`],
    [
      [{ ...ways.plugin, colour: "red" }],
      `${at}: get way 1 (plugin) carries the unknown field 'colour'`,
    ],
    [
      [{ ...ways.package, kind: "robot" }],
      `${at}: get way 1 is of kind robot, which is none of ${Object.keys(WAY_KINDS).join(", ")}`,
    ],
    [
      [ways.service, { ...ways.machine, read_on: "yesterday" }],
      `${at}: get way 2 (machine) was read on no day written YYYY-MM-DD`,
    ],
    [[{ ...ways.service, read_from: undefined }], `${at}: get way 1 (service) lacks read_from`],
    [
      [{ ...ways.service, read_from: "example.com" }],
      `${at}: get way 1 (service) was read from no https address`,
    ],
    [
      [{ ...ways.machine, probe: "fixture --version; rm -rf ~" }],
      `${at}: get way 1 (machine) probe is one read-only command, with no ; | & > < $ or backtick`,
    ],
    [
      [{ ...ways.mcp, transport: "carrier-pigeon" }],
      `${at}: get way 1 (mcp) transport is http or sse`,
    ],
    [
      [{ ...ways.plugin, source: "not a repository" }],
      `${at}: get way 1 (plugin) source is a GitHub repository written owner/name`,
    ],
    [
      [{ ...ways.service, unconfirmed: "Not A Row" }],
      `${at}: get way 1 (service) unconfirmed names a row of the limits ledger, written in-dashes`,
    ],
  ];
  for (const [get, said] of cases) assert.deepEqual(problems(get), [said], JSON.stringify(get));
});

test("criterion 5, broken: an mcp way that carries a header, an environment value or a secret is red", () => {
  const said = (what) =>
    `${at}: get way 1 (mcp) carries ${what}: an mcp way holds its server, transport and address, never a header, an environment value or a secret`;
  const cases = [
    [{ headers: { Authorization: "Bearer x" } }, said("headers")],
    [{ env: { FIXTURE_TOKEN: "abc" } }, said("env")],
    [{ token: "abc" }, said("token")],
    [{ url: "https://mcp.example.com/mcp?api_key=abc" }, said("a value that looks like a secret")],
    [{ url: "https://user:pass@mcp.example.com/mcp" }, said("a value that looks like a secret")],
    [{ server: "Bearer abc" }, said("a value that looks like a secret")],
  ];
  for (const [change, message] of cases) {
    assert.deepEqual(problems([{ ...ways.mcp, ...change }]), [message], JSON.stringify(change));
  }
  // No mcp way of the real plug files carries one.
  for (const plug of real.plugs) {
    for (const way of plug.get.filter((each) => each.kind === "mcp")) {
      assert.deepEqual(
        Object.keys(way).sort(),
        [
          "kind",
          "read_from",
          "read_on",
          "server",
          "transport",
          "url",
          ...(way.unconfirmed ? ["unconfirmed"] : []),
        ].sort(),
      );
    }
  }
});

test("criterion 2: every way says the day and the page it was read on, the trial page names each plug, and each unconfirmed way is an open limit", () => {
  const page = readFileSync(path.join(ROOT, "docs/trials/where-each-plug-comes-from.md"), "utf8");
  const limits = JSON.parse(
    readFileSync(path.join(PLUGIN, "references/limits.json"), "utf8"),
  ).limits;
  for (const plug of real.plugs) {
    assert.ok(page.includes(`\`${plug.id}\``), `${plug.id} is not on the trial page`);
    for (const way of plug.get) {
      assert.match(way.read_on, /^\d{4}-\d{2}-\d{2}$/, plug.id);
      assert.match(way.read_from, /^https:\/\//, plug.id);
      assert.ok(
        page.includes(way.read_from),
        `${plug.id}: ${way.read_from} is not on the trial page`,
      );
      if (way.unconfirmed) {
        const row = limits.find((each) => each.id === way.unconfirmed);
        assert.ok(row && row.status === "open", `${plug.id}: ${way.unconfirmed} is no open limit`);
      }
    }
  }
});

// The board of a repository with no ledger, in a session that holds the given names.
const boardIn = (session) => {
  const planned = plan(empty(), { on: ON, session });
  return carryOut(empty(), planned, true);
};
const candidate = (result, socket, id) =>
  result.sockets.find((each) => each.id === socket).candidates.find((each) => each.id === id);

test("criterion 3: under each plug from outside that is not here the board prints one next line taken from get, and the JSON carries it", () => {
  const result = boardIn({ skills: ["frontend-design"], servers: ["reui"], signIn: [] });
  const text = report(result);
  const lines = text.split("\n");
  // Every plug from outside that is absent has its line, below its own line and before the next
  // plug's.
  for (const socket of result.sockets) {
    for (const each of socket.candidates.filter((item) => item.state === "absent")) {
      assert.ok(each.next && each.next.length > 0, `${socket.id}/${each.id}: no next`);
      assert.ok(lines.includes(`      next: ${each.next}`), `${socket.id}/${each.id}`);
    }
  }
  const head = lines.findIndex((line) => line.startsWith("    ux-copy                absent"));
  assert.match(lines[head + 1], NEXT);
  const design = candidate(result, "design-review", "design-critique");
  assert.equal(design.state, "absent");
  assert.match(design.next, /\/plugin install design@knowledge-work-plugins/);
  assert.ok(lines.includes(`      next: ${design.next}`));
  const axe = candidate(result, "design-review", "axe");
  assert.match(axe.next, /npm install @axe-core\/playwright/);
  // A plug that is here prints nothing new, and carries no next in the JSON.
  const here = candidate(result, "screen-build", "frontend-design");
  assert.equal(here.state, "in-session");
  assert.equal(here.next, undefined);
  const after =
    lines[lines.findIndex((line) => line.startsWith("    frontend-design        in-session")) + 1];
  assert.doesNotMatch(after, NEXT);
  const reui = candidate(result, "components", "reui");
  assert.equal(reui.next, undefined);
  // One next line for each plug from outside that is not here, and no other.
  const absent = result.sockets.flatMap((socket) =>
    socket.candidates.filter((each) => each.state === "absent"),
  );
  assert.equal(lines.filter((line) => NEXT.test(line)).length, absent.length);
});

test("criterion 4: a plug that waits for a sign-in prints the sign-in step instead of the install step", () => {
  const result = boardIn({ skills: [], servers: [], signIn: ["mobbin"] });
  const mobbin = candidate(result, "reference", "mobbin");
  assert.equal(mobbin.state, "needs-sign-in");
  assert.match(mobbin.next, /^sign in: \/mcp, choose mobbin, then Authenticate/);
  assert.doesNotMatch(mobbin.next, /claude mcp add|\/plugin install/);
  assert.ok(report(result).split("\n").includes(`      next: ${mobbin.next}`));
  // The same plug, absent, prints how to get it.
  const absent = candidate(boardIn(null), "reference", "mobbin");
  assert.equal(absent.state, "absent");
  assert.match(
    absent.next,
    /claude mcp add --transport http mobbin https:\/\/api\.mobbin\.com\/mcp/,
  );
});

// A text with the next lines taken out; a JSON result with the next keys taken out.
const withoutNext = (text) =>
  text
    .split("\n")
    .filter((line) => !NEXT.test(line))
    .join("\n");
const withoutNextKeys = (text) => {
  const data = JSON.parse(text);
  for (const socket of data.sockets ?? []) {
    // The roles of a plug came with spec 0032, after the next lines.
    for (const each of socket.candidates) {
      delete each.next;
      delete each.roles;
    }
  }
  return data;
};

for (const kind of Object.keys(KINDS)) {
  test(`criterion 3: on the ${kind} repository, apart from the next lines no byte moved since 0.80.0`, () => {
    const before = readRecord().kinds[kind];
    const now = observe(KINDS[kind](), VERSION);
    for (const command of Object.keys(before)) {
      const label = `${kind}, ${command}`;
      assert.equal(now[command].exit, before[command].exit, `${label}: exit`);
      assert.equal(now[command].err, before[command].err, `${label}: errors`);
      if (command.endsWith("--json")) {
        assert.deepEqual(withoutNextKeys(now[command].out), JSON.parse(before[command].out), label);
      } else {
        assert.equal(
          withoutNext(beforeCoreShift(now[command].out, kind)),
          before[command].out,
          label,
        );
      }
    }
    // The board did gain its lines.
    assert.ok(
      now.plugs.out.split("\n").some((line) => NEXT.test(line)),
      `${kind}: no next line`,
    );
  });
}

test("criterion 6: the clean core stays clean, the plug files the only place that names an outside tool", () => {
  const core = coreFiles().map((file) => ({
    path: file,
    text: readFileSync(path.join(PLUGIN, file), "utf8"),
  }));
  assert.deepEqual(coreProblems(real.plugs, core), []);
  // The names a way gets a plug by stay in the plug files too.
  const named = new Set(
    real.plugs.flatMap((plug) =>
      plug.get.flatMap((way) => [way.marketplace, way.package, way.source].filter(Boolean)),
    ),
  );
  for (const file of core) {
    for (const name of named) assert.ok(!file.text.includes(name), `${file.path} names ${name}`);
  }
});

test("criterion 7: the README installs from the public marketplace, and no install line uses an absolute path", () => {
  const readme = readFileSync(path.join(PLUGIN, "README.md"), "utf8");
  const installs = readme
    .split("\n")
    .filter((line) => /^\/plugin (marketplace add|install)\b/.test(line.trim()));
  assert.ok(installs.length >= 2, "no install line");
  for (const line of installs) {
    assert.doesNotMatch(line, /\s(\/|~|[A-Za-z]:\\)/, `an install line with a local path: ${line}`);
  }
  assert.ok(
    installs.some((line) =>
      /^\/plugin marketplace add [\w.-]+\/design-assembly$/.test(line.trim()),
    ),
  );
  // Seen failing: the old line is caught.
  assert.match("/plugin marketplace add /absolute/path/to/design-assembly", /\s(\/|~|[A-Za-z]:\\)/);
});

test("the board's next line of a plug in a repository with no ledger is the same through the command", () => {
  const board = boardOf(empty(), real, [], { skills: [], servers: [], signIn: [] });
  const figma = board
    .find((socket) => socket.id === "foundations")
    .candidates.find((each) => each.id === "figma");
  assert.match(figma.next, /figma/);
});
