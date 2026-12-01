// Contrast as a person meets it (item 18.1; limits contrast-two-pairs-only and
// hover-contrast-unchecked): the browser test of the pages measures every state in the light and
// the dark colour scheme, and, at the widest width, with the pointer on each control. Pages served
// from this machine, the repository's own browser and accessibility check, measured through the
// browser adapter as a repository's test measures; nothing calls a model or the network.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { execPath } from "node:process";
import { after, before, test } from "node:test";
import { fileURLToPath, URL } from "node:url";

import { adapter as browser } from "../templates/tools/design-assembly/adapters/playwright.mjs";
import { contrastProblems } from "../templates/tools/design-assembly/adapters/playwright-contrast-states.mjs";
import { floorFiles } from "./helpers/guided-repo.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = path.resolve(PLUGIN, "../..");
const require = createRequire(path.join(ROOT, "package.json"));
const PAGES_TEMPLATE = path.join(PLUGIN, "templates/owned/templates.spec.ts.template");

const page = (style, body) =>
  `<!doctype html><html lang="en"><head><title>t</title><style>body{margin:0;font:16px sans-serif;background:#fff;color:#111}${style}</style></head><body><main><h1>Sample</h1>${body}</main></body></html>`;
const BUTTON = "button{border:0;padding:8px 16px;color:#fff;background:#1d4ed8}";
const PAGES = {
  // Every pair passes, at rest, under the pointer, in light and in dark.
  "/fine": page(
    `${BUTTON} button:hover{background:#1e3a8a} @media (prefers-color-scheme: dark){body{background:#111;color:#eee}}`,
    "<p>Text</p><button>Save</button>",
  ),
  // Passes at rest; under the pointer the ground eases to a pale blue the white text cannot hold.
  "/hover": page(
    `${BUTTON} button{transition:background-color .15s} button:hover{background:#93c5fd}`,
    "<p>Text</p><button>Save</button>",
  ),
  // Passes in light; in dark the note keeps a dark grey on the dark ground.
  "/dark": page(
    "@media (prefers-color-scheme: dark){body{background:#111;color:#eee} .note{color:#444}}",
    '<p class="note">A note</p>',
  ),
  // The control that fails once the pointer is over its box sits behind an open veil, which lets
  // its colours through: nobody can point at it, so the measure must not. The page colours it by
  // where the pointer is, not by what the pointer hits, so only the measure's own test of what is
  // on top keeps it out. The veil holds a control of its own, which can be pointed at.
  "/covered": page(
    `${BUTTON} button.under.hot{background:#93c5fd} .veil{position:fixed;inset:0;background:transparent}`,
    '<button class="under">Behind</button><div class="veil" role="dialog" aria-label="Open"><button style="margin-top:200px">Close</button></div>' +
      "<script>document.addEventListener('mousemove',(e)=>{for(const b of document.querySelectorAll('.under')){const r=b.getBoundingClientRect();b.classList.toggle('hot',e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)}})</script>",
  ),
  // Every control is behind a veil that holds none: nothing can be pointed at.
  "/nothing": page(
    `${BUTTON} .veil{position:fixed;inset:0;background:#fff}`,
    '<button>Hidden</button><div class="veil"></div>',
  ),
  // The pointer on a row's button colours the whole row; the row's text cannot hold the colour.
  "/row": page(
    `${BUTTON} tr:hover td{background:#e5e7eb;color:#9ca3af}`,
    "<table><tbody><tr><td>Annual plan</td><td><button>Edit</button></td></tr><tr><td>Monthly plan</td><td><button>Edit</button></td></tr></tbody></table>",
  ),
};

let server;
let base;
let launched;
before(async () => {
  server = createServer((request, response) => {
    const body = PAGES[new URL(request.url, "http://x").pathname];
    response.writeHead(body ? 200 : 404, { "content-type": "text/html; charset=utf-8" });
    response.end(body ?? "");
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  base = `http://127.0.0.1:${server.address().port}`;
  launched = await browser.launch(require);
});
after(async () => {
  await launched?.close();
  await new Promise((done) => server.close(done));
});

// The accessibility check kept to contrast, as the browser adapter runs a repository's check.
const measureOn = (tab) => (scope) =>
  browser.accessibility.run(
    tab,
    [
      {
        calls: [
          { method: "withRules", args: [["color-contrast"]] },
          ...(scope ? [{ method: "include", args: [scope] }] : []),
        ],
      },
    ],
    require,
  );

async function measured(route, options, scheme = "light") {
  const context = await launched.newContext({ colorScheme: scheme });
  const tab = await context.newPage();
  await tab.goto(`${base}${route}`);
  const problems = await contrastProblems(tab, measureOn(tab), options);
  const after = await tab.evaluate(
    () => globalThis.matchMedia("(prefers-color-scheme: dark)").matches,
  );
  await context.close();
  return { problems, darkAfter: after };
}

test("a page whose every pair passes, in both schemes and under the pointer, has no problem", async () => {
  assert.deepEqual((await measured("/fine")).problems, []);
});

test("a control whose colour fails only under the pointer is found, in each scheme, by its name", async () => {
  const { problems } = await measured("/hover");
  assert.ok(problems.length > 0, "the hover state was not measured");
  assert.ok(
    problems.some((line) => line.startsWith("light, pointer on «Save»: color-contrast")),
    problems.join("\n"),
  );
  assert.ok(problems.some((line) => line.startsWith("dark, pointer on «Save»")));
  assert.ok(!problems.some((line) => line.includes("at rest")), problems.join("\n"));
  // Without the pointer, the same page passes: the failure lives in the hover state alone.
  assert.deepEqual((await measured("/hover", { pointer: false })).problems, []);
});

test("text that fails only in the dark scheme is found there, and the light scheme stays clean", async () => {
  const { problems } = await measured("/dark", { pointer: false });
  assert.ok(problems.length > 0, "the dark scheme was not measured");
  assert.ok(
    problems.every((line) => line.startsWith("dark, at rest: color-contrast")),
    problems.join("\n"),
  );
});

test("a control behind an open dialog is not pointed at, so its hover colour is not a problem", async () => {
  const { problems } = await measured("/covered");
  assert.ok(!problems.some((line) => line.includes("Behind")), problems.join("\n"));
});

test("where controls are drawn and none can be pointed at, that is said, never a silent pass", async () => {
  const { problems } = await measured("/nothing");
  assert.ok(
    problems.includes("light: none of the 1 control(s) drawn could be pointed at"),
    problems.join("\n"),
  );
});

test("the text of the row a pointed control sits in is measured with it, once for buttons alike", async () => {
  const { problems } = await measured("/row", {});
  const row = problems.filter((line) => line.startsWith("light, pointer on «Edit»"));
  assert.ok(
    row.some((line) => line.includes("Annual plan")),
    problems.join("\n"),
  );
  // The two rows' buttons look alike: the second is not pointed at again.
  assert.ok(!problems.some((line) => line.includes("Monthly plan")), problems.join("\n"));
});

test("the colour scheme the page had is given back after the measure", async () => {
  assert.equal((await measured("/fine", {}, "dark")).darkAfter, true);
  assert.equal((await measured("/fine", {}, "light")).darkAfter, false);
});

test("the browser test of the pages measures every state in both schemes, and under the pointer at its widest width", () => {
  const text = readFileSync(PAGES_TEMPLATE, "utf8");
  // The template itself runs in this repository's own browser test (make check, ui-floor).
  assert.match(
    text,
    /from "\.\.\/\.\.\/tools\/design-assembly\/adapters\/playwright-contrast-states\.mjs"/,
  );
  assert.match(text, /contrastProblems\(page, contrast, \{ pointer: width === widest \}\)/);
  assert.match(text, /withRules\(\["color-contrast"\]\)/);
  assert.match(
    text,
    /^\/\/ decision:one-main-one-h1 decision:no-sideways-scroll decision:wcag-aa/m,
  );
});

// ---- a repository in operation ----------------------------------------------------------------

const PAGES_TEST = "tests/e2e/templates.spec.ts";
const MEASURE = "tools/design-assembly/adapters/playwright-contrast-states.mjs";
const made = [];
after(() => {
  for (const dir of made) rmSync(dir, { recursive: true, force: true });
});
const runScript = (script, ...args) => spawnSync(execPath, [script, ...args], { encoding: "utf8" });
const put = (dir, file, content) => {
  mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  writeFileSync(path.join(dir, file), content);
};
const gateOf = (dir) =>
  runScript(path.join(dir, "tools/design-assembly/check.mjs"), "--target", dir);

test("a real upgrade of a repository the previous release left keeps its own pages test, and its gate green", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "contrast-states-"));
  made.push(dir);
  for (const [file, content] of Object.entries(floorFiles())) put(dir, file, content);
  assert.equal(runScript(path.join(PLUGIN, "scripts/apply.mjs"), "--target", dir).status, 0);
  // As the previous release left it: the repository's own pages test, which measures contrast in
  // the light scheme at rest only, and a copy of the tool without the measure.
  const own = "// The repository's own test of its pages, as a release before 0.102.0 laid it.\n";
  put(dir, PAGES_TEST, own);
  rmSync(path.join(dir, MEASURE));
  rmSync(path.join(dir, "tools/design-assembly/adapters/playwright-contrast-states.d.mts"));
  assert.equal(gateOf(dir).status, 0, gateOf(dir).stdout + gateOf(dir).stderr);
  const done = runScript(path.join(PLUGIN, "scripts/upgrade.mjs"), "--target", dir);
  assert.equal(done.status, 0, done.stdout + done.stderr);
  assert.equal(
    readFileSync(path.join(dir, PAGES_TEST), "utf8"),
    own,
    "the upgrade wrote the pages test",
  );
  assert.ok(existsSync(path.join(dir, MEASURE)), "the upgrade did not bring the measure");
  assert.equal(gateOf(dir).status, 0, gateOf(dir).stdout + gateOf(dir).stderr);
});
