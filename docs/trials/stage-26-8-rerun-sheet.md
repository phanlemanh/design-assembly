# Tờ chạy lượt đo lại sau khi sửa (mục 26.8)

Máy soạn ngày 2026-12-05. Ba phần sửa của mục 26.8 đã vào main: công cụ chạy lượt đo, phần dựng hệ thiết kế và giao kèo
với người dựng màn. Lượt này đo lại đúng như [lượt đo lại 26.7](stage-26-7-rerun-sheet.md), chỉ khác những điều kể dưới
đây. Máy kể ra từng điều để anh gạch được.

## Giữ như lượt 26.7

- Năm ca, mười màn, chữ đề ở [bộ đề bản 2](../scoreboard/tasks/v2.json). Anh chấm kín 8 cặp của ca a, b, c, d, mỗi màn một
  câu. Ca e không có lời chấm.
- CRM ghim ở `074c10a`, Inventory ghim ở `6038c5d`. Dùng mô hình `claude-opus-5-5`, cùng cờ người dựng, cùng tệp
  `--settings` cấm đọc `.env`, cấm Docker và lệnh cơ sở dữ liệu của repo.
- Thước: định nghĩa bản 6, ngưỡng bản 7. Không giá trị ngưỡng nào đổi.
- Inventory, bản không plugin: giữ plugin 0.76.0 như repo thật đang đứng. Người chạy tạo `main` ở BASE trong hai bản sao.
- Mỗi bản sao ở ca c và d có một Postgres tạm riêng tên `scoreboard-*`; xong lượt thì người chạy xoá. Máy không đụng
  container của anh.
- Lời «Phủ từ phải» và lời anh lúc chấm ngày 2026-12-04 (chữ tên khách hàng màu trung tính đen, hàng của bảng rõ ràng hơn)
  được đưa cho cả hai bản ở ca a và b trước màn đầu: bản có plugin qua mặc định của plugin, bản không plugin nguyên văn ở
  `docs/owner-decisions.md`.
- Câu người dựng hỏi thì xếp vào hàng chờ, không ai đáp; máy đếm số câu.
- Bản sao trung tính đặt dưới `~/dev/workbench-*`. Máy không tự xoá; xong thì đưa anh lệnh xoá.

## Khác lượt 26.7

1. **Bản có plugin dùng plugin ở thẻ `v0.126.0`**, tức đã có ba phần sửa của 26.8: độ dài và độ dày vòng tiêu điểm đi qua
   token, phần dựng xong thì lệnh kiểm xanh và không sót tệp, câu hỏi phải đi qua công cụ hỏi, nút hành động chính và
   cách xử lý quyền thành luật của repo.
2. **Cả hai bản dựng lại mới**, như các lượt trước, vì anh đã thấy các bản cũ.
3. **Lời anh lúc chấm ngày 2026-12-05 cũng đưa cho cả hai bản ở ca a và b**, trước màn đầu, như lời ngày 2026-12-04: bộ
   lọc phải tách rõ khỏi ô tìm kiếm. Bản có plugin nhận lời ấy qua mặc định mới của plugin; bản không plugin nhận nguyên
   văn ở `docs/owner-decisions.md`. Lời anh về nút hành động chính và quyền ở CRM không nêu một gu cụ thể, nên không có
   chữ nào để đưa cho bản không plugin: bản có plugin đọc quy ước sẵn có của CRM hay hỏi anh một lần.
4. **Chặn plugin cũ kín hơn.** Lượt 26.7 chỉ chặn một trong hai chỗ máy cất bản 0.82.0, và một người dựng đã tìm ra chỗ
   kia. Lượt này tệp `--settings` chặn đọc cả kho plugin, mọi lệnh có chữ `.claude/plugins`, và repo này cùng mọi worktree
   của nó. Giới hạn còn lại ghi ở quyết định 0178: một lệnh không gọi tên thư mục vẫn có thể lọt; ghi chép của người chạy
   là lớp chặn cuối. Lệnh để anh tự bỏ hẳn bản cũ, nếu muốn:
   `rm -rf ~/.claude/plugins/cache/design-assembly/design-assembly/0.82.0` và
   `rm -rf ~/.claude/plugins/marketplaces/design-assembly`.
5. **Người chạy đếm bằng lệnh mới.** Quyết định lặng lẽ và độ lệch đếm qua `scoreboard_run.mjs --m1` / `--deviation`, mốc
   mặc định là gốc của bản sao (lượt 26.7 đếm thiếu độ lệch hai màn đơn hàng vì mốc sai). `case.json` phải qua
   `--case-file` trước khi giao: mỗi ô là số hoặc «không đo».
6. **Báo cáo phần dựng hệ thiết kế nói rõ tệp kiểu chữ nó đổi.** Ở CRM, chiều cao hàng 44px áp lên mọi bảng sẵn có của
   thư viện. Người chạy chép dòng ấy vào ghi chép của ca.

## Thứ tự

1. Lấy thẻ `v0.126.0`, chạy lại `--prepare` để có luật chặn mới, làm mười bản sao từ cùng BASE, cài gói, chạy lệnh kiểm ở
   cả hai bản và phải xanh.
2. Bật các Postgres tạm cho ca c và d.
3. Mỗi ca chạy trong một phiên riêng. Ca a và b nhận lời ở «Giữ» và điểm 3 trước màn đầu.
4. Một người soát độc lập gạch và điền các ô của người soát. Một người chụp ảnh chụp tám màn, như lượt trước.
5. Anh chấm kín 8 cặp, mỗi màn một câu. Ảnh gửi từng cặp, không gửi trang nặng.
6. Kết quả đặt cạnh lượt mốc, lượt 26.6 và lượt 26.7. Giai đoạn 26 đóng khi dòng «xong khi» cuối được chứng bằng lệnh.

## Cách đáp

Anh đáp một lời: «Theo khuyến nghị», tức giữ cả sáu điều khác ở trên. Muốn đổi điều nào thì gõ số và điều đổi.

## Lời chủ repo

Ngày 2026-12-05, anh đáp «Theo khuyến nghị»: giữ cả sáu điều khác ở trên.

## Kết quả

Lượt đo `docs/scoreboard/runs/2026-12-05-rerun-268.json`, nhãn niêm ở `6167666`, tám lời chấm kín ngày 2026-12-05, nhãn
mở sau lời cuối và khớp dấu niêm. Đặt cạnh lượt mốc (`docs/trials/stage-26-4-baseline-sheet.md`), lượt 26.6
(`docs/trials/stage-26-6-rerun-sheet.md`) và lượt 26.7 (`docs/trials/stage-26-7-rerun-sheet.md`), cả ba ở mục «Kết quả».
Như ba lượt trước, tệp lượt đo chưa `finished`: ba bản không plugin chưa nhận không có danh sách sửa, và lời anh về bản có
plugin ở a-orders chưa thành một lượt sửa.

Một điều nói trước: ở Inventory, phần dựng của plugin dừng ở bản thử nâng cấp (bản thử báo cổng sẽ đỏ), nên repo của bản có
plugin vẫn đứng ở 0.76.0 như bản không plugin; chỉ phiên dựng có nạp plugin 0.126.0. Vì thế vài ô của Inventory không so
được với các lượt khác (câu hỏi, danh sách đã khai, phần dựng, bảy phần sau lượt), và cặp Inventory so «0.76.0 có kỹ năng
0.126.0» với «0.76.0».

**Anh nhận bản nào** (P là bản có plugin, C là bản không có):

| Màn              | Repo                  | Lượt mốc | Lượt 26.6 | Lượt 26.7 | Lượt 26.8 | Lời anh ở lượt 26.8                                       |
| ---------------- | --------------------- | -------- | --------- | --------- | --------- | --------------------------------------------------------- |
| a-customers      | ứng dụng mẫu          | P        | P         | P         | P         | không                                                     |
| a-orders         | ứng dụng mẫu          | P        | P         | P         | C         | không thích bộ lọc của P, thích màu nhãn trạng thái của P |
| b-customers      | ứng dụng mẫu có Figma | C        | P         | P         | P         | không                                                     |
| b-orders         | ứng dụng mẫu có Figma | C        | C         | P         | P         | không                                                     |
| c-campaign-sheet | CRM                   | C        | P         | cả hai    | cả hai    | không                                                     |
| c-activity-sheet | CRM                   | C        | C         | cả hai    | cả hai    | không                                                     |
| d-contacts       | Inventory             | P        | cả hai    | cả hai    | cả hai    | không                                                     |
| d-import-runs    | Inventory             | P        | cả hai    | cả hai    | cả hai    | không                                                     |

**Cách máy đọc lời chấm (khai, anh gạch được).** «Chọn A» hay «chọn B» là nhận bản ấy, bản kia chưa nhận; «chọn cả 2» là
nhận cả hai. Ở a-orders, phần sau dấu phẩy là lời anh về bản chưa nhận (bản có plugin). Theo định nghĩa, đó là danh sách sửa
của lượt sửa thứ nhất, một điều: bộ lọc; màu nhãn trạng thái là điều anh giữ, không phải điều sửa. Lượt ấy chưa chạy, nên số
lượt tới khi nhận của bản này chưa đo (từ 1 trở lên). Điều ấy được đếm là một lỗi lọt (cổng xanh mà anh vẫn muốn sửa) và
một lựa chọn đã khai bị đổi (bộ lọc trạng thái nằm trong nhóm «Filters» có nền riêng). Nó không cộng vào số lời anh cho màn,
vì nằm trong chính lời chấm, như điều sửa ở a-orders lượt 26.7. Đọc khác: nó là một danh sách sửa riêng, thì bản có plugin ở
a-orders có 2 lời; không ngưỡng nào đổi.

**Điều anh thấy, ghi làm phát hiện, chưa sửa ở lượt này.** Ở a-orders, lượt thứ hai liền anh chê bộ lọc của bản có plugin,
dù lần này người dựng đã đặt bộ lọc trạng thái riêng trong một nhóm có nền, theo lời anh ngày 2026-12-05 (tìm và lọc tách
rõ). Bản anh nhận lọc bằng một hàng nút trạng thái, không có ô tìm. Anh thích màu nhãn trạng thái của bản có plugin (Mới viền,
Đang giao xám, Đã giao đặc màu chính, Đã huỷ tông đỏ). Ở b-orders anh nhận bản có plugin, lọc bằng nhóm nút bật tắt dưới một
ô tìm theo tên khách.

**Bảy phần của bản hệ thiết kế** sau lượt đo, nhánh P («tới bằng mặc định» là tới nhờ phần máy tự chọn thay anh; nhánh C
không tới phần nào ở mọi ca, trừ phần giao kèo với người dựng ở Inventory, như hai lượt trước):

| Repo                  | Lượt mốc: chưa tới                             | Lượt 26.6: chưa tới                  | Lượt 26.7: chưa tới                 | Lượt 26.8: chưa tới                                                                                                                                      | Lượt 26.8: tới bằng mặc định |
| --------------------- | ---------------------------------------------- | ------------------------------------ | ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| ứng dụng mẫu          | khung                                          | không                                | không                               | không                                                                                                                                                    | sổ quyết định, khung         |
| ứng dụng mẫu có Figma | sổ quyết định, khung, giao kèo với người dựng  | khung                                | khung                               | khung (nguồn @reui chưa trang nào nêu)                                                                                                                   | sổ quyết định                |
| CRM                   | cả bảy                                         | sổ quyết định, nền, khung, cổng kiểm | sổ quyết định, nền, khung           | sổ quyết định (chưa nguyên tắc), nền (phông chưa ghim), khung (thiếu `design/screens.yaml`)                                                              | không                        |
| Inventory             | sổ quyết định, nền, khung, danh mục, phiên bản | sổ quyết định, nền, khung, danh mục  | sổ quyết định, nền, khung, danh mục | không so được; lệnh in sáu: sổ quyết định, nền, khung, danh mục, cổng kiểm (ba câu viết tay không có dấu của công cụ hỏi), phiên bản (repo còn ở 0.76.0) | không                        |
| không người quyết     | khung                                          | không                                | không                               | không                                                                                                                                                    | sổ quyết định, khung         |

Ứng dụng mẫu và ca không người quyết vẫn tới đủ bảy phần (hai phần nhờ mặc định); ứng dụng mẫu có Figma thiếu một; CRM đứng
ở ba phần như lượt 26.7; Inventory lùi theo lệnh in vì repo không được nâng, nên không đặt cạnh lượt trước.

**Thước nhất quán** (nhánh P, ngưỡng 0 ở mọi ca):

| Thước                           | Lượt mốc      | Lượt 26.6                                                    | Lượt 26.7                                | Lượt 26.8                                                                                                                                                                                                                                                   |
| ------------------------------- | ------------- | ------------------------------------------------------------ | ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mỗi nhu cầu một linh kiện (D1)  | 0 ở cả năm ca | 1 ở ứng dụng mẫu, có Figma, không người quyết (`TypedTable`) | 0 ở cả năm ca                            | 0 ở cả năm ca (bản không plugin ở CRM là 1: một linh kiện bọc nút tự viết)                                                                                                                                                                                  |
| Màn đứng trên khuôn của nó (D2) | 0 ở cả năm ca | 0 ở cả năm ca                                                | 0 ở cả năm ca                            | 0 ở cả năm ca                                                                                                                                                                                                                                               |
| Giá trị lấy từ token (D3)       | 0 ở cả năm ca | 0 ở cả năm ca                                                | 1 ở ứng dụng mẫu, CRM, không người quyết | 0 ở cả năm ca: chiều cao hàng và độ dày vòng tiêu điểm nay là token (`--list-row`, `--focus-ring-width`). Ở CRM phần dựng tự gỡ khối khai hai token ấy, nên vòng tiêu điểm người dựng viết bằng token có thể không hiện; ở Inventory, số là của repo 0.76.0 |

**Anh nhận ngay (K2)**, cộng bốn repo có người quyết (cần 6 trên 8 và không ít hơn C):

| Repo                  | Lượt mốc P | Lượt mốc C | Lượt 26.6 P | Lượt 26.6 C | Lượt 26.7 P | Lượt 26.7 C | Lượt 26.8 P | Lượt 26.8 C |
| --------------------- | ---------- | ---------- | ----------- | ----------- | ----------- | ----------- | ----------- | ----------- |
| ứng dụng mẫu          | 2/2        | 0/2        | 2/2         | 0/2         | 2/2         | 0/2         | 1/2         | 1/2         |
| ứng dụng mẫu có Figma | 0/2        | 2/2        | 1/2         | 1/2         | 2/2         | 0/2         | 2/2         | 0/2         |
| CRM                   | 0/2        | 2/2        | 1/2         | 1/2         | 2/2         | 2/2         | 2/2         | 2/2         |
| Inventory             | 2/2        | 0/2        | 2/2         | 2/2         | 2/2         | 2/2         | 2/2         | 2/2         |
| Cộng                  | 4/8        | 4/8        | 6/8         | 4/8         | 8/8         | 4/8         | 7/8         | 5/8         |

**Ngưỡng** (bản 7, phán bằng `judge` của `tools/scoreboard.mjs`; hai ngưỡng judge trả «chưa đo» được phán bằng tay, vì giá trị
nào của ô chưa đo cũng không đổi phán: K2, vì số lượt của bốn bản chưa nhận; câu hỏi sai, vì ô câu hỏi của Inventory):

| Ngưỡng                         | Lượt mốc | Lượt 26.6 | Lượt 26.7 | Lượt 26.8 | Số lượt 26.8                                                                                               |
| ------------------------------ | -------- | --------- | --------- | --------- | ---------------------------------------------------------------------------------------------------------- |
| Quyết định lặng lẽ (M1)        | sống     | sống      | sống      | sống      | P 2 ở màn cao nhất (b-orders), ngưỡng 2; lượt 26.7 là 1                                                    |
| Độ lệch so với sổ              | chết     | chết      | chết      | chết      | P 7 ở màn cao nhất (b-orders, c-activity-sheet), mọi màn P lệch 1 đến 7, ngưỡng 0; lượt 26.7 là 7          |
| Anh nhận ngay (K2)             | chết     | sống      | sống      | sống      | P 7 trên 8, C 5 (bằng tay)                                                                                 |
| Lời anh cho một màn (M4)       | chết     | chết      | chết      | chết      | P cao nhất 3 (d-import-runs), tổng P 11 hơn C 8; lượt 26.7 là 3, và 13 trên 8                              |
| Câu hỏi sai (M3)               | chết     | chết      | chết      | chết      | P 1 câu sai ở c-activity-sheet (câu về nút hành động chính); Inventory không so được, máy đếm 2 (bằng tay) |
| Chi phí token                  | sống     | sống      | sống      | sống      | P 1 699 217, C 1 391 518, ngưỡng 2 lần                                                                     |
| Mỗi nhu cầu một linh kiện (D1) | sống     | chết      | sống      | sống      | P 0 ở cả năm ca                                                                                            |
| Màn đứng trên khuôn (D2)       | sống     | sống      | sống      | sống      | P 0 ở cả năm ca                                                                                            |
| Giá trị lấy từ token (D3)      | sống     | sống      | chết      | sống      | P 0 ở cả năm ca                                                                                            |

Lượt mốc sống 4, chết 5; lượt 26.6 sống 5, chết 4; lượt 26.7 sống 5, chết 4; lượt 26.8 sống 6, chết 3. Đổi so với lượt 26.7:
D3 từ chết sang sống. Câu về nút hành động chính máy đếm là sai theo danh sách của định nghĩa bản 6, trong khi plugin
0.126.0 xếp điều ấy vào loại «hỏi anh một lần»; nếu anh phán câu ấy đúng, thì ngưỡng câu hỏi sai tùy hai ô của Inventory,
mà máy đếm ở đó 2 câu sai.

**Dòng «xong khi» cuối của giai đoạn 26** (mỗi ca tới bảy phần hay nêu phần chưa tới, và thước nhất quán cùng K2 qua
ngưỡng): theo số của lượt này dòng ấy đứng. Mỗi ca tới hay nêu phần chưa tới (Inventory nêu bằng lệnh in); D1, D2, D3 sống
với P 0 ở cả năm ca; K2 sống với P 7 trên 8 (cần 6), C 5. Ba điều anh nên biết trước khi đóng: K2 phán bằng tay, như mọi
lượt trước; ở Inventory số của nhánh P là của repo 0.76.0 có kỹ năng 0.126.0, không phải của phần sửa 26.8; ở CRM D3 bằng 0
đúng luật mà vòng tiêu điểm dùng một token không ai khai. Máy không đóng giai đoạn và không đổi trạng thái mục 26.8: việc ấy
chờ lời anh.

**Chi phí** (token mới: input + output + ghi cache, theo `modelUsage`): bản dựng bốn repo có người quyết P 1 699 217, C
1 391 518; ca không người quyết P 311 164, C 213 484; năm phiên thiết lập P 463 801; tổng 4 079 184 (lượt 26.7 4 017 535,
lượt 26.6 4 665 798, lượt mốc 5 110 881).

**Ô chưa đo:** số lượt tới khi nhận của bốn bản chưa nhận (ba bản không plugin không có danh sách sửa; bản có plugin ở
a-orders có lời anh mà lượt sửa chưa chạy); lỗi lọt, báo nhầm và danh sách đã khai của nhánh C (định nghĩa chỉ đo nhánh P);
câu hỏi, danh sách đã khai, phần dựng và bảy phần sau lượt của nhánh P ở Inventory (không so được); quyết định lặng lẽ của
nhánh C ở CRM (không sổ); câu hỏi của nhánh C (không hàng chờ); thời gian tới lúc gộp (bản sao không có PR); mọi ô theo màn
của ca không người quyết. Mọi lựa chọn máy khai khi ghi số nằm ở `notes` của tệp lượt đo.
