---
type: decision
title: "Sổ khai con số cho một chỗ thì màn vẽ ra số khác là đỏ"
links:
  - wiki/charter.md
  - wiki/specs/0039-one-place-measures-the-same-on-every-screen.md
  - wiki/decisions/0202-a-rule-lists-its-places-and-the-gate-only-tells.md
  - wiki/decisions/0203-one-place-is-compared-between-screens-and-the-test-only-tells.md
  - wiki/decisions/0204-two-sizes-drawn-together-are-two-things.md
sources:
  - plugins/design-assembly/templates/tools/design-assembly/measured-sizes.mjs
  - plugins/design-assembly/templates/tools/design-assembly/measured-places.mjs
  - plugins/design-assembly/templates/tools/design-assembly/rule-places.mjs
  - plugins/design-assembly/templates/tools/design-assembly/screen-pages.mjs
  - plugins/design-assembly/templates/tools/design-assembly/adapters/playwright-places.mjs
  - plugins/design-assembly/references/contract.md
  - plugins/design-assembly/references/checks.md
  - plugins/design-assembly/references/limits.json
  - plugins/design-assembly/tests/test-measured-sizes.mjs
  - plugins/design-assembly/tests/test-rule-places-command.mjs
  - "chủ repo, 2027-01-01: «Duyệt đề bài 0039 theo cả ba khuyến nghị»"
  - "chủ repo, 2027-01-01: «Gộp xong thì lọc dòng thừa rồi mở lát 2»"
---

# 0205 Sổ khai con số cho một chỗ thì màn vẽ khác là đỏ

## Status

Accepted, 2027-01-01. Plugin 0.148.0. Lát 2 của đề bài 0039 (M7, tiêu chí 2 và 8), ngoài kế hoạch, làm mục 30.1 chậm thêm một PR.

## Context

Lát 1 ([0203](0203-one-place-is-compared-between-screens-and-the-test-only-tells.md)) kể ra chỗ hai màn khác nhau mà không nói được số
nào đúng. Ở nơi chủ repo đã chốt con số thì câu ấy đã có lời đáp, và kể ra thôi là chưa đủ: điều đã quyết phải được giữ tuyệt đối (N2).

## Decision

- **Dòng sổ khai con số ở khoá tuỳ chọn `measures`,** bằng đúng tên chỗ mà bài đo in ra:
  `page/page-header/button height=28`. Khai được chiều cao, bề rộng của nút chỉ có hình, cỡ và độ đậm chữ, bo góc, khe giữa hình và
  chữ. `24|28` nhận cả hai.
- **Đỏ trong bài kiểm trình duyệt,** nêu luật, chỗ, con số phải có, con số vẽ ra và tên màn. Một luật bị trái ở mấy bề rộng cũng là một
  dòng. Giữ cả khi chỗ ấy chỉ có ở một màn, và khi mọi màn cùng sai như nhau.
- **Chỗ sổ đã khai thì không kể là lệch lần nữa.** Giá trị sổ không nói tới vẫn chỉ được kể ra.
- **Chỗ cố ý khác và chỗ nợ** ghi ở phần `measured` như lát 1, và cũng thôi đỏ. Lệnh `rule-places --base` kê thêm con số nhánh vừa khai
  hay vừa đổi, để lên thẻ chủ repo vốn phải ký: đổi con số trong sổ cho khớp màn cũng là một cách lách.
- **Nối với lát 3 của đề bài 0038** ([0202](0202-a-rule-lists-its-places-and-the-gate-only-tells.md)): luật vừa kê chỗ vừa khai con số, và
  lấy bài đo làm lệnh kiểm, thì tệp nào được vẽ trên một màn bài đo mở được là đã tới. Luật không khai con số đáp như trước.
- **Chỗ không màn nào vẽ thì nói là không biết, không đỏ.** Đề bài chỉ duyệt đỏ khi trang vẽ ra số khác.

## Consequences

- Trên số đo thật của hai bản sao onehub-inventory, khai 28 px cho nút đầu màn: mã 2026-12-22 đỏ, nêu đúng ba màn; mã 2026-12-31 xanh.
- Repo chưa khai con số nào thì không có gì đổi. Bản công cụ cũ hơn 0.148.0 đọc khoá mới là khoá lạ và đỏ: nâng bản trước, khai sau.
- Câu trả lời của `rule-places` lên bản 3.
- **Chỗ còn hở,** ở `limits.json` (`measured-sizes-*`): đổi tên một khối thì luật mất chỗ bám mà chỉ có một dòng báo; con số tính cho mọi
  bề rộng; máy tự ghi ngoại lệ được, lưới duy nhất là thẻ chủ repo ký.
