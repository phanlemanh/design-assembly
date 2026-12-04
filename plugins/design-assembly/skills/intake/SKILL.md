---
name: intake
description: Take a block into the store of a repository for a need, by the ladder of three rungs — a block the intake ledger already keeps for that need, then a piece of the starter kit, a block of the family core the repository pinned or an item of a pinned outside source, then one made by hand with why — and record it in the intake ledger with who chose it and when: the builder takes the top of the ladder itself and declares it, and the owner is asked only when he calls for it. Also lists, once the owner keeps it, what screens used before the ledger was kept. Use when the user or an agent needs a new block, component or way of working on a screen ("we need a filter bar", "take this block in", "record this component", "add it to the store"), after find says nothing answers a need, or when the inventory reports a component as unrecorded. Not for searching the store (that is find), taking stock of it (that is inventory), or retiring or merging a block.
---

# Take a block in

Which block a repository takes for a need is easy to undo, so it is not a question for the owner
(spec 0027): the builder takes the top of the ladder, records it, and declares it in the list of
the screen it was for. The row says `the builder` chose it, never a person's name. The owner strikes
a declared choice like any other; only `--ask`, the owner's own call, puts the candidates to him on
the waiting list. It calls no model, fetches nothing and runs no install line. It writes the
block's row in the intake ledger and, for a piece of the starter kit, its files.

Scripts are in `${CLAUDE_PLUGIN_ROOT}/scripts/` (if the variable is not expanded, use the `scripts/`
folder two levels above this file).

## 1. Take the block for the need

`node ${CLAUDE_PLUGIN_ROOT}/scripts/intake.mjs --need <key> [words of the need] --screen <id> --target <repo>`.
The key is the need in lower-case words with dashes, such as `narrow-list`; the words are what to
search for, the key's own words when none are given. `--screen` names the screen the block is for,
and the call is refused without it unless `--ask` is given:
the row says it was declared in that screen's list (`chosen:<id>`), and the screen's list
(`decide --chosen`) carries the choice. `--kind component|block` keeps one kind. Add `--json` for
the data, `--dry-run` to see which files would be written and write none.

- **Taken at the top.** A piece of the starter kit is copied and its row written; the call ends
  with 0. A source the owner named for the foundation stands before every other, the starter kit
  too. A block not on disk yet (an item of an outside source, a block of the family core, one made
  by hand) is named with what to do; do it, then call again with `--file PATH`. The call ends
  with 1 until then.
- **`--ask`.** Only when the owner asked to choose this one himself: the candidates go to the
  waiting list as below, and the rest of this page is how that question goes.

- **Rung one, the store.** The intake ledger has a block for this need: use it. Nothing is written
  and the call ends with 0. This is the second time a need is asked: nobody is called.
- **Rung two, with `--ask`: the starter kit, the family's store or an outside source.** Up to three candidates,
  the starter kit's first, else the blocks of the family core the repository pinned, else the
  pinned sources' in their order, and "by-hand" last, go to the waiting list as one
  question, `design/waiting/intake-<key>.json`. The call ends with 1. Go on with the recommended
  candidate while it waits, as the sheet says; the row is written only after the answer.
- **Rung three, by hand.** `--by-hand --why SENTENCE` asks to make it by hand, and the sentence is
  shown to the owner as you wrote it. With no candidate at all, by hand is the only one.

A piece of the repository that holds the words under another need is listed as near, never taken
for this one: two needs are not the same need because their words match.

## 2. The owner answers, when asked

With `--ask`, send the owner to the decision sheet (`/design-assembly:decide`). They keep the
recommendation, name another candidate (or `by-hand`), or refuse. Never answer for them.

## 3. Call it again

The same call, after the answer, or with `--file PATH` once a block the builder took is on disk:

- **A piece of the starter kit** is copied where the guide puts it, and its row is written. A file
  of the repository's own in its place stops the call: nothing is written over.
- **A block of the family core** (`rung` is `family`) goes the way of an item of an outside source,
  with one difference: nothing is installed and nothing is fetched. The question says what it
  brings: its files, the adapters it needs, and that it is copied from the repository's copy of the
  core. After the answer, the call names the move that takes it down and does not run it:
  `node ${CLAUDE_PLUGIN_ROOT}/scripts/core.mjs --target <repo> --take <block> --need <key>`
  (preview with `--dry-run`; `--to DIR` names another folder than the repository's own components).
  It copies the block's files into the repository, never links them, and starts the conform record
  `design/conform/<key>.json` as taken down. It ends with `1` when a file of the block turns off a
  rule: a rule the decision ledger holds is patched, never exempted; any other needs its exemption
  (`/design-assembly:conform`). Then call intake again with `--file PATH`, as for any item below:
  the row says `from: core`, the block's need in the core as `source`, the pin, the hash and the
  record. A file in the way is never written over. After the row, the repository writes its
  component manifest again (`make design-components`), as after any component it adds, and its
  exports where it keeps them (`make design-exports`): the gate is red on each until then.
- **In a member of a family**, two notes may be printed, each said to the person:
  - before the owner is asked, when another repository of the family answered the need and the
    family's store does not hold it: `in the family, not in its store yet`, with which repository,
    the block's name and what it is for, and the step that comes first: ask the family's owner to
    promote it with `core --propose <need> --graduate` (`/design-assembly:core`, section 14). It is
    never a candidate of the question: nothing is taken from another repository, and the core is
    the only way between two. The question still waits on the repository's owner, who may answer
    it once the family's owner answered theirs;
  - once the row is written: the family core is not told of the block yet, and
    `core --report` tells it (`/design-assembly:core`, section 16). This command writes in the
    repository alone, on every machine the same, and never in the core folder.
- **An item of an outside source:** the question says what it brings (its files, packages, the
  items it asks for, the repository's files it asks to write over), read from the pinned snapshot.
  After the answer, the call gives its install line and does not run it. The line may need the
  network and new packages, so ask the owner before you run it. The item is then taken down, not
  taken in: conform it with `/design-assembly:conform`, which writes its conform record,
  `design/conform/<need>.json` (every file with its hash as taken down and after patching, each patch
  with its reason and diff, each rule it is let off with its file and reason). Then call again with
  `--file PATH`, the block's file: the row is written only when the record is whole, the files on
  disk are the ones it holds, and every rule turned off in a file's comment or for its folder in the
  configuration has its exemption. No exemption lets the item off a rule the decision ledger holds.
  When the record lets the item off anything, the call first puts the list to the owner as one
  question, `design/waiting/exemptions-<need>.json`, and ends with 1; the row is written once the
  owner keeps that very list, and a list changed since is asked again. Until then a page that
  imports the item turns the gate red. The question also says, under `the gate:`, what the gate
  holds of the item once it is taken in: the browser test `tests/e2e/floating-parts.spec.ts` opens
  each floating part of it on the screens that use it (each dialog, menu or list box it opens must
  have a name, and its own text on the screen must be in the repository's words table), and the
  repository's own accessibility check runs with each part open, or the question says that check
  does not run there. Intake runs no browser: the gate does.
- **By hand:** make the block, then call again with `--file PATH`. The row also keeps the words
  searched and the nearest thing the stores gave for them, or `none`: the gate holds a row made by
  hand that a branch writes to both, and names a component file a branch adds with no row. Never
  write a component file and leave it out of the ledger: take it in here first.

The row carries the name, the file, the source, the source's id and pin, the need, a description,
the day and the name of the answer, and the hash of the file as it was taken in.

## 4. What came before the ledger

`intake.mjs --before` lists the components screens or the frame use that no block records, as one
question. Once the owner keeps it (or names some of them, a comma between each), the next call
writes them to the ledger's list of what came before, so the inventory stops reporting them.

## 5. How it ends

- `0`: the need has its row, or nothing came before that is left out.
- `1`: a question waits on the owner, a file waits to be made, or the owner refused.
- `2`: a wrong call, or a repository that cannot be read: a ledger a newer plugin wrote, a waiting
  list kept as one shared file (split it with `decide --split`), a tool older than one that reads a
  question with candidates (run `upgrade`), a retired block for the need. Nothing is written.
  Repeat the reason; do not guess.

`--out <folder>` also writes the intake report, `intake-report.html`, into that folder and nowhere
else; `--format pdf` prints it too, with the repository's own browser.

## 6. What it does not do

It does not search by meaning, show a candidate as a picture, run an install line, retire or merge
a block, or edit a screen. `references/limits.json` says so in the rows of the area `intake`.
