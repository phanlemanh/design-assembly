---
type: decision
title: "Ổ tham khảo có phích của chính plugin, gom từ nhiều nguồn; phích ngoài giữ chỗ trên bảng như hôm nay"
links:
  - wiki/charter.md
  - wiki/specs/0035-references-from-many-sources.md
  - wiki/specs/0008-capabilities-sockets-and-plugs.md
  - wiki/specs/0015-choose-before-make-conform-before-intake.md
  - wiki/decisions/0109-mobbin-measured-at-the-reference-socket.md
  - wiki/decisions/0157-the-limits-triage-of-stage-19.md
sources:
  - plugins/design-assembly/references/capabilities.json
  - plugins/design-assembly/references/limits.json
  - plugins/design-assembly/scripts/references.mjs
  - plugins/design-assembly/scripts/reference-record.mjs
  - plugins/design-assembly/skills/references/SKILL.md
  - plugins/design-assembly/tests/test-references.mjs
  - "chủ repo, 2026-12-12, ở phiên của onehub-inventory (tóm tắt): Mobbin quá ít mẫu, nhất là B2B, tìm ra màn không khớp loại đang nghiên cứu; tham khảo phải từ nhiều nguồn và được tổng hợp"
---

# 0195 Ổ tham khảo có phích của chính plugin, gom từ nhiều nguồn; phích ngoài giữ chỗ trên bảng như hôm nay

## Status

Accepted, 2026-12-12. Máy chọn và dựng trong PR của [đề bài 0035](../specs/0035-references-from-many-sources.md); anh duyệt
cùng ngày: «Theo khuyến nghị», đáp bốn câu của PR 343 — đề bài với M1–M11, mẫu chung là hai nguồn độc lập loại nào cũng được
(2a), phích ngoài Mobbin giữ chỗ trên bảng như hôm nay cho tới lượt đo đầu (3a), và ở onehub-inventory chọn lại ổ bằng
`plugs --reask reference` sau khi công cụ ở đó được nâng, tấm hồ sơ căn là lượt đo đầu (4a).

## Context

Ổ `reference` có trong bảng năng lực từ đề bài 0008 mà không có phích của plugin; anh giữ nó trống ở quyết định 0157 «cho tới
khi một repo cần ổ ấy hay anh mở đề bài cho nó». Phích ngoài duy nhất, Mobbin, được đo ở 0109 và không thắng. Ngày 2026-12-12
anh nói một nguồn không đủ: tham khảo cho một màn phải từ nhiều nguồn và được tổng hợp. onehub-inventory là repo cần nó.

Mô hình hôm nay: mỗi ổ một phích làm việc; phích ngoài là đối thủ của phích plugin, chỉ được khuyến nghị khi đo thắng; riêng ổ
linh kiện (`ladder`) thì phích ngoài là một bậc của phích plugin, không bị hỏi (đề bài 0015).

## Decision

1. **Ổ `reference` có phích `references` của plugin** (lệnh, mặc định): skill `references` dẫn tác tử gom, script
   `references.mjs` giữ bản ghi `design/references/<loại>.json`, kiểm nó, xếp từng điểm và đưa chỗ khác hay chỗ thiếu lên hàng
   chờ. Không là «phích ghép» (đổi hình tệp phích cho mọi ổ vì một ổ), không là skill ngoài bảng (ổ vẫn trống, trái N2).
2. **Phích ngoài của ổ này giữ chỗ trên bảng như hôm nay.** `plugs.mjs` không đổi: Mobbin vẫn được bày, «đã đo», không được
   khuyến nghị. Skill dùng nó, khi phiên có, như một nguồn `library`. Có đổi ổ này thành kiểu như ổ linh kiện hay không là câu
   3 của đề bài, chờ một lượt đo.
3. **Dòng giới hạn `capability-reference-has-no-plug` đóng.** Mở ba dòng: `references-record-not-held-by-the-gate` (cổng của
   repo không đọc bản ghi), `references-not-measured` (chưa đo so với một nguồn), `reference-question-has-no-picture` (câu hỏi
   trên tờ quyết chưa mang ảnh).
4. **Dòng `reference-kept-without-the-owners-pick` để mở**, ghi thêm chỗ thấy: lối mới không để tác tử giữ tham khảo nào làm
   quyết định, nhưng chưa lượt thật nào cho thấy anh được hỏi đúng chỗ.

## Consequences

- Plugin 0.141.0. Không đổi hợp đồng, công cụ của repo hay luật chọn phích.
- Ở repo đã chọn «none» cho ổ này (onehub-inventory), lựa chọn ấy giữ nguyên; chọn lại là `plugs --reask reference` (câu 4 của
  đề bài).
- Quyết định 0109 nói đo lại «khi plugin có một loại `reference` … và hỏi chủ repo giữ tham khảo nào»: điều kiện ấy nay gần đủ;
  lượt đo là việc sau, ở dòng `references-not-measured`.
