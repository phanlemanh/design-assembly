---
type: decision
title: "Thiết lập giữ trình định dạng và luật của repo: khối ghi vào tệp đã có theo cách thụt lề của tệp; lệnh kiểm của ca CRM tự đặt địa chỉ giả; các tệp công cụ đọc lịch sử git đứng yên qua các bản"
links:
  - wiki/specs/0030-setup-has-a-fixed-result.md
  - wiki/decisions/0181-the-setup-has-a-fixed-result.md
  - wiki/decisions/0183-the-setup-on-repositories-of-other-shapes.md
  - docs/trials/item-27-5-tests-red-run.txt
  - docs/trials/stage-27-4-setup-run.md
sources:
  - plugins/design-assembly/scripts/lengths.mjs
  - plugins/design-assembly/templates/tools/design-assembly/theme.mjs
  - plugins/design-assembly/templates/tools/design-assembly/check.mjs
  - plugins/design-assembly/scripts/setup-check.mjs
  - plugins/design-assembly/templates/tools/design-assembly/choose-first.mjs
  - plugins/design-assembly/templates/tools/design-assembly/owner-calls.mjs
  - plugins/design-assembly/templates/tools/design-assembly/structure-first.mjs
  - plugins/design-assembly/tests/test-setup-red-points-27-4.mjs
  - "tờ chạy lượt thử 27.4, docs/trials/stage-27-4-setup-run.md (PR 303), mục «Kết quả, nói gọn»"
  - "chủ repo, 2026-12-06: «Thêm 27.5», đáp câu «Thêm mục 27.5 sửa ba chỗ đỏ rồi chạy lại CRM và Inventory?»"
  - "chủ repo, 2026-12-06: «Theo bản đang đứng», đáp câu «Giữ theo luật Inventory đang đứng (0.112.0) và cho ca Inventory chạy từ chỗ ấy?»"
  - "Inventory, tests/ci-ban-sao-nong.test.ts ở 6038c5d và ở 850d9037, đọc trên bản sao bỏ đi"
---

# 0184 Thiết lập giữ trình định dạng và luật của repo

## Status

Đã quyết, 2026-12-06, mục 27.5, plugin 0.130.0. Chủ repo thêm mục này cùng ngày: «Thêm 27.5», đáp câu «Thêm mục 27.5 sửa
ba chỗ đỏ rồi chạy lại CRM và Inventory?». **Chỗ 3 do chủ repo chọn, cùng ngày: «Theo bản đang đứng»**, đáp câu «Giữ theo
luật Inventory đang đứng (0.112.0) và cho ca Inventory chạy từ chỗ ấy?».

## Context

Lượt thử 27.4 (plugin 0.129.0) đỏ ở ba chỗ, nên ca CRM và ca Inventory không có commit thiết lập
([tờ chạy](../../docs/trials/stage-27-4-setup-run.md), PR 303):

1. Ở CRM, khối độ dài mà thiết lập chèn vào stylesheet chung của thư viện (`packages/ui/src/styles/globals.css`) thụt lề
   bằng hai dấu cách; tệp ấy và Biome của gói `@crm/ui` dùng tab, nên `bun run lint` xanh ở BASE và đỏ sau thiết lập.
2. Ở CRM, bảng lệnh kiểm của đề bài 0030 sai: với `DATABASE_URL` để trống, `bun run check-types` đỏ ngay ở BASE, vì
   `prisma generate` của `@crm/db` đòi biến ấy có giá trị, dù không gọi cơ sở dữ liệu nào.
3. Ở Inventory, luật AC-7 của repo (`tests/ci-ban-sao-nong.test.ts`) ghim đúng các tệp công cụ được đọc lịch sử git, cả hai
   chiều: không tệp ngoài danh sách nào đọc, và mọi tệp trong danh sách vẫn đọc. Công cụ 0.129.0 làm luật ấy đỏ:
   `choose-first.mjs` thôi đọc (PR 302 dời việc đọc sang `fileAtBase` của `owner-calls.mjs`).

Khi xem chỗ 3, máy thấy hai bản luật của Inventory không cùng một danh sách. Ở `6038c5d` (plugin 0.76.0, gốc ca d của lượt
27.4) luật kê `owner-calls.mjs` và `choose-first.mjs`. Ở `main` thật của repo (`850d9037`, plugin 0.112.0) luật kê thêm
`structure-first.mjs`, tệp đọc lịch sử từ bản 0.109.0; Inventory tự thêm dòng ấy khi nâng lên 0.109.0. Không tập tệp nào
làm cả hai bản luật xanh, nên máy hỏi chủ repo.

Bài kiểm đỏ trước khi có mã: năm trên bảy bài của chỗ 1 và 2 đỏ ở 0.129.0, rồi bài giữ tập tệp của chỗ 3 đỏ
([lượt đỏ](../../docs/trials/item-27-5-tests-red-run.txt)).

## Decision

**Mỗi khối plugin ghi vào một tệp đã có theo cách thụt lề của chính tệp ấy.** Với stylesheet, cả khối độ dài
(`scripts/lengths.mjs`) lẫn khối sinh ra (`applyBlock` ở `templates/tools/design-assembly/theme.mjs`): `indentOf` đọc một
bậc thụt lề từ các dòng của tệp, bỏ qua các khối của plugin và mọi chú thích; dòng thụt lề đầu tiên bắt đầu bằng tab thì là
tab, không thì là số dấu cách ít nhất, từ hai trở lên, mà một dòng thụt lề có (một dòng lạc một dấu cách không định bậc);
tệp không có dòng thụt lề nào thì hai dấu cách như trước. Khối dựng ở hai dấu cách một bậc rồi được nói lại theo bậc ấy
(`inIndent`). Cùng tệp thì cùng chữ; khối 0.129.0 viết bằng dấu cách trong tệp tab được viết lại bằng tab. Cổng
(`check.mjs`, phép `generated`) so khối với khối dựng lại theo cách thụt lề của chính tệp stylesheet, không của các tệp nó
`@import` (`loadStyles` trả thêm `sheet`, chữ của riêng tệp ấy), nên hướng dẫn và cổng đọc cùng một chỗ và cổng vẫn xanh trên
tệp tab. Nâng bản (`scripts/upgrade.mjs`) nói lại khối sinh ra mà một bản trước 0.130.0 đã viết bằng hai dấu cách theo cách
thụt lề của tệp, chỉ đổi khoảng trắng (`withBlockIndented`); khối đã đúng thì để nguyên. Tệp JSON đã theo cách thụt lề của
tệp từ trước (`json-merge.mjs`), không đổi.

**Lệnh kiểm của ca CRM tự đặt một địa chỉ giả.** Bảng ở cơ chế 3 của đề bài 0030 nay ghi cho ca c
`DATABASE_URL=postgresql://unused.invalid/none` trước cả `bun run lint` lẫn `bun run check-types`, và `bun install` với biến
ấy có giá trị là điều kiện trước. Tên miền `.invalid` không bao giờ phân giải, nên không lệnh nào tới được đâu. Môi trường
của phiên vẫn để trống hai biến như tiêu chí 12 đòi. Plugin không đổi cho việc này: mỗi phần của `--check` đã chạy qua
`sh -c`, nên phép gán đứng đầu phần có hiệu lực cho đúng phần ấy, và lời commit đã giữ nguyên lệnh; một bài kiểm giữ điều
ấy.

**Các tệp công cụ đọc lịch sử git là tập mà luật của Inventory ở 0.112.0 ghim**: `owner-calls.mjs`, `choose-first.mjs` và
`structure-first.mjs` (chủ repo: «Theo bản đang đứng»). Các bản 0.109.0 đến 0.121.x phát đúng tập ấy; các bản 0.122.0 đến
0.128.0 còn có thêm `release-notes.mjs` đọc lịch sử (commit `8d5cab2`), tới 0.129.0 thì thôi. `choose-first.mjs` lại tự đọc tệp ở gốc nhánh
bằng `git show` như trước 0.129.0; điều git không đưa được vẫn qua `fileAtBase`, nơi phân biệt tệp không có với tệp không đọc
được. Một bài kiểm của plugin (`tests/test-setup-red-points-27-4.mjs`) giữ đúng tập ấy trên mọi tệp công cụ được phát, bằng
một bộ phân loại dòng như `readsHistory` của Inventory, nên một lần dời việc đọc sau này đỏ ở kho này, không ở repo của người
dùng. Lý do: repo thật đang đứng ở 0.112.0, và một repo có thể ghim các tệp của plugin trong luật của chính nó; thiết lập
và nâng bản không được làm đỏ luật của repo. Lời chủ repo chọn luật Inventory đang đứng cho lần này; nó không phải một luật
«từ nay về sau». Giữ tập ấy đứng yên qua các bản sau, việc đọc mới đặt vào một trong ba tệp, là lựa chọn của máy, bài kiểm
trên giữ nó; chủ repo có thể gạch.
Lượt chạy lại ca Inventory của 27.4 đi từ `850d9037`. Nâng từ 0.76.0 vẫn được chứng bằng bộ thử của mục 27.2
(`tests/test-upgrade-from-released.mjs`); ở 0.76.0 luật của Inventory kê hai tệp, nên một repo ở 0.76.0 có luật như thế phải tự
sửa danh sách khi nâng, như chính Inventory đã làm khi lên 0.109.0.

## Consequences

- Trên bản sao bỏ đi của CRM ở `074c10a` (không remote, ngoài kho thật), thiết lập bằng plugin của mục này với lệnh kiểm
  mới: lệnh kiểm xanh ở BASE, `--finish` xanh và có một commit, `status` nói `setup: kept`; khối độ dài thụt lề bằng tab, và
  Biome định dạng mỗi tệp đã có mà thiết lập đổi y như ở BASE (`globals.css`, `package.json`, `.claude/settings.json` sạch
  trước và sau; `.oxlintrc.json` thụt lề bằng dấu cách và Biome đã muốn đổi nó từ BASE, plugin theo đúng tệp).
- Một repo dùng tab, hay bốn dấu cách, không còn thấy trình định dạng của mình đỏ vì khối của plugin.
- Trên bản sao bỏ đi của Inventory ở `850d9037` (0.112.0), với các tệp công cụ 0.130.0 chép vào `tools/design-assembly/`
  như bản nâng chép: bài `tests/ci-ban-sao-nong.test.ts` của chính commit ấy xanh. Luật ở `6038c5d` (0.76.0) đỏ một bài
  (`structure-first.mjs` đọc mà không có trong danh sách), như mọi lần nâng từ 0.76.0 lên một bản từ 0.109.0 trở đi.
- Lượt chạy lại ca CRM của mục 27.4 dùng lệnh kiểm mới ở bảng của đề bài; lượt chạy lại ca Inventory đi từ `850d9037`.
- Dòng «xong khi» thứ ba của giai đoạn 27 nay nói Inventory nâng từ bản nó đang đứng (0.112.0, commit `850d9037`).
