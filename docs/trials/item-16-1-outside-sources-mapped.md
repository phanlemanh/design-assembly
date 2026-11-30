# Mục 16.1: chuẩn bên ngoài gắn vào quyết định chuẩn nào

Ngày 2026-11-30, theo lời chủ repo «Mở mục 16.1». Nguồn duy nhất là trang ghi lượt đọc
[how-outside-standards-settle-screen-structure.md](how-outside-standards-settle-screen-structure.md); lượt này không đọc
thêm trang nào bên ngoài. Chủ repo soát bảng dưới ở PR.

## Nguồn đã thêm

Mười nguồn ở `plugins/design-assembly/references/standard-decisions.json`, mục `sources`, mỗi nguồn có `pages` (địa chỉ
lấy từ mục «Trang đã đọc») và `read: 2026-11-30` (ngày của lượt đọc). Tám nguồn `reading: page`: `sap-fiori` (bốn
trang), `carbon` (bốn trang), `shopify-app-design`, `material-3`, `gov-uk`, `nngroup`, `atomic-design`,
`ooux` (hai trang). Hai nguồn `reading: secondary`: `garrett-elements`, vì trang ghi nói đọc qua một giáo trình mở, không
phải sách gốc, và `atlassian`, vì trang ghi nói «một phần là tóm»; nguồn loại này được ghi lại nhưng không giữ quyết định nào, bài kiểm đỏ nếu có.

**Để ngoài:** ISO 9241-110. Trang ghi lấy bảy nguyên tắc từ Wikipedia vì trang của ISO chặn máy, và đề bài 0021 gạt ứng
viên 8 (dễ học) khỏi giai đoạn này.

## Bảng gắn

Chỉ gắn khi trang ghi nói chuẩn ấy quyết đúng điều mà quyết định hỏi.

| Quyết định        | Nguồn bên ngoài thêm      | Dòng của trang ghi                                                                                                                                                                                                                                                                                                                                  | Lõi?                      |
| ----------------- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------- |
| `record-panel`    | `sap-fiori`, `material-3` | Mục 5: «Quan hệ danh sách và chi tiết là một bố cục có tên. SAP Fiori: bố cục cột linh hoạt; Material: list-detail … Phần này kho đã có (quyết định `record-panel`).»                                                                                                                                                                               | đã lõi, nay bốn nguồn     |
| `page-layouts`    | `sap-fiori`, `material-3` | Trang ghi, mục «Các chuẩn giải bài «tạo mới» thế nào», dòng 51 (mục 5): «SAP Fiori: bố cục cột linh hoạt; Material: list-detail, cùng feed và supporting pane»; cùng hai trang khuôn trang của SAP Fiori ở mục «Trang đã đọc», dòng 193 và 195 («when to use which floorplan», «floorplan overview») và trang bố cục chuẩn của Material 3, dòng 199 | **mới lõi** (1 → 3 nguồn) |
| `component-level` | `atomic-design`           | «Atomic Design có năm mức, cả năm là cách ghép các phần giao diện»: thang nguyên tử tới sinh vật mà câu hỏi của quyết định dùng                                                                                                                                                                                                                     | **mới lõi** (1 → 2 nguồn) |

Kết quả: ba quyết định có thêm nguồn; số lõi từ 40 lên 42 (`component-level`, `page-layouts`).

## Chưa gắn

- **`page-layouts` ← Shopify:** trang ghi chỉ đọc một khuôn «details» của Shopify, không đọc một bộ khuôn trang;
  bỏ ra sau lượt soát độc lập. `page-layouts` vẫn lõi nhờ SAP Fiori và Material 3.
- **Cách lưu, bản nháp, tên nút theo việc, luật biểu mẫu, đường về, điểm đến sau khi xong** (SAP Fiori, Carbon,
  Shopify, Atlassian, GOV.UK): không quyết định nào trong 80 hỏi đúng điều ấy; chúng là quyết định mới của mục 16.3.
- **`read-only-cell` ← Carbon «read-only states»:** trang ghi nói trạng thái chỉ đọc của biểu mẫu giữ cấu trúc của trạng
  thái sửa; quyết định hỏi về ô của bảng. Gần mà không cùng điều.
- **`screen-actions` ← OOUX (bảng CTA nối đối tượng với vai):** điều ấy lấy từ nguồn thứ cấp.
- **`primary-task`, `information-order` ← NN/g, GOV.UK («mỗi trang một câu hỏi»):** trang ghi không nói chuẩn nào quyết
  việc chính hay thứ tự thông tin của một màn.
- **`navigation-in-frame` ← NN/g:** NN/g nói điều hướng là phần trên màn của kiến trúc thông tin, không nói nó đặt ở đâu.
- **Carbon, GOV.UK, Atlassian, NN/g, OOUX** vì thế chưa giữ quyết định nào; chúng là nguồn ghi sẵn cho mục 16.3.

## Repo đã ghim có tụt không

Hai quyết định mới lõi rơi vào hai bậc: `component-level` (bậc linh kiện lõi) và `page-layouts` (bậc khuôn). Đo ngày
2026-11-30 trên mọi repo mẫu mà bài kiểm của plugin ghim, chạy audit của bản 0.88.0 và xét bậc nào chỉ thiếu vì hai
quyết định ấy:

| Bản ghi ghim             | Repo mẫu                                | Bậc trước | Bậc sau   | Lõi trả lời (trước → sau) |
| ------------------------ | --------------------------------------- | --------- | --------- | ------------------------- |
| 0.65.0 bốn loại          | bare                                    | không bậc | không bậc | 0/40 → 0/42               |
| 0.65.0 bốn loại          | adopted, guided, other                  | audit     | audit     | x/40 → x/42               |
| 0.68.0 đứng riêng        | no ledgers, adopted                     | audit     | audit     | x/40 → x/42               |
| 0.69.0 không dấu         | no ledger, adopted, guided, no Makefile | audit     | audit     | x/40 → x/42               |
| 0.69.0 không thương hiệu | no ledger, adopted, guided, no Makefile | audit     | audit     | x/40 → x/42               |
| 0.80.0 bảng phích        | no ledger, adopted, guided, no Makefile | audit     | audit     | x/40 → x/42               |

**Không repo mẫu nào tụt bậc.** Mọi repo dừng ở bậc «audit» vì bậc «foundations» còn thiếu; hai bậc có quyết định mới
lõi nằm cao hơn, nên chưa repo nào tới đó. Ở mọi repo, cả hai quyết định đều «no row». Điều đổi là mẫu số: «x of 40 core
decisions» thành «x of 42», và mỗi bậc chứa hai quyết định ấy thêm một dòng «no row». Repo thật đã đạt bậc linh kiện lõi
hay bậc khuôn mà chưa trả lời `component-level` hay `page-layouts` thì sẽ tụt.

Các bài kiểm so với bản cũ không ghi lại: chúng nhận đúng một phép nới có tên, ở
`plugins/design-assembly/tests/helpers/core-shift-0.88.0.mjs` (40 → 42, vì hai quyết định có thêm nguồn bên ngoài); mọi
thay đổi khác vẫn đỏ, và phép nới thôi tác dụng khi số lõi khác 42 (bài «the recordings' allowance covers the move from 40
to 42 and nothing else»).

Lời phát hành (bản 0.88.0, `references/releases.json`, khoá `note`): audit có thể đếm thêm quyết định lõi sau khi nâng
bản, nên repo có thể chấm bậc thấp hơn; repo có màn không đủ lõi khi sổ cấu trúc thiếu một cặp đối tượng × việc.
