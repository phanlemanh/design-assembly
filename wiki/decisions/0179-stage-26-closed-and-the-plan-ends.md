---
type: decision
title: "Giai đoạn 26 đóng, kế hoạch này kết thúc, kế hoạch mới soạn từ báo cáo"
links:
  - docs/trials/stage-26-report.md
  - docs/trials/stage-26-8-rerun-sheet.md
  - docs/plan/plan.json
  - wiki/decisions/0163-stage-26-review-against-the-charter.md
  - wiki/charter.md
sources:
  - "chủ repo, 2026-12-05, gõ ở phiên: «Đóng giai đoạn 26», sau khi đọc báo cáo tổng kết docs/trials/stage-26-report.md"
  - "chủ repo, 2026-12-05: «Kế hoạch mới (Khuyến nghị)», đáp câu «Đóng giai đoạn 26 xong thì mở gì?»"
---

# 0179 Giai đoạn 26 đóng, kế hoạch này kết thúc, kế hoạch mới soạn từ báo cáo

## Status

Accepted, 2026-12-05, theo lời chủ repo ở mục sources.

## Context

Lượt đo lại 26.8 cho thấy cả ba dòng «xong khi» của giai đoạn 26 đứng: thước nhất quán D1, D2, D3 sống với bản có plugin ở
0 trong cả năm ca, K2 sống với bản có plugin 7 trên 8, bản không plugin 5. Ba ngưỡng chết ở cả bốn lượt đo của giai đoạn: độ
lệch so với sổ, lời chủ repo cho một màn, câu hỏi sai. Máy viết báo cáo tổng kết
([stage-26-report](../../docs/trials/stage-26-report.md)), đặt bối cảnh, ý định và mục tiêu lúc bắt đầu cạnh điều đã đạt,
và khuyên đóng thay vì thêm mục 26.9: lượt đo nào cũng lộ lỗi thiết lập mới, nên vòng «sửa rồi đo lại» không tự dừng.

Sau giai đoạn 26, kế hoạch còn giai đoạn 24 «Kênh lời đáp không giả được» và 25 «Ngừng báo sai», cả hai ở «later», soạn
trước đường hướng và không nêu mục tiêu nào. Lệnh kiểm kế hoạch đòi đúng một giai đoạn đang mở cho tới khi mọi giai đoạn
đóng.

## Decision

1. **Giai đoạn 26 đóng** ngày 2026-12-05; mục 26.8 xong. Bằng chứng ở `closed` của giai đoạn trong `docs/plan/plan.json`.
2. **Kế hoạch này kết thúc.** Giai đoạn 24 và 25 rời danh sách giai đoạn; nội dung của chúng (mục và dòng «xong khi») thành
   hai dòng gác lại, và dòng gác lại từng chờ giai đoạn 25 nay chờ kế hoạch mới. `make plan` báo mọi giai đoạn đã đóng.
3. **Máy soạn kế hoạch mới từ báo cáo**: ba ngưỡng chưa đạt, các lỗi gác lại gom theo cơ chế, giai đoạn 24 và 25 xếp lại theo
   đường hướng. Chủ repo duyệt rồi mới làm.

## Consequences

- Cho tới khi chủ repo duyệt kế hoạch mới, mọi nhánh ghi `Plan: off-plan — <why>`.
- Các dòng gác lại của giai đoạn 26 vẫn mang `stage: 26`; kế hoạch mới chọn dòng nào vào giai đoạn nào.
- Bản sao dưới `~/dev/workbench-*` và bản plugin 0.82.0 cũ vẫn chờ chủ repo xoá.
