---
type: decision
title: "Cầu nối vào đọc thư mục bản xuất sẵn có của công cụ thiết kế như một bản xuất biến"
links:
  - wiki/specs/0018-figma-at-the-foundations-socket.md
  - plugins/design-assembly/scripts/outside-export-folder.mjs
  - plugins/design-assembly/scripts/outside-tokens.mjs
  - plugins/design-assembly/scripts/outside-variables.mjs
  - plugins/design-assembly/references/plugs/figma.json
sources:
  - docs/trials/item-19-1-tests-red-run.txt
  - docs/trials/figma-variables-hands-on.md
  - "chủ repo, 2026-12-01, gõ ở phiên điều phối: «Chạy giai đoạn 19»"
---

# 0155 Cầu đọc thư mục bản xuất sẵn có

## Status

Máy chọn, 2026-12-01 (mục 19.1, đề bài 0018 tiêu chí 8 và 9). Không đổi dòng nào của hợp đồng, không đổi số lõi.

## Context

Tệp phích Figma nêu hai lối lấy tệp: tệp `.fig` lưu về máy (cầu đọc), và bản xuất sẵn có của Figma, một thư mục tệp
`.tokens.json`, mỗi tệp một collection và một mode (cầu chưa đọc; dòng giới hạn `design-file-own-export-not-read`). Mục
13.2 cũ chờ một bản xuất thật để xem hình dạng; lượt thử tay đã thấy một tệp thật (mode nằm ở `$extensions` đầu tệp), còn
cách đặt tên tệp của nhiều collection và cách ghi alias sang collection khác chỉ đọc từ trang công khai. Kế hoạch giai đoạn
19 cho dựng trên mẫu tự viết, không gọi Figma.

## Decision

1. **Thư mục được đổi thành hình dạng bản xuất biến** (collection, mode, `valuesByMode`, alias theo id) rồi đi qua đúng một
   bộ đọc đã có, `outside-variables.mjs`. Mọi luật của mục 13.1 (alias chéo collection về mode nó muốn, tên trùng không đè,
   trục mode không mang được nêu, kiểu không dùng được đếm) giữ nguyên cho lối thứ hai, không viết lại.
2. **Mode lấy từ khoá của `$extensions` đầu tệp có đuôi `.modeName`.** Không lấy từ tên tệp. Script không nêu tên công cụ:
   khoá nào có đuôi ấy cũng được đọc (đề bài 0018, tiêu chí 16).
3. **Collection lấy từ tên tệp**: bỏ `.tokens.json`, bỏ tên mode ở cuối (`Theme.Light.tokens.json` là Theme). Tệp nằm trong
   một thư mục con thì collection là tên thư mục ấy (`Colors/LightMode.tokens.json` là Colors); tệp chỉ mang tên mode ở gốc
   thì collection là tên thư mục được đưa.
4. **Alias** `{đường.dẫn}`: trỏ vào collection mà khoá đuôi `.aliasData` nêu, không thì collection của chính nó, không thì
   collection duy nhất có đường dẫn ấy. Không đặt được thì để là alias không trỏ tới đâu: bộ đọc nêu từng cái.
5. **Thiếu tệp sáng hay tối thì từ chối.** Một collection có mode đọc là sáng mà không có mode đọc là tối (hay ngược lại),
   trong khi một collection khác của thư mục có đủ cả hai, thì cầu thoát 2 và nêu tên tệp thiếu, đặt theo tên tệp đang có
   (`Theme.Dark.tokens.json`). Mode không mang chữ sáng hay tối (như «Mode 1», tên Figma đặt cho mode đầu của mọi
   collection) không thành cặp: một collection một mode cạnh một collection hai mode không bị hỏi gì. Một tệp không nêu
   mode trong khi các tệp khác nêu thì bị từ chối; thư mục không tệp nào nêu mode thì mỗi tệp là một collection một mode.
   Hai tệp cùng giữ một mode của một collection cũng bị từ chối. Một giá trị thiếu trong tệp tối được đếm, không lấy giá
   trị sáng thay. Thư mục không có `tokens.json` lẫn tệp `.tokens.json` ở gốc hay một tầng dưới thì nói nó đã tìm ở đâu.

### Các lối đã cân

- Đọc từng tệp như tệp token rồi ghép: phải viết lại luật alias và mode của 13.1. Không chọn.
- Thiếu tệp tối thì vẫn chạy, coi collection ấy chỉ có sáng: lặng lẽ cho ứng viên một màu tối lấy từ chỗ khác. Không chọn.
- Hai collection có chung một tên mode thì phải có đủ mode của nhau (bản đầu của mục này): người soát độc lập chỉ ra rằng
  Figma đặt «Mode 1» cho mọi collection mới, nên một bản xuất thật bị từ chối oan. Chỉ cặp sáng và tối được giữ.
- Đọc tên mode từ tên tệp: tên tệp do người hay công cụ đặt, không chắc; tệp tự nói mode của nó. Không chọn.

## Consequences

- `bring-in --from <thư mục>` cho một hướng ứng viên có màu sáng và tối; `--ways` nói lối thứ hai được đọc.
- Dòng giới hạn `design-file-own-export-not-read` đóng. Còn mở: `export-folder-not-kept` (thư mục chưa giữ được có ghim ở
  sổ nguồn, lệnh ghim một tệp) và `export-folder-shape-from-pages` (cách đặt tên tệp của nhiều collection và cách ghi alias
  chéo chưa thấy ở bản xuất thật).
