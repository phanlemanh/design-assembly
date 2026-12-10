---
name: brief
description: Hand the builder of one screen one sheet to read once, before the screen is built or changed — thirteen slots, every choice that builder meets (the kind and the reference screen, what the screen shows, its actions and roles, its states, its components, its words, the rules that apply, the principles and the direction, the widths and the checks, changes to the data model, its place in the navigation, the other screens it touches), each one settled with the file and line it comes from, asked with the question that waits on the owner, or open with the very call that asks it. Use before building a new screen or changing one, when the user says "brief this screen", "what do I need to build this screen", "what is decided for this screen", "what is still open", or when the rules page of the repository tells you to run it. Read-only unless the user asks for the open slots to be queued. Not a review of a screen that is built (that is the review), and it does not build the screen.
---

# The brief of one screen

Read-only. It writes nothing in the repository, calls no model and reads no clock for the sheet:
the same repository gives the same sheet, byte for byte. Only when asked for a folder does it write
files, and only into that folder. Only with `--queue` does it write in the repository: new files of
the waiting list, each dated with the day it was asked, and nothing else.

The sheet asks no question itself and answers none. What is open is the owner's to settle; every
question goes through the decision sheet, `/design-assembly:decide`.
Never answer a slot for the owner, and never fill an open slot with your own choice unasked.

The thirteen slots are the choices every screen meets. They are not every question of this screen:
a sheet with nothing open does not mean nothing is left to ask (section 5).

Scripts are in `${CLAUDE_PLUGIN_ROOT}/scripts/` (if the variable is not expanded, use the `scripts/`
folder two levels above this file).

## 1. Run it

`node ${CLAUDE_PLUGIN_ROOT}/scripts/brief.mjs <screen id> --target <repo>`

- `<screen id>` is the `id` of one screen of the ledger of screens (`design/screens.yaml`, or its
  own file under `design/screens/`). One screen at a time. If the user names a screen by its title
  or its route, read the ledger and use its id; if two screens fit, ask which.
- The screen is built, or declared ahead. A screen that is not in the ledger yet has no sheet: the
  command ends with 2 and lists the screens the ledger has. Enter the screen in the ledger first,
  with `status: planned` and what is already known of it (its route, its kind, what it shows, the
  action that opens it, its buttons, its states), then run the brief. What the row leaves unsaid is
  an open slot, never read as "nothing needed".
- `--json` gives the data; another plugin calls it that way.
- `--out DIR` writes the sheet as a document into `DIR`; `--format pdf` beside it also prints it.
  Name a folder outside the repository, or one the repository ignores.
- `--queue` writes each open slot to the waiting list (section 4). Add it only when the user asks
  for the questions to be queued, or the rules page of the repository tells you to ask.

It ends with:

- `0`: all thirteen slots are settled. Build from the sheet.
- `1`: a slot is asked or open. Not an error: it is what the sheet is for.
- `2`: a wrong call, a screen the ledger does not have, a question that cannot be asked, or a
  repository that cannot be read. The reason is on the error stream and nothing is printed as an
  answer. Repeat the reason; do not put a sheet together by hand instead.

## 2. The thirteen slots

A closed list, the same on every sheet, in this order: `kind`, `shows`, `actions`, `states`,
`components`, `words`, `rules`, `principles`, `widths-and-checks`, `model-changes`, `navigation`,
`touched-screens`, `layout`. Each slot says where its answer is read from: the screen's own row, the page of
its kind, the data model, the state table, the component ledger, the decisions ledger, the rules
page, the blueprint, the screen list of the application, the structure ledger. No ledger holds
which other screens a screen touches, nor the place in the navigation of a screen that is not built
yet: those two are open until they are asked.

The layout slot reads each entity and task the screen opens with or offers, and its row of the
structure ledger, through the code of `structure-facts`: surface, mode, template and its named
slots, `then` and `save`. A pair no row decides leaves the slot open, with the question
`structure-facts` writes for the owner and the candidates the repository has: never pick a surface
or a mode for the owner; once they answer, `structure-record` writes the row. A screen that carries
no entity and task has nothing to decide there, and the slot is settled.

The layout is decided once for the repository: a pair with no row of its own reads the structure
ledger's row for every entity of its task (`entity: "*"`). Where a pair has neither, the slot asks
one question for the whole repository, `screens:layout:*`, proposing a row for every task the model
has. Right after queueing it, run `structure-record --waiting <its id>`: the rows it proposes are
written as waiting on it, so every later screen reads them and asks nothing more about its layout.
Go on with the proposal and name the question, as for any question that waits. Never queue a
layout question for one pair while `screens:layout:*` waits or is answered: the queue refuses it.
Once the owner answers, write their words for each task with the plugin's door,
`node ${CLAUDE_PLUGIN_ROOT}/scripts/structure-record.mjs --target <repo> --entity "*" …`: it writes
the row, and where the words change how a record opens it applies the guide at once, so the rules
page, the decision ledger and the record sheet's page follow. Never tell the owner to run the guide
again for it.

The rules, the principles and the direction on the sheet are the ones the review reads for the
same screen: one reader gives both.

## 3. The three states of a slot

- **settled**: the repository answers it. Every line of the answer names its file and the row, key
  or line it comes from. Or the owner answered a question about it: the last line is their answer,
  from the question's own file, with their name and the day the answer carries. Build from it.
  A line that carries `waits_on` says that what it would tell is another slot's to settle: one
  thing missing opens one slot, and the others point at it. The summary counts the settled slots
  that hold such a line; read them as not whole yet.
- **asked**: a question about this slot of this screen waits on the owner (`asked`: its id, its
  file, the question, the recommendation, what it rests on). Go on with the recommendation until
  the owner answers only where the question gives one and says it is easy to undo; where it gives
  none, says it is hard to undo, or does not say, do not build on it. The sheet says which, for
  each. Say which slots you built on a recommendation, not an answer.
- **open**: nothing says. The slot gives why, the question to ask (`ask`: the recommendation, what
  it rests on, the item `screen:<screen id>:<slot>`, or a shared item, below), and `call`, the very
  call of the decision sheet that asks it. Do not choose alone: ask it first. A slot the decision sheet would refuse to
  ask says so in `cannot_ask` and gives no call (the screen's id has a space, a colon, a comma or a
  slash in it, or another question has the id already; or the owner refused its recommendation
  and said nothing in its place): tell the user, who settles it by hand.

`summary` counts them: `settled`, `asked`, `open`, how many the owner's answer settled
(`settled_by_answer`), how many settled slots wait on another (`settled_waiting`), how many rest
on what this branch wrote (`settled_on_branch`) and how many questions that wait recommend what
the repository no longer does (`against`). `asked` and `open` list the slots in those states. A
settled slot means the repository says something, not that it says enough for this screen: read
the answers.

### What this branch wrote

The sheet reads the working tree, and sets it beside what the repository had where this branch
left the main one, the base the gate's own checks compare with. `branch` says how: `compared`,
the name of the main branch, and `why` where nothing or not everything was compared (no git, no
commit yet, no main branch git knows, a shallow checkout, or nothing committed past the main
branch, where only what is not committed is compared). Nothing is fetched.

- A line read from a row of the ledger of screens, or from an action or a field of the data
  model, that this branch wrote carries `branch` in its source (`new` or `changed`) and reads
  «written on this branch». It is what the builder declared a minute ago, not what the repository
  had settled: the slot stays settled, and you say so when you report it.
- What this branch wrote into the data model for the screen opens slot 10 by name: the action,
  the entity or the field, added, changed or removed. Its name and its shape are this branch's
  own choice; the question puts them to the owner.
- Where nothing was compared, the sheet cannot tell, and says so on its third line and in slot 10. Do not read a slot as settled by the repository there if you wrote its source yourself.

### A question that waits, held against what stands now

Run the sheet again after building. A question that waits carries `against`: what in the
repository now goes against its recommendation, where the sheet can read it (other screens this
branch changed while the recommendation was to change none; a place in the screen list that is
not the last while the recommendation was the last). `now` is what stands beside a
recommendation in other words, which the sheet cannot judge. Both are read against the main
branch, whenever the question was asked. A slot the repository now settles
while its question still waits carries the question in `waits`. Where `against` is not empty,
tell the user: the owner would read a recommendation the change already went against. Ask the
question again in words that fit what was built, or undo what goes against it; never edit the
question's file to fit.

A recommendation never makes up an answer the sheet has no source for. Where only the owner has
the answer (what the screen shows, of which kind it is), it says where the answer is written
before the screen is built, and that is what you do.

## 4. Asking what is open

An open slot is one of two things, and the sheet says which for each:

- **Yours to choose** (`chosen`, and no `call`): its answer is easy to undo. Choose, with the
  sheet's recommendation and what it rests on in hand, build on the choice, and once the screen is
  built declare it: `chosen` is the decision sheet's own `--chosen` call for this screen, with the
  slot as the `kind`; fill in what you chose, where it is in the code, and what it rests on. One
  call may carry every choice of the screen, one `--choice` each. Nothing is asked and `--queue`
  never writes it.
- **Hard to undo, asked first** (`call`): the layout (`screens:layout:…`), and a change to the
  data model where this branch changes or drops what the main branch has (adding is yours to
  choose). Run its `call` as it is printed: the decision sheet's own `--ask`, with the item and the
  id of the question, so the sheet finds the question again on its next run. Do not build that
  part until the owner answers. On a repository whose copy of the tool is an older release than
  the plugin, that call (and the `chosen` call) refuses, writes nothing and says to bring the tool
  up first: run the plugin's init, which runs the upgrade, then run the call again.
- All that wait on the owner: run the brief again with `--queue`. Each such slot becomes one new
  file under `design/waiting/`, made by the decision sheet's own code; all of them or none; never
  over a file that is there. The file carries the day the question was asked; the sheet does not.
- A question that waits already under `screen:<screen id>:<slot>`, asked before this rule, is
  still read: the sheet shows the slot as asked, and the answer settles it.
- Three slots are asked once for every screen they concern, so one thing to decide is one question
  however many sheets you queue: principles and direction under `screens:principles`, a change
  to the data model under `screens:model-changes:NAMES`, the names it is about sorted and joined
  with `+`, and the layout under `screens:layout:PAIRS`, each pair the screen carries that no row
  of the structure ledger decides written `Entity.task`, sorted and joined the same way. The sheet
  of every screen whose row or branch has those names, or that carries those pairs, reads that one
  question, asked or answered. A question under a screen's own item is still read, for that screen.
  A branch that writes more into the data model, or a screen that carries more undecided pairs, is
  asked again, under the larger set of names, and that question replaces the smaller one. Where the
  repository's tool is older than 0.26.0 (0.96.0 for the layout), or its stamp cannot be read,
  these are asked one a screen, under the screen's own item, as its gate reads them: upgrade the
  tool to have a pair two screens carry asked once.
- The owner answers on the decision sheet, `/design-assembly:decide`. On the next run the slot is
  settled by that answer: kept (the recommendation stands), refused (with what they said in its
  place) or their own words. A refusal with nothing said in its place settles nothing where a
  ledger holds the slot: the slot stays open, with the refusal as the last line of its answer and
  `cannot_ask` saying so. It tells you what not to do only: ask the user what to build, and the
  slot is settled once the repository itself says it. The decision sheet does not take a second
  answer to the same question. A slot no ledger holds (`touched-screens`, and `navigation` for a
  screen not built yet) is settled by such a refusal, as by any answer: nothing else could settle it.
- A repository whose copied tool is older than the one that reads this kind of question refuses
  `--queue` and says so: run the upgrade first.

## 5. Beyond the thirteen slots

`beyond` says it on every sheet, and so does the text: the slots are not every question of this
screen. Any other choice that no ledger, component or page of a kind settles is yours where it is
easy to undo: choose it, build on it, and declare it in the screen's list, with
`/design-assembly:decide --chosen --screen ID --choice '{"kind":"other", …}'`; `beyond.call` is
that call for this repository. Ask first, with `/design-assembly:decide --ask`, only what is hard
to undo by the closed list of the decision sheet, or what two decided sources say two ways
(`--conflict`). Queuing does not declare for you: `--queue` writes the questions of the slots that
wait on the owner and no more.

`beyond.places` names where such choices hide on this screen, each read from the repository and
listed only while it is there: what a person comes to this screen for, where the page of the kind
says it of its reference screen alone; which look a control takes, where components have more
than one; the name in code and the word a reader sees for a concept that is new to the data
model, where no place the repository keeps its words in names it yet; whether a toast's button
counts among the actions of the row, where the rules page does not say it; the name each button
behind a row's actions button is heard by, which the component takes no name for; and the words
of a row's waiting state behind that button, where two rules meet. That last place carries its own
question, one for the repository: `ask` and `chosen` while nobody settled it (choose, and declare
with that call), `asked` while a question about it waits from before, `settled_by` once the owner
answered. The list is a help, not the whole of it: the shape of a new concept, sample data, the
spoken name of a control, what another screen does with what this one adds are chosen and
declared the same way when no page settles them.

### Rows the owner's verdicts wrote

Where the owner did not take a screen and said why, the decision sheet wrote their words into one
row (`/design-assembly:decide`): a row for every entity of the structure ledger, which the layout
slot reads as decided with `decided «WORDS», DAY`, or a judgment of `design/decisions.yaml`, which
the rules slot gives as decided with the words. Follow it as decided: the words are the owner's.
How they were read into the row is the machine's, so `readings` gives, for each such row this
screen meets, a choice of kind `reading` ready to declare (`choice`, and `call` for this
repository): replace `SAY HOW` with how you followed the words on this screen, and add it to the
screen's list once it is built. A row is offered until a list declares its reading.

Where this screen is of the kind (`family` of the ledger of screens) of the screen the owner judged,
such a row also carries `pictures` (spec 0034), in the rules slot and in `readings`: `avoid`, the
pictures of the screen whose verdict wrote the row, and `follow`, the pictures of the first version
of that screen the owner took after it (a row of praise only has `follow`); each a file of
`design/shots/` with its `part`, the choices of that list the picture is for. Where there are none,
`pictures` says so. Before you build, open every picture `pictures_to_open` lists, each once (the
text prints them at its head, and again under each row after `open before you build:`): the picture
of each list's screen as it opens, those to avoid as well as those to follow. A picture you opened
before reading the brief counts; one you did not open, open now. A reading names only pictures you
opened. Build the part each names like the pictures to follow and unlike the pictures to
avoid, and leave every other part to the rules. A picture never goes past another row the repository
decided (a decision, a page of `design/patterns/`, `design/states.json`, a row the setup wrote):
where they meet, build by the ledger and propose a change to it if you find it stale
(`/design-assembly:decide`, `--propose`). It does go past the plugin's own defaults
(`design/defaults.json`, «The same on every screen»). The reading you declare names in `what` the
picture you followed, `design/shots/<list id>/<state>.png`: the decision sheet refuses a reading of
a row with pictures that names none of them, or one that is not the row's.

## 6. What you do after

- Tell the user how the sheet stands in one line (`summary`), then the slots that are open or
  asked, each with its question and recommendation and whether it is yours to choose or waits on
  the owner. Do not paste the whole sheet unless asked;
  with `--out`, show the document.
- Build only when the user asked for the screen. Build from the settled slots, like the reference
  screen the first slot names, and in the frame the components slot names.
- Slot 12 recommends from what the rows and the data model say: where it names screens to look
  at, look at each before you build, run the brief of each one you change, and say which changed.
- After building, declare what you chose alone with the `--chosen` call (an empty list where you
  chose nothing), with each reading `readings` gives: the gate is red on a branch that adds or
  changes a screen and declares none.
  Then run the sheet again and read `against`, run the checks the sheet lists, then
  `/design-assembly:review <screen id>`, and `/design-assembly:review <screen id> --keep-shots` so
  that the owner's verdict on this list can carry the pictures of the screen.
- The sheet says at its end what it does not see. Repeat those limits when they touch what the
  user asked; do not present a sheet with nothing open as "the screen is fully specified".
