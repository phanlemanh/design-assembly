---
type: decision
title: "Hướng dẫn chạy lại giữ nguyên dòng chủ repo đã đáp, và năm chỗ báo đúng hơn về lời của anh (mục 28.3, đã lọc)"
links:
  - wiki/specs/0031-the-owners-words-go-through-their-channels.md
  - wiki/decisions/0186-the-owners-answers-go-through-their-channel.md
  - wiki/decisions/0171-the-system-that-evolves.md
  - wiki/decisions/0043-decide-reads-ledger-rows-and-a-waiting-list-kept-as-data.md
  - wiki/charter.md
  - docs/trials/item-28-3-decide-guide-rewrites-an-answered-row-red-run.txt
  - docs/trials/item-28-3-decide-records-a-refusal-and-changes-nothing-red-run.txt
  - docs/trials/item-28-3-status-blind-outside-ledgers-and-waiting-list-red-run.txt
  - docs/trials/item-28-3-brief-any-answer-settles-a-slot-red-run.txt
  - docs/trials/item-28-3-decide-hard-to-undo-by-layer-or-by-word-red-run.txt
  - docs/trials/item-28-3-decide-ask-says-red-on-the-main-branch-red-run.txt
sources:
  - plugins/design-assembly/scripts/answered-rows.mjs
  - plugins/design-assembly/scripts/apply.mjs
  - plugins/design-assembly/scripts/answers-status.mjs
  - plugins/design-assembly/scripts/brief-slots.mjs
  - plugins/design-assembly/scripts/status.mjs
  - plugins/design-assembly/scripts/decide.mjs
  - plugins/design-assembly/scripts/change-decision.mjs
  - plugins/design-assembly/tests/test-answered-rows-kept.mjs
  - plugins/design-assembly/references/limits.json
  - "chủ repo, 2026-12-08: «Làm cả hai», sau lượt soát theo hiến chương (quyết định 0190, đi qua PR khác)"
---

# 0191 Hướng dẫn chạy lại giữ nguyên dòng chủ repo đã đáp

## Status

Đã dựng, 2026-12-08, mục 28.3 như chủ repo đã lọc (quyết định 0190): tám dòng của
`references/limits.json` được xét (sáu dòng ban đầu, thêm hai dòng sau lượt soát độc lập), bốn dòng
còn lại của lát để nguyên. Plugin 0.133.0. Chỉ `scripts/` và ba skill đổi; công cụ mà một repo chép
về (`templates/`) và hợp đồng (`references/contract.md`) giữ như 0.132.0. Mục 28.3 **chưa** đóng: ba
dòng đóng, năm dòng thu hẹp và còn mở.

## Context

Kênh lời đáp (quyết định 0186) giữ để tác tử không viết lời thay anh. Nhưng sau khi anh đã đáp, lời
ấy vẫn có thể mất hoặc bị báo sai. Bài kiểm trên 0.132.0 cho thấy sáu chỗ còn đúng như dòng giới hạn
ghi (lượt đỏ lưu ở `docs/trials/item-28-3-<id dòng>-red-run.txt`):

- hướng dẫn (`apply.mjs`) viết lại mọi dòng nó suy từ bản thiết kế: lời «giữ» mất tên và ngày, lời
  bác hay lời riêng của anh quay lại thành «đề xuất, chưa ai xác nhận» và anh bị hỏi lần nữa;
- anh bác mà không nói gì thay thế, tờ đề bài của màn vẫn coi ô ấy là «đã định»;
- anh bác một giá trị, kho vẫn giữ giá trị ấy và `status` không nói gì;
- trang `status` kết luận «không gì chờ chủ repo», không nói nó đã đọc những đâu;
- tờ quyết đánh dấu «khó hoàn tác» theo tầng của dòng: kiểu sản phẩm, mức tiếp cận, kiểu chữ đều
  mang dấu, trong khi danh sách đóng của `waiting.mjs` chỉ kể màu gốc trong các dòng ấy (lượt đo
  26.7, ca b: chín câu như thế);
- `decide --ask` nói «cổng đỏ cho đến khi anh đáp», trong khi cổng không giữ điều nhánh gốc đã commit.

Câu hỏi của hiến chương (N3) cho từng sửa: nó có làm lời anh phải nói ít đi (K1) hay màn được nhận
ngay nhiều hơn (K2) không, hay chỉ thêm dòng kiểm.

## Decision

**Một lựa chọn kỹ thuật thật: dòng anh đã đáp được giữ nguyên từng byte, không dựng lại.** Khi hướng
dẫn sắp viết lại đúng dòng anh đã đáp (cùng `layer`, `kind`, `source`, và phần chữ trước dấu của anh
là đúng chữ hướng dẫn đang viết), nó để nguyên ghi chú cũ
([`scripts/answered-rows.mjs`](../../plugins/design-assembly/scripts/answered-rows.mjs)). Không chọn
cách «chữ mới của hướng dẫn cộng dấu cũ của anh»: cổng giữ một lời theo điều dòng nói, kể cả chữ
trước dấu (`decisionOf` trong `answers.mjs`), nên đổi chữ trước dấu là đổi lời, và cổng sẽ đỏ vì
không tệp lời đáp nào mang lời ấy. Giữ nguyên thì cổng đọc đúng lời nó đã đọc. Ba điều đi kèm:

- dòng của hướng dẫn thắng khi bản thiết kế đã mang lời anh (`answered` do `change --to` ghi): đó là
  cách một lời bác được thực hiện;
- lời bác hay lời riêng chỉ được giữ khi hướng dẫn vẫn còn đề xuất giá trị ấy; lời «giữ» còn được giữ
  khi bản thiết kế ghi `confirmed` và hướng dẫn viết dòng không còn chữ «đề xuất»;
- dòng mà hướng dẫn viết bằng chữ khác (chữ đọc từ kho, như phép kiểm của bảng bản ghi) là điều khác
  với điều anh đáp: dòng của hướng dẫn thắng.

`answeredNote` chuyển từ `decide.mjs` sang mô-đun mới để hai nơi dùng chung một cách viết; `decide.mjs`
ngắn đi 13 dòng, `apply.mjs` không dài thêm.

**Năm chỗ báo đúng hơn, không thêm phép kiểm nào:**

- tờ đề bài: lời bác không chữ không lấp ô. Ô ở trạng thái `open`, dòng cuối của `answer` vẫn là lời
  bác, `cannot_ask` nói hỏi người dùng; ô được lấp khi chính kho nói điều đứng ở đó;
- `status` có dòng `answers not carried out:` nêu từng dòng anh bác hay đáp bằng lời riêng mà giá trị
  còn nguyên: lời, ai, ngày, và nguồn dòng ấy còn trỏ tới (`answers.not_carried_out` với `--json`);
- trang `status` nói «không gì chờ chủ repo **trong các sổ và danh sách chờ**»;
- dấu «khó hoàn tác» theo một luật, danh sách đóng của `waiting.mjs`: dòng sổ hay lựa chọn của bản
  thiết kế chỉ mang dấu khi danh sách kể điều nó giữ (màu gốc), bất kể tầng; câu của danh sách chờ
  mà mục của nó có trên danh sách thì mang dấu dù dòng không nói; câu mà `change --to` hỏi cũng theo
  danh sách ấy. `checks.md` và skill `decide` nói lại đúng như thế; hợp đồng không nói gì về dấu của
  dòng sổ nên không đổi;
- `decide --ask` nói đúng nơi cổng giữ: nhánh dựng trên điều ấy, và việc chưa commit trên nhánh gốc;
  không phải điều nhánh gốc đã commit.

Hai dòng chỉ thu hẹp ghi chú, không sửa mã: `decide-answer-kept-in-the-note` (phần kênh lời đáp đã
đóng) và `decide-exceptions-not-read` (đã có làn đề xuất của quyết định 0171).

## Consequences

- Ba dòng đóng: `decide-guide-rewrites-an-answered-row`, `decide-hard-to-undo-by-layer-or-by-word`,
  `decide-ask-says-red-on-the-main-branch`. Phần còn lại của mỗi dòng ghi trong `closed_by`: dòng có
  chữ đọc từ kho đổi theo kho thì lại là của hướng dẫn; sửa tay giá trị trong bản thiết kế dưới một
  dòng đã đáp thì lời vẫn ở đó, vì dòng trỏ tới bản thiết kế chứ không mang giá trị; câu do lệnh khác
  viết mang dấu lệnh ấy cho.
- Anh sẽ thấy tờ quyết ít dấu «khó hoàn tác» hơn hẳn: kiểu sản phẩm, mức tiếp cận, kiểu chữ không
  còn mang dấu. Đó là lựa chọn của máy theo danh sách đóng anh đã duyệt ở đề bài 0024; anh gạch được.
- Năm dòng còn mở, mỗi ghi chú nói rõ phần còn lại. Đáng kể nhất: chưa lệnh nào _thực hiện_ một lời
  bác (`change --to` hỏi anh thêm một lần); tờ quyết không nhận lời đáp thứ hai cho cùng một câu, nên
  ô bị bác không chữ chỉ lấp được qua kho; ba kiểu ngoại lệ viết cạnh luật vẫn không lên tờ nào. Sửa
  chỗ cuối cần một mục mới trên danh sách đóng của cổng, tức đổi hợp đồng: dừng ở đó, chờ lời anh.
- Mục 28.3 trong `docs/plan/plan.json` giữ nguyên trạng thái; giai đoạn 28 chưa đóng.
- Phát hiện ngoài sáu dòng, không sửa: sau khi hướng dẫn chạy lại, tờ quyết kê dòng `typeface` (đã
  «giữ») dưới «bác hoặc đáp khác»; việc ấy thuộc dòng `decide-lists-inherited-answers-as-refused`,
  một trong sáu dòng để nguyên.
