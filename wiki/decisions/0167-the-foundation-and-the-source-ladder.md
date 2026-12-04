---
type: decision
title: "Khung nền quyết một lần: khoá nguồn khuôn, bậc thang bốn nguồn, và một design/ ở gốc workspace"
links:
  - wiki/specs/0026-the-foundation-decided-once.md
  - wiki/specs/0025-the-design-system-release-in-seven-parts.md
  - wiki/specs/0023-decide-the-layout-once-per-repository.md
  - docs/trials/item-26-6-foundation-tests-red-run.txt
sources:
  - plugins/design-assembly/templates/tools/design-assembly/template-sources.mjs
  - plugins/design-assembly/scripts/foundation.mjs
  - plugins/design-assembly/scripts/release-parts.mjs
  - plugins/design-assembly/scripts/adopt.mjs
  - plugins/design-assembly/scripts/workspace.mjs
  - plugins/design-assembly/references/contract.md
---

# 0167 Khung nền quyết một lần, và bậc thang nguồn khuôn

## Status

Accepted, 2026-12-04. Dựng đề bài [0026](../specs/0026-the-foundation-decided-once.md) (đã duyệt), plugin 0.119.0, mục
26.6 của kế hoạch. Chủ repo đáp câu 1 bằng «Một chỗ ở gốc repo» (1a) và giữ các điều máy chọn; ngăn bản ghi theo câu của
0027 là «Phủ từ phải».

## Context

Lượt đo mốc 26.4 thấy phần khung (P3) báo «chưa tới» kèm «gap S1» ở những repo có khung riêng hay có registry khối mà
không trang nào nêu, và thấy tuyến nhận từ chối chạy ở gốc monorepo. Ổ «loại màn» không có phích: trang khuôn chỉ do
người viết, nên mỗi repo mới phải đoán khung và khuôn từng màn.

## Decision

- **Khoá `source` trong `khuon`** của trang dưới `design/patterns/`: `{kind, need, block, registry, file, pin}`. Khoá của
  kit nghiệm thu giữ nguyên; `source` là khoá riêng của plugin, đặt ở `template-sources.mjs`, một chỗ duy nhất.
- **Bốn loại nguồn, một thứ tự cố định**, cái có trước thắng: chủ repo gọi tên (`named`), màn đang chạy (`running`),
  registry repo khai mà chủ repo chưa gọi tên (`registry`), khuôn của plugin (`plugin`, đường lùi).
- **Bốn nhu cầu** của khung và khuôn: `application-frame`, `open-one-record`, `table-by-column-type`,
  `list-load-retry-filter`. Danh mục là sổ nhận (`design/intake.yaml`), dòng theo nhu cầu.
- **Thiết lập đặt khung nền** (`adopt --starter`, qua `scripts/foundation.mjs`), không hỏi ai: trang khung, trang ngăn
  bản ghi (tả kiểu phủ từ phải, danh sách mờ phía sau; bề mặt để 0027 đặt), trang danh sách, và dòng danh mục cho mỗi
  nhu cầu. Trang đã có giữ nguyên từng byte và được đọc là nguồn đang chạy (`foundation.running` trong
  `design/theme.json`). Tệp kiểm chứng minh một quyết định chưa có dòng ở sổ thì để người dẫn đặt cùng dòng ấy.
- **Một khi khung nền đã đặt**, bước `screen-kinds` của cổng (dòng `page-layouts`) đòi mỗi trang nêu nguồn, và mỗi khối
  được nêu có dòng ở danh mục. Repo chưa đặt khung nền được giữ như trước.
- **Phần khung của `audit --parts`** đọc nguồn: khung nêu `named`, `running` hay `registry` là **tới**; khung của plugin là
  **lùi**, đã khai; registry hay khung riêng không trang nào nêu là **chưa tới**, kèm lời nói trang nào thiếu. Chữ «S1»
  bỏ hẳn. Khung riêng là tệp vẽ mọi màn có `nav`, `header` hay `aside` riêng và không vẽ khung của plugin; tuyến nhận và
  lệnh đo đọc khung riêng bằng cùng một hàm (`ownFrameOf`), nên hai bên không lệch nhau.
- **Một `design/` ở gốc workspace** (1a): `adopt` ở gốc khai trong `design/theme.json` `workspace: {library, apps}`,
  stylesheet của gói thư viện và `source_folder: "."`, rồi đọc gốc như mọi repo. Gói thư viện là gói có stylesheet của
  chính nó; thư mục linh kiện là của gói ấy; sổ linh kiện phủ mọi thành viên. `--dry-run` nói sẽ khai gì và không viết.
  Workspace không gói nào có stylesheet riêng thì vẫn từ chối như trước.
- Ổ `screen-kinds` có phích `foundation` trong `capabilities.json`; giới hạn `capability-screen-kinds-has-no-plug` đóng.

## Consequences

- Đề bài dựng màn (brief) nêu khuôn của loại màn, hay lệnh đặt khung nền khi chưa có.
- Còn lại cho các đề bài sau:
  - 0027 đặt bề mặt của ngăn bản ghi (cách bày «over»), cho tuyến nhận tự chọn khối thay vì hỏi, và hợp đồng của người
    dựng.
  - 0028 cho đường `new` không dừng ở bản nháp.
  - Nguồn `named` đọc `foundation.named` trong `design/theme.json`, nhưng chưa có cờ nào để chủ repo ghi nó; khối từ nguồn
    `named` hay `registry` vẫn phải qua câu hỏi của intake.
- Ở gốc workspace, phần của plugin đặt các tệp kiểm và `src/lib/notify.ts` ở gốc, còn linh kiện vào gói thư viện; khung
  riêng của app Next.js (`app/layout.tsx`) chưa được bộ đọc tệp khung nhận ra. Lượt đo lại của 26.6 trên ca c sẽ cho thấy
  hai chỗ này.
- Tiêu chí 1 đến 4 và 6 của đề bài đo bằng lượt đo lại của 26.6 trên năm ca, không chạy trong PR này.
