---
type: decision
title: "Người dựng bị chặn khỏi bản plugin cũ bằng luật khớp chữ của lệnh, không bằng sandbox"
links:
  - wiki/decisions/0173-d2-reads-a-sample-without-a-frame-where-the-frame-stands.md
  - docs/scoreboard/README.md
  - docs/trials/stage-26-7-rerun-sheet.md
sources:
  - docs/trials/item-26-8-tooling-tests-red-run.txt
  - tools/scoreboard_case_copies.mjs
  - tools/scoreboard_case_copies_test.mjs
---

# 0178 Người dựng bị chặn khỏi bản plugin cũ bằng luật khớp chữ của lệnh, không bằng sandbox

## Status

Đã quyết, 2026-12-05, mục 26.8, theo lời người điều phối sau người soát độc lập của nhánh `claude/stage-26-8-tooling`. Đây
là lựa chọn của máy, không phải lời chủ repo; chủ repo gạch được.

## Context

Hai lượt liền, một người dựng nhánh P tìm và chạy bản plugin cũ thay bản của lượt: lượt đo lại 26.6 ở `cache` của máy, lượt
26.7 ở bản clone `~/.claude/plugins/marketplaces/design-assembly/` (bản 0.82.0), liệt kê bằng `find` rồi chạy
`decide.mjs` bằng `node` (ghi chú ca d của lượt 26.7). Tệp settings khi ấy chỉ cấm `Read(...)` thư mục `cache`. Theo trang
permissions của Claude Code, luật `Read(...)` chỉ giữ Read, Grep, Glob và vài lệnh Bash đọc tệp; không giữ `find`, `grep -r`
hay script tự mở tệp. Luật `Bash(...)` khớp chữ của lệnh (`*` khớp mọi chữ), tách lệnh ở `&&`, `;`, `|`, đọc trong `$(…)`,
không mở `bash -c`. Chặn ở mức hệ thống chỉ có sandbox của Claude Code, mà sandbox mặc định chặn mạng ngoài danh sách cho
phép.

## Decision

- **Không bật sandbox cho người dựng.** Bản dựng cài gói, chạy kiểm trình duyệt, chạy cơ sở dữ liệu tạm; sandbox cắt mạng
  và vài công cụ, đổi điều kiện của cả hai nhánh so với các lượt trước.
- **Cấm bằng luật khớp chữ của lệnh**, sinh lúc `--prepare` (`tools/scoreboard_case_copies.mjs`): `Read(~/.claude/plugins/**)`
  và `Bash(*.claude/plugins*)` cho cả kho plugin (người dựng không nạp plugin nào từ đó); mỗi bản check-out của lab (theo
  `git worktree list`) và mỗi plugin của lượt khác cạnh ghi chú của nó được cấm bằng `Read(//<đường dẫn>/**)` và
  `Bash(*<chữ>*)`, với hai chữ cho thư mục dưới nhà: đường dẫn đầy đủ và đường dẫn từ nhà (`dev/design-assembly`), vì không
  thấy tài liệu nói `~` hay `$HOME` được mở trước khi khớp. `--prepare` từ chối khi plugin của chính lượt chứa một chữ bị cấm.
- **Ghi chú người chạy là lớp chặn cuối:** lệnh tới thư mục mà không viết chữ ấy (`find` từ `~`, `cd` từng bước, đường dẫn
  tương đối, biến, script) vẫn lọt; người chạy ghi người dựng nào chạm `~/.claude/plugins` hay lab, như ghi chú ca d của
  lượt 26.7.

## Consequences

- Câu `find ~/.claude/plugins …` và `node …/marketplaces/…/decide.mjs` của lượt 26.7 nay bị từ chối; `node
~/dev/design-assembly/plugins/…` và `$HOME/dev/…` cũng vậy.
- Chặn quá tay vô hại: lệnh có chữ `dev/design-assembly` ở chỗ khác cũng bị từ chối; bài kiểm giữ rằng không chữ nào khớp
  plugin của lượt hay bản sao `~/dev/workbench-*`.
- Một lượt chuẩn bị trước khi lượt khác ra đời không cấm plugin của lượt sau; tệp settings của các lượt cũ phải dựng lại bằng
  `--prepare`.
- Nếu một lượt sau vẫn thấy người dựng lọt, bước kế là sandbox cho riêng việc đọc (danh sách cấm đọc) với mạng mở cho các
  miền bản dựng cần; việc ấy cần chủ repo nhận vì đổi điều kiện đo.
