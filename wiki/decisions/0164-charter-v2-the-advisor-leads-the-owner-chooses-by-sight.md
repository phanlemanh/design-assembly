---
type: decision
title: "Đường hướng bản 2: cố vấn dẫn, chủ repo chọn bằng mắt"
links:
  - wiki/charter.md
  - wiki/decisions/0162-the-charter-and-what-holds-it.md
  - wiki/decisions/0019-show-then-ask.md
  - wiki/decisions/0065-new-shows-whole-directions-before-any-single-value.md
  - wiki/specs/0004-the-command-set.md
  - docs/charter/design-assembly-draft.md
sources:
  - "chủ repo, 2026-12-03, gõ ở phiên: lúc thiết lập ban đầu đã thống nhất vài nguyên tắc UX — Claude như chuyên gia tư vấn, cố vấn hàng đầu dẫn dắt; Claude đề xuất, người dùng chọn; chọn dựa trên hình hay tương tác, như cách /design tạo một artifact cho người dùng chọn — «Những điều này có nên bổ sung vào? nếu bổ sung vào thì làm như thế nào?»"
  - "chủ repo, 2026-12-03: «Soạn bản 2», đáp câu «Soạn bản 2 của đường hướng có thêm N9 để anh duyệt?»"
  - "chủ repo, 2026-12-03: «Duyệt bản 2», ngày 2026-12-03, đáp câu «Duyệt đường hướng bản 2 với N9 như đã soạn?»"
---

# 0164 Đường hướng bản 2: cố vấn dẫn, chủ repo chọn bằng mắt

## Status

Accepted, 2026-12-03. Chủ repo: «Duyệt bản 2», ngày 2026-12-03, đáp câu «Duyệt đường hướng bản 2 với N9 như đã soạn?». Đường hướng bản 2 có hiệu lực từ ngày ấy.

## Context

Chủ repo nhắc ba nguyên tắc UX đã thống nhất lúc thiết lập plugin:

- Claude là một cố vấn hàng đầu, dẫn dắt.
- Claude đề xuất, người dùng chọn.
- Người dùng chọn trên hình hay bản bấm được.

Ba nguyên tắc ấy đã có ở trang cấp dưới:

- quyết định 0019, ngày 2026-11-12: «một cố vấn hàng đầu dẫn qua từng hạng mục bằng thị giác», chọn bằng một chữ cái
  trên bảng mẫu vẽ từ màn thật, khuyến nghị đứng đầu kèm lý do và khi nào nó sai;
- quyết định 0065: bày hướng đi trọn vẹn trước khi hỏi giá trị rời;
- đề bài 0004, ngày 2026-11-15: chuẩn của một studio, cách làm của một kỹ sư.

Đường hướng bản 1 ([0162](0162-the-charter-and-what-holds-it.md)) không nói gì về chúng. Đường hướng đứng trên mọi trang
khác, và hai nguyên tắc của nó có thể bị đọc ngược với ba điều trên:

- N1 «tự chọn rồi khai hơn hỏi trước»;
- N7 «một ngồi».

Một đề bài sau, như S3 «một ngồi» của mục 26.5, có thể bỏ bước chọn bằng mắt để bớt câu hỏi mà vẫn đúng với bản 1.

Hai bên không mâu thuẫn: N1 nói khi nào chủ repo xuất hiện; ba nguyên tắc UX nói chủ repo được gặp ra sao khi xuất hiện.
Bản 1 chỉ có nửa đầu.

## Decision

1. Thêm nguyên tắc **N9. Cố vấn dẫn, chủ repo chọn bằng mắt** vào đường hướng, kèm câu thử và lần đã vi phạm như tám
   nguyên tắc kia.
2. Thêm một dòng vào mục Authority: N1 nói khi nào chủ repo xuất hiện, N9 nói chủ repo được gặp ra sao; điều máy tự chọn
   rồi khai cũng là một đề xuất chủ repo gạch được.
3. Không bỏ, không đổi câu nào của bản 1. Nguồn của N9 ghi ở bản nháp có ghi nguồn.
4. Cơ chế cụ thể, như trang tương tác bày phương án vẽ trên màn thật để chủ repo chọn, không vào đường hướng. Nó vào đề
   bài S3 của mục 26.5.

## Consequences

- `charter-check` nhận mã N9 ngay, không cần sửa mã; đề bài từ 0025 trở đi nêu được N9 ở mục «Charter fit».
- Mục 26.3 rà hai mươi năng lực theo cả N9. Hôm nay `init` và tờ quyết của `decide` hỏi bằng chữ, nên sẽ bị ghi là cần
  sửa.
- Đề bài 0025 không đổi; năm câu mở của nó vẫn đáp được như cũ.
- Đường hướng dài thêm khoảng mười dòng.
