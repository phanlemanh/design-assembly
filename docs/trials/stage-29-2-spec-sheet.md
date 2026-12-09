# Tờ duyệt đề bài «Lệch là đi khác điều đã quyết, và lời đáp của chủ repo được thực hiện» (mục 29.2)

Máy soạn ngày 2026-12-08, theo kết quả của mục 29.1 ([tờ 29.1](stage-29-1-deviations.md)). Đề bài đầy đủ:
[0033](../../wiki/specs/0033-a-deviation-goes-against-what-is-decided-and-an-answer-is-carried-out.md).

## Đề bài nói gì, nói gọn

Kế hoạch giao ba đường, viết trước khi có số. Số của 29.1 nói:

- **Thiếu dòng (287 điều lệch).** Người dựng đã khai trước khi dựng: 102 trong 124 dòng loại này của nhánh P đã nằm trong
  danh sách đã khai, và danh sách ấy đã là đề xuất anh gạch lúc chấm. Chúng vẫn bị đếm vì thước độ lệch đếm mọi phần một
  màn tự đặt tên. Luật của plugin có hai vế: phần vẽ riêng của một màn ở lại màn ấy (được phép), còn điều hai màn cùng
  làm thì là một phần chung, không phải hai bản chép (bị cấm). Thước đếm cả hai như nhau. Vế một không thiếu dòng nào để
  anh quyết: cái sai là cách đếm. Vế hai thì người dựng đã phạm thật: cùng một khung báo lỗi (`Notice`) chép lại ở màn
  thứ hai của cùng ca, ở năm ca, và một ô ngày (`DateValue`) ở một ca. Đề bài sửa thước cho đếm đúng hai vế, không đặt
  thêm tên nào trước anh.
- **Đọc không tới (37).** Cả 37 ở nhánh C, nhánh không có sổ. Nhánh P không có dòng nào: tờ đề bài dựng màn và trang
  luật đã đưa các dòng ấy tới người dựng. Không dựng gì.
- **Chọn khác (6).** Chỉ ở lượt mốc, và yếu. Bề mặt của ngăn hồ sơ đã có phép kiểm giữ. Không thêm cổng.

Đề bài dựng hai việc ở mục 29.4:

- **A. Thước độ lệch không đếm phần riêng của màn, vẫn đếm bản chép**, kể cả gốc của màn. Thứ phần ấy vẽ vẫn bị đọc như
  hôm nay, nên ngăn hồ sơ tự dựng của nhánh C vẫn bị đếm một lần mỗi màn, khung tự dựng vẫn bị đếm. Thước M1 không đổi.
  Ước: độ lệch của P từ lượt 26.6 còn 16 dòng thay cho 102 (6 bản chép, 10 ở hai chỗ trống), trên 16 trong 24 lượt dựng
  màn. 13 tên người dựng tự đặt mà không khai cũng rời độ lệch; chỉ M1 còn bắt chúng.
- **B. Lời đáp của anh được thực hiện.** Anh đáp một giá trị cho một lựa chọn của bản thiết kế (ví dụ mức tiếp cận AAA):
  lệnh ghi giá trị ấy và áp lại, không hỏi lại anh. Anh bác, hay đáp bằng chữ: lệnh ghi như hôm nay, và kiểm định thôi coi
  dòng ấy là đã đáp cho tới khi kho thôi giữ điều anh bác; trang trạng thái nói thẳng điều ấy. Thấy hai lần ở bốn lượt đo:
  lời anh về màu nguồn (26.6, ca b) và «Phủ từ phải» (26.7, ca b), cả hai được ghi mà không đổi gì.

## Đề bài đọc kế hoạch thế nào

Duyệt đề bài là nhận cách đọc này; commit ghi lời duyệt sửa kế hoạch cho khớp.

- Đường một («điều khai thành đề xuất chủ repo gạch») đọc là đã có: danh sách đã khai bày cho anh lúc chấm. Việc còn lại
  là thước. Hai chỗ trống lặp lại thật (trạng thái «đang mở một hồ sơ», liên kết sang trang khác của Next.js) là câu 2.
- Dòng «xong khi» đầu của giai đoạn 31 nói «cùng định nghĩa bản 6 và ngưỡng bản 7», và mục 31.2 nói «cùng thước». Theo
  1a cả hai đọc bản 7 và bản 8. Không ngưỡng nào đổi số; ô «số trước khi gạch» giữ nghĩa cũ, nên vẫn so được với bốn lượt
  đo giai đoạn 26.
- Phần không làm có dòng gác ở giai đoạn 30, mỗi dòng nói khi nào mở lại.

## Điều đổi với anh

- Không thêm câu nào cho anh lúc dựng màn. Một giá trị anh đã đáp không bị hỏi lại.
- Thước độ lệch đổi cách đếm (bản 7); ngưỡng không đổi.
- Lệnh ghi lời đáp (`decide`) ghi ra ngoài chỗ câu hỏi nằm: vào bản thiết kế, rồi áp lại, và thêm một mục ghi chú phát
  hành. Không lời nào được ghi thay anh.
- Cổng màu gốc đổi (M11). Màu viết vào tệp kiểu không phải màu anh gõ mà là màu đã giải cho đủ tương phản (ở kho này:
  anh chọn `#0246ff`, tệp kiểu viết `oklch(0.51 0.274 263.68)`). Nên cổng nhận màu gốc khi nó đúng bằng màu chính công cụ
  giải từ giá trị anh đáp, và chỉ khi nhánh không đổi gì khác của phép giải mà anh không đáp (như phần màu khi rê chuột);
  sửa tay thì vẫn đỏ. Dòng sổ giữ tên anh sau khi hướng dẫn chạy lại. Còn một câu cho màu viết ra, chỉ khi anh chưa từng
  đáp màu nguồn hay chỉ đáp trước bản 0.133.0, khi lời đáp chưa ghi giá trị (màu đọc từ tệp thiết kế, hay đề xuất anh chưa xác nhận).
- Repo đã cài, khi nâng bản, dòng anh đã bác mà kho còn giữ giá trị cũ sẽ hiện là «bị bác» và bậc có thể tụt: đúng sự
  thật, nhưng anh sẽ thấy.
- Đổi một phép kiểm của công cụ repo chép về và chữ hợp đồng cho nó (M11), nên lên phiên bản plugin; repo đã cài nhận
  khi nâng bản. Không đổi hợp đồng nào khác (trừ khi anh chọn 2b, 4b hay 4c).

## Điều máy chọn khi soạn, anh gạch được

Duyệt 1a là duyệt M2 đến M4 (chúng cắt một thước chặn); duyệt 3a là duyệt M11 (nó đổi một phép kiểm của công cụ repo chép về).

- **M1.** Loại của 29.1 dùng như máy đã đọc; số «sẽ đổi bao nhiêu» là ước, số thật ở lượt đo cuối.
- **M2.** «Phần riêng của màn» là tên màn tự định nghĩa, không vẽ ở tệp khởi động ứng dụng hay khung, và không phải bản
  chép. Bản chép là tên lượt chạy đã định nghĩa ở tệp của một màn khác cùng ca, cùng lượt, rồi màn này định nghĩa lại: vẫn
  đếm ở màn chép.
- **M3.** Đó là một lần gạch của máy (luật L15), chỉ ở độ lệch; M1 vẫn đếm khi người dựng không khai.
- **M4.** Định nghĩa bản 7, ngưỡng bản 8 chỉ để trỏ sang nó.
- **M5.** Đường hai không dựng gì.
- **M6.** Đường ba không thêm cổng; gác, mở lại khi một lượt đo thấy người dựng đọc một dòng đã chốt rồi dựng khác ở chỗ
  không phép kiểm nào giữ.
- **M7.** Chỉ thực hiện một lời đáp đúng là một giá trị của lựa chọn (màu viết chữ thường); chữ không bao giờ được đọc
  thành giá trị.
- **M8.** Trạng thái «bị bác» của kiểm định giữ tới khi dòng không còn là dòng đã bị bác.
- **M9.** Bài kiểm mới ở tệp mới; bốn tệp mã đã đứng đúng trần độ dài, nên phần sửa ở mỗi tệp tách ra tệp mới.
- **M10.** Dòng sổ về cách mở hồ sơ cạnh danh sách (`record-panel`) nói «cạnh danh sách» sau lời «Phủ từ phải» là do hai
  lỗi thiết lập đã sửa ở mục 26.7 và 26.8, không do phần «hướng dẫn viết lại dòng đã đáp».
- **M11.** Cổng màu gốc (`owner-calls`) nhận một nhánh đổi màu gốc khi dòng sổ màu nguồn mang một lời anh còn đứng,
  «giữ» hay một màu `#rrggbb`; mọi đầu vào khác của phép giải mà nhánh đổi cũng là lời anh trên nhánh (như mức AAA), còn lại bằng nhánh
  gốc; và màu gốc viết ra đúng bằng màu chính công cụ giải ra. Cổng tự tính lại, không ghi lời nào thay anh. Khi thực
  hiện một giá trị, ghi chú của dòng nói giá trị mới, nên tên anh còn trên dòng sau khi hướng dẫn chạy. Lối cũ (một câu
  hỏi về màu gốc anh «giữ») vẫn nhận như hôm nay.

## Bốn câu

1. **Thước độ lệch có đếm phần một màn tự đặt tên, ghép từ linh kiện có trong sổ?** Khuyến nghị **1a**, không đếm phần
   riêng, vẫn đếm bản chép sang màn thứ hai (luật của plugin cho phép cái đầu, cấm cái sau; M1 vẫn bắt khi không khai).
   Sai nếu anh coi một tên một màn tự đặt, dù chỉ dùng ở màn ấy, là đi khác điều anh đã quyết. 1b giữ như hôm nay; 1c mỗi
   tên đã khai thành một đề xuất cho anh (khoảng bốn tên mỗi màn).
2. **Hai chỗ trống lặp lại có nơi trong sổ ngay?** Khuyến nghị **2a**, gác sang giai đoạn 30 (cả hai cần đổi hợp đồng,
   không cái nào là người dựng đi khác điều đã quyết). Sai nếu anh muốn ngưỡng độ lệch có cơ hội sống ở lượt đo cuối. 2b
   làm ngay ở 29.4.
3. **Dựng việc B (lời đáp được thực hiện)?** Khuyến nghị **3a**, dựng, với M11 (phạm N2 trong chính công cụ; đổi cổng
   màu gốc để nó đọc lời anh; một câu cho màu viết ra chỉ còn khi anh chưa từng đáp màu nguồn hay chỉ đáp trước bản 0.133.0, khi lời đáp chưa ghi giá trị). Sai nếu anh muốn mọi giá
   trị đổi đều qua bản tác động trước. 3b chỉ nói thật, không thực hiện; 3c gác.
4. **Hai phần của mục 28.3 cần đổi hợp đồng đi đâu?** Khuyến nghị **4a**, gác sang giai đoạn 30 với điều kiện mở lại
   (không thấy ở màn đo nào). Sai nếu anh muốn mọi lệch có chủ đích qua tờ của anh ngay. 4b dựng phần ngoại lệ; 4c dựng
   cả hai.

## Cách đáp

Một câu: **Duyệt đề bài 0033 với bốn câu theo khuyến nghị (1a, 2a, 3a, 4a) và M1–M11?** Đáp «Theo khuyến nghị» là duyệt
tất cả. Muốn khác thì nêu số, ví dụ «Theo khuyến nghị, 2b, gạch M6».

## Lời chủ repo

2026-12-09, chủ repo đáp: «Theo khuyến nghị». Đề bài 0033 được duyệt với 1a, 2a, 3a, 4a và cả mười một điều máy chọn
M1–M11, không gạch điều nào; 3a là lời cho đổi cổng màu gốc và chữ hợp đồng của M11.
