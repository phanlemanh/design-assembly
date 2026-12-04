---
type: decision
title: "Giao kèo với người dựng: phích đã chọn tới trang luật, một luật hỏi, tuyến nhận tự chọn rồi khai"
links:
  - wiki/specs/0027-every-choice-reaches-every-builder.md
  - wiki/decisions/0168-the-foundation-and-the-source-ladder.md
  - wiki/specs/0025-the-design-system-release-in-seven-parts.md
  - docs/trials/item-26-6-builder-contract-tests-red-run.txt
sources:
  - plugins/design-assembly/scripts/builder-plugs.mjs
  - plugins/design-assembly/scripts/apply.mjs
  - plugins/design-assembly/scripts/brief-readers.mjs
  - plugins/design-assembly/scripts/intake.mjs
  - plugins/design-assembly/scripts/find.mjs
  - plugins/design-assembly/scripts/foundation.mjs
  - plugins/design-assembly/scripts/adopt.mjs
  - plugins/design-assembly/templates/tools/design-assembly/owner-calls.mjs
  - plugins/design-assembly/templates/tools/design-assembly/structure-rules.mjs
  - plugins/design-assembly/references/checks.md
  - plugins/design-assembly/references/capabilities.json
---

# 0169 Giao kèo với người dựng

## Status

Accepted, 2026-12-04. Dựng đề bài [0027](../specs/0027-every-choice-reaches-every-builder.md) (đã duyệt), plugin
0.120.0, mục 26.6 của kế hoạch, sau [0168](0168-the-foundation-and-the-source-ladder.md). Chủ repo đáp câu 1 bằng «Phủ từ
phải» (1a: dòng sổ cấu trúc của việc «xem» là `dialog`, «từ phải» nằm ở `pattern`, trỏ tới trang ngăn bản ghi của 0026)
và câu 2 bằng «Có, vào sổ hết» (2a). Monorepo theo một `design/` ở gốc, nên tiêu chí 9 chỉ dựng nhánh gốc.

## Context

Lượt đo mốc 26.4 thấy người dựng không đọc phích chủ repo đã chọn ở ổ dựng màn trừ khi có người nói bằng lời; trang luật
bảo hỏi từng lựa chọn dễ đổi, nên chủ repo bị hỏi điều máy tự quyết được; `intake` luôn xếp câu hỏi «khối nào»; bề mặt
của việc «xem» (tấm hay hộp) không có phép kiểm nào; người dựng viết linh kiện ngoài thư viện mà sổ không biết.

## Decision

- **Phích ngoài tới tay người dựng.** `scripts/builder-plugs.mjs` đọc dòng `plug-<ổ>` của sổ quyết định bằng đúng hàm
  cổng dùng (`outsidePlugs` trong `owner-calls.mjs`), cho bốn ổ người dựng gặp: dựng màn, lời, soát thiết kế, báo cáo
  trợ năng (hằng `BUILDER_SOCKETS`, một chỗ duy nhất). Phích của plugin và `none` không thành dòng. Trang luật có mục
  «Plugs the owner chose», mỗi phích một câu: ổ, skill, lúc gọi, dòng `decision:plug-<ổ>`. Ô «luật» của tờ đề bài liệt kê
  cùng câu ấy, nguồn là dòng của sổ. Khi `plugs` ghi hay gỡ một dòng phích, nó viết lại mục ấy của trang luật trong cùng
  lần ghi (chỉ mục ấy, phần còn lại giữ nguyên từng byte); repo chưa có trang luật thì không viết trang nào.
- **Cổng đòi khai đã dùng phích.** Ổ gặp ở mỗi màn (dựng màn, lời): nhánh thêm hay đổi một màn mà danh sách đã khai của
  màn không có điều nào dựa vào `decision:plug-<ổ>` thì đỏ, nêu màn và phích. Hai ổ còn lại chỉ có dòng ở trang luật.
- **Một luật hỏi, nói một lần.** Lựa chọn dễ đổi lại là của người dựng: chọn, dựng lên, khai bằng `decide --chosen`. Chỉ
  hỏi trước điều khó đổi lại, theo danh sách đóng (`screens:layout:…`, `pattern:NAME`, `source-color:VALUE`, `logo:ID`,
  `icon-set:ID`, `screens:model-changes:…`), hay khi hai nguồn đã quyết nói hai điều. Câu «vẫn là của chủ repo, hỏi
  từng câu» bỏ hẳn.
- **`intake` chọn rồi khai.** Không có `--ask`: máy lấy khối đứng đầu nấc thang (nguồn chủ repo đã gọi tên đứng trước
  mọi nguồn, cả bộ khởi đầu), ghi dòng sổ nhận với `approved_by: the builder, declared in chosen:<màn>`, kết thúc 0;
  khối chưa có trên đĩa thì nói việc cần làm rồi gọi lại với `--file`. Đường này đòi `--screen` (thiếu thì từ chối, không
  ghi gì), để điều đã chọn luôn tới danh sách của một màn. Khối lõi họ đã hạ xuống (`core --take`) được nhận theo hồ sơ
  chỉnh của nó ở lần gọi với `--file`, vì lượt dò không còn đưa nó ra khi tệp đã ở trong repo. `--ask` là lệnh của chính chủ repo, giữ đường hỏi
  cũ. Chọn cờ `--ask` (không bỏ hẳn đường hỏi) để các luồng lõi họ (promote, graduate, take) và câu hỏi miễn trừ vẫn chạy
  y như trước khi chủ repo muốn tự chọn. Ổ `components` trong `capabilities.json` đổi người quyết sang máy.
- **Linh kiện viết ngoài thư viện.** Cổng đỏ với tệp nhánh viết ngoài thư viện, xuất một linh kiện mà màn dùng, sổ linh
  kiện không có: nêu tệp, dòng, tên, màn dùng, và linh kiện sổ có cho cùng nhu cầu. «Màn» là tệp mỗi màn mà
  `src/screens.ts(x)` nạp và các `page.tsx` của app router, cùng mọi tệp của repo ngoài thư viện mà chúng nạp, sâu bao
  nhiêu cũng vậy (`importsOf`, `resolveImport` của `governance.mjs`): ngăn bên trong bảng, hay khung nhìn dưới
  `page.tsx`, đều thấy. Điều máy chọn, anh gạch được: khung nhìn mà một `page.tsx` của app router vẽ làm gốc, đặt trong
  tệp chỉ trang ấy dùng, là chính màn ấy chứ không phải linh kiện, nên không bị đòi vào thư viện; mọi thứ nó nạp vẫn được
  theo và giữ như trên, và khung nhìn hai trang cùng dùng thì vẫn là linh kiện. Màn khai trong `src/screens.ts` thì tệp
  nó nạp đã là chính màn. Trang luật thêm bước: linh kiện mới vào thư mục thư viện, `intake --need KEY --screen ID`, rồi `make design-components`.
- **Lời dựng của bề mặt.** Ô «cách bày» nói bề mặt bằng lời dựng (tấm: đứng cạnh danh sách, danh sách vẫn bấm được;
  hộp: phủ và chặn danh sách tới khi đóng) và nêu linh kiện repo giữ cho nó: linh kiện của trang khuôn `pattern`, trang
  của nhu cầu ngăn bản ghi, hay `WithRecord` khi tệp `record-panel.tsx` có.
- **Bấm dòng cho việc «xem».** Phép kiểm trình duyệt của luật cấu trúc đọc dòng `view` (dòng `*`, hay các dòng theo
  thực thể khi chúng cùng nói một bề mặt), bấm dòng đầu của mỗi màn danh sách, và đỏ khi hộp mở ra cho dòng nói tấm, hay
  ngược lại. Màn không có dòng để bấm: nói bên cạnh, không đỏ.
- **Theo 0168.** Ngăn bản ghi khung nền đặt theo dòng sổ của việc «xem» (`dialog` → «over», `panel` → «beside», `page`
  → «in-place»); khối máy chọn có hồ sơ chỉnh (`design/conform/<need>.json`) và dòng sổ nêu nó, để P4 đọc được «tới». Hồ sơ chỉnh cho khối máy chọn là phần 0026 để lại (0168, mục Consequences),
  làm ở đây.
- **Gốc workspace.** Trang luật ở gốc git, `paths` phủ tệp của mọi thành viên (`apps/web/**/*.tsx`,
  `packages/ui/**/*.tsx`), và nói sổ nằm ở `design/` ở gốc workspace.
- Sửa kèm: `adopt` không còn dừng khi repo đã có `design/structure.yaml` trước lúc adopt (dòng `structure-coverage`
  không thuộc danh sách quyết định chuẩn nên thiếu tầng; nay dòng mang tầng của chính nó).

## Consequences

- Hai giới hạn đóng: `screen-build-plug-reached-only-when-told`, `plugs-fallback-read-by-the-review-route-only`.
- Các bài kiểm cũ đòi `intake` xếp câu hỏi nay gọi với `--ask`, là lệnh của chủ repo.
- Còn lại cho các đề bài sau:
  - Lượt đo lại đổi dòng sổ cấu trúc của ca a, b sang `dialog` cùng `pattern: record-sheet` (câu 1a) trước khi đo.
  - Nhánh «sổ trong gói» của tiêu chí 9 không dựng, vì chủ repo chọn một `design/` ở gốc.
  - Tiêu chí 10 đo bằng lượt đo lại của 26.6 trên năm ca, không chạy trong PR này.
