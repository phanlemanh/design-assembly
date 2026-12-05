---
type: decision
title: "Kế hoạch bản 2: giai đoạn 27 đến 31"
links:
  - docs/trials/plan-v2-sheet.md
  - docs/trials/stage-26-report.md
  - docs/plan/plan.json
  - wiki/decisions/0179-stage-26-closed-and-the-plan-ends.md
  - wiki/charter.md
sources:
  - "chủ repo, 2026-12-05: «Theo khuyến nghị», đáp câu «Năm câu của tờ kế hoạch bản 2: theo khuyến nghị?» (docs/trials/plan-v2-sheet.md, 1a đến 5a)"
---

# 0180 Kế hoạch bản 2: giai đoạn 27 đến 31

## Status

Accepted, 2026-12-05, theo lời chủ repo ở mục sources.

## Context

Giai đoạn 26 đóng ngày 2026-12-05 và kế hoạch bản 1 kết thúc ([0179](0179-stage-26-closed-and-the-plan-ends.md)). Báo cáo
tổng kết ([stage-26-report](../../docs/trials/stage-26-report.md)) cho thấy G1 và thước nhất quán đạt, còn ba ngưỡng chết ở
cả bốn lượt đo (câu hỏi sai, độ lệch so với sổ, lời chủ repo cho một màn) và điều kiện «repo nào, giai đoạn nào» chưa giữ:
thiết lập làm khác nhau trên cùng bản, nâng từ 0.76.0 hỏng, chưa có repo ngoài họ.

## Decision

1. **Kế hoạch bản 2**, mục tiêu là câu Purpose của đường hướng (câu 5a). Năm giai đoạn theo thứ tự (câu 1a):
   - 27 «Thiết lập chắc» (G2, G3), đang mở;
   - 28 «Lời chủ repo đi đúng kênh» (G2), gồm giai đoạn 24 của bản 1;
   - 29 «Tuân thủ và gu» (G3, G4): đọc độ lệch trước, rồi đề bài, và gu theo hình;
   - 30 «Ngừng báo sai» (G3), gồm giai đoạn 25 của bản 1;
   - 31 «Đo cuối, thêm một repo ngoài họ» (G1 đến G4).
2. **Một lượt đo đủ ở cuối** (câu 2a): không đo lại sau mỗi giai đoạn; giai đoạn 27 có lượt thử chỉ thiết lập.
3. **Ca f là `floorplanstudio`** (câu 3a), repo ngoài họ OneHub chủ repo nêu ngày 2026-11-17, chỉ đọc, chạy trên bản sao.
4. **Quy tắc gộp không cần hỏi dùng lại** cho các mục của kế hoạch này (câu 4a): một phiên được commit, đẩy và gộp khi đủ
   sáu điều — soát độc lập không còn lỗi chặn và mọi điểm nên sửa đã sửa; `make check` và CI xanh; không đổi dòng nào của
   `contract.md` và số lõi; không cần lời chủ repo ngoài tờ duyệt; không chạm kho khác; không chạm `.github/workflows/`.
   Không bao giờ gồm: chốt ngưỡng của tờ điểm, chấm kín, việc ở kho khác, đổi hợp đồng, đóng giai đoạn. Không còn trần
   token, nên điều về trần của quy tắc cũ bỏ.
5. **Dòng gác lại:** nhóm «Lần dùng đầu» và «Repo khác kiểu» của giai đoạn 26 chuyển sang giai đoạn 27; ba dòng của giai
   đoạn 24, 25 cũ thành mục của 28 và 30; các nhóm khác giữ như hôm nay.

## Consequences

- Chủ repo có mặt ở: duyệt bốn đề bài (27.1, 28.1, 29.2, 29.3), chấm kín ở 31.2, lời đóng mỗi giai đoạn; ngoài ra chỉ khi một
  cờ dừng bật.
- Mọi nhánh từ nay ghi `Plan: <mục>` của giai đoạn đang mở.
- Ước lúc duyệt: 12 đến 16 triệu token mới cho năm giai đoạn, sai số khoảng ba mươi phần trăm; chỉ là dữ kiện, không là trần.
