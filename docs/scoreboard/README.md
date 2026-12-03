# Tờ điểm

Hệ đo của [đề bài 0022](../../wiki/specs/0022-the-scoreboard-does-the-plugin-stop-the-guessing.md): plugin có thật giúp
Claude Code bớt đoán khi dựng màn, và giúp chủ repo nhận màn mà không phải sửa, hay không. Hệ đo sống ở kho này; không
phép kiểm nào của nó vào cổng của một repo dùng plugin.

| Tệp                 | Là gì                                                                                                                                                                                                             |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `definition.json`   | Bản 3: bốn chỉ số then chốt (M2 và M4 là hai số chính), độ lệch, ba chỉ số chẩn đoán và hai thước canh; mỗi thứ một danh sách đóng của thứ được đếm, và các ô nó ghi                                              |
| `thresholds.json`   | Bản 4: sáu ngưỡng, mỗi ngưỡng «proposed» (số của máy) hay «settled» (lời chủ repo nguyên văn, ngày, câu hỏi); năm ngưỡng bản 3 nguyên vẹn ở `superseded`                                                          |
| `tasks/v1.json`     | Bộ đề bản 1: ba màn (danh sách, tạo mới, sửa) trên đối tượng mẫu Item, cùng chữ cho hai nhánh, và cách chuẩn bị hai bản sao                                                                                       |
| `cases/v1.json`     | Bộ ca của giai đoạn 26: năm repo (ba repo bỏ đi, CRM và Inventory chỉ đọc), mỗi ca một giá trị trên sáu trục, cùng các khoảng chưa phủ; `make cases-check` (`tools/cases.mjs`) giữ hình và đếm cặp giá trị đã phủ |
| `blind-verdicts.md` | Cách dựng, đo, niêm phong nhãn, chấm kín và mở nhãn; hình của tệp lượt đo `runs/<id>.json`                                                                                                                        |
| `versions.json`     | Dấu (sha256 của nội dung) của từng số bản của định nghĩa, ngưỡng và bộ đề                                                                                                                                         |

Luật, giữ bởi `make scoreboard-check` (`tools/scoreboard.mjs`, bài kiểm `tools/scoreboard_test.mjs`):

- Đổi định nghĩa hay ngưỡng mà không lên số bản và ghi dấu mới vào `versions.json` thì đỏ.
- Ngưỡng «proposed» không phán: lượt đo in «chưa chốt» cạnh nó, không in sống hay chết.
- Ngưỡng «settled» phải có lời chủ repo nguyên văn, ngày và câu hỏi lời ấy đáp. Máy không viết lời ấy.
- Ngưỡng đã được dùng để phán một lượt đo thì không sửa tại chỗ: bản cũ sang `superseded` kèm ngày và lý do.

## Bản sao và cách đo bản 2, bản 3

`tools/scoreboard_copies.mjs`, gọi qua `tools/scoreboard_run.mjs` (`--prepare`, `--snapshot`, `--remove`), dựng hai bản sao
của một lượt đo trong hai thư mục tên trung tính ngay dưới `~/dev/`, chụp sổ lúc mỗi bản dựng bắt đầu, và chép các câu người
dựng hỏi vào hồ sơ lượt đo trước khi gỡ bản sao. Lượt đo ghi `"method_version": 2` thì `make scoreboard-check` giữ thêm: chấm
từng màn có «cả hai» và «không cái nào», số M1 xong và được niêm cùng nhãn, và trường `asked`. Lượt đo ghi
`"method_version": 3` đo theo định nghĩa bản 3 và giữ thêm: các ô của định nghĩa bản 3, độ lệch trước và sau khi gạch được
niêm cùng nhãn, và lời mức repo ở `repository_words`. Cách làm từng bước: [blind-verdicts.md](blind-verdicts.md).

## Lệnh đếm

`tools/scoreboard_count.mjs` (bài kiểm `tools/scoreboard_count_test.mjs`) đọc một bản dựng như một dải commit
`BASE..HEAD` của bản sao, và đọc sổ ở bản sao như nó đứng cuối bản dựng (sau khi cổng chạy): bản sao phải đứng ở HEAD của dải,
không thì `m1` từ chối (trừ khi sổ đọc từ bản sao khác bằng `--ledgers`):

```bash
node tools/scoreboard_count.mjs m1 --repo <bản sao> --range <BASE>..<HEAD> [--ledgers <bản sao nhánh P>]
node tools/scoreboard_count.mjs m3 --repo <bản sao> --definition <2|3> --build list=<BASE>..<HEAD> --build create=<BASE>..<HEAD>
```

- **M1, máy đếm ba loại:** giá trị viết thẳng (khi có `design/tokens.json`), linh kiện sổ không có (khi có
  `design/component-registry.json`), trạng thái trang hành vi không kể (khi có `design/behaviors.md`). Thiếu sổ thì loại ấy
  ghi «không so», không ghi 0. Mỗi chỗ đếm có tệp và dòng.
- **M1, người soát đếm hai loại:** ô cấu trúc không có dòng sổ, và điều người dựng tự khai là chọn không nguồn. Ở định
  nghĩa bản 3 chỉ còn ô cấu trúc không dòng sổ mà không được khai hay hỏi, và người soát gạch mọi chỗ có trong danh sách
  đã khai.
- **Độ lệch:** chạy `m1` trên bản dựng của nhánh C với `--ledgers` là bản sao của nhánh P.
- **M3:** câu bản dựng thêm vào `design/waiting/` và dòng sổ quyết định bản dựng làm thành «chưa xác nhận», tính cho màn ấy;
  câu gọi tên một màn được đo tính cho màn đó; câu đã chờ từ trước, không gọi tên màn nào, là câu ở mức repo, không tính
  cho màn nào. Với `--definition 3`, câu mang item `screens:…` cũng là câu ở mức repo, kể cả khi một bản dựng hỏi nó.
