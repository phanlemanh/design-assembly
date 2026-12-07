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
(«Duyệt», 2026-12-07). PR đổi `references/contract.md` nên chờ lời chủ repo, không gộp theo quy tắc sáu điều. Lớp ký (cơ chế
3, 4) là PR sau; tờ điểm là PR thứ ba.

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

- Lời được nhận diện bằng bộ bốn (lời, người, ngày, loại đáp) cùng `of`, điều lời ấy đáp (sửa sau lượt soát, xem dưới). Để
  một bản nâng viết lại cách máy giữ dòng mà không hỏi lại anh, `of` của dòng sổ quyết định chỉ băm `id`, `layer`, `kind`,
  `source` (giá trị anh đáp), không băm `check` hay ghi chú.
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
  hỏi ngoài hàng chờ; chỉ lời ở bản thiết kế không bị xét, vì bước đầu của hướng dẫn viết tay khi anh trả lời trong phiên.
- Bộ dò bắt thêm «Chủ kho cần quyết việc này», «chờ chủ kho xem rồi chốt», đọc chú thích của Go, Java, Kotlin, Swift, Rust,
  PHP, C, C++, C#, Scala, Dart và HTML, và bỏ mọi thư mục `docs/` (kể cả `docs/wiki/entities/`), `_acceptance/`,
  `.acceptance-runs/`.

Những bản chép còn được miễn được kể ở năm dòng giới hạn mức nặng, vẫn mở.

Cái giá của luật lõi đã ghim: một nhánh vừa vào họ vừa rời họ mà nhánh gốc chưa ghim lõi thì đỏ ở dòng mang dấu họ, vì không
còn lõi nào giữ lời ấy; anh đáp lại qua `decide`. Bài `test-core-blocks.mjs` («after leaving, the gate … is green») nay ghi
việc vào họ lên nhánh gốc trước khi rẽ nhánh.

## Consequences

- Lời chủ repo viết tay vào năm chỗ trên một nhánh nay đỏ ở `decision-sheet`, nêu chỗ. Lớp mặc định không chặn tác tử tự chạy
  `decide` đứng tên anh, hay tự tính dấu: `status` nói đúng điều ấy, và năm dòng giới hạn mức nặng vẫn mở, thu hẹp về phần
  còn lại.
- **Sổ lỗi lọt không có lối ghi lời qua lệnh.** Không lệnh nào của plugin viết `` `accepted:` `` vào `design/escapes.md`;
  đề bài nói lệnh «vẫn ghi … sổ lỗi lọt như hôm nay», nhưng hôm nay không lệnh nào ghi. Theo tiêu chí 1, một dòng chấp nhận
  viết tay trên nhánh nay đỏ, nên từ bản này một nhánh không đóng được dòng lỗi lọt bằng lời chấp nhận, kể cả khi anh nói lời
  ấy; chỉ còn hai lối kia (`check:`, `decision:`) hay ghi trên nhánh gốc. Kho này có 14 dòng chấp nhận. Cần lời anh: thêm một
  lối (như `decide --answers` nhận một dòng `escape:`), hay giữ như thế.
- Bài cũ khẳng định hành vi cũ (lời viết tay mở tường, `decide` chỉ ghi sổ, danh sách tệp công cụ, ảnh chụp `status`) đổi
  cùng PR: bài viết tay lời đáp nay viết kèm tệp lời đáp qua `tests/helpers/owner-answers.mjs`, như `decide --answers` để
  lại; từng bài được kê ở mô tả PR.
