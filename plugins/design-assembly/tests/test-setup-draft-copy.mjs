// The copy the draft of init runs on (issue #347): it never carries a secret or a file git ignores
// into the system's temporary folder, and it still carries what the run reads — the repository's
// files, the installed packages, and the files git ignores that the setup merges into.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, test } from "node:test";

import { Refusal } from "../scripts/command.mjs";
import { draftCopy, dropCopy } from "../scripts/setup-draft.mjs";

const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

function repo(files, { git }) {
  const root = mkdtempSync(path.join(tmpdir(), "draft-copy-"));
  made.push(root);
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    writeFileSync(path.join(root, file), text);
  }
  if (git) {
    const init = spawnSync("git", ["init", "--quiet"], { cwd: root, encoding: "utf8" });
    assert.equal(init.status, 0, init.stderr);
  }
  return root;
}

function copied(root) {
  const copy = draftCopy(root);
  const has = (file) => existsSync(path.join(copy, file));
  return { copy, has };
}

const SECRETS = {
  ".env": "TOKEN=1",
  ".env.local": "TOKEN=2",
  ".env.production": "TOKEN=3",
  "certs/server.pem": "key",
  "deploy.key": "key",
  "credentials.json": "{}",
};

test("the draft's copy carries no secret and no file git ignores, and keeps what the run reads", () => {
  const root = repo(
    {
      ...SECRETS,
      ".gitignore": [
        ".env*",
        "!.env.example",
        "dist/",
        "session.har",
        "local-auth.json",
        ".claude/",
        "",
      ].join("\n"),
      ".env.example": "TOKEN=",
      "session.har": "{}",
      "local-auth.json": "{}",
      "dist/app.js": "built",
      "src/index.css": ":root{}",
      "src/App.tsx": "export {}",
      "package.json": "{}",
      "node_modules/pkg/package.json": "{}",
      "packages/web/node_modules/lib/package.json": "{}",
      ".claude/settings.json": "{}",
      ".claude/settings.local.json": "{}",
    },
    { git: true },
  );
  const { copy, has } = copied(root);
  try {
    for (const file of [...Object.keys(SECRETS), "session.har", "local-auth.json", "dist/app.js"]) {
      assert.equal(has(file), false, `${file} must not be copied`);
    }
    assert.equal(
      has(".claude/settings.local.json"),
      false,
      "an ignored file beside a merged one stays out",
    );
    for (const file of [
      ".gitignore",
      ".env.example",
      "src/index.css",
      "src/App.tsx",
      "package.json",
      "node_modules/pkg/package.json",
      "packages/web/node_modules/lib/package.json",
      ".claude/settings.json",
    ]) {
      assert.equal(has(file), true, `${file} must be copied`);
    }
  } finally {
    dropCopy(copy);
  }
});

test("a capture of browser traffic is a secret, whether git ignores it or not", () => {
  const root = repo({ "captures/login.har": "{}", "src/index.css": ":root{}" }, { git: true });
  const { copy, has } = copied(root);
  try {
    assert.equal(has("captures/login.har"), false, "a .har file carries cookies and tokens");
    assert.equal(has("src/index.css"), true);
  } finally {
    dropCopy(copy);
  }
});

test("a source file or a folder named for secrets is the repository's own and is copied", () => {
  const root = repo(
    {
      "src/secrets/index.ts": "export {}",
      "src/screens/credentials.tsx": "export {}",
      "src/screens/Secrets.tsx": "export {}",
      "config/credentials.json": "{}",
      "secrets.yaml": "a: 1",
      credentials: "token",
    },
    { git: true },
  );
  const { copy, has } = copied(root);
  try {
    for (const file of [
      "src/secrets/index.ts",
      "src/screens/credentials.tsx",
      "src/screens/Secrets.tsx",
    ]) {
      assert.equal(has(file), true, `${file} must be copied`);
    }
    for (const file of ["config/credentials.json", "secrets.yaml", "credentials"]) {
      assert.equal(has(file), false, `${file} must not be copied`);
    }
  } finally {
    dropCopy(copy);
  }
});

test("when git cannot say what it ignores in a repository, no copy is made", () => {
  const root = repo(
    { ".gitignore": "local-auth.json\n", "local-auth.json": "{}", "src/index.css": ":root{}" },
    { git: true },
  );
  // Control: the same repository with a sound index is copied, without the ignored file.
  const sound = copied(root);
  try {
    assert.equal(sound.has("src/index.css"), true);
    assert.equal(sound.has("local-auth.json"), false);
  } finally {
    dropCopy(sound.copy);
  }
  // A broken index makes `git ls-files` fail inside the repository.
  writeFileSync(path.join(root, ".git", "index"), "not an index");
  const before = new Set(
    readdirSync(tmpdir()).filter((name) => name.startsWith("design-assembly-draft-")),
  );
  assert.throws(
    () => draftCopy(root),
    (error) =>
      error instanceof Refusal &&
      /git cannot list the files it ignores/.test(error.message) &&
      /nothing was copied/.test(error.message),
  );
  const left = readdirSync(tmpdir()).filter(
    (name) => name.startsWith("design-assembly-draft-") && !before.has(name),
  );
  assert.deepEqual(left, [], "no draft folder is left behind");
});

test("outside git the draft's copy still leaves every secret out", () => {
  const root = repo(
    { ...SECRETS, ".env.example": "TOKEN=", "src/index.css": ":root{}" },
    { git: false },
  );
  const { copy, has } = copied(root);
  try {
    for (const file of Object.keys(SECRETS))
      assert.equal(has(file), false, `${file} must not be copied`);
    assert.equal(has(".env.example"), true);
    assert.equal(has("src/index.css"), true);
  } finally {
    dropCopy(copy);
  }
});
