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

# 0168 Khung nền quyết một lần, và bậc thang nguồn khuôn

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
- **Chủ repo gọi tên nguồn** bằng `adopt --named <registry>`: chỉ nhận registry mà thiết lập thư viện khai, ghi vào
  `foundation.named` trong `design/theme.json`. Trang ghi `kind: named` phải nêu đúng registry ấy; cổng và phần khung đỏ
  khi khác.
- **Máy chọn khối gần nhất** của một registry (nấc 1 khi chủ repo gọi tên nó, nấc 3 khi không): đọc danh mục của nguồn đã
  ghim cho registry ấy (`design/sources/`, `plug` hay `id` là tên registry bỏ dấu @), chấm theo từ của nhu cầu, chỉ lấy
  khối đã cài trong repo, rồi khai: trang nêu khối, sổ nhận thêm một dòng. Khối gần nhất chưa cài thì nói lệnh cài, không
  khai. Không gọi mạng, không gọi mô hình.
- **Bốn nhu cầu** của khung và khuôn: `application-frame`, `open-one-record`, `table-by-column-type`,
  `list-load-retry-filter`. Danh mục là sổ nhận (`design/intake.yaml`), dòng theo nhu cầu. Nguồn đang chạy (khung riêng,
  trang repo đã có) được ghi một dòng ở `before` của sổ nhận: tên linh kiện, tệp của linh kiện (không phải tệp trang), nhu
  cầu và lý do; nhu cầu sổ đã trả lời thì không ghi thêm. Ở CRM, `open-one-record` là `RecordSheetFrame`.
- **`adopt` đặt khung nền** (qua `scripts/foundation.mjs`), không hỏi ai. Mọi lần `adopt` viết trang cho nguồn repo đã
  có (đang chạy, gọi tên, registry); `adopt --starter` thêm khuôn của plugin cho nhu cầu không nguồn nào trả lời: trang
  khung, trang ngăn bản ghi, trang danh sách, và dòng danh mục cho mỗi nhu cầu. Trang ngăn bản ghi tả đúng cách bày mà mã
  đặt (mặc định «beside»; «Phủ từ phải» là việc của 0027). Trang đã có giữ nguyên từng byte và được đọc là nguồn đang
  chạy (`foundation.running` trong `design/theme.json`); trang trả lời một nhu cầu theo nhu cầu, không theo tên: ở CRM,
  `ngan-ban-ghi` là ngăn bản ghi, nên không có ngăn thứ hai. Tệp kiểm chứng minh một quyết định chưa có dòng ở sổ thì để
  người dẫn đặt cùng dòng ấy.
- **Một khi khung nền đã đặt**, bước `screen-kinds` của cổng (dòng `page-layouts`) đòi mỗi trang nêu nguồn, và mỗi khối
  được nêu có dòng ở danh mục. Repo chưa đặt khung nền được giữ như trước.
- **Phần khung của `audit --parts`** đọc nguồn: khung nêu `named`, `running` hay `registry` là **tới**; khung của plugin là
  **lùi**, đã khai; registry hay khung riêng không trang nào nêu là **chưa tới**, kèm lời nói trang nào thiếu. Chữ «S1»
  bỏ hẳn. Khung riêng là tệp vẽ mọi màn có `nav`, `header` hay `aside` riêng và không vẽ khung của plugin, đọc theo mọi
  cách build biết (layout của app router cũng vậy), và ở gốc workspace theo từng app đã khai; tuyến nhận và lệnh đo đọc
  khung riêng bằng cùng một hàm (`ownFrameOf`), nên hai bên không lệch nhau. Khung đang chạy cạnh registry thì lý do nêu
  registry ấy.
- **Một `design/` ở gốc workspace** (1a): `adopt` ở gốc khai trong `design/theme.json` `workspace: {library, apps}`,
  stylesheet của gói thư viện và `source_folder: "."`, rồi đọc gốc như mọi repo. Gói thư viện là gói có stylesheet của
  chính nó; thư mục linh kiện là của gói ấy; tệp kiểm và module báo của plugin vào app đầu tiên; sổ linh kiện phủ mọi
  thành viên. `--dry-run` nói sẽ khai gì và không viết; `adopt` từ chối thì phần khai được gỡ. Workspace không gói nào có
  stylesheet riêng thì vẫn từ chối như trước.
- Ổ `screen-kinds` có phích `foundation` trong `capabilities.json`; giới hạn `capability-screen-kinds-has-no-plug` đóng.

## Consequences

- Đề bài dựng màn (brief) nêu khuôn của loại màn, hay lệnh đặt khung nền khi chưa có.
- Còn lại cho các đề bài sau:
  - 0027 đặt bề mặt của ngăn bản ghi (cách bày «over»), cho tuyến nhận tự chọn khối thay vì hỏi, và hợp đồng của người
    dựng.
  - 0028 cho đường `new` không dừng ở bản nháp.
  - Khối máy chọn chưa có hồ sơ chỉnh (`conform`), nên phần linh kiện (P4) có thể đọc «chưa tới» cho tới 0027.
- Sau lượt soát độc lập của nhánh, sáu chỗ sửa ở trên (khung theo app và app router, trang theo nhu cầu, `adopt` thường
  đặt nền, `--named` và nấc 3, chữ của ngăn bản ghi, gỡ phần khai workspace) có bài kiểm đỏ trước, ở
  `tests/test-foundation-sources.mjs`.
- Tiêu chí 1 đến 4 và 6 của đề bài đo bằng lượt đo lại của 26.6 trên năm ca, không chạy trong PR này.
