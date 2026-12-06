---
name: new
description: Guide a person through the decision layers of a design system for their repository — product context, the three to five design principles the owner fixes first, whole design directions drawn on the repository's own screen in light and dark, and foundations today — with a recommendation at each layer that says which principle or standard it rests on, then generate the design tokens, the checks that hold them and the ledger rows that record them, so Claude Code can build screens without guessing. Use when the user wants to create, set up or start a design system in a repository that has no brand values of its own yet, choose a brand colour, type scale or corner radius for a repository, or when the audit's `next:` line names this skill. For a repository that already has its own brand values, use the adopt skill instead.
---

# Guide a person to a design system Claude Code can build from

One flow for everyone; only the number of stops differs. A newcomer may not know what a design
token is. A professional designer arrives with a brand and wants it kept.

Scripts are in `${CLAUDE_PLUGIN_ROOT}/scripts/` (if the variable is not expanded, use the `scripts/`
folder two levels above this file). Layer pages are in `${CLAUDE_PLUGIN_ROOT}/references/layers/`.

## Words

Every name you show comes from `references/vocabulary.json`. Keep the term in English in every
conversation language, and explain it in one clause the first time it appears. Do not coin a word
for something the list already names, and do not use a word its `avoid` lists.

## 1. Start from init

The setup is one command for every route (spec 0030). Run `/design-assembly:init`: its draft,
`node ${CLAUDE_PLUGIN_ROOT}/scripts/init.mjs --target <repo> --dry-run` with the session's flags
as the init skill gives them, says where each of the seven parts stands and where the route takes
it, how many cards wait for the owner, the inputs the setup uses (`inputs:`), the repository's
check and its parts, and every file it will write. Then `init.mjs --target <repo>` lays the ledgers,
the blueprint and the foundation, whoever is there: from a design file the owner put in the
repository (or gave with `--design-file`), else from the first recommended direction. The
blueprint says nobody reviewed it (`status: unreviewed`), the stylesheet says «máy chọn, chưa ai
duyệt», and what is easy to change again is declared on the setup's list (`chosen:setup`), one
line each, with what it rests on and the command that changes it.

Every file of the setup is written by a command of the plugin, never by a session. While the setup
is open the plugin's guard stops an edit of a file of the repository, a commit, a reset and a
branch made by hand, and names the command that does the thing. This guide is how the person reads
what the setup laid and gives their answers: it writes no file itself. The way out, at any time, is
`init.mjs --target <repo> --abandon` (with `--dry-run` first to see what it puts back).

`apply.mjs --target <repo> --dry-run` previews the blueprint at any point: it ends with `0` when
there is nothing to say, `1` when a built layer is not decided yet or a write would be refused,
and `2` when it refuses (a wrong call, no floor, a blueprint it cannot write from), the reason on
the error stream. `--json` gives the blueprint layer by layer, the `recommendations` and the files
it would write. It refuses where the stylesheet has a primary color role with a hue of its own, or
where values were adopted: that repository takes `/design-assembly:adopt`, which keeps its values.

### A family, once

The preview may print a line that starts with `family:`: this machine keeps the core of a family
of products, and this repository declares none. Ask the person that one question, as printed, and
nothing more about it, before any card and before any question of a layer. Yes: follow `/design-assembly:core`, step 7. No: run
`core.mjs --target <repo> --decline`, and the repository is not asked again. A repository that
already declares its family is not asked.

On a repository of a family, run `core.mjs --target <repo> --inherit` once the setup laid the
blueprint (`/design-assembly:core`, step 8). Then a choice the blueprint marks `inherited` with
`hold: locked` is not asked, and one with `hold: default` is shown filled in. A change of either is
the owner's, with its reason, put on the sheet with `decide.mjs --ask`: the guide refuses a locked
answer changed without an exception, and a default changed without its reason. At the end, read
out the lines under `answered by the family core`: each answer not asked, with who settled it and
when.

### Reading the blueprint

The blueprint the setup laid, `design/blueprint.json`, is read here, never written. Its shape:

```json
{
  "version": 1,
  "status": "unreviewed",
  "depth": "hand",
  "layers": {
    "<layer id>": {
      "status": "decided | planned",
      "source": "user | proposed | repo",
      "choice": { "<choice key>": "<value>" },
      "why": "one or two sentences",
      "rejected": [],
      "declared": ["<choice key the setup chose alone and declared>"]
    }
  }
}
```

`source` says who an answer came from: `user` once the owner gave it on the sheet, `repo` when it
was read from the repository or a design file, `proposed` for what the machine chose. The context
layer lists the design principles, each with its `source`. Every layer of `references/layers.json`
has an entry; a layer with `built: false` is `{"status": "planned"}`.

### Then the plugs, once

`init` runs the setup step of the plugs once, with what the session passed it: `--skill <name>` for
each skill or slash command the session lists, `--server <name>` for each server it has, and
`--needs-sign-in <name>` for each server that waits for a sign-in. Give each name a flag of its own,
written out in the call, never several names in one value, whether joined by a space or
joined by a comma or a semicolon: the command refuses such a value as a wrong call. To see that step alone,
run `node ${CLAUDE_PLUGIN_ROOT}/scripts/plugs.mjs --target <repo> --short --session --dry-run` with
the same flags; with `--dry-run` it writes nothing.

- When no measured plug is in the repository or this session, the step does not stop: say its line
  in one sentence and go on.
- A line that starts with `falling back` says a chosen plug is not here: say it as it is.
- The step may leave questions on the waiting list (`design/waiting/plug-<socket>.json`): they wait
  on the same sheet as the other cards. The person runs `/design-assembly:plugs` again whenever
  they like.

## 2. Show the whole picture

List the layers from `references/layers.json` in order, each with where it stands: laid from the
recommendation and declared, read from the repository, or not built yet. A layer that is not built
has no question for the person in this version: say so in one line. Invite the person to say
anything they have already decided, in any form: what is on the closed list of the owner's cards
is their answer on the sheet (step 3), and anything else is a line of the setup's list they may
strike (step 4). This is not a stop: go on in the same message.

Infer the depth; ask only if unclear. **Hand it to Claude**: no design preferences stated, and the
person looks only at the final review. **Review each layer**: the person looks at each sheet below
before answering its card.

## 3. The owner's cards, on one sheet

What only the owner decides is a closed list (spec 0028): the design principles, the direction
(its source colour), the questions of the table of colour roles (the sidebar, the neutral family,
the status tones, the chart roles), the icon set, and the words of a mark where there is a mark.
Each is a card on one sheet: run `/design-assembly:decide` and put the sheet to the person, all at
once, never a question outside it. The number of cards is the draft's `cards:` line.

Before a card, show what it is about, as below. A letter or the person's own words are their
answer: record the answers with `node ${CLAUDE_PLUGIN_ROOT}/scripts/decide.mjs --target <repo>
--answers <file> --by "<their name>" --on <today>`, one line per card, `<card id> <answer>`, where
«giữ» keeps the card's recommendation. The command writes each answer where it belongs (the
blueprint, the ledger, the waiting list), with who gave it and when, then applies the blueprint
again. Never record an answer the person did not give: `answered`, `confirmed`, `source: user` and
«chủ repo chọn» come only from `decide`, from the person's own words in this session.

### Design principles

The principles are three to five short statements of what the design favours when two good options
pull different ways (`references/principles.json`). The setup proposed three that suit the product
type; their cards ask the owner to fix each as written or replace it with one they hold. Offer
first the catalog principles whose `suits` lists the product type, each with its statement and what
it favours. A principle in the person's own words is their answer to the card, in those words.

From here on every recommendation rests on something, and you say what: `apply.mjs --target <repo>
--dry-run --json` gives `recommendations`, each with the option and its `basis`. A basis of kind
`principle` names the principles it rests on: quote them. A basis of kind `standard` says no
principle the owner fixed speaks to the choice, or that two of them pull different ways
(`conflict`): say so. Only a principle the owner fixed settles anything. Read out each `hint:` the
preview prints that a value goes against a fixed principle.

### The direction

The person sees whole directions before any single value: a colour, a type scale and a corner
radius that go together, drawn on the repository's own screen in light and dark. Run `node
${CLAUDE_PLUGIN_ROOT}/scripts/specimen.mjs --target <repo> --section direction` (add `--color
<colour>` when the person has a colour of their own). It draws the three directions of
`references/directions.json` that agree best with the principles the owner fixed, the best first,
with what each follows and which fixed principle it goes against. Put the sheet in front of the
person in whatever way the session allows (the browser pane, the picture, or the path to open), and
recommend A with the reasons the sheet prints.

The person's letter is their answer to the card `source-color`. "Warmer", "lighter", "less loud":
run `--around <colour>`, which draws one step in each direction by fixed amounts, and ask again
with the new letters; never move a colour by your own estimate. Every option on the sheet already
meets the conformance level: where a source color does not reach the contrast ratio, the sheet
shows the primary that does, and its note says it moved. Read that note out. A source color the
machine proposed is a placeholder, not a brand decision: say so.

### Values read from a design file

A design file the owner gave (a saved `.fig`, inside the repository or outside it) answers what it
holds: its values are **read**, not chosen. With a person there, once the owner picks it, record it
with `node ${CLAUDE_PLUGIN_ROOT}/scripts/decide.mjs --target <repo> --read-from <path>`: it records
the values with `source: repo`, `read_from` (the file's name) and `read` (the keys it gave), then
the guide applies them; the decision sheet does not ask them again. With no one there,
`init.mjs --starter --design-file <path>` records the same. A value read from a file is never
recorded as a person's answer.

### The colour roles

The neutral family: show `specimen.mjs --target <repo> --section neutral`, pure grey (`grey`, the
floor's own family) and grey leaning to the source colour (`tinted`), in light and dark, with the
ratio of `--muted-foreground` on `--muted` and the lowest pair. Recommend pure grey. "Kept from the
floor" stays an answer: say that the floor's own muted text is below the threshold on this floor,
so keeping it turns the gate red.

The status tones: show `specimen.mjs --target <repo> --section status`, each tone of the plugin's
closed list (`references/status-tones.json`) in light and dark. The error tone is always taken, and
a tone not picked writes no role. Recommend the error tone alone unless a screen already says that
something went well, needs attention, or is only information. Never offer a hue of your own.

### The sidebar and the chart roles

These two questions of the table of colour roles are asked in words (`status.mjs --roles` prints
the table; `references/color-roles.json` has each question's `question`, `recommended` and `why`):
`color-roles-sidebar`, whether the sidebar's primary, its text and its ring follow the primary
colour or are kept from the floor; and `color-roles-chart`, whether the five chart roles are kept
from the floor. They are cards of the one sheet (`/design-assembly:decide` lists them), not a stop
of the build. Recommend what the table recommends and give its `why`.

Each answer is the card's (`color-roles-neutral`, `color-roles-status`, `color-roles-sidebar`,
`color-roles-chart`): «giữ» keeps the recommendation and its value, `grey` or `tinted` names the
family, `error, success` names the tones, `floor` keeps the floor's roles. A question the person
leaves open waits on the owner: say which roles keep the floor's value until then. A brand that has
its own colour for a status tone says so in the owner's own words, put on the sheet with
`decide.mjs --ask`; never propose one.

The typeface the person chose may need a row of the sources ledger: the build writes it with
`font-source.mjs` (step 4), with the licence the package states or «không nêu». Nobody is asked.

### The icon set and the mark

The icon set is a card (`icon-set-<id>`) the setup put on the sheet before anything is built: the
set the code already imports, else the one the starter kit's pieces import. Put it to the person:
keep it, or name another.

The mark: with no row of the kind `logo` in the sources ledger, nothing is asked, and the mark is
the floor's, the product's name set in the heading typeface. Never draw, generate or fetch a mark,
and never offer a letter in a box made from the name. A mark the repository keeps comes in through
its row: `node <plugin>/scripts/logo-source.mjs --target <repo> --file <path>:<role>:<variant>`,
once per file already in the repository (roles `mark`, `wordmark`, `lockup-horizontal`,
`lockup-vertical`, `favicon`, `app-icon`; variants `color`, `mono`, `inverse`), or `--package
<folder>` for a mark an outside plug of the brand assets socket built once the owner chose it. A
mark the repository keeps is its asset, as its code is: the command records the row's licence by
that rule (`licence_from`), and nobody is asked about it. Which mark the product shows, and the
words in it, are the owner's cards.

## 4. What the machine chose alone

Everything else the blueprint holds was chosen by the plugin's recommendation and is declared on
the setup's list (`chosen:setup`), one line each: the product type and the conformance level, the
type scale and the corner radius of the direction, the typeface of text and of headings, the
spacing unit, the floor's motion and both theme modes, how a record of a list opens, what the
repository declares for everyone who opens it, and, where the repository's screens already draw
the library's table, the height those rows keep (spec 0030, M8). None of these is a card.

The person may look at any of them: `specimen.mjs --target <repo>` draws the full sheet, and
`--section typeface` and `--section record` draw the typeface and how a record opens. A line the
person disagrees with is struck on the sheet, as a line of a screen's list is, and the line itself
says the command that changes it. Read the line out; never change the value yourself.

A brand font comes in through its row of the sources ledger, from what the repository already holds,
with `node <plugin>/scripts/font-source.mjs --target <repo> --family "<name>"` and one of
`--package <name>` (a package the lockfile pins), `--files <path>,<path>` (font files already in
the repository, each hashed where it is), or `--loader <module>` (a font the build's loader
fetches at build, as `next/font/google`: the row pins the family by name, its weights and the
loader at the version the lockfile pins, read from the call in the code). Never fetch, download or
copy a font. The command records the licence the package states, or «không nêu» with where it
looked; nobody is asked a licence.

## 5. Final review

Run `specimen.mjs --target <repo> --section review`: it draws the screen as it was beside the
screen as it is now. Show that first. Then the preview, `apply.mjs --target <repo> --dry-run`, and
read out:

- the design principles, each with its source, and any `hint:` that a value goes against one;
- one line per layer: what was chosen and where it came from (`user`, `proposed`, `repo`);
- the primary for light and dark and the contrast ratio each reaches, and any note that the source
  color had to move;
- the type scale and the corner radius, and any note about small type sizes;
- the typeface, the neutral family, the status tones, and the owner's word for each question of
  the table of colour roles, with any question still open;
- the lines of the setup's list.

Quote the numbers the scripts print; never estimate a contrast ratio or a size yourself. Every
card still open stays on the one sheet. The blueprint stays `unreviewed`: what the owner answered
is recorded as theirs, row by row, and the rest says a person has not confirmed it.

## 6. What the build wrote

`init` ran the build when it laid the foundation, and `decide` runs it again after each answer;
read out what it printed. Each step is a command, run again the same way when the person asks.

1. `node ${CLAUDE_PLUGIN_ROOT}/scripts/apply.mjs --target <repo>`. It writes the tokens into the
   stylesheet, its rows into the ledger `design/decisions.yaml`, the component manifest
   `design/component-registry.json` read from the component source, the design tokens file
   `design/tokens.json` read back from that stylesheet, the tool's data `design/theme.json`, a
   decision record per layer under `design/decisions/`, and installs the checks into the
   repository's gate. `references/checks.md` says what each file is. If a tokens file or a
   component registry was already there and says something else, it is kept and the script says
   so: tell the person.

   It also writes `.claude/rules/design-assembly.md`: the rules it now holds here, where the
   agent that builds the next screen reads them first. It names only what is installed. The
   page opens with what the owner fixed before any value: each principle that is theirs and the
   direction they took, one line each. A principle the owner has not fixed is named there as
   settling nothing.

   The preview's list of files is the full list of what is written. Beyond the files named
   above it holds the starting tables a person owns from then on (`design/column-types.json`,
   `design/states.json`) and the file derived from the first (`design/columns.json`).

   The generated block sets the tonal palette of the source color (`--palette-primary-*`), the
   primary color role, the text on it and the focus ring, in light and dark, the corner radius,
   and, once answered, the typeface of text and of headings. Every other color role has a line
   in the plugin's table of colour roles (`references/color-roles.json`; `status.mjs --roles`
   prints it): where its value comes from and the pairs it is measured in. The sidebar's primary,
   its text and its ring follow the primary colour once the owner says so; the neutral roles and
   the status tones are written by their formulas once the owner chose a neutral family and the
   tones; the chart roles keep the floor's value. Each of those is a question of the table, asked
   once for its group in step 3 as a card, and `decide.mjs` records the owner's answer in the
   blueprint under `layers.foundations.roles.<question>`, with `source` (`follows`, `formula` or
   `floor`, as the question takes), `by` (their name) and `on` (the day, YYYY-MM-DD). Never on the
   owner's behalf. This step does not stop to ask: a question with no answer waits on the
   owner, and `status` names it. Say so if the person expects the whole theme to turn to their
   colour.

2. `node ${CLAUDE_PLUGIN_ROOT}/scripts/adopt.mjs --target <repo>`, with no flags. The guide writes
   only the rows for what it generated; this adds the rows for what the floor already proves with
   its lint rules and guard tool. Without it the audit still shows those decisions with no row.
   It ends with `1` when it still lists a question under `needs a person`: that is not a failure
   of this step.
   Then the icon set: `node ${CLAUDE_PLUGIN_ROOT}/scripts/icon-source.mjs --target <repo>`, with
   nothing named. It writes nothing and says which set is recommended: none where the sources
   ledger has an icon set row; the set the code already imports, where it imports one; else the
   set the pieces of the starter kit import, read from the plugin's data, so the repository holds
   one set and not two. Put it to the person: take it, or name another. It installs nothing: a set
   the lockfile does not pin is installed the way the repository installs a package, then its row
   is written with `--recommended` (or `--package <name>` for another set, `--folder <path>` for
   icons kept as files). Which set the product takes is the owner's call, never yours: `init`
   put its card (`icon-set:<id>`) on the one sheet before the build, so the owner answered it at
   the final review and the command says `chosen: by …`. Where the card still waits, the command
   says so and goes on: the build does not stop, and a branch that adds the row is red at the gate
   until the owner keeps it. A set the owner refused gets no row. The command records the licence
   the installed package states, with where it was read, or «không nêu» and where it looked;
   nobody is asked a licence. Where the gate
   is installed, the row answers `icons` and the gate holds, from then on, that the code takes
   its icons from it: read out any `gate: red today:` line.
3. `make format`, then `make design-assembly`. Then the repository's own `make check`.
4. A failure of `make design-assembly` means a decision is no longer held. Read the message: it
   names the decision and what is wrong. Fix the cause, never the check.
5. `/design-assembly:audit` again. Give held, claimed and recorded from its `coverage` line as
   three numbers, with the `beyond the core` line beside them, then which tier the repository has
   reached and what the next one misses. `held` means this plugin's tool ran the check now and saw
   it fail on a changed copy; `claimed` means another check is named and was not run here. Never
   add the two.
   Then `node ${CLAUDE_PLUGIN_ROOT}/scripts/status.mjs --target <repo> --roles`: one line per
   colour role and per typeface, with its value in light and dark, where it comes from with the
   owner's word, and the rows of the ledger and the checks that hold it, then a `whole:` line.
   Read out the `whole:` line and every `not whole:` line: a value without the owner's word, or
   without a row and its check.
6. `make design-rate` prints a different count: every row of the ledger that names a check, held
   and claimed together, over all rows. Give it only with that explanation. Decisions of kind
   judgment have no check by design: the product type, the conformance level and the source color
   are a person's calls.
7. Repeat the `typeface:` and `font-loaded:` lines. The gate now holds that the typeface the
   stylesheet names is loaded, as the repository's build loads one. A font of the sources ledger
   kept as files is loaded by the block itself on the first build stack, which writes an
   `@font-face` rule for each file. A font that is a package: the person writes the one import
   line the guide prints at the top of the stylesheet, then runs the guide again. On the second
   build stack the guide writes no loading code: the person calls the build's font loader in a
   layout file, as the line printed says. The gate is red until something loads it. Say so.
8. Say how far the contrast check reaches: every pair the table of colour roles declares, in
   light and dark, at the threshold of the conformance level. Read out each `note:` line of the
   form `<pair> in <mode> mode measures <ratio>, below <threshold>: not checked until the owner
answers <question>`: that pair is the floor's, below the threshold, and becomes a check, red,
   once the owner keeps its roles from the floor. Until then it is held to the ratio it was
   measured at: it may get no worse. Once the owner lets a formula write its roles, it passes
   from the moment the guide writes them. Never change a colour to make it pass.
9. Lines that start with `note:` and `hint:` mean different things. A `note:` says a rule is not
   met today and names the place: no check was added for it, or, if the row was already there,
   its check stays and the gate fails. A `hint:` says nothing is wrong: it names something the
   person may want to do later. Read both out, and never call a hint a failure.
10. Repeat the `column types:` line. The guide wrote `design/column-types.json` with six starting
    types if there was none: its sample lengths are a proposal, and the file is the person's from
    now on. A field names its column type with a `display` key in the data model. With the first
    field that does, the guide also holds `display-kind` and installs the typed table parts
    (`TypedTable`, `TypedRow`, `TypedHead`, `TypedCell`), which the repository then owns; before
    that it prints a `hint:` and installs neither. Adding a `display` key changes the data model:
    follow the repository's own rule for such a change.
11. Repeat the lines for `state-matrix`, `labels`, `error-copy` and `notification-channel`. Where
    the repository already depends on the toast library, the guide installs the toast and the one
    module screens tell results through; otherwise it prints how to get them. Never install a
    package yourself: say in the summary what is missing and what adding it would give. This is
    not a stop.
    Then, for all four: a `note:` for one of them means the repository does not meet that rule
    today; read out the place it names. The list of states every screen must declare
    (`design/states.json`) is the person's from now on, and excusing a screen there needs a
    reason. Each of the four rows holds only what can be read from source; its note says what.
12. Kinds of screen. Repeat the lines for `test-screen-sizes`, `one-main-one-h1`,
    `no-sideways-scroll`, `wcag-aa`, `focus-after-action` and `row-actions-in-view`: where the floor's browser checks are installed, the guide
    wrote `design/screen-sizes.json` with 320 and 1440 and installed a browser test that checks
    every state of every screen at those widths. The widths are the person's from now on; the
    narrowest stays at 320 or less.
    Where the ledger of screens says what each screen opens with and offers, and the repository
    declares actions and roles, the rules page now says that a control of an action carries
    `data-model-action="<action name>"`. Repeat the line for `screen-actions-seen` when the script
    printed one: it installed `tests/e2e/screen-actions-seen.spec.ts`, which opens every built
    screen as each role of the model, entering by `tests/e2e/roles.ts`, and fails when a role does
    not see a button it may press, sees one it may not, or finds anything of a screen it may not
    open. When `status` says instead that `tests/e2e/roles.ts` is missing, the row waits for that
    file, and it is the person's: how a browser becomes each role (a sign-in, a stored session,
    nothing at all) is theirs to say. The guide writes no sign-in code, and neither do you: say
    what the file must hold, in the shape the line names, one way in per role, and let the person
    write it. Where they ask you to type it for them, write only the steps they told you, say that
    the file is theirs, and never fill a step they did not give. Then run the script again.
    A `hint:` that no page describes a kind of screen means the kinds are not held yet. The guide
    never writes such a page, and no page of a kind of screen is written during the setup: it is
    work after the setup's commit, never a step before Finish. Say so in the last answer. Once
    the commit is made, the person and the builder write one per kind of screen the repository
    has, never inside the setup, starting from the example `references/checks.md` gives under
    "Kinds of screen". Ask what a person comes to that kind of screen to do: that sentence is the
    main task. Propose the order of the parts from the screens that exist, and name as the reference
    one screen of the registry that declares every required state; a screen the floor shipped as
    its sample counts while it is the only one. Then run the script again: it holds
    `page-layouts` and `reference-implementation`, and records `primary-task`.
    Three rows are the person's calls, and the scripts cannot tell whether a person made them:
    `primary-task`, which the script writes with a note that nobody has confirmed it, and
    `information-order` and `copy-content`, rows of the ledger a builder adds once the setup's
    commit is made, never during the setup, as `judgment` rows of the `context` layer with no
    check and a `source` that names the page. These two are the one exception to the rule that
    only the plugin's commands touch the ledger. For each:
    when the person gave the answer or read the page and agreed, the row has no note; when you
    proposed it, its note ends with `a person has not confirmed it`, and the audit names the row
    as not confirmed. The scripts keep a row as a person left it.
    The browser test can go red on screens that were there before it: a state that follows an
    action and leaves nothing focused is a real fault of that screen. Never make it pass by
    changing the test or leaving the state out. This is work after the setup's commit, never
    during the setup, in this order: a line in `design/escapes.md` first (the fault, the layer
    `patterns`, what will be done); the states it names read out; then the screen fixed, which is the repository's own code: a control that waits is
    held in a way that keeps focus, and a control that leaves hands focus on
    (`references/checks.md`, "After an action"). A row whose actions leave the window on a narrow
    screen (`row-actions-in-view`) takes its column of actions from `TableActionsHead` and
    `TableActions`, which the guide installs with the browser test where the floor's table is; a
    waiting button's label is written with `HeldLabel`. Never pin a column with classes in the
    screen: the floor's lint rejects them, and the floor's components are not edited. The fix changes how a control behaves, so say it
    in the summary as your change, not as part of what the guide generated. A test of the
    repository that asserted the old behaviour changes with it.
    Say what a failed action does (`references/checks.md`, "A failed action"), and that a screen
    with an action done at once lists a state for that action failing. Where no toast is
    installed, say that the rule stands and the module that tells a failure is not there yet.
13. The system itself. Repeat the lines for `tier-direction` and `escapes`. The guide wrote
    `design/parts.json`, the parts of the code from the top down, once a kind of screen was
    described: the order is the plugin's recommendation, declared, not asked (spec 0028); the
    list is the person's to change from now on. A `note:` for `tier-direction` names an import that
    goes against the order today: no check was added, and moving the shared code is the
    repository's work. The guide also wrote `design/escapes.md` with no line: a fault every check
    let through gets a line there before the fix. Do not stop to introduce it.
14. Repeat the `target size:` line the script printed: the smallest control and the controls it
    could not measure. If it printed a note instead, some controls are below what the conformance
    level asks and no check was added: name them, and say that the components change first or the
    level does. That choice is the person's.

## 7. Finish

The setup is one change (spec 0028, spec 0030): run `node ${CLAUDE_PLUGIN_ROOT}/scripts/init.mjs
--target <repo> --finish`. It writes what only it writes (the first entry of
`design/release-notes.md`, the line of the repository's log where it keeps one in the floor's
shape), runs the repository's check part by part, and commits only on green: one commit of every
file the setup wrote, on `design-assembly/setup` when the repository stands on its default branch,
its message carrying the inputs and the tree it made. A part red at BASE is named and does not stop
it; a part green at BASE and red now stops it, names the part, and leaves the files for a person to
see. A file changed before the setup stays out and is named; what the check wrote is left out and
named. It never pushes. No other commit is made during the setup, and the way out is
`init.mjs --target <repo> --abandon`. Then a short summary: what was decided, the three numbers and what they do not
measure (whether the result looks good), what is not built yet, and that running this guide again
with the same answers changes nothing. A source color Claude proposed is a placeholder, not a brand
decision: say so in the summary.

Then follow the repository's own rules for finished work, if it has any: its agent instructions
may ask for a log line or a decision record for a choice like this one.

## Rules

- Never edit `tools/design-assembly/`, `mk/design-assembly.mk`, `design/theme.json`, the
  blueprint or the generated block in `src/index.css` by hand. A value changes through the command
  that writes it: the owner's card with `decide.mjs`, or the command a line of the setup's list
  names.
- In `design/decisions.yaml`, nothing is touched but by the plugin's commands. Rows another person
  wrote stay exactly as they are.
- Never weaken a check to make it pass.
- Never present a layer that is not built as if it were.
- Never change a choice the person stated without asking.
