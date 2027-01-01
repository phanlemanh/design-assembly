# Release notes

What changed in this repository's design system, newest first.

## 2027-01-01: upgraded to design-assembly 0.148.1

<!-- design-assembly: upgrade 0.148.0 -> 0.148.1 -->

- changed: the tool stamp from 0.148.0 to 0.148.1; the reading of the places that draw a template takes the words of a screen for words, and a value written before a spread object for one it cannot read
- why: an apostrophe in a sentence hid every prop written after it, and a value an object may replace was counted as alike (decision 0206); no page of this repository declares `khuon.props`, so nothing its gate holds changes today
- who answered: the owner, «Chữa rồi gắn thẻ», 2027-01-01
- screens to bring over: none
- tool files: 4
- checks added: none
- rows added: none
- plugin: design-assembly 0.148.1

## 2027-01-01: upgraded to design-assembly 0.148.0

<!-- design-assembly: upgrade 0.147.1 -> 0.148.0 -->

- changed: the tool stamp from 0.147.1 to 0.148.0; a row of the decision ledger may state the size of a place under `measures`, and the browser test that compares the screens is red where one draws another size
- why: where the size is decided, telling a departure is not enough (spec 0039, slice 2, decision 0205); no row of this repository states a size yet, so nothing its gate holds changes today
- who answered: the owner, «Gộp xong thì lọc dòng thừa rồi mở lát 2», 2027-01-01
- screens to bring over: none
- tool files: 8
- checks added: none
- rows added: none
- plugin: design-assembly 0.148.0

## 2027-01-01: upgraded to design-assembly 0.147.1

<!-- design-assembly: upgrade 0.147.0 -> 0.147.1 -->

- changed: the tool stamp from 0.147.0 to 0.147.1; the comparison of one place between the screens tells fewer lines that are no fault
- why: two sizes drawn together in one state are two things in one block, and the corners between joined buttons are square because they are joined (spec 0039, decision 0204); nothing this repository's gate holds changes
- who answered: the owner, «Gộp xong thì lọc dòng thừa rồi mở lát 2», 2027-01-01
- screens to bring over: none
- tool files: 3
- checks added: none
- rows added: none
- plugin: design-assembly 0.147.1

## 2027-01-01: upgraded to design-assembly 0.147.0

<!-- design-assembly: upgrade 0.146.0 -> 0.147.0 -->

- changed: the tool stamp from 0.146.0 to 0.147.0; the browser tests gain one that compares what one place measures on every screen, and prints where two screens differ
- why: a button 32px high is wrong only beside the screens where it is 28px, and every check so far read one screen at a time (spec 0039, slice 1, decision 0203); the new test tells and is never red for a difference, so nothing this repository's gate holds changes today
- who answered: the owner, «Duyệt đề bài 0039 theo cả ba khuyến nghị», 2027-01-01
- screens to bring over: none
- tool files: 6
- checks added: none
- rows added: none
- plugin: design-assembly 0.147.0

## 2026-12-31: upgraded to design-assembly 0.146.0

<!-- design-assembly: upgrade 0.145.0 -> 0.146.0 -->

- changed: the tool stamp from 0.145.0 to 0.146.0; the gate gains the check rule-places under the row ledger-shapes
- why: a row of the decision ledger may say where its rule applies, and the tool then says how many of those places the row's check reaches (spec 0038, slice 3, decision 0202); no row here says so yet, so nothing this repository's gate holds changes today
- who answered: the owner, «Duyệt thứ tự» and «Mở lát 3», 2026-12-31
- screens to bring over: none
- tool files: 7
- checks added: ledger-shapes: rule-places
- rows added: none
- plugin: design-assembly 0.146.0

## 2026-12-31: upgraded to design-assembly 0.145.0

<!-- design-assembly: upgrade 0.144.1 -> 0.145.0 -->

- changed: the tool stamp from 0.144.1 to 0.145.0; the gate gains the check template-use under the row ledger-shapes, and the wall owner-calls holds what a branch lets go of a page of a kind of screen
- why: a page of a kind of screen may say what its template decides of its own props, and the gate then holds every place that draws the template to it (spec 0038, slice 2, decision 0201); no page here says so yet, so nothing this repository's gate holds changes today
- who answered: the owner, «Làm gói này» and «Chốt luồng này», 2026-12-31
- screens to bring over: none
- tool files: 6
- checks added: ledger-shapes: template-use
- rows added: none
- plugin: design-assembly 0.145.0

## 2026-12-21: upgraded to design-assembly 0.144.1

<!-- design-assembly: upgrade 0.144.0 -> 0.144.1 -->

- changed: the tool stamp from 0.144.0 to 0.144.1; the tool files are the same
- why: the draft of init refuses when git cannot list the files it ignores, counts a capture of browser traffic (*.har) as a secret, and copies a folder named secrets/ and a file of code named for credentials (the faults of PR #350, issue #347); it changes no rule this repository's gate holds
- who answered: the owner, «Sửa ba lỗi PR 350 ở design-assembly», 2026-12-21
- screens to bring over: none
- tool files: 0
- checks added: none
- rows added: none
- plugin: design-assembly 0.144.1

## 2026-12-20: upgraded to design-assembly 0.144.0

<!-- design-assembly: upgrade 0.143.2 -> 0.144.0 -->

- changed: the tool stamp from 0.143.2 to 0.144.0; the tool gains template-uses.mjs and the reach command exports how it reads a branch's changed files
- why: every place that draws a template can be listed (spec 0038, slice 1, decision 0199): a command that only reads; it changes no rule this repository's gate holds
- screens to bring over: none
- tool files: 2
- checks added: none
- rows added: none
- left to do: design/book-words.json lacks 31 word(s) of the book: contents, open, brandTitle, brandQuestion, brandLede, brandMark, brandIcons, brandFloorText, …
- plugin: design-assembly 0.144.0

## 2026-12-20: upgraded to design-assembly 0.143.2

<!-- design-assembly: upgrade 0.143.1 -> 0.143.2 -->

- changed: the tool stamp from 0.143.1 to 0.143.2; the tool files are the same
- why: the draft of init no longer copies a secret or a file git ignores into the temporary folder (issue #347); it changes no rule this repository's gate holds
- screens to bring over: none
- tool files: 0
- checks added: none
- rows added: none
- left to do: design/book-words.json lacks 31 word(s) of the book: contents, open, brandTitle, brandQuestion, brandLede, brandMark, brandIcons, brandFloorText, …
- plugin: design-assembly 0.143.2

## 2026-12-13: upgraded to design-assembly 0.143.1

<!-- design-assembly: upgrade 0.143.0 -> 0.143.1 -->

- changed: the tool stamp from 0.143.0 to 0.143.1; the tool files are the same
- why: the owner chooses a plug once (decision 0198): decide writes the answer for the row plugs writes, and plugs writes the release notes; it changes no rule this repository's gate holds
- screens to bring over: none
- tool files: 0
- checks added: none
- rows added: none
- left to do: design/book-words.json lacks 31 word(s) of the book: contents, open, brandTitle, brandQuestion, brandLede, brandMark, brandIcons, brandFloorText, …
- plugin: design-assembly 0.143.1

## 2026-12-12: upgraded to design-assembly 0.143.0

<!-- design-assembly: upgrade 0.142.1 -> 0.143.0 -->

- changed: the tool stamp from 0.142.1 to 0.143.0; the tool files are the same
- why: the review reaches a screen the way a person does (spec 0037): design/reach.json and the session the repository's own browser tests write; it changes no rule this repository's gate holds
- screens to bring over: none
- tool files: 0
- checks added: none
- rows added: none
- left to do: design/book-words.json lacks 31 word(s) of the book: contents, open, brandTitle, brandQuestion, brandLede, brandMark, brandIcons, brandFloorText, …
- plugin: design-assembly 0.143.0

## 2026-12-12: upgraded to design-assembly 0.142.1

<!-- design-assembly: upgrade 0.142.0 -> 0.142.1 -->

- changed: the tool stamp from 0.142.0 to 0.142.1; the tool files are the same
- why: four gaps the first run of references found, fixed in the plugin's commands and skills (plugs --reask, the kind's name in a question, how a screen review cannot reach is drawn, a behaviour's trial page); it changes no rule this repository's gate holds
- screens to bring over: none
- tool files: 0
- checks added: none
- rows added: none
- left to do: design/book-words.json lacks 31 word(s) of the book: contents, open, brandTitle, brandQuestion, brandLede, brandMark, brandIcons, brandFloorText, …
- plugin: design-assembly 0.142.1

## 2026-12-12: upgraded to design-assembly 0.142.0

<!-- design-assembly: upgrade 0.141.0 -> 0.142.0 -->

- changed: the tool copy from 0.141.0 to 0.142.0: tools/design-assembly/waiting.mjs reads the pictures of a question (spec 0036)
- why: a question of references shows the owner the pictures of its sources and of the screen, kept and changed, and a page to click, approved by the owner on 2026-12-12; a question without them reads as before
- screens to bring over: none
- tool files: 1
- checks added: none
- rows added: none
- left to do: design/book-words.json lacks 31 word(s) of the book: contents, open, brandTitle, brandQuestion, brandLede, brandMark, brandIcons, brandFloorText, …
- plugin: design-assembly 0.142.0

## 2026-12-12: upgraded to design-assembly 0.141.0

<!-- design-assembly: upgrade 0.140.2 -> 0.141.0 -->

- changed: the tool stamp from 0.140.2 to 0.141.0; the tool files are the same
- why: the plugin gained its own plug at the reference socket, the command references (spec 0035), asked by the owner on 2026-12-12; it changes no rule this repository's gate holds
- screens to bring over: none
- tool files: 0
- checks added: none
- rows added: none
- left to do: design/book-words.json lacks 31 word(s) of the book: contents, open, brandTitle, brandQuestion, brandLede, brandMark, brandIcons, brandFloorText, …
- plugin: design-assembly 0.141.0

## 2026-12-10: upgraded to design-assembly 0.140.2

<!-- design-assembly: upgrade 0.140.0 -> 0.140.1 -->
<!-- design-assembly: upgrade 0.140.1 -> 0.140.2 -->

- changed: the tool copy from 0.140.0 to 0.140.2
- why: the installed plugin is newer than the repository's copy of its tool
- screens to bring over: none
- tool files: 0
- checks added: none
- rows added: none
- left to do: design/book-words.json lacks 31 word(s) of the book: contents, open, brandTitle, brandQuestion, brandLede, brandMark, brandIcons, brandFloorText, …
- plugin: design-assembly 0.140.2

## 2026-12-10: upgraded to design-assembly 0.140.0

<!-- design-assembly: upgrade 0.139.0 -> 0.140.0 -->

- changed: the tool copy from 0.139.0 to 0.140.0
- why: the installed plugin is newer than the repository's copy of its tool
- screens to bring over: none
- tool files: 0
- checks added: none
- rows added: none
- left to do: design/book-words.json lacks 31 word(s) of the book: contents, open, brandTitle, brandQuestion, brandLede, brandMark, brandIcons, brandFloorText, …
- plugin: design-assembly 0.140.0

## 2026-12-10: upgraded to design-assembly 0.139.0

<!-- design-assembly: upgrade 0.138.0 -> 0.139.0 -->

- changed: the tool copy from 0.138.0 to 0.139.0
- why: the installed plugin is newer than the repository's copy of its tool
- screens to bring over: none
- tool files: 2
- checks added: none
- rows added: none
- left to do: design/book-words.json lacks 31 word(s) of the book: contents, open, brandTitle, brandQuestion, brandLede, brandMark, brandIcons, brandFloorText, …
- plugin: design-assembly 0.139.0

## 2026-12-09: upgraded to design-assembly 0.138.0

<!-- design-assembly: upgrade 0.137.0 -> 0.138.0 -->

- changed: the tool copy from 0.137.0 to 0.138.0
- why: the installed plugin is newer than the repository's copy of its tool
- screens to bring over: none
- tool files: 2
- checks added: none
- rows added: none
- left to do: design/book-words.json lacks 31 word(s) of the book: contents, open, brandTitle, brandQuestion, brandLede, brandMark, brandIcons, brandFloorText, …
- plugin: design-assembly 0.138.0

## 2026-12-09: upgraded to design-assembly 0.137.0

<!-- design-assembly: upgrade 0.136.0 -> 0.137.0 -->

- changed: the tool copy from 0.136.0 to 0.137.0
- why: the installed plugin is newer than the repository's copy of its tool
- screens to bring over: none
- tool files: 5
- checks added: none
- rows added: none
- left to do: design/book-words.json lacks 31 word(s) of the book: contents, open, brandTitle, brandQuestion, brandLede, brandMark, brandIcons, brandFloorText, …
- plugin: design-assembly 0.137.0

## 2026-12-09: upgraded to design-assembly 0.136.0

<!-- design-assembly: upgrade 0.135.0 -> 0.136.0 -->

- changed: the tool copy from 0.135.0 to 0.136.0
- why: the installed plugin is newer than the repository's copy of its tool
- screens to bring over: none
- tool files: 3
- checks added: none
- rows added: none
- left to do: design/book-words.json lacks 31 word(s) of the book: contents, open, brandTitle, brandQuestion, brandLede, brandMark, brandIcons, brandFloorText, …
- plugin: design-assembly 0.136.0

## 2026-12-09: upgraded to design-assembly 0.135.0

<!-- design-assembly: upgrade 0.134.0 -> 0.135.0 -->

- changed: the tool copy from 0.134.0 to 0.135.0
- why: the installed plugin is newer than the repository's copy of its tool
- screens to bring over: none
- tool files: 0
- checks added: none
- rows added: none
- left to do: design/book-words.json lacks 31 word(s) of the book: contents, open, brandTitle, brandQuestion, brandLede, brandMark, brandIcons, brandFloorText, …
- plugin: design-assembly 0.135.0

## 2026-12-09: upgraded to design-assembly 0.134.0

<!-- design-assembly: upgrade 0.133.0 -> 0.134.0 -->

- changed: the tool copy from 0.133.0 to 0.134.0
- why: the installed plugin is newer than the repository's copy of its tool
- screens to bring over: none
- tool files: 0
- checks added: none
- rows added: none
- left to do: design/book-words.json lacks 31 word(s) of the book: contents, open, brandTitle, brandQuestion, brandLede, brandMark, brandIcons, brandFloorText, …
- plugin: design-assembly 0.134.0

## 2026-12-08: upgraded to design-assembly 0.133.0

<!-- design-assembly: upgrade 0.132.0 -> 0.133.0 -->

- changed: the tool copy from 0.132.0 to 0.133.0
- why: the installed plugin is newer than the repository's copy of its tool
- screens to bring over: none
- tool files: 0
- checks added: none
- rows added: none
- left to do: design/book-words.json lacks 31 word(s) of the book: contents, open, brandTitle, brandQuestion, brandLede, brandMark, brandIcons, brandFloorText, …
- plugin: design-assembly 0.133.0

## 2026-12-07: upgraded to design-assembly 0.132.0

<!-- design-assembly: upgrade 0.131.0 -> 0.132.0 -->

- changed: the tool copy from 0.131.0 to 0.132.0
- why: the installed plugin is newer than the repository's copy of its tool
- screens to bring over: none
- tool files: 4
- checks added: none
- rows added: none
- left to do: design/book-words.json lacks 31 word(s) of the book: contents, open, brandTitle, brandQuestion, brandLede, brandMark, brandIcons, brandFloorText, …
- plugin: design-assembly 0.132.0

## 2026-12-07: upgraded to design-assembly 0.131.0

<!-- design-assembly: upgrade 0.130.1 -> 0.131.0 -->

- changed: the tool copy from 0.130.1 to 0.131.0
- why: the installed plugin is newer than the repository's copy of its tool
- screens to bring over: none
- tool files: 7
- checks added: none
- rows added: none
- left to do: design/book-words.json lacks 31 word(s) of the book: contents, open, brandTitle, brandQuestion, brandLede, brandMark, brandIcons, brandFloorText, …
- plugin: design-assembly 0.131.0

## 2026-12-07: upgraded to design-assembly 0.130.1

<!-- design-assembly: upgrade 0.130.0 -> 0.130.1 -->

- changed: the tool copy from 0.130.0 to 0.130.1
- why: the installed plugin is newer than the repository's copy of its tool
- screens to bring over: none
- tool files: 0
- checks added: none
- rows added: none
- left to do: design/book-words.json lacks 31 word(s) of the book: contents, open, brandTitle, brandQuestion, brandLede, brandMark, brandIcons, brandFloorText, …
- plugin: design-assembly 0.130.1

## 2026-12-06: upgraded to design-assembly 0.130.0

<!-- design-assembly: upgrade 0.129.0 -> 0.130.0 -->

- changed: the tool copy from 0.129.0 to 0.130.0
- why: the installed plugin is newer than the repository's copy of its tool
- screens to bring over: none
- tool files: 3
- checks added: none
- rows added: none
- left to do: design/book-words.json lacks 31 word(s) of the book: contents, open, brandTitle, brandQuestion, brandLede, brandMark, brandIcons, brandFloorText, …
- plugin: design-assembly 0.130.0

## 2026-12-06: upgraded to design-assembly 0.129.0

<!-- design-assembly: upgrade 0.128.0 -> 0.129.0 -->

- changed: the tool copy from 0.128.0 to 0.129.0
- why: the installed plugin is newer than the repository's copy of its tool
- screens to bring over: none
- tool files: 3
- checks added: none
- rows added: none
- left to do: design/book-words.json lacks 31 word(s) of the book: contents, open, brandTitle, brandQuestion, brandLede, brandMark, brandIcons, brandFloorText, …
- plugin: design-assembly 0.129.0

## 2026-12-06: upgraded to design-assembly 0.128.0

<!-- design-assembly: upgrade 0.127.0 -> 0.128.0 -->

- changed: the tool copy from 0.127.0 to 0.128.0
- why: the installed plugin is newer than the repository's copy of its tool
- screens to bring over: none
- tool files: 0
- checks added: none
- rows added: none
- left to do: design/book-words.json lacks 31 word(s) of the book: contents, open, brandTitle, brandQuestion, brandLede, brandMark, brandIcons, brandFloorText, …
- plugin: design-assembly 0.128.0

## 2026-12-06: upgraded to design-assembly 0.127.0

<!-- design-assembly: upgrade 0.123.0 -> 0.126.0 -->
<!-- design-assembly: upgrade 0.125.0 -> 0.127.0 -->

- changed: the tool copy from 0.126.0 to 0.127.0
- why: the installed plugin is newer than the repository's copy of its tool
- screens to bring over: none
- tool files: 1
- checks added: none
- rows added: none
- left to do: design/book-words.json lacks 31 word(s) of the book: contents, open, brandTitle, brandQuestion, brandLede, brandMark, brandIcons, brandFloorText, …
- plugin: design-assembly 0.127.0

## 2026-12-05: upgraded to design-assembly 0.126.0

<!-- design-assembly: upgrade 0.125.0 -> 0.126.0 -->

- changed: the tool copy from 0.125.0 to 0.126.0
- why: the installed plugin is newer than the repository's copy of its tool
- screens to bring over: none
- tool files: 3
- checks added: none
- rows added: none
- left to do: design/book-words.json lacks 31 word(s) of the book: contents, open, brandTitle, brandQuestion, brandLede, brandMark, brandIcons, brandFloorText, …
- plugin: design-assembly 0.126.0

## 2026-12-05: upgraded to design-assembly 0.125.0

<!-- design-assembly: upgrade 0.124.0 -> 0.125.0 -->

- changed: the tool copy from 0.124.0 to 0.125.0
- why: the installed plugin is newer than the repository's copy of its tool
- screens to bring over: none
- tool files: 3
- checks added: none
- rows added: none
- left to do: design/book-words.json lacks 31 word(s) of the book: contents, open, brandTitle, brandQuestion, brandLede, brandMark, brandIcons, brandFloorText, …
- plugin: design-assembly 0.125.0

## 2026-12-04: upgraded to design-assembly 0.124.0

<!-- design-assembly: upgrade 0.123.0 -> 0.124.0 -->

- changed: the tool copy from 0.123.0 to 0.124.0
- why: the installed plugin is newer than the repository's copy of its tool
- screens to bring over: none
- tool files: 0
- checks added: none
- rows added: none
- left to do: design/book-words.json lacks 31 word(s) of the book: contents, open, brandTitle, brandQuestion, brandLede, brandMark, brandIcons, brandFloorText, …
- plugin: design-assembly 0.124.0

## 2026-12-04: upgraded to design-assembly 0.123.0

<!-- design-assembly: upgrade 0.122.0 -> 0.123.0 -->

- changed: the tool copy from 0.122.0 to 0.123.0
- why: the installed plugin is newer than the repository's copy of its tool
- screens to bring over: none
- tool files: 6
- checks added: none
- rows added: none
- left to do: design/book-words.json lacks 31 word(s) of the book: contents, open, brandTitle, brandQuestion, brandLede, brandMark, brandIcons, brandFloorText, …
- plugin: design-assembly 0.123.0

## 2026-12-04: upgraded to design-assembly 0.122.0

<!-- design-assembly: before-notes 0.1.0 -> 0.121.0 -->
<!-- design-assembly: upgrade 0.121.0 -> 0.122.0 -->

- changed: the tool copy from 0.121.0 to 0.122.0
- why: the installed plugin is newer than the repository's copy of its tool
- screens to bring over: none
- 119 bước lên đời trước khi có ghi chú phát hành
- tool files: 7
- checks added: ledger-shapes gains release-notes
- rows added: none
- left to do: design/book-words.json lacks 31 word(s) of the book: contents, open, brandTitle, brandQuestion, brandLede, brandMark, brandIcons, brandFloorText, …
- plugin: design-assembly 0.122.0
