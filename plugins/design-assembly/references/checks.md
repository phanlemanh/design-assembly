# What the guide leaves in a repository, and how it is held

Read this when you build (step 6 of the guide) or explain a failing check.

## The files

| File                                 | What it is                                                                                                                                            | Who edits it                                                               |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `design/blueprint.json`              | What the person chose, layer by layer, with why and what was turned down                                                                              | You, during the guide                                                      |
| `design/decisions.yaml`              | The ledger: one row per design decision, pointing at the proof that holds it                                                                          | People, and the scripts for new rows                                       |
| `design/theme.json`                  | What this plugin's tool needs to check its decisions: the inputs and the checks per decision                                                          | `apply.mjs` and `adopt.mjs` only                                           |
| `design/decisions/<layer>.md`        | A decision record per decided layer                                                                                                                   | `apply.mjs` only                                                           |
| The marked block in `src/index.css`  | The design tokens                                                                                                                                     | `apply.mjs` only                                                           |
| `design/tokens.json`                 | The design tokens, for tools that do not read CSS. Written from the stylesheet                                                                        | `make design-tokens` only                                                  |
| `design/component-registry.json`     | The component manifest: every exported component with its variants. Written from the source                                                           | `make design-components` only                                              |
| `design/column-types.json`           | The column types of the repository: each with its base type and sample length                                                                         | A person                                                                   |
| `design/columns.json`                | What code reads: each column type with its alignment, each field with its type                                                                        | `make design-columns` only                                                 |
| `design/states.json`                 | The states every screen must declare, and the screens excused from them                                                                               | A person                                                                   |
| `design/screens.yaml`                | The ledger of screens: every screen with its route, title, kind, status and states                                                                    | A person or an agent, with each new screen. The guide writes the first one |
| `design/screens/<id>.yaml`           | The same ledger kept as one file per screen, with `_shared.yaml` for what is not a screen, when the repository asks for it                            | A person or an agent, with each new screen. The guide writes the first one |
| `design/patterns/<kind>.md`          | One page per kind of screen: its main task, the files of its screens, its reference screen                                                            | A person. The scripts write none                                           |
| `design/screen-sizes.json`           | The widths every page is checked at                                                                                                                   | A person                                                                   |
| `design/parts.json`                  | The parts of the code, from the top down: which may import which                                                                                      | A person                                                                   |
| `design/escapes.md`                  | One line per fault that every check let through, and the layer that should have caught it                                                             | A person, and the agent that finds one; the owner's acceptance, `decide`   |
| `tests/e2e/templates.spec.ts`        | The browser test of every page at those widths. Installed once, then the repository's own                                                             | The repository                                                             |
| `tests/screens-ledger.test.ts`       | The test that the ledger of screens and the code list the same titles and states, read while the code runs. Installed once, then the repository's own | The repository                                                             |
| The typed table parts and their test | Table parts that apply the column type. Installed once, then the repository's own                                                                     | The repository                                                             |
| `tools/design-assembly/`             | The checks. They belong to the plugin: change them in the plugin and run the guide again                                                              | Nobody, in the repository                                                  |
| `mk/design-assembly.mk`              | Adds `design-assembly` to `make check` and `design-derived` to the gate's shared derived targets, and `make design-rate`                              | Nobody, in the repository                                                  |
| `.claude/rules/design-assembly.md`   | The rules the tool holds in this repository, for the agent that builds next. Written from what is installed                                           | The scripts only                                                           |

## The ledger

`design/decisions.yaml` is the standard record, in block-style YAML a person can edit. A row has
`id`, `layer`, `kind`, `source`, and a `check` when one exists:

- `layer` is the artifact the decision constrains: context, foundations, components, patterns,
  content, templates or governance.
- `kind` says how the decision was settled: `standard` (an existing standard used as is), `formula`
  (the same input gives the same result), `closed` (one of a fixed set), `judgment` (a person
  decided; it has no check).
- `check` points at the proof: `test:<path>` or `e2e:<path>` (the file names the decision with
  `decision:<id>`), `eslint:<rule>`, or `tool:<path>` (a tool the gate runs).

The row does not hold the value. A rebrand changes the stylesheet, not the ledger.

Ids come from `references/standard-decisions.json`, so two repositories can be compared. A
repository may add rows of its own.

The guide writes only the rows it holds. They point at `tool:tools/design-assembly/check.mjs`.
Adopting adds rows for decisions that have none, and points them at the proof the repository
already runs. A row that is already there is kept byte for byte, comments included.

A row that points at a lint rule of the repository is re-run when this plugin has texts that
break the decision. The repository's own lint reads them as one of its screen files; the decision
is held when the lint rejects every one, and the check was seen failing with the rules that
rejected them turned off. Adopting then adds the check to the tool's data, and the gate runs it
from then on; the row is not rewritten. A rule that lets a text through stays claimed, and
adopting names the text.

## The shape of each ledger

Every ledger above has one shape, stated in `contract.md`, so this plugin, the acceptance kit and
the agent that builds a screen read it alike. The `ledger-shapes` row holds it: the gate fails when
a ledger present, a page of a screen kind, or a file of `design/sources/`, leaves its shape. It
reads every file of `design/sources/` whatever its check names, so a repository that pins a source
is held from the first file. A ledger that says it has a newer
shape than the plugin knows is never written over: the guide and adopt stop, and say to update the
plugin.

## Generated or adopted

A value reaches the ledger in one of two ways, and never both:

- Generated: the guide computes it from the person's choices and writes it into the marked block.
- Adopted: the repository already has it. `adopt.mjs` leaves it where it is and adds a check that
  passes on the value as found. `design/theme.json` lists these decisions under `adopted`, and
  names the `stylesheet` the checks read.

The guide refuses to generate over an adopted value, or over a primary color role that has a hue
of its own, unless it is run with `--replace`.

## The design tokens file

`design/tokens.json` (or the path the acceptance kit is told to read) holds the foundations values
in the Design Tokens Community Group format: two levels, `group.name`, each token with a `$type`
and a `$value`.

- A token is a theme variable of the stylesheet: `color.primary` is `--color-primary`. A reader
  that turns a token path into a variable name finds a variable that exists.
- `$value` is the CSS text after every `var()` is followed. A colour is written in hexadecimal,
  the one form every reader takes, and the stylesheet's own text is kept under `$extensions`. A
  value that differs in dark mode is kept beside it, under `$extensions` too. The shape of the file
  is in `contract.md`.
- Groups today: `color`, `radius`, `text`, `font`. A `font` token is a typeface, `$type`
  `fontFamily`: its `$value` is the first family of the list, the one meant, and the whole list as
  the stylesheet writes it is under `$extensions`. A typeface that points at a variable the
  build's font loader sets while the page runs has no value in the stylesheet, and no token. The spacing unit, elevation and motion have no token yet.
- The file is derived. Change the stylesheet, then run `make design-tokens`. The `tokens` check
  fails when the two disagree, whichever side moved.
- A tokens file a person already keeps, and that says something else, is never written over: the
  scripts say so and write none.

## The typeface

The foundations layer asks the typeface of running text and of headings (`text_font`,
`heading_font`): the floor's font, the system font, which no file loads, or a font of the sources
ledger, `source:<id>`; headings may take the text's.

- The marked block names both, in a block of the framework's theme after the floor's own
  declaration of the same variables: the framework writes a theme variable's value into the
  classes that use it, and the last declaration is the one in force. The floor's part of the
  stylesheet is not edited. Where the owner keeps the floor's font, the block copies the floor's
  own value, so the two declarations say the same.
- A blueprint decided before the choice existed names no typeface: the block leaves the floor's
  declarations alone, and `status` lists the question, answered in the guide.
- The `typeface` row holds both values: a declaration later in the stylesheet that names another
  turns the gate red, and so does a hand edit of the block, through `tonal-palette`.
- The `font-loaded` row holds that the first typeface of each of the two variables is loaded, or
  is a family every device has. What loads one is read by the adapter of the repository's build:
  on the first stack an `@font-face` rule of the stylesheet or a font package it imports, read
  where the repository installed it; on the second, the same, or the build's font loader called in
  a layout file, which sets the variable the stylesheet names. Nothing is fetched. A typeface that
  is named and not loaded would show the next family of the list without a word: the gate says
  which, and where it is named.
- A font of the sources ledger is named by its family, or by the variable its build's font loader
  sets, then the system font. It can be chosen only while its row is whole: of the kind `font`,
  with its pin, and with a pin that is still what the repository holds (the version its lockfile
  pins, the hash of each file). Its licence is a record, not a condition (spec 0028). The
  `tonal-palette` row writes the block again from the row on every run, so the gate turns red when
  the row is gone or no longer pins what the repository has, and the sentence names the row. On the first build stack a
  font kept as files is loaded by the block itself, an `@font-face` rule per file; any other font is
  loaded by what a person writes, and `font-loaded` holds it.
- `ledger-shapes` holds every font row: one with no pin is red, and the sentence names the row
  and what is missing. A row with no licence, or with «không nêu», is held: the licence the
  installed package states is recorded with where it was read (`licence_from`), or «không nêu»
  with where the command looked, and nobody is asked; `status` asks no licence (spec 0028).
- `adopt` holds the typefaces a repository names as found (`typeface`, where no guide wrote the
  block) and that they are loaded (`font-loaded`), and proposes a row for each font it loads that
  the repository holds: the row says `own: true`. It writes over nothing.
- Weight and letter spacing are not chosen and not held in this version.

## The component manifest

`design/component-registry.json` (or the path the acceptance kit is told to read) lists every
component the repository's component library folder exports, and the components of its own in the
folder beside it: its name, its file, its variants and the default of each axis, its atomic level,
whether it comes from the library or is the repository's own, and the other components of its file
it is drawn with. Look a component up here before reading its source. The shape is in
`contract.md`.

- A variant is written `axis=value`, such as `size=sm`: the form a plan names it in.
- Variants are read from two places in the source: variant sets declared with the class-variance
  helper, and props typed as a closed list of words. A true/false prop is not a variant.
- The file is derived. Change the component, then run `make design-components`. The `components`
  check fails when the two disagree, whichever side moved.
- A repository may keep the file out of git, so that no pull request carries it and two pull
  requests that each touch a component do not meet in it. That is the repository's choice, off
  until asked for: `node tools/design-assembly/components.mjs --out-of-git` writes the choice into
  the tool data and says the two steps left for a person (add the file to `.gitignore`, take it
  out of the index); `--in-git` takes the choice back. The command never touches git itself. From
  then on the gate writes the file again from the source before it checks, so a clean checkout
  has it, and the `untracked` check fails while git tracks the file or does not ignore it. The
  guide carries the choice over on its next run. In a folder that is not a git repository, or on
  a machine with no git, the check has nothing to say; when git is there and will not answer, the
  check fails and says why. The gate writes over whatever is in the file, a hand edit included:
  the source is the only place a component changes.
- Whatever of the repository's own reads the file before the gate runs, a test for instance, finds
  none on a clean checkout. `node tools/design-assembly/derived.mjs` writes every derived file the
  repository keeps out of git and says which it wrote; it writes nothing in a repository that keeps
  none. The gate runs it first. The plugin's make step has it as `make design-derived`, and adds it
  to the gate's shared list of derived targets (`DERIVED_TARGETS`), which a gate that keeps that
  list runs before its checks; it names the files it writes in the shared list of derived files
  (`DERIVED_FILES`), though a gate whose check of that list flags only files that carry a stamp of
  a drawn file does not flag these, which carry none: the tool's own check of files kept out of git
  is what catches a copy in git. On a gate laid before those lists, it runs before `make test` when the tests
  are a step of the gate (`test` is in `CHECK_TARGETS` where the step is included). There it says
  only what it wrote, and it is skipped where the installed tool has no such command yet. A test
  run some other way, by its runner alone, does not get it. Every string the plugin reads in a
  repository's `Makefile`, `mk/` files and workflows is listed in `references/host-strings.json`.
- **A repository that keeps no Makefile** (decision 0120, after decision 0023, point 6): where the
  folder adopted has no `Makefile` and has a `package.json`, the gate is one script of that file,
  `"design:check": "node tools/design-assembly/check.mjs"`, added as the first of its scripts in the
  file's own indent. Where `design:check` is already a script that runs something else, it is
  left as it is and the gate is `design-assembly:check`; where both are taken, no check joins the
  gate and the report says why. No Makefile and no `mk/` file is written there, by adopting or by
  upgrading. The check-in-gate row then reads `source: "the package script design:check"`, and its
  check is `{ "kind": "gate", "script": "design:check" }`. Where the acceptance kit keeps
  `_acceptance/config.yaml` in that folder, adopting adds `design_assembly: "<command>"` under
  `executors.script`; where the kit's file is above the folder, the line is said and not written. A
  repository that has a Makefile is wired as before.
- A control (a component that renders something a person activates: a button, an input, a
  trigger, an item) is marked `control: true`, with `min_height`: the smallest height its own
  classes declare, over all its variants. A control without `min_height` takes its height from
  elsewhere, and is not measured.
- A component with no `variants` has none the reader could see. It is listed, and its variants are
  not checked.
- The level is computed from how deep a file imports other components: none is an atom, one step a
  molecule, two or more an organism. A component a page of a screen kind names as its frame is a
  template.
- States and the list of props are not in the manifest yet.
- A registry a person already keeps, and that says something else, is never written over.

## Target size

The `target-size` check holds the decision that every control reaches the target size of the
conformance level: 24 CSS pixels at AA (WCAG 2.2, 2.5.8), 44 at AAA (2.5.5).

- It reads heights from component source, not from a rendered screen: `h-`, `size-` and `min-h-`
  classes on the element the control renders and in the variant sets it calls. A size given to a
  child or a pseudo-element is not the control's. A pseudo-element placed around the control with
  a negative inset (`after:absolute after:-inset-y-2`) takes the pointer for it, so its inset is
  added to the height. A library part named `Root` is the control its library names
  (`CheckboxPrimitive.Root` is a checkbox).
- It measures height only. The width of a text control depends on its content.
- When any control is below the level's target size, no check is added: the scripts name each one.
- The message of a failing check names the control, the variant and the class.

## Column types

A column type is the kind of data a table column holds. It decides the side the column is aligned
to and how wide the column is at least.

- Six base types, named as data grids name them: `text`, `number`, `date`, `datetime`, `boolean`,
  `select`. Only `number` is aligned to the right: a quantity is compared down its column.
- A repository lists its own column types in `design/column-types.json`. Each names its base type
  and a `sample`: the length in characters of the longest value it typically shows. A person owns
  this file; the guide writes a starting table once and never again.
- A field names its column type once, in the data model: a `display` key on the property. A
  screen names the field and the header, nothing else.
- A column is at least as wide as the longer of its header and its sample, plus `padding_ch`. A
  column of base type `text` is fitted to the longest value it shows, up to its sample, plus one
  character.
- A table is dense (32px rows, no padding above and below a cell) when its columns cannot all be shown at that width, and normal
  (48px rows) otherwise.
- `design/columns.json` is derived. Change the table or a field's type, then run
  `make design-columns`.
- A screen may not set alignment or width on a table cell, nor a height on a table row. The
  `cells` check names the file and the class.

What the tool holds, and what it does not: alignment is held in full. For width it holds the
numbers and that no screen sets one; for density only that no screen sets a row height. The sum
and the choice of density are done by the typed table parts, which carry their own tests.

## States, words and error messages

Three rules a tool can read from source. Each holds part of a larger decision, and its row says
which part.

- **States.** Four states belong to every view of data: `loading`, `empty`, `error`,
  `no-results`. `design/states.json` lists the states every screen must declare (`required`) and
  the screens excused from them, each with a reason (`exempt`). A repository adds states of its
  own; the four cannot be removed. The check reads the screen registry (`src/screens.ts`). It
  shows that a screen declares a state, not that the state can be reached or what it shows: that
  is for the repository's browser tests.
- **Words.** A screen takes every word from the repository's one place for words. The check finds
  text written between two tags, and in `aria-label`, `aria-description`, `placeholder`, `title`
  and `alt`. Text assembled in code is not read.
- **Error messages.** An error message says what happened, then what to do next. The check reads
  every `Alert` of the destructive kind in a screen: it needs an `AlertTitle` and an
  `AlertDescription`. Whether the words are right is a person's review.

- **Channels.** A screen tells a person the result of an action through the repository's one
  module for it, never by calling a toast library or a dialog of the browser itself. Which channel
  a message takes (at the field, in a toast, in place of the content) is for the repository's
  tests and a person's review.

A rule the repository does not meet today gets no row: the scripts say where it is broken. Once a
row is there, its check is never removed for being broken: the gate fails and names the place.

## A failed action

An action done at once can fail, and so can its undo. The decision `failed-action` says what a
person sees then:

- The failure is told where the person acted. A dialog or form that is still open shows it. An
  action done at once tells it in a toast, through `notifyFailed` of the notification module.
- That toast stays until the person answers it. It says what was not done, then what to do next,
  it carries a button that tries again, and it is announced as an alert.
- A failed undo is never told as done: the thing is still there, and the toast says so.
- A toast with a button stays until the button or its close button is pressed, so a result that
  offers an undo stays too. One toast shows at a time; a new one takes the place of the old.
- A toast is never the only way: what its button does can also be done from the screen. A toast
  with no button goes away by itself only because the screen already shows the result.

No tool reads this from source. It is held by the repository's own test that names
`decision:failed-action`, as `claimed`. A screen with an action done at once lists a state for
that action failing in the screen registry, so the browser tests look at the toast as well.

## After an action

What happens on the screen once a person has acted. The first rule is held by the browser test of
every page; the others are a person's review, and the rules page says so.

- **Focus never falls on nothing** (`focus-after-action`). A control that leaves the page takes
  focus with it, and the browser hands focus to the document: a person at the keyboard is then
  nowhere. Focus moves to the same control on the row after the one that left (the button that
  opens a row's actions, where they are behind one), else on the row before, else to the button of the state shown in place of the table, else to the screen's top
  heading. A control that waits for an answer is held in a way that keeps focus. A button of a
  toast gives focus back to where the person was. The browser test checks, for every state that
  follows an action, that something has focus once the page has settled. It does not check that
  it is the right thing. Wherever focus is sent, it shows: a heading given `tabIndex={-1}` gets
  the same visible ring as a control.
- **A row's actions are in view** (`row-actions-in-view`). On a narrow screen a table scrolls
  sideways inside itself, and the column of actions, last in the row, ends up off the screen: a
  person sees a name and cannot act on it. The column of actions stays in place (`TableActionsHead`
  and `TableActions`, `table-actions.tsx` beside the floor's table; the guide installs them with
  the browser test, before any field is typed); the first column of a typed table stays too
  from 640px up. Pinning
  both on a phone leaves no room to read the columns between them, so there the name scrolls with
  the data. The browser test checks, at every width, that every control of the first row is
  inside the window, and that the pinned columns leave the scrolling band at least as wide as the
  widest column that scrolls. It reads the first row and the first table only, and a table built
  with other parts is held the same way.
- **A record beside a list** (`record-panel`). How one record of a list opens is the person's
  choice, made by sight on the specimen sheet (`specimen.mjs --section record`): `beside` the list
  where both fit (from 1024px; below that the record takes the list's place), `over` it as a side
  sheet, or `in-place` at every width. Where the floor's table and the browser test are, the guide
  installs `WithRecord` (`record-panel.tsx`, beside `held-label.tsx`), `useOpenRecord`
  (`src/lib/open-record.ts`) and their test, and writes the answer into the panel's one
  `RECORD_LAYOUT` line every time it runs; the rest of the panel is the repository's. The gate's
  `record-layout` check fails when that line differs from `design/blueprint.json`, so an answer
  changed without running the guide, or a hand edit, is caught. The browser test of every page
  measures any page with a record open: inside the window, beside the list or in its place as the
  line says, a dialog for `over`, and focus inside once a person opened it. A sheet `over` the
  list starts below the application frame's header (the page's banner landmark, measured when the
  sheet opens) and the test fails when the sheet starts above it or anything covers it. The header
  stays pressable with a pointer, which closes the sheet; the focus trap keeps the keyboard and a
  screen reader in the sheet until it closes. Every arrangement keeps
  the open record in the address (a link opens it, Back closes it) and gives focus back to what
  opened it. A screen that opens a record with a panel of its own is not caught. A blueprint
  written before this was asked keeps `patterns` planned: the guide then applies the proposal for
  the product type, `beside` for an application and `in-place` for a content site, and the row
  says a person has not confirmed it.
- **The actions of a row.** One shows as a button; two or more go behind one button on the row, at
  every width (two text buttons do not fit beside the data at 320px), that opens them as a list of buttons (a disclosure, not an ARIA menu: the browser tests,
  the floor's and this plugin's, reach a state by pressing a button), the ones that can be taken back first and a delete last. Each row waits on its own. A
  button that says it is working keeps its width: the guide installs `HeldLabel` beside the
  component library with the browser test, and the rules page names it. No check reads these: a
  person reviews them.
- **One item changing changes the list in place.** The row stays, with its controls held, until
  the answer; then it leaves, or stays and the failure is told. The loading state is for the
  first load and for trying again. Under a second nothing is shown; from a second on the control
  says it is working.
- **An undo puts the thing back where it was** and shows no second toast. The toast stays on the
  screen where the action was done; from another screen, the way back is that screen's own
  action. A failed undo says where the thing is now.
- **An empty state** says why it is empty and how items get there. It has a button only when the
  person can fill it from this screen.
- **Moving between screens** belongs to the application's frame: one place, the same order on
  every screen, the current screen marked. A screen does not link to other screens from beside
  its heading.

## One file per screen

A repository may keep the ledger of screens as a folder, `design/screens`, with one file per
screen named after the screen's id and one file, `_shared.yaml`, for everything that is not a
screen. Two changes that each add a screen then write two files, and do not meet in one. It is the
repository's choice, off until asked for; a repository that never asks keeps its one file and
nothing about it changes. The contract says the shape; this is what the command does.

- `node tools/design-assembly/screen-fragments.mjs` says which of the two the repository keeps.
- `--split` cuts `design/screens.yaml` into the folder. It says first every file it will write
  and that it removes the one file; `--dry-run` stops there. Lines are moved, not written again,
  so a comment and a key of the repository's own go where their screen goes. Before the one file
  is removed the fragments are read back: when an entry is lost or changed, when two entries
  share an id, when an id cannot be the name of a file (anything but plain letters, digits, dot,
  dash and underscore, or two ids that differ only by capitals), or when the folder already holds
  a file that would be read as a screen, it stops and writes nothing.
- `--join` takes it back: the one file again, the screens in the order of their ids, the
  fragments removed. A file of the repository's own in the folder is left where it is.
- `--print` writes the ledger as one text, whichever way it is kept, and changes nothing: for
  whatever of the repository's own still reads one file.
- `--copy` keeps that text as a file at the old path, `design/screens.yaml`, for the tools and
  tests of the repository's own that read it. The copy is derived: the folder stays the ledger,
  the gate and `derived.mjs` write the copy from it, and it is kept out of git, with the same
  `untracked` check as the component manifest. The command writes the choice and says the step left
  for a person, adding the file to `.gitignore`. It refuses where the ledger is one file, and where
  no gate holds the ledgers' shapes, since nothing would write the copy there. `--no-copy` takes the
  choice back and takes the copy away when it matches the folder. `--join` writes the one file in
  the copy's place and takes both choices back; the file then goes back into git.
- The command writes the choice into the tool data, as a check `screen-fragments` beside the one
  that holds the shapes of the ledgers, so a repository the guide built and one that adopted are
  held alike. The guide and adopting carry the choice over, and never write the one file again
  beside the folder. Where no gate holds the ledgers' shapes the command still splits, and says
  that nothing checks the fragments there. It never touches git: committing the folder and the
  removal of the one file is left to a person.
- The check fails when a file's name is not the id it holds, when a file has no id or lacks the
  shape of a screen, when `_shared.yaml` lists screens of its own, when the one file is back
  beside the folder and is not a copy the repository asked for, and when the folder is gone. The
  gate writes the copy again from the folder before it checks, over a hand edit too, as it does the
  component manifest: the folder is the only place a screen changes. Only a state read without that
  step, as an upgrade previews one, can hold a copy that differs, and the check names it.
- The test the guide installs, `tests/screens-ledger.test.ts`, reads either shape from this
  version on. One installed by an earlier version names the one file, and fails when that file is
  gone: delete it and run the guide again, or change its import the same way.

## One file per block

The intake ledger, `design/intake.yaml`, may be kept the same way, as `design/intake` with one file
per block named after its need. `screen-fragments.mjs --ledger intake` takes every flag above and
does the same with it; without `--ledger`, or with `--ledger screens`, the command is the ledger
of screens' as before. Each ledger's choices are its own: splitting, joining or copying one leaves
the other's checks in the tool data as they were.

- `--split` stops where two blocks name one need, or a block names none.
- The check is the same `screen-fragments`, carrying `of: intake`, and its copy's `untracked`
  check carries it too. It fails when a file's name is not the need it holds and when a file lacks
  the shape of a block, its approval day included, as well as on everything the screens' check
  fails on.
- A repository that spells the keys its own way says so under `keys` in the one file, and then in
  `_shared.yaml`: the command cuts the list by its own name and names each file by its own key.
- The ledger's path is the one the shapes check names under `ledgers.intake`, else the usual one.

## The release notes

The `ledger-shapes` row also holds the release notes, `design/release-notes.md` (spec 0029), with
the check `release-notes`. It reads the branch against where it left the main branch (named with
`"main": "<name>"` where it has another name; the gate takes the first `main` of any check of the
tool data), with what is not committed yet, and is red when the branch changes a rule (a row of the decisions ledger, a row
of the structure ledger, a choice of the blueprint, a block of the intake ledger retired, merged or
widened, or the tool stamp's version) and adds no entry on top of the page, naming the rules
changed; and when an entry the main branch has was changed or taken away. A main branch with no
release notes holds nothing yet: the branch that brings the page is the setup's or an upgrade's,
and writes its first entry. Outside git, nothing is compared. A file the base has that git cannot
read, as in a partial clone read with nothing fetched, is red with what git said, never taken as a
file the base does not have.

## Choose before make

The `ledger-shapes` row also holds the choice before making (spec 0015), with the check
`choose-first`. It reads what this branch adds against where it left the main branch, with what is
not committed yet, the way `owner-calls` does, and is red:

- for a component file of the repository's own that the branch adds, as `find` and `inventory`
  read the components, when no row of the intake ledger names it, no conform record holds it, no
  pinned source declares its folder, and the main branch's `before` names neither the file nor a
  component in it. An entry of `before` the branch writes itself lets nothing through: a file the
  branch adds did not come before; a file the branch moved passes where the main branch listed it;
- for a row made by hand that the branch writes, a need with no row at the base or with another
  source there, as written, when
  it lacks `searched` or `nearest`, or when `nearest` is neither `none` nor a name the
  repository's own store, a pinned catalog or the starter kit holds beside the block itself.

A second row for one need is red already, by the shape of the intake ledger. What the main branch
has is never held to it, so a repository green before it took this check stays green on its files
and rows; the inventory report still names a component no row records. Outside git nothing is
compared and the check says so; a repository with no commit yet is not compared either; a shallow
checkout fetches the main branch from the remote named origin, and is red when it cannot. An
intake ledger the base has that git cannot read, as in a partial clone read with nothing fetched,
is red with what git said, never taken as a ledger the base does not have.
`main` names the main branch where it has another name, and `intake` the ledger's path where it is
not the usual one.

## The icons the code uses

On a repository with a row of the kind `icon-set` in its sources ledger (spec 0017), the row
`icons` of the decision ledger points at that row and is held by the check `icon-set-use`. It is red:

- for a file of the folder of source the check names that imports an icon package the check
  carries, or a module under one, that no icon set row records;
- for a file that draws a screen (`.jsx`, `.tsx`, no part of the component library) and writes an
  svg element by hand;
- when the row the decision points at is no icon set row.

A file under the folder an icon set row records is the set itself, and is read by neither rule: an
icon the pinned set lacks is drawn there. Which packages are icon packages is the plugin's
list of icon packages, `references/icon-packages.json`, copied into the check when it is laid. The sizes and
stroke a row writes are held by no check. `icon-source` with no package or folder names the set
recommended: the one the code imports, else the one the starter kit's pieces import.

## The locked answers of a family's core

On a repository that declares its family (spec 0016), the `ledger-shapes` row also holds, with the
check `family-core`, the locked answers of the core it pinned, read from its copy in `design/core`.
It is red:

- when the copy differs from the hashes `design/sources/core.json` holds, or a part of it is
  missing or of a wrong or newer shape: pin the core again with `core --join`;
- for each locked answer that is a value (the source colour, how a record opens, the type scale,
  the widths) that the repository holds otherwise, in its blueprint, its token file or its widths,
  when the row of that answer in the decision ledger carries no exception against this pin (`kept
against the family core at <pin>: <why> (by <name> on <day>)`). A colour is compared by its
  hexadecimal value, whatever the notation.

A default of the core never makes it red, nor does a rule, whose words are not compared, nor an
answer the repository holds no value for. The check is laid only on a repository that declares a
family: by `core --join` where the repository's tool knows it, by adopting and the guide, and by
`upgrade`; a repository that stands alone has nothing of it. `core --leave` takes it off again,
with the declaration and the copy: the gate of a repository that left its family reads no core.

## The floating parts of an outside item

The `ledger-shapes` row holds, with the check `floating-parts`, that a browser test opens the
floating parts of every item of an outside source (spec 0015, item 11.7). The check of the tool
step is red when a conform record is there and `tests/e2e/floating-parts.spec.ts` is missing or
does not call the check; the browser test itself runs with the repository's browser checks. The
guide and `adopt` write the test where the repository lists the adapter's test browser and has
none; `upgrade` writes it too, and never over one.

The test opens each screen that uses an item: the screens the change map reaches from a file of
its conform record, or every screen when the map cannot trace one. A file no screen imports
reaches none. On each, at the widest width the repository lists, it presses each control that says it
opens a floating part (`aria-haspopup`, or `aria-expanded="false"`) on the screen as it stands, one
level only, the screen loaded afresh before each. A link is not followed, a form's submit button is
not pressed, a disabled control is not pressed; each is said. With the part open:

- every element just opened whose role is `dialog`, `alertdialog`, `menu` or `listbox` has an
  accessible name: held by this check, whatever the repository's own check runs;
- the item's own text: a string written in a file of the record (a string literal, a fixed part of
  a template string, the words between two tags), trimmed, with two letters in a row, and not a
  class list, key or path (no space, and `-`, `_`, `/`, `.` or `:` between two letters), that stands
  as whole words in the text of the screen (what is shown, what a live region says, the names and
  descriptions written on shown elements) and that the repository's words table holds neither whole
  nor as whole words of an entry, is red when it is two words or more; a one-word string is red only
  on a line where a string of two words or more of its own file is red too, so a row of data that
  holds a short word of the item is not (limit `item-text-one-word-alone`). One line per line of the
  screen, naming each string and its file. The words table is the files the tool data names under `words`, or else the file the source
  of the row `labels`, `copy-content` or `terms` begins with;
- the repository's own accessibility check runs as the repository configured it, read from the
  calls between the builder and its run in each browser test a row of the decisions ledger names as
  its evidence. A repository with none has the first two held all the same, and the test says its
  check does not run. A configuration written otherwise than as plain values is red, saying so.

A control that opens nothing on a click or on the down arrow is red. What a part opens inside
itself is not opened (limit `item-popups-one-level`).

## Which screens a change reaches

`node tools/design-assembly/affected.mjs`, or `make design-affected`, says which screens a change
reaches, and at which widths each is checked: test impact analysis. It only reads. It does not
change how a repository runs its tests; a repository's own runner may take the pattern it gives.

- The change is what differs from where the branch left the main one, what is not committed yet,
  and what git does not know yet; `--base REF` measures from elsewhere, and `--files` names the
  files instead, with no git needed.
- A screen is drawn from its page and from every file its page imports, however far. The page is
  the module the code that lists the screens loads at its route; where the folders of the source
  are the screens, the routes adapter finds the page at the route and the files that wrap it.
- Code the server runs on its own, which the routes adapter names (a route handler, the
  middleware), may change any screen that calls it while it runs, which no import shows: a changed
  file it reaches asks for the whole suite, even when a page imports it too.
- Imports are read as the build reads them: `from`, `import`, `import()` and `require()`, the
  aliases of the repository's TypeScript settings beside `@/`, a name ending `.js` for the `.ts`
  file it is built from, and a data file or a stylesheet a module imports. An import of the
  repository's own that names no file, or whose name is built while the code runs, cannot be
  followed: while a screen has one, every change of code asks for the whole suite.
- A screen's own file of a ledger kept as fragments reaches that screen alone.
- Whatever cannot be traced asks for the whole suite, with why: the stylesheet the tool data
  names, a file the tool data names global, the ledger of screens as one file or the part every
  screen shares, a file of no screen, and any code file while a screen's page cannot be found. A
  repository with no ledger of screens runs everything for any change.
- The tool data names the files that reach every screen and the files that reach none, as globs:
  `"affected": { "global": [...], "none": [...] }`. The guide and adopting keep it as it is. A
  file a screen imports is that screen's whatever `none` says.
- A screen is checked at the widths of `design/screen-sizes.json`, or at its own `sizes`.
- For a person: one line per screen, with the files that reach it, or why everything runs. With
  `--json`: `base`, `changed`, `all`, `why` (each with `file` and `reason`), `screens` (each with
  `id`, `route`, `sizes` and `why`), `unmapped`, and `grep`, a pattern that picks the tests whose
  names hold one of the routes. Tests that name no screen are the runner's to keep.
- Where the owner chose a plug from outside at a socket a builder meets (spec 0032, criterion 14),
  the answer with `--json` adds `plug_pairs`: each screen whose row of the ledger of screens the
  branch adds or changes, with each plug the gate will ask it to declare, as `screen`, `socket`,
  `plug`, `row` (`decision:plug-<socket>`) and `declared` (a list of the branch for the screen has
  a choice resting on that row). It is read the way the gate reads it (`plug-pairs.mjs`), so the
  pairs not declared are the ones the gate names. Where the branch cannot be compared as the gate
  compares it (a shallow checkout: this command fetches nothing; or git cannot say), `plug_pairs` is
  null and `plug_pairs_problem` says why. A repository that chose no plug from outside, or a decision
  ledger that cannot be read, gets the answer it got before.
- It ends with 0 with an answer, and with 2 on a wrong call or a repository it cannot read.

## The facts of the screens a feature touches

`node tools/design-assembly/screen-facts.mjs`, or `make design-screen-facts`, prints the screens a
feature touches, for a tool that reads them instead of having them declared again, such as an
acceptance kit. It only reads, and it is called as the affected command is.

- `--screens` names the screens by id or by route, repeated or split by commas: `make
design-screen-facts SCREENS=a,b`. Without it, every screen of the ledger.
- The ledger is read through the one reader every tool uses: one file, or one file per screen. A
  ledger that spells the keys of the contract its own way says so under `keys`, or the call says
  it with `--keys entry=…,actions=…`.
- What a screen must have is the state table's `required`, and nothing for a screen whose route the
  table excuses. Who holds an action is read from `ontology/actions.yaml` and
  `ontology/roles.yaml`, a role holding what the roles it inherits from hold.
- With `--json`: `ledger` (the file or the folder read), `states_table` (or null when there is
  none), `unknown` (the names asked for that the ledger does not have), `keys_not_found` and
  `screens`, each with
  `id`, `route`, `title`, `family`, `status`, `states` (as the ledger lists them), `must_have`
  (null without a state table), `exempt` (the reason, or null), `entry` (`action` and `roles`; an
  action of null opens for every role; null when the ledger says nothing of it) and `actions` (each
  with `name` and `roles`). A list of roles is null when the repository declares no actions, and
  empty when no role holds the action.
- `keys_not_found` names each key of the contract, `entry` or `actions`, that no screen of the
  ledger carries as the reader spells it, with `key` and `looked_for`. A ledger that spells its keys
  its own way and says so nowhere the reader looks reads as one whose screens have none: then each
  `actions` is null, not empty, so a caller can tell "not found" from "no button". The answer still
  ends with 0, its ids, routes and states being read; a ledger where some screens carry the key and
  others do not is not this case.
- `plugs` (spec 0032) says, for the loop, each plug from outside the owner chose at a socket a
  builder meets: `version` of the part's shape, `review` (the `plugin` and `command` that hand the
  eyes their pictures), `chosen`, sorted by socket then plug, each with `socket`, `plug`, `acts_as`
  (its roles there: `composer`, `eye`), `kind`, `call` (the name a session calls it by, as
  `plugin:skill`), `provided_by` (`plugin@marketplace`, or null), `row` (`decision:plug-<socket>`)
  and `says`, the sentence the rules page prints for it; and `unread`, each row that names no plug
  the tools know, with `row` and `why` (a plug the tools do not know is there too, and the gate still asks for its line). It is read from the decision ledger and the installed table
  of the plugs from outside, with no plugin on the machine; the plugin's own plugs and `none` are
  not in it. A row that cannot be read changes neither the screens nor the exit; a repository that
  chose no plug from outside gets an empty part. The text for a person leaves it out.
- It ends with 0 with every screen asked for, and with 1 when a screen asked for is not in the
  ledger; the answer is printed on both, `unknown` naming what the ledger lacks. A repository with
  no state table ends with 0, each `must_have` null. It ends with 2, and prints nothing on its
  standard output, on a wrong call or a repository it cannot read.

## Every place that draws a template

`node tools/design-assembly/template-uses.mjs`, or `make design-template-uses`, says, for each
template a page of a screen kind names, every place of the source that draws it, and what the
places do not pass alike (spec 0038, slice 1). It only reads and keeps no file. It is for a person
about to change a template or one of its places, and for a tool that asks which places a change
must reach, such as an acceptance kit; the command itself turns nothing red.

- The unit is the template, not the kind. A template is the component a page names at `khuon.ten`,
  and its file is found through the import the page writes at `khuon.nhap`, through the files that
  only hand it on (`export { X } from`, `export * from`); a page that writes no import that reads
  gets the one file of the source that declares and exports the name. Two pages that name one
  template are one template.
- A place is one drawing of the template in one file, under whatever name the file imports it by,
  whether or not a page of a kind lists the file. Two drawings in one file are two places. Many
  screens drawn through one wrapping file are one place. A file of tests or of a component
  workbench (`.test.`, `.spec.`, `.stories.`, `__tests__/`) is no place.
- A prop's value is kept where it is written out: a string, a number, `true`, `false`, `null`, and
  a prop with no value, which is `true`. Anything computed is `given`. A place that spreads an
  object may pass more than is listed, and says so; what it writes before the object is `given`
  too, since the object may replace it. `key` and `ref` are not the template's.
- The words a screen shows are not code: a quote, a bracket or a slash in them opens nothing. A
  bracket of a tag that is never closed is said the way a spread object is: more may be passed.
- A screen reaches a place when its imports do, as the reach command reads them: where a file
  hands many modules on, more screens reach a place than draw it.
- With `--files a,b` or `--base REF` it answers for the templates the change touches: the
  template's file, a file it loads from its own folder, or a file of a place. It answers one place
  at a time even where the reach command says run everything. With `--base` it also says the props
  one place passes that no place passed at that commit.
- For a person: one block per template, one line per place, then the props not passed alike and
  the props every place computes. With `--json`: `version`, `base`, `changed`, `screens_known`,
  `not_found` and `templates`, each with `name`, `kinds`, `file`, `touched_by`, `uses` (each with
  `file`, `render`, `screens`, `props` and `spread`), `differs`, `unread` and `new_single_use`. The
  shape is a seam of the contract, version 1 (`contract.md`).
- It ends with 0 with an answer, and with 2 on a wrong call or a repository it cannot read.

## What a template decides, held at every place

A page of a kind of screen may say what its template decides of its own props, under `khuon.props`
(spec 0038, slice 2; the keys are in `contract.md`):

```yaml
khuon:
  ten: Table
  nhap: "@/components/table"
  props:
    content: [title, rows]
    same:
      - density
      - { name: storageKey, value: own }
      - name: resizable
        except:
          - { file: src/lists/Returns.tsx, why: the returns list is printed }
```

The `ledger-shapes` row holds it with the check `template-use`, which adopt, the guide and upgrade
lay on every repository. It reads the places as the command above does, straight from the source,
and keeps no file. On a page that declares `props` it is red, naming the place and the prop:

- where a prop of `same` is passed at one place and not at another, or is written out with two
  values; with `value: own`, where a place does not pass it at all;
- where a place passes a prop that is in neither group: a new prop of a template is a decision about
  every place that draws it;
- where the declaration is not whole: a name twice or in both groups, an exception that names a file
  which draws no such template, a prop the template surely does not take, two pages that declare for
  one template, or a template whose file is not found.

A value that is computed or written before an object the place spreads, and a prop missing at a
place that spreads one, cannot be read: the gate says so and does not count the prop as held. An exception whose place no longer differs is said,
not red. Every place counts, whether or not a page lists its file, a prototype included. A page that
declares nothing is not compared, and where no page declares anything no source is read, so bringing
the check in turns nothing red.

What a branch lets go of a page is the owner's: the wall `owner-calls` holds it (below, "Questions
only the owner answers").

## Where a rule applies, and how far its check reaches

A row whose check is a test of the repository's own says that the test exists, not how much of the
product it looks at. A row may say where it applies, under `applies_to` (spec 0038, slice 3; the
words are in `contract.md`), and the tool then says how many of those places the check reaches:

```yaml
- id: submit-says-why
  layer: patterns
  kind: closed
  source: "a submit button is never held for a missing field"
  check: "test:tests/submit.test.tsx"
  applies_to: "Button disabled, block:FormDialog"
```

A place is a file of the source that draws the component so; tests, workbench files, the component's
own file and the component library are none. A place is reached in one of five ways: the test imports
the file, through whatever it imports; the test reads the source as text, by a folder, a pattern or
a file it names; the check is a lint rule; the item is a `block:` and the test tries that
component; or the row states a size under `measures`, its check is the browser test that measures,
and a screen that test opens is drawn from the file. A rule only a person judges lists its places too, and none is reached. A rule this tool
holds itself is not counted.

`node tools/design-assembly/rule-places.mjs`, or `make design-rule-places`, prints every place of
every such rule. With `--base REF` it also says what the branch does: the places it adds that nothing
reaches, a new rule that says nothing of where it applies, and each place it lets off, owes or
leaves to a block. With `--json`: `version`, `base`, `rules` (each with `id`, `check`, `scope`,
`total`, `kept`, `places` (each with `file` and `by`), `open`, `unread`, `let_off`, `owed` and
`stale`), `problems`, `own`, `measured`, `sizes` and `branch` (`new_rules`, `new_open`, `no_scope`,
`let_off`, `owed`, `blocks`, `measured` and `sizes`); `contract.md` says each. It ends with 0 with an answer, and with 2 on a wrong call or a
repository it cannot read.

The `ledger-shapes` row reads it with the check `rule-places`, which adopt, the guide and upgrade lay
on every repository. The gate prints one line for each rule with a place not reached: «6 of 7
places», and the files. It is **not red** for them. On the repository this was tried on, at most 23 of
85 places not reached broke their rule (decision 0202), so a red gate would have been wrong nearly three times in four. It is red only for what is written wrong: an `applies_to` that does not read or
names a component no file knows, a place let off with no reason, a place owed with no item of work,
a file named twice. A repository whose rows say nothing has no source read for this and no line more.

- A place that must not keep the rule goes under `except` of `design/rule-places.json` with `why`, and
  one that breaks it today goes under `debt` with the `item` of work that pays it. The machine writes
  both. The owner is not asked for each: `--base` lists them for the card the owner signs anyway.
- `check.mjs --rate` says the count beside each claimed row, and the audit counts the rules reached at
  every place, at only some, and judged by a person, apart.
- Write the scope as narrow as the rule: `Button disabled` for a rule on held buttons, not `Button`.
  A surface that came after the rule counts only once the row names it.

## What one place measures on every screen

A button 32px high is wrong on no screen by itself. It is wrong beside the screens where the same
button is 28px. The browser test `tests/e2e/measured-places.spec.ts` sets the screens side by side
(spec 0039, slice 1): it opens every state of every screen at every width of
`design/screen-sizes.json`, reads every button, field and heading, and prints each place that
measures differently on two screens, one line a place however many widths and measures differ:

```text
measured-places: 54 places compared between screens, 1 measuring differently; 61 more on one screen only
measured-places: measured 20 of 21 states of the screens
measured-places: not measured: /orders/:id, as it opens: the route has a part to fill in: list one address of it in addresses of the screen order
measured-places: differs: page/page-header/button: height 28px at /orders, /people, 32px at /fees (on a screen 1440px, 320px wide); also font, padding
```

It **tells, and is never red** for a difference no rule speaks of: nothing says which of the two
sizes is right until the decision ledger does. Once a row does, a screen that departs is **red**
(spec 0039, slice 2; decision 0205):

```yaml
- id: header-button-size
  check: "e2e:tests/e2e/measured-places.spec.ts"
  measures: "page/page-header/button height=28 radius=6, page/item/icon-button height=28|44"
```

```text
measured-places: header-button-size: page/page-header/button has height 28px on 2 of 3 screens
measured-places: breaks header-button-size: page/page-header/button is to have height 28px, and has 32px at /fees (on a screen 1440px, 320px wide)
```

- **Copy the place from the line the test prints.** Name `decision:<id>` in the test file, as every
  test a row points at does. What a row can state is `height`, `width` of a button with a picture
  only, `font`, `weight`, `radius` and `gap`; `|` allows a second size, for two things that stand in
  one block or a taller button for the thumb. A size counts for every width.
- **A stated size is held on one screen as on many**, and where every screen is wrong alike. It is
  not told as a difference a second time.
- **A screen let off or owed** under `measured` of `design/rule-places.json` is not red, and the
  owner's card lists the entry. So does a size a branch states or changes.
- **A place no screen was seen to draw** is said, `cannot tell`, and is not red. The gate says, and
  is not red, where a row states a size and no browser test of the repository measures.

The test also fails where `measures` of a row or `measured` of `design/rule-places.json` does not
read.

- **The place is told by the machine**: the kind of surface (`page`, `record`, `layer`), the nearest
  block around the element that has a name (`data-slot`), and the kind of element. With no named
  block, the region of the page (`header`, `main`, `dialog`) stands for it. A block that is,
  on no screen, the nearest one to hold two things is a wrapper and names no place; a block around
  the whole page is its frame and names none either.
- **What is compared** is the shape: height, letter size and weight, corner radius, padding, the gap
  between picture and words, and the width of a button with a picture only. More than 1px apart is a
  difference. Colour, border and the distance to an edge are not compared.
- **Two sizes drawn together are two things.** Where one state shows both, on two screens or more,
  they are two things in one block, such as the titles of a table's columns and the button of its
  filter, and neither is set against the other. Two sizes that only ever stand in two states, or
  together on one screen alone, are told.
- **The corner of a joined group** is read by its roundest corner: the corners between two buttons
  that touch are square, and a button with none but those is not asked for its corners.
- **Before it reads**, nothing has focus and the pointer is away; a button whose layer is open is
  left out. The height of text on two lines, and of a field that grows, is left out too.
- **The addresses come from the ledger of screens**: one the list of states leaves out is opened as
  it first shows. What could not be opened is named with why, and the count says how many were.
- **A screen that is meant to differ** goes under `measured.except` of `design/rule-places.json` with
  `place`, `at` and `why`, and one that owes the change under `measured.debt` with the `item` of work
  that pays it; `widths` keeps an entry to those widths. The machine writes both, the
  `rule-places` command with `--base` lists them for the card the owner signs anyway, and an entry
  nothing needs any more is named by the test.

The guide writes the test beside the test of the pages, and `upgrade` writes it where the repository
lists how its states are reached (`tests/e2e/routes.ts`) and has no such test; never over one. A
repository that opens its screens its own way copies
`templates/owned/measured-places.spec.ts.template` and gives each state a function:

```ts
measurePlaces(page, [{ title: "/orders empty", url: "/orders", open: (page) => openEmpty(page) }]);
```

What the comparison cannot see is in `limits.json` (`measured-places-*`).

## Kinds of screen

A screen is of one kind: a list, a record, a form. A kind has one page under `design/patterns`,
in the format the acceptance kit reads, so one page serves both tools. The front matter keys are
the kit's own. This tool reads five of them:

| Key                 | What it says                                                    |
| ------------------- | --------------------------------------------------------------- |
| `nhom`              | The kind's name, equal to the file name                         |
| `nhan_viec`         | The main task of a person on a screen of this kind              |
| `nhan_dien`         | Globs of the source files that draw a screen of this kind       |
| `mau_dang_chay.tep` | The source file of the kind's reference screen                  |
| `ngoai_le`          | Files left out; one with no `khoi` key is no longer of the kind |

A page that both tools read, for a kind named `list`, in `design/patterns/list.md`:

```markdown
---
nhom: list
doi_tuong: A screen that shows many items of one type in a table.
khuon:
  ten: Table
  nhap: "@/components/ui/table"
nhan_dien:
  - "src/lists/**/*.tsx"
mau_dang_chay:
  tep: src/lists/Orders.tsx
khe_bat_buoc: []
cam_ngoai_khuon: []
ngoai_le: []
nhan_viec: Find one order, then open it or cancel it
---

## Main task

## Order of the parts

## Words

## When to use, and when not
```

The other keys (`doi_tuong`, `khuon`, `khe_bat_buoc`, `cam_ngoai_khuon`) are the acceptance
kit's: what the kind is, the component its screens are built from, the parts that component must
be given, and the components a screen of the kind must not use directly. This tool does not read
them, except the template's machine-read part kept inside `khuon` (`modes`, `slots`, below); keep
them so the kit accepts the page. An entry of `ngoai_le` is `{ tep: <file>, ly_do: <why> }`.

The machine-read part, optional, for a template that opens in two modes and has two slots:

```yaml
khuon:
  ten: RecordPanel
  nhap: "@/components/record-panel"
  modes: [read, edit]
  slots:
    - name: header
      place: top
      files: ["src/records/RecordHeader.tsx"]
    - name: body
      place: main
      files: ["src/records/*Fields.tsx"]
```

The body is for people and for the agent that builds the next screen: the main task, the order of
the parts, how the words are written, when to use the kind and when not.

- **`page-layouts`.** Every screen of the registry is of exactly one kind: the file its `load`
  imports matches the globs of one page. Each page names the kind as its file does, a main task
  and its files. Where the page declares the template's machine-read part (`khuon.modes`,
  `khuon.slots`, in `contract.md`), it also fails:
  - where a screen of the kind builds a part outside the slots. A part is a file that draws
    (`.tsx`, `.jsx`) which the screen's file loads by a path from its own folder (`./`); it is
    inside a slot when the globs of a slot match it. What the screen loads through the alias or from
    a folder above (the frame, shared components, words) is not a part, and neither are the parts
    of its parts;
  - where a row of the structure ledger opens the template (`pattern`) in a `mode` the page does
    not declare, or names a slot (`pattern: name#slot`) the page does not have;
  - where a mode is not `read`, `edit` or `draft`, a slot has no name or the same name twice, a
    slot names no file, or the page declares `modes` or `slots` with none in the list (an empty
    list is read as not declared, so it fails once, on the page).

  A page that declares no slots measures no part and no `#slot`; one that declares no modes
  measures no mode. Each sentence names the screen or the row, and the template.

- **`reference-implementation`.** The file each page names is the file of a listed screen, of
  that kind, and that screen declares every required state. A screen the floor shipped as its
  sample counts while it is the only one; once the product has a screen of that kind, name one of
  the product's.
- **`primary-task`.** Recorded once the pages name it, as a person's call that nobody has
  confirmed. The order of the parts and what the words say are a person's rows to add.

The scripts never write a page: what a kind is for is decided with the person.

## References for a kind of screen

The plugin's plug at the reference socket (spec 0035). An agent gathers references for one kind of
screen, by the skill `references`, and writes what it found to `design/references/<kind>.json`:
the question of the kind, the question each kind of source answers (`asked`), every item with its
kind of source (`product`, `research`, `kit`, `library`, `users`), its `origin`, where it is, the
day and what it shows, and the points the items show. `scripts/references.mjs --kind <kind>`
reads it, calls no model and fetches nothing:

- The record is refused, with 2 and nothing written, where a field is missing, a kind of source is
  unknown, an id repeats, a point names no item there is, a kind of source used answers no question
  of its own, a product says no `access`, or a picture lies outside `design/references/<kind>/`, is
  not on disk or shows what is behind the person's own sign-in (`own-account`).
- The gathering is wide with three kinds or more of `product`, `research`, `kit` and `users`; a
  `library` only adds to them. A narrow one ends the call with 1 and names the kinds it lacks.
- A point is a shared pattern when its items come from two origins or more, compared without case;
  from one origin it is an idea, kept apart and never asked.
- A shared pattern says where it stands against `design/patterns/<kind>.md`: `matches` and
  `contradicts` name a line and its words, and the words must still be at that line, or the record
  is refused until it is sorted again; `missing` names none. `contradicts` and `missing` carry what
  the agent recommends and why.
- `--write` writes the reference sheet, `design/references/<kind>.md`, and puts each `contradicts`
  and `missing` shared pattern on the waiting list as an easy question, `reference-<kind>-<point>`,
  through the decision sheet's own code, as `review --queue` does. A question asked before writes
  nothing new; an answered one is named with its answer, for the agent to carry to the page. Where
  the repository has no page of the kind nothing is asked point by point: a new page is the owner's
  call, `decide --ask --item pattern:<kind>`.
- It never writes the page of the kind or the sources ledger. The gate of the repository does not
  read the record (limit `references-record-not-held-by-the-gate`).

## What a screen shows, and which buttons it offers to whom

A screen of `design/screens.yaml` may say what it shows (`shows`, entities of the repository's
`ontology/`), the action a role must hold to open it (`entry`, null for every role) and the
actions it has buttons for (`actions`). Who sees a button is worked out, never declared: the roles
that open the screen and may run its action. Once a screen says any of this and the repository
declares actions, the row `screen-actions` is held by the tool. It fails:

- where an action of `ontology/actions.yaml` is offered on no screen to a role that may run it. A
  query action counts as offered where its entity is shown, also through an entity that lives by
  it (`lifecycle: { via: … }`). An action that has no screen is listed under `no_screen`, as
  `{ later: <where> }` or `{ never: <reason>, decided_by: <the person> }`;
- where a screen shows an entity to a role that opens it and holds no query action of that
  entity. An entity with no query action at all fails unless its file says `lifecycle.query`
  `later`; `never` fails too, since the screen shows it;
- where a button is one no role that opens its screen may run.

What the model plans `later`, an action only a planned screen offers, and a button whose action
the model marks `status: planned` are listed on every run, without failing. The model's
`lifecycle:` block is read when present, and a repository without one is checked the same way.
Every name comes from the repository being checked: the plugin keeps no vocabulary of its own. A
repository that already spells these keys its own way names them under `keys`.

Not checked here: where a button sits on the screen; that a role without the right does not see it
while the screen runs, which the browser test by role checks where the repository has it (below);
which attributes an update changes; the difference between a right over one's own records and over
every record.

## Is it covered: the structure ledger

The structure ledger, `design/structure.yaml` or the folder `design/structure` (`contract.md`), says
for each entity and task the surface it happens on and its mode. The row `structure-coverage` reads
it against the ledger of screens and `ontology/actions.yaml`: a screen carries each entity and task
of the actions it opens with (`entry`) and offers (`actions`), the kind of each action giving the
task. It fails, naming the entity, the task and the screens, where a pair has no row, where a row
has no `surface` or no `mode`, and where a value is not one of the contract's lists. A task the
entity's `lifecycle` says is `never` or `later` needs no row; an entity that lives by another
(`via`) has `in-parent` for its surface when its row names none. A row no screen carries is held
the same way.

A repository with screens and no `ontology/actions.yaml` has nothing that says which pairs its
screens carry. The row then says once, without failing, "no object × task source", reads the rows
written by hand and fails on those the same way; the audit counts such a repository as not covered
for the structure tier (`structure.covered`), whatever its rows say.

The row `one-save-per-entity` (kind `structure-save`) reads the same ledger alone: no entity names
both `whole` and `part` for its `save` (spec 0021, candidate 2). `with-parent` may stand beside one
other way: a child made inside its parent may be edited on a surface of its own. It fails with one
line naming each entity that saves two ways, each value with the tasks that name it, as in `two ways
to save: Order saves "whole" for create and "part" for edit; keep one`. A row with no `save`, or with
no `entity` (the shape and `structure-coverage` name it), never clashes. A part of the ledger that
cannot be read is named first (`the structure ledger cannot be read whole: …`), since its rows are not
read. Adopt and the guide lay it wherever the ledger was born, screens or not, and only where it
holds today; a clash or a fault is said under `failing`, so adopting or upgrading never turns a gate
red.

Not checked here: whether a surface fits its task; the template a row names. That the built screen
opens a task on the dialog or the panel its row says is read in a browser, by the test of the
structure rules below, where a button on the screen opens the task.

## Structure first: what a branch adds

The row `structure-first` (kind `structure-first`, the file `structure-first.mjs`) holds the
structure tier before anything is built, whether or not the repository has a structure ledger. It
reads what this branch adds against where it left the main branch, with what is not committed yet,
the way `owner-calls` and `choose-first` do (a main branch of another name is named with
`"main": "<name>"`; the gate takes the first `main` of any check of the tool data), and is red:

- for a screen the branch adds to the ledger of screens, on each entity and task that screen
  carries through what it opens with (`entry`) and offers (`actions`);
- for an action the branch adds to a screen's row, on the entity and task of that action;
- for an action of the domain model new to its entity and task (a name new to
  `ontology/actions.yaml`, one moved to another entity or kind, or a name new to a cell of an
  entity's block), or whose `inputs` change, on its entity and task, whether or not a screen offers
  it yet; an edit of its roles, its states or its words asks nothing,

where the structure ledger has no row for that entity and task with a `surface` and a `mode` from
the contract's lists: the ledger is not there, it lacks the row, or the row lacks one of the two.
The pairs are read as `structure-facts.mjs` reads them: the kind of an action gives its task, a
cell of the entity's block that says `never` or `later` gives no pair, and an entity that lives by
another has `in-parent` for its surface when its row names none. A repository that spells those
keys its own way writes them under `keys` on the check, as it gives them to `--keys`. The line
names each pair, the screens that carry it, what the branch did and what the ledger lacks, then
says once what to do, as in `not decided before it is built: Item × create on reference (this
branch changes the action createItem): there is no design/structure.yaml; put the question
structure-facts.mjs gives for the pair to the owner and write the answer with structure-record.mjs;
an agent never writes or infers the owner's words`.

A pair with no row of its own is answered by the repository's row of its task (`entity: "*"`,
spec 0023), as `structure-coverage` reads it; a part that lives by another and a command keep to
rows of their own. Where that row is settled the pair is decided and the row is green. Where its
`decided` still says `waiting:<id>`, the gate is red once, on the branch that brings the question
in (the main branch has no row for every entity waiting on that id): one line, `waits on the
owner: ...`, naming the pairs and the question. A later branch whose pairs only such a row answers
is green and says, in one note for each question, `waiting: ... follow the repository's layout
question <id>, which waits on the owner`. This holds beside `structure-coverage` too: that row is
green on a waiting row, so the question is said here, once, never left to it. A ledger of version
1 has no such rows and reads as before.

A branch that changes none of the three is green, and so is the main branch: what it already has
is not held to this row. Outside git, with no commit yet, and on a branch that brings the ledger of
screens itself (the main branch has none), nothing is compared and the row says so without failing.
With git there and no main branch to compare with, it is red and says how to name or fetch one, as
its sisters do.

Beside `structure-coverage`: that row holds the whole ledger once it exists, every pair a screen
carries on any branch. Where the gate has it, `structure-first` leaves those pairs to it, so one
missing row is said once, in that row's voice. `structure-first` then speaks only for what that row
does not see: a repository whose structure ledger is not born or whose `structure-coverage` is not
laid, and an action the branch adds that no screen offers yet. A table of actions that cannot be
read, on the branch or on the main branch, is red with the file named, never read as adding nothing.

The guide and adopt lay it wherever the repository has a ledger of screens, with or without a
structure ledger, and only where it holds as the repository stands: on a branch that already added
a screen or an action nobody decided, it is said under `failing` and not laid. An upgrade lays
nothing, so no repository turns red by upgrading.

Not checked here: that the words of a row are the owner's (a row written by hand passes); a change
to a screen's row other than a new action (a new `shows`, another route); a change to an entity's
fields that changes no action; a pair the main branch already carries with no row, which only
`structure-coverage` holds, once the ledger exists.

## Structure rules in a browser

Five standard decisions of the structure tier are read in a browser, by a test the plugin owns,
`tests/e2e/structure-rules.spec.ts`: two lines that call the plugin's tool
(`structure-rules.mjs`, through `adapters/playwright-structure-rules.mjs`), so the rules change with
the tool when a repository upgrades while the file stays as it was written. The test names each
decision it holds as `decision:<id>`. It opens each built screen of the ledger of screens as it
first shows, and then presses the button that opens each task whose row puts it on a dialog or a
panel, on the screen opened afresh for each press.

- **The surface a row says** (no decision of its own: the structure ledger's row holds it, spec
  0024, answer 5a). For each entity and task the structure ledger decides on a `dialog` or a
  `panel`, with an `entry` of `screen` or `frame` or none said, the test presses the screen's first
  visible control marked with one of the task's actions and reads what opens. It fails, naming the
  screen, the button, its action, what opened and the row, where a dialog opens for a row that says
  `panel`, or a panel for a row that says `dialog`. A press that opens neither, or that cannot be
  made, is said beside the result and is not red: the task may open a page or happen in place. A
  row whose entry is only `command` or `parent` is not pressed. The press runs the real button, so
  a task that acts in place (a remove) acts on the data the test opened the screen with, and what
  it does there is only said beside the result. A dialog or panel kept in the page hidden, and shown
  by the press, counts as opened by it.
- **The surface of viewing a record** (spec 0027). Where the structure ledger's row for viewing a
  record (`view`, for every entity, or one for each entity that agree) puts it on a `dialog` or a
  `panel`, the test presses the first row of each list screen, as a person opens a record, and
  reads what opens: a dialog for a row that says `panel`, or a panel for a row that says `dialog`,
  fails, naming the screen and the row. A screen with no row to press is said beside the result
  and is not red.

- **The verb of a task** (`button-verbs-by-task`, after SAP Fiori and Carbon). The button that
  opens create, attach or edit and the button that commits it take the verb of their own task. The
  test reads the name a person sees on each control marked with an action (`data-model-action`), and
  the task of that action from the structure ledger's row that lists it. The verb is the first word
  of the name that holds a letter or a digit; the name is the control's `aria-label`, else its text
  without icons. An action two rows list under two tasks is named and not read. It fails, naming
  the screen, the surface and both buttons, where a button of one of
  the three tasks begins with the word a button of another begins with: «Add» for a new record and
  «Add» for attaching one that exists, or «Save» for committing a create and an edit. No list of
  verbs is kept: the verbs are the repository's own, in its own language, and only their clash is
  red.
- **The way back** (`way-back`, after Shopify). An open dialog or panel (an `aside` or
  `complementary` region with a name), as the screen first shows or as a press of a task's button
  opens it, shows a way to close it. The test fails, naming the screen and
  the surface, where none of its own visible controls that run no action is marked `data-close`,
  says close, cancel, back or dismiss in its name, or is drawn as an icon alone with a name. A
  control named in another language is marked or drawn as an icon.

- **Errors after input** (`errors-after-input`, after Carbon). No field is marked wrong
  (`aria-invalid="true"`), and no form shows an alert (`role="alert"`), as a screen first shows: an
  error waits until the person typed in the field and left it, or sent the form. It fails naming the
  screen, the surface and the field or the message. An edit form opened with stored data the server
  found wrong is a known false red (limit `form-errors-stored-data-false-red`).
- **The button that sends a form can be pressed** (`submit-not-disabled`, after GOV.UK; Carbon
  allows disabling it on a short form sent to a server). The button that sends a form is its last
  submit button, inside it or joined to it by the `form` attribute, as in a dialog's footer; a form
  sent by GET or marked `role="search"` is a search or filter bar and is not read. That button is
  neither disabled (a disabled fieldset counts) nor `aria-disabled="true"` as the screen first shows. It fails naming the screen, the
  surface and the button.
- **The commit button's place by container** (`commit-place-by-container`, after Carbon and GOV.UK).
  The blueprint's patterns layer says, for a page, a dialog and a panel (`commit_on_page`,
  `commit_in_dialog`, `commit_in_panel`), whether the button that sends a form sits at the `start`
  of the form, at its `end` or across it (`full`, nine tenths of its width or more). The start is the
  side the form's writing starts on (the right in a right-to-left form), and a side counts only when
  its margin is smaller than the other's by 4px or a twentieth of the form, whichever is larger, so a
  button in the middle has no place and is not judged; `any`, the value
  of a blueprint that does not name it, holds no place. It fails naming the screen, the container,
  the button, where it sits and what was chosen.
- **The layout of a form's fields** (`form-field-layout`, after Carbon and GOV.UK, read at their
  text-input pages). The blueprint's patterns layer says how many columns a form's fields stand in
  (`form_columns`: `one`, or `two-from-wide`, two only from 1024px), where a field's label sits
  (`form_labels`: `above` everywhere, or `beside-in-panel`, beside it only in a panel), and where a
  field's help goes (`field_hints`: `beneath`, text beneath its label, so no field carries
  placeholder text). The fields are the form's own and those joined to it by the `form` attribute, on
  the screen and outside `inert` or `aria-hidden`. The columns are the most fields side by side in one
  row, the parts of one fieldset (a date in three parts) counting as one; whether a screen is wide is
  read at the width the test opens it at. A label is above when it ends before its field starts and
  overlaps it from side to side, beside when they share a row; a label too small to see, one that
  wraps its field, a checkbox or radio button, and a field without a `label` element are not read for
  it. `any` holds nothing. It fails naming the screen, the container, the field and what was chosen.

The guide installs the test with its code where the structure ledger, the ledger of screens and the
adapter's test browser are there, and lays one row per decision, each with the check
`structure-rules` (`test`, `decision`): the gate fails where the test is gone, does not name the
row's decision, or does not call the plugin's rules. The gate never starts a browser: the test runs
with the repository's browser checks. Adopting writes no test and holds a row only where the test
is there and names its decision, so a test copied before a decision was added holds only the ones it
names; status names the template for a repository that adopted. Upgrading never writes the test, so
no gate row turns red by upgrading; but the test calls the rules of the tool the repository copies,
so since plugin 0.117.0 a repository's own browser test presses each task's entry button and can go
red on structure rows it already had, where a screen opens the other surface.

Not checked: verbs across screens; a dialog or panel that opens after a press of a button marked
with no task's action, or of one inside a dialog or panel already open; the page of one record by
its own route, which the test does not open, having no record to open it with (limit
`structure-rules-record-pages-not-read`); a control of an action
that lacks its mark; whether the words are good ones; forms after the first show (limit
`form-rules-read-on-first-show`); how fields are marked optional or required (limit
`form-optional-marks-not-decided`); where a label sits (limit `form-labels-by-container-not-read`).

## What each role sees in a browser

A control that runs an action a screen's row lists in `actions` carries the action's name on itself,
`data-model-action="<action name>"`, wherever it is drawn: on a row, in the list behind a row's
actions button, in a dialog, on a toast. The rules page says so where the row `screen-actions` is
held and some screen declares a button. Where the repository also has the test browser of the
floor's browser checks and keeps its own file of ways in, `tests/e2e/roles.ts` (for each role of the
model, a function given the page that makes the browser that role and no other), the guide installs
`tests/e2e/screen-actions-seen.spec.ts`. It reads the gate's own table of screens by role
(`screen-actions-seen.mjs`, `walkPlanOf`), and for each built screen, each role of the model and the
narrowest and widest width, enters by the role's way in. A role that opens the screen walks every
state by the steps of the screen list; the test fails where it does not see, at least once in a
state it reached, a control marked with each button the table gives it; where the walk met a control
marked with an action outside them, a locked one included, in a state it reached or on the way to
one it did not reach; where a role that holds every action of the screen does not reach a state; and
where a role of the model has no way in. A role that may not open the screen goes to its route; the
test fails where, once the page settled and for two seconds after, a control marked with an action
of the screen or the words of its first state are there, or the page has not one main region and one
top heading. The guide never writes the file of ways in. Missing either, there is no row, and status
names what is missing. Adopting installs no test: for a repository that adopted, status names the
plugin's template to copy into place, and adopting then holds the row. A role that lacks an action
of the screen does not wait again for a control already found absent.

An action the model marks planned (`status: planned` in `ontology/actions.yaml`) may stand on a
screen's row before it is built, as a button the product shows as planned. The walking plan lists it
under `planned` and leaves it out of the role's `buttons`: no role is asked to see it, and a role
that holds every built action of the screen still reaches every state. A control marked with a
planned action is a problem wherever the walk meets it: the action is not built. Running the tool
alone prints each row's planned actions after its buttons.

A state is reached by the steps of `tests/e2e/routes.ts`, each one of `{ press: <button name> }`,
`{ fill: <field label>, text }`, or `{ cell: { row, column } }`. A cell step opens the cell of a
data grid, where a product offers an action only inside the cell's editor: the cell under the
column header named `column`, in the one row whose words hold `row`. Where the grid gives column
indexes (`aria-colindex`), the column is told by its index, and a row drawn in several containers
(`aria-rowindex`, a pinned column apart from the rest) is one row; else by the cell's place in the
header row. The cell opens with a double click; `open: "click"` or `open: "enter"` (a click, then
Enter) where the grid opens it so. Two rows that hold the words, or none, leave the cell not on the
page, and a role that lacks an action does not wait for it again, as for a button. A step of no kind
the test knows stops the state, named in the problem. The steps are taken by
`tools/design-assembly/adapters/playwright-steps.mjs`, whose type `SeenStep` a repository's own
type of step may name. What happens inside the editor after it opens (picking an option) is not a
step: the marks are read once the editor is open.

The row `screen-actions-seen` is held by the tool: the file of ways in is there, and the test is
there, names `decision:screen-actions-seen`, reads `walkPlanOf` and enters by that file. The tool
does not run the test. Not checked: what a role that may not open a screen is shown instead; the
frame's navigation; a control of an action that does not carry its mark. A repository whose model
has one role holds only the first half in its own make check.

The same test reads the state of the record each control sits on (item 17.4). Where the domain model
says in which states an action runs (its `states`, Repo Standards' record states), the walking plan
gives each screen the actions it offers that run only in some states, and every control marked with
one of them must sit inside an element marked `data-record-state="<state>"`, and must not be one a
person can press (shown, not disabled, not inside `aria-disabled`) on a record in another state.
Whether it is then hidden, locked alone or locked with a reason is the repository's answer to
`actions-follow-record-state`, not checked. A model that spells the block otherwise names the
spelling in the ledger of screens, `keys: {states: <spelling>}`.

The row `record-states` (kind `record-states`, the file `record-states.mjs`) holds what can be read
without a browser: the model declares record states; each row of the structure ledger in `draft`
mode names an entity whose model names its draft states (`states.draft`); and where a built screen
offers an action that runs only in some states, the browser test by role is there and calls
`recordStateProblems`. The guide and adopt lay it only where the model declares record states, and
only where it holds; else it is said under `failing`. An upgrade lays nothing. Not checked: a state
no record of the sample data is in, an action's state the entity never reaches, and a browser test
written before 0.97.0, which an upgrade does not rewrite.

## Screen sizes and the page checks

`design/screen-sizes.json` lists the widths, in CSS pixels, that every page is checked at. The
narrowest is 320 or less: WCAG 2.2 asks that a page works at 320 without scrolling in two
directions. A part that needs two dimensions, such as a table of data, scrolls inside itself. A
repository adds the widths its own layouts change at.

Where the floor's browser checks are installed, the guide writes the file with 320 and 1440, and
installs a browser test that reads it. For every state of every screen, at every width, that test
checks one main region and one top heading, no sideways scroll, and the automated accessibility
checks, that focus is not lost after an action, and that a row's actions are in view. It names
`decision:one-main-one-h1`, `decision:no-sideways-scroll`, `decision:wcag-aa`,
`decision:focus-after-action` and `decision:row-actions-in-view`, so five rows point at it as
`claimed`. The row `test-screen-sizes` is held
by the tool: the widths reach down to 320, and the test opens the file and names its widths. The
tool reads the test's code, not its comments; it does not run the test, so a test that skips a
width is not caught. A failure of the browser test names the decision it belongs to.

## The system itself

Two rules about the system, and one about how it is bent on purpose.

- **`tier-direction`: which part may import which.** `design/parts.json` lists the parts of the
  code from the top down. A part names its files with globs, or says `"kinds": "design/patterns"`
  for the screens the pages of kinds name. A file is of the first part that names it, and every
  source file is of a part. A file imports only its own part and the parts listed after it. The
  guide writes the list once the kinds of screen are described: the files that start the
  application, the screens, the repository's own components (`shared`: the folder around the
  component library, without the library, where the library has such a folder), the component
  library, and everything else. A part may leave out files with `except` globs. What two screens
  share goes down a part: a piece of drawing becomes a component in `shared`; one screen's own
  drawing stays in that screen. The tool reads imports as they
  are written in source, static and dynamic; a lint rule on imports reads only the static ones.
  It does not follow an import into a package.
- **`escapes`: the record of what slipped past the checks.** `design/escapes.md` holds a table,
  one line per fault that every check let through and that a person or a later check then found:
  the date, what slipped, the layer that should have caught it, what was done. The tool checks
  that every line has all four and names a real layer. It cannot know that a fault was left out:
  an empty record passes, and the audit says that an empty record is not proof.
- **`escapes-closed`: each line of that record is closed one of three ways.** Only the last cell
  of a line is read, and it closes the line when it ends with one or more marks, each after a
  space, with nothing after them: `` `check:NAME` ``, a check of the gate that can turn red, named
  by a row of the repository's tool data or by a kind of check one of its rows lays (a row's name
  is the one to prefer where it exists); `` `decision:ID` ``, a row of the decision ledger; or
  `` `accepted:YYYY-MM-DD` «the owner's words» ``, the owner's acceptance not to hold it, the
  words in «» directly after the mark, on a real day not later than today. A mark among the words
  of the cell, or in another cell, closes nothing, and the gate says where a closing mark stands. A
  line with no closing mark fails, named by its day and what slipped; a check or a decision that
  does not exist is said as such, and an acceptance needs its day and words. Since 0.131.0 an
  acceptance a branch adds or changes closes its line only where the newest file of
  `design/answers/` for it (`escape:<day> <key>`, the key a hash of the whole line without its acceptance) holds the same day and words (see "Questions only the
  owner answers", the owner's words); an acceptance the main branch has stands as it is. `decide
--answers` writes an acceptance (the owner's answer of 2026-12-07): a line nothing closes, and a
  line whose acceptance no file of answers holds, is a question on its sheet, its id the line's
  day and its key (`escape:2026-12-01/1a2b3c4d`), so a line put above it moves no id, and an id
  read before its line changed finds nothing and is refused. Only `keep` (or `giữ`) and the owner's
  words accept a line: decide ends the line's last cell with `` `accepted:DAY` «words» `` (an
  acceptance it carried gives way) and writes the file of answers, about the whole line, the last
  cell without its acceptance included (`of`), so a line changed under the words, in any cell, is
  asked again. Any other answer, a refusal in words, a bare value or `keep` alone, is refused,
  writes nothing, says how to write an acceptance, and the line stays open. Lines the same word for
  word share a key: the sheet asks them once and says how many lines its answer writes, and the
  file of answers keeps that `count`. Each line is held by the answer on its own, its words and its
  `of`, and a line beyond the count the owner saw is asked again. An agent that writes a file of answers with its
  mark computed by hand is not caught (limit
  `escapes-acceptance-trusts-written-words`). The guide and adopt lay the row only
  where the record has lines and every one is already closed, and say an open line under
  `failing`; an upgrade lays nothing, and an empty record gets no row, so those repositories hold
  nothing here yet.
- **What the gate cannot hold, the rules page says.** A concept or an action a screen needs that
  the data model does not name is added to the data model first; an agent that may not change it
  stops and asks. A row of the ledger is for a rule a second screen must follow; one screen's own
  choice stays in that screen.
- **A departure on purpose stays beside the rule it bends, with its reason.** A lint exception
  says why after `--`. A screen excused from the states says why in `design/states.json`. A file
  left out of its kind says why on the kind's page (`ly_do`), which `page-layouts` now checks.
  There is no register to keep by hand: the audit counts all three in one line.

The file `design/patterns/lech-lot.md` is the acceptance kit's own record of screens that left
their frame. The audit accepts it for the tier; this tool does not write to it.

## Questions only the owner answers

The ledger stands in for the head of design: the machine chooses from the ledger and the
components, queues what they do not settle on the decision sheet, and goes on with its own
recommendation; a new kind of screen and the brand colour wait for the owner. Two rows of the
governance layer hold this, and the guide and adopting write both. What a branch adds is read from
git: against where the branch left the main branch (`origin/HEAD`, `main`, `master`, `origin/main`
or `origin/master`, the first git knows; where the signed layer shows, the one base branch below),
with what is not committed yet.

- **`decision-sheet`: the total comparison.** It fails on a judgment row the branch adds or changes
  that no person answered and no question asks. A row is answered when its note carries what the
  decision sheet writes (`confirmed by`, `refused by`, `answered by`), or when the guide wrote it
  from a layer of `design/blueprint.json` that is the person's own or lists the choice under
  `confirmed`. A judgment the decision sheet writes from the owner's verdict on a screen (spec 0024) carries `answered by NAME on DAY: «WORDS»`, the owner's words, and is answered the same
  way. It is asked when its note says a person has not confirmed it, which the sheet
  lists, or when a question of the waiting list names it with `item: decision:ID`. It also fails
  where source goes around a decided scale (the same detector as the audit: a raw colour, a type
  size, a spacing or a radius between square brackets, for a decision the ledger has a row for),
  and where a test of `tests/` names `decision:ID` for an id the ledger has no row for. It fails
  too on a branch that adds a screen to the ledger of screens, or changes a screen's row, and
  declares no list of what its builder chose alone for that screen: a file of the waiting list of
  kind `chosen`, `design/waiting/chosen-<screen>-<n>.json`, which `decide --chosen --screen ID`
  writes; an empty list counts, a list the main branch had already does not, and a base with no
  ledger of screens is not compared. The check does not know whether a list names every choice
  that was made: it holds that one was declared. It covers
  the choices a machine reads: values, components, kinds of screen, states, words and column
  types. Free layout inside one screen is outside it.
- **`decision-sheet`: a plug the owner chose is used, or says why not** (spec 0027). Where the
  decision ledger has a row `plug-<socket>` that chose a plug from outside (not the plugin's own,
  not `none`) at a socket a builder meets on every screen (screen build, content), or a plug that
  is an eye at any socket a builder meets (spec 0032: the review hands it the pictures of every
  screen built), a screen the branch adds or changes fails while no list of this branch for it has
  a choice whose basis names `decision:plug-<socket>`: used or looked, or why not. The failure
  names the screen, the plug and the socket. Whether a plug is an eye there is read from the
  installed table made of the plugin's plug files (`plugs/outside-plugs.mjs` of the tools). The
  rules page and the rules slot of the brief say the same plugs, read the same way, in one sentence
  (`plug-sentence.mjs`); for an eye it says to review the screen once it is built.
- **`decision-sheet`: a component written outside the library** (spec 0027). A source file the
  branch writes outside the component library that exports a component a screen uses fails while
  the component manifest does not have it. A screen is read as a file the screen registry
  `src/screens.ts` loads, or an app router's `page.tsx`, with every file of the repository's own
  outside the library that it imports, however deep: a sheet inside a table is seen. The view an
  app router's `page.tsx` renders as its root, in a file only that page imports, is the screen
  itself and is not held (decision 0169, a machine choice the owner can strike); what it imports
  is, and a view two pages render is a component like any other. The failure names the file, the line, the component and
  the screens that use it, and a component the manifest has for the same need where there is one;
  it is green once the component is in the library, recorded in the intake ledger and in the
  manifest (`make design-components`).
- **`decision-sheet`: the owner's words come through their channel** (spec 0031, plugin 0.131.0).
  The owner's words stand at five places: the note of a row of the decision ledger (`confirmed by`,
  `refused by`, `answered by`), the answer of a question of the waiting list (`answer`, `said`,
  `by`, `on`), an acceptance of the record of escapes (`` `accepted:YYYY-MM-DD` «words» ``), the
  `decided` words of a row of the structure ledger, and an `answered` choice of
  `design/blueprint.json`. Each enters only through `decide --answers` or, at the scope gate,
  `structure-record --said`, which write it there and write with it one file of answers,
  `design/answers/<day>-<n>.json` (see `contract.md`, "Not a ledger: the owner's answers"); two
  commands that carry out words the owner said elsewhere write such a file too: `change` once the
  owner kept a change, and `core --settle` where a reason closes a question. Words a branch adds or
  changes at one of the five places (their answer, words, person or day differ from the base, or
  what they are about does: a row of the decision ledger by its id, layer, kind, source and the
  words of its note before the owner's mark (not its check nor the screens it serves), a row
  of the structure ledger by every key but its words, a question by its mark, a choice of the
  blueprint by its value) fail unless the newest entry for that place, by day and then by number,
  in a file whose mark is right, holds the same answer, words and day, the same person where the
  place names one, and is about the same thing (`of`). Words the base has, kept over a row or a
  question the branch changes under them, fail too, and say to ask again. The failure names the
  file and the place, and the way out that takes the owner's answer there: `decide --answers` for
  a row, a question, an acceptance of the record of escapes or a choice of the blueprint,
  `structure-record --said` for a row of the structure ledger. A file
  of answers the base has may not be changed or taken away; a new one needs its mark and a name
  that says its day and number; two files of one day and number fail, since which is newer cannot
  be told. Words the base has stand as they are and are never asked again: a repository that had
  the owner's words before the channel stays green. Three kinds of word are copies of words that
  stand elsewhere and are not judged as new words. A row the guide writes from the blueprint
  (`answered by NAME on DAY`, no words, its source starting with `design/blueprint.json`) stands
  where the blueprint holds the word of that row's own choice (`source-color` is `source_color`,
  `typeface` is `text_font`), standing, by the same person on the same day; the word of another
  choice is no word for it. A row a family core marks stands only in a repository that pins that
  same core (its pin is the one the mark names), where `answered by NAME on DAY` is the pinned
  core's answer (read through the pin's hash) or the mark's own; it is held by the check of the
  family core. A row of a family the repository left, and a choice of the blueprint once inherited
  from it (`core --leave` names who settled it), stand only where the main branch or the branch
  pins the core whose pin the mark names (for the choice, where that core holds an answer by the
  same person on the same day). A family mark in a repository that pins no such core is no copy.
  Words that fail so at a row of the decision ledger, a question of the waiting list, an acceptance
  of the record of escapes or a choice of the blueprint are a question again on the sheet of
  `decide` (words written by hand; a branch that
  joins a family and leaves it again, no branch pinning its core): the owner's answer replaces the
  words they carried and writes their file of answers, even where it reads as the words before; a
  choice of the blueprint is kept or its words taken away, and changes itself only with `change`.
  What is not caught on the default layer: an agent that runs `decide --answers` itself, under the
  owner's name, and an agent that computes a file's mark by hand or changes the repository's copy
  of the tool (limits `decide-cannot-tell-who-wrote-the-answers`, `decision-sheet-trusts-the-note`).
- **`decision-sheet`: the owner's keys and the signatures of the answers** (spec 0031, plugin
  0.132.0). In a repository whose main branch holds `design/owner-keys` (see `contract.md`, "The
  signed layer: the owner's keys"), each file of answers a branch adds needs
  `<day>-<n>.json.sig`, an SSH signature of its bytes in the namespace `design-assembly-answer` by
  the key of the person it names in `by`, as the main branch holds that key now (a branch cut
  before the keys reached the main branch is judged with them too; a key the branch adds does not
  count), and its `repo` must be the code of the main branch's keys; a signature of
  a security key (`sk-`) must carry the flag that the owner touched it. A file that fails is not
  taken, and the words it carried fail as words written by hand, naming the file and why: no
  signature, not signed by that person's key on the main branch, another repository's code, a
  signature that does not check over the file's bytes (a file changed after it was signed, or a
  signature carried over from another answer), or a security key's signature without a touch. A
  signature of a file the base has may not be changed or taken away. The keys themselves: a branch
  that writes `design/owner-keys` carries no file of answers; it may not take the main branch's keys
  away, empty them, drop or change their signature unsigned, or change the code of the repository;
  a change is signed, in the namespace `design-assembly-owner-keys`, by a key the main branch's file
  holds, and the first keys by a key they hold. Each fails naming `design/owner-keys` or its
  signature. The checks run `ssh-keygen -Y verify` and need `ssh-keygen` of OpenSSH 8.2 or later:
  where it is missing or older, the check says so and fails, since the signatures cannot be
  checked; `ssh-keygen` does not judge the touch, so the flag is read from the signature itself.
  A repository with no `design/owner-keys` on its main branch is judged as before. What is still
  not caught: a key that asks for no touch signs for any process of the machine it is on, an agent
  too; a touch given without reading the lines `decide` printed; the first keys, which nothing
  older signs; a signature, which is bound to no branch and no time, so that a signed answer of a
  branch never merged can be carried, with its signature, to another branch for the same question;
  a remote whose `HEAD` is the very branch under check (a working folder used as a remote), which
  is then the default branch, so the branch is compared with itself; a run with no
  `GITHUB_BASE_REF` on a person's own machine, which compares with the default branch and not
  with the branch a pull request goes into; keys kept only on another branch than the default one,
  which the signed layer does not support;
  and a branch that changes the repository's copy of the tool (limits
  `decide-cannot-tell-who-wrote-the-answers`, `owner-calls-trusts-a-written-answer`,
  `decision-sheet-trusts-the-note`, `escapes-acceptance-trusts-written-words`,
  `new-kind-decided-at-gate-trusts-written-words`).
- **`decision-sheet`: a question to the owner is asked in the waiting list only** (spec 0031). On a
  branch that builds a screen or sets the repository up (it adds or changes a row of the ledger of
  screens or of the structure ledger, a source file the ledger of screens names, a file of
  `design/waiting/`, or writes `design/tool-stamp.json` the first time), a question to the owner of
  the repository in a page of `wiki/entities/`, in `CONTEXT.md`, in a comment of code, or in the
  message of a commit of the branch fails, naming the file and line (or the commit) and the two
  right ways: `decide --ask` where it is on the closed list, or the builder's own choice declared
  with `--chosen`. A sentence the file had at the base is not read again, even where the branch
  changes other words of its line. The detector is `asksOwnerIn` of `waiting.mjs`, reading text: it
  takes a sentence that asks the owner, the repository's owner or the warehouse owner to decide,
  confirm or answer, or that waits on them (up to two words between: «chờ chủ kho xem rồi chốt»;
  the owner named first: «Chủ kho cần quyết việc này»), and leaves a sentence that only names them or a state
  of approval («Bản nháp, chờ chủ repo duyệt», "to be confirmed"); in the message of a commit a line
  that ends with a question mark is a question too. A comment is read in a file of JavaScript,
  TypeScript, CSS and its dialects, Vue, Svelte, Astro, Go, Java, Kotlin, Swift, Rust, PHP, C, C++,
  C#, Scala and Dart (`//` and `/* */`), Python, Ruby and the shells (`#`), and HTML (`<!-- -->`).
  It reads no file under `tools/design-assembly/`, `design/`, `.claude/rules/` or
  `plugins/design-assembly/`, nor any under a folder `docs/`, `_acceptance/` or `.acceptance-runs/`
  (a `docs/wiki/entities/` page included), nor other pages of the wiki. Status counts what the main branch already holds, and never fails on it.
- **`owner-calls`: the wall.** It fails on a page under `design/patterns` that the branch adds,
  on a root colour line (the last `--primary` of a top-level `:root` block of the stylesheet, as
  written) that differs from the base, on a logo row of `design/sources/` that the branch adds
  or whose files (each file with its hash) differ from the base, and on an icon set row there that
  the branch adds or makes name another set (another package, or another folder), until a question
  of the waiting list names that very item (`pattern:NAME`, `source-color:VALUE` with the new
  value, `logo:ID` or `icon-set:ID` with the id of the row) and the owner kept it. A change to a
  logo row that leaves its files as they were, its licence say, is no new mark; an icon set row
  the main branch already has, with another version, licence, sizes or files of its folder, is no
  new icon set. A question about a mark that offers candidates is
  answered by keeping (the first) or by naming another: either is the owner's choice when the
  row says it is that candidate's (`made.candidate`), or names none and the first was kept, and on
  a pass the wall says which candidate the owner chose, by whom and when. A row of another
  candidate, or one that names none for a candidate after the first, fails and says which. A
  question asked and not answered, or answered with a refusal or other words, leaves it failing
  and says so. An answer this branch writes opens the wall only where the channel holds it (the
  part above): one written by hand into the question's file leaves it shut, and the wall says the
  question still waits on the owner's answer through decide. Raising a pull request's rank on the
  hosting service is not this tool's.
- **A root colour solved from the owner's answer passes** (since 0.138.0, spec 0033, M11). The
  guide does not write the colour the owner gives: it writes the primary it solves from it. So a
  changed root colour line passes with no question where three things hold: the row `source-color`
  carries the owner's standing answer (kept, or a value carried out) through the channel of answers,
  about the very colour the blueprint and `design/theme.json` hold, one `#rrggbb`; every other input
  of the solving is the owner's answer on the branch (`conformance-level`, through the channel, for
  that very value) or as the main branch has it (the share of the primary on hover, the neutral
  family, the backgrounds the stylesheet declares outside the plugin's block, and the copy of the
  tool that solves, `theme.mjs`, `color.mjs` and `color-formulas.mjs`); and the line is what that
  tool solves from those inputs on the stylesheet the check `generated` reads, with no typeface. A
  line edited by hand, a colour no answer holds, or any other input moved, is the wall as before.
  The code is `templates/tools/design-assembly/root-colour.mjs`.
- **A new kind of screen the owner decided at the scope gate is not asked again.** Where the
  waiting list holds no answer for `pattern:NAME`, a row of the structure ledger whose `pattern` is
  NAME and whose `decided` keeps the owner's words and day, as `structure-record.mjs` writes them
  (`«words», YYYY-MM-DD`, the words holding no « or », the day a real one not later than today), opens the wall for that kind, and on a pass the wall says the words, the
  day and the ledger. A row of another template, a row with no words, or a structure ledger that
  cannot be read opens nothing, and the fault is said; nor does a row this branch adds or changes
  whose words no file of answers holds; a refusal or other words in the waiting list
  stand over the row. The root colour, a mark and an icon set are held as before. The plugin reads
  its own ledger only, never a file of a delivery loop.
- **What a page of a kind lets go is the owner's too** (spec 0038, M7). The wall also fails, until a
  question of the waiting list names that very item and the owner kept it, on:
  - a file a branch adds to `ngoai_le` (`kind:PAGE/FILE`), or one part of it (`#PART` after it), on
    a page that declares `props`, now or until this branch; a page that says nothing of its template
    leaves files out unasked, as before;
  - a place it lets off a prop under `except` (`kind:PAGE/FILE#PROP`);
  - a prop the page held under `same` that the branch moves to `content`, gives `value: own`, or
    drops while the template still takes it (`kind:PAGE#PROP`);
  - a prop new to a page that already declared `props`, put under `content` and passed at one place
    of several (`kind:PAGE#PROP`): the check of the places has nothing against it there, and it is
    how one screen gets a setting the others lack. Passed at two places or more, or at none yet, it
    is said and not asked; so is every prop of a page that declares for the first time;
  - all a page says of its template, taken away with the page or without it (`kind:PAGE`).

  Tightening asks nothing, nor does an exception the base has, one narrowed to a part, one whose
  words change, or one whose file only moved. Here the builder does not stop: it gives the setting
  to every place first, and only where one must stay apart it queues the question with a
  recommendation and why, and goes on with other work; the branch stays red until the owner keeps
  it. Refused, it stays red until the setting is at every place or taken out. Where the owner is to
  sign a card for that piece of work, the question goes on the card as one line, not as a call of its
  own. That is a way of working in the repository: the wall holds the answer, and no check holds that
  the line stood on a card. A line forgotten costs a separate question, never a missed departure.

- **What is not compared.** Outside git, nothing: both pass, and the gate prints that it did not
  compare. A branch whose base has no decision ledger is where the repository meets the plugin,
  with the person, in the guide or while adopting: nothing it writes is compared but the owner's
  words and the questions to the owner, read as above, the words of the blueprint with them (in the
  session the owner's word reaches the blueprint only through `decide`, which writes its file of
  answers); nothing is compared in a repository
  with no commit yet. Git that is
  there and cannot name a main branch fails both, rather than let a new kind of screen through
  unseen. A shallow checkout, as continuous integration makes one, fetches what it lacks from the
  remote named `origin`: the main branch (`main`, else `master`, or the one named; never the branch
  the remote's `HEAD` points at, which in a working folder used as a remote is the branch under
  check), then more history on both sides, 50 commits first and the step doubled for five rounds,
  then the whole history. The gate says when it fetched, as work done, not as a debt. Fetching
  writes the remote's ref of that branch and the depth of the checkout, so a shallow clone on a
  person's machine is deepened too. Each call to the remote gives up after two minutes, and git
  never asks for a password. Where the machine names no ssh command of its own, ssh is told never
  to ask either; one it names (`GIT_SSH_COMMAND`, `GIT_SSH` or `core.sshCommand`, such as the key a
  checkout of continuous integration sets) is used as it is. A shallow
  checkout with no `origin`, a remote with neither `main` nor `master` and none named, or a fetch
  that fails, fails both with what git said. A main branch of another name is named with
  `"main": "<name>"` on either check; the remote's branch of that name (`origin/<name>`) and a local
  one are both taken where git knows them, and the base is the newer fork point, as below; the
  setup writes it on every check that compares a branch where the default branch is not `main` or
  `master`. Since 0.132.0, in a repository that shows the signed layer (the owner's keys or a signature of a
  file of answers here, or the keys anywhere in the history git has), the base branch is exactly
  one ref, and no branch steers it: on continuous integration for a pull request, the pull
  request's base branch as the hosting service names it (`GITHUB_BASE_REF`, read where `origin` is
  the run's repository, `GITHUB_REPOSITORY`), fetched where the checkout lacks it, a shallow one
  included; otherwise the remote's default branch, as the checkout keeps it (`origin/HEAD`) or,
  where the check may fetch, as `origin` says it (`git ls-remote --symref origin HEAD`), fetched
  where missing; otherwise the base is unknown and both fail, with the way out: `git remote
set-head origin --auto`. A fetch or a question to `origin` that fails fails both with what git
  said. The check never chooses among `main`, `master` or any branch by its name, by where this
  branch left it or by whether it holds keys; it compares with that one ref. The keys, and with
  them whether the signed layer is on, are read at the tip of the default branch only, whatever the
  pull request's base is: the person who opens a pull request can edit its base, so a base other
  than the default branch is taken only where its `design/owner-keys` and `design/owner-keys.sig`
  are the default branch's byte for byte, and otherwise both fail, naming both branches (a default
  branch with no keys under a base with keys included). What such a base carries and the default
  branch does not, a file of answers or the owner's words, is judged as the branch's own, as if the
  base were the default branch: an answer the agent signed, put on the base first, fails both, and
  the owner's own answers there stand. A workflow lists `pull_request: types: [opened,
synchronize, reopened, edited]`, so a base edited back runs the gate again (a required check
  reads the latest run on the head commit); the gate does not hang on it. Each branch is read by its full name (`refs/remotes/origin/main`, `refs/heads/main`),
  once, as the commit it is at, and that commit is what is compared and read: a tag or a local
  branch named `origin/main` or `main`, which git takes before the remote's branch of a short name,
  never stands for it, with the signed layer or without. Git reads each commit as it is: a replacement
  object (`refs/replace/`) or a graft never stands for the base's commit (`GIT_NO_REPLACE_OBJECTS`,
  and no graft file). On continuous integration (`GITHUB_ACTIONS`, for the run's repository), where
  the signed layer shows, a run is judged only where it names the pull request's base branch
  (`GITHUB_BASE_REF`; for a review or a comment of a pull request, which has none, the base its
  event file holds, `pull_request.base.ref`) or where it is of the default branch itself
  (`GITHUB_REF` `refs/heads/<default>`); any other run (a push of another branch, a merge queue, a
  deployment, a run started by hand) fails both: its check shares its name with the pull request's
  run's, and one compared with the default branch could stand for a red one. The signed layer is
  checked on the pull request run; a workflow runs push only on the default branch. It guards pull
  requests into the server's default branch, and the keys belong there: a run of a push of the
  default branch compares it with itself, so it never stands in for the pull request's run, and
  keys kept only on another branch than the default one are not supported (a shallow checkout
  cannot see them). Where the tip holds no keys, the default layer applies where the base never held
  them or where its own history shows them taken away: the owner takes his keys away only by a
  commit of his own on the base branch, never by a branch. A base that never held
  `design/owner-keys` while another branch git keeps holds them fails both, naming those branches
  (a branch that brings the keys to the base with `decide --owner-key` is not counted against
  itself: the commit checked out, or the pull request's branch of a merge commit into the base, and
  what came before it; a merge commit of anything else hides no branch with the keys). `"main"` in `design/theme.json` only names the base: where it names another branch, both
  fail; it never chooses it. A repository with no sign of the signed layer finds its main branch
  as before, from the name it gives or `origin/HEAD`, `main` and `master`. Of several main branches git knows, the base is the newest place this branch left one, so
  a local `main` that was not pulled does not count what was merged since as this branch's. A file
  git cannot read at the base fails both; only a file the base does not have is an absence. An
  unreadable waiting list fails both. A person's answer to a judgment is read from the note of its
  row, and since 0.131.0 a note a branch writes is taken only where a file of answers holds it: an
  agent that writes one in by hand is caught; one that runs decide itself under the owner's name
  is not (limit `decision-sheet-trusts-the-note`).

## A row that has no check

A repository may already have a row for a decision, with no check. The scripts never rewrite a
row. Adopting lists such rows when it finds what would hold them, and gives a row its pointer only
when a person names it with `--hold`: one `check:` line is added, and the rest of the row stays
byte for byte.

## A repository's own test as a proof

A test under `tests/` that names a standard decision with `decision:<id>` is a proof of it.
Adopting adds a row that points at the test, as `claimed`: the tool does not run it. This is how
a decision about behaviour, such as asking first or offering an undo, enters the ledger.

## How a value is read

The tool reads the stylesheet the repository names (`design/theme.json`, else `components.json`,
else `src/index.css`), with its relative imports put in place. A variable that points at another
with `var()` is followed, down to the framework's own theme: first the unlayered declarations, then
those an `@layer` block declares, in the stylesheet or a file it imports, then `@theme`. Colours are
read as `#rrggbb`, `#rgb`, `oklch()`, `lab()`, `hsl()`, `white`, `black` and a mix of two in oklch;
one with any transparency is not. Dark-mode values are read from every dark selector the stylesheet uses (`:root.dark`, `html.dark`,
`.dark`), the strongest first. A value it cannot turn into a colour,
such as a mix of two colours, is not guessed: the check says it cannot read it, and adopting adds
no check for it.

## Where the source is read

Every reader of the source (the audit, `find`, `inventory`, the component manifest, the lint
probes and the checks that walk source files) asks one answer, `source-folders.mjs`, for the folder
the package keeps its screens and components in:

1. `source_folder` in `design/theme.json`, a folder of the package (`.` for its root), when a
   person writes it; one that names no folder of the package is set aside and said;
2. else the folder the package's `tsconfig.json` maps the import prefix of its components to (the
   prefix `components.json` writes, else `@/`): `"@/*": ["./*"]` is the package's root;
3. else `src`.

Reading the package's root leaves out hidden folders, `node_modules`, `dist`, `build`, `out`,
`coverage`, `test-results` and `tools/design-assembly`. Where the folder is not `src`, each reader
says which folders it read and how it knew; where it is `src`, nothing is said, as before.

At the root of a workspace (a `package.json` with `workspaces`) that holds no stylesheet and no
source of its own, the audit, `status`, `find` and `inventory` name the packages that hold screens
or a stylesheet and end with `1`; `upgrade` refuses there and writes nothing. `adopt` keeps the one
`design/` of the repository there (spec 0026, answer 1a): where one package keeps a stylesheet of its
own, it writes `workspace: {library, apps}`, that stylesheet and `source_folder: "."` to
`design/theme.json` first, then reads the root as any repository, its component manifest covering every
member; with `--dry-run` it says what it would declare and writes nothing, and when adopting refuses
the declaration is taken back. Where no package keeps a
stylesheet of its own, it refuses as before. A row that points at a lint rule, where the repository shows no sign of the lint tool the lint adapter runs (no configuration file of a shape it reads, no key of the package file that holds one, and not among its packages, in its folder or a folder above up to the top of its checkout), is `not-held`, with why, and `status` counts such rows.

## What a check of this plugin is

Its tool reads the real files (the stylesheet, the gate), not a copy of what was intended. Every
run also changes a copy of those files so that the check must fail, and reports a check that still
passes: a check that cannot fail proves nothing.

| Kind                | Passes when                                                                                                                                                                                                           |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `generated`         | The block in the stylesheet is exactly what the source color gives                                                                                                                                                    |
| `contrast`          | Two color roles reach the contrast ratio of the conformance level; with `waits`, named, and no worse than the ratio `measured` when the pair began to wait                                                            |
| `tones`             | Each status tone the owner chose is a colour in every mode, and no role of a tone left out is declared                                                                                                                |
| `font-row`          | The font of the sources ledger a typeface names can still be chosen                                                                                                                                                   |
| `value`             | A variable resolves to the decided value, whatever is written after it                                                                                                                                                |
| `absent`            | The stylesheet does not redeclare variables that the floor's scale owns                                                                                                                                               |
| `scale`             | Every step of the type scale is larger than the one before                                                                                                                                                            |
| `tokens`            | The design tokens file is exactly what the stylesheet gives                                                                                                                                                           |
| `components`        | The component manifest is exactly what the component source gives                                                                                                                                                     |
| `untracked`         | A derived file the repository keeps out of git is not tracked by git, and is ignored                                                                                                                                  |
| `screen-fragments`  | A ledger kept as one file per entry: each file is named after its id, or its need                                                                                                                                     |
| `target-size`       | Every control declares a height that reaches the target size of the conformance level                                                                                                                                 |
| `column-types`      | The table of column types is well formed, and every field names one of its types                                                                                                                                      |
| `columns`           | The file code reads is exactly what the table and the data model give                                                                                                                                                 |
| `cells`             | No screen sets on a table what the column type decides                                                                                                                                                                |
| `states`            | Every screen of the registry declares the required states, or is excused with a reason                                                                                                                                |
| `words`             | No screen writes its own words                                                                                                                                                                                        |
| `error-copy`        | Every error message a screen shows has a title and a description                                                                                                                                                      |
| `channels`          | No screen opens a browser dialog or calls a toast library itself                                                                                                                                                      |
| `empty-state`       | No link inside an empty state looks like a button, whether written there, drawn by a button that renders it, or handed over through a prop; an empty state with the page's own `h1` is a whole page and is left alone |
| `screen-kinds`      | Every screen is of exactly one kind, and each kind's page names its task and its files                                                                                                                                |
| `reference-screens` | Each kind's reference is a listed screen of that kind with every required state                                                                                                                                       |
| `screen-sizes`      | The widths reach down to 320 CSS pixels, and the browser test reads them                                                                                                                                              |
| `import-direction`  | No source file imports a file of a part listed above its own                                                                                                                                                          |
| `slips`             | Every line of the record names a date, what slipped, a layer and what was done                                                                                                                                        |
| `slips-closed`      | Every line of the record is closed by a check of the gate, a row of the decision ledger, or the owner's acceptance with a day and words                                                                               |
| `decision-sheet`    | Every judgment the branch writes is answered or asked; nothing goes around a decision                                                                                                                                 |
| `owner-calls`       | A new kind of screen, root colour, mark or icon set on the branch, and what it lets go of a page of a kind, has the owner's kept answer; a root colour solved from the owner's answer passes                          |
| `template-use`      | Where a page of a kind says what its template decides, every place that draws the template passes it alike                                                                                                            |
| `rule-places`       | What a row says of where it applies reads, a place let off has a reason and a place owed an item, the measured ones too; the places the row's check does not reach are said, never red                                |
| `structure-first`   | A screen or an action the branch adds has a row of the structure ledger, a surface and a mode, before it is built                                                                                                     |
| `record-states`     | A draft row names an entity with draft states, and the browser test reads the record state wherever an action runs only in some                                                                                       |
| `gate`              | `make check` runs the tool in a way that can fail; with `script`, that script of `package.json` runs the check and nothing else                                                                                       |

The tool also checks that it and the ledger agree in both directions: every row that points at it
has checks behind it, and every decision it holds is a row.

## Held, claimed, recorded

`make design-rate` lists every row of the ledger:

- `held`: this plugin's tool ran the check now and saw it fail on a changed copy.
- `claimed`: the row names another check (a lint rule, a test). It resolves, and was not run here.
- `recorded`: a judgment, written down. No check, by design.
- `refused`: a judgment the owner refused, or answered in words that read as no value, while the
  repository still holds what was refused: for a row of the blueprint, the value its note is about.
  It is not counted as answered (since 0.138.0, spec 0033); `status` lists it under
  `answers.refused` with who refused it, the day, what is still held and the command that changes
  it. Once the value changes, the row is the guide's again.
- `not held`: decided, and nothing holds it yet.
- `FAILING`: the check fails, or the pointer does not resolve.

Two counts exist, and they answer different questions:

- The audit's `coverage` line counts the core standard decisions that the ledger answers, and
  splits them into held, claimed and recorded. Use it to say where the design system stands.
- `make design-rate` counts every row of the ledger that names a check, held and claimed together,
  over all rows, core or not. It says how much of the ledger is automatic, not how much was run.

Visual regression and design lint for components are not in this version.

## What status reads

`scripts/status.mjs` writes nothing in the repository. It reads what the audit reads, and four
things of its own.

- **A row nobody confirmed.** A row of the ledger whose `note` says `a person has not confirmed it`
  (or `has not reviewed`) is a proposal: the guide proposed the answer, or it was read off the
  repository. Status lists it as waiting on the owner, with the call only a person can make that
  has no row at all. The ledger has no key yet for who confirmed a row and when; until it has, the
  wording of the note is the only sign.
- **The waiting list.** `design/waiting/`, or `design/waiting-list.json`, when the repository has one. Status lists
  every question of it that nobody answered; a permission and an answered row do not wait. Which
  row waits is the rule of the decision sheet, asked of `scripts/decide.mjs` and not written a
  second time. `/design-assembly:decide` takes the answer to such a question and to a row nobody
  confirmed; each entry of `waiting` says where it waits in `source`, `ledger` or `waiting-list`.
- **The tool stamp.** `design/tool-stamp.json`, when the repository has one: `version`, the
  version of the plugin the repository's copy of the tool came from, and `tree`, the hash git
  gives the folder `tools/design-assembly/` as a tree, as it was written. The guide, adopt and
  upgrade write it whenever they write the tool; it is not a ledger of the contract, and the gate
  does not read it. Status says which version the copy came from, and that the copy was changed
  after it was stamped when its tree is not the stamp's. Without a stamp, a repository adopted
  before stamps, status still compares the two folders by the same hash computed from the files,
  says `no stamp`, and names the version only when the copy is exactly the tool of a release in
  `references/releases.json`.

- **The owner's answers and the questions outside the waiting list** (spec 0031). The line
  `answers:` says which layer holds the owner's answers and what it means: the default layer, an
  answer written through decide is taken, whoever ran it; or, since 0.132.0 where the main branch
  the gate compares with holds `design/owner-keys` (read there, as the gate reads it, whatever this
  branch holds), signed, an answer is taken only with a signature of a key the file
  holds on the main branch, and where `ssh-keygen` of OpenSSH 8.2 or later is not on the machine,
  that the signatures cannot be checked here. It counts the
  files of `design/answers/` and the owner's words that stand at the five places with no file for
  them, from before the channel, and says when the repository's copy of the tool is no release's
  tool, so that the gate it runs may say anything of the answers. The line `questions outside the
waiting list:` counts the questions to the owner in the four places the decision sheet reads (the
  files git keeps, and the messages of the last 5000 commits), names the first five, and says what
  it does not read: pull requests, conversations, `docs/` and other pages of the wiki. It never
  fails on them. A line `owner key:` for each key of `design/owner-keys` on that main branch, only
  where it holds the file, gives the person, the kind of key and its fingerprint; for a security
  key (`sk-`) it says that the key asks for a touch, and whether every answer was signed with a
  touch or how many were not; for another key, that the plugin cannot tell whether it asks for a
  touch. With `--json` they are `answers` (`layer`, `default` or `signed`, `answered`, `words`,
  `before`, `tool_changed`, and on the signed layer `ssh`, why the signatures cannot be checked
  here or null), `questions_outside` (`count`, `read`, `places`) and, only where the repository
  holds the keys on the main branch, `owner_key` (`keys`, each `name`, `type`, `fingerprint` and `touch`, true for a
  security key and null where the plugin cannot tell; `answers_signed`, the files of answers on
  disk whose signature checks over the file by the key of the person it names, as the gate checks
  it; `without_touch`, those a security key signed without a touch).

Status ends with `0` when nothing waits, `1` when something waits on a person, the tool differs, or
a decision is failing or bypassed, and `2` on a wrong call or a repository it cannot read.

## How every command is called and how it ends

The eleven commands that exist (`status`, `audit`, `find`, `inventory`, `intake`, `change`, `new`,
`decide`, `adopt`, `upgrade`, `handoff`)
share one contract, written once in `scripts/command.mjs` and held by
`tests/test-command-contract.mjs`.

- `--target DIR` names the repository. Without it the command reads the folder it is run from.
- `--json` prints one JSON document and nothing else. A key the specification lists that a command
  cannot give yet is left out, and a row of `references/limits.json` says so.
- `status`, `audit`, `find` and `inventory` only read: the tree is the same afterwards, byte for byte. With `--out DIR`
  they also write one document into that folder, and nowhere else (see the next section). `new`, `decide`,
  `adopt`, `upgrade`, `handoff`, `intake` and `change` take `--dry-run`, which lists the files the real run writes
  and writes nothing.
- A flag the command does not have is a wrong call, not something to pass over.

| Ends with | Means                                                                                                                     |
| --------- | ------------------------------------------------------------------------------------------------------------------------- |
| `0`       | Done, and nothing is left                                                                                                 |
| `1`       | Done, and there is work for a person or something to fix. Not an error                                                    |
| `2`       | A wrong call, or a repository that cannot be read. The reason is on the error stream, and nothing is printed as an answer |

What makes each command end with `1`:

| Command        | Ends with `1` when                                                                                 |
| -------------- | -------------------------------------------------------------------------------------------------- |
| `status`       | An answer waits on a person, the tool differs, or a decision is failing or bypassed                |
| `audit`        | A decision is not held, failing or bypassed                                                        |
| `find`         | No store answers the words asked for                                                               |
| `inventory`    | With `--strict`: something is found                                                                |
| `intake`       | A question waits on the owner, a file waits to be made, or the owner refused                       |
| `change`       | A question waits on the owner, or the owner refused                                                |
| any of the six | With `--out`: the document was written in fewer formats than asked                                 |
| `new`          | A built layer is not decided yet, or the preview shows a write that would be refused               |
| `decide`       | A question waits on the owner, or a call only a person can make that another command records       |
| `adopt`        | `needs a person` lists a question                                                                  |
| `upgrade`      | It stopped, writing nothing: a ledger entry would be lost, or the gate would be red                |
| `handoff`      | The book was written without every picture or in fewer formats than asked; a checked book is stale |

The `make` targets of this repository that call those commands end well on `0` and on `1`; only `2`
fails them. `make design-status` and `make design-decide` pass the `1` on.

## The document a command hands over

Every command has one document to hand over, and every document is set on one frame, written once
in `scripts/document.mjs` and held by `tests/test-document.mjs`. Seven commands hand theirs over
today.

| Command     | Document            | File                       |
| ----------- | ------------------- | -------------------------- |
| `status`    | Status report       | `status-report.html`       |
| `audit`     | Design audit report | `design-audit-report.html` |
| `find`      | Find report         | `find-report.html`         |
| `inventory` | Inventory report    | `inventory-report.html`    |
| `intake`    | Intake report       | `intake-report.html`       |
| `change`    | Change report       | `change-report.html`       |
| `upgrade`   | Release notes       | `release-notes.html`       |

- `--out DIR` writes the document into that folder, and nothing anywhere else. Without `--out` no
  file is written. A relative folder is read from where the command is run, never against the
  target. `--json` then has `files`: each file written, with `path` and `change`.
- The frame has six parts, always in this order, none ever dropped: the cover (the document's
  name, the repository, the date, the plugin's version, the scope examined); one page for the
  person who decides (the conclusion, the three things most worth attention, what they must
  decide); the findings by severity, each with its evidence; the recommendations, each with what
  it rests on and what to do; the next steps in order, each with the command to run; and what the
  document does not see, which lists the open rows of `references/limits.json` in its scope. A
  part with nothing to show says so in one line.
- A recommendation rests on a design principle the owner fixed, a standard, or a measurement on
  the repository. The frame refuses to draw a recommendation that names none of the three, a
  finding with no evidence, or more than three things on the page for the person.
- A design principle is one the owner fixed in the guide: a row `principle-<id>` of the context
  layer whose blueprint entry has `source: user` (`references/principles.json` holds the ones the
  guide offers, each with the options it favours). A principle the guide proposed settles nothing
  until it is kept on the decision sheet. The status report rests the call on a row of a choice
  such a principle speaks to on that principle; where two fixed principles favour two options, the
  standard stands and the disagreement is named.
- A direction of the guide (`references/directions.json`) gives each of its values a reason: a
  principle the owner fixed that favours it, the catalog principle the direction follows, or its
  character; a fixed principle that favours another option is named in that reason.
- A document is made from the facts of `--json` and from nothing else. It reads no clock: the date
  on the cover is the day of the repository's last commit, and the revision beside it carries a
  mark when work was not yet committed. The same repository gives the same page, byte for byte.
- The page is drawn in the repository's own look, read from its design tokens file by
  `scripts/family.mjs`, which the handoff book uses too; a repository without one gets plain
  values.
- `--format pdf` also prints the page to a pdf, with the browser in the target repository's own
  packages, through the one function that prints a page (`printPdf` in `scripts/stage.mjs`), which
  the handoff book uses too. Where the repository has no browser the page is still written,
  `not_written` says why, and the call ends with `1`. Two pdf files of one page are not the same
  bytes: the browser writes the moment of printing into the file.

## What decide reads and writes

`scripts/decide.mjs` gathers the questions that wait on the owner into one sheet. Without answers it
writes nothing. It reads two sources.

- **A row nobody confirmed.** The same rows status lists, by the same rule, with the recommendation
  and the basis status gives. A row is marked hard to undo where the closed list of `waiting.mjs`
  names what it holds, whatever its layer: the root colour (`source-color`) among the rows the
  guide writes. A question of the waiting list whose item the list names is marked too, whatever
  its row says or does not say; and the question `change --to` asks carries the mark by the same
  list.
- **The waiting list.** Questions that wait on the owner and are not rows of a design ledger, when
  the repository has them. It is not a ledger of the contract; the gate reads it only for the
  decision sheet and the wall (see "Questions only the owner answers"). It is kept in one of two
  shapes, never both: `design/waiting/<id>.json`, one file per question named after its id, or
  the older `design/waiting-list.json`, one shared file with `version` 1 and `rows`. In a folder,
  a file that is not `.json` is no question and is left alone; two names that differ only by
  capitals cannot be read. A row has an `id` and a `question`, and may have a `kind` (`question`,
  the default, or `permission`), a `group` (the heading it is printed under), a `recommendation`,
  a `basis`, `hard_to_undo` (true or false), a `where` (the record that states it), an
  `if_refused` (what refusing costs), an `item` (the one thing it is about: `decision:ID`,
  `pattern:NAME`, `source-color:VALUE` or `logo:ID`, among others) and `asked_on` (the day an agent asked it). A row of
  kind `permission` is something only the owner gives, step by step: it is listed, takes no
  answer, and is not counted. The questions of a folder are listed in the order of their ids.

A call only a person can make that the ledger has no row for is listed too, with the command that
records it; decide cannot take its answer.

Answers come from a file, one line each: the id, then `giữ` (or `keep`), `bác` (or `refuse`) with
a sentence saying what to change, or a value in the person's words. Each answer is written where
its question lives, with the name of the person and the date.

- **In the ledger,** only the note of the row changes: the clause that said nobody confirmed it
  becomes `confirmed by NAME on DATE`, `refused by NAME on DATE: SENTENCE` or
  `answered by NAME on DATE: VALUE`, put last in the note. The ledger has no key for who answered
  and when, and gains none: a repository that adopted earlier needs no newer tool to pass its gate.
  A kept answer to a row the guide writes from the blueprint is also listed under `confirmed` of
  its layer in `design/blueprint.json`, where the guide reads it. A row whose `source` is the
  blueprint alone (`product-type`, `conformance-level`, `source-color`) does not say its value, so
  the note says it, last before the answer: `about KEY VALUE`, the choice of the blueprint and the
  value it held when the owner answered. The file of answers holds the note with it.
  When the guide runs again it writes each of its rows again, and carries the owner's answer onto
  one, the note byte for byte, only where two things hold: an answer of the owner holds the words,
  as the gate reads them (a file of `design/answers/`, or the same words on the main branch where
  the branch left it), and the row says the very thing answered: the same `layer`, `kind` and
  `source`, the same words before the answer, and for such a row the same value. Anything else is
  the guide's own row: words written by hand on a branch, a value changed in the blueprint, or
  other words of the guide's, are asked again, or stand with no name where the blueprint lists the
  choice as `confirmed` (limit `decide-guide-rewrites-an-answered-row` says what that leaves).
- **In the waiting list,** the row gains `answer` (`keep`, `refuse`, `value`), `said`, `by` and
  `on`, and stays. In a folder only the files of the answered questions are written.
- **In `design/answers/`** (since 0.131.0, spec 0031), one new file for the words the call adds or
  changes at the five places, `<day>-<n>.json`, the day of `--on` and the next free number of that
  day, with its mark (see `contract.md`, "Not a ledger: the owner's answers"). A call that changes
  no words writes none. It is listed in `files` (`create`) and in `recorded.changes`, and
  `--dry-run` names it. The gate takes words a branch writes only where such a file holds them.
  Since 0.132.0, where the main branch holds `design/owner-keys`, the file carries `repo` and is
  signed, `<day>-<n>.json.sig`, by the key of the person `--by` names, who must be in the keys:
  decide prints the file and its entries, then signs (a security key asks for a touch). Where it
  cannot sign it writes nothing and ends with 2; `--dry-run` signs nothing.

**The owner's keys.** `--owner-key FILE [--by NAME]`, alone, writes `design/owner-keys` and its
signature (see `contract.md`, "The signed layer: the owner's keys"): `FILE` is the public key of
the person `--by` names (git's `user.name` without it). The first call draws the code of the
repository and signs with that key; a later one adds the person, or replaces their key, and signs
with a key the main branch's file holds. It refuses, writing nothing, a file that is no public key,
a name the file cannot hold, a branch that carries answers, and keys it cannot sign. It prints the
key's kind and fingerprint, whether it asks for a touch, what to commit and merge, and the advice:
a key of its own for the answers, a security key that asks for a touch, never the key that pushes
code. An agent never runs it.

**Asking.** A building agent that meets a question nobody answered asks it with `--ask QUESTION`,
`--recommend TEXT`, `--because TEXT` and one of `--hard-to-undo` or `--easy-to-undo`; `--item`
names what it is about, `--id` its id (else one is made from the item, or from the words of the
question). Decide writes one new file under `design/waiting/` and touches no other file, so two
branches that each ask merge with nothing in common. It refuses, and writes nothing, when the
question is not whole, when its id waits already or is a row of the ledger, and when the waiting
list is still one shared file. It then tells the agent to go on with its own recommendation, or,
for an item of kind `pattern`, `source-color` or `logo`, to stop: those are the owner's calls, and
the wall holds them. On a repository whose copy of the tool predates the item `logo:ID`, decide
refuses to ask it and names `upgrade` first, since that gate would read the question as broken. `--split` turns the shared file into one file per question; it writes the files from
memory, reads them back, and writes nothing if one question would not come back the same. The
shared file's own `about` is not a question and is printed, not kept.

**A value carried out** (since 0.138.0, spec 0033). Where a row's `source` is the blueprint alone
and its id names one choice, a value answered for it is carried out when the words are one value of
that choice: one of its values, as `change --to` takes them, or for `source-color` one colour
`#rrggbb`, written in small letters whatever the owner typed. Decide writes the value into
`design/blueprint.json` with who answered and when (`answered.KEY`, `{ by, on }`, and the choice
under `confirmed` where the guide proposed the layer), the note says the value it now holds
(`about KEY VALUE`), the file of answers holds both, the release notes gain an entry for a choice
that changes, and the guide runs, so the stylesheet follows. When the guide writes the row again, it
keeps that very note. The sheet lists such an answer as «carried out». Words are never read as a
value: a refusal, or words that are no value of the choice, are recorded and nothing else changes;
the value that takes a refused one's place goes through `change --to`. The sheet says of these, and
of these alone, that no command changes anything for them. One answer that cannot be taken refuses
the whole file. `--dry-run` prints each file a run would write
and what would change in it, and writes nothing.

**A verdict on a screen** (spec 0024; since 0.139.0, spec 0034). A list of what a builder chose
alone, `design/waiting/chosen-<screen>-<n>.json`, is answered by its id: `nhận[: WORDS]` (taken) or
`chưa nhận: WORDS` (not taken, words needed), and a line `ID reading JSON`, the machine's reading of
the words: `changed`, the numbers of the choices they touch; `kept`, with «chưa nhận» only, those
they praise; and one row, `structure` or `judgment`. «chưa nhận» needs the reading; «nhận» takes
one only with words. Decide writes the list's `verdict`, `said`, `by`, `on`, and each choice's mark
(`changed` where the reading touches it; taken, `agreed` for every other choice shown and none for a
quiet one; not taken, `agreed` where kept and `no-verdict` elsewhere), and `repeats` where the row
replaces one an earlier verdict wrote. It writes the reading's row in the structure ledger or as a
judgment of `design/decisions.yaml`, and, where words not taking a screen keep choices, a second
judgment, `<list id>-kept`, in the layer of the reading's judgment (`patterns` where the reading's
row is of the structure ledger), whose note ends `kept: <what>`. The gate reads the marks by
`judged-list.mjs` of the tool; on a repository whose copy predates it, decide refuses a reading with
«nhận», and a `kept` with «chưa nhận», naming `upgrade` first. It refuses, writing nothing, a list already judged, a
reading with no words, a number outside the list or in both `changed` and `kept`, and `kept` with
«nhận».

**The pictures a verdict carries** (since 0.140.0, spec 0034). `review <screen> --keep-shots` keeps,
for the newest list of the screen with no verdict that does not only declare the eyes (a list every
choice of which is of kind `other` and rests on `decision:plug-<socket>`), the light pictures at the
widest width the repository declares, one of each state the screen list reaches, as
`<git-common-dir>/design-assembly/shots/<list id>/<state>.png`, the folder replaced on each run: the
new files are written to `<list id>.writing-<pid>` beside it, the folder there is moved to
`<list id>.before-<pid>`, the new one is moved into its place, and the old one is removed last; a
write or a move that fails puts the old folder back, so the pictures kept before stay. A state the
review drew no picture of is named in the answer (`no picture kept of <state>`, and `missing` with
`--json`); where it drew none at all, nothing is written and the review ends with 1. A folder whose
`taken.json` has a `list_mark` that is not this list's is not written over: the review ends with 1
and says the folder holds the pictures of another list with the same id.
`taken.json` holds `list`, `list_mark` (the sha256 of the list's id, item, `chosen_on` and each
choice's `kind`, `what`, `where` and `basis`), `screen`, `width`, `commit` (null
outside a commit), `clean` (whether the tree held no change not committed), `screen_file` (the file
the screen list names for the screen's route, or null) and `hashes`: the sha256, in hex, of the
bytes of the screen's file and of each file a choice names in `where` (the `where` without its
`:LINE`), by its path, for the files there are inside the repository. With `--json` the answer's `kept` names each picture
as `<list id>/<state>.png`, or gives `problem`; a folder that cannot be written (or a repository not
in git) ends the review with 1 and writes nothing more there; a screen with no such list is refused
with 2 (`no-list`) before anything is drawn. Under each list that waits, the decision sheet prints
one line: the folder, its pictures, the commit (twelve characters), and the files of `hashes` whose
bytes differ today, or that it cannot tell where `hashes` has no hash of `screen_file`; or `no
pictures:` and why (the list only declares the eyes, the repository is not in git, none was
kept, or the folder's `list_mark` is another list's: two worktrees numbered their lists the same). With `--json` the list carries it as `kept_pictures`.

A row from a verdict uses, to avoid, the pictures of its own list, for the `what` of the choices
marked `changed`; and, to follow, those of the first list of the same screen taken after that
list's verdict, by the day of the verdict and on one day by the list's number, for the `what` of
its choices marked `agreed`. A judgment of praise uses its own list's pictures, to follow, for what
its note keeps. Once the verdicts of a call are written, decide copies into
`design/shots/<list id>/` the `.png` files and `taken.json` of each list judged that a row now uses,
from the shared folder, deleting the `.png` files the folder held that the shared folder does not;
then it removes the shared folder of every list judged. A shared folder whose `taken.json` has a
`list_mark` that is not the judged list's is left as it is, neither copied nor removed, and the list
gets the note `the pictures in the shared folder were kept for another list with the same id`; a
`taken.json` with no `list_mark` is taken as the list's. A list judged with a row whose pictures are
not there gets the note `no pictures in the shared folder, so its row goes in words alone` among the
changes of its file. Of the lists rows used before the call, whose pictures
are in `design/shots/`, those no row uses after it have their files deleted, each named as
`deleted`. A dry run copies, clears and deletes nothing.

The brief of a screen whose `family` is that of the screen of the row's list gives the row
`pictures`, on its line of the rules slot and on its entry of `readings`: `{ "avoid": [{ "file",
"part" }], "follow": [...], "open": [file, ...] }`, each file of `design/shots/`; or, where none of
the row's lists has pictures there, the words `no pictures: …`. `open` names, once each, the picture
of every list the row uses, to avoid and to follow alike, as its screen opens: the file of the first
state of that screen's row in the ledger of screens (`ready` where the row names none), or the
list's first picture where that state has none. A screen of another kind, or of none, gets no
`pictures`. The text prints `open before you build:` and those files, then each picture, under the
row's line. The brief also gathers every file of every row's `open`, each once, into the top-level
`pictures_to_open`, and the text prints them on its third line, after the count of slots. The review pack gives the same rows
as `rows_from_verdicts`, each with `row` (the judgment's id, or where a row of the structure ledger
stands), `where`, `said`, `on` and `pictures`. `decide --chosen` refuses, with 2 and nothing
written, a list with a `reading` of a row that has pictures for its screen when the reading's `what`
names none of those files (`design/shots/<list id>/<state>.png`), or names one that is not the
row's.

Decide ends with `0` when no question waits, `1` while questions wait on the owner, and `2` on a
wrong call, answers that cannot be taken, or a repository it cannot read.

## What upgrade reads and writes

`scripts/upgrade.mjs` brings the installed plugin's tool into a repository that already runs a
copy of it. It reads the tool stamp, the repository's copy of the tool, the ledgers the tool writes,
and the repository as its gate reads it. Before it writes anything it prints, every time:

- **The tool files.** Each file of `tools/design-assembly/` that is created, updated, or deleted
  because the installed tool no longer has it. Names that start with a dot are left out, as they
  are from the tree of the stamp.
- **The ledgers the tool writes.** The design tokens file, the component manifest and the column
  types file, each as the installed tool would write it now, when this repository's checks name
  it. Each is compared with the file as it is, entry by entry: a token is one entry, a word of a
  list is one entry, a record of a list is read by its `name`, `id` or `file`, and anything else is
  followed down to its values. So a relation a component lost, one name in its `parts`, is one
  entry removed. The ledgers are written again only when the tool changes.
- **The decisions that change state.** Each row of `design/decisions.yaml` held one way under the
  repository's copy, run as its gate runs it, and another under the installed tool on the
  repository as the upgrade would leave it.
- **The gate.** The design-assembly step of the repository's gate, run by the installed tool on the
  repository as the upgrade would leave it: green, or red with each problem.

It stops and writes nothing, ending with `1`, when writing the ledgers again would remove an entry,
or when the gate would be red. `--accept-lost-entries` and `--accept-red-gate` say the person read
that and accepts it; the skill asks the person before passing either.

It writes the tool folder, the stamp, the gate step `mk/design-assembly.mk` and the ledgers the
tool writes. The gate step is the plugin's whole: one that differs from the installed plugin's, or
is missing, is written again, said under `gate step` before it is, and the gate after upgrading is
measured with it. It never writes a ledger row a person wrote, the stylesheet, the Makefile, or a
tool of the repository's own. Under the `ledger-shapes` row it adds, said under `check` before it
does, the checks `taken-down`, `choose-first`, `release-notes` and `floating-parts` when the tool data lacks them,
and `family-core` on a repository that declares its family, `floating-parts` only where the
repository lists the adapter's test browser, with its browser test when the
repository has none; it lists the conform records that test will hold and runs no browser. A repository with no copy of
the tool has nothing to upgrade: that is a wrong call, ending with `2`. `--remove`, in the
specification, is not built (limit `upgrade-has-no-remove`).

The version an upgrade brings is held in this plugin's own repository: `references/releases.json`
records, for every version, the git tree of `templates/`, of `scripts/` and of the tool, and that
repository's gate fails when they are not the trees recorded for the version the plugin says it
is, or when a version main has released is recorded again. `make plugin-version VERSION=x.y.z`
records a version.
