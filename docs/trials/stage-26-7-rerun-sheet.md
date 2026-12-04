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
