---
type: decision
title: "Chủ repo chọn plug một lần: tệp lời đáp của câu hỏi plug giữ luôn lời cho dòng plugs ghi; plugs ghi ghi chú phát hành"
links:
  - wiki/charter.md
  - wiki/decisions/0197-review-reaches-a-screen-through-reach-json-and-a-session.md
sources:
  - plugins/design-assembly/scripts/plug-rows.mjs
  - plugins/design-assembly/scripts/plugs.mjs
  - plugins/design-assembly/scripts/decide.mjs
  - plugins/design-assembly/references/contract.md
  - plugins/design-assembly/skills/plugs/SKILL.md
  - plugins/design-assembly/tests/test-plugs-one-answer.mjs
  - "onehub-inventory, nhánh chore/design-assembly-adopt (PR 298): design/answers/2026-12-12-3.json và -4.json, chủ repo trả lời hai lần cho cùng ba plug"
  - "chủ repo, 2026-12-13: «Theo khuyến nghị», sửa chỗ hở để một lời của chủ repo là đủ và bước plugs tự ghi ghi chú phát hành"
---

# 0198 Chủ repo chọn plug một lần: tệp lời đáp của câu hỏi plug giữ luôn lời cho dòng plugs ghi; plugs ghi ghi chú phát hành

## Status

Accepted, 2026-12-13. Chủ repo: «Theo khuyến nghị». Plugin 0.143.1. Ngoài kế hoạch.

## Context

Ở onehub-inventory ngày 2026-12-12, chủ repo chọn ba plug (nền tảng, nội dung, báo cáo truy cập) theo bản 0.140.2:

- Chủ repo trả lời ba câu `waiting:plug-*` qua `decide`; tệp lời đáp `2026-12-12-3.json` giữ ba lời ấy.
- `plugs` ghi ba dòng `decision:plug-*` với ghi chú «confirmed by … on …», rồi bỏ câu hỏi khỏi hàng chờ.
- Bước kiểm decision-sheet của cổng đọc ghi chú ấy là lời của chủ repo ở chỗ `decision:plug-*`, và không thấy tệp lời đáp
  nào giữ lời ở chỗ ấy. Chủ repo phải trả lời lần thứ hai cho chính ba dòng ấy (`2026-12-12-4.json`).
- Ba dòng ấy là luật (`rulesOf` của `release-notes.mjs` đếm mọi dòng của sổ quyết định), nhưng `plugs` không ghi mục nào
  vào `design/release-notes.md`, nên bước kiểm `release-notes` đỏ và người phải viết ghi chú tay.

## Decision

- **Một lời đáp đủ cho cả câu hỏi và dòng nó thành.** Dòng một câu hỏi plug thành suy thẳng từ câu hỏi và lời đáp (phích
  đầu khi giữ, phích được nêu, hay phích của plugin khi bác). Khi `decide` ghi lời đáp cho một câu hỏi plug, nó tính trước
  dòng `plugs` sẽ ghi và đặt lời cho chỗ `decision:plug-*` vào cùng tệp lời đáp, cạnh lời cho `waiting:plug-*`. Sổ quyết
  định không bị `decide` ghi; chỉ tệp lời đáp có thêm một mục. Cách dựng dòng nằm một chỗ, `scripts/plug-rows.mjs`, cho cả
  hai lệnh.
- **Không đổi công cụ của repo.** Cổng đọc lời ở `decision:plug-*` như mọi lời khác; lời nằm trong tệp lời đáp có dấu, và
  có chữ ký ở repo đã giữ khoá. Không có lối riêng nào cho dòng plug, nên không ai viết tay được một dòng plug mà cổng nhận.
- **`plugs` ghi ghi chú phát hành** mỗi lần nó ghi dòng từ lời chủ repo (`plugs the owner chose`, kèm ai trả lời) hay bỏ
  dòng bằng `--reask` (`plugs to be asked again`). Lượt thiết lập khai dòng mà không hỏi thì không ghi mục riêng: lượt ấy có
  mục của nó.

## Consequences

- Repo đã có hai tệp lời đáp cho cùng một lựa chọn (như onehub) vẫn xanh: lời mới nhất ở mỗi chỗ vẫn khớp.
- Lời đáp cho câu hỏi plug ghi trước bản 0.143.1 không có mục cho dòng; dòng `plugs` ghi từ nó vẫn cần lời thứ hai. Chạy
  `decide` của 0.143.1 trước khi `plugs` ghi dòng thì không cần.
- Bài kiểm ở `plugins/design-assembly/tests/test-plugs-one-answer.mjs` chạy đúng luồng ở onehub (hỏi, trả lời một lần, ghi
  dòng, cổng xanh) với giữ, bác và một phích được nêu.
