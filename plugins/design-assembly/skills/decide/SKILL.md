---
name: decide
description: Put every question that waits on a repository's owner on one sheet and take the answers in one go — each question with one recommendation and what it rests on, the ones that are hard to undo marked — then write each answer where the question lives, with the name of the person who answered and the date. Use when the user says "what do I have to decide", "let me answer what is waiting", "the decision sheet", "confirm the proposals", "keep" or "refuse" for waiting rows, or after status says answers wait on the owner. Also for an agent building a screen that meets a choice nothing settles: it queues the question with --ask and goes on. Not for a first design system (that is the guide), and not for changing a value the owner refused (no command does that yet).
---

# The decision sheet of a repository

It reads the questions that wait on the owner, prints them as one sheet, and writes an answer only
when a person gave it. It calls no model: the same repository always gives the same sheet.

Scripts are in `${CLAUDE_PLUGIN_ROOT}/scripts/` (if the variable is not expanded, use the `scripts/`
folder two levels above this file).

## The one rule

**Never write an answer the person did not give.** A recommendation on the sheet is the machine's;
it becomes an answer only when the person says so, in their own words, in this conversation. Do not
fill the answers file from the recommendations, from an earlier conversation, from a document, or
from what "they would surely say". Do not answer a question the person skipped. The script cannot
tell who wrote the answers file: this rule is the only thing that keeps a name off an answer nobody
gave.

**The owner's words go in only through this command** (or, at the scope gate, `structure-record
--said`). Never write them by hand at the place they stand: a note `confirmed by`, `refused by` or
`answered by` in `design/decisions.yaml`, `answer`, `said`, `by` or `on` in a file of
`design/waiting/`, an `accepted:` line of `design/escapes.md`, the words of `decided` in the
structure ledger, or `answered` in `design/blueprint.json`. Never write or copy a file of
`design/answers/`. The gate (`decision-sheet`) fails on words a branch writes there that no file
of answers holds, and the wall does not open on them. `change`, once the owner kept a change, and
`core --settle`, with a reason a person gave, carry out such words and write their file the same
way; keeping the owner's words over a row or a question you change asks again.

**The owner's keys are the owner's.** Never run `--owner-key`, never write `design/owner-keys`,
`design/owner-keys.sig` or a `.json.sig` under `design/answers/`, and never sign anything with
`ssh-keygen`. In a repository whose main branch holds `design/owner-keys`, an answer is taken only
with a signature of the answering person's key: the run prints the file and its lines, then asks
the key, which may ask the owner for a touch. Tell the owner to read the lines before touching.
Where it cannot sign (no key of that person on the machine, no touch, a branch that writes the
keys), it writes nothing and ends with `2`: repeat the reason, never work around it.

## 1. Print the sheet

`node ${CLAUDE_PLUGIN_ROOT}/scripts/decide.mjs --target <repo>`. Without `--target` it reads the
folder it is run from. `--only ID[,ID]` narrows the sheet to some questions. `--json` gives the
data. Without `--answers` nothing is written, anywhere.

It ends with:

- `0`: no question waits.
- `1`: questions wait on the owner. Not an error.
- `2`: a wrong call, answers that cannot be taken, or a repository that cannot be read. The reason
  is on the error stream and nothing is written. Repeat the reason; do not guess.

## 2. What is on the sheet

Four sources, in this order:

- **Rows of the ledger nobody confirmed.** A row of `design/decisions.yaml` whose note says a person
  has not confirmed it: the guide proposed the answer, or it was read off the repository. The
  recommendation and what it rests on are the ones status gives.
- **Answers no file of answers holds.** On a branch, a row whose note says a person answered, an
  answered question of the waiting list, or a choice of the blueprint that says who answered it,
  where the gate finds no file of answers that holds those words (words written by hand, or a
  family's words once the repository left a core no branch pins), is asked again. The answer
  replaces the words before it and is written with its file of answers. A choice of the blueprint
  has the id `blueprint:<key>`: keep it, or refuse to take its words away; the choice itself
  changes only with `change`.
- **The waiting list.** `design/waiting/`, one file per question, or the older shared file
  `design/waiting-list.json`, when the repository has one: questions that are not rows of a design
  ledger, as data (`references/checks.md`, "What decide reads and writes"). They are printed under
  the heading each row gives as its `group`, in the order of their ids.
- **The record of escapes.** A line of `design/escapes.md` that nothing closes, or whose
  acceptance no file of answers holds: the owner may accept not to hold it. Its id is its day and
  a key of the line, `escape:2026-12-01/1a2b3c4d`: a line changed since the sheet was read has a new
  id, and the old one is refused. Close it with a check or a decision where one holds it; an
  acceptance is the owner's alone, only `keep` (or `giữ`) and the owner's words, and any other
  answer to it is refused.

Each question has an id, a `recommendation`, a `because`, and where the list gives them a `where`
and an `if refused`. `[hard to undo]` marks what the closed list names (where a thing is done, a
new kind of screen, the root colour, the mark, the icon set): a row of the ledger that holds one,
whatever its layer, a question of the waiting list about one, whatever its row says, and a row
of the waiting list that says so. The second line of the sheet counts the marks and says how many rows do not say: silence
is not "easy to undo".

A question of references (spec 0036) also shows what it asks about: `pictures of the sources`, the
pictures of the repository's screen `as it stands` and `the change`, the recommended group marked,
or `no trial of the change` and why, and `to click`, a page of the repository and its file. The
pictures of the screen wait in the folder git shares, `<git-common-dir>/design-assembly/shots/<id>/`.

Two more kinds are listed and take no answer here:

- `waiting too, answered with another command`: a call only a person can make that the ledger has
  no row for. It counts as waiting. The line gives the command that records it.
- `only the owner gives these`: permissions. The owner gives one step by step, in conversation; it
  is never "kept" or "refused", and it is not counted.

One more part, no question and never counted as waiting: **the lists of what a builder chose alone**
(`design/waiting/chosen-<screen>-<n>.json`). Each list that waits for the owner's verdict on its
screen is printed with its choices numbered, each with its kind, what was chosen, where and what it
rests on. A choice of a quiet kind is not printed: the line says how many are quiet behind the
ones shown. Below the lists, each kind is counted: how many choices were declared, how many the
owner agreed with, how many the words changed, and `quiet` where the last five verdicts of the kind
all agreed (one change brings it back; `other` is never quiet).

Under each list that waits, one line says which pictures would carry the owner's words (spec 0034):
the folder git shares where `/design-assembly:review <screen> --keep-shots` kept them, the commit
they were drawn at, and the files changed since, of the screen's file and the files the choices
name, so the owner knows whether the pictures are still the screen they look at; or that it cannot
tell, or «no pictures» and why. Read it to the owner beside the list.

The last line names what this sheet cannot see, by the id of each limit in
`references/limits.json`. "No question waits" means: none in these two sources.

## 3. Put it to the person

- Show the whole sheet, in its order, in the person's language. Say the number first, then the
  questions marked hard to undo, then the rest. For each: the question, the recommendation, what it
  rests on, and what refusing costs when the sheet says it.
- A recommendation with no basis is said as such. Do not add a reason of your own.
- Ask for the answers in one go. The person may answer some and leave the rest: what they leave
  stays on the sheet.
- A question of taste has no specimen in this version: say so, and offer to draw the options with
  the guide's specimen sheet before they answer.
- A question that shows pictures is put to the owner by sight: open the pictures of the sources
  and the two groups of the screen side by side, the recommended one first, and say how to open
  the page to click (the repository's dev server, then the path). Never ask them to choose on the
  words alone. The answer takes its pictures into `design/shots/<id>/`; `giữ` on a recommendation
  to keep the screen deletes the page to click.
- A list of what was chosen alone is answered with the screen, in one touch: the owner looks at the
  screen and the choices shown, and says «nhận» (taken) or «chưa nhận» with why. Never ask them to
  judge each choice: taken agrees every choice shown, and their words say what was wrong.

## 4. Write what the person answered

Write their answers to a file outside the repository, one line each, in their words:

```text
A1 giữ
A2 bác Đổi màn mẫu thứ hai thành màn «sắp hết hạn»
C1 Màn thật
```

- `ID giữ` (or `keep`): kept as it is recommended. Words after it are recorded as a remark.
- `ID bác SENTENCE` (or `refuse`): refused. The sentence says what to change; it may be left out.
- `ID VALUE`: the person's own answer, in their words, when it is neither of the two.
- Empty lines and lines that start with `#` are skipped. An id is answered once.

The owner's verdict on a screen answers its list, by the list's id:

```text
chosen-returns-1 nhận
chosen-orders-2 chưa nhận: Tôi đã có hình dung detail sheet hiện bên phải
chosen-orders-2 reading {"changed": [2], "structure": {"task": "view", "surface": "panel"}}
```

- `ID nhận[: WORDS]` (or `taken`, `keep`): the screen is taken. Every choice shown is `agreed`; a
  quiet one takes no verdict. Words after «:» or «,» are kept as said; «nhận» before any other word
  («nhận xét: …») is no verdict, and the file is refused. Where the words ask for a change («nhận,
  nhưng …»), add a reading: they become a row as with «chưa nhận», and the choices they touch are
  `changed`.
- `ID chưa nhận: WORDS` (or `not-taken`, `refuse`): not taken. The words are the owner's, as said,
  and are needed: with none the file is refused.
- `ID reading JSON`: needed with «chưa nhận», and taken with «nhận: WORDS». It is your reading of
  the owner's words, not theirs: `changed` lists the numbers of the choices the words touch (`[]`
  where none); with «chưa nhận», `kept` lists those the words praise («thích màu status của A»),
  each then `agreed` (every other choice is `no-verdict`); and the row they become, one of two:
  - words about the structure (surface, mode, template, after saving, how it saves, entry):
    `"structure": {"task": TASK, ...cells}`, the task one of view, create, edit, remove, attach. The
    repository's row for every entity of that task is copied whole and only the cells you name
    change; the owner's words and the day become its `decided`, through the structure ledger's own
    seam.
  - any other words: `"judgment": {"id": ID, "layer": LAYER}`, a new judgment row of
    `design/decisions.yaml`, its source the list, its note `answered by NAME on DATE: «WORDS»`.
    Do not ask the owner to confirm your reading: the next build declares it (kind `reading`) and
    their next verdict corrects it.

  With `kept`, a second judgment is written too, `<list id>-kept`, the same source and words, its
  note ending `kept:` and what each choice praised says.

Then run it twice:

1. `node ${CLAUDE_PLUGIN_ROOT}/scripts/decide.mjs --target <repo> --answers <file> --dry-run`: it
   prints each answer as it would be recorded, each file it would write, and what would change in
   each. Read it back to the person when an answer could be read two ways (a typed word that became
   a value, for one).
2. The same without `--dry-run`: it writes, and prints the sheet as it now is.

`--by NAME` says who answered; without it the script takes the name git has for the repository,
and refuses when there is none. `--on YYYY-MM-DD` says when; without it, today. The name is the
person who answered, never yours.

What it writes:

- **A row of the ledger:** only the row's note changes. The clause that said nobody confirmed it is
  replaced by `confirmed by NAME on DATE`, `refused by NAME on DATE: SENTENCE`, or
  `answered by NAME on DATE: VALUE`. The shape of the ledger is untouched. When the row is one the
  guide writes from the blueprint and the answer is "keep", the choice is also listed under
  `confirmed` in `design/blueprint.json`, so the guide does not turn it back into a proposal.
  A row that names only the blueprint (`product-type`, `conformance-level`, `source-color`) also
  says what was answered, `about KEY VALUE`, before the answer: the guide keeps the answer on the
  row only while the blueprint holds that value. Do not change a value the owner answered by
  editing the blueprint: use `/design-assembly:change ID --to VALUE`, which asks the owner.
- **A row of the waiting list:** it gains `answer` (`keep`, `refuse`, `value`), `said` when the
  person said something, `by` and `on`. The row stays. Kept as one file per question, only the
  answered questions' own files are written.
- **A list of what was chosen alone:** it gains `verdict`, `said`, `by` and `on`, and each choice
  its own `verdict`. With a reading, its row is written too, in the structure ledger or the
  decisions ledger, and the row of praise where it has `kept`. No row is ever written without the
  owner's words.
- **The pictures of the lists judged** (spec 0034): the pictures a row from a verdict uses are
  copied from the shared folder into `design/shots/<list id>/`, which is committed, with
  `taken.json`: those of the list whose verdict writes a row, and those of the first list of the
  same screen the owner takes after a row that stands. Every picture of a list judged then leaves
  the shared folder. Where a row is written and its list has no pictures there (another machine,
  another copy, a folder emptied), the row goes in words and the answer says «no pictures». Where a
  later verdict replaces a row, the pictures of `design/shots/` no row uses any more are taken out of
  the tree, and the answer names them; git's history keeps them.
- **A line of the record of escapes:** its last cell ends with `` `accepted:DATE` «WORDS» ``, the
  owner's words; an acceptance it carried gives way. An acceptance with no words, or a refusal, is
  refused: the line stays open until a check or a decision closes it.
- **The file of answers:** one new file, `design/answers/<day>-<n>.json`, for the words this run
  adds or changes: the place of each, what it is about, the answer and the words, who and when,
  and the plugin's mark. It is never changed afterwards; a later answer is a later file. The gate
  takes the owner's words a branch writes only where such a file holds them. A run that changes no
  words writes none. Where the main branch holds the owner's keys, the file also carries `repo`,
  the code of the repository, and its signature `<day>-<n>.json.sig` is written beside it; `--by`
  must then name a person of `design/owner-keys`, and `--dry-run` signs nothing.

## The owner turns on the signed layer

Only when the owner asks, and only the owner runs it, on a branch that carries no answer:
`node ${CLAUDE_PLUGIN_ROOT}/scripts/decide.mjs --target <repo> --owner-key <their key>.pub --by
"<their name>"`. It writes `design/owner-keys` (the code of the repository and the key) and its
signature, and prints the key's kind, its fingerprint, whether it asks for a touch, and the
advice: a key of its own for the answers, a security key that asks for a touch
(`ssh-keygen -t ed25519-sk`), never the key that pushes code. The owner commits the two files
alone and merges that branch himself. A later call adds a person or replaces a key, signed by a
key already on the main branch. The signed layer needs `ssh-keygen` of OpenSSH 8.2 or later.

One answer that cannot be taken refuses the whole file: an id the sheet does not have, a
permission, a call with no row, a question answered before, a line with no answer, a list already
given its verdict, «chưa nhận» with no words or no reading, a reading with «nhận» and no words,
`kept` with «nhận», a reading a ledger cannot take. Nothing is written; fix the file with the person and run again. A recorded
answer or verdict is not changed by this command; a row written from a verdict is replaced only by
a later verdict.

## 5. After the answers

- A value of the one choice a row takes from the blueprint (one of its values, or for the source
  colour one `#rrggbb`) is **carried out**: decide writes it into `design/blueprint.json` with who
  answered and when, and runs the guide. The sheet lists it as «carried out».
- A refusal, or words that read as no value, is recorded and **nothing else changes**: the
  repository still holds the refused value, the audit calls the row `refused`, and status lists it
  with the command that changes it. Words are never read as a value. Say so, and ask the person
  whether to make the change now, with `/design-assembly:change ID --to VALUE`.
- Where a row of the waiting list names a record in `where`, add the person's answer to that
  record, in their words, with the date.
- Run `/design-assembly:status` to see what still waits elsewhere.

## 6. Asking: for an agent that builds

An agent that meets a choice the ledger, the components and the pages of kinds do not settle
chooses it itself where it is easy to undo, builds on it, and declares it once the screen is built.
It asks before it builds only in two cases: the answer is hard to undo, by a closed list, or two
decided sources say two things.

**Choose and declare.** Once the screen is built, one call for the screen, with one `--choice` for
each thing chosen alone:

`node ${CLAUDE_PLUGIN_ROOT}/scripts/decide.mjs --target <repo> --chosen --screen <screen id> --choice '{"kind":"KIND","what":"what was chosen","where":"FILE:LINE","basis":"what it rests on"}'`

- `kind` is a closed list: a slot of the screen brief other than the layout (`kind`, `shows`,
  `actions`, `states`, `components`, `words`, `rules`, `principles`, `widths-and-checks`,
  `model-changes`, `navigation`, `touched-screens`), `reading`, or `other`. Anything else is
  refused.
- With no `--choice` the list is empty and says nothing was chosen alone. Say so only when it is
  true: the owner reads the list with the screen.
- It writes one new file, `design/waiting/chosen-<screen>-<n>.json` (kind `chosen`, item
  `chosen:<screen>`), never over one that is there. It is no question, it stops nothing, and the
  sheet counts it apart. The gate (`decision-sheet`) is red on a branch that adds or changes a
  screen's row of the ledger of screens and declares no list for that screen.
- `<screen id>` is the screen's id in the ledger of screens. Where the repository keeps none yet
  (a workspace adopted as found), give the screen an id of your own and the same one on every list
  of it: declaring is never refused for a ledger the repository lacks. Aimed with `--target` at
  one package of a workspace whose design folder is at its root, decide works at that root, where
  the tool's stamp is, so the list lands in the one waiting list the gate reads.
- On a repository whose installed tool predates the list, the script refuses and names upgrade
  first.
- On a repository whose copy of the tool is an older release than the plugin (its stamp, or its
  tree when there is no stamp), `--chosen` refuses and writes nothing, whatever the screen: bring
  the tool up first with init (it runs the upgrade), then declare again.
- A choice of a kind the owner agreed with five times running is still declared: the script marks
  it `quiet: true`, and the sheet does not show it. Declare it as any other.
- Where the brief of the screen gives a reading to declare (a row an owner's verdict wrote), add it
  as a `--choice` of kind `reading`, saying how you read the owner's words into this screen. Where
  the row carries pictures, name in `what` the picture you followed, `design/shots/<list id>/<state>.png`:
  a reading that names none of the row's pictures, or one that is not the row's, is refused.
- A choice says what you chose. One that asks the owner of the repository something («cần chủ kho
  xác nhận», «needs the repository owner to confirm», a `what` that ends in a question mark) is
  refused, and the list is not written: nobody answers a list. The gate fails the same way on a
  list a branch adds with such a choice in it. Ask it with `--ask` where it is on the closed list below or two
  decided sources conflict; else decide it yourself and declare what you decided.

**Ask first, what is hard to undo.**

`node ${CLAUDE_PLUGIN_ROOT}/scripts/decide.mjs --target <repo> --ask "QUESTION" --recommend "TEXT" --because "TEXT" --hard-to-undo --item ITEM`

- The closed list of items: `screens:layout:*` or `screens:layout:PAIRS` (where a thing is done:
  surface, mode, template, slots, what follows a save, how it saves, the way in), `pattern:NAME`,
  `source-color:VALUE`, `logo:ID`, `icon-set:ID`, `kind:…` where a page of a kind of screen lets
  something go (below), and `screens:model-changes:NAMES` where the branch changes or drops what
  the data model of the main branch has. Adding to the data model is declared, not asked. And
  `decision:primary-action`, `decision:action-not-allowed` for the rules every screen follows,
  where the repository writes none (below).
- `--easy-to-undo`, `--hard-to-undo` with no `--item`, and an item off the list are refused, with
  the `--chosen` call to use instead. Do not build the part a question of this list is about until
  the owner answers.
- A question the script refuses as easy to undo is your own choice: choose it, build on it, and
  declare it with `--chosen`; never write it as a file of `design/waiting/` by hand. Everything the
  plugin files there (a question, a permission, a list of what you chose, a proposal) carries a
  mark (`filed`) made from its words; the gate (`decision-sheet`) fails on a file a branch adds
  there with no mark, or whose words were changed by hand after it was filed, in the folder and in
  the older shared file alike. What an earlier plugin filed on a branch before the upgrade that
  brought the mark is not judged.
- A judgment the agent writes into `design/decisions.yaml` says in its note that a person has not
  confirmed it, and the sheet asks it from the ledger; the gate fails otherwise.

**Ask first, two decided sources that conflict.** Add `--conflict SOURCE` twice or more, with
`--easy-to-undo` or `--hard-to-undo`: `decision:ID` (a row of the decisions ledger), `answer:ID`
(an answered question of the waiting list), or `FILE:LINE` (a line of a file of the repository,
such as the rules page or a row of another ledger). A source that points at nothing real is
refused. The script says **stop**: between two decided things the agent builds on neither.

An easy question that waits in a repository already is read and answered as before; only a new
one is not queued. The commands that queue their own questions (`bring-in`, `intake`, `change`,
`core`, `init`, `plugs`, `review --queue`) ask as they did.

More flags of `--ask`:

- `--item pattern:NAME` for a new page of a kind of screen, `--item source-color:VALUE` for a new
  brand colour, `--item logo:ID` for a new logo row of `design/sources/` or a changed file of one,
  `--item icon-set:ID` for a new icon set row there or one that names another set. These are the
  owner's calls: the script says **stop**, and the agent does not build on it. The gate stays red
  on the branch until the owner keeps that very item here. `icon-source` asks `icon-set:ID`
  itself when it writes the row of a set the owner has not kept, so ask it by hand only before
  the row is written. Never ask a licence: an outside package's licence is read from the package
  (or «không nêu»), and a mark of the repository is licensed by rule (spec 0028).
- `--item 'kind:PAGE/FILE'` for a file left out (`ngoai_le`) by a page of a kind of screen that
  declares `khuon.props`, with `#PART` after it where the file departs on one part only; `--item 'kind:PAGE/FILE#PROP'` for a
  place let off a prop the template decides (`except`, under `khuon.props.same`);
  `--item 'kind:PAGE#PROP'` for a prop the page held the same at every place and lets go, or one
  new under `khuon.props.content` that one place alone passes; and `--item 'kind:PAGE'` where all
  the page says of its template is taken away. PAGE is the page's file name without `.md`.
  First give the setting to every place; ask only where one place must stay apart, with a
  recommendation and the reason in `--because`, and go on with the rest. Where the owner is to
  sign a card for this piece of work, put the question on that card as one line, instead of
  calling the owner for it alone. The gate stays red on the branch until the owner keeps that
  very item, and names each item as it is to be asked; refused, it stays red until the setting
  is at every place or taken out.
- `--item hold:KEY:VALUE` when the owner keeps a value of the repository against an outside source
  (KEY is one bring-in compares: `source-color`, `dark-source-color`, `type-scale`, `type-ratio`,
  `corner-radius`, `text-font`, `heading-font`; VALUE as bring-in's question says it). Kept, it
  stops bring-in asking about that value again. `bring-in` writes it on its own questions; it is
  not on the closed list, so `--ask` by hand does not take it.
- `--candidate NAME`, with `--item logo:ID` only, once per mark the owner chooses from, the
  recommended one first. Keeping takes the first; the owner answers with the name of another to
  choose it, and the gate reads either as the owner's choice. The package of the chosen mark says
  which candidate it holds (`candidate` in its manifest), and the row `logo-source --package`
  writes keeps it. On a repository whose installed tool predates this, the script refuses and
  names upgrade first.
- On a repository whose copy of the tool is an older release than the plugin (its stamp, or its
  tree when there is no stamp), `--ask` refuses and writes nothing: bring the tool up first with
  init (it runs the upgrade), then ask again.
- `--id ID` names the question; without it the id is made from the item, or from the words.
- It writes one new file, `design/waiting/<id>.json`, and nothing else. When the waiting list is
  still the shared file, it refuses: run `--split` once first (with `--dry-run` to see it), which
  turns the file into one file per question and writes nothing if one would be lost.

Asking is not answering: never ask and answer the same question, and never write `answer`, `by`
or `on` into a question's file by hand.

**A question to the owner lives in the waiting list only.** Never write one in a page of
`wiki/entities/`, in `CONTEXT.md`, in a comment of code or in a commit message («chờ chủ kho
chốt», "a question for the owner", `// TODO: ask the repo owner`): on a branch that builds a
screen or sets the repository up, the gate (`decision-sheet`) fails on it, with the file and line.
Ask it with `--ask` where it is on the closed list, or choose it yourself and declare it with
`--chosen`.

### The rules every screen follows

Where the main action of a screen, a sheet or a dialog sits (`primary-action`), and what a control
does for an action the person may not take, by their rights or the record's state
(`action-not-allowed`), are one rule each for the whole repository, so a screen comes out the same
with the plugin or without (the owner, 2026-12-05). The rules page says where each stands. Never
choose one for the owner:

- The repository writes its own rule (a design page, a rules file): record where, once, with
  `node ${CLAUDE_PLUGIN_ROOT}/scripts/decide.mjs --target <repo> --convention primary-action --where FILE:LINE`.
  It writes a row of `design/decisions.yaml` that names the line, the rules page quotes it, and
  nobody is asked. The line must be the repository's: one the main branch has as it reads now, in
  a file the plugin does not write (not under `design/`, not the rules page). A line this branch
  adds or changes, a line that says nothing, a rule the ledger or the owner settled, or one asked
  already, is refused, and the gate checks every such row a branch adds the same way.
- It writes none: ask the owner once, `--ask "QUESTION" --recommend TEXT --because TEXT
--hard-to-undo --item decision:primary-action`. Until he answers, build as recommended and
  declare it; his answer on the sheet reaches the rules page at once. A second question about it
  is refused.

### Proposing a change of a rule

A decided rule you find outdated is never bent quietly (spec 0029). Build the screen by the rule as
it stands first, gate green; then propose the change:

`node ${CLAUDE_PLUGIN_ROOT}/scripts/decide.mjs --target <repo> --propose --rule RULE --to "WHAT IT BECOMES" --why "WHY THE RULE NO LONGER SERVES WHAT IT SERVES" --screen <screen id> [--shot <compliant> --shot <trial>]`

- `RULE` is `decision:ID` (a row of the ledger), `structure:ENTITY/TASK` (a row of the structure
  ledger, `*` for every entity; `--to` as `surface=panel,mode=read`) or `choice:KEY` (a choice of
  the blueprint; `--to` the value). A page of a kind of screen or a template has no lane yet.
- `--shot` twice, the screen by the rule and then the trial, only where the trial touches that
  screen's own files; without them the file says why there is no trial.
- It writes one file, `design/waiting/propose-<rule>-<n>.json` (kind `proposal`). It is no question
  and stops nothing; the sheet shows it apart, as a card, and does not count it.
- It refuses, writing nothing: a rule that is not there, no `--why`, a screen outside the ledger of
  screens, a rule with a proposal that waits, and a change the owner refused, naming the row.
- The owner answers at the next verdict: `ID nhận[: words]` (or `taken`) changes the rule for every
  screen it reaches, through the rule's own writer; `ID bác: words` writes a judgment with the
  words, which the brief of each screen the rule reaches carries. Only «nhận» alone or before «:»
  or «,» takes it: any other answer («giữ nguyên», «nhận xét: …») refuses it, with the whole answer
  as the words. Both add an entry to `design/release-notes.md`.

## 7. With `--json`

| Key            | Holds                                                                                                                                                                                                          |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `questions`    | `id`, `source`, `group`, `question`, `recommendation`, `basis`, `hard_to_undo`, `where`, `if_refused`                                                                                                          |
| `answered`     | `id`, `source`, `answer` (`keep`, `refuse`, `value`), `said`, `by`, `on`                                                                                                                                       |
| `elsewhere`    | Calls with no row: `id`, `source`, `question`, `recommendation`, `basis`, `answer_with`                                                                                                                        |
| `permissions`  | `id`, `source`, `group`, `what`                                                                                                                                                                                |
| `dry_run`      | Whether the call was a preview that wrote nothing                                                                                                                                                              |
| `files`        | The files written, or that would be: `path`, `change` (`create`, `update`, `remove`). Empty without answers, a question or a split                                                                             |
| `recorded`     | Only with `--answers`: `by`, `on`, and `changes`, what changed in each file, by its path; `verdicts` where lists were judged                                                                                   |
| `asked`        | Only with `--ask`: `id`, `file`, `item`, and `may_go_on`, false for the owner's calls                                                                                                                          |
| `chosen_lists` | Only where there are lists: `id`, `screen`, `choices`, `chosen_on`, `shown` (the choices shown, numbered), `quiet`, `verdict`, and `by`, `on`, `said` once judged; `kept_pictures` while it waits              |
| `choice_kinds` | Only where there are lists: each kind declared, with `declared`, `agreed`, `changed`, and `quiet`                                                                                                              |
| `proposals`    | Only where there are proposals: `id`, `rule`, `as_decided`, `serves`, `serves_by`, `to`, `why`, `screen`, `scope`, `shots` or `no_trial`, `proposed_on`, `answer`, and `by`, `on`, `said`, `row` once answered |

`source` is `ledger` or `waiting-list`. `hard_to_undo` is `true`, `false`, or `null` when the row
does not say. `basis` is `null` when the waiting list gives none. With `--answers` the four lists
are the sheet as it is once the answers are written; with `--dry-run` nothing was written.

Use the terms in `references/vocabulary.json`.
