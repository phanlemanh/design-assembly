---
type: decision
title: "Hai cỡ cùng hiện trong một trạng thái là hai thứ, không phải một chỗ lệch"
links:
  - wiki/charter.md
  - wiki/specs/0039-one-place-measures-the-same-on-every-screen.md
  - wiki/decisions/0203-one-place-is-compared-between-screens-and-the-test-only-tells.md
sources:
  - plugins/design-assembly/templates/tools/design-assembly/measured-places.mjs
  - plugins/design-assembly/templates/tools/design-assembly/adapters/playwright-read-places.mjs
  - plugins/design-assembly/references/checks.md
  - plugins/design-assembly/references/limits.json
  - plugins/design-assembly/tests/test-measured-places.mjs
  - plugins/design-assembly/tests/test-measured-places-browser.mjs
  - "chủ repo, 2027-01-01: «Gộp xong thì lọc dòng thừa rồi mở lát 2»"
---

# 0204 Hai cỡ cùng hiện trong một trạng thái là hai thứ

## Status

Accepted, 2027-01-01. Plugin 0.147.1. Việc phải xong trước lát 2 của đề bài 0039, ngoài kế hoạch, làm chậm mục 30.1.

## Context

Chạy trên hai bản sao của một repo thật, phép so của [0203](0203-one-place-is-compared-between-screens-and-the-test-only-tells.md) nêu
đủ mọi nguyên nhân đã biết, kèm hai và ba dòng không phải lỗi: nút bộ lọc đứng chung khối với tên cột, hai nút hình của một thanh
công cụ, và góc vuông của nút dính nhau. Lát 2 làm đỏ dựa trên phép so này, nên phải lọc trước.

## Decision

- **Hai cỡ cùng hiện trong một trạng thái, ở từ hai màn trở lên, là hai thứ đứng chung một khối.** Chúng không bị đem so với nhau nữa,
  ở mọi bề rộng. Cỡ thứ ba ở cùng chỗ vẫn được nêu.
- **Phải là một trạng thái, không phải một màn.** Nút lúc trống 28 px và nút lúc lỗi 32 px của cùng một màn không bao giờ cùng hiện:
  đó là một lỗi thật của lượt thử, và vẫn được nêu.
- **Phải từ hai màn.** Một màn bày hai cỡ cạnh nhau có thể chính là màn vẽ sai.
- **Nút dính nhau đọc theo góc bo tròn nhất.** Nút ở giữa nhóm chỉ có góc vuông thì không so góc.

Không chọn cách đặt tên riêng cho từng nút (theo chữ trên nút hay kiểu nút): chữ đổi theo màn, còn kiểu nút không có dấu chung giữa
các repo.

## Consequences

- Đo lại bằng trình duyệt: ba dòng và hai dòng, đều là nguyên nhân đã biết. Cách lọc được nghĩ ra từ chính hai bản sao ấy, nên chưa
  chứng minh được gì ở repo khác.
- **Điểm mù mới:** hai màn cùng mắc một lỗi cạnh nhau, một nút quá cao bên một nút đúng, thì không được nêu. Lát 2 bắt được ca này khi
  sổ đã ghi con số.
- Dòng ngoại lệ hay nợ chỉ để che một dòng thừa như trên được nêu là không còn cần.
