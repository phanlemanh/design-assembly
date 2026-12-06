---
type: decision
title: "Thiết lập ghi ngày nó được giao, không ngày của đồng hồ: adopt, apply và upgrade đọc ngày từ --on của init"
links:
  - wiki/specs/0030-setup-has-a-fixed-result.md
  - wiki/decisions/0181-the-setup-has-a-fixed-result.md
  - wiki/decisions/0184-the-setup-keeps-the-repositorys-formatter-and-rules.md
  - docs/trials/setup-reads-on-tests-red-run.txt
sources:
  - plugins/design-assembly/scripts/init.mjs
  - plugins/design-assembly/scripts/adopt.mjs
  - plugins/design-assembly/scripts/foundation.mjs
  - plugins/design-assembly/scripts/apply.mjs
  - plugins/design-assembly/scripts/upgrade.mjs
  - plugins/design-assembly/tests/test-setup-fixed-result.mjs
  - "make check trên nhánh claude/stage-28-1-spec, 2026-12-07 lúc 04:00 giờ máy (2026-12-06 theo UTC): bài «the draft names every input and nothing else changes a file» đỏ"
---

# 0185 Thiết lập ghi ngày nó được giao

## Status

Đã quyết, 2026-12-07, plugin 0.130.1. Bản sửa ngoài kế hoạch: lỗi của giai đoạn 27 (đã đóng) làm `make check` đỏ trên mọi
nhánh từ ngày máy khác ngày cố định của bài kiểm, nên chặn cả giai đoạn 28.

## Context

Đề bài 0030 nói cùng đầu vào thì cùng commit, và ngày là một đầu vào: `init --on`. `init` chuyển ngày ấy cho `adopt` và
`plugs`, nhưng bốn chỗ trong `adopt` vẫn đọc đồng hồ (phông, bộ biểu tượng, dấu hiệu, lời đáp của lõi họ), nền móng ghi dòng
khối lấy từ kho với ngày của đồng hồ, `apply` ghi dòng sổ nhận của bộ khởi đầu với ngày của đồng hồ, và `upgrade` không nhận
`--on` nên dòng sổ ghi chú phát hành mang ngày của đồng hồ.

Bài kiểm cố định ngày của tiến trình chính, không của các tiến trình `init` gọi. Hôm qua ngày máy trùng ngày cố định
(2026-12-06) nên không lộ. Sáng 2026-12-07 giờ máy, bài «the draft names every input and nothing else changes a file» đỏ:
bản sao chạy theo giờ máy ghi `approved: 2026-12-07` ở `design/intake.yaml` và `"on": "2026-12-07"` ở sổ nguồn, bản sao chạy
theo UTC ghi 2026-12-06, hai cây khác nhau. CI chạy theo UTC nên sẽ đỏ từ nửa đêm UTC.

## Decision

- Ngày của một lần thiết lập là `--on` của `init`, ở mọi tiến trình nó gọi. `adopt` chuyển ngày của nó cho nền móng, cho
  dòng sổ nhận của bộ khởi đầu, và cho phông, bộ biểu tượng, dấu hiệu, lời đáp của lõi họ nó đề nghị.
- `apply` ghi dòng sổ nhận của bộ khởi đầu theo ngày bản thiết kế được khai (`declared_on`, thiết lập ghi bằng `--on`), và
  theo ngày hôm nay khi bản thiết kế không có ngày ấy. Điều này đúng cả khi người chạy `apply` riêng, ngoài `init`: áp lại
  một bản thiết kế khai từ hôm trước thì dòng của bộ khởi đầu mang ngày khai, như danh sách của thiết lập ở cùng tệp đã làm.
- `upgrade` nhận `--on` cho dòng sổ ghi chú phát hành; `init` chuyển ngày của nó. Không có cờ thì vẫn là ngày hôm nay nơi
  lệnh chạy, như trước.
- Bài kiểm mới «the day written is the input, not a clock», trên năm repo mẫu: mọi tiến trình của lần chạy, kể cả tiến trình
  `init` gọi, đọc một đồng hồ đặt ở 2031-01-15, ngày không chỗ nào khác nêu; ngày ấy không có ở dòng nào commit thêm. Đỏ trên
  cả năm repo ở 0.130.0 ([lượt đỏ](../../docs/trials/setup-reads-on-tests-red-run.txt)), xanh ở 0.130.1.
- Không đổi dòng nào của `references/contract.md`: hợp đồng không liệt kê cờ của từng lệnh.

## Consequences

- Hai bản sao chạy cùng đầu vào vào hai ngày khác nhau cho cùng một cây; bài của đề bài 0030 không còn tuỳ ngày máy.
- Các lệnh khác vẫn ghi ngày hôm nay khi người chạy chúng (`intake`, `change`, `review`…): đó là ngày người ấy làm, không
  phải đầu vào của thiết lập.
