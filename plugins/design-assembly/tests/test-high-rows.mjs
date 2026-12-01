// The high-severity rows of item 18.4 a change of this plugin can close: the book's own folder is
// read from where the command runs (limit book-out-inside-target), and an adopted repository goes
// red at once when a stylesheet value changes without the token command (limit
// adopted-repo-token-staleness).
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { env as processEnv, execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { floorFiles } from "./helpers/guided-repo.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const made = [];
after(() => {
  for (const dir of made) rmSync(dir, { recursive: true, force: true });
});
const folder = (name) => {
  const dir = mkdtempSync(path.join(tmpdir(), `${name}-`));
  made.push(dir);
  return dir;
};
function floor() {
  const dir = folder("high-rows");
  for (const [file, content] of Object.entries(floorFiles())) {
    mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    writeFileSync(path.join(dir, file), content);
  }
  return dir;
}
const run = (script, args, cwd) =>
  spawnSync(execPath, [path.join(PLUGIN, "scripts", script), ...args], { encoding: "utf8", cwd });

test("a relative folder for the book is read from where the command runs, never inside the target", () => {
  const target = floor();
  assert.equal(run("apply.mjs", ["--target", target]).status, 0);
  const here = realpathSync(folder("book-out"));
  const book = run("book.mjs", ["--target", target, "--out", "book", "--dry-run", "--json"], here);
  assert.equal(book.status, 0, book.stderr);
  const [page] = JSON.parse(book.stdout).files;
  assert.equal(path.resolve(target, page.path), path.join(here, "book", "book.html"));
  assert.ok(!existsSync(path.join(target, "book")));
});

test("with no folder named, the book goes to coverage/design-book of the target, as before", () => {
  const target = floor();
  assert.equal(run("apply.mjs", ["--target", target]).status, 0);
  const book = run("book.mjs", ["--target", target, "--dry-run", "--json"], folder("book-out"));
  assert.equal(book.status, 0, book.stderr);
  const [page] = JSON.parse(book.stdout).files;
  assert.equal(
    path.resolve(target, page.path),
    path.join(target, "coverage/design-book/book.html"),
  );
});

test("in an adopted repository a value changed in the stylesheet, the token command not run, turns the gate red at once", () => {
  const target = floor();
  const adopted = run("adopt.mjs", ["--target", target, "--conformance-level", "AA"]);
  assert.ok([0, 1].includes(adopted.status), adopted.stderr);
  const gate = () =>
    spawnSync(
      execPath,
      [path.join(target, "tools/design-assembly/check.mjs"), "--target", target],
      { encoding: "utf8" },
    );
  assert.equal(gate().status, 0, gate().stdout + gate().stderr);
  const css = path.join(target, "src/index.css");
  writeFileSync(
    css,
    readFileSync(css, "utf8").replace(/--primary: [^;]+;/, "--primary: oklch(0.95 0.01 90);"),
  );
  const red = gate();
  assert.equal(red.status, 1);
  assert.match(red.stdout + red.stderr, /color-contrast: --primary on --background/);
  assert.match(
    red.stdout + red.stderr,
    /design-tokens: design\/tokens\.json is not what src\/index\.css gives/,
  );
});

// ---- the brief before a screen is built (limit brief-run-before-building-unheld) ----------------

const ROOT = path.resolve(PLUGIN, "../..");
const HOOK = path.join(PLUGIN, "scripts/brief-first.mjs");
const hooked = (input, env = {}) =>
  spawnSync(execPath, [HOOK, "--hook"], {
    encoding: "utf8",
    input: JSON.stringify(input),
    env: { ...processEnv, ...env },
  });
const edit = (file, cwd = ROOT) => ({
  hook_event_name: "PreToolUse",
  tool_name: "Edit",
  cwd,
  tool_input: { file_path: path.join(cwd, file) },
});

test("an edit of the file that draws a screen is stopped until that screen's brief ran, and says the call", () => {
  const marks = folder("brief-marks");
  const stopped = hooked(edit("src/example/ReferenceScreen.tsx"), {
    DESIGN_ASSEMBLY_BRIEFS: marks,
  });
  assert.equal(stopped.status, 2, stopped.stdout + stopped.stderr);
  assert.match(stopped.stderr, /brief\.mjs reference --target/);
  // The brief run, its mark is left outside the repository, and the edit goes on.
  const brief = spawnSync(
    execPath,
    [path.join(PLUGIN, "scripts/brief.mjs"), "reference", "--target", ROOT],
    {
      encoding: "utf8",
      env: { ...processEnv, DESIGN_ASSEMBLY_BRIEFS: marks },
    },
  );
  assert.ok([0, 1].includes(brief.status), brief.stderr);
  const other = hooked(edit("src/example/ReferenceScreen.tsx"), { DESIGN_ASSEMBLY_BRIEFS: marks });
  assert.equal(other.status, 0, other.stderr);
});

test("an edit of a file of no one screen, a tool other than an edit, or a folder with no ledger of screens is let through", () => {
  const marks = folder("brief-marks");
  const env = { DESIGN_ASSEMBLY_BRIEFS: marks };
  assert.equal(hooked(edit("src/components/ui/button.tsx"), env).status, 0);
  assert.equal(hooked(edit("README.md"), env).status, 0);
  assert.equal(
    hooked({ ...edit("src/example/ReferenceScreen.tsx"), tool_name: "Read" }, env).status,
    0,
  );
  const elsewhere = folder("no-ledger");
  writeFileSync(path.join(elsewhere, "App.tsx"), "export const App = () => null;\n");
  assert.equal(hooked(edit("App.tsx", elsewhere), env).status, 0);
  // Input it cannot read never stops anything.
  const broken = spawnSync(execPath, [HOOK, "--hook"], { encoding: "utf8", input: "{ not json" });
  assert.equal(broken.status, 0);
});

test("a brief read more than a working day ago is read again; a path given from the folder of the session is placed", async () => {
  const { waitsForBrief } = await import("../scripts/brief-first.mjs");
  const { markBrief, BRIEF_FRESH_MS } = await import("../scripts/brief-marks.mjs");
  const marks = folder("brief-marks");
  const before = processEnv.DESIGN_ASSEMBLY_BRIEFS;
  processEnv.DESIGN_ASSEMBLY_BRIEFS = marks;
  try {
    markBrief(ROOT, "reference");
    const relative = {
      ...edit("src/example/ReferenceScreen.tsx"),
      tool_input: { file_path: "src/example/ReferenceScreen.tsx" },
    };
    assert.equal(waitsForBrief(relative), null);
    assert.match(
      waitsForBrief(relative, Date.now() + BRIEF_FRESH_MS + 60000),
      /brief\.mjs reference/,
    );
    // A new file the ledger does not list yet is let through.
    assert.equal(waitsForBrief(edit("src/example/NewScreen.tsx")), null);
  } finally {
    if (before === undefined) delete processEnv.DESIGN_ASSEMBLY_BRIEFS;
    else processEnv.DESIGN_ASSEMBLY_BRIEFS = before;
  }
});
