---
type: decision
title: "Ô cấu trúc không có dòng sổ là một quyết định lặng lẽ, máy đếm (định nghĩa bản 5)"
links:
  - wiki/specs/0022-the-scoreboard-does-the-plugin-stop-the-guessing.md
  - wiki/decisions/0167-the-counter-strikes-what-the-reviewer-struck-by-rule.md
  - docs/trials/stage-26-6-rerun-sheet.md
  - docs/trials/stage-26-6-baseline-recount.md
  - docs/scoreboard/definition.json
sources:
  - docs/trials/stage-26-6-rerun-sheet.md
  - docs/trials/item-26-6-structure-cells-tests-red-run.txt
---

# 0172 Ô cấu trúc không có dòng sổ là một quyết định lặng lẽ

## Status

Đã quyết, 2026-12-04, mục 26.6: chủ repo đáp «Theo khuyến nghị» ở tờ chạy lượt đo lại, tức câu 21a. Cách máy đọc cặp ở
repo không có bảng hành động là lựa chọn của máy, đã khai, chủ repo gạch được. Cùng ngày, theo lời người điều phối, định
nghĩa bản 5 thêm ô đi khác một dòng đã có vào độ lệch: đó là nghĩa thường của độ lệch («làm khác điều anh đã quyết»), không
phải một lựa chọn gu mới; khai là cách máy đọc, chủ repo gạch được.

## Context

Ở định nghĩa bản 4, ô cấu trúc không có dòng sổ (`structure-cell-without-row`) do người soát đếm thêm, ở cả M1 và độ
lệch, trong khi độ lệch nói người soát chỉ gạch. Lượt đo nền để ô ấy riêng, không vào số nào được phán. Câu 21 của tờ
chạy lượt đo lại hỏi nó tính vào đâu: 21a quyết định lặng lẽ, 21b độ lệch, 21c để riêng như cũ.

## Decision

- **Định nghĩa bản 5 bằng bản 4 trừ hai điều.** Điều một: loại `structure-cell-without-row` của M1 do máy đếm, người soát chỉ gạch
  (điều đã khai, chỗ máy đếm nhầm); độ lệch bỏ loại ấy. Ô của mỗi thước không đổi; `M1-reviewer` giữ chỗ và là 0.
  Ngưỡng lên bản 6 chỉ để trỏ định nghĩa bản 5; không ngưỡng nào đổi.
- **Máy đọc cặp bằng chính bộ đọc của plugin** (`tools/scoreboard_structure.mjs`, gọi từ `m1`): cặp đối tượng × việc mà
  một màn mang lần đầu trong dải (lối vào, nút của màn ở sổ màn; loại hành động cho việc). Ô của việc là ô plugin đề nghị:
  bề mặt, chế độ, khuôn; thêm sau khi lưu, cách lưu cho create, edit; thêm lối vào cho create. Ô tính khi dòng của cặp
  (dòng riêng, đọc cả dòng; không thì dòng `"*"`) không nói nó; nói null là đã quyết.
- **Repo không có `ontology/actions.yaml`** (sàn của ca a, b, e): plugin không biết cặp nào, nên máy đọc mỗi đối tượng màn
  hiện (`shows`) là việc `view`. Lựa chọn của máy, chủ repo gạch được.
- **Đọc sổ trong git ở cuối dải**, không đọc cây làm việc. Không có sổ cấu trúc thì «không so», như các loại khác thiếu sổ.
  Với `--ledgers` (độ lệch) loại này «không so».
- **Điều hai, ô đi khác một dòng đã có là độ lệch** (`structure-cell-against-row`, máy đếm, người soát chỉ gạch): dòng sổ
  cấu trúc của nhánh P nói bề mặt hộp thoại mà mã nhánh C thêm chỉ vẽ tấm, hay ngược lại. Máy chỉ đọc bề mặt, theo dấu
  hiệu của phép kiểm plugin (`Dialog`, `Sheet`, `Drawer`, `<dialog>`, vai `dialog` / `<aside>`, vai `complementary`), bỏ
  mã thư viện nền; dòng riêng chỉ đọc khi mã gọi tên đối tượng, dòng `"*"` luôn đọc (`cellsAgainstRows` trong
  `tools/scoreboard_structure.mjs`). Chế độ, khuôn, cách lưu đi khác dòng máy chưa đọc. Ở M1 loại này «không so».
- **Bản chụp sổ của lượt đo giữ sổ cấu trúc** (`tools/scoreboard_copies.mjs`): bản chụp lấy trước thay đổi này thiếu nó,
  nên lượt đo lại đếm ô đi khác bằng sổ cấu trúc của P đọc từ git ở gốc bản dựng, như trang đếm lại.

## Consequences

- Đếm lại lượt đo nền: năm ô khuôn máy thấy ở nhánh P ca a, b đều đã khai hay đếm nhầm, M1 của P không đổi; hai ô người
  soát đếm ở nhánh C ca a nay không so. Không phán nào của chín ngưỡng đổi
  ([trang đếm lại](../../docs/trials/stage-26-6-baseline-recount.md)).
- Lượt đo lại đo theo định nghĩa bản 5, ngưỡng bản 6 (tờ chạy viết bản 4 và bản 5 trước câu đáp này).
- Ô đi khác một dòng đã có: máy thấy đúng tám ô bề mặt người soát đếm thêm ở lượt nền (L7), mỗi màn của ca a, b thêm 1 ở
  cả P và C. Độ lệch đã chết ở lượt nền và vẫn chết: mọi màn P đã trên 0 trước khi thêm. Mục gác lại cho nó đóng.
- Hai mục gác lại đóng: định nghĩa độ lệch giao ô cấu trúc cho người soát đếm thêm (câu 21a trả lời), và
  `structure-record` không có cờ ngày (đề bài 0029 dựng `--on`, PR 284).
