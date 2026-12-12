// References from many sources (spec 0035): the record of what an agent gathered for a kind of
// screen, read, checked and sorted against the repository's page of that kind, and the points the
// page says otherwise or nothing of put on the waiting list. The script gathers nothing itself.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { EXIT } from "../scripts/command.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SCRIPT = path.join(PLUGIN, "scripts/references.mjs");
const DECIDE = path.join(PLUGIN, "scripts/decide.mjs");
const DAY = "2026-12-12";
const KIND = "ho-so";
const RECORD = `design/references/${KIND}.json`;
const SHEET = `design/references/${KIND}.md`;
const PAGE = `design/patterns/${KIND}.md`;

const PAGE_TEXT = [
  "---",
  "nhom: ho-so",
  "---",
  "",
  "# Hồ sơ",
  "",
  "## Việc chính",
  "",
  "Trạng thái của mục nằm cạnh tên mục, ở đầu tấm.",
  "Sửa một mục mở một trang sửa riêng.",
  "",
].join("\n");

const shot = (id) => `design/references/${KIND}/${id}.png`;
const TRIAL = "src/proto/ho-so-trial.tsx";
// The folder git shares between worktrees, where the pictures of the repository's own screen wait.
const SHARED = (dir, point) =>
  path.join(dir, ".git", "design-assembly", "shots", `reference-${KIND}-${point}`);

const item = (id, source, origin, extra = {}) => ({
  id,
  source,
  origin,
  where: `https://example.test/${id}`,
  on: DAY,
  shows: `What ${id} shows`,
  ...(source === "product" ? { access: "public" } : {}),
  ...extra,
});

// A wide gathering: two products, one piece of research, two blocks of one kit, one library screen.
function goodRecord() {
  return {
    kind: KIND,
    question: "What must the broker see on opening one listing, and how do they edit it?",
    asked: {
      product: "How do brokerage products show one listing?",
      research: "What does published research say of record panels?",
      kit: "Which blocks of the kit show one record?",
      library: "Which screens of real products show one record?",
    },
    items: [
      item("p1", "product", "Batdongsan.com.vn", { picture: shot("p1") }),
      item("p2", "product", "Chotot Nha", { picture: shot("p2") }),
      item("r1", "research", "Nielsen Norman Group"),
      item("k1", "kit", "@reui", { where: "@reui/solution-inventory-8" }),
      item("k2", "kit", "@REUI", { where: "@reui/solution-crm-9" }),
      item("l1", "library", "Zillow", { picture: shot("l1") }),
    ],
    points: [
      {
        id: "status-beside-name",
        says: "The status of the listing stands beside its name, at the top",
        items: ["p1", "r1"],
        page: "matches",
        line: 9,
        quote: "Trạng thái của mục nằm cạnh tên mục",
      },
      {
        id: "edit-in-place",
        says: "A field is edited where it is shown, without leaving the panel",
        items: ["p2", "l1"],
        page: "contradicts",
        line: 10,
        quote: "Sửa một mục mở một trang sửa riêng.",
        recommend: "Keep the separate edit page until a second screen needs editing in place.",
        because: "Brokers edit one field at a time in both products.",
        about: "behaviour",
        recommends: "keep",
        shots: { keep: ["keep-1440.png"], change: ["change-1440.png"] },
        trial: { path: `/proto/${KIND}?thu=edit-in-place`, file: TRIAL },
      },
      {
        id: "history-tab",
        says: "The panel has a tab with the history of the listing",
        items: ["p1", "p2"],
        page: "missing",
        recommend: "Add a history tab to the page of this kind.",
        because: "Both brokerage products show it.",
        about: "look",
        recommends: "change",
        shots: { keep: ["keep-1440.png"] },
        no_trial: "The history tab needs data the repository does not keep yet.",
      },
      { id: "kit-only", says: "Tabs across the top of the panel", items: ["k1", "k2"] },
      { id: "one-product", says: "A map beside the details", items: ["p2"] },
    ],
  };
}

const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

const put = (dir, file, text) => {
  mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  writeFileSync(path.join(dir, file), text);
};

// The files the good record names: the pictures of its sources, the pictures of the repository's
// screen in the shared folder, and the trial page.
function plant(dir) {
  for (const entry of goodRecord().items) if (entry.picture) put(dir, entry.picture, "png");
  for (const entry of goodRecord().points) {
    for (const name of [...(entry.shots?.keep ?? []), ...(entry.shots?.change ?? [])]) {
      mkdirSync(SHARED(dir, entry.id), { recursive: true });
      writeFileSync(path.join(SHARED(dir, entry.id), name), "png");
    }
  }
  put(dir, TRIAL, "export default function Trial() { return null; }\n");
}

function repo({ record = goodRecord(), page = PAGE_TEXT, raw = null } = {}) {
  const dir = realpathSync(mkdtempSync(path.join(tmpdir(), "design-references-")));
  made.push(dir);
  spawnSync("git", ["init", "-q", dir]);
  plant(dir);
  if (page !== null) put(dir, PAGE, page);
  if (raw !== null) put(dir, RECORD, raw);
  else if (record !== null) put(dir, RECORD, `${JSON.stringify(record, null, 2)}\n`);
  return dir;
}

const run = (dir, args = []) =>
  spawnSync(execPath, [SCRIPT, "--target", dir, ...args], { encoding: "utf8" });
const json = (dir, args = []) => {
  const done = run(dir, ["--kind", KIND, "--on", DAY, "--json", ...args]);
  return { status: done.status, stderr: done.stderr, result: JSON.parse(done.stdout || "null") };
};

// Every file under a folder, with its bytes, to see that nothing changed.
function snapshot(dir, at = "") {
  return readdirSync(path.join(dir, at), { withFileTypes: true })
    .filter((entry) => !(at === "" && entry.name === ".git"))
    .flatMap((entry) => {
      const file = path.join(at, entry.name);
      return entry.isDirectory()
        ? snapshot(dir, file)
        : [[file, readFileSync(path.join(dir, file), "utf8")]];
    })
    .sort();
}

const point = (result, id) => result.points.find((entry) => entry.id === id);

test("the record is read, counted by kind of source, and each point sorted as shared or an idea, without writing", () => {
  const dir = repo();
  const before = snapshot(dir);
  const { status, result, stderr } = json(dir);
  assert.equal(status, EXIT.work, stderr);
  assert.equal(result.kind, KIND);
  assert.equal(result.record, RECORD);
  assert.equal(result.page, PAGE);
  assert.deepEqual(result.sources, { product: 2, research: 1, kit: 2, library: 1, users: 0 });
  assert.equal(result.wide, true);
  assert.deepEqual(result.missing_kinds, []);
  assert.equal(point(result, "status-beside-name").state, "shared");
  assert.equal(point(result, "status-beside-name").page, "matches");
  assert.equal(point(result, "status-beside-name").question, null);
  assert.equal(point(result, "edit-in-place").question.state, "new");
  assert.equal(point(result, "edit-in-place").question.id, `reference-${KIND}-edit-in-place`);
  assert.equal(point(result, "history-tab").question.state, "new");
  // Two blocks of one kit are one source, whatever the case of its name.
  assert.equal(point(result, "kit-only").state, "idea");
  assert.deepEqual(point(result, "kit-only").origins, ["@reui"]);
  assert.equal(point(result, "one-product").state, "idea");
  assert.equal(point(result, "one-product").question, null);
  assert.deepEqual(result.files, []);
  assert.deepEqual(snapshot(dir), before);
  const text = run(dir, ["--kind", KIND, "--on", DAY]);
  assert.equal(text.status, EXIT.work);
  assert.match(text.stdout, /edit-in-place/);
  assert.match(text.stdout, /--write/);
});

test("--write writes the sheet and one new file of the waiting list for each point the page says otherwise or nothing of, and never the page", () => {
  const dir = repo();
  const page = readFileSync(path.join(dir, PAGE), "utf8");
  const { status, result, stderr } = json(dir, ["--write"]);
  assert.equal(status, EXIT.work, stderr);
  const written = result.files.map((file) => file.path).sort();
  assert.deepEqual(written, [
    SHEET,
    `design/waiting/reference-${KIND}-edit-in-place.json`,
    `design/waiting/reference-${KIND}-history-tab.json`,
  ]);
  assert.equal(readFileSync(path.join(dir, PAGE), "utf8"), page);
  assert.equal(existsSync(path.join(dir, "design/sources")), false);
  const asked = JSON.parse(
    readFileSync(path.join(dir, `design/waiting/reference-${KIND}-edit-in-place.json`), "utf8"),
  );
  assert.equal(asked.hard_to_undo, false);
  assert.equal(asked.asked_on, DAY);
  assert.match(asked.question, /Should the page change\?/);
  assert.equal(asked.recommendation, goodRecord().points[1].recommend);
  assert.match(asked.basis, /Brokers edit one field/);
  assert.match(asked.basis, /Chotot Nha/);
  assert.match(asked.basis, /Zillow/);
  assert.match(asked.basis, /line 10/);
  const sheet = readFileSync(path.join(dir, SHEET), "utf8");
  for (const words of [
    "status-beside-name",
    "edit-in-place",
    "history-tab",
    "kit-only",
    "Zillow",
  ]) {
    assert.match(sheet, new RegExp(words));
  }
  // Run again: the questions wait, and nothing new is written.
  const again = json(dir, ["--write"]);
  assert.equal(again.status, EXIT.work, again.stderr);
  assert.deepEqual(again.result.files, []);
  assert.equal(point(again.result, "edit-in-place").question.state, "waits");
});

test("--dry-run names exactly the files the real run writes, and writes none", () => {
  const dir = repo();
  const before = snapshot(dir);
  const planned = json(dir, ["--write", "--dry-run"]);
  assert.equal(planned.result.dry_run, true);
  assert.deepEqual(snapshot(dir), before);
  const done = json(dir, ["--write"]);
  assert.equal(done.result.dry_run, false);
  assert.deepEqual(done.result.files, planned.result.files);
});

test("an answered question is named with its answer, and a wide gathering with nothing left ends with 0", () => {
  const dir = repo();
  json(dir, ["--write"]);
  for (const id of ["edit-in-place", "history-tab"]) {
    const file = path.join(dir, `design/waiting/reference-${KIND}-${id}.json`);
    const asked = JSON.parse(readFileSync(file, "utf8"));
    writeFileSync(
      file,
      `${JSON.stringify({ ...asked, answer: "keep", by: "Owner Name", on: DAY }, null, 2)}\n`,
    );
  }
  const { status, result, stderr } = json(dir);
  assert.equal(status, EXIT.done, stderr);
  assert.equal(point(result, "history-tab").question.state, "answered");
  assert.equal(point(result, "history-tab").question.answer, "keep");
  const text = run(dir, ["--kind", KIND]);
  assert.match(text.stdout, /answered/);
});

// Answer each of the two questions as given, after --write asked them.
function answered(answers) {
  const dir = repo();
  json(dir, ["--write"]);
  for (const [id, answer] of Object.entries(answers)) {
    const file = path.join(dir, `design/waiting/reference-${KIND}-${id}.json`);
    const asked = JSON.parse(readFileSync(file, "utf8"));
    writeFileSync(file, `${JSON.stringify({ ...asked, ...answer, by: "Owner Name", on: DAY })}\n`);
  }
  return dir;
}

test("an answer is said as what the owner chose: the recommendation taken, refused, or their own words", () => {
  const said = "Edit the price in place, the rest on the edit page.";
  const dir = answered({
    "edit-in-place": { answer: "keep" },
    "history-tab": { answer: "value", said },
  });
  const { result } = json(dir);
  const kept = point(result, "edit-in-place").question;
  assert.equal(kept.recommendation, goodRecord().points[1].recommend);
  assert.equal(point(result, "history-tab").question.said, said);
  const text = run(dir, ["--kind", KIND]).stdout;
  // A kept recommendation that keeps the page asks no change of it.
  assert.doesNotMatch(text, /carry it to the page/);
  assert.match(text, /took the recommendation: «Keep the separate edit page/);
  assert.match(text, new RegExp(`answered in their own words: «${said}»`));
  const refused = answered({ "edit-in-place": { answer: "refuse" } });
  assert.match(run(refused, ["--kind", KIND]).stdout, /refused the recommendation: «Keep/);
});

test("the sheet names each origin once, and a quote that ends a sentence gets no second full stop", () => {
  const dir = repo();
  json(dir, ["--write"]);
  const sheet = readFileSync(path.join(dir, SHEET), "utf8");
  assert.match(sheet, /\*\*kit-only\*\*: Tabs across the top of the panel\. From @reui\.\n/);
  const asked = JSON.parse(
    readFileSync(path.join(dir, `design/waiting/reference-${KIND}-edit-in-place.json`), "utf8"),
  );
  for (const words of [asked.question, asked.basis, sheet]) {
    assert.doesNotMatch(words, /[.!?]»\./);
  }
  assert.match(asked.question, /«Sửa một mục mở một trang sửa riêng\.» Should the page change\?/);
});

test("a kind is named by the name its record gives, else its page's heading, else its code", () => {
  const asked = (dir) =>
    JSON.parse(
      readFileSync(path.join(dir, `design/waiting/reference-${KIND}-edit-in-place.json`), "utf8"),
    ).question;
  const named = repo({ record: { ...goodRecord(), language: "vi", name: "Hồ sơ căn" } });
  json(named, ["--write"]);
  assert.match(asked(named), /^Tham khảo cho các màn Hồ sơ căn cho thấy: /);
  assert.match(readFileSync(path.join(named, SHEET), "utf8"), /^# Tham khảo cho Hồ sơ căn\n/);
  const bare = repo({ page: PAGE_TEXT.replace("# Hồ sơ\n", "Hồ sơ\n") });
  json(bare, ["--write"]);
  assert.match(asked(bare), new RegExp(`^The references for the ${KIND} screens show: `));
  const broken = repo({ record: { ...goodRecord(), name: "  " } });
  assert.equal(run(broken, ["--kind", KIND]).status, EXIT.wrong);
});

test("a record written in Vietnamese gets its questions and its sheet in Vietnamese", () => {
  const dir = repo({ record: { ...goodRecord(), language: "vi" } });
  const { status, stderr } = json(dir, ["--write"]);
  assert.equal(status, EXIT.work, stderr);
  const asked = JSON.parse(
    readFileSync(path.join(dir, `design/waiting/reference-${KIND}-edit-in-place.json`), "utf8"),
  );
  // The kind is named by its page's heading, not by its code.
  assert.match(asked.question, /^Tham khảo cho các màn Hồ sơ cho thấy: /);
  assert.match(
    asked.question,
    /dòng 10 nói khác: «Sửa một mục mở một trang sửa riêng\.» Có đổi trang không\?$/,
  );
  assert.match(asked.basis, /2 nguồn độc lập cho thấy: Chotot Nha \(sản phẩm, /);
  assert.match(asked.basis, /Zillow \(thư viện màn, /);
  const missing = JSON.parse(
    readFileSync(path.join(dir, `design/waiting/reference-${KIND}-history-tab.json`), "utf8"),
  );
  assert.match(missing.question, /chưa nói điều này\. Có thêm vào trang không\?$/);
  const sheet = readFileSync(path.join(dir, SHEET), "utf8");
  assert.match(sheet, /^# Tham khảo cho Hồ sơ\n/);
  assert.match(sheet, /\n## Mẫu chung\n/);
  assert.match(sheet, /\*\*edit-in-place\*\* \(khác, dòng 10: /);
  assert.match(sheet, /\n## Ý\n/);
  assert.match(sheet, /\n## Nguồn\n/);
  for (const english of ["The references", "Shown by", "Shared patterns", "Sources:", "From "]) {
    assert.ok(!asked.question.includes(english) && !asked.basis.includes(english), english);
    assert.ok(!sheet.includes(english), english);
  }
});

test("a gathering with fewer than three kinds of product, research, kit and users is narrow, and a library does not count", () => {
  const record = goodRecord();
  const narrow = {
    ...record,
    items: record.items.filter((entry) => !["r1", "k1", "k2"].includes(entry.id)),
    points: [record.points[2]],
  };
  const { status, result } = json(repo({ record: narrow }));
  assert.equal(status, EXIT.work);
  assert.equal(result.wide, false);
  assert.deepEqual(result.missing_kinds.sort(), ["kit", "research", "users"]);
  const text = run(repo({ record: narrow }), ["--kind", KIND]);
  assert.match(text.stdout, /narrow/);
});

test("with no page of the kind nothing is asked point by point: a new page is the owner's call", () => {
  const record = goodRecord();
  const loose = {
    ...record,
    points: record.points
      .filter((entry) => entry.page !== "matches" && entry.page !== "contradicts")
      .map((entry) =>
        Object.fromEntries(
          Object.entries(entry).filter(([key]) => key !== "line" && key !== "quote"),
        ),
      ),
  };
  const dir = repo({ record: loose, page: null });
  const { status, result } = json(dir, ["--write"]);
  assert.equal(status, EXIT.work);
  assert.equal(result.page, null);
  assert.equal(point(result, "history-tab").question, null);
  assert.deepEqual(
    result.files.map((file) => file.path),
    [SHEET],
  );
  const text = run(dir, ["--kind", KIND]);
  assert.match(text.stdout, new RegExp(`--item pattern:${KIND}`));
  // A point that cites a line of a page that is not there is a record that does not hold.
  const cited = repo({ page: null });
  assert.equal(run(cited, ["--kind", KIND]).status, EXIT.wrong);
});

// Each record that does not hold: the call ends with 2, prints no answer and writes nothing.
const BROKEN = [
  ["no record", { record: null }, /no record/],
  ["not JSON", { raw: "{ not json" }, /JSON/],
  ["another kind", { change: (r) => ({ ...r, kind: "list" }) }, /kind/],
  ["no question", { change: (r) => ({ ...r, question: "" }) }, /question/],
  ...[
    [
      "an asked point whose public source has no picture",
      "items",
      "p2",
      { picture: undefined },
      /p2.*picture/,
    ],
    [
      "an asked point that says not whether it is about look or behaviour",
      "points",
      "edit-in-place",
      { about: undefined },
      /about/,
    ],
    [
      "an asked point that names no group of pictures as recommended",
      "points",
      "edit-in-place",
      { recommends: "both" },
      /recommends/,
    ],
    [
      "a point about behaviour with no trial page and no reason",
      "points",
      "edit-in-place",
      { trial: undefined },
      /trial/,
    ],
    [
      "a trial page that is not a file of the repository",
      "points",
      "edit-in-place",
      { trial: { path: "/proto/x", file: "src/none.tsx" } },
      /trial/,
    ],
    [
      "a picture of the screen as it stands that is not in the shared folder",
      "points",
      "edit-in-place",
      { shots: { keep: ["gone.png"], change: ["change-1440.png"] } },
      /gone\.png/,
    ],
    [
      "no picture of the change and no reason",
      "points",
      "history-tab",
      { no_trial: undefined },
      /no_trial/,
    ],
    [
      "pictures of the change and a reason there are none",
      "points",
      "edit-in-place",
      { no_trial: "none" },
      /no_trial/,
    ],
  ].map(([name, list, id, patch, said]) => [
    name,
    {
      change: (r) => ({
        ...r,
        [list]: r[list].map((e) =>
          e.id === id
            ? Object.fromEntries(
                Object.entries({ ...e, ...patch }).filter(([, value]) => value !== undefined),
              )
            : e,
        ),
      }),
    },
    said,
  ]),
  [
    "a language the sheet is not written in",
    { change: (r) => ({ ...r, language: "fr" }) },
    /language/,
  ],
  [
    "a kind of source the plugin does not know",
    { change: (r) => ({ ...r, items: [...r.items, item("x1", "blog", "Somebody")] }) },
    /blog/,
  ],
  [
    "two items with one id",
    { change: (r) => ({ ...r, items: [...r.items, item("p1", "product", "Other")] }) },
    /p1/,
  ],
  [
    "an item with no origin",
    {
      change: (r) => ({
        ...r,
        items: r.items.map((e) => (e.id === "p1" ? { ...e, origin: "" } : e)),
      }),
    },
    /origin/,
  ],
  [
    "a product with no access",
    {
      change: (r) => ({
        ...r,
        items: r.items.map((e) => (e.id === "p1" ? { ...e, access: undefined } : e)),
      }),
    },
    /access/,
  ],
  [
    "a kind of source used with no question of its own",
    { change: (r) => ({ ...r, asked: { ...r.asked, research: undefined } }) },
    /research/,
  ],
  [
    "a point naming an item that is not there",
    {
      change: (r) => ({
        ...r,
        points: [...r.points, { id: "ghost", says: "Something", items: ["zz"] }],
      }),
    },
    /zz/,
  ],
  [
    "a shared point with no place against the page",
    {
      change: (r) => ({
        ...r,
        points: r.points.map((e) => (e.id === "history-tab" ? { ...e, page: undefined } : e)),
      }),
    },
    /history-tab/,
  ],
  [
    "a point that matches with no line",
    {
      change: (r) => ({
        ...r,
        points: r.points.map((e) =>
          e.id === "status-beside-name" ? { ...e, line: undefined } : e,
        ),
      }),
    },
    /line/,
  ],
  [
    "a quote no longer at its line",
    {
      change: (r) => ({
        ...r,
        points: r.points.map((e) => (e.id === "status-beside-name" ? { ...e, line: 10 } : e)),
      }),
    },
    /no longer/,
  ],
  [
    "a missing point that cites a line",
    {
      change: (r) => ({
        ...r,
        points: r.points.map((e) =>
          e.id === "history-tab" ? { ...e, line: 9, quote: "Trạng thái" } : e,
        ),
      }),
    },
    /missing/,
  ],
  [
    "a question with no recommendation",
    {
      change: (r) => ({
        ...r,
        points: r.points.map((e) => (e.id === "edit-in-place" ? { ...e, recommend: "" } : e)),
      }),
    },
    /recommend/,
  ],
  [
    "a picture outside the folder of the kind",
    {
      change: (r) => ({
        ...r,
        items: r.items.map((e) => (e.id === "p1" ? { ...e, picture: "design/shots/p1.png" } : e)),
      }),
    },
    /picture/,
  ],
  [
    "a picture that is not on disk",
    {
      change: (r) => ({
        ...r,
        items: r.items.map((e) =>
          e.id === "p1" ? { ...e, picture: `design/references/${KIND}/p9.png` } : e,
        ),
      }),
    },
    /picture/,
  ],
  [
    "a picture of what is behind the person's own sign-in",
    {
      change: (r) => ({
        ...r,
        items: r.items.map((e) =>
          e.id === "p1"
            ? { ...e, access: "own-account", picture: `design/references/${KIND}/p1.png` }
            : e,
        ),
      }),
      picture: `design/references/${KIND}/p1.png`,
    },
    /own-account/,
  ],
];

for (const [name, { change, raw = null, record, picture }, said] of BROKEN) {
  test(`a record with ${name} ends with 2 and writes nothing`, () => {
    const dir = repo({
      record: record === null ? null : change ? change(goodRecord()) : goodRecord(),
      raw,
    });
    if (picture) put(dir, picture, "png");
    const before = snapshot(dir);
    const done = run(dir, ["--kind", KIND, "--write"]);
    assert.equal(done.status, EXIT.wrong, done.stdout);
    assert.equal(done.stdout, "");
    assert.match(done.stderr, /^design-assembly: /);
    assert.match(done.stderr, said);
    assert.deepEqual(snapshot(dir), before);
  });
}

test("an asked question carries the pictures of its sources, of the screen as it stands and of the change, and the trial page", () => {
  const dir = repo();
  const { status, stderr } = json(dir, ["--write"]);
  assert.equal(status, EXIT.work, stderr);
  const asked = (id) =>
    JSON.parse(readFileSync(path.join(dir, `design/waiting/reference-${KIND}-${id}.json`), "utf8"));
  const edit = asked("edit-in-place");
  assert.deepEqual(edit.pictures, {
    sources: [shot("p2"), shot("l1")],
    keep: ["keep-1440.png"],
    change: ["change-1440.png"],
    recommends: "keep",
  });
  assert.deepEqual(edit.trial, { path: `/proto/${KIND}?thu=edit-in-place`, file: TRIAL });
  assert.equal(edit.no_trial, undefined);
  const history = asked("history-tab");
  assert.deepEqual(history.pictures, {
    sources: [shot("p1"), shot("p2")],
    keep: ["keep-1440.png"],
    recommends: "change",
  });
  assert.equal(history.no_trial, goodRecord().points[2].no_trial);
  assert.equal(history.trial, undefined);
  // The decision sheet shows them under the question.
  const sheet = spawnSync(execPath, [DECIDE, "--target", dir], { encoding: "utf8" }).stdout;
  assert.match(sheet, new RegExp(`pictures of the sources: ${shot("p2")}, ${shot("l1")}`));
  assert.match(sheet, /as it stands \(recommended\): keep-1440\.png/);
  assert.match(sheet, /the change: change-1440\.png/);
  assert.match(sheet, new RegExp(`to click: /proto/${KIND}\\?thu=edit-in-place \\(${TRIAL}\\)`));
  assert.match(sheet, /no trial of the change: The history tab needs data/);
});

test("an answer takes the pictures it chose into design/shots and empties the shared folder", () => {
  const dir = repo();
  json(dir, ["--write"]);
  const answers = path.join(dir, "answers.txt");
  writeFileSync(
    answers,
    `reference-${KIND}-edit-in-place giữ\nreference-${KIND}-history-tab bác Chưa cần lịch sử\n`,
  );
  const done = spawnSync(
    execPath,
    [DECIDE, "--target", dir, "--by", "Owner Name", "--on", DAY, "--answers", answers],
    { encoding: "utf8" },
  );
  assert.equal(done.status, EXIT.done, done.stderr);
  const kept = path.join(dir, `design/shots/reference-${KIND}-edit-in-place`);
  // «giữ» takes the recommendation, here the screen as it stands: its pictures, not the change.
  assert.deepEqual(readdirSync(kept), ["keep-1440.png"]);
  assert.equal(existsSync(SHARED(dir, "edit-in-place")), false);
  // «bác» refuses a recommended change that has no picture: the screen as it stands is kept.
  assert.deepEqual(readdirSync(path.join(dir, `design/shots/reference-${KIND}-history-tab`)), [
    "keep-1440.png",
  ]);
  assert.equal(existsSync(SHARED(dir, "history-tab")), false);
  assert.match(
    done.stdout,
    new RegExp(`design/shots/reference-${KIND}-edit-in-place/keep-1440\\.png`),
  );
  assert.match(done.stdout, new RegExp(`the trial page ${TRIAL} goes`));
});

test("a repository whose copy of the tool predates the pictures of a question is asked to upgrade first", () => {
  const dir = repo();
  put(dir, "tools/design-assembly/waiting.mjs", "// an older copy\n");
  const before = snapshot(dir);
  const done = run(dir, ["--kind", KIND, "--write"]);
  assert.equal(done.status, EXIT.wrong, done.stdout);
  assert.match(done.stderr, /upgrade/);
  assert.deepEqual(snapshot(dir), before);
});

test("a call with no kind, or a kind that is no name of a file, is wrong", () => {
  const dir = repo();
  for (const args of [[], ["--kind", "../x"], ["--kind", "Ho So"]]) {
    const done = run(dir, args);
    assert.equal(done.status, EXIT.wrong, args.join(" "));
    assert.equal(done.stdout, "");
  }
});

test("the reference socket is worked by the plugin's own plug, and its limit is closed", () => {
  const caps = JSON.parse(readFileSync(path.join(PLUGIN, "references/capabilities.json"), "utf8"));
  const socket = caps.capabilities.find((entry) => entry.id === "reference");
  const plug = socket.plugs.find((entry) => entry.default === true);
  assert.equal(plug.id, "references");
  assert.deepEqual(plug.scripts, ["scripts/references.mjs", "scripts/reference-record.mjs"]);
  assert.equal(socket.limit, undefined);
  const limits = JSON.parse(readFileSync(path.join(PLUGIN, "references/limits.json"), "utf8"));
  const row = limits.limits.find((entry) => entry.id === "capability-reference-has-no-plug");
  assert.equal(row.status, "closed");
  assert.ok(existsSync(path.join(PLUGIN, "skills/references/SKILL.md")));
});
