---
type: decision
title: "Phiếu dựng màn phải được đọc trước khi sửa tệp của màn: một hook của plugin giữ điều ấy"
links:
  - wiki/specs/0010-the-screen-brief.md
  - plugins/design-assembly/scripts/brief-first.mjs
  - plugins/design-assembly/scripts/brief-marks.mjs
  - plugins/design-assembly/hooks/hooks.json
sources:
  - docs/trials/item-18-4-tests-red-run.txt
  - "chủ repo, 2026-12-01, gõ ở phiên điều phối: «Chạy giai đoạn 18»"
---

# 0152 Phiếu trước khi dựng màn, giữ bằng một hook

## Status

Máy chọn, 2026-12-01 (plugin 0.107.0, mục 18.4). Không đổi dòng nào của hợp đồng, không đổi số lõi.

## Context

Trang luật dặn người dựng chạy `brief` trước khi dựng hay đổi một màn, nhưng không gì thấy người dựng có chạy hay không
(giới hạn mức nặng `brief-run-before-building-unheld`). Lệnh `brief` chỉ đọc; cổng của repo không chạy được logic của
phiếu, và một sổ mới ghi việc đọc phiếu là đổi hợp đồng sổ.

## Decision

1. **Một hook PreToolUse của plugin** (`scripts/brief-first.mjs`, khai trong `hooks/hooks.json`): trước một lần sửa tệp
   vẽ một màn của sổ màn, nếu phiếu của màn ấy chưa được đọc trong một ngày làm việc, hook chặn lần sửa và đưa đúng câu
   lệnh đọc phiếu. Tệp không thuộc riêng một màn (linh kiện dùng chung, tệp kiểu), công cụ không phải sửa, thư mục không
   có sổ màn, và đầu vào đọc không được đều cho qua: hook không chặn điều nó không xếp được chỗ.
2. **Dấu của phiếu nằm ngoài repo**, trong thư mục tạm của máy, mỗi repo một thư mục, mỗi màn một tệp
   (`scripts/brief-marks.mjs`); `brief` vẫn không ghi gì vào repo.
3. **Không đổi cổng, không đổi sổ.** Repo đang dùng plugin không đỏ; người dựng trong một phiên Claude Code có plugin
   được dặn đúng lúc.

### Các lối đã cân

- Một sổ ghi màn nào đã đọc phiếu, cổng đỏ khi nhánh đổi màn mà không có dòng: đổi hợp đồng sổ, cần lời chủ repo.
  Không chọn.
- Cổng tự tính phiếu của mỗi màn nhánh chạm: logic của phiếu nằm ở `scripts/`, không có trong bản sao công cụ của repo.
  Không chọn.

## Consequences

- Một tác tử dựng màn trong phiên có plugin bị dừng ở lần sửa đầu tiên của một màn cho tới khi đọc phiếu, kể cả lần sửa
  đầu tiên sau khi nâng plugin ở một repo đang dùng; cổng của repo không đổi.
- Lệnh của hook này không nuốt mã thoát của `node` như hook đầu phiên: mã 2 phải tới được Claude Code để chặn; một lỗi
  của `node` cho mã 1, không chặn, nên hook vẫn để lọt khi chính nó hỏng. Đừng làm hai lệnh giống nhau.
- Chỉ tệp mã nguồn mới làm hook đọc sổ màn; tệp khác cho qua ngay, để mỗi lần sửa không phải trả giá đọc cả repo.
- Còn mở, có dòng giới hạn: `brief-first-sees-claude-code-edits-only`.
