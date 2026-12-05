---
name: bring-in
description: Read what a tool from outside made — a token file, a DESIGN.md, an export of variables, or a design system folder of tokens and a README — into one candidate direction that stands beside the plugin's directions on the sheet, with every expression and reference computed to its final value, and put each value that goes against one the owner settled to the owner as a question, the ledger winning until they answer. Says how a person gets a file from a design tool that has a plug file, the first way first, and keeps an export of variables that was brought in under the sources ledger with a pin, so a later change of the file is seen. Use when the user brings a design system or a token file from another tool ("use the tokens from this tool", "here is our DESIGN.md", "take the system we made elsewhere", "compare this export with what we have"). Not for taking a component into the store (that is intake), and never to write the values in directly.
---

# Bring a direction in from outside

What a tool from outside made is a candidate, never an answer: this command writes nothing to a
ledger or a stylesheet. It writes only questions to the waiting list, for the values that go
against values the owner settled. It calls no model and no network, and answers nothing for anyone.
Keeping the export it read (step 6) is a command of its own, which writes one row of the sources
ledger and nothing else.

Scripts are in `${CLAUDE_PLUGIN_ROOT}/scripts/` (if the variable is not expanded, use the `scripts/`
folder two levels above this file).

## 1. Get the file

Ask the user for the file or folder the tool made, or read it where they point. Read only what the
user names.

When the system still lives in a design tool and the user has no file yet, run
`node ${CLAUDE_PLUGIN_ROOT}/scripts/bring-in.mjs --ways`. For each plug file that lists them, it
prints the ways a person gets a file this command reads. Tell the user each way as it is printed,
in the order it prints them, the first first: the first is the way to lead with, the others come
after it. A way marked `not read yet` is one this command cannot read today: say so, with the
reason printed beside it. Do not say the bridge reads it, and do not turn its files by hand into a
shape the command reads.

A way that starts from the design file saved to the machine needs nothing but the plugin: the
plugin reads the saved design file itself, in memory, with its own reader, and takes its variables
as it takes an export of them. Hand the path of the saved file to this command as it is; never
download, install or build another reader for it. The line `on the machine:` under the ways says
what must be there. The design file itself stays where the user saved it: it should not be in the
repository, and the command refuses one that is. When the reader refuses a file, repeat its
sentence: the format may have changed, and nothing is guessed.

A tool's server in the session is not a way to bring a system in: it tells the setup step
(`/design-assembly:plugs`) that the tool is there, and this command asks nothing more of it. If the
user still asks for something to be looked up through it, the user starts it. Before each call to a
tool's service, say what is sent and where, as the line `sends:` under the ways says it, and that
the call costs one call of the account's quota. Call only its tools that read; never one that
writes to the design file or changes anything in the tool.

## 2. Run it

`node ${CLAUDE_PLUGIN_ROOT}/scripts/bring-in.mjs --from <path> --target <repo>`. The kind is read
from the path: a saved design file is known by its first bytes, whatever its name, and read as an
export of variables; a folder of `.tokens.json` files, the tool's own export of its variables with
one file for each collection and mode, is read as one export of variables, each file's collection
from its name (or its folder's) and its mode from the name the export writes in it, and a folder
where a collection has a light file and no dark one (or the other way) while another collection has
both is refused with the file it lacks, as is one where some files name no mode; any
other folder is a system of `tokens.json` and `README.md`, a `.md` file is a DESIGN.md,
a JSON file of variables by collection is an export of variables, any other JSON file is a token
file; `--kind tokens|design-md|variables|system` says it when that guess is wrong. Add `--json` for
the data, `--dry-run` to write no question. When an export of variables holds its source colour in
two collections with two values, the command refuses and names both: ask the user which, and run it
again with `--collection <name>` (or the collection's id, where two share a name); never choose one
for them.

It ends with:

- `0`: no value goes against a value the owner settled.
- `1`: questions wait on the owner. Not an error.
- `2`: a wrong call, or a source or a repository that cannot be read, or a source with no primary
  colour. The reason is on the error stream and nothing is written. Repeat the reason.

## 3. Say what it read

Tell the user the candidate's colour (and the token it was taken from), type scale and corner
radius, then each line under it as it is: what an expression or a reference was computed to, what the source does not say (the floor's
value is drawn), what was taken to the plugin's nearest value, what could not be read, and the
fonts it names (a typeface is chosen with its source, not here). For an export of variables, also
say each line of what it counted: the values read, the collections set aside as copies of a library
or hidden from publishing, the variables the foundations do not use, the values the export holds
none for, the axes of modes it did not carry and the mode it took, and colours below full alpha.

## 4. Draw it beside the plugin's directions

`node ${CLAUDE_PLUGIN_ROOT}/scripts/specimen.mjs --target <repo> --section direction --from <path>`
draws the candidate as the last direction of the sheet, on the repository's own screen, light and
dark, with the contrast it reaches. Dark is derived from its source colour, as for every direction;
a dark colour of the source's own is said beside it, not drawn. When the owner picks it, record it
with `node ${CLAUDE_PLUGIN_ROOT}/scripts/decide.mjs --target <repo> --read-from <path>`: its values
go into the blueprint's foundations as read from the file (`read_from`, `read`), and the guide
applies them. They are read, not chosen: never write them by hand, and never as anyone's answer
(no `answered`, no `confirmed`, no `source: user`). The decision sheet does not ask them again.

## 5. The questions

Each value against a settled one is a question on the decision sheet (`/design-assembly:decide`),
recommending the settled value: the ledger wins over an outside source.

A repository that adopted its values and never ran the guide has no decided foundations in its
blueprint. There the values it holds stand for the settled ones: the corner radius and the type
scale adopting holds with a check (`design/theme.json`), the primary colour role in light and in
dark where a person recorded it as the brand colour (the row `source-color`, with no note that
nobody confirmed it), and, for an export of variables, the typefaces the stylesheet declares. A
dark primary written as a mix in oklch is computed. A typeface the stylesheet takes from a variable
the build's font loader sets is the family the loader's call names; a loader of local font files
names none, so the family is read from the font file's name. A question says "the repository
holds", and where the value lives. Refusing it changes nothing either: the guide does not write over
adopted values, so taking the outside value is a change of the stylesheet the owner makes. A value
the repository does not hold is not asked about. A value it holds that cannot be read here (a mix in
another colour space, a variable nothing read sets, no dark mode at all) is never taken as agreeing:
the report says it on a `not compared:` line with why, and `--json` lists it under `not_compared`.
Pass those lines on to the person as they are. A refusal changes nothing by itself; the outside
value is taken only when the guide runs again and the owner picks it.

Each question names the hold its answer makes, as its item: `hold:<key>:<value>`, the value the
repository holds (for example `hold:dark-source-color:#6a9cff`). Once the owner keeps a question
that names a hold, that difference is asked about no more, from this source or any other, as long as
the repository holds that same value: the report says it on a `kept by the owner:` line with the
question and who kept it, and `--json` lists it under `kept`. A hold the owner kept in a question of
their own counts the same, when that question was asked with `decide --ask --item hold:<key>:<value>`;
a question written by hand with no such item names no hold, and bring-in cannot read one from its
words. A repository whose copy of the tool predates the hold item gets its questions without it.

## 6. Keep the export

An export of variables that was brought in is kept in the repository with a pin, so that a later
change of it is seen. The export holds the values of the user's design system: it enters the
repository only when the user puts it there. The user puts the JSON file in the repository, in a
folder other than `design/sources/` (such as `design/outside/`); never the design file it was read
from. When the variables were read from a saved design file, the JSON is written with
`node ${CLAUDE_PLUGIN_ROOT}/scripts/saved-design-file.mjs <saved file> > design/outside/<name>.json`,
once the user says to keep it: its line `read_by` names the plugin's reader and version that read
it, and is pinned with the rest. Then run
`node ${CLAUDE_PLUGIN_ROOT}/scripts/variables-source.mjs --target <repo> --file <path> --plug <id>`,
with the id of the plug the export came through, as `--ways` printed it (leave `--plug` out when it
came through none), and `--on <day>` when it was taken on another day than today. It writes one row
of the sources ledger, `design/sources/<id>.json`, with the day, the file's `sha256` and the plug,
and copies or changes no other file. It refuses a file that is not the JSON of variables, a file
outside the repository, and a row that is already there: repeat the reason.

`node ${CLAUDE_PLUGIN_ROOT}/scripts/variables-source.mjs --target <repo> --check` says, for every
kept export, whether its file is still the one that was pinned. It ends with `1` and names the row
and the file when one differs: say the line as it is. When the changed file is the newer export the
user means to keep, run the command with `--again --id <id>`, which pins the file as it is now,
with the day, and keeps every other word of the row; otherwise the user puts the pinned file back.
A formatter of the repository that rewrites the file changes its hash: pin the file after the
formatter ran over it, or keep its folder out of the formatter's reach.

A folder of the tool's own export cannot be kept with a pin yet: the command pins one JSON file.
Say so when the user brought a folder in, and that no command will see it change.
