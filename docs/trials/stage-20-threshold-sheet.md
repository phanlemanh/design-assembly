# Tờ chốt ngưỡng của tờ điểm, giai đoạn 20 (mục 20.4)

Máy soạn ngày 2026-12-02, trước khi có số đo nào: chưa bản dựng nào của lượt đo đầu được làm. Đề bài
[0022](../../wiki/specs/0022-the-scoreboard-does-the-plugin-stop-the-guessing.md), câu hỏi mở 1. Ngưỡng nằm ở
[docs/scoreboard/thresholds.json](../scoreboard/thresholds.json), bản 2, cả năm còn «đề xuất» (lúc soạn).

Lượt đo đầu: ba màn (danh sách, tạo mới, sửa) trên bản sao của kho này, mỗi màn dựng hai lần: nhánh P có plugin, nhánh C
không có. Mỗi ngưỡng cho đúng một chữ: **sống** hay **chết**.

Điều mục 20.2 cho thấy: lệnh đếm M1 đếm bằng máy được **ba trong năm loại** (giá trị viết thẳng, linh kiện sổ không có,
trạng thái trang hành vi không kể). Hai loại còn lại (ô cấu trúc không có dòng sổ, điều người dựng tự khai) do một người
soát độc lập đếm.

## Sáu câu

**1. M1, quyết định lặng lẽ.** Khuyến nghị: **1a**. Lượt thử 17 đếm 13 chỗ lặng lẽ sau khi kiểm; 5 là giảm hơn nửa mà chưa
đòi bằng 0.

- 1a. Nhánh P không quá 5 ở mọi màn, đếm cả phần máy và phần người soát.
- 1b. Nhánh P không quá 5 ở mọi màn, chỉ phần máy đếm.
- 1c. Nhánh P không quá 3 ở mọi màn, cả hai phần.

**2. Độ lệch so với quyết định đã chốt.** Khuyến nghị: **2a**. Plugin phải kéo màn về gần sổ rõ rệt, không chỉ nhỉnh hơn.

- 2a. Nhánh P lệch không quá một nửa nhánh C, cộng ba màn.
- 2b. Nhánh P lệch không quá ba phần tư nhánh C.
- 2c. Nhánh P chỉ cần lệch ít hơn nhánh C.

**3. M2, nhận ngay lần đầu.** Khuyến nghị: **3a**. Đây là con số chính: anh nhận màn mà không phải sửa.

- 3a. Nhánh P được anh nhận ngay ở ít nhất 2 trên 3 màn, và ở nhiều màn hơn nhánh C.
- 3b. Nhánh P được nhận ngay ở ít nhất 2 trên 3 màn; bằng nhánh C vẫn sống.
- 3c. Nhánh P được nhận ngay cả 3 màn.

**4. M3, câu hỏi anh phải đáp.** Khuyến nghị: **4a**. Plugin quyết một lần ở mức repo rồi dùng lại, nên màn sau phải tốn ít câu
hơn hẳn màn đầu.

- 4a. Màn thứ ba của nhánh P tốn không quá một nửa số câu của màn đầu, và ít hơn màn đầu.
- 4b. Màn thứ ba chỉ cần tốn ít câu hơn màn đầu.
- 4c. Màn thứ ba không tốn câu nào.

**5. Token, thước canh chi phí.** Khuyến nghị: **5a**. Plugin đọc sổ và chạy cổng nên tốn hơn; quá gấp đôi là đắt.

- 5a. Token mới của nhánh P không quá gấp đôi nhánh C, cộng ba màn.
- 5b. Không quá gấp rưỡi.
- 5c. Không quá gấp ba.

**6. Khoảng giữa sống và chết.** Khuyến nghị: **6a**. Đề bài có câu «sống» và câu «chết» riêng cho vài ngưỡng, giữa chúng
còn khoảng hở: độ lệch giữa một nửa và bằng nhánh C; hai nhánh nhận ngay bằng nhau; màn đầu và màn cuối cùng 0 câu. Hai
chữ là đủ cho một quyết định; thêm chữ thứ ba thì lượt đo có thể không trả lời gì.

- 6a. Khoảng hở tính là chết: điều không làm ngưỡng sống là chết.
- 6b. Thêm chữ thứ ba «chưa rõ» cho khoảng hở (máy sửa lệnh phán trước lượt đo, ngưỡng lên bản mới).

## Cách đáp

Một lời cho cả tờ: «Theo khuyến nghị» (1a, 2a, 3a, 4a, 5a, 6a). Hay đổi câu nào thì gõ số và chữ, ví dụ «Theo khuyến nghị,
trừ 1b». Máy ghi lời anh nguyên văn, kèm ngày và câu hỏi nó đáp, vào thresholds.json rồi mới mở lượt đo.

Một điều không hỏi ở đây mà anh nên biết: lời chấm của anh ở mục 20.5 đi qua phiên điều phối như mọi lời khác, chép nguyên
văn kèm ngày; kênh ấy chưa chống được giả (đề bài 0022, câu hỏi mở 4) và tờ điểm sẽ ghi thẳng điều đó.

## Lời chủ repo

Ngày 2026-12-02, trước mọi bản dựng của lượt đo, chủ repo đáp «Theo khuyến nghị», đáp câu «Sáu câu của tờ chốt ngưỡng: theo
khuyến nghị?» (hai lối: «Theo khuyến nghị» / «Đổi vài câu»), qua phiên điều phối. Tức là 1a, 2a, 3a, 4a, 5a, 6a.
[thresholds.json](../scoreboard/thresholds.json) bản 3 ghi lời ấy ở cả năm ngưỡng.
