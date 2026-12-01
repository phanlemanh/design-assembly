---
type: decision
title: "Câu hỏi của một cặp đề xuất cả dòng, lối vào của việc tạo là cột entry, structure-facts lên bản 2"
links:
  - wiki/specs/0021-the-structure-tier-of-a-screen.md
  - plugins/design-assembly/references/contract.md
  - docs/trials/screen-trial-17-create-flow-with-the-structure-tier.md
  - docs/trials/stage-17-decision-sheet.md
sources:
  - docs/trials/item-17-3-tests-red-run.txt
---

# 0146 Câu hỏi của một cặp đề xuất cả dòng

## Status

Máy chọn, 2026-12-01 (plugin 0.99.0, mục 17.3). Đổi hợp đồng sổ cấu trúc và hai mối nối (`structure-facts` và
`structure-record` lên bản 2): chủ repo duyệt ở PR. Phương án khuyến nghị là câu 10a và 11a của
[tờ quyết](../../docs/trials/stage-17-decision-sheet.md); lời đáp của chủ repo chưa tới. Chủ repo cho gộp ngày 2026-12-01, gõ «Gộp cả năm» đáp câu «Gộp cả chồng năm PR 213–217, gồm thay đổi hợp đồng của 217?». Lời ấy nhận phương án 10a và 11a của tờ quyết.

## Context

Lượt thử 17: chủ repo quyết mười điều cho một màn tạo mới, trong khi câu hỏi của plugin cho một cặp chỉ hỏi bề mặt và chế
độ. Ba điều đã có cột mà câu hỏi không hỏi (khuôn và chỗ trống, điểm đến sau khi xong, cách lưu); lối vào của việc tạo chưa
có chỗ (câu hỏi 9 của đề bài 0021). Bộ đọc sổ cấu trúc trả danh sách lỗi của sổ nhưng tầng gọi bỏ rơi nó ba lần trong một
ngày. `structure-first` coi mọi sửa ở một hành động là «đổi thao tác», và coi mô hình không đọc được là «không thêm gì».

## Decision

1. **Cột `entry`** của sổ cấu trúc: danh sách `screen`, `frame`, `command`, `parent`; dòng không nói thì đọc là `screen`.
   `structure-record` nhận `--entry`.
2. **Một câu cho mỗi cặp, đề xuất cả dòng.** `structure-facts` cho mỗi cặp chưa quyết một `proposal` (bề mặt, chế độ, khuôn,
   điểm đến, cách lưu, lối vào) lấy từ dòng đã có, từ cha, từ các đối tượng khác làm cùng việc, và từ điều bề mặt kéo theo;
   ô nào không có căn cứ thì để trống và câu hỏi nói vậy. Câu hỏi hỏi giữ hay sửa từng ô.
3. **`faults` ra ngoài** ở đầu câu trả lời của `structure-facts`.
4. **`structure-facts` và `structure-record` lên bản 2.** Mọi khoá của bản 1 vẫn còn; bản 2 thêm `faults`, `proposal` và
   `entry` của dòng.
5. **`structure-first`** chỉ hỏi khi một hành động mới với cặp của nó (tên mới, hay đổi đối tượng hay loại) hay khi ô nhập
   (`inputs`) của nó đổi, vì biểu mẫu đổi theo; sửa vai, trạng thái hay lời không hỏi gì. Bảng hành động không đọc được, ở nhánh hay ở `main`, thì đỏ và nêu tệp.

### Các cách đã cân

- **Mỗi ô một câu**: đúng điều mục 17.3 muốn bớt; gạt.
- **`entry` bắt buộc ở mọi dòng tạo mới**: mọi sổ cũ phải viết thêm; gạt.
- **Giữ bản 1, thêm khoá lặng lẽ**: hợp đồng nói đổi JSON là đổi bản; gạt.
- **Một câu, đề xuất cả dòng, cột `entry` có mặc định** (chọn).

## Consequences

- Một bên gọi đọc bản 1 vẫn thấy mọi khoá cũ; bên gọi kiểm `version === 1` phải nhận 2.
- Dòng «xong khi» thứ ba của giai đoạn (một màn tạo mới quyết bằng ít câu hơn mười) cần một lượt thử để cho thấy bằng lệnh;
  lượt thử ấy chờ câu 25 của tờ quyết.
- Giới hạn `structure-first-reads-three-changes` được sửa lời: hai chỗ hở đã đóng, các chỗ còn lại giữ.
