---
type: decision
title: "Chủ repo gọi tên ux-copy ở ổ chữ, cho mọi repo"
links:
  - wiki/decisions/0161-ux-copy-accessibility-review-and-axe-measured.md
  - wiki/decisions/0095-the-owners-word-is-recorded-for-a-place.md
  - wiki/specs/0008-capabilities-sockets-and-plugs.md
  - wiki/specs/0027-every-choice-reaches-every-builder.md
sources:
  - plugins/design-assembly/references/plugs/ux-copy.json
  - plugins/design-assembly/scripts/capabilities.mjs
  - plugins/design-assembly/scripts/init.mjs
  - plugins/design-assembly/scripts/plugs.mjs
  - plugins/design-assembly/templates/tools/design-assembly/owner-calls.mjs
  - "chủ repo, 2026-12-07, gõ ở phiên: «tôi muốn đưa /design:ux-copy vào kiểm tra khi các màn»"
  - "chủ repo, 2026-12-07: «Theo khuyến nghị», đáp câu «Duyệt đề bài 0032 với ba câu theo khuyến nghị (1a, 2a, 3a)?» (câu 3a)"
---

# 0188 Chủ repo gọi tên ux-copy ở ổ chữ, cho mọi repo

## Status

Accepted, 2026-12-07. Việc ngoài kế hoạch, cùng PR với lượt đo ba phích
([0161](0161-ux-copy-accessibility-review-and-axe-measured.md)) vì lời chủ repo chỉ có hiệu lực ở một phích đã đo.

## Context

Lượt đo 0161 ghi `ux-copy` ở ổ chữ (`content`) là `beats_plugin: false`: nó thấy cả năm chỗ phạm về chữ, nhưng không
giữ được luật máy nào của ổ. Trang ấy cũng nói rõ điều nó không tự quyết: ghi `true` sẽ kéo theo việc lệnh `init` khai
plugin `design` bên ngoài làm khuyến nghị cho mọi repo.

Ngày 2026-12-07 chủ repo gõ: «tôi muốn đưa /design:ux-copy vào kiểm tra khi các màn». Đề bài 0032 hỏi lại, ở câu 3, lời
ấy có phải cho mọi repo dùng plugin không. Chủ repo đáp «Theo khuyến nghị», tức câu 3a: có, ghi vào tệp phích.

Plugin đã có chỗ cho lời như vậy từ 0095: khoá `recommended_by_owner` của tệp phích, cho từng ổ, kèm trang quyết định,
lời nguyên văn và ngày.

## Decision

1. **Tệp phích `ux-copy` ghi lời chủ repo ở ổ `content`**, trỏ về trang này, giữ nguyên văn và ngày 2026-12-07.
2. **Số đo không đổi.** `measured.content.beats_plugin` vẫn là `false`. Số đo nói phích làm được gì; lời chủ repo nói
   phích nào dẫn đầu. Hai điều ấy ở hai khoá riêng.
3. **Điều lời ấy làm được ngay, bằng mã đã có trên main:**
   - lệnh `init` trên một repo mới tự khai plugin `design` (nơi có skill `ux-copy`), không hỏi, theo đề bài 0028: nó ghi
     `design@knowledge-work-plugins` và chợ `anthropics/knowledge-work-plugins` vào `.claude/settings.json`, và ghi một
     dòng ở danh sách «đã chọn» kèm cách đổi (`recommendedPlugs` ở `scripts/init.mjs`);
   - ở bước chọn phích, `ux-copy` dẫn đầu câu hỏi của ổ chữ, với căn cứ là trang này và lời chủ repo (`mayLead`,
     `basisOf` ở `scripts/plugs.mjs`);
   - khi một repo đã chọn nó, cơ chế của đề bài 0027 chạy: người dựng màn được báo, và cổng đòi mỗi màn bị chạm khai một
     lựa chọn dựa trên `decision:plug-content` (`BUILDER_SOCKETS`, `unusedPlugs` ở `owner-calls.mjs`).
4. **Điều lời ấy chưa làm được:** `ux-copy` chưa được đưa ảnh màn để soát chữ như một mắt soát, và vòng giao việc chưa
   đọc ra phích đã chọn. Đó là đề bài 0032 (PR 311), mà việc dựng là mục 29.5
   của kế hoạch trong chính PR ấy.
5. **Lời vẫn là khuyến nghị, không phải lựa chọn thay cho repo.** Mỗi repo vẫn trả lời câu hỏi chọn phích của chính nó;
   chủ repo đó đổi được.

## Consequences

- `init` trên một repo mới khai thêm plugin `design` của chợ `knowledge-work-plugins` trong `.claude/settings.json`:
  ai mở repo ấy được mời cài plugin đó. Chủ repo đó bỏ được bằng cách sửa dòng `repo-declares` của sổ quyết định rồi
  chạy lại `init`. Repo đã có dòng `repo-declares` thì giữ nguyên dòng ấy khi chạy lại `init`.
- Ba bài kiểm của `init` đổi theo, và thêm một ca: bỏ lời chủ repo đi thì `ux-copy` rời khỏi khuyến nghị.
- Không đổi script hay mẫu của plugin, nên không lên bản.
- Nếu sau này plugin ghi nơi `ux-copy` gửi dữ liệu đi (`sends`), lời này phải ghi lại cho nơi ấy, theo luật `wordHolds`.
