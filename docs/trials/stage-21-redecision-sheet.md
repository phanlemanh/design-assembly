# Tờ quyết lại giai đoạn 21 đến 23, sau lượt đo đầu

Máy soạn ngày 2026-12-02, sau khi giai đoạn 20 đóng (PR 247, thẻ v0.111.0). Quyết định
[0158](../../wiki/decisions/0158-the-next-plan-prove-and-trim.md) nói: lượt đo đầu cho «chết» thì chủ repo quyết lại
giai đoạn 21 đến 23 trước khi làm mục nào. Lượt đo nằm ở
[docs/scoreboard/runs/2026-12-02-first.json](../scoreboard/runs/2026-12-02-first.json).

## Lượt đo đầu nói gì

Ba màn (danh sách, thêm, sửa), mỗi màn dựng hai lần trên plugin 0.110.0: nhánh P có plugin, nhánh C không.

| Ngưỡng                          | Số                                 | Kết quả |
| ------------------------------- | ---------------------------------- | ------- |
| Quyết định lặng lẽ, mỗi màn ≤ 5 | P: 6, 18, 11                       | chết    |
| Độ lệch P ≤ ½ C                 | P 7, C 11 (0,64 lần)               | chết    |
| Nhận ngay, P hơn C              | anh nhận ngay cả sáu bản: P 3, C 3 | chết    |
| Câu hỏi màn cuối ≤ ½ màn đầu    | P: 3, 4, 5 (tăng, không giảm)      | chết    |
| Token P ≤ 2 lần C               | P 432 nghìn, C 359 nghìn (1,2 lần) | sống    |

Ba chỗ plugin hụt, theo số:

1. **Ô cấu trúc không có dòng sổ.** Gần hết quyết định lặng lẽ của P (6, 17, 10) là chỗ người dựng tự chọn cách bày màn mà
   sổ không có dòng nào nói; máy chỉ bắt được 0, 1, 1.
2. **Câu hỏi không được dùng lại.** Mỗi màn sau hỏi nhiều hơn màn trước; lời đáp ở mức repo chưa thay được câu hỏi ở mức màn.
3. **Cổng báo sai.** Cổng structure-first của P đỏ ở cả ba bản, chờ anh về cách bày, trong khi anh nhận cả ba.

Và một điều về thước: anh nhận cả sáu bản ngay, nên thước «nhận ngay» chưa phân biệt được hai nhánh trên ba màn đơn giản này.

Giai đoạn 20 tốn khoảng 3,74 triệu token mới, ước 1,6 triệu; lượt đo riêng khoảng 1,76 triệu (dựng 0,79; dò môi trường 0,23).

## Ba câu

**1. Hướng đi tiếp.** Khuyến nghị: **1a**. Đo trên repo thật hay dựng kênh lời đáp chưa có nghĩa khi plugin chưa bớt đoán
trên ba màn mẫu; sửa đúng ba chỗ hụt rồi đo lại trên cùng bộ đề thì biết sửa có ăn không.

- 1a. Giai đoạn 21 mới «Bớt đoán thật»: một đề bài cho ba chỗ hụt ở trên (anh duyệt đề bài), dựng theo đề bài, rồi lượt đo
  hai trên cùng bộ đề bản 1 và cùng năm ngưỡng. Giai đoạn 21 đến 23 cũ (repo thật, kênh lời đáp, ngừng báo sai) dời sau
  lượt đo hai và được quyết lại theo số của nó. Đóng băng tính năng và quy tắc gộp sáu điều giữ nguyên.
- 1b. Giữ giai đoạn 21 đến 23 như đã duyệt; lượt đo hai ở mục 23.4 như cũ.
- 1c. Dừng kế hoạch ở đây; không mở việc nào tới khi anh nêu hướng mới.

**2. Cách đo ở lượt đo hai.** Khuyến nghị: **2a**. Lượt đầu lộ bốn chỗ lỏng của cách đo; ngưỡng thì không đổi, vì đổi ngưỡng
sau khi thấy số là bỏ chính lý do có ngưỡng.

- 2a. Sửa bốn chỗ lỏng, năm ngưỡng giữ nguyên: hỏi chấm từng màn và có lựa chọn «cả hai» (lần này nút hỏi buộc chọn A hay B);
  đo độ lệch theo sổ ở đầu từng bản dựng; máy đếm và người soát gạch xong trước khi niêm nhãn; dựng ở thư mục được tin cậy
  ngay từ đầu (lần này dò môi trường tốn 0,23 triệu). Giữ lại các câu người dựng hỏi để đọc sau (lần này chúng mất cùng
  bản sao, chỉ còn số đếm).
- 2b. Sửa như 2a, và xem lại năm ngưỡng trước lượt hai.

**3. Trần token của giai đoạn mới.** Khuyến nghị: **3a**. Phần sửa ước 0,6 đến 0,8 triệu; lượt đo hai ước 1,1 đến 1,3 triệu
khi không còn phải dò môi trường.

- 3a. Trần 2,0 triệu cho cả giai đoạn, lượt đo hai trong đó tối đa 1,3 triệu; mỗi mục một phiên chạy mới để lúc chờ anh
  không nạp lại ngữ cảnh lớn.
- 3b. Trần 2,5 triệu.
- 3c. Trần 1,5 triệu; lượt đo hai chỉ hai màn nếu thiếu.

## Cách đáp

Một lời cho cả tờ: «Theo khuyến nghị» (1a, 2a, 3a). Hay đổi câu nào thì gõ số và chữ, ví dụ «Theo khuyến nghị, trừ 3b».
Chọn 1a thì máy viết quyết định và kế hoạch mới cho anh duyệt trước khi làm; chọn 1c thì máy ghi lại và dừng.

## Lời chủ repo

«Theo khuyến nghị», ngày 2026-12-02, đáp câu «Ba câu của tờ quyết lại 21–23: theo khuyến nghị?»: 1a, 2a, 3a. Máy viết
kế hoạch mới theo đó ([quyết định 0159](../../wiki/decisions/0159-after-the-first-run-the-plugin-stops-guessing-first.md)); chủ repo duyệt cùng ngày: «Duyệt kế hoạch», đáp câu «Duyệt kế hoạch mới, giai đoạn 21 «Bớt đoán thật»?».
