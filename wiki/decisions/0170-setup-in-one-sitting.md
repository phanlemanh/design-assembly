---
type: decision
title: "Một ngồi: bản nháp nói đích trước, điều dễ đổi máy chọn rồi khai, không câu licence, một commit"
links:
  - wiki/specs/0028-setup-in-one-sitting.md
  - wiki/decisions/0169-every-choice-reaches-every-builder.md
  - wiki/decisions/0168-the-foundation-and-the-source-ladder.md
  - wiki/specs/0025-the-design-system-release-in-seven-parts.md
  - docs/trials/item-26-6-one-sitting-tests-red-run.txt
sources:
  - plugins/design-assembly/scripts/init.mjs
  - plugins/design-assembly/scripts/init-report.mjs
  - plugins/design-assembly/scripts/setup-draft.mjs
  - plugins/design-assembly/scripts/setup-journal.mjs
  - plugins/design-assembly/scripts/setup-finish.mjs
  - plugins/design-assembly/scripts/setup-foundation.mjs
  - plugins/design-assembly/scripts/setup-declared.mjs
  - plugins/design-assembly/scripts/package-licence.mjs
  - plugins/design-assembly/scripts/limit-words.mjs
  - plugins/design-assembly/scripts/plugs.mjs
  - plugins/design-assembly/scripts/adopt.mjs
  - plugins/design-assembly/scripts/core-promote.mjs
  - plugins/design-assembly/templates/tools/design-assembly/sources-ledger.mjs
  - plugins/design-assembly/templates/tools/design-assembly/waiting.mjs
  - plugins/design-assembly/references/contract.md
---

# 0170 Một ngồi

## Status

Accepted, 2026-12-04. Dựng đề bài [0028](../specs/0028-setup-in-one-sitting.md) (đã duyệt), plugin 0.121.0, mục 26.6
của kế hoạch, sau [0169](0169-every-choice-reaches-every-builder.md). Chủ repo đáp câu 1 bằng 1a (thẻ của chủ repo là
danh sách đóng: nguyên tắc, hướng, bộ biểu tượng, chữ trong logo khi có logo) và câu 3 bằng 3a (bỏ cả câu cho phép
chuyển khối nguồn ngoài). Hai lựa chọn máy khai giữ như đề bài: 2a (không ai duyệt vẫn đặt nền) và 4a (danh sách
`chosen-setup-<n>.json`, item `chosen:setup`).

## Context

Lượt đo mốc 26.4 thấy thiết lập là hai tới ba lượt «chạy, chờ, chạy lại»: `init` hỏi điều dễ đổi lại (repo khai gì,
phích, loại sản phẩm, mức tuân thủ), câu licence chen giữa bước dựng, bước dựng dừng chờ bộ biểu tượng, tuyến không người
dừng ở bản nháp, thiết lập tách thành nhiều commit, và khoảng 50 mã giới hạn in thẳng cho người đọc.

## Decision

- **Bản nháp nói đích trước.** `init --dry-run` chạy thật trên một bản sao ở thư mục tạm (`setup-draft.mjs`: không thư
  mục git, không liên kết, chỉ `package.json`, tệp licence và tệp CSS của gói đã cài), đọc bản sao rồi bỏ nó. Dòng đầu
  là `destination:` với bảy phần, mỗi phần đứng đâu hôm nay và tuyến đưa tới đâu (`tới`, `lùi`, `chưa tới`); rồi số thẻ
  chủ repo sẽ thấy trên một tờ; rồi «một nhánh, một commit». Hứa gì là lượt thật làm nấy, vì cùng một mã chạy.
- **Điều dễ đổi máy chọn rồi khai.** Repo khai gì, phích, loại sản phẩm, mức tuân thủ: máy lấy khuyến nghị sẵn có
  (application, AA), ghi dòng sổ với ghi chú `DECLARED_NOTE`, và mỗi điều một dòng ở `chosen-setup-<n>.json` (item
  `chosen:setup`): điều đã chọn, dựa vào đâu, lệnh đổi lại. Tường `owner-calls` cho dòng đã khai qua (`isDeclared`). Phần
  của bảy phần có đường lùi được khai bằng dòng `where: part:<P#>` và đọc là «declared in chosen:setup». `PERSON_CALLS`
  của `audit.mjs` chỉ còn màu gốc. `plugs --declare` và `adopt --declare` dùng cùng đường.
- **Thẻ của chủ repo trên một tờ.** Nguyên tắc, hướng, bộ biểu tượng, chữ trong logo chờ trên tờ `decide`. Bước dựng
  không dừng: `icon-source` vẫn xếp thẻ bộ biểu tượng, nói «the build goes on», skill `new` bỏ «Stop there».
- **Không hỏi licence ở đâu cả.** Dòng phông và bộ biểu tượng ghi licence gói đã cài nêu cùng chỗ đọc (`licence_from`),
  hay «không nêu» cùng chỗ đã tìm (`looked`); lockfile và gói nói khác nhau thì cũng «không nêu». Logo nào cũng là tài
  sản của repo như mã: dòng ghi licence theo luật ấy. Cổng giữ phần ghim, không đỏ vì thiếu licence; `status` không sinh
  câu licence nào. Lõi họ (3a): khối nguồn ngoài lên lõi với dòng licence nguồn nêu, `--licence-allows` bỏ, `allowed` chỉ
  còn đọc được ở lõi cũ.
- **Không ai đáp vẫn tới nền.** `init --starter` trên tuyến `new` đặt nền (`setup-foundation.mjs`): tệp thiết kế chủ repo
  đặt vào repo (.fig) thì áp giá trị của nó, không có thì áp hướng khuyến nghị đứng đầu; bản thiết kế ghi `status:
unreviewed`, tệp CSS ghi «máy chọn, chưa ai duyệt», ba nguyên tắc máy chọn theo loại sản phẩm được đề xuất. Tuyến có
  người cũng chạy `adopt --starter --declare` ngay trong `init`.
- **Một commit.** Lượt thật đầu tiên mở nhật ký ở thư mục git (`<gitdir>/design-assembly-setup.json`: tệp đã đổi từ
  trước, và mọi tệp lệnh của plugin ghi trong lúc nhật ký mở, qua `writeFiles` và `upgrade`). `init --finish` viết mục
  đầu của `design/release-notes.md`, commit đúng các tệp ấy cùng mục ghi chú, sang nhánh `design-assembly/setup` khi repo
  đang ở nhánh mặc định, nêu tên tệp người khác đổi trong lúc ấy mà không commit chúng, và không bao giờ đẩy.
- **Mã giới hạn ở lại với máy.** `decide`, `status`, `audit`, `init` in số giới hạn đã biết thay cho mã
  (`limit-words.mjs`); `--limits` in đủ; `--json` giữ nguyên.
- **Chọn nhật ký thay vì đọc `git status` lúc kết thúc.** Commit chỉ lấy tệp thiết lập đã ghi, nên tệp lạ người khác
  đổi cùng lúc không lọt vào; đọc trạng thái cây lúc kết thúc thì không phân biệt được hai loại.

## Consequences

- Năm giới hạn đóng: `font-licence-is-words`, `status-next-names-new-for-a-licence`,
  `logo-from-files-licence-sentence-asked-in-the-row`, `logo-rule-licence-covers-files-added-later`,
  `person-calls-have-no-recommendation`; `core-promote-licence-is-the-sources-line` viết lại theo 3a. Ba giới hạn mở cho
  phần chưa làm: `setup-foundation-reads-only-a-design-file` (theme của registry đã khai chưa được đọc là nguồn chủ repo
  đặt), `setup-cards-drawn-in-words` (tờ chưa vẽ hình cho mọi thẻ), `adopt-and-upgrade-choose-no-principles`.
- `guide-review-answers-outside-the-sheet` để mở: hai câu vai màu nằm trên tờ, nhưng phần duyệt bản thiết kế và
  `answered.source_color` chưa được thử lại.
- Các bài kiểm cũ khẳng định cách cũ đổi cùng PR: câu licence, mã thoát của `init`, `font-source`, `icon-source`,
  `logo-source`, khoá `declared` của `plugs` và `adopt`, dòng «waiting on the owner» không còn loại sản phẩm và mức tuân
  thủ, các bản ghi đầu ra của bản cũ (`*-on-0.*.json`) đổi đúng những dòng ấy.
- Còn lại cho 0029: định dạng và nhãn của `design/release-notes.md`, mục ghi chú của `upgrade`, `decide` và thay đổi
  sau thiết lập, dòng cổng giữ ghi chú phát hành, và P7 đọc ghi chú.
- Tiêu chí 9 đo bằng lượt đo lại của 26.6 trên năm ca, không chạy trong PR này.
- Sau lượt soát (gộp sau khi sửa): chạy lại `init` trên repo đã thiết lập (tuyến `nothing`, hay lượt không ghi tệp nào)
  không mở nhật ký và không gửi tới `init --finish`; `--finish` không còn tệp thiết lập nào để commit thì đóng nhật ký
  thay vì kết 2 và để nó lại; nhật ký so đường thật của thư mục (`/tmp` và `/private/tmp`, liên kết). Màu gốc không còn
  gửi sang `adopt --record`: `decide` hỏi nó trên một tờ và câu trả lời viết dòng ở nền tảng; `audit` không gửi ai sang
  `adopt` chỉ vì nó. Một lần thiết lập ghi một danh sách `chosen-setup-<n>.json`: mỗi lệnh ghi thêm vào danh sách mới
  nhất chủ repo chưa phán. `references/contract.md`, `references/checks.md` và trang lớp nền tảng thôi nói dòng phông,
  bộ biểu tượng hay logo chờ licence.
