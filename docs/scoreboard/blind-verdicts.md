# Cách chấm kín và tờ điểm của một lượt đo

Theo [đề bài 0022](../../wiki/specs/0022-the-scoreboard-does-the-plugin-stop-the-guessing.md), luật đo 2 và tiêu chí 6.
Lệnh: `tools/scoreboard_run.mjs` (bài kiểm `tools/scoreboard_run_test.mjs`), giữ bởi `make scoreboard-check`.

## Dựng

1. Chuẩn bị hai bản sao theo `copies` của bộ đề ([tasks/v1.json](tasks/v1.json)): nhánh P giữ phần của plugin, nhánh C gỡ.
2. Mỗi màn, theo thứ tự `order`, một phiên mới trên mỗi nhánh nhận đúng chữ của
   `node tools/scoreboard_run.mjs --prompt <màn>`: cùng một văn bản cho hai nhánh. Phiên dựng không thấy nhánh kia.
3. Ghi dải commit `BASE..HEAD` của mỗi bản dựng và token mới của phiên dựng.

## Đo

- M1 và độ lệch: `node tools/scoreboard_count.mjs m1` trên bản sao đứng ở `HEAD` của dải; nhánh C đo thêm với
  `--ledgers` là bản sao nhánh P. Phần người soát (ô cấu trúc, điều người dựng tự khai) do một người soát độc lập đếm từ
  danh sách người dựng khai và mã của màn.
- M3: `node tools/scoreboard_count.mjs m3` với ba bản dựng của nhánh P theo thứ tự. Nhánh C không có danh sách chờ:
  «chưa đo» kèm lý do ấy.

## Niêm phong nhãn, trước lời chấm đầu tiên

1. `node tools/scoreboard_run.mjs --labels pending,create,edit` bốc ngẫu nhiên, cho từng màn, bản nào đứng dưới nhãn A và
   bản nào dưới nhãn B, kèm một chuỗi muối. Bốc một lần; bảng nhãn để ở thư mục nháp của phiên chạy, một bản sao ở thư mục ghi
   chú chung của các phiên, không vào kho. Bốc lại cho tới khi vừa ý không đổi được lời chấm, vì chủ repo chấm từng bản mà
   không biết nhánh.
2. Tệp lượt đo `runs/<id>.json` ghi `labels_hash` (dấu của bảng), không có `labels`, không có lời chấm; commit và đẩy.
   Commit ấy là `labels_sealed_in`; nó phải được đẩy lên kho chung và mang ngày không muộn hơn lời chấm đầu tiên, không thì
   `make scoreboard-check` đỏ. Dấu chỉ mạnh bằng lần đẩy ấy.
3. Chỉ sau đó chủ repo mới thấy các cặp màn.

## Chấm

- Mỗi màn, chủ repo thấy hai bản dưới nhãn A và B: ảnh chụp cùng các trạng thái, cùng bề rộng; tên tệp chỉ mang tên màn
  và nhãn.
- Câu hỏi cho mỗi màn: «Màn <tên>: anh nhận A, B, cả hai hay không cái nào? Cái chưa nhận thì cần sửa gì?».
- Mỗi lời chấm ghi nguyên văn kèm ngày và câu hỏi nó đáp. Lời đi qua phiên điều phối, chép nguyên văn; kênh ấy chưa chống
  được giả (câu hỏi mở 4), và tệp lượt đo nói thẳng điều đó.
- M2 của một bản: 0 nếu được nhận ngay. Chưa nhận thì danh sách sửa của chủ repo là một lượt; một phiên mới của nhánh ấy
  sửa, rồi trình lại dưới cùng nhãn; đếm tới khi nhận, tối đa ba lượt; chưa nhận sau ba lượt ghi 4.
- Lỗi lọt: mỗi điều trong danh sách sửa trên một bản dựng mà cổng của nhánh P xanh. Báo động giả: mỗi dòng đỏ của cổng trên
  một bản chủ repo nhận.

## Mở nhãn và phán

1. Sau lời chấm cuối, bảng nhãn vào tệp lượt đo (`labels`); `make scoreboard-check` đỏ nếu bảng không khớp dấu đã niêm.
2. Mỗi ô của mỗi nhánh mỗi màn là một số hay `{"not_measured": "<lý do>"}`; ô trống là đỏ.
3. Ngưỡng đã chốt phán sống hay chết; ngưỡng còn đề xuất không phán. Tệp ghi dấu của mỗi ngưỡng đã phán (`judged`).
4. Xong thì `finished: true`: từ đó tệp không được viết lại; lượt sau là một tệp mới, và
   `node tools/scoreboard_run.mjs --trend` thêm một dòng.

## Tệp lượt đo

| Trường                                                                           | Là gì                                                                                                                                                |
| -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`, `day`                                                                      | tên và ngày của lượt đo                                                                                                                              |
| `plugin_version`, `task_set_version`, `definition_version`, `thresholds_version` | các bản nó được đo theo                                                                                                                              |
| `labels_hash`, `labels_sealed_in`, `labels`                                      | dấu của bảng nhãn, commit niêm phong nó, và bảng nhãn khi đã mở                                                                                      |
| `screens[]`                                                                      | mỗi màn: `id`, `order`, và ô của nhánh `P` và `C` (M1, M1-machine, M1-reviewer, deviation, M2, M3, escapes, false-alarms, new-tokens, time-to-merge) |
| `verdicts[]`                                                                     | mỗi lời chấm, theo thứ tự được nói: `screen`, `label`, `accepted` (nhận hay chưa), `words`, `on`, `question`                                         |
| `judged[]`, `results[]`                                                          | dấu của từng ngưỡng đã phán, và chữ sống hay chết kèm số                                                                                             |
| `finished`                                                                       | `true` khi lượt đo xong                                                                                                                              |
