# Tờ chạy lượt đo lại trên bộ ca (mục 26.6)

Máy soạn ngày 2026-12-04, sau khi bốn đề bài sửa (0026 đến 0029) đã vào main, trước khi dựng bản sao nào. Lượt này đo lại
đúng như [lượt đo mốc](stage-26-4-baseline-sheet.md): cùng năm ca, cùng hai màn mỗi ca và cùng chữ đề, cùng thước, cùng
cách dựng. Chỉ những điều dưới đây khác. Máy khai từng điều, anh gạch được.

## Giữ như lượt mốc

- Năm ca, mười màn, chữ đề ở [bộ đề bản 2](../scoreboard/tasks/v2.json). Anh chấm kín 8 cặp ở ứng dụng mẫu (ca a), ứng
  dụng mẫu có tệp Figma (ca b), CRM (ca c) và Inventory (ca d). Ca không người (ca e) không có lời chấm.
- Thước: [định nghĩa bản 5](../scoreboard/definition.json), [ngưỡng bản 6](../scoreboard/thresholds.json), cách đo bản 3.
  Bản 5 là bản 4 thêm hai điều về ô cấu trúc (dưới «Khai sau lời anh»); ngưỡng bản 6 giữ đúng số của bản 5. Ngưỡng không
  đổi sau khi đã có số.
- CRM ghim ở `074c10a`, Inventory ghim ở `6038c5d`, như lượt mốc. Mô hình `claude-opus-5-5`, cùng cờ người dựng, cùng
  tệp `--settings` cấm đọc `.env`, cùng cách tắt plugin khác ở CRM và Inventory (mục 9 đến 13 của tờ mốc).
- Inventory, bản không plugin: giữ plugin 0.76.0 như repo đang đứng, nên cặp ở Inventory so «lên đời hay đứng yên».
- Câu người dựng hỏi thì xếp chờ, không ai đáp; máy đếm.
- Bản sao trung tính dưới `~/dev/workbench-*`; máy không tự xoá, đưa anh lệnh xoá khi xong.

## Khác lượt mốc

1. **Bản có plugin dùng plugin ở thẻ `v0.122.0`**, tức có cả bốn đề bài sửa.
2. **Bản không plugin cũng dựng lại mới**, không dùng lại bản của lượt mốc. Lý do: anh đã thấy bản cũ nên chấm không còn
   kín; dựng cùng ngày, cùng mô hình thì hai bản chỉ khác nhau ở plugin. Mười bản sao của lượt mốc vẫn giữ tới khi so xong.
3. **Ngăn chi tiết ở ứng dụng mẫu và ứng dụng mẫu có Figma.** Thêm lời anh đáp ở tờ 26.5, ngày 2026-12-04: «Phủ từ phải»,
   tức ngăn trượt từ cạnh phải, phủ lên danh sách, danh sách mờ phía sau. Bản có plugin nhận qua sổ (dòng xem một bản ghi
   là `dialog`, khuôn `record-sheet`, ghi với ngày anh nói). Bản không plugin nhận nguyên văn ở `docs/owner-decisions.md`.
   Commit trước màn đầu, ở cả hai bản.
4. **Một cặp chẩn đoán ở Inventory với vòng delivery-loop bật.** Mười cặp được đo vẫn dựng với vòng tắt như lượt mốc. Cặp
   thêm dựng màn `d-contacts` với vòng bật ở cả hai bản, không ai đáp; máy ghi vòng dừng ở đâu và vì sao. Cặp này không
   vào số nào được phán, không vào tờ chấm của anh.
5. **Bộ đếm mới đã vào main** (PR 280): người soát gạch tay ở lượt mốc nay máy gạch. Máy đã đếm lại lượt mốc bằng bộ đếm
   mới, không có phán nào đổi (tệp `stage-26-6-baseline-recount.md`). Lượt này đếm bằng đúng bộ ấy.

## Một câu chờ anh

**Ô cấu trúc không có dòng trong sổ, tính vào đâu?** Khi người dựng tự đặt một điều cấu trúc mà sổ chưa có dòng nào (ví
dụ tự chọn cách mở một bản ghi khi anh chưa nói), lượt mốc để riêng điều ấy làm số chẩn đoán, không vào số nào được phán.

- 21a. **Khuyến nghị.** Tính là một quyết định lặng lẽ: người dựng tự quyết một điều chưa ai quyết, mà chưa khai. Máy đếm
  lại lượt mốc theo cách này để hai lượt cùng một bộ đếm.
- 21b. Tính vào độ lệch: làm khác điều anh đã quyết.
- 21c. Để riêng như lượt mốc, không phán.

Câu này cần đáp trước khi máy tính số của lượt đo lại; việc dựng chạy song song, không chờ.

## Thứ tự

1. Thẻ `v0.122.0`, mười bản sao từ cùng BASE như lượt mốc, cài gói, lệnh kiểm xanh ở hai bản.
2. Mỗi ca một phiên chạy riêng, đúng các bước của lượt mốc. Ca a và b nhận lời ở điểm 3 trước màn đầu.
3. Một người soát độc lập gạch và điền ô của người soát, như lượt mốc.
4. Anh chấm kín 8 cặp, mỗi màn một câu như lượt mốc: «Màn …: anh nhận A, B, cả hai hay không cái nào? Cái chưa nhận thì
   cần sửa gì?».
5. Kết quả nối vào tờ điểm của cả năm ca, đặt cạnh lượt mốc: mỗi ca tới được bảy phần của bản hệ thiết kế hay nêu phần
   nào chưa tới; thước nhất quán và tiêu chí anh nhận ngay so với ngưỡng đã chốt.

## Cách đáp

Một lời: «Theo khuyến nghị», tức 21a và năm điều khác ở trên. Muốn đổi thì gõ số và điều đổi.

## Lời chủ repo

2026-12-04, trong cuộc trò chuyện, sau bản tóm tắt bối cảnh: «Theo khuyến nghị». Tức 21a (ô cấu trúc không có dòng trong
sổ tính là một quyết định lặng lẽ, lượt mốc đếm lại theo cùng cách) và năm điều khác ở trên.

## Khai sau lời anh, anh gạch được

- Ở ca a, b, e repo không có `ontology/actions.yaml`, nên máy không biết màn nào làm việc gì với đối tượng nào; máy đoán:
  đối tượng nào màn mới hiện thì màn ấy là chỗ xem đối tượng đó.
- Ô cấu trúc mà bản dựng làm khác một dòng sổ đã có (ví dụ dòng nói mở bản ghi bằng hộp thoại mà bản dựng mở tấm bên phải,
  hay ngược lại) máy tính vào độ lệch, vì đó là làm khác điều anh đã quyết. Máy chỉ đọc hộp thoại hay tấm, như phép kiểm
  của plugin.

## Bản sao

Ghi chú của lượt ở `~/dev/scoreboard-notes/2026-12-04-rerun` (mỗi ca `case-<ca>/copies.json` nói thư mục nào là bản
nào); cặp chẩn đoán ở `~/dev/scoreboard-notes/2026-12-04-rerun-diag`, tệp `--settings` của nó để vòng delivery-loop,
acceptance-gate và superpowers bật. Plugin của bản có plugin lấy từ thẻ `v0.122.0`.
