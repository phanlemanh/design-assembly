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
repo không có bảng hành động là lựa chọn của máy, đã khai, chủ repo gạch được.

## Context

Ở định nghĩa bản 4, ô cấu trúc không có dòng sổ (`structure-cell-without-row`) do người soát đếm thêm, ở cả M1 và độ
lệch, trong khi độ lệch nói người soát chỉ gạch. Lượt đo nền để ô ấy riêng, không vào số nào được phán. Câu 21 của tờ
chạy lượt đo lại hỏi nó tính vào đâu: 21a quyết định lặng lẽ, 21b độ lệch, 21c để riêng như cũ.

## Decision

- **Định nghĩa bản 5 bằng bản 4 trừ một điều:** loại `structure-cell-without-row` của M1 do máy đếm, người soát chỉ gạch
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

## Consequences

- Đếm lại lượt đo nền: năm ô khuôn máy thấy ở nhánh P ca a, b đều đã khai hay đếm nhầm, M1 của P không đổi; hai ô người
  soát đếm ở nhánh C ca a nay không so. Không phán nào của chín ngưỡng đổi
  ([trang đếm lại](../../docs/trials/stage-26-6-baseline-recount.md)).
- Lượt đo lại đo theo định nghĩa bản 5, ngưỡng bản 6 (tờ chạy viết bản 4 và bản 5 trước câu đáp này).
- Ô đi khác một dòng đã có không thước nào đếm; ghi ở mục gác lại của kế hoạch.
- Hai mục gác lại đóng: định nghĩa độ lệch giao ô cấu trúc cho người soát đếm thêm (câu 21a trả lời), và
  `structure-record` không có cờ ngày (đề bài 0029 dựng `--on`, PR 284).
