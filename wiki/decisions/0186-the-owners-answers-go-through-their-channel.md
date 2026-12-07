---
type: decision
title: "Lời chủ repo đi qua kênh lời đáp, câu hỏi chỉ ở hàng chờ: lớp mặc định của đề bài 0031 (mục 28.2, PR 1)"
links:
  - wiki/specs/0031-the-owners-words-go-through-their-channels.md
  - wiki/decisions/0177-a-question-goes-through-decide-and-every-screen-follows-one-rule.md
  - docs/trials/item-28-2-tests-red-run.txt
  - docs/trials/item-28-2-review-tests-red-run.txt
sources:
  - plugins/design-assembly/templates/tools/design-assembly/answers.mjs
  - plugins/design-assembly/templates/tools/design-assembly/questions.mjs
  - plugins/design-assembly/templates/tools/design-assembly/waiting.mjs
  - plugins/design-assembly/templates/tools/design-assembly/owner-calls.mjs
  - plugins/design-assembly/templates/tools/design-assembly/governance.mjs
  - plugins/design-assembly/templates/tools/design-assembly/structure-record.mjs
  - plugins/design-assembly/scripts/decide.mjs
  - plugins/design-assembly/scripts/answers-status.mjs
  - plugins/design-assembly/tests/test-owner-answers-channel.mjs
  - plugins/design-assembly/tests/test-questions-in-one-channel.mjs
  - plugins/design-assembly/tests/test-owner-answers-holes.mjs
  - plugins/design-assembly/scripts/change.mjs
  - plugins/design-assembly/scripts/core-join.mjs
  - plugins/design-assembly/scripts/core-leave.mjs
  - "chủ repo, 2026-12-07: «Duyệt», đề bài 0031 (PR 307)"
---

# 0186 Lời chủ repo đi qua kênh lời đáp, câu hỏi chỉ ở hàng chờ

## Status

Đã dựng, 2026-12-07, mục 28.2, PR thứ nhất trong bốn PR của đề bài 0031, plugin 0.131.0. Theo đề bài chủ repo đã duyệt
(«Duyệt», 2026-12-07). **Chủ repo đã duyệt ngày 2026-12-07 với lời «Duyệt, thêm lối ghi»**, đáp câu hỏi «Duyệt PR 309, và
sổ lỗi lọt có lối ghi lời chấp nhận không?» (hai lựa chọn «Duyệt, thêm lối ghi» và «Duyệt, giữ nguyên»): anh duyệt các đổi
hợp đồng của PR 309 và muốn lối ghi lời chấp nhận ở sổ lỗi lọt dựng ngay trong PR này (xem dưới). Lớp ký (cơ chế 3, 4) là
PR sau; tờ điểm là PR thứ ba.

## Context

Hôm nay cổng tin chữ: lời chủ repo ở năm chỗ (ghi chú dòng sổ quyết định, câu trả lời ở hàng chờ, `accepted:` ở sổ lỗi
lọt, `decided` ở sổ cấu trúc, `answered` ở bản thiết kế) là vài dòng chữ mà tác tử viết tay được, và câu hỏi gửi chủ repo
viết ở trang wiki, `CONTEXT.md`, chú thích mã hay lời commit thì cổng không thấy (bảng ở mục Intent của đề bài). Bài kiểm đỏ
trước: 12 trên 17 bài đỏ ở 0.130.0, năm bài xanh sẵn giữ làm bài canh ([lượt đỏ](../../docs/trials/item-28-2-tests-red-run.txt)).

## Decision

**Kênh lời đáp** (cơ chế 1). `decide --answers` và `structure-record --said` (bản chép công cụ, lối delivery-loop gọi) ghi
lời vào sổ như trước, rồi ghi thêm một tệp `design/answers/<ngày>-<n>.json` cho các lời mà lần gọi ấy thêm hay đổi: `n`, `by`,
`on`, `entries` (mỗi entry `where`, `of`, `answer`, `said`) và `mark`, mã băm của các khoá còn lại cộng một chữ cố định.
`n` là số kế tiếp của ngày ấy. Tệp không bao giờ bị sửa. Mã ở `templates/tools/design-assembly/answers.mjs`.

**Cổng đọc lời qua kênh** (cơ chế 2). Phần mới của `decision-sheet`: mỗi lời ở năm chỗ mà nhánh thêm hay đổi (bộ bốn
`answer`, `said`, `by`, `on` khác nhánh gốc) phải khớp entry mới nhất cho chỗ ấy (theo `on`, rồi `n`) trong một tệp có dấu
đúng: cùng `of`, ngày, lời, và người ở chỗ có tên người. Tệp mà nhánh gốc đã có thì không được sửa hay xoá; tệp mới phải có
dấu đúng và tên khớp `on`, `n`; hai tệp cùng `on` và `n` thì đỏ. Lời ở nhánh gốc không đỏ, không bị hỏi lại (M4).
`owner-calls` không mở tường và `escapes-closed` không đóng dòng trên lời không khớp; dòng sổ cấu trúc có `decided` không
khớp không mở tường cho kiểu màn mới.

Bốn điều máy chọn khi dựng, khai ra ở đây (anh gạch được):

- Lời được nhận diện bằng bộ bốn (lời, người, ngày, loại đáp) cùng `of`, điều lời ấy đáp (sửa sau hai lượt soát, xem dưới).
  `of` của dòng sổ quyết định băm `id`, `layer`, `kind`, `source` (giá trị anh đáp) và chữ của ghi chú trước dấu lời anh (điều
  dòng nói anh đáp). **Lệch khỏi đề bài:** đề bài nói «mọi khoá của dòng trừ ghi chú»; máy bỏ thêm `check` và `serves` (các
  màn dòng phục vụ), vì đó là cách máy giữ dòng chứ không phải điều anh đáp: một bản nâng plugin viết lại hai khoá ấy thì không
  phải hỏi lại anh. Anh gạch được.
- Dòng sổ quyết định mà hướng dẫn (`apply`) chép từ bản thiết kế («answered by X on D», nguồn bắt đầu bằng
  `design/blueprint.json`, không lời) là bản chép của lời ở chính lựa chọn của dòng ấy trong bản thiết kế (`source-color` là
  `source_color`, `typeface` là `text_font`): nó đứng khi lời ấy đứng, cùng người và ngày.
- Dòng sổ quyết định mà `core --join` viết (dấu lõi họ) là lời của lõi họ, không phải lời mới của anh: nó đứng chỉ ở repo ghim
  đúng lõi mà dấu nêu, khi người và ngày khớp lời ở lõi đã ghim (đọc qua mã băm của ghim) hay ở chính dấu lõi. Dòng và lựa chọn
  của họ đã rời (`core --leave`) đứng chỉ khi nhánh gốc hay nhánh ghim lõi mà dấu nêu. Năm chỗ của đề bài không kể lối này.
- Tệp tên `<ngày>-01.json` vẫn đọc như số 1, nên hai tệp cùng ngày và số bị bắt là đỏ, không bị bỏ qua vì tên.

**Một kênh câu hỏi** (cơ chế 5). Phần thứ hai của `decision-sheet`, chỉ trên nhánh dựng màn hay thiết lập (thêm hay đổi
hàng sổ màn, sổ cấu trúc, tệp nguồn sổ màn nêu tên, tệp `design/waiting/`, hay ghi `design/tool-stamp.json` lần đầu): một câu
hỏi chủ repo trong trang `wiki/entities/`, `CONTEXT.md`, chú thích mã, hay lời commit của nhánh, mà chữ của cùng tệp ở nhánh
gốc không có, làm cổng đỏ, nêu tệp và dòng (hay commit) và hai lối đúng. Bộ dò là `asksOwnerIn` của `waiting.mjs`, chế độ
văn bản: giữ dấu (nên «chờ» khác «cho»), không có «duyệt, approve», «to be confirmed», «hỏi chủ …», và luật dấu hỏi chỉ ở lời
commit. Mã ở `templates/tools/design-assembly/questions.mjs`.

**`status` nói thật** (cơ chế 6, phần lớp mặc định). Hai dòng mới, `answers:` và `questions outside the waiting list:`, và
hai khoá `answers`, `questions_outside` ở `--json`. Dòng `owner key:` thuộc lớp ký.

**Không người thì không lời** (cơ chế 7): bài 5 chạy năm repo mẫu của 0030 (xanh sẵn ở 0.130.0, như đề bài đoán).

### Số đo của chế độ văn bản trên HEAD của năm repo

Đọc trên bản sao `git clone --local` bỏ đi, đã gỡ remote. «Bốn chỗ» là trang `wiki/entities/` và `CONTEXT.md`, chú thích mã,
lời commit (tối đa 5000 commit gần nhất, không luật dấu hỏi: đây là số `status` in, không đỏ). «Dòng kết bằng ?» là luật chỉ
áp cho commit của nhánh.

| Repo (HEAD)                               | Tệp đọc (trang / mã) | Câu bắt được ở tệp | Câu bắt được ở commit (đọc)                                                                                        | Dòng commit kết bằng «?» | Lời chủ repo ở nhánh gốc, từ trước kênh                          |
| ----------------------------------------- | -------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------ | ------------------------ | ---------------------------------------------------------------- |
| ứng dụng mẫu (sàn, thiết lập không người) | 0 / 26               | 0                  | 0 (2)                                                                                                              | 0                        | 0                                                                |
| CRM (`074c10a18`)                         | 1 / 4858             | 0                  | 4 (5000): «chờ chủ kho chốt», «chờ chủ kho quyết» hai lần, «chờ chủ kho xác nhận», đều là câu hỏi thật ở nhánh gốc | 0                        | 0 ở gốc workspace                                                |
| Inventory (`72735e8e`)                    | 24 / 1283            | 0                  | 1 (3200): «… one is a question for the owner»                                                                      | 0                        | 59: 38 ghi chú sổ quyết định, 18 hàng chờ, 3 sổ cấu trúc         |
| floorplanstudio (`b86020f`)               | 1 / 139              | 0                  | 0 (234)                                                                                                            | 1                        | 0                                                                |
| design-assembly (`279db8c`)               | 1 / 119              | 0                  | 1 (1019): «asks the owner of the repo», một câu mô tả bộ dò, bắt nhầm                                              | 0                        | 64: 2 sổ quyết định, 37 hàng chờ, 14 sổ lỗi lọt, 11 bản thiết kế |

Không câu nào ở bốn chỗ trên tệp của năm repo; lời commit ở nhánh gốc chỉ được đếm. Một câu bắt nhầm ở kho này là câu tả
chính bộ dò; nó chỉ đỏ nếu nằm trên commit của một nhánh dựng màn.

### Sau lượt soát độc lập (BLOCK, PR 309)

Lượt soát tìm bốn lỗ; mỗi lỗ có bài kiểm đỏ trước ([lượt đỏ](../../docs/trials/item-28-2-review-tests-red-run.txt)), rồi
mới sửa:

- **Bản chép tự miễn thành lối lách.** Dòng mới nguồn «blueprint» mượn ngày của lời một lựa chọn khác, hay dấu lõi họ giả ở
  repo không họ, từng xanh. Nay bản chép bản thiết kế gắn đúng một lựa chọn; dấu lõi họ chỉ miễn ở repo ghim đúng lõi ấy.
- **Lời cũ đứng trên dòng đã đổi.** Nhánh đổi `source` của dòng anh đã xác nhận ở nhánh gốc, hay thêm `pattern: board` vào
  dòng sổ cấu trúc đã quyết, từng xanh và mở tường. Nay lời đổi khi `of` đổi, cùng một mã tính cả hai phía, và cổng nói hỏi lại.
- **Lệnh mang lời anh viết ngoài kênh.** `change` (khi anh đã giữ thay đổi) và `core --settle` (lý do đóng câu hỏi) nay ghi
  tệp lời đáp, mỗi người và ngày một tệp. `core --leave` không ghi tệp: người đã chốt lựa chọn thừa kế là lời của lõi, đứng
  trên lõi nhánh gốc đã ghim, để repo đã rời vẫn in như repo song sinh chưa từng vào họ.
- **Nhánh thiết lập đầu tiên không được đọc.** Nay nhánh có nhánh gốc chưa có sổ quyết định vẫn đọc lời chủ repo và câu
  hỏi ngoài hàng chờ (lượt soát thứ hai bỏ nốt chỗ miễn cho lời ở bản thiết kế, xem dưới).
- Bộ dò bắt thêm «Chủ kho cần quyết việc này», «chờ chủ kho xem rồi chốt», đọc chú thích của Go, Java, Kotlin, Swift, Rust,
  PHP, C, C++, C#, Scala, Dart và HTML, và bỏ mọi thư mục `docs/` (kể cả `docs/wiki/entities/`), `_acceptance/`,
  `.acceptance-runs/`.

Những bản chép còn được miễn được kể ở năm dòng giới hạn mức nặng, vẫn mở.

Cái giá của luật lõi đã ghim: một nhánh vừa vào họ vừa rời họ mà nhánh gốc chưa ghim lõi thì đỏ ở dòng mang dấu họ, vì không
còn lõi nào giữ lời ấy; anh đáp lại qua `decide`. Bài `test-core-blocks.mjs` («after leaving, the gate … is green») ghi việc
vào họ lên nhánh gốc trước khi rẽ nhánh; kịch bản cũ có bài riêng sau lượt soát thứ hai (xem dưới).

### Sau lượt soát thứ hai («duyệt kèm sửa», PR 309)

Ba điểm; mỗi điểm có bài kiểm đỏ trước, chung một commit ([lượt đỏ](../../docs/trials/item-28-2-review-tests-red-run.txt)):

- **Chữ mô tả trước dấu lời nằm ngoài `of`.** Nhánh đổi «xưng hô trang trọng, ngôi thứ hai» thành «thân mật, ngôi thứ nhất» mà
  giữ dấu lời anh thì từng xanh. Nay `of` băm cả chữ ấy, `decide` và cổng tính cùng một hàm (`decisionOf`), nên lời cũ không
  đứng trên mô tả mới và cổng nói hỏi lại. Phần còn hẹp (`check`, `serves`) là lệch khỏi đề bài, nêu ở trên.
- **Nhánh thiết lập đầu tiên miễn lời ở bản thiết kế.** Bỏ hẳn chỗ miễn: trong phiên, lời anh vào bản thiết kế chỉ qua `decide`
  (cơ chế 2 của đề bài 0030), mà `decide` ghi tệp lời đáp. Lời viết tay vào `answered` của bản thiết kế trên nhánh ấy nay đỏ;
  cùng lời qua `decide --answers` thì xanh.
- **Kịch bản vào rồi rời họ trên một nhánh mất bài kiểm.** Bài mới giữ đúng kịch bản cũ (nhánh gốc chưa từng ghim lõi): cổng đỏ
  ở `decision:source-color`, rồi anh đáp «keep» qua `decide --answers` thì xanh. Để vậy, `decide` nay đưa lên tờ câu hỏi mọi
  dòng sổ quyết định mà cổng thấy lời không có tệp lời đáp giữ (`branchAnswers` của `owner-calls.mjs`, đọc nhánh gốc như cổng):
  câu trả lời thay lời dòng mang và ghi tệp lời đáp. Khi dựng bài này lộ một lỗi: máy đọc dấu của họ đã rời sai kiểu, nên dòng ấy
  không được coi là bản chép, và `core --leave` ghi tệp lời đáp đứng tên người của lõi (Ana Reyes) cho nó, tức máy viết lời của
  người khác vào kênh. Nay đọc đúng ghim, `core --leave` không ghi tệp cho dòng ấy nữa.

### Sau lượt soát thứ ba («duyệt kèm sửa», PR 309)

Lời viết tay ở hàng chờ không có lối ra: cổng đỏ và bảo dùng `decide --answers`, mà `decide` từ chối («… does not change a
recorded answer»). Bài kiểm đỏ trước (một bài đi qua cả năm chỗ) đỏ ở bốn chỗ; sổ cấu trúc đã có lối ra
(`structure-record --said` ghi lại lời của dòng). Máy chọn lối thứ nhất của lượt soát: mở rộng «hỏi lại».

- Câu trả lời ở hàng chờ và lựa chọn ở bản thiết kế mà không tệp lời đáp nào giữ lời nay lên lại tờ câu hỏi của `decide`,
  như dòng sổ quyết định. Lựa chọn ở bản thiết kế có mã `blueprint:<khoá>`: giữ thì ghi người và ngày đáp mới, từ chối thì
  bỏ lời ấy, lựa chọn vẫn là của plugin; đổi chính lựa chọn thì qua `change`.
- Câu trả lời mới thay câu cũ, và tệp lời đáp ghi cả khi lời mới đọc giống hệt lời viết tay trước đó (trước kia `decide` thấy
  không có gì đổi nên không ghi tệp, cổng vẫn đỏ).
- Lời đỏ của cổng nay nói lối ra đúng từng chỗ: `decide --answers` cho dòng, câu hỏi, lựa chọn; `structure-record --said`
  cho sổ cấu trúc; ở sổ lỗi lọt, nơi chưa lệnh nào ghi lời chấp nhận, bỏ dòng chấp nhận viết tay đi (lối này thay ngay
  sau đó bằng `decide`, xem dưới).

### Lối ghi lời chấp nhận ở sổ lỗi lọt (lời anh, 2026-12-07)

Theo lời «Duyệt, thêm lối ghi», `decide --answers` nay ghi lời chấp nhận của anh cho một dòng sổ lỗi lọt; bài kiểm đỏ trước,
commit riêng.

- Dòng chưa gì đóng, và dòng có lời chấp nhận mà không tệp lời đáp nào giữ, lên tờ câu hỏi của `decide`. Mã của dòng là ngày
  và khoá của dòng (`escape:2026-12-01/1a2b3c4d`), vì mã trên tờ không có dấu cách; chỗ của lời trong kênh là
  `escape:<ngày> <khoá>`. Khoá là mã băm ngắn của cả dòng, ô cuối bỏ lời chấp nhận (sau bản soát lần năm, xem dưới).
- Anh đáp `keep` kèm lời của anh; `decide` viết `` `accepted:<ngày>` «lời» `` cuối ô cuối của dòng (lời chấp nhận cũ của dòng
  nhường chỗ), và ghi tệp lời đáp. `of` là cả dòng như đang có, ô cuối bỏ lời chấp nhận, nên dòng bị đổi dưới lời, ở bất
  cứ ô nào, thì hỏi lại.
- Máy chọn (anh gạch được): đáp không kèm lời, hay từ chối, thì bị từ chối và không ghi gì; dòng vẫn mở tới khi một kiểm tra
  hay một quyết định đóng nó, vì sổ không có chỗ ghi lời từ chối. Lời của anh không được chứa «, », | hay dấu huyền ngược, vì
  sẽ làm hỏng dòng.
- Lời đỏ của cổng cho sổ lỗi lọt nay chỉ `decide --answers`.

Bản soát lối ghi ấy (ở 370105f) nói CHẶN, bốn điều, đã sửa (bài kiểm đỏ trước, commit riêng):

- Lời từ chối bằng chữ («không, sửa ngay đi», «chưa chấp nhận») bị ghi thành lời chấp nhận. Nay chỉ `keep`/`giữ` kèm lời mới
  là chấp nhận; mọi câu khác bị từ chối, không ghi gì, và lời từ chối chỉ cách viết («keep <words>» / «giữ <lời>»).
- Hai dòng cùng ngày, sáu chữ đầu giống nhau, chung một chỗ, nên lời anh cho dòng này làm xanh lời viết tay ở dòng kia. Nay
  chỗ là ngày và khoá của cả dòng, không còn sáu chữ đầu.
- Mã `escape:<ngày>/<n>` trượt khi chèn dòng mới lên trên. Nay mã là ngày và khoá: chèn dòng không dời mã, dòng đã đổi thì mã
  cũ không tìm thấy gì và bị từ chối.
- Đổi phần còn lại của ô cuối mà vẫn giữ lời chấp nhận. Nay ô cuối, bỏ lời chấp nhận, nằm trong khoá và trong `of`.
- Máy chọn (anh gạch được): hai dòng giống hệt nhau từng chữ có chung khoá, nên tờ hỏi một lần và lời chấp nhận ghi vào cả
  hai; hai dòng ấy nói cùng một điều.
- Bản soát ở 4788910 («duyệt kèm sửa»): với hai dòng giống hệt, chỉ dòng dưới được so với tệp lời đáp (lời gom theo chỗ,
  dòng sau đè dòng trước), nên sửa tay lời ở dòng trên vẫn xanh. Nay mỗi dòng sổ lỗi lọt được so riêng với lời đáp, cả lời lẫn
  `of`; nhờ vậy một dòng giả trùng khoá 8 chữ số cũng đỏ, vì `of` 16 chữ số không dò ra được. Lời chấp nhận cho các dòng giống
  hệt nay giữ đúng số dòng anh thấy: tệp lời đáp ghi `count`, tờ câu hỏi nói một lời ghi mấy dòng, và dòng thêm sau đó (kể cả
  chép nguyên dòng đã chấp nhận) bị hỏi lại.
- Đề bài 0031 sửa tại chỗ, theo tiền lệ đề bài 0030 ở mục 27.5, mỗi chỗ một ghi chú có ngày: chỗ của sổ lỗi lọt là
  `escape:<ngày> <khoá>` (trước là `escape:<ngày> <vài chữ đầu>`), và `of` của từng chỗ như đã dựng. Trạng thái và mọi chỗ
  khác của đề bài giữ nguyên.

## Consequences

- Lời chủ repo viết tay vào năm chỗ trên một nhánh nay đỏ ở `decision-sheet`, nêu chỗ. Lớp mặc định không chặn tác tử tự chạy
  `decide` đứng tên anh, hay tự tính dấu: `status` nói đúng điều ấy, và năm dòng giới hạn mức nặng vẫn mở, thu hẹp về phần
  còn lại.
- **Sổ lỗi lọt có lối ghi lời qua lệnh.** Lúc dựng, không lệnh nào của plugin viết `` `accepted:` `` vào `design/escapes.md`,
  dù đề bài nói lệnh «vẫn ghi … sổ lỗi lọt như hôm nay». Anh đáp ngày 2026-12-07 «Duyệt, thêm lối ghi»: `decide --answers`
  nay ghi lời chấp nhận cùng tệp lời đáp (mục trên). Dòng chấp nhận viết tay trên nhánh vẫn đỏ. 14 dòng chấp nhận đã có ở
  nhánh gốc của kho này đứng nguyên, không bị hỏi lại.
- Bài cũ khẳng định hành vi cũ (lời viết tay mở tường, `decide` chỉ ghi sổ, danh sách tệp công cụ, ảnh chụp `status`) đổi
  cùng PR: bài viết tay lời đáp nay viết kèm tệp lời đáp qua `tests/helpers/owner-answers.mjs`, như `decide --answers` để
  lại; từng bài được kê ở mô tả PR.
