---
type: decision
title: "Tiêu điểm khi một dòng rời được nêu tên chỗ đến, và cổng giữ rằng mỗi thao tác làm ngay có trạng thái thất bại"
links:
  - wiki/decisions/0016-screen-kinds-and-failed-actions.md
  - wiki/decisions/0017-after-an-action.md
  - wiki/decisions/0006-one-ledger-one-layer-list.md
  - plugins/design-assembly/templates/tools/design-assembly/adapters/playwright-focus.mjs
  - plugins/design-assembly/templates/tools/design-assembly/screen-actions.mjs
sources:
  - docs/trials/item-18-3-tests-red-run.txt
  - design/behaviors.md
  - "chủ repo, 2026-12-01, gõ ở phiên điều phối: «Chạy giai đoạn 18»"
---

# 0151 Tiêu điểm khi một dòng rời, và trạng thái thất bại được giữ

## Status

Máy chọn, 2026-12-01 (plugin 0.104.0, mục 18.3). Không đổi dòng nào của hợp đồng, không đổi số lõi.

## Context

Ba giới hạn mức nặng: phép kiểm tiêu điểm chỉ đòi có một phần tử giữ tiêu điểm (`focus-check-any-element`), nên lượt thử
16 thấy tiêu điểm về tiêu đề trong khi luật nói về nút của trạng thái hiện thay bảng (dòng 27 của sổ lỗi lọt); không gì
buộc màn có thao tác làm ngay khai một trạng thái thất bại (`failure-state-not-forced`); và «đỏ được» của dòng trỏ tới lint
hay bài kiểm của repo là suy ra, không thử (`redness-inferred-not-tested`).

## Decision

1. **Nêu tên chỗ tiêu điểm phải đến khi một dòng rời**, theo thứ tự của `design/behaviors.md`: một nút của dòng thế chỗ,
   hay của dòng trước khi dòng rời là dòng cuối; hết dòng thì một nút của thứ màn hiện thay bảng; không có nút thì tiêu đề
   màn (`tools/design-assembly/adapters/playwright-focus.mjs`). Bài kiểm trình duyệt của các trang ghi chỗ đứng của dòng
   trước khi người bấm (đánh dấu bảng và chỗ chứa nó), rồi hỏi sau khi trang lắng; nút của thứ hiện thay bảng được tìm
   trong chỗ đã chứa bảng trước. Dòng 27 của sổ lỗi lọt đóng bằng `decision:focus-after-action`.
2. **Cổng giữ trạng thái thất bại.** Phép kiểm `failure-states`, đi cùng dòng `screen-actions`: mỗi màn đã dựng có nút cho
   thao tác đổi dữ liệu (thao tác của mô hình không phải truy vấn, làm ngay hay sau khi hỏi) khai trong sổ màn ít nhất
   bằng ấy trạng thái tên `<what>-failed`. Người dẫn chỉ đặt nó nơi repo đã giữ được, nói lý do nơi chưa; nâng cấp không
   đặt; trang luật dặn người dựng.
3. **Với dòng 2 và 27 đã đóng, `escapes-closed` được đặt ở repo này**: mọi dòng của sổ lỗi lọt đều có dấu đóng.
4. **`redness-inferred-not-tested` không đóng ở mục này.** Thử cho bài kiểm riêng của một repo đỏ cần một thay đổi mã
   của chính repo ấy mà bài kiểm phải bắt; plugin không viết được thay đổi ấy chung cho mọi repo. Dòng này vào câu hỏi gửi
   chủ repo ở mục 18.4.

### Các lối đã cân

- Mỗi trạng thái khai tiêu điểm mong đợi (một khoá mới trong danh sách màn): đổi hình của danh sách màn, mà danh sách ấy
  là của repo. Không chọn; luật của `design/behaviors.md` đủ để suy ra chỗ đến.
- Ghép mỗi trạng thái thất bại với đúng thao tác của nó: sổ màn không có khoá nối hai thứ; thêm khoá là đổi hợp đồng sổ.
  Chỉ đếm, theo tên.

## Consequences

- Repo mới đỏ khi một dòng rời mà tiêu điểm không đến đúng chỗ, và khi một màn có thao tác làm ngay thiếu trạng thái
  thất bại.
- Còn mở, có dòng giới hạn: `focus-after-row-left-partial`, `failure-states-by-name-only`, và
  `redness-inferred-not-tested` (chờ chủ repo).
