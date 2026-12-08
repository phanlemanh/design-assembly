---
type: decision
title: "Hướng dẫn chạy lại chỉ mang lời chủ repo sang dòng nó viết lại khi lời ấy là của anh và về đúng điều ấy (mục 28.3, đã lọc)"
links:
  - wiki/specs/0031-the-owners-words-go-through-their-channels.md
  - wiki/decisions/0186-the-owners-answers-go-through-their-channel.md
  - wiki/decisions/0190-after-the-charter-review-item-28-3-is-filtered-and-files-may-not-grow.md
  - wiki/decisions/0171-the-system-that-evolves.md
  - wiki/decisions/0043-decide-reads-ledger-rows-and-a-waiting-list-kept-as-data.md
  - wiki/charter.md
  - docs/trials/item-28-3-decide-guide-rewrites-an-answered-row-red-run.txt
  - docs/trials/item-28-3-decide-guide-rewrites-an-answered-row-after-review-red-run.txt
  - docs/trials/item-28-3-decide-records-a-refusal-and-changes-nothing-after-review-red-run.txt
  - docs/trials/item-28-3-status-blind-outside-ledgers-and-waiting-list-red-run.txt
  - docs/trials/item-28-3-brief-any-answer-settles-a-slot-red-run.txt
  - docs/trials/item-28-3-brief-any-answer-settles-a-slot-after-review-red-run.txt
  - docs/trials/item-28-3-decide-hard-to-undo-by-layer-or-by-word-red-run.txt
  - docs/trials/item-28-3-decide-hard-to-undo-by-layer-or-by-word-after-review-red-run.txt
  - docs/trials/item-28-3-decide-ask-says-red-on-the-main-branch-red-run.txt
  - docs/trials/item-28-3-decide-ask-says-red-on-the-main-branch-after-review-red-run.txt
sources:
  - plugins/design-assembly/scripts/answered-rows.mjs
  - plugins/design-assembly/scripts/apply.mjs
  - plugins/design-assembly/scripts/decide.mjs
  - plugins/design-assembly/scripts/asking.mjs
  - plugins/design-assembly/scripts/change-decision.mjs
  - plugins/design-assembly/scripts/brief-slots.mjs
  - plugins/design-assembly/scripts/status.mjs
  - plugins/design-assembly/tests/test-answered-rows-kept.mjs
  - plugins/design-assembly/references/limits.json
  - "chủ repo, 2026-12-08: «Làm cả hai», sau lượt soát theo hiến chương (quyết định 0190)"
  - "lượt soát độc lập của PR 316, 2026-12-08: một điểm chặn, hai điểm nên sửa"
---

# 0191 Hướng dẫn chạy lại giữ nguyên dòng chủ repo đã đáp

## Status

Đã dựng, 2026-12-08, mục 28.3 như chủ repo đã lọc
([quyết định 0190](0190-after-the-charter-review-item-28-3-is-filtered-and-files-may-not-grow.md)):
tám dòng của `references/limits.json` được xét, bốn dòng còn lại của lát để nguyên. Plugin 0.133.0.
Chỉ `scripts/` và hai skill đổi; công cụ mà một repo chép về (`templates/`) và hợp đồng
(`references/contract.md`) giữ như 0.132.0.

Sửa sau lượt soát độc lập của PR 316: luật giữ lời được viết lại thành một luật hai điều kiện, dòng
của `status` về lời bác được gỡ ra, ô không sổ nào giữ trở lại như cũ.

Mục 28.3 **chưa** đóng: hai dòng đóng, sáu dòng còn mở (năm dòng thu hẹp, một dòng như trên `main`).

## Context

Kênh lời đáp ([quyết định 0186](0186-the-owners-answers-go-through-their-channel.md)) giữ để tác tử
không viết lời thay anh. Nhưng sau khi anh đã đáp, lời ấy vẫn có thể mất hoặc bị báo sai. Bài kiểm
trên 0.132.0 cho thấy (lượt đỏ lưu ở `docs/trials/item-28-3-<id dòng>-red-run.txt`):

- hướng dẫn (`apply.mjs`) viết lại mọi dòng nó suy từ bản thiết kế: lời «giữ» mất tên và ngày, lời
  bác hay lời riêng của anh quay lại thành «đề xuất, chưa ai xác nhận» và anh bị hỏi lần nữa;
- anh bác mà không nói gì thay thế, tờ đề bài của màn vẫn coi ô ấy là «đã định»;
- trang `status` kết luận «không gì chờ chủ repo», không nói nó đã đọc những đâu;
- tờ quyết đánh dấu «khó hoàn tác» theo tầng của dòng: kiểu sản phẩm, mức tiếp cận, kiểu chữ đều
  mang dấu, trong khi danh sách đóng của `waiting.mjs` chỉ kể màu gốc trong các dòng ấy;
- `decide --ask` nói «cổng đỏ cho đến khi anh đáp», trong khi cổng không giữ điều nhánh gốc đã commit.

Bản sửa đầu của dòng thứ nhất nhận ra «dòng đã đáp» qua chữ của ghi chú và so dòng theo `layer`,
`kind`, `source`. Lượt soát độc lập chỉ ra hai lỗ, nặng hơn lỗi đang sửa:

- ba dòng `product-type`, `conformance-level`, `source-color` có `source` chỉ là
  `design/blueprint.json`, nên giá trị không nằm trong điều được so. Anh giữ kiểu sản phẩm là ứng
  dụng, ai đó sửa tay bản thiết kế thành trang nội dung, hướng dẫn chạy: dòng vẫn ghi «anh xác nhận»
  cho giá trị anh chưa hề thấy, và cổng không đỏ;
- một ghi chú viết tay trên nhánh, đúng chữ của một lời đáp, cũng được mang sang.

## Decision

**Một luật, hai điều kiện.** Khi hướng dẫn viết lại một dòng, nó mang lời của anh sang dòng ấy, ghi
chú giữ nguyên từng byte, chỉ khi cả hai điều sau đúng
([`scripts/answered-rows.mjs`](../../plugins/design-assembly/scripts/answered-rows.mjs)):

1. **Kênh lời đáp giữ lời ấy, đọc đúng như cổng đọc** (`branchAnswers`, tức `judgeAnswers` của
   `answers.mjs`), không đọc qua chữ của ghi chú. Thế nào là «giữ»:
   - một tệp của `design/answers/` mang đúng lời ấy cho đúng dòng ấy (cùng điều được đáp, cùng lời,
     cùng người, cùng ngày); hoặc
   - lời có từ trước kênh: nhánh gốc, ở chỗ nhánh này rời nó, mang đúng lời ấy trên đúng dòng ấy.
     Đây là điều quyết định 0186 đã định cho lời trên nhánh gốc (lựa chọn M4: nhận như nó đang là,
     không hỏi lại), dùng lại nguyên, không thêm ngoại lệ nào;
   - ngoài git, hay trước commit đầu, chỉ tệp lời đáp được tính.

   Lời viết tay trên một nhánh, không tệp nào giữ, không được mang sang: dòng trở lại là đề xuất.

2. **Dòng hướng dẫn sắp viết nói đúng điều anh đã đáp**: cùng `layer`, `kind`, `source`, cùng phần
   chữ trước dấu của anh, và cùng giá trị. Dòng nào `source` chỉ là bản thiết kế thì tự nó không nói
   giá trị, nên từ bản này tờ quyết ghi luôn lựa chọn và giá trị vào ghi chú lúc anh đáp, ngay trước
   dấu của anh: `about product_type application`. Chữ ấy nằm trong phần mà tệp lời đáp băm
   (`decisionOf`), nên cổng giữ nó như giữ mọi lời khác, không cần đổi gì ở công cụ. Giá trị trong
   bản thiết kế đổi thì chữ hướng dẫn dựng lại không còn khớp, lời không được mang sang.

Không đủ hai điều thì dòng là của hướng dẫn, đúng như trước mục này: được đề xuất và hỏi lại, hoặc
đứng không tên khi bản thiết kế ghi lựa chọn là `confirmed`. Không bao giờ có ghi chú nói anh xác
nhận một giá trị anh chưa thấy.

Không chọn cách «chữ mới của hướng dẫn cộng dấu cũ của anh»: cổng giữ một lời theo điều dòng nói, kể
cả chữ trước dấu, nên đổi chữ trước dấu là đổi lời và cổng sẽ đỏ. Vì thế dòng mà chữ của nó đổi theo
kho (phép kiểm của bảng bản ghi, có câu «chưa giữ được ở tệp nào») **không** được luật này phủ: giữ
nguyên ghi chú cũ thì ghi chú nói sai về phép kiểm, dựng lại thì cổng đỏ. Phủ được nó cần `decisionOf`
bỏ chữ của phép kiểm ra khỏi điều được đáp, tức đổi công cụ mà repo chép về và hợp đồng: dừng ở đó.

`answeredNote` chuyển từ `decide.mjs` sang mô-đun này để hai nơi dùng chung một cách viết.

**Bốn chỗ báo đúng hơn, không thêm phép kiểm nào:**

- tờ đề bài: lời bác không chữ không lấp ô **mà một sổ giữ được**. Ô ở trạng thái `open`, dòng cuối
  của `answer` vẫn là lời bác, `cannot_ask` nói hỏi người dùng; ô được lấp khi chính kho nói điều
  đứng ở đó. Ô không sổ nào giữ (`touched-screens`, và `navigation` của màn chưa dựng) thì lời bác
  ấy vẫn lấp như trước, vì không gì khác lấp được nó;
- trang `status` nói «không gì chờ chủ repo **trong các sổ và danh sách chờ**»;
- dấu «khó hoàn tác» theo một luật, một hàm (`rowHard` của `scripts/asking.mjs`, trên danh sách đóng
  của `waiting.mjs`): dòng sổ hay lựa chọn của bản thiết kế chỉ mang dấu khi danh sách kể điều nó
  giữ (màu gốc), bất kể tầng; câu của danh sách chờ mà mục của nó có trên danh sách thì mang dấu, dù
  dòng không nói hay nói ngược; câu mà `change --to` hỏi dùng cùng hàm ấy;
- `decide --ask` nói đúng nơi cổng giữ: đỏ ở nơi cổng có nhánh gốc đã giữ sổ quyết định để so (nhánh
  dựng trên điều ấy, và việc chưa commit trên nhánh gốc); xanh ở nơi cổng không so với gì (điều nhánh
  gốc đã commit, repo mà nhánh gốc chưa có sổ quyết định, ngoài git). Lượt soát thứ hai của PR 316
  thấy bản chữ đầu còn nói «đỏ» ở repo trước commit đầu tiên, nơi cổng xanh.

**Gỡ ra:** dòng `answers not carried out:` của `status` (bản đầu của PR 316). Nó không rời đi khi
lời bác đã được thực hiện bằng tay, tức thêm một lời báo sai. Dòng giới hạn
`decide-records-a-refusal-and-changes-nothing` trở lại đúng như trên `main`.

Hai dòng chỉ thu hẹp ghi chú, không sửa mã: `decide-answer-kept-in-the-note` (phần kênh lời đáp đã
đóng) và `decide-exceptions-not-read` (đã có làn đề xuất của
[quyết định 0171](0171-the-system-that-evolves.md)).

## Consequences

- Hai dòng đóng: `decide-hard-to-undo-by-layer-or-by-word` và
  `decide-ask-says-red-on-the-main-branch`. Điều dòng sau không giữ nằm ở một dòng đang mở
  (`icon-set-choice-unheld-where-nothing-is-compared`).
- `decide-guide-rewrites-an-answered-row` mở lại, thu hẹp. Điều còn lại, ghi ở chính dòng ấy: dòng có
  chữ đọc từ kho (bảng bản ghi) mất tên và ngày khi chữ ấy đổi; lời đáp có trước 0.133.0 cho ba dòng
  chỉ trỏ tới bản thiết kế không mang giá trị, nên lần chạy kế của hướng dẫn viết đè một lần; và khi
  giá trị của một lựa chọn đã «giữ» bị sửa tay trong bản thiết kế, dòng mất tên anh mà không gì đỏ,
  không gì hỏi lại, vì bản thiết kế vẫn ghi `confirmed`.
- Sửa trọn chỗ cuối cần một trong hai việc, cả hai ngoài khuôn của mục này: để tờ quyết ghi cả
  `answered` vào bản thiết kế khi anh «giữ» một lựa chọn (cổng đã giữ `answered` theo giá trị, nhưng
  dòng sẽ đổi chữ và tờ quyết sẽ kê nó dưới «bác hoặc đáp khác», tức dòng
  `decide-lists-inherited-answers-as-refused` đang gác); hoặc cho `decisionOf` băm cả giá trị, tức đổi
  công cụ và hợp đồng.
- Ghi chú của ba dòng ấy dài thêm một vế (`about KEY VALUE`). Repo đã có lời đáp cũ không phải làm gì.
- Anh sẽ thấy tờ quyết ít dấu «khó hoàn tác» hơn hẳn: kiểu sản phẩm, mức tiếp cận, kiểu chữ không
  còn mang dấu. Đó là lựa chọn của máy theo danh sách đóng anh đã duyệt ở đề bài 0024; anh gạch được.
- Sáu dòng còn mở, mỗi ghi chú nói rõ phần còn lại. Đáng kể nhất: chưa lệnh nào _thực hiện_ một lời
  bác; tờ quyết không nhận lời đáp thứ hai cho cùng một câu; ba kiểu ngoại lệ viết cạnh luật vẫn
  không lên tờ nào (sửa cần một mục mới trên danh sách đóng của cổng, tức đổi hợp đồng: dừng ở đó,
  chờ lời anh).
- Mục 28.3 trong `docs/plan/plan.json` giữ nguyên trạng thái; giai đoạn 28 chưa đóng.
- Phát hiện ngoài tám dòng, không sửa: sau khi hướng dẫn chạy lại, tờ quyết kê dòng `typeface` (đã
  «giữ») dưới «bác hoặc đáp khác»; việc ấy thuộc dòng `decide-lists-inherited-answers-as-refused`,
  một trong bốn dòng gác lại.
