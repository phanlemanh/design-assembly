# The contract: one shape per ledger

Everything about a repository's design lives in a set of ledgers. Each answers one question, has
one writer, and has one shape that every tool reading it can rely on: this plugin, the acceptance
kit that grades each feature, and the agent that builds the next screen.

The shapes are stated once, as data, in `templates/tools/design-assembly/contract.mjs`. This page
says the same in words. A test fails when the two disagree.

## Versions

A ledger that carries `version` says which shape it has. A tool that knows shape N reads every file
of shape N or older. A tool that finds a newer shape writes nothing, and says to update the plugin:
an older plugin never rewrites what a newer one wrote. The token file and the pages of screen kinds
carry no version, because their formats belong to a standard and to the acceptance kit.

The gate holds the shapes through the `ledger-shapes` row: every ledger present, and every page of
a screen kind, must have its shape.

## The ledgers

| Ledger         | File                             | Question                                                                             | Writer                                                                                            | From birth  | Shape |
| -------------- | -------------------------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------- | ----------- | ----- |
| `decisions`    | `design/decisions.yaml`          | What the repository decided, and what holds each decision                            | People, the guide for its own rows, and the decision sheet, from the owner's verdict              | yes         | 2     |
| `blueprint`    | `design/blueprint.json`          | What the person answered, layer by layer                                             | The person, through the guide                                                                     | first entry | 1     |
| `tokens`       | `design/tokens.json`             | Which values exist                                                                   | `make design-tokens`, or `node tools/design-assembly/tokens.mjs --write` with no Makefile         | yes         | none  |
| `components`   | `design/component-registry.json` | Which components exist, where, and of what                                           | `make design-components`, or `node tools/design-assembly/components.mjs --write` with no Makefile | yes         | 2     |
| `column-types` | `design/column-types.json`       | Which column types the repository has                                                | A person                                                                                          | yes         | 1     |
| `columns`      | `design/columns.json`            | How each column type is aligned and sized, and each field's type                     | `make design-columns`, or `node tools/design-assembly/columns.mjs --write` with no Makefile       | first entry | 1     |
| `states`       | `design/states.json`             | Which states every screen declares, and which are excused                            | A person                                                                                          | yes         | 1     |
| `screen-sizes` | `design/screen-sizes.json`       | The widths every page is checked at                                                  | A person                                                                                          | yes         | 1     |
| `parts`        | `design/parts.json`              | The parts of the code from the top down                                              | A person                                                                                          | first entry | 1     |
| `screens`      | `design/screens.yaml`            | Which screens exist, of which kind, with which states                                | A person or an agent, with each new screen                                                        | yes         | 1     |
| `structure`    | `design/structure.yaml`          | On which surface, in which mode and on which screen each task on each entity happens | A person, or `structure-record.mjs`                                                               | first entry | 2     |
| `intake`       | `design/intake.yaml`             | Which need got which block, from where, approved by whom, when                       | The round that takes the block in, once                                                           | first entry | 1     |
| `sources`      | `design/sources/<id>.json`       | Which outside libraries and fonts come in, at which pin                              | A person, the pinning tool, `font-source`                                                         | first entry | 1     |
| `conform`      | `design/conform/<need>.json`     | What an outside item brought, how it was conformed, what is let off                  | A person, until the conform command                                                               | first entry | 1     |
| `screen-kinds` | `design/patterns/<kind>.md`      | How a screen of each kind is built                                                   | A person, or the foundation for the plugin's owned templates                                      | yes         | none  |

### decisions

Block-style YAML: `version`, then `decisions`, a list of rows. A row has `id`, `layer`, `kind` (one
of `standard`, `formula`, `closed`, `judgment`) and `source`, and may have `check` (written
`test:`, `e2e:`, `tool:` or `eslint:` and a target), `note`, `serves`, `applies_to` and `measures`. No other key. What each
row means is in `checks.md`.

`serves` (shape 2, spec 0029, choice 3a) is one sentence of what the rule keeps for the people who
use the product, quoted. The guide writes it on every row it holds, from the plugin's standard
decisions, and raises the file's `version` to 2 the first time it does; a row a person wrote need
not have it, and a proposal to change such a row says how the machine reads its purpose instead. A
file of shape 1 reads as before, a new file is born at shape 1 so that an older copy of the tool still
reads it, and `upgrade` writes no `serves` into a row already there.

`applies_to` (spec 0038, slice 3) says where the rule applies, quoted: a list, split by commas, of
components as the screens draw them. An item is `Component`; `Component prop` or
`Component prop=value` where only the drawings that pass the prop, or that value, count; or
`block:Component` where the component keeps the rule itself. Optional: a row without it reads as
before, and the shape stays 2. A copy of the tool older than 0.146.0 reads the key as unknown and is
red, so bring the tool up before the first row says it.

`measures` (spec 0039, slice 2) states the size the browser draws at a place, quoted: a list, split
by commas, of a place as the browser test prints it and its sizes, such as
`page/page-header/button height=28 radius=6, page/item/icon-button height=28|44`. The place is
`page`, `record` or `layer`, a block or a region, and a kind of element. A size is one of `height`,
`width` (of an `icon-button` only), `font`, `weight`, `radius` and `gap`, in CSS pixels, and `|`
allows one more. The browser test `tests/e2e/measured-places.spec.ts` is red where a screen draws
another size; two rows that state one measure of one place, and words that do not read, are red in
the gate. Optional, and the shape stays 2. A copy of the tool older than 0.148.0 reads the key as
unknown and is red, so bring the tool up before the first row says it.

The places a rule is let off and the places that owe it stand beside the ledger, in
`design/rule-places.json`: `version` (1) and `rules`, each id of a row that says `applies_to` with
`except`, a list of `{ "file", "why" }`, and `debt`, a list of `{ "file", "item" }` where the item is
the work that pays it. The machine writes both; no answer of the owner is asked for either. The file
is no ledger of the table above: it is read by the check `rule-places` alone, which holds its shape.

The same file may keep `measured` (spec 0039), beside `rules` or alone: where a screen is meant to
measure differently from the others at one place, `except`, a list of `{ "place", "at", "why" }`, and
where it owes the change, `debt`, a list of `{ "place", "at", "item" }`. `place` is the name the
browser test prints, `page/page-header/button`; `at` is the address of the screen; `widths`,
optional, keeps the entry to those widths, whole numbers. An entry also lets that address off a size
a row states under `measures`. The machine writes both. A copy of the
tool older than 0.147.0 does not read `measured`, and is red on a file that has it and no `rules`.

The decision sheet also writes one row for each answer of the owner to a proposal to change a rule
(spec 0029): refused, a `judgment` whose id is the proposal's without `propose-` and with
`-refused`, whose `source` is the proposal's file and whose note is `refused by <name> on <day>:
«<words>» (proposal <id>: <rule> to «<change>»)`; taken, for a rule of this ledger, a `judgment`
ending `-taken`, whose note is `answered by <name> on <day>: «<words>» (proposal …)`.

The decision sheet writes one row of its own (spec 0024, answer 9a): where the owner does not take a
screen and says why, and the words are not about the structure, they become a `judgment` row whose
`source` is the list of what was chosen alone that the verdict answers
(`design/waiting/chosen-<screen>-<n>.json`) and whose note is `answered by <name> on <day>:
«<words>»`, the owner's words as said. The row's id and layer are the machine's reading of the
words; the words are the owner's. Only a later verdict replaces such a row. Since spec 0034 the
same verdicts write two more. Where the owner takes a screen with words, `nhận: <words>`, and the
machine reads them as a row, that row is written as for a screen not taken (answer 3a); `nhận`
with no reading writes none. Where words not taking a screen also praise choices of the list, a
second `judgment` is written (answer 2a): the same `source`, and the note `answered by <name> on
<day>: «<words>» kept: <what>`, the `what` of each choice praised, joined by `; `.

In a repository of a family, the note of a row whose id is an answer of the core it pinned begins
with a mark (spec 0016): `inherited from the family core at <pin>`; `changed from the family core
at <pin>: <why> (by <name> on <day>)`, for a default the repository holds otherwise; or `kept
against the family core at <pin>: <why> (by <name> on <day>)`, for a locked answer it keeps as an
exception. `<pin>` is the first twelve hexadecimal digits of the hash of the core's answers as the
repository copied them. Whatever else the note says follows after `; `. A judgment the core
answers, and every row the core adds, also ends with `answered by <name> on <day>`, as the decision
sheet writes an answer: the family's owner, or the person who gave the reason. A row with no mark
reads as before; a row the core has and the ledger lacks is added with its mark and no check, inherited and
not held until a check of the repository holds it. A question of the waiting list about a locked
answer the repository holds otherwise, `core-<id>-<pin>`, waits no longer once the row carries the
`kept` mark against that pin: `core --settle` answers it as the decision sheet would, a refusal
with the reason, the name and the day of the mark, and no reader counts it as waiting.

Once the repository left its family (`core --leave`, spec 0016, criterion 25), each such mark is
turned, and no value changes: the note begins with `own since <day>, when the repository left its
family: <why> (by <name>), once ` and then the mark the row carried, word for word (`inherited from
the family core at <pin>`, `changed from the family core at <pin>: <why> (by <name> on <day>)` or
`kept against the family core at <pin>: <why> (by <name> on <day>)`). `<day>` is the day it left,
`<name>` who said so and `<why>` their reason; the pin says where the answer once came from, and
the note never names the family. Whatever else the note says, the `answered by` of a judgment
included, follows after `; ` as before, so the row stays a person's answer. An exception and a
changed default keep their reason and mean nothing more: the answer is the repository's own. A row
the core added stays, with this mark; where its `source` was `design/sources/core.json`, because
only the copy held its value, the `source` becomes that value. The guide keeps the mark on a row it
writes again. A repository that joins a family again has its new mark written in this one's place.

Once the family core retired an answer and a person accepted the retiring (`core --accept <id>`, or
`core --join` pinning again; slice 3 of item 7.2, criterion 24), its row is turned the same way, and
no value changes: the note begins with `own since <day>, when the family core retired it: <why> (by
<name>), once ` and then the mark the row carried, word for word. `<day>` is the day it was accepted,
`<name>` and `<why>` who retired it in the core and the reason, as the core's `retired.json` gives
them (where the core's folder records no retiring: `no one the core names` and `the core's folder
does not say why`). Every other row keeps its mark. Both forms are read as no mark of a core.

### blueprint

`version`, `layers` (one entry per layer, with its status and the choice), and the guide's own
keys: `status`, `depth`, the language of the conversation, an approval note. Other keys are kept.

In a repository of a family, a layer may also say `inherited`, by choice key, `{ pin, hold }`: the
choice is the answer of the core it pinned, locked or a default, so the guide does not ask it; and
`changed`, by choice key, `{ why, by, on }`: a default of the core the repository holds otherwise,
and why. A blueprint without them reads as before.

Once the repository left its family, a layer says neither: it says `own`, by choice key, `{ since,
by, why, once }`: the day the choice became the repository's own, who said the repository leaves
and why, and what the choice once was, `inherited` (then also `pin`, and `hold`) or `changed` (then
also `pin`, and `changed`, the reason it carried: `why`, `by`, `on`). No choice changes. A choice
once inherited stays a person's answer: where the layer is not the owner's as a whole, its key is
listed under `confirmed` and `answered` says who settled it, the family's owner as the core
recorded it, or the person leaving where the copy could not be read. A choice inherited again loses
its entry under `own`. The choice of an answer the core retired, once accepted, is turned the same
way, and its entry under `own` also says `how: "retired"`, with who retired it in the core and why;
every other choice keeps its mark.

### tokens

The Design Tokens Community Group format. Groups nest as deep as a group needs; a token has
`$type` (one of `color`, `dimension`, `fontFamily`, `fontWeight`, `number`, `duration`, `shadow`,
`typography`, `string`) and `$value`, and may have `$description` and `$extensions`.

A colour's `$value` is hexadecimal, `#rrggbb`, or `#rrggbbaa` when it has an alpha. That is the one
form every reader takes: the acceptance kit's gate compares colours as hexadecimal and refuses a
file without any, and its coverage measure reads an object value as a token made of several. The
colour as the stylesheet writes it, in whatever notation, is kept under
`$extensions["design-assembly"].css`, and its dark value under `.dark`.

### components

A JSON object with exactly two keys, `version` and `components`: the acceptance kit refuses any
other. `version` is a string. Each entry is one exported component:

- `name`, `category` and `file`: the component, what it is, and where.
- `level`: `atom`, `molecule`, `organism` or `template`. Computed, never declared: how deep the
  file imports other components (none an atom, one step a molecule, two or more an organism). A
  component in a folder named `templates`, or one a page of a screen kind names as the frame of
  its screens, is a template.
- `source`: `library` for the folder of a component library (the library's own, and the folder of
  each other registry its settings name), `own` for the repository's own components beside them.
- `parts`: the other components of its file it is drawn with: those the file defines, and those it
  imports and exports again.
- `props`: the props its signature names one by one, in that order, by the name a caller writes;
  not `className`, `children` or a variant axis.
- `variants`: each written `axis=value`, and `defaults`, the default of each axis.
- `control` and `min_height`: a component a person activates, and the smallest height its own
  classes declare, written in `px`.

No other key. A file of shape 1 had no `level`, `source` or `parts`, and still reads.

### column-types, columns, states, screen-sizes, parts

`column-types`: `version`, `padding_ch` and `types`. `columns`: the same with `fields`. `states`:
`version`, `required` (a list of state names) and `exempt`. `screen-sizes`: `version` and `widths`
(numbers). `parts`: `version` and `parts`, each with a `name`. What each holds is in `checks.md`.

### screens

Block-style YAML: `version`, then `screens`, a list. A screen has `id`, `route` (written from `/`),
`title` (the key of its title among the repository's words, or null), `family` (the `nhom` of the
page of its kind, or null), `status` (`built` or `planned`), and may have `audience` and `states`,
the names of the states it shows. Beside the screens the file may name `families`, `audiences` and
`statuses`. A screen may also have `sizes`, the widths it is checked at when they are not the ones
of `screen-sizes` (whole numbers), and `addresses`, the addresses of a screen that has more than one
or whose route has a part to fill in: a list, each written from `/`. The browser test of the measured
places opens every one of them; nothing else reads the key. A repository may keep keys of its own, on a screen or beside the
screens, such as who may open it: they are its extension, and are read without complaint.

Three more keys of a screen join the ledger with the repository's domain model: `shows`, the
entities it shows; `entry`, the action a role must hold to open it, or null for every role; and
`actions`, the actions it has buttons for. Every name is one of the repository's own `ontology/`.
Beside the screens, `frame` says the same (`shows`, `actions`) for the frame around every screen;
`no_screen` lists each action that has no screen, as `{ later: <where> }` or
`{ never: <reason>, decided_by: <the person> }`; and `keys` gives the repository's own spelling of
these keys, such as `{ entry: vao, actions: nut, frame: khung }`, and of `addresses`. Once a screen declares any of
them and the repository declares actions, the gate holds that every action is offered to every role
that may run it, that no screen shows a record to a role that may not view it, and that no button
is one no role that opens its screen may press. What the model or the ledger plans for later is
listed on every run.

A repository may keep this ledger as a folder instead of one file, so that two changes that each
add a screen write two files and never meet in one. The folder is the ledger's path without its
ending, `design/screens`: each screen is `design/screens/<id>.yaml`, the keys of that screen at
the left margin, and everything that is not a screen (`version`, `families`, `audiences`,
`statuses`, `frame`, `no_screen`, `keys`, the repository's own keys) is in
`design/screens/_shared.yaml`. The data is the same, so the shape and its version are the same.
Every reader takes both for good: the folder when it holds `_shared.yaml`, else the one file; a
folder of that name without `_shared.yaml` is not a ledger. The screens are then read in the
order of their ids. A file's name is the id inside it, so two screens with one id cannot both be
there; the gate fails on a file named otherwise, on a file without the shape of a screen, and on
the one file kept beside the folder. It is the repository's choice, off until asked for:
`node tools/design-assembly/screen-fragments.mjs --split` cuts the one file, `--join` takes that
back, and `--print` gives the ledger as one text; `checks.md` says what each does. A repository
whose own readers still need the one file may also keep it as a copy (`--copy`): derived from the
folder, out of git, never a second source.

The ledger says what there is; the code that lists the screens says how each state is reached. The
gate holds that both list the same built screens, that no id or route is listed twice, and that
each family is the kind of a page; the screen checks read the states from the ledger. The
repository's own test, installed once, reads both while the code runs and holds that each screen's
title and states are the code's, so states built by a function are read too.

### structure

Block-style YAML: `version`, then `rows`, a list, one row per entity and task. A row has `entity`
(the name of an entity of the repository's domain model) and `task` (`view`, `create`, `attach`,
`edit`, `remove`, or the name of a command), and may have `actions` (the names of the actions of
the table of actions the row covers), `surface` (`page`, `panel`, `dialog`, `inline`, `steps` or
`in-parent`, a part edited in its parent's record), `mode` (`read`, `edit` or `draft`), `screen`
(the id of the screen of the ledger of screens that carries the surface), `pattern` (the template,
`design/patterns/<name>.md`, or null), `then` (where the person lands when it is done:
`same-surface-read`, `back` or `next-step`), `save` (how it is saved: `whole`, `part` or
`with-parent`), `entry` (where creating starts, a list of `screen`, a button on the screen that
carries the surface, `frame`, one in the application's frame, `command`, a command of the command
menu, and `parent`, the record of the parent; a row that does not say reads as `screen`) and
`decided` (the source and day of the decision: the owner's words as said, or the id of a gate's
row, or `waiting:<id>`, a row written the moment the question of that id in `design/waiting/` was
asked, which the owner's words replace). No other key. Adding a value to a list is a change of the
contract.

Version 2 adds the rows for every entity: `entity: "*"`, at most one row for each of `view`,
`create`, `edit`, `remove` and `attach` (a command stays a task of its entity). A pair with no row
of its own reads the row for every entity of its task, whole; a row of the entity's own wins the
whole row, never cell by cell. A part that lives by another reads no such row: its home is its
parent's record. Such rows are written as the one question for the repository's
layout, item `screens:layout:*` of the waiting list, proposes them. Every reader takes version 1
and 2; a version 1 ledger has no `"*"` row.

The kind of an action gives its task: `create` is `create`, `query` is `view`, `update` is `edit`,
`delete` is `remove`, `attach` on a relation is `attach`, and a `command` is a task of its own
name. A task the entity's `lifecycle` says is `never` or `later` needs no row; an entity that lives
by another (`lifecycle: { via: … }`) has `in-parent` for its surface when its row names none.

Like the screens, the ledger may be kept as a folder, `design/structure`: `_shared.yaml` holds
`version` and the `rows` for every entity (`"*"`), and each other file holds the `rows` of the
entity it is named after, `design/structure/<entity>.yaml`. Every reader takes both: the folder
when it holds `_shared.yaml`, else the one file. The rows are then read with `_shared.yaml` first,
then in the order of the files' names; a row kept in the file of another entity, a `"*"` row kept
outside `_shared.yaml`, and a `decided: waiting:<id>` naming a question the waiting list does not
hold fail the shape.

The gate holds the ledger through the row `structure-coverage`, which `checks.md` describes.

A delivery loop reads the ledger through `structure-facts.mjs` and writes the owner's answer given
at its gate through `structure-record.mjs`, the one way a word said at the gate gets into the
ledger; both are seams, below. Adopt and the guide lay the row `structure-coverage` where the
repository has screens and the ledger was born (with its first entry), and only where the row holds
today: a pair with no row is said, never laid red. Before the first entry nothing is laid, and the
audit counts the tier as not covered.

### intake

Block-style YAML: `version`, then `blocks`, a list: one entry per block the repository took in. A
block has `name` (what it is), `file` (where its code is), `source` (the name an outside library
gives it, or that it was made by hand), `need` (the need it answers, a key in small letters and
dashes) and `approved` (the day it was approved, `YYYY-MM-DD`), and may have `pin` (the version of
the source it came from), `description` (the need in one plain sentence), `record` (the record of
the round that took it in) and `approved_by`. A repository may keep keys of its own on a block or
beside the blocks. A need has one answer, so the gate fails when two blocks name one need.
`approved_by` names the person who answered when the owner was asked; a block the builder took at
the top of the ladder (spec 0027) says `the builder`, and `, declared in chosen:<screen>` when it was
taken for a screen, never a person's name, and `approved` is the day it was taken.

A repository that already spells these keys its own way says so beside the blocks under `keys`,
such as `{ blocks: <its list>, need: <its key>, approved: <its key> }`: every reader then takes the
ledger in the contract's keys, and the gate names a key both ways when it is missing.

Like the screens, the ledger may be kept as a folder, `design/intake`: each block is
`design/intake/<need>.yaml`, and the rest, `keys` included, is in `design/intake/_shared.yaml`. The
name of a block's file is its need, so one need with two answers cannot both be there. A block is
written by one round, once, its approval included, so each file has one writer.
`node tools/design-assembly/screen-fragments.mjs --ledger intake` takes every flag the screens take,
and `checks.md` says what each does.

A block may also say, for the reusable store: `from`, the id of the pinned source it came from,
which a repository with one source may leave out; `taken`, the `sha256` of its file when it was
taken in; `changed`, `{ on, why }`, when the repository changed it on purpose since, and since
spec 0015 maybe `by`, who answered, and `sha256`, the hash of its file as changed, which `change
--widen` writes and the inventory holds the file to; `retired`,
`{ on, by, why }`, when it was retired; and `merged_into`, the need whose block took its place.
Beside the blocks, `before` lists what the repository made before it kept this ledger, each with
`name` and `why` and maybe `file` and `record`; and `values` says how the repository writes a value
of the contract, today one: `{ by-hand: <its word> }` for the source of a block made by hand, which
the contract writes `by-hand`. Every one of these keys may be spelled the repository's way under
`keys`, `why` included. All are optional, so the shape stays 1: an older tool reads them as keys of
the repository's own.

A block taken from an outside source since spec 0015 also says `conform`: the path of its conform
record, `design/conform/<need>.json`, which holds the hash of every file of the item after
patching. Optional like the others: a block written before it still reads, and `intake` asks for
the record only when it writes a new row for an outside item.

A block taken from the family core the repository pinned (spec 0016, slice 1 of item 7.2) is
written as a block of an outside source is, and names the core as where it came from: `from` is
`core`, the id of the declaration; `source` is the block's need in the core, the key the core's
store keeps it by; `pin` is the pin of the core it was taken at, the twelve digits; `taken` is the
`sha256` of its file as taken in; and `conform` is the path of its conform record, which holds the
hash of every file of the block as taken down and after patching, and the hash that names the
block in the copy. `need` is the repository's own need, which may be another key than the core's.
No key is new, so the shape stays 1.

Once the family core retired such a block and a person accepted it (`core --accept <need>`, or
`core --join` pinning again), the block stays where it is, as the repository's own, and its row
gains `own`: `since` (the day it was accepted), `by` and `why` (who retired it in the core, and the
reason the core gives). `from: core` and `pin` stay, and say where it once came from; the block is
then compared with no core. Optional, so the shape stays 1.

Once the repository left its family (`core --leave`), such a block stays where it is, as the
repository's own, and its row is not rewritten: `from: core` and `pin` then say where the block
once came from, and at which pin of the core of the family the repository was of; they name no
core the repository holds, and the block is compared with none. Its conform record stays too, and
still holds its files after patching, so a change made by hand is still seen. The move that leaves
names each such block; the inventory says it is compared with no core.

A block made by hand since slice 5 of that spec also says `searched`, the words `find` was asked
with, and `nearest`, the nearest thing the stores gave for them, nearer store first: a name the
repository's own store, a pinned catalog or the starter kit holds, or `none` when nothing answered.
`intake` writes both. The gate holds them on a row made by hand that a branch writes, against where
it left the main branch, so a row written before reads as before; the same check names a component
file the branch adds with no row and no entry under `before` (`checks.md`, `choose-first`).

A piece of the starter kit the guide's build lays gets its row as the build writes it, as `intake`
writes one for a piece it copies: `source` and `from` are `starter`, `pin` is
`design-assembly <version>`, `taken` is the hash of the file as laid, and `approved` is the day of
the build, with no person named, since the owner's go-ahead to build is the approval and no question
is asked for the piece. The build also writes the row for a piece a build laid before it wrote rows,
while its file is still as laid and the branch adds it; a piece the main branch has stays as it is. It writes none for a piece a row or `before` already names, nor for
a file the repository has edited, which the gate then holds as any file the branch adds.

### sources

One file per pinned source, `design/sources/<id>.json`, so that pinning one source again writes
that file alone; there is no single-file shape. A source has `version`, `id` (small letters and
dashes, the name of its file) and `catalog` (the path, in the repository, of the list of what it
offers), and may have `title`, `order` (a number: sources are looked through the smallest first,
then by id) and `licence` (what taking an item in needs, in a sentence, never a key), and `install`,
how one item is taken in, with `{name}` where its name goes. It names its pin in one of two ways: as
`pin`, or as `pin_file`, the path of a file the repository already keeps it in: the pin itself, or
a catalog that keeps its own pin under `pin`, so a repository that pinned a catalog in that shape
points both `pin_file` and `catalog` at it. A pin holds the
`files` the source was read from, each with `file` and `sha256` and maybe `url` and `bytes`, and
maybe `fetched_at`; or a `version`. `snapshot` names the folder those files are kept in. Since
spec 0015 a source may also declare `folder`, the folder of the repository its items' files are
installed into: once it does, the gate names a file there that the code imports and that no
conform record of an item taken in lists, and the file an older row of the intake ledger names
counts as taken in. Optional, so a source written before it reads as before, and says nothing to
the gate. Since slice 4 of that spec a source may declare `ladder_place`, where it stands on the
ladder `find` and `intake` walk: `before-starter`, read right after the repository's own store and
before the starter kit and the family's store, or `after-family`, after them, where a source that
declares nothing stands; and `plug`, the id of the plug of the capability table it is, when its own
id is not the plug's. Both optional: a source written before reads as before. Keys of the
repository's own are kept.

A catalog lists `items`, or keeps them in `groups`; an item has `name`, and may have `kind`,
`title`, `description`, `group`, `category` and `page`; an item of a group takes the group's
`kind`, `group` and `category`, and its `base` as its page. A catalog holds no code.

No tool of this plugin fetches. Each reader compares the files of the snapshot with the hashes of
the pin: a source whose snapshot differs, whose pin file or catalog cannot be read, or of a newer
shape, is unreadable, says why, and offers nothing. A source pinned by a version has no snapshot to
compare, and says so. Whether a catalog is kept in git is the repository's choice, as with every
derived file.

A source of the kind `core` is the family the repository declared it is of, and the core it pinned
(spec 0016, answer 4): `design/sources/core.json`, id `core`, since a repository is of one family.
It offers no block of a library: its `catalog` names the copy's list of blocks, so a tool older
than the kind reads it as a library that offers nothing. It has `family`, the name the core gives;
`snapshot`, the folder of the repository its copy of the core is kept in, `design/core`, holding the
core's `core.json`, `answers.json` and `blocks/index.json`; `pin.files`, each file of that copy with
its `sha256`, and maybe `pin.taken_on`, the day it was copied; and `joined`, who said the
repository is of the family and when (`by`, `on`). Every reader compares the copy with the hashes
first: a copy that differs, a file missing, a part of a wrong or newer shape, is unreadable, says
why, and the repository inherits nothing; its own answers stand. The gate, where it holds the core's
locked answers, says so in red. `core --leave` removes this file and the copy, the files the pin
lists and the three parts and nothing else of that folder, whether the copy can be read or not; the
check `family-core` and the questions about the core that wait on the owner (`core-<id>-<pin>`) go
with them, and the repository reads as one that declares no family.

Since slice 1 of item 7.2 the copy also holds the files of every block of the core, each where the
core keeps it, `design/core/blocks/<need>/<file>`, byte for byte, and `pin.files` lists each with
its `sha256` beside the three parts: a member takes a block from its own copy, at its pin, on any
machine, with the core folder out of reach, and a file of a block changed in the copy makes the
copy unreadable like any other. The copy is the core's, not the repository's code: nothing of the
repository imports from it, and a formatter or a lint that walks the whole repository must leave
it as it is. A copy pinned before that holds the list of blocks and no file of a block: it still
reads, the block is not offered, with why, and pinning again with `core --join` brings the files.

Since slice 2 of item 7.2 the copy also holds the report of every repository of the family, each
where the core keeps it, `design/core/members/<repository>.json`, byte for byte, and `pin.files`
lists each with its `sha256`: names only, never code. `find` and `intake` read the family's needs
from these, so a repository gives one answer on every machine, with the core folder out of reach;
they know a need another repository answered as of the pin, and pinning again brings the newer
reports. A copy pinned before that holds no report: it still reads, and no need of the family is
said. The repository's own report in the copy is the one written when it pinned.
The pin a member is named by stays the first twelve hexadecimal digits of the hash of
`answers.json`: a block that changes moves the hash that names that block (see `conform`), not the
pin.

The core's folder may move ahead of the pin: its `answers.json` is then not the one copied. Nothing
of the repository follows by itself. A person accepts the change, one answer or all (`core
--accept`), and the copy then holds the core's answer for each one accepted and its earlier one for
each one left, in the core's order; an answer the core no longer holds stays in the copy until its
retiring is accepted. The pin is the hash of that copy, so it moves with every acceptance, and when
nothing is left the copy is the core's `answers.json` byte for byte and the pin is the core's own.
The row then has `accepted`, the last acceptance: `by` and `on` (who accepted, and when), `answers`
(the ids taken), `core` (the first twelve hexadecimal digits of the hash of the core's answers
then) and `left` (the ids that changed and were not taken, empty when the copy is whole);
`pin.taken_on` is that day. A row with no `accepted` reads as before. Accepting writes no value of
the repository: a locked answer it then holds otherwise becomes a question on the waiting list, as
on joining, and a default it holds otherwise stays, its row marked `changed` with the reason. The
copy's list of blocks and the files of its blocks are left as they were copied, each with its
entry of `pin.files`: pinning the core again with `core --join` is what brings the newer blocks.

A source may say its `kind`. One other kind has a meaning here, `font`: a typeface the product uses that
is neither the floor's nor the system's. A source with no `kind`, or with a word of the
repository's own, is a library as above, and is read as before. A font has `version`, `id`,
`kind` and `family` (the name a stylesheet calls it by), and no `catalog`: it offers no block. It
may have `title`, and `variable`, the CSS variable a font loader of the build sets for it, which a
stylesheet then names instead of the family. One thing is required of it:

- its `pin`, held in the row itself, never in a `pin_file`: either `package` and `version`, the
  package the font comes in and the version the repository's lockfile pins it at; or `files`, each
  font file by its path from the repository's root (`file`) with its `sha256`, and maybe the
  `weight` it holds (`400`, or a range as `100 900`) and its `style` (`normal` or `italic`). Where
  a font comes from is what its pin names.

Nobody is asked a licence (spec 0028, mechanism 4). Its `licence` is read, never asked: a command
that writes the row writes the `license` the installed package states in its own `package.json`,
and says where it read it under `licence_from` (`package`, the `version` it was read at, and
`file`). Where the package states none (it is not installed, is installed at another version than
the lockfile pins, declares none or points at a file for it, or declares another than the lockfile
says it states), and for a font kept as files of the repository, the licence is «không nêu», and
`licence_from` says where the command looked: `package` and `version` with `looked`, the file it
read, or `looked` alone, the folders of the files. A licence a person writes in their own words
carries no `licence_from`. A row with no licence at all is held as well: the licence is a record,
not a gate.

A row a command wrote says so under `proposed`: `by`, the command, and `on`, the day; `proposed`
stays as the record of where the row came from. `own: true` says the repository loaded this font
before the row was written: its own font, kept as found.

The gate fails on a font row with no pin; the sentence names the row and what is missing. A
typeface chosen from the ledger is held further: the gate fails when its row is gone or pins what
the repository no longer has (the lockfile pins another version, a file has another hash). The pin of a font nobody chose is
compared by the readers that name it, the handoff book and `status`, not by the gate.

A source of the kind `icon-set` is the icon set the product uses (spec 0017; the ledger stays at
version 1). It has `version`, `id` and `kind`, and no `catalog`: it offers no block, and `find` and
`intake` look for none in it. It may have `title`; `module`, the module the code imports icons
from, which is the package where the set is one; `folder`, the folder of the repository its own
icon files are kept in, where the set is the repository's own files; `sizes`, the sizes in pixels
the product draws icons at, as a list of numbers; and `stroke`, the stroke width of a set drawn in
strokes, a number. A person answers `sizes` and `stroke`; no tool writes them, and none holds them
yet. One thing is required of it, as of a font:

- its `pin`, held in the row itself: either `package` and `version`, the package and the version
  the repository's lockfile pins it at; or `files`, each icon file by its path from the
  repository's root (`file`) with its `sha256`.

Its `licence` is read, never asked, as a font's is (spec 0028): an icon set that is an outside
package is used under the licence that package itself declares. `icon-source` and `adopt` read the
`license` the installed package states in its own `package.json` (`node_modules/<package>/`),
write it into `licence` as declared, and say where it came from under `licence_from`: `package`,
the `version` it was read at, and `file`, the file that declared it. Nothing is fetched. Where the
package states none, and for a set kept as files of the repository, the licence is «không nêu»
and `licence_from` says where the command looked (`looked`), as for a font.

A row of the repository's own icon files may also have `drawn`: the icons drawn because the pinned
set lacked them (spec 0017, criterion 18), each with `file`, a file of the row's pin, `need`, the
icon a screen needed, `why`, why the pinned set did not answer it, and maybe `on`, the day. The gate
fails on a drawn icon its row's pin does not hold, and on drawn icons recorded on a package's row.
`icon-source --draw FILE --need NAME --why TEXT` records one: it refuses when the sources ledger
pins no icon set, when a pinned set has an icon of that name (a package's by the names of its
installed files, a folder's by the names of its files), and when the package of a pinned set is not
installed, so that nothing could be read; it adds the file to the row of the folder that holds it,
keeping every pin of that row, or writes a new row for that folder. The file stays in the folder of
an icon set row, which the check of the icons used does not read.

`proposed` and `own` say what they say of a font: a row `icon-source` or `adopt` wrote has its pin
and the licence its package states, or «không nêu» with where the command looked, and is held as
it is: it waits on no one, and `status` asks no licence (spec 0028); `own: true` says the
repository used the set before the row was written. `icon-source` writes the row from a package the
lockfile pins or from a folder of the repository, each file hashed where it is; it fetches and
installs nothing and never writes over a row, nor writes a second row for a package a row pins.
`adopt` proposes the row of the set the component library's settings name, where the lockfile pins
its package, and writes over nothing. Neither writes a row of the kind, nor lays its check, on a
repository whose own copy of the tool predates the kind (its `sources-ledger.mjs` names no
`ICON_SET_KIND`): that gate would read the row as a library with no catalog. They say to bring the
tool up with `upgrade` first, and what would then be proposed.

Which icon set the product takes is the owner's call: the waiting list asks it with the item
`icon-set:ID`, the id of the row. `icon-source` reads the waiting list before it writes a row: where
the owner kept the item it says who chose the set and on which day; where no question asks it, it
writes one beside the row, through the code `decide --ask` asks with, and tells the builder to stop;
where the owner refused it, or answered in other words, it writes nothing. This holds for the row
`icon-source --draw` writes new for a folder of drawn icons too. The wall `owner-calls` holds a
branch that adds an icon set row, or makes one name another set (another package, or another
folder), until the owner keeps that very item. A row the main branch already has, whichever
version of the plugin wrote it, asks nothing, nor does a change of its version, its licence, its
sizes or the files of its folder. No question of the kind is written, by `icon-source` or by
`decide --ask`, on a repository whose own copy of the tool predates the item (its `waiting.mjs`
names no `iconSetItem`): that gate would read the question as broken.

The gate fails on an icon set row with no pin; on a row whose `licence_from` names another package
than the one its pin names, or neither a package nor a place `looked` in, or another version than
the one its pin names (a licence read at one version is read again once another is pinned: the row
is taken away and written again with `icon-source`, which asks the owner nothing more where the
item was kept, or a person writes the licence and takes `licence_from` out); on a row that says it
`looked` in files and names a licence other than «không nêu»; and on one that says where its
licence came from and has no licence. A font row is held to the same rules of `licence_from`. The gate reads no installed package:
it does not compare the words of the licence with what the package declares.
Once the repository has a row of the kind, the check `icon-set-pin` is laid under the row that holds
the ledgers' shapes (by `icon-source`, `adopt`, `upgrade` or the guide), and the gate fails when an icon set
pins what the repository no longer has: the lockfile pins another version or does not pin the
package, or a file is gone or has another hash. The sentence names the row. A repository with no
row of the kind has no such check and reads as before.

Which checks the rows of the sources ledger call for beside the shapes of the ledgers is said in one
place of the tool, `sourceRowChecks`: `icon-set-pin` once there is an icon set row, `logo-pins` and
`logo-use` once there is a logo row. The guide, which writes the whole of `design/theme.json` on
every run, and `upgrade` ask there and keep no list of their own, so a check a source command laid
is there again after either. The guide says each check it lays under `ledger-shapes` that the tool
data did not hold, and each it takes off. A row whose check the tool data lacks does not turn the
gate red; `status` names the row, under `unheld_sources` in its JSON, with the command that lays
the check.

The icon set row answers the standard question `icons` (components layer): a row of the decision
ledger, `{ id: icons, layer: components, kind: standard, source: design/sources/<id>.json, check:
tool:tools/design-assembly/check.mjs }`, points at it, and the tool data holds it with the check
`icon-set-use`: `{ "kind": "icon-set-use", "source": "design/sources/<id>.json", "sources":
"<the folder of source it reads>", "packages": [<the icon packages it knows>] }`. The check is red
when the row it names is no icon set row, when a file of that folder imports a package of
`packages` (or a module under one) that no icon set row records by its `module` or the package of
its pin, and when a file that draws (`.jsx`, `.tsx`) and is no part of the component library
writes an svg element by hand. A file under the `folder` of an icon set row is the set itself and
is not read. `packages` is copied from the plugin's list of icon packages, `references/icon-packages.json`,
a file a person edits, when the check is laid. `icon-source` lays the row and the check where the
gate is installed and the ledger says nothing of icons yet, and says what the check finds today;
`adopt` lays them only where the check passes now; `upgrade` lays them on a repository with an icon
set row and none. None lays them on a repository whose copy of the tool predates the check (its
`check.mjs` names no `ICON_USE_CHECK`), save `upgrade`, which writes the tool that knows it. The
folder of an icon set is not the folder of an outside source: the check `taken-down` leaves it to
the code. A repository with no icon set row has neither the row nor the check.

A source of the kind `logo` is the mark of the product (spec 0017), from files the repository
already keeps. It offers no block of a library, so it has no `catalog`, and the readers of
libraries leave it out. It has `version`, `id` (`logo` unless a person gives another), `kind` and
`pin`, and may have `title`, the name of the product the mark stands for. Its `pin` holds `files`,
each file of the mark by its path from the repository's root (`file`) with its `sha256`, its `role`
and its `variant`, each one word: the role is what the file is for, `mark` (the symbol alone),
`wordmark` (the name drawn as letters), `lockup-horizontal` or `lockup-vertical` (the two side by
side, or one above the other), `favicon` (the icon a browser shows for the page) or `app-icon` (the
icon of the installed app); the variant is how it is coloured, `color`, `mono` (one colour) or
`inverse` (drawn for a dark ground). A file is named once. The mark of a repository is its asset,
as its code is (the owner, 2026-11-28; spec 0028), whether its files were kept in the repository
or built from a package a plug left (below): the command that writes the row writes the licence of
that rule, one fixed sentence (`REPOSITORY_ASSET_LICENCE` in the tool), and the row says the rule
wrote it under `licence_from`: `{ "rule": "repository-asset" }`. No row waits on a sentence of a
person, and a row with no licence is held too. The gate fails on a row that names the rule and
whose licence is other words than the rule's: a licence a person rewrote carries no
`licence_from`.
`own: true` says the repository kept these files before the row was written; and `made`, `by` and
maybe `on`, may say who made the mark (a person's hand, or a plug) and when, and maybe `candidate`,
which of the candidates a question of the waiting list offered the mark is, as its package says.
The version of the ledger stays 1.

`logo-source` writes the row from files named with their role and variant, hashed where they are;
it draws, fetches and changes no file, and never writes over a row. `adopt` proposes the row from
the icons the pages declare, as the adapter of the build reads them. The gate fails on a logo row
with no pin, a file without its role or variant or named twice, and one with no licence that no
command proposed. Where the repository has a logo row, the check `logo-pins` beside the shapes of
the ledgers fails on a file of its pin changed by one byte, gone, or led out of the repository; the
sentence names the row. Beside it, the check `logo-use` fails on a page icon the build declares, and
on an image the app frame shows, that no logo row pins: the adapter of the build says where page
icons are declared and which files are the frame (the files right under `src/` on one build; the
layout files of the app router and the modules of the repository they import on the other), and an
image is one the frame imports by a path, or names by an address from the root of the site served
from the public folder. `logo-source --into ID` adds files to a row already there, each hashed where
it is, and changes nothing the row pins or says. A new logo row, or a changed file of one, is the
owner's call: the waiting list asks it with the item `logo:ID`, and the wall `owner-calls` holds the
branch until the owner keeps it. What a mark lacks (no one-colour variant, no page icon), and an
icon set with no sizes, `status` and `audit` say without turning the gate red; the handoff book
shows the rows on a page of brand assets. The foundations layer chooses the mark: `text`, the floor's, the product's
name in the heading typeface with no file made, which a blueprint that names no mark reads as; or
`source:<id>`, a logo row, chosen only when it is held and its pin holds. The row the guide writes
for a chosen row, `mark`, is held by the check `logo-row`.

`logo-source --package DIR` writes the row from a package of mark files an outside plug left in the
repository (spec 0017, the plug that builds a mark). The package is a folder of the repository; it
holds the files of the chosen mark and, beside them, `manifest.json`, which is not a ledger but the
input of the command, with a shape of its own (`LOGO_PACKAGE` in the contract's data, version 1,
closed: a key it does not name is refused):

- `version`, a number, and `kind`, `logo-package`;
- `made`: `by`, the plug that made the mark, by its id (one dashed word), and `on`, the day;
- `title`, not required, the name the mark stands for, and `idea`, the sentence of the mark's idea;
- `candidate`, not required, which of the candidates the question of `logo:<id>` offered the
  package holds, by the name the question gives it;
- `palette`, a list of the mark's colours, each with `name` and `value`, written as the plug writes
  them;
- `build`, an object of the root numbers of the construction, as the plug keeps them;
- `files`, at least one, each file of the package by its path from the folder (`file`, never
  leading out of it), with its `sha256`, its `role` and its `variant`, each named once.

The manifest names no person: who chose the mark is the decision sheet's to say. The command
compares every file with the hash the manifest lists and refuses, in one sentence naming the file,
a package with no manifest or one that is not whole, a file the manifest names and the package
lacks, a file whose hash differs, and a file of the package the manifest does not name; nothing is
written then. It draws, rebuilds and fetches nothing, and never calls the plug. The row pins each
file by its path from the repository's root, says `made` as the manifest says it, and `proposed` as
for any row a command wrote, with the manifest's `candidate` under `made`, and carries the licence
of the rule for a mark built in the repository with `licence_from`, so it is held as written and
`status` asks no licence of it; the command says who
chose the mark, by name and day, from the owner's answer on the waiting list that keeps
`logo:<id>` or names one of the candidates its question offers, and names the owner's call as the
next step where there is none. A package of a candidate the question did not offer, of another
candidate than the one the owner chose, or that names no candidate when the owner chose another
than the first, is refused in one sentence, and nothing is written.

A question about `logo:<id>` may offer candidates (`decide --ask --candidate NAME`, once per mark,
the recommended one first). Keeping the question chooses the first; the owner's answer that names
another chooses that one. Both are the owner's choice: the wall `owner-calls` opens for either when
the branch's logo row is that candidate's (`made.candidate`), or names no candidate and the first
was kept; it stays red for a refusal, for words that name no candidate the question offered, and
for a row of another candidate, saying which. The gate, `status` and the decision sheet say which
candidate was chosen, by whom and on which day. No other question reads its answer this way.

A source of the kind `variables` is an export of the variables of a design tool that was brought in
(spec 0018), kept in the repository as the bridge in reads one: the JSON of variables by collection,
never the design file it was read from. It offers no block of a library, so it has no `catalog`, and
the readers of libraries leave it out. It has `version`, `id` (`variables`, after the plug's id when
it came through a plug, unless a person gives another), `kind` and `pin`, and may have `title` and
`plug`, the id of the plug the export came through. Its `pin` holds `fetched_at`, the day the export
was taken, written `YYYY-MM-DD`, and `files`, each file by its path from the repository's root
(`file`) with its `sha256`, and maybe its size in `bytes`. It waits on no licence: the row says
which file was brought in and when, not a right to use it. The version of the ledger stays 1.

`variables-source` writes the row from a file already in the repository, in a folder other than
`design/sources/`, hashed where it is; it copies, fetches and changes no file, refuses a file that
is not an export of variables, and never writes over a row. `variables-source --check` compares
every row of the kind with the repository and ends with 1 on a file changed by one byte, gone, or
led out of the repository; the sentence names the row and the file. `variables-source --again`
pins the file of a row as it is now, with the day, and keeps every other word of the row. The gate
holds the shape of the row: it fails on one with no pin, and on a pin that names a file by a path
that is not from the repository's root, a file in `design/sources/` itself, or a file twice. It
does not compare the file with its pin.

### conform

One file per need, `design/conform/<need>.json`, for an item of an outside source that was taken
down for that need and conformed before it is taken in (spec 0015). It has `version`, `need` (the
name of its file), `source` (the id of the pinned source) and `item` (the item's name in the
source's catalog); since the conform command, `pin_sha256`, not required, the hash of the source's
pin as the item was last taken down; and four lists, each required and each allowed to be empty but the first two:
`taken`, every file the item brought, each with `file` and its `sha256` as taken down; `conformed`,
the same files with their `sha256` after patching; `patches`, each change made to the item's code,
with `file` and `reason`, and since the conform command `diff`, the unified diff from the file before
the change to the file after it, applied in order from the file as taken down; and `exemptions`, each
rule the item is let off, with `rule`, `file` and `reason`. An exemption whose `rule` is one of
`formatter-ignore`, `lint-config` or `typecheck-exclude` lets the item's whole folder off, and its
`file` is the configuration file that does it, not a file of the item. A record written by hand
before the conform command, its patches with no `diff`, still reads: the command says each such patch
cannot be applied again until it is recorded with `--patch`. With `--taken-down`, a file that is
neither as taken down nor after patching is taken for a newer item only when the source's pin is no
longer the one `pin_sha256` holds; otherwise it is a hand edit, and the command refuses it, naming
the file. Run under a pin `pin_sha256` does not hold, it records the pin even when nothing is newer,
and the plain check says when the record's pin is behind the source's. The gate fails when a part is missing, when `taken` names no file, when `conformed` does
not hold exactly the files of `taken`, when a patch or an exemption is about a file that is not the
item's, and when the file is not named after its need. A repository may keep keys of its own.

A block of the family core the repository pinned has the same record (spec 0016, answer 7: one
way in for everything that is not the repository's). Its `source` is `core`; its `item` is the
block's need in the core; and its `pin_sha256` is the hash that names the block in the repository's
copy of the core: the `sha256` of the block's files, each with its hash, in the order of their
names. That hash moves when a file of the block changes, comes or goes, and with nothing else, so
an answer of the core that changes, another block, or a member that joins leave the record as it
is. `core --take` starts the record as it copies the files out of the copy, with `taken` and
`conformed` alike and no patch; the inventory reports the block as `outdated` when the hash in the
record is not the one of the copy now, and `core --take` then writes the files that changed, for
`conform --taken-down` to apply the patches on.

A record whose need no row of the intake ledger answers is an item **taken down and not taken in**:
the gate fails when a file of the repository's code imports one of its files, naming the item, its
source and its need. So does a file in the `folder` a source declares that the code imports and no
record of an item taken in lists, an item installed with no record at all among them: the gate
names the file and the source. Code inside a declared folder may import its neighbours freely. `intake` writes the row only when the record is whole, its files on disk are
the files it holds after patching, and every rule turned off in them (a lint comment that turns a
rule off, `@ts-nocheck`, `@ts-ignore`, `@ts-expect-error`) or for their folder (named in the
formatter's ignore list, the lint configuration or the type check's) has its exemption; the row
then says `conform`. The conform command writes the record, and its skill says how.

A configuration file names a folder when it names that folder itself, written whole: maybe from the
root (`/` or `./` before it), maybe with a glob after it (`<folder>/`, `<folder>/**`). A folder
inside it that the file names (`<folder>/ui/**`), a folder whose name starts with its name, and the
folder of that name under another one are other folders. So the base library's folder, set apart
by the repository, does not set the folder beside it apart, where the repository keeps its own
components and where a block of the family core lands. The reading is of the text, as before: a
glob that covers a folder without naming it is not seen.

### screen-kinds

One page per kind of screen, with the front matter the acceptance kit defines. Eight keys are
required: `nhom`, `doi_tuong`, `khuon` (with `ten`), `nhan_dien`, `mau_dang_chay`, `khe_bat_buoc`,
`cam_ngoai_khuon` and `ngoai_le`. These are read when present: `don_vi` (`man` or `phan-tu`),
`cam_ho`, `thay_cho`, `khe_tuy_chon`, `luat`, `nhan_viec`, `lop_trinh_bay` and
`thanh_phan_tang_ngan`. No other key. The keys are in the kit's own language: they are its format,
which this plugin reads and does not rename.

The template's machine-read part is the plugin's own, kept inside `khuon`, whose other keys the kit
does not read, and both are optional: `modes`, a list of `read`, `edit` and `draft`, the modes the
template opens in; and `slots`, a list of its named slots, each with `name`, `place` (where in the
template it sits, in the page's own words) and `files` (a glob or a list of globs of the files that
fill it). A page without them is read as before; `page-layouts` reads them where they are, as
`checks.md` says.

What the template decides of its own props (spec 0038, slice 2) is another optional key of that
part: `props`, a map with two lists, each optional. `content` names the props each screen fills,
which may differ. `same` names the props the template decides, which every place that draws it passes
alike, or none does: each entry is a name, or a map with `name` and, where they apply, `value` (the
one word `own`: every place passes the prop, each with a value of its own) and `except` (the places
let off this prop, each `{ file, why }`, both required). One page speaks for a template: two pages
that declare `props` for one template are red. The check `template-use` holds it, `checks.md` says
how; a page without the key is read as before. What a branch lets go of such a page is the owner's
word: a question of the waiting list under the item `kind:<page>/<file>` (a file of `ngoai_le`, on a page that has the key),
`kind:<page>/<file>#<part or prop>` (one part of it, or one entry of `except`), `kind:<page>#<prop>`
(a prop of `same` let go, or a new one under `content` that one place alone passes) or
`kind:<page>` (all the page says of its template), which the wall `owner-calls` waits for.
`decide --ask`, on a repository whose own copy of the tool predates the item, writes nothing and
names `upgrade` first.

The template's source (spec 0026) is a further key of that part: `source`, a map with `kind`, one
of `named` (the source the owner named), `running` (the repository's running code), `registry` (a
registry the repository declares and the owner did not name) and `plugin` (the plugin's owned
template, the fallback), in the order the foundation walks them, the first present winning; and
`need` (the need of the intake ledger it answers), `block`, `registry`, `file` and `pin`, each where
it applies. `don_vi: phan-tu` marks the page of a part every screen draws, the frame and the record
sheet, whose `mau_dang_chay` names the file that draws it rather than a screen. Once one page names
a source, the foundation is laid: from then on `page-layouts` fails where a page names none, unless
the tool data lists it under `foundation.running` as a page the repository had before and keeps
byte for byte, and where a page names a block that has no row in the intake ledger. A page from
before the foundation is read as it was.

### The foundation

`adopt` lays the foundation before the first screen (spec 0026): the frame, a page for the frame
and for each template the screens use (at least the list and the record sheet), and a row of the
intake ledger for each need of theirs, asking nobody. Each need takes the first source present: the
registry the owner named with `adopt --named`, one the library's settings declare, kept as
`foundation.named` in `design/theme.json` (its block in the intake ledger, else its nearest block
installed); the repository's own frame and the pages it already has; a registry the library's
settings declare, the same way, the machine picking the nearest installed block of its pinned
catalog and declaring it; and last, with `--starter` only, the plugin's owned templates, each
fallback said in the run and declared on its page. A page of the repository's own answers its need
whatever its name (`record-sheet` or `ngan-ban-ghi` for the record sheet, `app-frame` for the
frame) and is kept byte for byte. A running source, the repository's own frame or a page it already
has, gets a row under `before` in the intake ledger: the component's name, its file (the component's,
not the page's), the need and why; none where the ledger answers the need already. A page whose source is `named` names the registry
`foundation.named` keeps. At the root of a workspace of packages, adopting writes the one `design/`
folder there and `design/theme.json` names the members (answer 1a): `workspace`, with `library`,
the package that keeps the component library, and `apps`, those that keep screens; the component
ledger covers every member, and the plugin's tests and modules go to the first application.

## From birth

A ledger marked **yes** is there from the day a repository is born: once the floor is laid,
`adopt --starter` lays it without asking anyone (the decisions, tokens and components as adopting
always writes them, the pages of the templates as the foundation writes them, the others in the
form the guide starts from), and `status`
names each one that is missing on the line of the rhythm "the repository is born". A ledger marked
**first entry** comes with its first entry, which only a person or a later round brings: the
person's first answer, a block taken in, a data model's columns, a part, a source, an item taken
down. Its absence is not a gap. The mark is `born` in the contract, `with-the-floor` or
`with-its-first-entry`, and is read at the contract's own paths.

## Not a ledger: the core of a family

The repositories of one family of products may share a core (spec 0016): the answers the family
shares, and the blocks that graduated to it. The core is not a ledger of a repository and the gate
of a repository does not read it: it is a folder of its own on the user's machine, outside every
repository of the family, which may become a git repository of its own or not. Its shape is stated
in `contract.mjs` as `CORE`, beside the ledgers, and is shape 2. Every part is a JSON file that
carries `version`; a tool that finds a part of a newer shape writes nothing and says to update the
plugin, as for a ledger. Shape 2 adds one thing to shape 1, the `history` of an answer; a part of
shape 1 is read as it is, and a tool that changes a part writes that part at shape 2 and leaves the
others as they are. The family's name, its answers and its blocks are the user's data, kept in
the folder; the plugin names none of them. `core --check` says what is wrong with a core folder,
each problem naming the file and the place.

| Part          | File                        | Holds                                                                      |
| ------------- | --------------------------- | -------------------------------------------------------------------------- |
| `declaration` | `core.json`                 | The family's name, where the answers came from, the members, the owner     |
| `answers`     | `answers.json`              | The answers the family shares, each locked or a default, and what holds it |
| `blocks`      | `blocks/index.json`         | The blocks that graduated to the family, with their files and users        |
| `members`     | `members/<repository>.json` | What each member repository has solved, by need, and what it uses          |
| `retired`     | `retired.json`              | The answers and blocks the core retired, whole, with who, when and why     |
| `proposals`   | `proposals/<id>.json`       | What members proposed to the family's owner, and what the owner answered   |

`declaration`: `version`; `family`, the name the person gave, never blank; `first`, the repository
the answers were first read from, with `repository` (its name), `read_on` (the day) and `commit`
(where it stood, or null outside git); `members`, the repositories that declared they are of the
family, each with `repository`, `joined` (a day) and maybe `pin`, empty until a repository declares
so, the first one included; `owner`, the person who answered the lock-or-default sheet, with
`by` and `on`: the family's owner; and maybe `publish`, the leave to publish the core to a private
repository (spec 0016, answer 9), absent until a person gives it: `to`, the one place it is given
for, kept as host and path with no scheme, no user and no secret; `allowed` (`by`, `on`), who gave
it and when; and `taken_back` (`by`, `on`) once it was taken back. The leave is for the family and
for that place: another place is asked anew, and a leave taken back sends nothing until a new one
is given. No command sends anything: the leave is what the session reads before it creates the
repository and pushes, each time after the person's yes. A member's `pin` is the first twelve hexadecimal digits of the
hash of `answers.json` as the member copied it: a member joining changes `core.json` and not the
pin. The command that joins writes the member into the core folder only where the folder can be
written, and says first what it writes there. The command that leaves takes the repository's line out of `members`
the same way: only where the core folder can be reached and holds its shape, saying first the line
it takes out; where it cannot, the repository leaves all the same, the line stays, and the command
says what is left to do there.

`answers`: `version` and `answers`, one entry per question, no question twice. An answer has `id`
(the id of its row in the decision ledger), `question`, `kind` (`value`, a value a member
compares, or `rule`, whose words are what its row says and which its check holds), `value` (for a
value, as the repository settled it: the blueprint's choice, the colour of the token file, the
widths; never the words of a row; for a rule, the words of its row), `hold`
(`locked` or `default`), `check` (the check of its row, which holds it, or null when none does: an
answer no check holds is never counted as held), `why`, `by` and `on` (who made it locked or a
default on the sheet, and when; nothing is locked without that answer), and `origin`: the
`repository` and `ledger` it was read from, and `by` and `on` where that ledger names who settled
it, null where it does not, and `given` (`by` and `on`) when the ledgers did not hold the value and
the person gave it on the sheet.

An answer may carry `history` (shape 2): each change the family's owner made to it after it came
into the core, oldest first, with `was` and `became` (each its `value` and its `hold`), `by`, `on`
and `why`, the reason, never blank. A change changes something: its `was` and `became` differ. Each
`was` is what the change before it `became`, and the last `became` is the answer's `value` and `hold`
now. A rule is never given another value, only another hold. The days go forward from the answer's
`on`. `by`, `on` and `why` of the answer itself say how it came into the core and are never
rewritten; an answer added after the core was built came in from a repository where a person
settled it, read as the first repository is read, and its `why` gives the owner's reason. A history
in a part that says shape 1 is a wrong shape. `core --check` holds each of these and names the
place: the file, the answer and the change.

`blocks`: `version` and `blocks`, one per need, no need twice. A block has `need`, `name`, `files`
(each with `file` and `sha256`, kept under `blocks/<need>/`), `adapters` (the kinds of adapter it
needs, as the starter kit names them: a repository that lacks one is not offered the block),
`used_by` (the repositories that use it), `promoted` (`by` and `on`) and `second_use`, false until a
second repository has used it; and maybe `description`, what it is for in a sentence. The list is
empty when a core is built.

Since slice 3 of item 7.2, `core --promote` fills it on the family's owner's word (spec 0016,
answer 13), with no second use: a block of a repository of the family, one with a row in its intake
ledger, is copied in, its files under `blocks/<need>/` byte for byte with the hash of each; `name`
and `description` are its row's; `adapters` are the kinds the person names, each one the repository
has, or else those of `components` and `source` the repository has; `used_by` is that repository;
`promoted` has `by`, `on` and `why`, the reason; and `second_use` is false, which the command says as
"no second use yet". A block that came from an outside source also has `licence`: `source` (the id
of the source) and `words` (its licence line, as its row states it, or «không nêu» where it states
none). Nobody is asked whether the line allows passing the code on (spec 0028, answer 3a). A
block whose files were replaced, by the promotion's `--replace` or by a member's proposal granted,
has `history`: each replacing, oldest first, with `was` and `became` (each its `files`, with their
hashes), `by`, `on` and `why`; each `was` is what the one before it `became`, the last `became` is
the block's `files` now, and the days go forward from `promoted.on`. A replacing keeps the names and
hashes of the files it replaced, not their bytes: a file the block no longer has leaves its folder.
`used_by` then gains the repository the files came from, and `second_use` is true once it names two.

For a store that is not empty, `core --check` also holds the files, and names each by the list, the
block and the file: a block names at least one file; a `file` is a path inside the folder of its
need, never one that leads out of it (`..`, a path from the root), no part of its name starts with
a dot, and it is named once; each file is
there, at `blocks/<need>/<file>`; it is text, UTF-8, since a block is code a member copies as it
is; and its bytes have the `sha256` listed. Each word of `adapters` is a kind of adapter this plugin
knows (`build`, `browser`, `values`, `components`, `source`, `lint`, `routes`): another word would
make every member read the block as needing what it can never have. A core whose store fails any of
these is not joined: `core --join` refuses it and writes nothing. The kinds are held where a core is
checked and joined, not in the shape a member's gate reads its copy by, so a tool copied in before
a kind existed still reads a copy that names it.

`members`: one file per member repository, named after it, with `version`, `repository` and `needs`,
each with `need`, `name` and `description` and nothing else: never code, never the text of a file.
The folder may be missing until a member reports.

Since slice 2 of item 7.2 a report is written by `core --report`, by `core --join` (joining and
pinning again) and by no other command; `core --leave` deletes it with the member's line. It is
read from the repository's intake ledger and from nothing else, so the same ledger gives the same
file: it carries no day and no person. An intake ledger that is not there, or cannot be read, tells
nothing and corrects nothing: a report the core holds is left as it is, and the move says what
could not be read. `needs` has one entry for each block the repository answered
itself, made by hand or taken from an outside source: the row's `need`, its `name` and its
`description`, never a path, a hash, a source's name, a value or code. Left out, each said with
why: a row with no `description`, a row retired or merged, a piece of the starter kit (every
repository has it from the plugin), a need that is no key, and a block the core retired that the
repository keeps as its own. A report may also have `uses`: the needs of the core whose block the
repository took in (`from: core` on its row), each a key and nothing else, since the block is the
core's and no need the repository answered. A need is told once, a use is told once, and a use
names a need the store offers or retired. The first repository of a family, which joins only when
its owner says so (spec 0016, answer 11), reports without joining: `core --report --core DIR`
writes its report and nothing in the repository. The move prints the file whole before it writes
it, writes only in the core folder, and writes nothing when the folder cannot be reached.

`used_by` and `second_use` of a block follow the reports: the move that writes a report writes
first, in `blocks/index.json`, the name of the repository into `used_by` of each block its `uses`
names, and `second_use` becomes true once `used_by` names two. It is the member's own word about
its own use, as its line under `members` in `core.json` is; no file of a block changes, and a block
still reaches the store only by the family's owner's word. A name is never taken out of `used_by`,
and `second_use` never goes back to false: a repository that left once used the block. An entry
that lost a name is written again at that repository's next report or pin.

`retired`: `retired.json`, missing until the core retires something (criterion 24), with `version`,
`answers` and `blocks`. `core --retire` takes an answer out of `answers.json`, or a block out of
`blocks/index.json`, and keeps it here whole, as it was, its `history` included, with `retired`:
`by`, `on` and `why`, never blank. Nothing is deleted from the record: the files of a retired block
stay where they were, under `blocks/<need>/`, and `core --check` holds them to their hashes as it
holds those of the store. A need the store offers whose retired block keeps its files in the same
folder is wrong: a retired need is not promoted again. An answer retired may come back with
`core --change --from`, and its retiring stays here. A member reads the answer or the block as
retired because the core no longer holds it, as before, and reads here who retired it, when and why.

`proposals`: one file per proposal of a member to the family's owner (criterion 23),
`proposals/<id>.json`, missing until a member proposes. A proposal has `version`, `id` (its kind,
its subject and a number, as `answer-source-color-1`: the name of its file), `kind` (`answer`,
`block` or, since slice 2 of item 7.2, `graduation`), `subject` (the answer's id, or the block's need in the core), `repository` (the member
proposing), `pin` (the pin it held), and `by`, `on` and `why`. For an answer it has `answer`: `value`,
the value the member holds, and `was`, the core's `value` and `hold` when it was made. For a block it
has `block`: `name`, `files` (the files as the member has them, each with `file` and `sha256`, kept
under `proposals/<id>/` and held to their hashes) and `was`, the hash that named the core's block
when it was made. Once the family's owner answered, `decided`: `outcome` (`granted` or `refused`),
`by`, `on` and `why`. A granted answer is carried out by `core --change`, its history saying who
granted it and why; a granted block by the promotion's replace, its history saying the same. A
refused proposal keeps the refusal and the reason, and the member is told at its next look. One
proposal of a member about one thing waits at a time.

Since slice 2 of item 7.2 a proposal may be of the kind `graduation` (criterion 13, answer 6): a
member asks the family's owner to promote a block a repository of the family already has, for a
need the family's store does not hold. Its `subject` is the need, and it has `graduation`:
`candidates`, one for each repository that told the core it answered that need, each with
`repository`, `need`, `name` and `description` as that repository's report says, and nothing else:
it carries no value, no file and no code. Where two repositories answered the need in two ways it
lists both, for the owner to choose one. One graduation about a need waits at a time, whichever
member asked. `decided` of one granted also has `chose`, the repository whose block the owner
chose. Granting promotes nothing by itself: the block is promoted with `core --promote`, in the
repository that has it, by the owner's name and the reason `granted <id> of <repository>: <why>`;
the grant prints that call, each word a person gave in single quotes so a shell runs none of it, and
runs it only when the owner names that repository's folder in the
same call (`--from DIR`). A block the owner refused is not proposed again for that need, and a need
the core retired is not proposed.

Only answers a person settled go into a core: a row the guide proposed or read off the repository
and nobody confirmed (its note says a person has not confirmed it), a blueprint answer the guide
proposed, a question about the row that waits or was refused on the decision sheet, are left out
and the command says why. A row with no such mark is the repository's own decision, as the gate
takes it, and its origin names no one when the ledger does not. A behaviour rule the standard
decisions do not know is the repository's own, maybe a rule of one kind of screen: it is listed and
proposed in neither set. The core lies outside every git work tree but its own: a folder inside a
repository is refused, and the root of a repository made for the core is taken. Its files keep
names, never an e-mail address. `core --change` changes one answer of a core in its folder, its
value, its hold, or an answer added, and writes nothing into a member repository. A member learns
of it where it can look at the core's folder: `status`, `inventory` and `core --moved` name each
answer that changed, with what it was in the copy, what it is in the core, and who changed it,
when and why as its `history` says; each answer added; and each the core no longer holds. A core
that cannot be looked at is said, never an error, and the member goes on with its copy.

## Not a ledger: the machine's list of cores

Each core this machine built or pinned, with the folder it lives in, and each repository whose
person said it is of no family listed there, by its main folder (spec 0016, criterion 17). It is one
file on the machine, outside every repository: the file `DESIGN_ASSEMBLY_CORES` names, else
`$XDG_CONFIG_HOME/design-assembly/cores.json`, else `~/.config/design-assembly/cores.json`. No
command sends it anywhere, and none writes over a list it cannot read. With a core in it that can be
read, `new` and `adopt` ask a repository that declares no family one question, whether it is of that
family; a list missing or that cannot be read asks nothing and says no error. A member finds its
core's folder through the list, by the family's name, and where the list holds more than one core
of that name, by the one whose members name the repository. The list may also hold `pushed`, each
push of a core the session made and recorded: `path` (the core's folder), `to` (the place), `on`,
`by` and `state` (a short hash of the folder's files as pushed), the last push to each place; it is
kept here and not in the core's folder, so that recording a push changes nothing of what was
pushed.

## Not a ledger: the line at the start of a session

The plugin's hooks are declared in `hooks/hooks.json`: one at the start of a session, and two
before a tool runs, the brief read first and the guard of the setup (below). The hook at the start
of a session (spec 0016, answer 12) runs `scripts/session-line.mjs`, which prints at most one line, and only when something
about the family's core waits in the repository the session opened: the core moved ahead of the
pin, a question about the core waits on the owner, or a locked answer is held otherwise with no
exception. In every other case it prints nothing: a repository of no family, a folder that is no
repository, a copy or a list that cannot be read. It reads the declaration first and nothing more
where there is none; it writes no file, calls no model, no network and no git, and ends well
whatever goes wrong, so it never stops a session from opening.

A repository that left its family is recorded among those that said no, by its main folder, with
the day and `how: "left"`: it is not asked at once whether it is of a family, and joins one again
with `core --join`. The core it left stays on the list. A list that cannot be read is left as it
is, and the repository leaves all the same.

## Not a ledger: the setup's commit

The setup has a fixed result (spec 0030): what it writes is a function of its inputs, and its one
commit says which. `init` prints them under `inputs:`, twelve lines of `key: value` in this order:
`plugin`, `base` (the commit it started from), `route`, `person` (whether someone is there),
`skills`, `servers`, `design-file` (with its hash), `registry` (the registries and the names of the
variables that keep their keys, never a key), `check`, `default-branch`, `on` (the day) and
`answers` (the owner's answers on the sheet); an input not used says `none`. Five flags give what the
repository cannot say: `--registry NAME=URL` and `--registry-key NAME=VARIABLE` (the registry
written into `components.json` by the command, the key as `Bearer ${VARIABLE}`; an address with a
name and password or a query string is refused, since it may carry a key), `--check "<command>"`
where the repository declares no check (each part between `&&` runs on its own from the root, so a
part that changes the folder, `cd`, is refused), `--default-branch NAME` where the remote does not
say, and `--abandon`. `--finish` and `--abandon` run on the root the setup runs on: from a folder
inside it they are refused, and the refusal names `--target <root>`. On a repository whose copy of the tool is older, `init` runs `upgrade`
first, then the setup.

**The setup runs the repository's code.** Besides the read-only probes the plug files list, `init`
runs the command printed under `check`, and nothing else: once before it writes anything (BASE),
and again in `--finish` before it commits. At BASE the setup stops only where every part of the
check is red, or a part cannot run at all (a package or a command missing); a part red at BASE
while others are green is named (`red at base`) and does not stop it, nor does a part red then
green on the same tree (`flaky`). In `--finish` a part green at BASE and red now, run twice, stops
the commit. A file the check itself writes, at BASE or in any run of `--finish`, is left out of the
commit (`written by the check, left out`), and a later `--finish` leaves it out too. It still
installs nothing, signs in nowhere and pushes nothing.

The commit `init --finish` makes has this shape: the first line `chore: set up the design system
with design-assembly <version>`, a blank line, `inputs:` and the lines of the inputs, then
`checked: <parts>` where a check ran, then three trailers: `Design-Assembly-Inputs: <hash>` (16 hex of the inputs),
`Design-Assembly-Start: <branch | detached at <sha>>` and `Design-Assembly-Tree: <tree>`, the tree
the commit carries. No line is longer than 100 characters, as common commit linters take a body: a
longer input goes on in lines indented by four spaces under it (the hash is of the lines unbroken).
The repository's hooks run on the commit, none skipped. A hook that refuses it leaves nothing
committed, HEAD where the setup started (the setup's branch, made for the commit, is taken away
again) and the setup open. A hook that changes a file of the setup as the commit is made would
leave a commit whose tree is not its trailer's: the commit is taken back, the files stay staged as
the hook left them, the setup stays open, and `--finish` run again commits once the hook leaves
the files as they are (a formatter settles them the first time). Only the commit this run made is
taken back, and only while HEAD is it; and `--finish` on a stale journal (HEAD moved since the setup
opened) refuses before it commits, so no commit of the person's leaves the branch. `init --abandon` puts back every file of a setup still open as it was at BASE
and takes away what the setup added; once the commit is made, it leaves the setup's branch for the
one it started from, or makes a commit that undoes it, which carries `Design-Assembly-Abandoned:
<the setup's commit>`.

`status` reads the mark: a line `setup:` says `kept` (the tree of the setup's commit is the one
the trailer names), `changed after the setup` with the files, or `abandoned`, and a journal of a
setup still open or stale says so; `--json` has the same under `setup`, with `state`, `commit`,
`files` and `journal`. While the setup is open, the guard of the setup (`scripts/setup-guard.mjs`,
declared in `hooks/hooks.json` before a tool runs) stops an edit of a file of the repository, a
commit, reset, rebase or new branch made by hand and a write into `design/` by a redirection, each
with the command of the plugin that does it and the way out, `init --abandon --target <root>`;
once HEAD is the setup's commit it stops an amend or a reset that moves it (one that names another
commit and no path), and lets `git reset`, `git reset --hard` and a reset of paths go on.

## Not a ledger: the waiting list

The questions that wait on the owner are not a ledger of the contract: they are not design
decisions, the audit does not count them, and their shape is stated in `waiting.mjs`, not in
`contract.mjs`. They are kept as one file per question, `design/waiting/<id>.json`, or in the older
shared file `design/waiting-list.json`; never both. The gate reads them for two rows of the
decisions ledger, `decision-sheet` and `owner-calls`, and `checks.md` says how.

Since plugin 0.138.0 (spec 0033, M11) the wall `owner-calls` also takes a changed root colour line
with no question where the line is the primary the repository's copy of the tool solves from the
owner's answer on the row `source-color` of the decisions ledger, through the channel of answers,
every other input of the solving being the owner's answer on the branch or as the main branch has
it; `checks.md` says which inputs. Anything else asks, as before.

The waiting list may also hold the list of what a builder chose alone for one screen: one file of
kind `chosen`, `design/waiting/chosen-<screen>-<n>.json`, under the item `chosen:<screen>`. It is
not a question, and a waiting list written before this kind reads as it did. The setup keeps its
own list beside it, of the same kind (spec 0028, choice 4a): `design/waiting/chosen-setup-<n>.json`,
under the item `chosen:setup`, one line for each thing the setup chose alone because it is easy to
change again (what the repository declares, the plugs, the product type, the conformance level, a
part of the seven that fell back). Each line has `kind` (`setup`), `what` was chosen, `where`
(`decision:<row id>` for a row of the decisions ledger, `part:<P#>` for a part of the seven),
`basis`, what it rests on, and `change`, the command that changes it; a line is declared once. A
row of the ledger a line declares passes the wall `owner-calls` as declared, and a part a line
declares reads «declared in chosen:setup», not «not declared». The setup asks the owner nothing of these. A question waits on
the owner only when what it asks is hard to undo, by the closed list `waiting.mjs` states, or when
two decided sources conflict.

The waiting list may also hold a proposal to change a rule (spec 0029): one file of kind
`proposal`, `design/waiting/propose-<rule>-<n>.json`, which `decide --propose` writes once the screen
is built by the rule as it stands. It is no question: it stops nothing and the sheet does not count
it. It has `rule` (`decision:<id>`, `structure:<entity>/<task>` or `choice:<key>`), `as_decided`
(the rule as decided, word for word), `serves` and `serves_by` (`ledger`, `plugin` or `machine`: who
says what the rule serves), `to`, `why`, `screen`, `scope` (the screens the rule reaches),
`shots` (two files side by side) or `no_trial` (why there are none), and `proposed_on`. Once the
owner answers it on the sheet it has `answer` (`taken` or `refused`), `by`, `on`, `said` where the
owner gave words, and `row`, the row of the decisions ledger the answer wrote. One proposal of a rule
waits at a time; a change refused is not proposed again. A list of what was chosen alone whose
verdict's row replaces a row an earlier verdict wrote has `repeats`, the id of that row: a complaint
repeated.

Since plugin 0.142.0 (spec 0036) a question may show the owner what it asks about, beside its words.
The keys are optional, and a question without them reads as before. `pictures` has `sources` (the
pictures of the references it rests on, under `design/references/<kind>/`), `keep` (the pictures of
the repository's screen as it stands), `change` (the pictures of the change drawn on that screen)
and `recommends` (`keep` or `change`). A question has `change` or `no_trial`, why there is no
change to see; one of the two. `trial` has `path`, a page of the repository to click, and `file`,
its file. The pictures of the screen wait in the folder git shares between worktrees,
`<git-common-dir>/design-assembly/shots/<question id>/`, as the pictures of a verdict do (spec
0034). When the owner answers, `decide` copies the group the answer took into
`design/shots/<question id>/`, lets the folder go, and deletes the trial page where the answer kept
the screen as it stands and no other question still uses the page.

The list also keeps the owner's verdict on its screen, once the decision sheet records it (spec
0024, answer 7a): `verdict` is `taken` or `not-taken`, with `by` and `on`, and `said`, the owner's
words, which a screen not taken always has. Each choice then carries its own `verdict`: `agreed`
where the screen was taken, `changed` where the machine's reading of the words touches it, and
`no-verdict` elsewhere. Since spec 0034 the reading may also name the choices the words praise
(`kept`): on a screen not taken they are `agreed` (answer 2a). On a screen taken with words and a
reading, the choices it touches are `changed` and the list keeps the words (answer 3a); such a list
may carry `repeats`. The rule of these marks is `judged-list.mjs` of the tool. A choice of a kind
whose last five verdicts all agreed with it (a verdict counts once for a kind, however many of its
choices the list holds) is written with `quiet: true` and is not shown on the sheet; it takes no
verdict when the screen is taken. A list with no verdict reads as before.

Since spec 0034 the owner's verdict can carry pictures of the screen (answer 1a). While the screen
is built they are kept in the folder git shares between every worktree of the copy,
`<git-common-dir>/design-assembly/shots/<list id>/`, which git never tracks: nothing of it reaches
the repository's tree. When the owner gives the verdict, the pictures of a list judged are copied
into `design/shots/<list id>/`, which is committed, only where a row from a verdict uses them; the
shared folder of every list judged is then emptied, and the pictures in `design/shots/` of a list
no row uses any more leave the tree (git's history keeps them). Each of the two folders holds
`taken.json`: the commit the pictures were drawn at, a mark of the list they were kept for, and
the hash of the bytes of the screen's file and of each file the list's choices name in `where`, of
those files the repository holds. Two worktrees may give two lists the same id; pictures whose mark
is another list's are not written over when pictures are kept, and are neither copied nor emptied
at a verdict: the row of the list that finds them goes in words.

A question may name a hold, under the item `hold:<key>:<value>`: a value the repository keeps
against outside sources, by a key the bridge in compares (`source-color`, `dark-source-color`,
`type-scale`, `type-ratio`, `corner-radius`, `text-font`, `heading-font`) and the value as its
question says it. `bring-in` writes it on each of its questions; once the owner kept any question
that names it, `bring-in` asks about that key and value no more, and says the difference is kept by
that answer. It is not one of the owner's calls of the wall.

Since item 11.8 of spec 0015 a question may carry `exemptions`, a list of what an item of an outside
source is let off, each with `rule`, `file` and `reason`, under the item `exemptions:<need>`.
`intake` asks it before it writes the row of the item, and writes the row only once the owner kept
that very list: a list changed since the answer is asked again. The decision sheet lays it out by
rule and reason, with the files beneath each.

A rule a row of the decision ledger holds (its check `eslint:<rule>`, or a check of kind `lint` of
the tool data) is mandatory for an item of an outside source: `conform --exempt` refuses it, and
`intake` refuses an item that turns it off by any comment, by a comment that names no rule, by the
lint's own comment that sets it below an error inside the file, or by a lint configuration or ignore
file that sets a folder of the item apart. The base library's own
folder, set apart by the repository, is the repository's, not the item's. A record written before
keeps the gate green; `conform`'s plain check and the inventory name the exemption.

## Not a ledger: the owner's answers

Since plugin 0.131.0 (spec 0031) the owner's words reach a repository through one channel. They
stand where they always stood, at five places: the note of a row of the decisions ledger, the
answer of a question of the waiting list, an acceptance of the record of escapes, the `decided`
words of a row of the structure ledger, and the `answered` choices of `design/blueprint.json`. Two
commands write them there: `decide --answers`, and, at the scope gate, `structure-record --said`
(the plugin's script and the tool's copy alike). `decide --answers` writes the owner's acceptance
of a line of the record of escapes too (the owner's answer of 2026-12-07): `` `accepted:DAY`
«words» `` at the end of the line's last cell, its `of` the whole line, the last cell without the acceptance. Two more carry out words the owner said
elsewhere: `change`, which writes the value the owner kept into the blueprint, and `core --settle`,
which closes a question with the reason a person gave. Each call that adds or changes words writes
with them a file of `design/answers/` (`change` and `core --settle` one per person and day the
words name), in every repository; a call that changes none writes none. A word that copies one
kept elsewhere has no entry of its own: a row the guide writes from the blueprint, a row a family
core marks, and what `core --leave` keeps of a family left (`checks.md` says where each stands).

`design/answers/<day>-<n>.json`, the day the owner answered and the next free number of that day,
holds `n`, `by` (who answered), `on` (the day), `entries` and `mark`. Each entry has `where`, the
place (`decision:<id>`, `waiting:<id>`, `structure:<entity>/<task>`, `escape:<day> <key>`, the key a hash of the line without its acceptance,
or `blueprint:<key>`), `of`, the first sixteen hexadecimal digits of the hash of what was answered
(a row of the decisions ledger by its id, layer, kind, source and the words of its note before the
owner's mark, the question's filed mark, the
row of the structure ledger but its `decided`, the line of the record, the choice's value), `answer` (`keep`, `refuse` or `other`), `said`, the owner's words or null, and, for an acceptance of lines of the record of escapes the same word for word, `count`, how many such lines the owner saw (from 2; left out for one). `mark` is
the first sixteen hexadecimal digits of the sha256 of the other keys, in a fixed order with the
empty ones left out, and a fixed word: it says that a command of the plugin wrote the file as it
is. A file is never changed or removed; the owner answers again, and the newer file stands, by day
and then by number. Its shape is stated in `answers.mjs`, not in `contract.mjs`: it is no design
decision and the audit does not count it. The gate reads it for `decision-sheet`, `owner-calls` and
`escapes-closed`, and `checks.md` says how ("Questions only the owner answers").

Words that stood before the channel need no file: the gate does not judge words the main branch
has, and nothing is asked again, as long as what they answered stays as it was; a branch that
changes it under them asks again. The mark is no signature: anyone who reads `answers.mjs` can
compute it, and an agent that runs `decide` itself writes a file the gate takes. That is the
default layer, in every repository; the signed layer below is the owner's to turn on.

### The signed layer: the owner's keys

Since plugin 0.132.0 (spec 0031, mechanisms 3 and 4) a repository may hold the owner's keys, and
then an answer is taken only with a signature of one of them. `design/owner-keys`, beside the
`design/` the plugin uses, is an `allowed_signers` file of OpenSSH: its first line is
`# design-assembly repo <code>`, the code of the repository, thirty-two hexadecimal digits drawn
once, then one line per person, `"<name>" <type> <key>`, the name the answers give in `by` (no
quote, backslash, comma, `*`, `?` or `!`). `design/owner-keys.sig` is an SSH signature of those
bytes, namespace `design-assembly-owner-keys`. Only `decide --owner-key FILE [--by NAME]` writes
the two files, on a branch that carries no answer: the first time signed by the key it writes,
after that by a key the file holds on the main branch; a person named again has their key
replaced in place. The owner merges that branch himself. A repository with no `design/owner-keys`
on its main branch is on the default layer, as before.

Where the main branch holds the keys now (a branch cut before they reached it included; the main
branch is one ref no branch chooses: the pull request's base branch the hosting service names,
`GITHUB_BASE_REF` or the pull request in the run's event, else the remote's default branch, else
none and the gate is red; read by its full name, once, as a commit, with git's replace objects and
grafts off; in continuous integration a run that names no pull request is judged only on the
default branch itself; the keys are read on the default branch whatever that base is, another
base is taken only where it holds them byte for byte, and what it carries that the default branch
does not is judged as the branch's own), every command that writes a file of answers (`decide
--answers`, `structure-record --said`, `change`, `core --settle`) writes it with `repo`, the code
of the repository, and signs its bytes with `ssh-keygen -Y sign`, namespace
`design-assembly-answer`, as the person `by` names, into `design/answers/<day>-<n>.json.sig`. It
prints the file and the entries it signs before the key is used; a security key asks for a touch
then. `by` must be a person of `design/owner-keys` on the main branch (`structure-record` takes
git's `user.name` where the file lists it, else the only person listed, and refuses where there
are several and none is git's). Where no key of that person is on the machine (a `.pub` of
`~/.ssh` or the ssh-agent), the owner does not touch, the signature does not check, or the branch
itself writes or takes away `design/owner-keys`, the call writes nothing, ends with 2, and the
question still waits. The signed layer needs `ssh-keygen` of OpenSSH 8.2 or later on the machine
that signs and on the one that runs the gate; where it is missing, the call and the gate say so,
and the gate is red. The default layer needs nothing. `checks.md` says what the gate takes
("Questions only the owner answers"), and `status` says which layer holds the answers and what
kind of key.

## Not a ledger: the release notes

`design/release-notes.md` says what changed in the repository's design system, newest entry first
(spec 0029). It is no ledger: several commands write it, and each adds one entry on top and keeps
every byte of the entries below. `init --finish` writes its first entry; `upgrade` (not a preview)
writes one for each upgrade; `decide` for each answer to a proposal and for the answers that change
a rule; `change` for a change the owner kept; `structure-record` for the owner's words; `plugs` (since
0.143.1) for the rows of plugs it writes from the owner's answers or takes out with `--reask`. An entry is a
heading `## <day>: <title>`, a line `<!-- design-assembly: <kind> [<from> -> <to> | <to>] -->` that
says what kind of change it records (`setup`, `upgrade`, `rule`, `refusal`, `verdict`, `answers`,
`change`), then one item each for what changed, why, who answered, the screens to bring over and
the plugin's version. The labels are English unless `design/book-words.json` gives its own under
`releaseNotes`. The release of the system is the count of entries: derived, never stored. The check
`release-notes`, under the row `ledger-shapes`, is red on a branch that changes a rule (a row of the
decisions or structure ledger, a choice of the blueprint, a block retired, merged or widened, the
tool stamp) and adds no entry, or that changes an entry the main branch has.

## Not a ledger: how a screen is reached

`design/reach.json` (since 0.143.0, spec 0037) is the repository's own, written by a person or an
agent, and optional: the gate reads none of it, and only the review draws with it. It says how a
person reaches a state the review cannot reach by the screen's route alone: `version` 1,
`session` (optional, the path inside the repository of the storage state its own browser tests
write once signed in) and `screens`, each screen of the ledger by its `id` with a list of states,
each with `name` and any of `path` (an address starting with `/`), `scenario`, `steps` and `shows`,
as in `src/screens.ts`. Where `src/screens.ts` says how a state is reached, it goes first. The
review loads the session into its browser, with this machine's names made to fit the stage, and
never writes it; git must not keep that file. A file that says something wrong is refused with
`reach-refused`, a session git keeps with `session-tracked`, and a screen that opens on a sign-in
page with `signed-out`.

## Seams: the commands a delivery loop calls

A seam is a command another tool calls instead of reading a ledger's file itself, so the caller
writes down no path and no key. Each seam has a version; a change to its flags or its JSON is a
change of the contract, approved by the owner, and the version goes up. A test holds each shape
with a pinned answer (`tests/helpers/structure-facts-v2.json`,
`tests/helpers/template-uses-v1.json`) or with its list of keys (`tests/test-rule-places-command.mjs`).

### structure-facts, version 2

`node tools/design-assembly/structure-facts.mjs [--screens ID|ROUTE,...] [--entities NAME,...]
[--actions NAME,...] [--keys key=spelling,...] [--json] [--target DIR]`. It only reads. The work is
named by screen, entity or action (each repeated or split by commas); a pair is given when any name
touches it; nothing named is every pair. The pairs are read from `ontology/actions.yaml` (the kind of
each action gives its task, as the structure ledger says) and from a block of each entity whose
cells name the actions of each task; a cell that says `never` or `later` gives no pair. `--keys`
spells otherwise, for a model that does: `entry` and `actions` of a screen, `lifecycle` (the block),
and the cells `create`, `view` (`query`), `edit` (`update`), `remove` (`delete`), `attach` and
`command` (each action named in it a task of its own name).

With `--json`: `version` (2), `ledger` (the file or folder read, or null), `source`
(`ontology/actions.yaml`, `ontology/entities` when only the blocks name pairs, or null), `note` (null,
or the one line `no object × task source: …` when nothing says which pairs there are; then the rows
written by hand are the pairs), `pairs`, `unknown` (`screens`, `entities`, `actions`: names asked for
that the repository lacks) and `keys_not_found` (each `key` and `looked_for`, when nothing carries
the key as spelled), and `faults` (what the ledger's reader found wrong with the ledger itself,
such as a row kept in the file of another entity; empty when nothing), and `repository` (null, or
the one question for the layout of every entity: `item`, `screens:layout:*`; `tasks`, those of
`view`, `create`, `edit`, `remove` and `attach` that some pair has, that have no row for every
entity and that some pair has no row of its own for; `question`, in English; and `proposal`, for
each task the row this tool proposes, as for a pair). Each pair has `entity`, `task`, `actions`, `screens` (those that open with or
offer one of its actions), `status` (`decided` or `undecided`), `row` (`surface`, `mode`, `screen`,
`pattern`, `then`, `save`, `entry`, `decided`, each null when unsaid; null when there is no row),
`shared_row` (null, or `entity` `"*"`, `task` and `file` when the row is the row for every entity
of the task, read because the pair has none of its own; a pair so covered is decided, its `decided`
the shared row's, `waiting:<id>` while the repository's question waits), `question`
(null when decided; else the question for the gate's card, in English: the pair, its actions and
screens, the proposed row to keep or change, the values each cell may take, the parent of a part that lives by another, what the row
lacks, and the candidates) and `candidates` (null when decided; else `patterns`, the templates of
`design/patterns/`, and `surfaces`, each `surface`, `mode` and `used_by`, the other entities whose
row for the same task has them) and `proposal` (null when decided; else the row this tool proposes,
`surface`, `mode`, `pattern`, `then`, `save` and `entry`, each one recommended value: what the row
already says, else the parent, the entity's own row for the other of create and edit, or what other
entities doing the same task have; else the kind of task and what the model says of its action (its
inputs, a draft state); else the outside standards recorded as sources; `then` and `save` only for
create and edit; null where nothing supports a value). The question gives each value with its reason
in a few words, naming any outside source by its id. A proposal is never a decision: the pair stays
`undecided` until `structure-record` writes the owner's words. A pair with no row of its own whose
task the repository's question asks has that question for its `question`. Version 2 added `faults`, `proposal` and the row's `entry`, and later `repository` and `shared_row`; every key of
version 1 is still there. A pair is decided when its row has a surface and a mode from the
approved lists. It ends with 0 whatever is decided or unknown, and with 2 on a wrong call, a
structure ledger of a newer shape, or a repository it cannot read.

### structure-record, version 2

`node tools/design-assembly/structure-record.mjs --entity NAME --task TASK --surface SURFACE --mode
MODE [--pattern NAME[#SLOT]] [--then THEN] [--save SAVE] [--entry PLACE,...] [--screen ID] [--keys key=spelling,...]
--said "<the owner's words as said>" [--on YYYY-MM-DD] [--json] [--target DIR]`. It writes one row of the structure
ledger: the row of the pair is replaced, a twin of it removed, a new pair added at the end, and every
other byte kept. In a ledger kept as a folder it writes `design/structure/<entity>.yaml`. The row's
`actions` are those `structure-facts` gives the pair, and `decided` is `«<words>», <day>`, the words
as said, quoted in the file; `<day>` is `--on`, the day the owner said them (spec 0029), today
without it, and a day after today or one that is no day is refused. Each call that writes adds an
entry on top of `design/release-notes.md`, and, since 0.131.0, a call whose words are new or changed
writes one file of `design/answers/` with them (see "Not a ledger: the owner's answers"); the call,
`--json` and the exit codes are as they were, so the seam stays at version 2. It refuses, writing nothing, a surface, mode, `then`, `save` or place of `--entry` outside
the lists of the structure ledger, a screen not in the ledger of screens, a name that is not one,
words that are empty or not on one line, and a ledger of a newer shape. With `--json`: `version`
(2), `file`, `row` (the keys of a row of the structure ledger) and `replaced` (how many rows it
replaced). It ends with 0 once the row is written, and with 2 on a refusal or a wrong call; since
0.132.0, in a repository whose main branch holds the owner's keys, also where the answer cannot be
signed (see "The signed layer: the owner's keys"), and the call waits for the owner's touch where
the key asks for one.

`--entity "*"` writes the row for every entity of a task (`view`, `create`, `edit`, `remove` or
`attach`), into `_shared.yaml` in a ledger kept as a folder, and raises the ledger's version to 2.
`structure-record.mjs --waiting ID [--keys ...] [--json] [--target DIR]` writes, the moment the
question ID of the waiting list is asked, the `"*"` rows that the repository's question of
`structure-facts` proposes, each with `decided: waiting:ID`. It refuses, writing nothing, any other
value flag, an ID the waiting list does not hold, a question whose item is not `screens:layout:*`,
one the owner answered, no task left to ask, and a proposal with no surface or mode for a task.
With `--json` it gives `rows` in place of `row`. The owner's answer is then written row by row with
`--entity "*" --task TASK … --said`, which replaces `waiting:ID`.

### template-uses, version 1

`node tools/design-assembly/template-uses.mjs [--base REF | --files FILE,...] [--json] [--target
DIR]`. It only reads, and keeps no file: the answer is read from the source each time (spec 0038,
slice 1). A template is a component a page of a screen kind names at `khuon.ten`; its file is found
through the import the page writes at `khuon.nhap`, through the files that only hand it on. A place
is one drawing of the template in one file of the source, whether or not a page lists the file.
With neither flag every template is answered; with `--files` (repeated or split by commas) or
`--base`, the templates the change touches: the template's file, a file it loads from its own
folder, or a file of a place. With `--json`:

- `version` (1), `base` (the commit measured from, or null), `changed` (the files of the change,
  or null), `screens_known` (false where the repository has no ledger of screens) and `not_found`
  (the templates a page names whose file was not found: their places are not known);
- `templates`, each with `name`, `kinds` (the pages that name it), `file`, `touched_by` (the changed
  files that touch it, or null where no change was named), `uses`, `differs`, `unread` and
  `new_single_use`;
- each of `uses` with `file`, `render` (the drawing's number in the file, from 1), `screens` (the
  ids of the screens whose imports reach the file, or null where the screens are not known),
  `props` and `spread` (true where the place spreads an object, which may pass more than is
  listed). A prop is `{ "value": … }` where its value is written out (a string, a number, true,
  false or null) and `{ "given": true }` where it is computed, or where it is written before an
  object the place spreads, which may replace it;
- `differs` names the props the places do not pass alike: passed at one place and not at another,
  written out with two values, or written out here and computed there. `unread` names the props
  every place computes, which this command cannot compare;
- `new_single_use` names the props one place passes that no place passed at `--base`; null where no
  commit to compare with was named.

It ends with 0 with an answer, and with 2 on a wrong call or a repository it cannot read. What it
does not read is in `limits.json` (`template-use-*`).

### rule-places, version 3

`node tools/design-assembly/rule-places.mjs [--base REF] [--json] [--target DIR]`. It only reads,
and keeps no file (spec 0038, slice 3). It is for a person who writes a rule, and for a tool that
lays before the owner what a branch does to the rules, such as an acceptance kit. A place is one
file of the source that draws what the row's `applies_to` names. With `--json`:

- `version` (3), `base` (the commit measured from, or null), `problems` (what is written wrong, a
  line each) and `own` (the rows this tool holds itself, which are not counted);
- `measured` (since version 2, spec 0039), what the file of places says of the measured ones:
  `let_off`, each with `place`, `at`, `why` and, where it has them, `widths`; and `owed`, each with
  `item` in place of `why`. Whether the screens differ there is the browser test's to say;
- `sizes` (since version 3, spec 0039), what the rows state under `measures`: each with `rule`,
  `place` and `sizes`, a list of the sizes allowed for each measure. Whether the screens keep them is
  the browser test's to say;
- `rules`, each with `id`, `check` (the row's, or null for a rule a person judges), `scope` (the
  words of `applies_to`), `total`, `kept` (how many places are reached), `places`, `open` (the files
  not reached, not let off and not owed), `unread` (the files where a computed value hides whether
  the rule applies), `let_off`, `owed` and `stale` (entries nothing needs any more);
- each of `places` with `file` and `by`: `import` (the test imports it), `text` (the test reads it as
  text), `lint` (a lint rule reads every file), `block` (the component keeps the rule, and the test
  tries that component), `measured` (since version 3: the row states a size, its check is the browser
  test that measures, and the file is drawn by a screen that test opens), or null;
- `branch`, null without `--base`: `new_rules` (the rules that say or change where they apply),
  `new_open` (the places not reached that the branch adds, and every one of a new rule), `no_scope`
  (the rules the branch adds that say nothing of where they apply), `let_off` and `owed` (each entry
  the branch writes, with its reason or its item), `blocks` (each component the branch says keeps
  a rule itself), `measured` (`let_off` and `owed`, the entries of the measured places the branch
  writes or words anew) and `sizes` (each size the branch states or states anew). These are the lines the owner's card shows for the owner to strike.

It ends with 0 with an answer, and with 2 on a wrong call or a repository it cannot read. A place
not reached is not a place that breaks the rule. What it cannot tell is in `limits.json`
(`rule-places-*`).
