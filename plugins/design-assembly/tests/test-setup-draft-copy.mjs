// The copy the draft of init runs on (issue #347): it never carries a secret or a file git ignores
// into the system's temporary folder, and it still carries what the run reads — the repository's
// files, the installed packages, and the files git ignores that the setup merges into.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, test } from "node:test";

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
