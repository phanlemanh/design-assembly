---
type: decision
title: "Cách xếp ô nhập của một biểu mẫu là ba khoá của bản thiết kế, kiểm trong trình duyệt"
links:
  - wiki/specs/0021-the-structure-tier-of-a-screen.md
  - plugins/design-assembly/references/checks.md
  - docs/trials/stage-17-decision-sheet.md
sources:
  - docs/trials/item-17-2-tests-red-run.txt
  - docs/trials/item-17-6-learnability-read-at-the-source.md
  - https://design-system.service.gov.uk/components/text-input/
  - https://carbondesignsystem.com/components/text-input/usage/
---

# 0145 Cách xếp ô nhập là ba khoá của bản thiết kế

## Status

Máy chọn, 2026-12-01 (plugin 0.98.0, mục 17.2). Thêm một quyết định chuẩn có hai nguồn ngoài, nên số lõi đổi: chủ repo
duyệt ở PR. Các phương án và giá trị khuyến nghị là câu 12 đến 16 của [tờ quyết](../../docs/trials/stage-17-decision-sheet.md);
lời đáp của chủ repo chưa tới. Chủ repo cho gộp ngày 2026-12-01, gõ «Gộp cả năm» đáp câu «Gộp cả chồng năm PR 213–217, gồm thay đổi hợp đồng của 217?».

## Context

Lượt thử 17 cho thấy cách xếp ô nhập chỉ tới người dựng qua lời văn của trang khuôn: không khoá nào máy đọc, không phép
kiểm nào đỏ (giới hạn `form-field-layout-unheld`). Chỗ nút gửi theo chỗ chứa đã có khoá ở tầng patterns và phép kiểm trong
trình duyệt (`commit-place-by-container`). Mục 17.6 chuyển sang đây một luật về gợi ý của ô, đọc ở trang ô nhập chữ của
GOV.UK và Carbon.

## Decision

1. Quyết định chuẩn mới `form-field-layout` (tầng templates, nguồn Carbon và GOV.UK), giữ bằng bài kiểm trình duyệt của
   luật cấu trúc, như `commit-place-by-container`.
2. Ba khoá ở tầng patterns của bản thiết kế, mỗi khoá có `any` (không kiểm) khi chưa chọn:
   - `form_columns`: `one`, hay `two-from-wide` (hai cột chỉ từ 1024 px);
   - `form_labels`: `above` ở mọi chỗ chứa, hay `beside-in-panel` (bên cạnh chỉ trong ngăn);
   - `field_hints`: `beneath`, gợi ý là chữ dưới nhãn, luôn hiện, nên không ô nào có chữ giữ chỗ.
3. Cách đánh dấu ô bắt buộc chưa thành khoá: hai nguồn nói khác nhau, chờ câu 14 của tờ quyết (giới hạn
   `form-optional-marks-not-decided` vẫn mở). Thứ tự ô chưa có khoá (`form-field-order-unread`).

### Các cách đã cân

- **Cột mới của sổ cấu trúc**: cách xếp ô là luật cả repo, không theo từng cặp đối tượng × việc; thêm cột là đổi hợp đồng
  sổ mà không được gì; gạt.
- **Phần máy đọc của trang khuôn**: chỉ giữ ở những màn dựng từ một khuôn; gạt.
- **Mở rộng câu hỏi của `commit-place-by-container`**: một quyết định mang hai câu khác nhau; gạt.
- **Một quyết định mới, khoá ở bản thiết kế, kiểm trong trình duyệt** (chọn): theo đúng đường của chỗ nút gửi.

## Consequences

- Giới hạn `form-field-layout-unheld` và `form-labels-by-container-not-read` đóng; hai dòng mới nói phần không đọc.
- Repo đang dùng plugin không đỏ khi nâng bản: chưa chọn khoá thì không gì được kiểm, và bài kiểm trình duyệt chép trước
  bản này không nêu quyết định mới, nên dòng cổng của nó không được đặt cho tới khi người dẫn viết lại bài kiểm.
- Số lõi tăng một; audit của repo đang dùng plugin hiện thêm một câu chưa trả lời.
