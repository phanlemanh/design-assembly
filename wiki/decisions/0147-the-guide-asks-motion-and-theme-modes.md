---
type: decision
title: "Người dẫn hỏi chuyển động và chế độ chủ đề, viết bốn hàng bậc nền từ câu trả lời, và bốn quyết định thành lõi"
links:
  - docs/trials/candidate-decisions-read-against-outside-standards.md
  - docs/trials/stage-17-decision-sheet.md
  - docs/trials/item-17-1-foundations-asked.md
sources:
  - docs/trials/item-17-1-tests-red-run.txt
  - "chủ repo, 2026-12-01: «Giữ bốn, sửa 80k» (bốn quyết định giữ làm ứng viên cho tới khi người dẫn hỏi chúng)"
---

# 0147 Người dẫn hỏi chuyển động và chế độ chủ đề

## Status

Máy chọn, 2026-12-01 (plugin 0.100.0, mục 17.1). Số lõi đổi từ 67 lên 71: chủ repo duyệt ở PR. Câu hỏi và giá trị là
khuyến nghị của câu 4 đến 9 của [tờ quyết](../../docs/trials/stage-17-decision-sheet.md); lời đáp chưa tới.

## Context

Ngày 2026-12-01 chủ repo giữ `typeface`, `status-tone`, `motion`, `theme-modes` làm ứng viên («Giữ bốn, sửa 80k»): gắn
nguồn khi người dẫn chưa hỏi `motion`, `theme-modes` và chỉ viết `typeface`, `status-tone` khi đã chọn thì mọi repo mất bậc
foundations. Mục 17.1 làm cho người dẫn hỏi và viết đủ, rồi mới gắn nguồn.

## Decision

1. Hai khoá mới ở tầng foundations của `layers.json`: `motion` (`floor`) và `theme_modes` (`light-and-dark`), mỗi khoá có
   `unset` bằng giá trị ấy để bản thiết kế cũ vẫn hợp lệ. Hôm nay mỗi khoá chỉ có giá trị của sàn; các giá trị khác chờ câu
   4 đến 8.
2. Người dẫn viết hàng từ câu trả lời của bản thiết kế, kể cả khi câu trả lời là giữ sàn: `typeface` (đã có: câu trả lời «floor» viết họ
   chữ của sàn vào khối của plugin và hàng giữ chúng bằng giá trị; sàn không khai họ chữ nào thì người dẫn từ chối), `status-tone` (giữ tông lỗi của sàn, theo lời chủ repo ở bảng vai màu; không tông nào khác được khai), `motion`
   (stylesheet không khai năm biến thời lượng và đường cong của framework; tên khác không được đọc), `theme-modes` (mỗi chế độ giữ một cặp tương phản, nên bỏ một chế độ thì đỏ). Bản thiết kế không có câu trả lời
   thì không viết hàng: repo cũ đọc như trước.
3. Bốn quyết định nhận nguồn ngoài đã đọc ngày 2026-12-01: Material 3 cho `typeface`, Carbon cho ba quyết định kia.

### Các cách đã cân

- **Viết bốn hàng mặc định cho mọi bản thiết kế**: đổi đầu ra của mọi repo cũ khi người dẫn chạy lại, và ghi thay một câu
  trả lời chưa ai đưa; gạt.
- **Thêm các giá trị productive, chỉ sáng, chỉ tối ngay**: chưa có lời đáp của chủ repo (câu 4 đến 8); gạt tới khi có.
- **Chỉ viết hàng khi bản thiết kế có câu trả lời** (chọn).

## Consequences

- Trên một bản sao của kho này, chạy lại người dẫn đưa bậc foundations từ `missing` lên `claimed`
  ([bản ghi](../../docs/trials/item-17-1-foundations-asked.md)). Kho này, và mọi repo đang dùng plugin, cần chạy lại người
  dẫn để có ba hàng mới; trước đó audit của chúng hiện thêm câu chưa trả lời và bậc nền có thể tụt (giới hạn
  `foundation-rows-need-an-answered-blueprint`). Không cổng nào đỏ vì nâng bản.
- Giới hạn `four-foundations-held-as-candidates` mà kế hoạch nêu chưa từng được viết vào sổ giới hạn; không có gì để đóng.
