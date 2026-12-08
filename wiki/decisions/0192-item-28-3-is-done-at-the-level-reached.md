---
type: decision
title: "Mục 28.3 xong ở mức đã đạt; sáu phần còn mở chuyển sang giai đoạn 29 và mục gác lại của giai đoạn 30"
links:
  - wiki/charter.md
  - wiki/decisions/0180-plan-v2-stages-27-to-31.md
  - wiki/decisions/0190-after-the-charter-review-item-28-3-is-filtered-and-files-may-not-grow.md
  - wiki/decisions/0191-the-guide-keeps-the-row-the-owner-answered.md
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
29; ba phần còn mở khác vào mục gác lại của giai đoạn 30; câu «xong khi» thứ ba của giai đoạn 28 sửa cho khớp. Máy chọn rồi
khai, chủ repo gạch được: chữ của điều kiện mở lại ở hai dòng gác, và việc ghi ba phần của giai đoạn 29 vào mục 29.2.
Trang này không đóng giai đoạn 28: việc ấy chờ lời đóng của chủ repo.

## Context

[Quyết định 0190](0190-after-the-charter-review-item-28-3-is-filtered-and-files-may-not-grow.md) lọc mục 28.3 còn tám dòng
báo sai của `plugins/design-assembly/references/limits.json`, và đặt câu «xong khi» thứ ba của giai đoạn 28 là «không còn
dòng nào mở». PR 316 ([quyết định 0191](0191-the-guide-keeps-the-row-the-owner-answered.md), plugin 0.133.0) xét cả tám
dòng, mỗi dòng bằng bài kiểm ở `plugins/design-assembly/tests/test-answered-rows-kept.mjs`, qua hai lượt soát độc lập. Kết
quả: hai dòng đóng, sáu dòng còn mở.

Sáu dòng còn mở không cùng một kiểu. Hai dòng chỉ sửa trọn được khi đổi hợp đồng. Một dòng đã thử sửa và bản sửa thêm một
lời báo sai mới, nên bị gỡ. Ba dòng còn lại đã hẹp đi nhiều, và phần còn lại chưa thấy ở ca đã đo nào.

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

- **Ba phần sang giai đoạn 29.** Cả ba là «kho làm khác lời chủ repo mà không báo cáo nào nói»: lời bác được ghi mà kho
  vẫn giữ giá trị bị bác; ngoại lệ viết cạnh luật không lên tờ nào; dòng bảng ghi mất tên chủ repo khi chữ đọc từ kho đổi.
  Giai đoạn 29 xếp loại mọi điều lệch trước (mục 29.1) rồi mới viết đề bài (mục 29.2), nên ba phần này được xét ở mục
  29.2 và dựng ở mục 29.4. Hai phần cần đổi hợp đồng thì chủ repo duyệt cùng đề bài ấy.
- **Ba phần vào mục gác lại của giai đoạn 30.** Chưa phần nào cho thấy làm chủ repo phải nói thêm hay một màn bị trả lại ở
  một ca đã đo (phép thử của N3 trong [đường hướng](../charter.md)). Chúng được lọc cùng mục 30.2 bằng chính phép thử ấy;
  dòng gác nói khi nào mở lại.
- **Câu «xong khi» thứ ba của giai đoạn 28** nay là: tám dòng đã đóng, đã thu hẹp, hay để nguyên có ghi lý do, và phần còn
  mở của mỗi dòng có chỗ trong kế hoạch.
- **Sổ giới hạn không đổi.** Sáu dòng vẫn `open` ở `limits.json`, với ghi chú nói đúng điều còn chưa giữ; plugin không đổi
  phiên bản.

## Consequences

- Giai đoạn 28 có ba mục đều xong. Nó đóng khi mỗi câu «xong khi» được một lệnh cho thấy và chủ repo nói lời đóng.
- Đề bài 29.2 rộng thêm ba phần, hai trong đó chạm hợp đồng. Nếu mục 29.1 cho thấy một phần không thuộc loại nào trong ba
  loại điều lệch, phần ấy sang mục gác lại của giai đoạn 30.
- Giai đoạn 28 đóng trong khi còn lời báo sai về lời chủ repo: một lời bác trên tờ quyết vẫn không đổi gì trong kho và
  không báo cáo nào nói điều ấy cho tới giai đoạn 29.
- Khuyến nghị này sai khi chủ repo cần giai đoạn 28 chỉ đóng lúc không còn lời báo sai nào về lời mình, hay khi trong dùng
  thật chủ repo hay bác khuyến nghị trên tờ quyết và cần kho đổi theo ngay. Khi ấy dòng
  `decide-records-a-refusal-and-changes-nothing` nên được sửa trước, không chờ mục 29.1.
