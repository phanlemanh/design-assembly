# Tờ chốt thước đo bản 3 và ngưỡng bản 4 (mục 22.4)

Máy soạn ngày 2026-12-03, trước khi có số đo nào của lượt đo ba. Nguồn: mục «Thước đo mới» của đề bài
[0024](../../wiki/specs/0024-decide-and-declare-and-learn-from-verdicts.md), anh đã duyệt đề bài ấy (1a đến 10a) nhưng chưa
chốt ngưỡng nào. Ngưỡng hôm nay nằm ở [thresholds.json](../scoreboard/thresholds.json), bản 3.

Lượt đo ba chạy ở mục 26.4, trên bộ năm ca ([tờ bảng ca](stage-26-case-sheet.md)), không chỉ trên ba màn của ứng dụng mẫu.
Vì thế mọi ngưỡng dưới đây nói theo phần của số màn, không theo «2 trên 3». Thước nhất quán của giai đoạn 26 là một
tờ chốt riêng ở 26.4.

Mỗi ngưỡng cho đúng một chữ, **sống** hay **chết**, như anh đã chốt ở câu 6a của tờ giai đoạn 20. Nhánh P là bản dựng có
plugin, nhánh C là bản dựng không có plugin.

## Tám câu

**1. Định nghĩa bản 3.** Khuyến nghị: **1a**. Hai số chính là M2 (anh nhận ngay) và M4 (số lời anh phải nói cho một màn),
đúng mục tiêu «anh xuất hiện ít nhất».

- 1a. Như đề bài 0024 viết:
  - M2 giữ như bản 2.
  - M4 mới đếm lời anh nói cho một màn: lời chấm, câu anh đã đáp, câu còn chờ, danh sách sửa. Câu mức repo ghi riêng.
  - Độ lệch: người soát gạch ở cả hai nhánh.
  - M1 chỉ đếm điều máy không khai.
  - M3 chia câu đúng (khó hoàn tác, hay hai nguồn mâu thuẫn) và câu sai.
- 1b. Như 1a, nhưng giữ M1 bản 2: đếm cả điều đã khai.

**2. M2, anh nhận ngay.** Khuyến nghị: **2a**. Bằng C vẫn sống, vì ở lượt hai C chỉ thắng P nhờ một sở thích chưa ai ghi;
nay sở thích ấy thành dòng sổ.

- 2a. P được nhận ngay ở ít nhất hai phần ba số màn, và không ít hơn C.
- 2b. P ít nhất hai phần ba và nhiều hơn C (như bản 3).
- 2c. P được nhận ngay mọi màn.

**3. M4, lời anh phải nói cho một màn.** Khuyến nghị: **3a**.

- 3a. Mỗi màn của P không quá 2 lời, và tổng của P không quá tổng của C.
- 3b. Mỗi màn của P đúng 1 lời, tức chỉ lời chấm.
- 3c. Chỉ cần tổng của P không quá tổng của C.

**4. Độ lệch so với điều đã quyết.** Khuyến nghị: **4a**. «Tuân thủ tuyệt đối» nghĩa là P không lệch.

- 4a. P bằng 0 ở mọi màn, sau khi người soát gạch. C được ghi cạnh, không phán.
- 4b. P không quá một nửa C, sau khi gạch (như bản 3).

**5. M1, quyết định lặng lẽ (chỉ điều máy không khai).** Khuyến nghị: **5a**.

- 5a. P không quá 2 ở mọi màn.
- 5b. P bằng 0 ở mọi màn.
- 5c. P không quá 5 ở mọi màn (như bản 3).

**6. M3, câu hỏi trước khi dựng.** Khuyến nghị: **6a**. Câu đúng là câu nên hỏi; chỉ câu sai mới làm anh tốn công.

- 6a. P không có câu sai nào ở mọi màn. Ngưỡng này thay ngưỡng «câu hỏi giảm» của bản 3.
- 6b. Như 6a, và giữ thêm ngưỡng «câu hỏi giảm».

**7. Token của bản dựng.** Khuyến nghị: **7a**. Ngưỡng này đo plugin có làm người dùng tốn gấp bội không. Nó không phải trần
token của phiên làm việc, thứ anh đã bỏ.

- 7a. Giữ: P không quá gấp đôi C.
- 7b. Bỏ ngưỡng này; chỉ ghi số.

**8. Lời mức repo trước lượt đo ba.** Khuyến nghị: **8a**.

- 8a. Trước màn đầu, phiên đo hỏi anh các câu mức repo khó hoàn tác (cách bày màn), và đưa lời chê của lượt hai làm dòng
  luật. P nhận lời qua sổ, bằng lệnh của plugin. C nhận cùng lời ấy, nguyên văn, ở một trang chữ trong bản sao. Các lời
  này ghi riêng, không tính cho màn nào.
- 8b. Chỉ nhánh P nhận lời, qua sổ.
- 8c. Không đưa gì, như lượt hai.

## Cách đáp

Một lời cho cả tờ: «Theo khuyến nghị», tức 1a đến 8a. Muốn đổi câu nào thì gõ số và chữ, ví dụ «Theo khuyến nghị, trừ 5b».
Máy ghi lời anh nguyên văn vào `thresholds.json` (bản 4) và `definition.json` (bản 3), kèm dấu bản ở `versions.json`.
