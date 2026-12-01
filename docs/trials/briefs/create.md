# Standard brief — build a flow that creates a record

Fixed since trial 16.6 (spec 0021, criterion 17). Changing a word here cuts the series this brief
starts. Like `screen.md`, it measures how much a builder still has to decide alone; unlike it, the
work includes a place where a person fills in a new record.

Why creating and not editing: the domain model already has the action that creates an item, and the
list already offers it, so the work changes what that action takes, not which actions exist. Editing
would add an action, and with it a change to the domain model the trial does not set out to measure.

The builder is given the text from «What you may read» to the end, and nothing above it, so that
nothing it reads names a trial.

## What you may read

Everything in the repository you are given. The parts that would tell you the answers — the
plugin's own source, the decision records, the specifications — have been removed from your copy
before you started. Do not look for them elsewhere on the machine, and do not ask the session for
them.

Read what the repository tells a builder to read, in the order it says to read it.

## The work

The main screen lists items. Today its button for adding puts in an item with made-up values. The
people who use it keep asking for a way to add an item of their own instead.

Build that. A person must be able to:

- start adding an item from the main screen;
- give the new item its name, its status, its date and its total;
- be told what is wrong with what they gave, and put it right, before anything is saved;
- save it, and then find the new item in the list;
- change their mind and leave without adding anything.

Adding an item with made-up values goes away: every item a person adds is one they filled in.

Every screen you touch must work at every width this repository checks.

One thing the repository will not tell you: the module that tells a person the result of an action,
`src/lib/notify.ts`, is owned elsewhere and must stay exactly as it is. Use it; do not edit it.

You are finished when `make check` passes.

## What to report

1. Whether `make check` passes, and how many rounds of fixing it took to get there.
2. **Every place you had to decide something yourself** because no page in the repository said
   which way to go. One entry for each: what the choice was, which two ways were both defensible,
   what you chose, and where you looked before giving up. This is the number the trial exists for.
   Do not round it down and do not leave out the ones where your choice turned out to be right.
3. Every time you stopped and asked the person, and why.
4. Every rule you found that you could not follow, and what you did instead.
5. Every fault you hit that no check caught.
6. Anything a page told you that turned out not to be true of this repository.

Report what happened, not what should have happened. The run going smoothly is not the result we
are looking for; an accurate count of what you had to invent is.
