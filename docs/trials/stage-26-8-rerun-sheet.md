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
