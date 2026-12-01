# Mục 17.1: repo do người dẫn dựng tới bậc nền

Ngày 2026-12-01, plugin 0.100.0 (nhánh `claude/item-17-1-foundations-asked`). Dòng «xong khi» thứ nhất của giai đoạn 17: repo
do hướng dẫn của plugin dựng tới bậc nền khi bốn quyết định kiểu chữ, màu trạng thái, chuyển động và chế độ chủ đề đã là
lõi.

## Lệnh và kết quả

Trên một bản sao của kho này lấy bằng `git archive HEAD` (cùng công cụ của nhánh, và `node_modules` của kho để lint chạy được),
chạy `audit.mjs --json`, rồi người dẫn `apply.mjs --target <bản sao>` với bản thiết kế của kho, rồi `audit.mjs --json` lần nữa.

| Lúc                | Số lõi | Bậc foundations | typeface | motion | theme-modes | status-tone |
| ------------------ | ------ | --------------- | -------- | ------ | ----------- | ----------- |
| Trước khi chạy lại | 71     | missing         | held     | no-row | no-row      | no-row      |
| Sau khi chạy lại   | 71     | claimed         | held     | held   | held        | held        |

Trước khi chạy lại, bậc foundations thiếu đúng ba hàng mới (`motion`, `theme-modes`, `status-tone`); sau đó không còn nhu
cầu nào thiếu. Bản thiết kế của kho này chưa có khoá `motion` và `theme_modes`, và người dẫn chỉ viết hàng từ một câu trả lời
có người nói và ngày nói. Trên bản sao, hai khoá được thêm với giá trị của sàn và `answered` ghi
«trial answer, not the owner», ngày 2026-12-01: đó là câu trả lời thử trên một bản sao bỏ đi, không phải lời chủ repo. Lời của
chủ repo về `color-roles-status` (giữ sàn) đã có sẵn trong bản thiết kế của kho, nên hàng `status-tone` được viết từ đó.

Cổng của bản sao sau khi chạy lại đỏ một dòng: `design-exports`, vì các tệp xuất phải được viết lại sau khi sổ quyết định
đổi (`make design-exports`), việc mọi lần chạy lại người dẫn đều có.

Bài kiểm `tests/test-foundations-asked.mjs` giữ cùng điều trên một repo mẫu đứng trên sàn: bốn hàng có, cổng xanh, bậc
foundations không còn `missing`, bốn quyết định ở trạng thái giữ.

## Điều chưa làm

Kho này chưa chạy lại người dẫn: lần chạy trên bản sao còn đổi `design/tokens.json` (38 dòng) và `design/theme.json`, nằm
ngoài mục này. Việc ấy chờ lời chủ repo cùng lần duyệt số lõi.
