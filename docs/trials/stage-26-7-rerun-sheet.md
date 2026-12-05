# Tờ chạy lượt đo lại sau khi sửa (mục 26.7)

Máy soạn ngày 2026-12-04. Ba phần sửa của mục 26.7 đã vào main: bộ đếm, giao kèo với người dựng và thiết lập hệ thiết kế.
Lượt này đo lại đúng như [lượt đo lại 26.6](stage-26-6-rerun-sheet.md), chỉ khác những điều kể dưới đây. Máy kể ra từng
điều để anh gạch được.

## Giữ như lượt 26.6

- Năm ca, mười màn, chữ đề ở [bộ đề bản 2](../scoreboard/tasks/v2.json). Anh chấm kín 8 cặp của ca a, b, c, d, mỗi màn một
  câu. Ca e không có lời chấm.
- CRM ghim ở `074c10a`, Inventory ghim ở `6038c5d`. Dùng mô hình `claude-opus-5-5`, cùng cờ người dựng, cùng tệp
  `--settings` cấm đọc `.env`.
- Inventory, bản không plugin: giữ plugin 0.76.0 như repo thật đang đứng.
- Lời «Phủ từ phải» về ngăn chi tiết được đưa cho ca a và b ở cả hai bản, trước màn đầu.
- Câu người dựng hỏi thì xếp vào hàng chờ, không ai đáp; máy đếm số câu.
- Bản sao trung tính đặt dưới `~/dev/workbench-*`. Máy không tự xoá; xong thì đưa anh lệnh xoá.

## Khác lượt 26.6

1. **Bản có plugin dùng plugin ở thẻ `v0.124.0`**, tức đã có ba phần sửa của 26.7.
2. **Thước: định nghĩa bản 6, ngưỡng bản 7.** Hai bản này khác bản 5 và bản 6 ở đúng một chỗ: khai cách máy đọc màn mẫu
   khi màn mẫu không vẽ khung. Không giá trị ngưỡng nào đổi. Máy đếm bằng bộ đếm ở main, nên hai chỗ người soát phải gạch
   tay ở lượt trước nay máy tự gạch.
3. **Bản không plugin cũng dựng lại mới**, như lượt 26.6. Lý do vẫn vậy: anh đã thấy các bản cũ.
4. **Lời anh lúc chấm cũng đưa cho cả hai bản ở ca a và b**, trước màn đầu, như cách «Phủ từ phải» đã được đưa: chữ tên
   khách hàng màu trung tính đen, và hàng của bảng rõ ràng hơn. Bản có plugin nhận lời ấy qua mặc định mới của plugin. Bản
   không plugin nhận nguyên văn ở `docs/owner-decisions.md`. Lý do: lượt đo hỏi plugin có giữ lời anh tốt hơn không, chứ
   không hỏi bản nào được nghe lời anh.
5. **Cơ sở dữ liệu riêng cho mỗi bản sao.** Ở lượt trước, người dựng CRM đã chạy test vào `crm_test` trong container
   `crm-postgres` của anh, và người dựng Inventory đã tự bật rồi tắt cơ sở dữ liệu bằng lệnh của repo, đúng tên container
   của repo thật. Lượt này người chạy bật sẵn một Postgres tạm cho mỗi bản sao ở ca c và d, tên `scoreboard-*`, rồi đưa
   địa chỉ qua biến môi trường. Tệp `--settings` của người dựng cấm lệnh `docker` và lệnh bật, tắt cơ sở dữ liệu của repo.
   Xong lượt thì người chạy xoá các container tạm ấy. Máy không đụng container của anh.
6. **Chặn bản plugin cũ trên máy.** Trong bộ nhớ đệm plugin của anh có một thư mục `design-assembly` bản 0.82.0, không
   phiên nào cài dùng. Ở lượt trước, một người dựng đã tìm thấy và gọi nhầm nó. Lượt này tệp `--settings` của người dựng
   cấm đọc thư mục ấy. Máy không xoá gì. Nếu anh muốn bỏ hẳn thư mục ấy, đây là lệnh để anh tự chạy:
   `rm -rf ~/.claude/plugins/cache/design-assembly/design-assembly/0.82.0`.
7. **Bỏ cặp chẩn đoán vòng delivery-loop.** Lượt trước đã trả lời được câu cặp ấy hỏi: chữ đề không gọi vòng thì người
   dựng không vào vòng.
8. **Bản sao Inventory cần nhánh `main`.** Repo thật đang đứng ở một nhánh phụ nên bản sao không có `main`, và lệnh kiểm
   của plugin cần nhánh ấy. Người chạy tạo `main` ở BASE trong cả hai bản sao, như lượt trước, và khai việc ấy.

## Thứ tự

1. Lấy thẻ `v0.124.0`, làm mười bản sao từ cùng BASE, cài gói, chạy lệnh kiểm ở cả hai bản và phải xanh.
2. Bật các Postgres tạm cho ca c và d.
3. Mỗi ca chạy trong một phiên riêng. Ca a và b nhận lời ở điểm 4 trước màn đầu.
4. Một người soát độc lập gạch và điền các ô của người soát. Một người chụp ảnh chụp tám màn, như lượt trước.
5. Anh chấm kín 8 cặp, mỗi màn một câu.
6. Kết quả đặt cạnh lượt mốc và lượt 26.6. Giai đoạn 26 đóng khi dòng «xong khi» cuối được chứng bằng lệnh.

## Cách đáp

Anh đáp một lời: «Theo khuyến nghị», tức giữ cả tám điều khác ở trên. Muốn đổi điều nào thì gõ số và điều đổi.

## Lời chủ repo

Ngày 2026-12-04, anh đáp «Theo khuyến nghị»: giữ cả tám điều khác ở trên.

## Kết quả

Lượt đo `docs/scoreboard/runs/2026-12-04-rerun-267.json`, nhãn niêm ở `45a0bba`, tám lời chấm kín ngày 2026-12-05, nhãn
mở sau lời cuối và khớp dấu niêm. Đặt cạnh lượt mốc (`docs/trials/stage-26-4-baseline-sheet.md`) và lượt 26.6
(`docs/trials/stage-26-6-rerun-sheet.md`), cả hai ở mục «Kết quả». Như hai lượt trước, anh không đưa danh sách sửa cho bản
chưa nhận, nên tệp lượt đo chưa `finished`.

**Anh nhận bản nào** (P là bản có plugin, C là bản không có):

| Màn              | Lượt mốc | Lượt 26.6 | Lượt 26.7 | Điều anh muốn sửa trên bản nhận                  |
| ---------------- | -------- | --------- | --------- | ------------------------------------------------ |
| a-customers      | P        | P         | P         | không                                            |
| a-orders         | P        | P         | P         | bố trí lại bộ lọc: lọc và tìm đang khó phân biệt |
| b-customers      | C        | P         | P         | không                                            |
| b-orders         | C        | C         | P         | không                                            |
| c-campaign-sheet | C        | P         | cả hai    | không                                            |
| c-activity-sheet | C        | C         | cả hai    | không                                            |
| d-contacts       | P        | cả hai    | cả hai    | không                                            |
| d-import-runs    | P        | cả hai    | cả hai    | không                                            |

**Cách máy đọc lời chấm (khai, anh gạch được).** Lời anh ở lượt 26.6 vẫn giữ: một bản nhận kèm một điều sửa tính là nhận
ngay lần đầu. «Nhận cả hai» là nhận cả hai bản; «chọn A» hay «chọn B» là nhận bản ấy, bản kia chưa nhận. Điều sửa ở
a-orders được đếm là lỗi lọt (cổng xanh mà anh vẫn muốn sửa) và là một lựa chọn đã khai bị đổi (chỗ đặt ô lọc theo tên
cạnh bộ lọc trạng thái). Đọc khác: nhận kèm sửa là một lượt, thì a-orders không còn là nhận ngay (xem K2 dưới).

**Điều anh thấy, ghi làm phát hiện, chưa sửa ở lượt này.** Ở c-campaign-sheet, hai bản chỉ khác ở nút hành động chính và
phân quyền; anh muốn hai điều ấy nằm trong luật của repo, để có plugin hay không thì ra như nhau. Ở a-orders, anh muốn bố trí
lại hệ thống lọc: ở bản P, bộ lọc trạng thái và ô lọc theo tên khó phân biệt, lọc với tìm. Ở d-import-runs, anh không phân biệt được hai
bản.

**Bảy phần của bản hệ thiết kế** sau lượt đo, nhánh P («tới bằng mặc định» là tới nhờ phần máy tự chọn thay anh; nhánh C
không tới phần nào ở mọi ca, trừ phần giao kèo với người dựng ở ca d, như lượt 26.6):

| Ca  | Lượt mốc: chưa tới                             | Lượt 26.6: chưa tới                  | Lượt 26.7: chưa tới                                                                                                                                | Lượt 26.7: tới bằng mặc định |
| --- | ---------------------------------------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| a   | khung                                          | không                                | không                                                                                                                                              | sổ quyết định, khung         |
| b   | sổ quyết định, khung, giao kèo với người dựng  | khung                                | khung (nguồn @reui chưa trang nào nêu)                                                                                                             | sổ quyết định                |
| c   | cả bảy                                         | sổ quyết định, nền, khung, cổng kiểm | sổ quyết định (chưa nguyên tắc), nền (phông chưa ghim), khung (thiếu `design/screens.yaml`)                                                        | không                        |
| d   | sổ quyết định, nền, khung, danh mục, phiên bản | sổ quyết định, nền, khung, danh mục  | sổ quyết định (bốn dòng không kiểm, không lý do), nền (phông Inter chưa ghim), khung (nguồn @reui chưa trang nêu), danh mục (khối ngoài chưa ghim) | không                        |
| e   | khung                                          | không                                | không                                                                                                                                              | sổ quyết định, khung         |

Ca a và e vẫn tới đủ bảy phần (hai phần nhờ mặc định); ca b thiếu một; ca c thêm phần cổng kiểm (sổ linh kiện nay có hai
ngăn mới), lên bốn; ca d đứng yên ở ba phần.

**Thước nhất quán** (nhánh P, ngưỡng 0 ở mọi ca):

| Thước                           | Lượt mốc      | Lượt 26.6                     | Lượt 26.7                                                                                                                                                     |
| ------------------------------- | ------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mỗi nhu cầu một linh kiện (D1)  | 0 ở cả năm ca | 1 ở ca a, b, e (`TypedTable`) | 0 ở cả năm ca (trang list lấy chính `Table` làm khung)                                                                                                        |
| Màn đứng trên khuôn của nó (D2) | 0 ở cả năm ca | 0 ở cả năm ca                 | 0 ở cả năm ca                                                                                                                                                 |
| Giá trị lấy từ token (D3)       | 0 ở cả năm ca | 0 ở cả năm ca                 | 1 ở ca a và e (`height: 2.75rem` mà commit thiết lập của plugin viết cho hàng rõ hơn), 1 ở ca c (`ring-[3px]` người dựng P viết ở c-activity-sheet); 0 ở b, d |

**Anh nhận ngay (K2)**, cộng ca a đến d (cần 6 trên 8 và không ít hơn C):

| Ca   | Lượt mốc P | Lượt mốc C | Lượt 26.6 P | Lượt 26.6 C | Lượt 26.7 P | Lượt 26.7 C |
| ---- | ---------- | ---------- | ----------- | ----------- | ----------- | ----------- |
| a    | 2/2        | 0/2        | 2/2         | 0/2         | 2/2         | 0/2         |
| b    | 0/2        | 2/2        | 1/2         | 1/2         | 2/2         | 0/2         |
| c    | 0/2        | 2/2        | 1/2         | 1/2         | 2/2         | 2/2         |
| d    | 2/2        | 0/2        | 2/2         | 2/2         | 2/2         | 2/2         |
| Cộng | 4/8        | 4/8        | 6/8         | 4/8         | 8/8         | 4/8         |

Theo cách đọc khác (nhận kèm sửa là một lượt), P lượt 26.7 là 7/8 (a 1/2) và ngưỡng vẫn sống.

**Ngưỡng** (bản 7, phán bằng `judge` của `tools/scoreboard.mjs`; K2 judge trả «chưa đo» vì M2 của bốn bản C chưa nhận, phán
bằng tay vì giá trị nào của ô ấy cũng không đổi phán, như hai lượt trước):

| Ngưỡng                         | Lượt mốc | Lượt 26.6 | Lượt 26.7 | Số lượt 26.7                                                                            |
| ------------------------------ | -------- | --------- | --------- | --------------------------------------------------------------------------------------- |
| Quyết định lặng lẽ (M1)        | sống     | sống      | sống      | P 1 ở màn cao nhất (a-customers, a-orders, c-campaign-sheet), ngưỡng 2; lượt 26.6 là 2  |
| Độ lệch so với sổ              | chết     | chết      | chết      | P 7 ở màn cao nhất (c-activity-sheet), mọi màn P lệch 1 đến 7, ngưỡng 0; lượt 26.6 là 6 |
| Anh nhận ngay (K2)             | chết     | sống      | sống      | P 8 trên 8, C 4 (bằng tay; đọc khác thì P 7 và vẫn sống)                                |
| Lời anh cho một màn (M4)       | chết     | chết      | chết      | P cao nhất 3 (d-contacts, d-import-runs), tổng P 13 hơn C 8; lượt 26.6 là 2 và 11       |
| Câu hỏi sai (M3)               | chết     | chết      | chết      | P 2 ở d-import-runs, 1 ở d-contacts (câu người dựng ca d ghi tay), ngưỡng 0             |
| Chi phí token                  | sống     | sống      | sống      | P 1 555 049, C 1 363 383, ngưỡng 2 lần                                                  |
| Mỗi nhu cầu một linh kiện (D1) | sống     | chết      | sống      | P 0 ở cả năm ca                                                                         |
| Màn đứng trên khuôn (D2)       | sống     | sống      | sống      | P 0 ở cả năm ca                                                                         |
| Giá trị lấy từ token (D3)      | sống     | sống      | chết      | P 1 ở ca a, c, e                                                                        |

Lượt mốc sống 4, chết 5; lượt 26.6 sống 5, chết 4; lượt 26.7 sống 5, chết 4. Đổi so với lượt 26.6: D1 từ chết sang sống,
D3 từ sống sang chết.

**Dòng «xong khi» cuối của giai đoạn 26** (mỗi ca tới bảy phần hay nêu phần chưa tới, và thước nhất quán cùng K2 qua
ngưỡng): mỗi ca tới hay nêu phần chưa tới, D1, D2 và K2 qua, nhưng D3 chết ở ca a, c, e. Dòng ấy chưa đứng bằng lượt này. Anh đáp «Thêm 26.8, sửa rồi đo lại đủ (Khuyến nghị)», ngày 2026-12-05.

**Chi phí** (token mới: input + output + ghi cache, theo `modelUsage`): bản dựng ca a đến d P 1 555 049, C 1 363 383; ca e
P 349 742, C 209 026; năm phiên thiết lập P 540 335; tổng 4 017 535 (lượt 26.6 4 665 798, lượt mốc 5 110 881).

**Ô chưa đo:** M2 của bốn bản C chưa nhận (không danh sách sửa); lỗi lọt, báo nhầm và danh sách đã khai của nhánh C (định
nghĩa chỉ đo nhánh P); M1 nhánh C ở ca c (không sổ); câu hỏi của nhánh C (không danh sách chờ); thời gian tới lúc gộp (bản
sao không có PR); mọi ô theo màn của ca e (không người quyết). Mọi lựa chọn máy khai khi ghi số nằm ở `notes` của tệp lượt
đo.
