---
type: decision
title: "Lượt chấm của kit nghiệm thu soát theo quy trình soát độc lập của kho"
links:
  - wiki/decisions/0141-the-kit-only-reads-the-ledgers-here.md
  - docs/trials/kit-on-this-repository.md
sources:
  - _acceptance/config.yaml
  - .claude/skills/review-change/SKILL.md
  - "chủ repo, 2026-12-21, qua phiên điều phối: lượt chấm (bước S4 của vòng feature-loop) ở kho này chạy quy trình soát riêng của kho thay cho soát theo quy ước chung"
  - "chủ repo, 2026-12-21: «Sửa câu make check trong review-change rồi gộp PR 354»"
---

# 0200 Lượt chấm của kit nghiệm thu soát theo quy trình soát độc lập của kho

## Status

Accepted, 2026-12-21. Theo lời chủ repo, chuyển qua phiên điều phối. Ngoài kế hoạch.

## Context

Kit nghiệm thu bản 3.x đọc khoá `feature_loop.review_skill` của `_acceptance/config.yaml`. Khi kho khai khoá, công cụ sinh
tham số của lượt chấm dừng nếu đường dẫn trỏ tệp không có, và lượt chấm thay làn soát theo quy ước chung bằng một làn đọc
tệp skill ấy rồi làm đúng quy trình của nó trên diff của nhánh. Đường dẫn là của từng kho, nên kit không bật sẵn được.

Kho này đã có quy trình soát độc lập ở `.claude/skills/review-change/SKILL.md`. Theo quyết định
[0141](0141-the-kit-only-reads-the-ledgers-here.md), việc của kho không chạy qua vòng của kit; khoá chỉ có tác dụng khi
một vòng của kit được chạy ở đây.

## Decision

- `_acceptance/config.yaml` khai `feature_loop.review_skill: .claude/skills/review-change/SKILL.md`, có một dòng chú thích
  ngay trên nói khoá làm gì và rằng xoá dòng là tắt.
- Quyết định 0141 giữ nguyên: dòng này không đưa việc của kho vào vòng của kit.
- Bước «Collect» của skill chỉ chạy `make check` khi lời giao yêu cầu, theo lời chủ repo ngày 2026-12-21 («Sửa câu make
  check trong review-change rồi gộp PR 354»). CI và lượt chấm của kit đã chạy bộ kiểm (khoảng 25 phút có bài kiểm trình
  duyệt), nên chạy lần nữa chỉ giữ máy dùng chung. Câu ấy áp ở mọi nơi skill chạy, không riêng lượt chấm.
- Bốn chỗ khác mà lượt chạy thử thấy chữ của skill không khớp với lượt chấm (ghi ở PR) chưa đổi; đổi chúng là lời của chủ
  repo.

## Consequences

- Một vòng của kit chạy ở kho này soát diff theo mười một điểm của skill (ý định, tiêu chí và test, tên miền, khoá bí mật,
  dữ liệu cá nhân, quyền, phụ thuộc, quyền CI, thiết kế, hạng, sổ ghi) thay cho làn soát theo quy ước chung.
- Đổi đường dẫn hay xoá skill mà không sửa khoá thì lượt chấm dừng ngay ở bước sinh tham số, không chấm lặng lẽ theo
  quy ước chung.
