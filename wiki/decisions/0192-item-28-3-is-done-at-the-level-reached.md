---
type: decision
title: "Mục 28.3 xong ở mức đã đạt; sáu phần còn mở chuyển sang giai đoạn 29 và mục gác lại của giai đoạn 30"
links:
  - wiki/charter.md
  - wiki/decisions/0180-plan-v2-stages-27-to-31.md
  - wiki/decisions/0190-after-the-charter-review-item-28-3-is-filtered-and-files-may-not-grow.md
  - wiki/decisions/0191-the-guide-keeps-the-row-the-owner-answered.md
  - wiki/specs/0031-the-owners-words-go-through-their-channels.md
sources:
  - docs/plan/plan.json
  - plugins/design-assembly/references/limits.json
  - plugins/design-assembly/tests/test-answered-rows-kept.mjs
  - "PR 316, gộp ngày 2026-12-08 ở commit 858bae8; chủ repo: «Gộp»"
  - "chủ repo, 2026-12-08: «Theo khuyến nghị», đáp câu «Chuyển sáu dòng còn mở sang giai đoạn 29 và 30 như khuyến nghị?»"
---

# 0192 Mục 28.3 xong ở mức đã đạt

## Status

Đã quyết, 2026-12-08. Chủ repo: «Theo khuyến nghị», đáp câu «Chuyển sáu dòng còn mở sang giai đoạn 29 và 30 như khuyến
nghị?». Lời ấy quyết bốn điều đã nêu trong khuyến nghị: mục 28.3 tính là xong ở mức đã đạt; ba phần còn mở sang giai đoạn
29; ba phần còn mở khác vào mục gác lại của giai đoạn 30; câu «xong khi» thứ ba của giai đoạn 28 sửa cho khớp.

Máy chọn rồi khai, chủ repo gạch được:

- chữ của điều kiện mở lại ở hai dòng gác;
- việc mục 29.2 là nơi xét ba phần của giai đoạn 29, và phần nào đề bài ấy nhận thì dựng ở mục 29.4;
- việc một phần mà mục 29.1 không xếp được thì chờ chủ repo quyết lúc duyệt đề bài 29.2, máy không tự chuyển nó đi;
- đánh giá rằng phần còn lại của ba dòng gác chưa thấy ở ca đã đo nào: máy chưa đọc lại bốn lượt đo để kiểm.

Trang này không đóng giai đoạn 28: việc ấy chờ lời đóng của chủ repo. Chủ repo nói lời ấy cùng ngày («Đóng giai đoạn 28»,
đáp câu «Đóng giai đoạn 28?»); ngày và bằng chứng ở ô `closed` của giai đoạn 28 trong `docs/plan/plan.json`.

## Context

[Quyết định 0190](0190-after-the-charter-review-item-28-3-is-filtered-and-files-may-not-grow.md) lọc mục 28.3 còn tám dòng
báo sai của `plugins/design-assembly/references/limits.json`, và đặt câu «xong khi» thứ ba của giai đoạn 28 là «không còn
dòng nào mở». PR 316 ([quyết định 0191](0191-the-guide-keeps-the-row-the-owner-answered.md), plugin 0.133.0) xét cả tám
dòng, mỗi dòng bằng bài kiểm ở `plugins/design-assembly/tests/test-answered-rows-kept.mjs`, qua hai lượt soát độc lập. Kết
quả: hai dòng đóng, sáu dòng còn mở.

Sáu dòng còn mở không cùng một kiểu. Hai dòng chỉ sửa trọn được khi đổi hợp đồng. Một dòng đã thử sửa và bản sửa thêm một
lời báo sai mới, nên bị gỡ. Ba dòng còn lại đã thu hẹp và không cần đổi hợp đồng. Ô `where` của sổ giới hạn không giúp tách hai nhóm: nó kê các bản
ghi nói về giới hạn, không kê nơi giới hạn được thấy, và không dòng nào trong sáu dòng có `trials`.

## Decision

Mục 28.3 tính là xong ở mức PR 316 đạt. Sáu phần còn mở không bỏ: mỗi phần có một chỗ trong `docs/plan/plan.json`.

| Dòng giới hạn                                   | Sau PR 316    | Phần còn mở đi đâu             |
| ----------------------------------------------- | ------------- | ------------------------------ |
| `decide-hard-to-undo-by-layer-or-by-word`       | Đóng          | Không còn                      |
| `decide-ask-says-red-on-the-main-branch`        | Đóng          | Không còn                      |
| `decide-records-a-refusal-and-changes-nothing`  | Mở, để nguyên | Giai đoạn 29                   |
| `decide-exceptions-not-read`                    | Mở, thu hẹp   | Giai đoạn 29; cần đổi hợp đồng |
| `decide-guide-rewrites-an-answered-row`         | Mở, thu hẹp   | Giai đoạn 29; cần đổi hợp đồng |
| `brief-any-answer-settles-a-slot`               | Mở, thu hẹp   | Mục gác lại, giai đoạn 30      |
| `status-blind-outside-ledgers-and-waiting-list` | Mở, thu hẹp   | Mục gác lại, giai đoạn 30      |
| `decide-answer-kept-in-the-note`                | Mở, thu hẹp   | Mục gác lại, giai đoạn 30      |

- **Ba phần sang giai đoạn 29.** Cả ba là «kho làm khác lời chủ repo mà không tờ nào của chủ repo nói»: lời bác được ghi mà kho
  vẫn giữ giá trị bị bác; ngoại lệ viết cạnh luật không lên tờ nào; dòng bảng ghi mất tên chủ repo khi chữ đọc từ kho đổi.
  Giai đoạn 29 xếp loại mọi điều lệch trước (mục 29.1) rồi mới viết đề bài (mục 29.2), nên ba phần này được xét ở mục
  29.2; phần nào đề bài ấy nhận thì dựng ở mục 29.4. Hai phần cần đổi hợp đồng thì chủ repo duyệt cùng đề bài ấy. Mục 29.1
  chỉ đọc các ô độ lệch của bốn lượt đo, nên có thể không xếp được phần nào trong ba phần; khi ấy đề bài 29.2 nói điều đó
  và chủ repo quyết phần ấy đi đâu.
- **Ba phần vào mục gác lại của giai đoạn 30.** Máy đánh giá, chưa kiểm lại trên bốn lượt đo: phần còn lại của ba dòng này
  chưa cho thấy làm chủ repo phải nói thêm hay một màn bị trả lại. Chúng được lọc cùng mục 30.2 bằng phép thử của N3 trong
  [đường hướng](../charter.md); dòng gác nói khi nào mở lại.
- **Câu «xong khi» thứ ba của giai đoạn 28** nay là: tám dòng đã đóng, đã thu hẹp, hay để nguyên có ghi lý do, và phần còn
  mở của mỗi dòng có chỗ trong kế hoạch. Câu này thay tiêu chí 11 của
  [đề bài 0031](../specs/0031-the-owners-words-go-through-their-channels.md) và chỗ đề bài ấy nói về lệnh đóng giai đoạn:
  lệnh của tiêu chí 11 không còn in `[]`, vì sáu dòng còn mở. Lệnh cho thấy câu mới in, với mỗi dòng trong tám dòng,
  `closed` hay giai đoạn mà kế hoạch gác phần còn mở của nó:

  `python3 -I -c 'import json;ids=["decide-answer-kept-in-the-note","decide-guide-rewrites-an-answered-row","decide-records-a-refusal-and-changes-nothing","brief-any-answer-settles-a-slot","decide-exceptions-not-read","status-blind-outside-ledgers-and-waiting-list","decide-hard-to-undo-by-layer-or-by-word","decide-ask-says-red-on-the-main-branch"];L={r["id"]:r for r in json.load(open("plugins/design-assembly/references/limits.json"))["limits"]};P=json.load(open("docs/plan/plan.json"))["parked"];print({i:(L[i]["status"] if L[i]["status"]=="closed" else [e["stage"] for e in P if i in e["what"]]) for i in ids})'`

  Hôm nay nó in hai dòng `closed`, ba dòng `[29]` và ba dòng `[30]`; một dòng in `[]` là một dòng mở mà kế hoạch không có
  chỗ cho.

  Lệnh ấy chỉ cho thấy phần sau của câu. Phần trước, dòng nào đóng, thu hẹp hay để nguyên có lý do, nằm ở ô `status` và
  `note` của mỗi dòng trong `limits.json`, và `node --test plugins/design-assembly/tests/test-answered-rows-kept.mjs` (14
  bài xanh) giữ điều ấy. Vế cuối, bốn dòng gác của quyết định 0190, được lệnh thứ hai cho thấy: nó in với mỗi dòng giai đoạn của mục gác
  lại kê dòng ấy và mục ấy có nói «Mở lại khi» không; hôm nay cả bốn in `[(30, True)]`:

  `python3 -I -c 'import json;ids=["guide-skips-record-question","decide-item-refusal-misnames-the-cause","decide-lists-inherited-answers-as-refused","decide-ask-needs-a-recommendation-for-the-owners-words"];P=json.load(open("docs/plan/plan.json"))["parked"];print({i:[(e["stage"],"Mở lại khi" in e["why_not_now"]) for e in P if i in e["what"]] for i in ids})'`

- **Sổ giới hạn không đổi.** Sáu dòng vẫn `open` ở `limits.json`, với ghi chú nói đúng điều còn chưa giữ; plugin không đổi
  phiên bản.

## Consequences

- Giai đoạn 28 có ba mục đều xong. Nó đóng khi mỗi câu «xong khi» được một lệnh cho thấy và chủ repo nói lời đóng.
- Đề bài 29.2 rộng thêm ba phần, hai trong đó chạm hợp đồng. Phần nào mục 29.1 không xếp được vào ba loại điều lệch thì
  chờ chủ repo quyết lúc duyệt đề bài 29.2.
- Giai đoạn 28 đóng trong khi còn lời báo sai về lời chủ repo: một lời bác trên tờ quyết vẫn không đổi gì trong kho và
  không báo cáo nào nói điều ấy cho tới khi dòng ấy được sửa.
- Khuyến nghị này sai khi chủ repo cần giai đoạn 28 chỉ đóng lúc không còn lời báo sai nào về lời mình, hay khi trong dùng
  thật chủ repo hay bác khuyến nghị trên tờ quyết và cần kho đổi theo ngay. Khi ấy dòng
  `decide-records-a-refusal-and-changes-nothing` nên được sửa trước, không chờ mục 29.1.
