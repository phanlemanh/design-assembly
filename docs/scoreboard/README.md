# Tờ điểm

Hệ đo của [đề bài 0022](../../wiki/specs/0022-the-scoreboard-does-the-plugin-stop-the-guessing.md): plugin có thật giúp
Claude Code bớt đoán khi dựng màn, và giúp chủ repo nhận màn mà không phải sửa, hay không. Hệ đo sống ở kho này; không
phép kiểm nào của nó vào cổng của một repo dùng plugin.

| Tệp               | Là gì                                                                                                             |
| ----------------- | ----------------------------------------------------------------------------------------------------------------- |
| `definition.json` | Ba chỉ số then chốt, độ lệch, hai chỉ số chẩn đoán và hai thước canh; mỗi thứ một danh sách đóng của thứ được đếm |
| `thresholds.json` | Năm ngưỡng, mỗi ngưỡng «proposed» (số của máy) hay «settled» (lời chủ repo nguyên văn, ngày, câu hỏi)             |
| `versions.json`   | Dấu (sha256 của nội dung) của từng số bản của hai tệp trên                                                        |

Luật, giữ bởi `make scoreboard-check` (`tools/scoreboard.mjs`, bài kiểm `tools/scoreboard_test.mjs`):

- Đổi định nghĩa hay ngưỡng mà không lên số bản và ghi dấu mới vào `versions.json` thì đỏ.
- Ngưỡng «proposed» không phán: lượt đo in «chưa chốt» cạnh nó, không in sống hay chết.
- Ngưỡng «settled» phải có lời chủ repo nguyên văn, ngày và câu hỏi lời ấy đáp. Máy không viết lời ấy.
- Ngưỡng đã được dùng để phán một lượt đo thì không sửa tại chỗ: bản cũ sang `superseded` kèm ngày và lý do.
