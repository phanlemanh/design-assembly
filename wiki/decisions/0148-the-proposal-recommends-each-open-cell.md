---
type: decision
title: "Đề xuất của mỗi cặp khuyến nghị một giá trị cho từng ô còn ngỏ, mỗi ô một lý do"
links:
  - wiki/decisions/0146-the-question-of-a-pair-proposes-a-whole-row.md
  - docs/trials/screen-trial-18-create-questions-counted.md
  - plugins/design-assembly/references/contract.md
sources:
  - docs/trials/item-17-7-tests-red-run.txt
  - "chủ repo, 2026-12-01: «Sửa thêm, mục 17.7», đáp câu «Dòng «xong khi» thứ ba mới đạt một phần: sửa thêm hay nhận như hiện có?»"
  - "chủ repo, 2026-11-30: «Nhận cả mười một» (đề bài 0021, câu hỏi 7: ngưỡng số ô là gợi ý cho câu hỏi, không làm luật)"
---

# 0148 Đề xuất của mỗi cặp khuyến nghị từng ô còn ngỏ

## Status

Máy chọn, 2026-12-01 (plugin 0.101.0, mục 17.7). Lời của hợp đồng về `proposal` và giá trị của câu trả lời ghim
(`structure-facts-v2.json`) đổi, hình JSON không đổi: chủ repo duyệt ở PR.

## Context

Lượt thử 18 cho thấy: trên một repo chưa có dòng sổ cấu trúc nào, đề xuất của `structure-facts` để ngỏ bề mặt, chế độ, điểm
đến và cách lưu, nên chủ repo được hỏi ít câu hơn mà chưa phải quyết ít điều hơn. Phiên của lượt thử 17 đã tự soạn mười
câu, mỗi câu kèm một khuyến nghị.

## Decision

1. `recommendedRow` (`structure-facts.mjs`) cho mỗi ô một giá trị và lý do, theo thứ tự: dòng của chính cặp; cha của đối
   tượng sống trong cha; dòng của chính đối tượng cho việc kia trong hai việc tạo và sửa (một nhà cho cả hai, theo
   `sap-fiori`); dòng của đối tượng khác làm cùng việc; loại việc và mô hình (xem đọc trên trang, xoá làm tại chỗ, tạo vào
   chế độ nháp khi mô hình có trạng thái nháp, số ô nhập của hành động); cuối cùng là nguồn ngoài đã ghi, như gợi ý chứ không như luật: tới bốn ô thì hộp thoại (`carbon` không cho
   hộp thoại quá bốn ô, `sap-fiori` cho tới tám); năm đến tám ô thì ngăn bên, là lựa chọn của công cụ giữa hai chuẩn; hơn
   tám ô thì trang, cũng là lựa chọn của công cụ. Xoá làm tại chỗ và lối vào trên màn là mặc định của công cụ, nói rõ như vậy.
2. Không gì đỡ thì ô để ngỏ và câu hỏi nói vì sao. Điểm đến và cách lưu chỉ là ô của tạo và sửa.
3. Khi dòng của chính đối tượng thắng, cả dòng theo nó: chế độ lấy từ dòng ấy, điểm đến và cách lưu tính lại từ bề mặt.
4. Câu hỏi của cặp nêu mỗi giá trị kèm lý do và tên nguồn. Cặp vẫn `undecided`, `row` vẫn null, cho tới khi
   `structure-record` ghi lời chủ repo: cổng và phiếu giao việc đọc cặp ấy như chưa quyết.

### Các cách đã cân

- **Thêm khoá `why` vào JSON**: đổi hình mối nối đã ghim; lý do đặt trong câu hỏi là đủ cho thẻ của cổng; gạt.
- **Đặt ngưỡng số ô thành luật**: chủ repo đã nhận rằng ngưỡng chỉ là gợi ý (đề bài 0021, câu 7); gạt.
- **Khuyến nghị từ nguồn ngoài trước dòng của repo**: trái điều repo đã quyết; gạt.

## Consequences

- Một màn tạo mới trên repo chưa có dòng nào nay có cả dòng được khuyến nghị; phần đếm lại ở lượt thử 18.
- Chỗ trống của khuôn và phần máy đọc của trang khuôn vẫn chưa được đề xuất (giới hạn `template-slot-not-proposed`); khuyến
  nghị bề mặt chỉ đếm ô nhập (giới hạn `recommended-surface-counts-inputs-only`).
