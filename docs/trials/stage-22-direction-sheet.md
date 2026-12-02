# Tờ quyết hướng sau lượt đo hai

Máy soạn ngày 2026-12-02, khi giai đoạn 21 còn chờ đóng. Quyết định
[0159](../../wiki/decisions/0159-after-the-first-run-the-plugin-stops-guessing-first.md) nói: lượt đo hai vẫn «chết» thì chủ
repo quyết hướng của kho. Lượt đo nằm ở
[docs/scoreboard/runs/2026-12-02-second.json](../scoreboard/runs/2026-12-02-second.json).

## Lượt đo hai nói gì

Cùng ba màn, cùng năm ngưỡng (bản 3), plugin 0.114.0, cách đo bản 2.

| Ngưỡng                          | Lượt một (0.110.0)  | Lượt hai (0.114.0)  | Kết quả |
| ------------------------------- | ------------------- | ------------------- | ------- |
| Quyết định lặng lẽ, mỗi màn ≤ 5 | P: 6, 18, 11        | P: 5, 15, 11        | chết    |
| Độ lệch P ≤ ½ C                 | P 7, C 11           | P 12, C 11          | chết    |
| Nhận ngay, P hơn C              | P 3, C 3 trên 3 màn | P 1, C 2 trên 3 màn | chết    |
| Câu hỏi màn cuối ≤ ½ màn đầu    | P: 3, 4, 5          | P: 4, 5, 4          | chết    |
| Token P ≤ 2 lần C               | P 432, C 359 nghìn  | P 468, C 372 nghìn  | sống    |

Bốn điều đọc được từ số và từ hồ sơ lượt đo:

1. **Anh chê đúng ở chỗ plugin đã hỏi mà không ai đáp.** Anh nhận «A» ở cả ba màn (hai bản không plugin, một bản có). Lý
   do anh nêu cho các bản B: «Tôi đã có hình dung trong đầu là detail sheet xuống hiện bên phải, nên cách xuất hiện của B
   ko đúng như ý của tôi». Ba câu khó hoàn tác của plugin đều hỏi về chính điều này: thêm mục ở hộp thoại hay tấm trượt,
   sửa mục ở đâu, và cách bày cho cả repo. Trong lượt đo không ai đáp, nên người dựng làm theo đề xuất của chính nó. Lời
   của anh hôm nay cũng chưa vào sổ nào, nên lần dựng sau máy vẫn không biết.
2. **Mười trong mười ba câu plugin hỏi là điều dễ đổi lại.** Ví dụ ô «Tổng» có nhận phần lẻ không, biểu mẫu chọn sẵn
   trạng thái gì. Mười câu ấy tự ghi `hard_to_undo: false` và kèm sẵn một khuyến nghị.
3. **Hơn nửa «quyết định lặng lẽ» là điều người dựng đã tự khai.** Trong 27 chỗ người soát đếm ở ba màn P, 15 chỗ là
   điều người dựng tự viết ra là «chọn không nguồn», 10 chỗ là ô cấu trúc không có dòng sổ, 2 chỗ người soát thấy thêm.
   Thước hiện tại coi cả ba loại là lỗi như nhau.
4. **Phần sửa của giai đoạn 21 chưa được thử thật.** Câu bày màn cho cả repo (mục 21.2) được hỏi đúng một lần, nhưng vì
   không ai đáp nó, cổng structure-first đỏ ở cả ba bản P và không bản nào dùng được lời đáp chung.

Một điều về số độ lệch: 12 và 11 là số máy đếm thô, chưa ai gạch. Ở thước quyết định lặng lẽ của P, cùng 12 chỗ thô ấy
được người soát gạch 8 chỗ là đếm nhầm; phía C không ai gạch. Ngưỡng vẫn «chết», nhưng số thô không đủ để nói plugin
lệch sổ nhiều hơn bản đối chứng.

Giai đoạn 21 đến lúc soạn tờ này tốn khoảng 5,7 triệu token mới, trần 2,0 triệu. Phần dựng năm mục là 3,15 triệu (lượt đo
hai 1,63 triệu); phần điều phối ở ba phiên là 2,56 triệu, tức 45%.

## Điều chủ repo đã nói về mục tiêu

Ngày 2026-12-02, chủ repo viết: mục tiêu của kit và của kho này là giảm sự xuất hiện của người, người đứng biên và trao
quyền cho Claude Code nhiều nhất; điều ấy không đồng nghĩa với giảm tỷ lệ đoán; Claude Code cần gu giống người ra quyết
định, và quyết định trong design system cần tuân thủ tuyệt đối. Máy tóm lại thành hướng «tuân thủ tuyệt đối điều đã quyết,
học gu từ lời chấm thay vì hỏi trước»; chủ repo đáp «Đúng ý tôi».

Cùng ngày chủ repo cho đọc một bộ công cụ thiết kế của tác giả khác. Ba cơ chế ở đó hợp với hướng này: lời sửa của
người duyệt thành một luật nháp chờ nhận; thứ máy làm mới thì «được phép, không chặn, không lặng lẽ», in thành danh sách
cho chủ dự án; và máy ghi lựa chọn của nó cạnh lựa chọn của người để đo tỷ lệ trùng theo từng loại quyết định. Kho này
học ý, không chép chữ hay mã: bộ ấy rất lớn, nghi thức duyệt của nó nặng, và máy không thấy tệp giấy phép.

## Bốn câu

**1. Hướng đi tiếp.** Khuyến nghị: **1a**. Hai lượt đo cùng nói plugin hỏi nhiều mà anh không nhận nhiều hơn; đi tiếp
sang repo thật hay kênh lời đáp khi chưa đổi điều này là dựng trước bằng chứng lần nữa.

- 1a. Giai đoạn 22 mới «Học gu, tuân thủ tuyệt đối», ba cơ chế, đặt trong các kỹ năng và lệnh đã có, không thêm kỹ năng,
  phích hay lệnh mới:
  - lời chê của anh ở một màn thành một dòng sổ ở mức repo, lần dựng sau phải theo;
  - chỗ sổ không nói mà dễ đổi lại thì máy tự chọn và khai trong một danh sách ngắn cuối bản dựng; máy chỉ hỏi trước khi
    điều ấy khó hoàn tác hay hai nguồn đã quyết mâu thuẫn nhau;
  - mỗi lựa chọn đã khai được ghi cạnh lời chấm của anh, để biết loại nào máy đã chọn trùng anh và thôi khai.

  Thứ tự: một đề bài anh duyệt, dựng theo đề bài, rồi lượt đo ba. Giai đoạn 22 đến 24 cũ (repo thật, kênh lời đáp, ngừng
  báo sai) dời sau và được quyết lại theo số của lượt đo ba.

- 1b. Giữ giai đoạn 22 đến 24 như đang viết.
- 1c. Dừng kế hoạch ở đây; không mở việc nào tới khi anh nêu hướng mới.

**2. Thước đo.** Khuyến nghị: **2a**. Thước hiện tại phạt đúng điều hướng mới muốn có (máy tự chọn rồi khai) và không đếm
điều anh quan tâm nhất (anh phải xuất hiện bao nhiêu). Đổi thước là đổi ngưỡng sau khi thấy số, nên nó phải là lời của
anh, có số bản mới, và chốt trước lượt đo ba.

- 2a. Đề bài của giai đoạn 22 đề xuất định nghĩa bản 3 và ngưỡng bản 4, anh chốt từng ngưỡng trước khi có số nào:
  - số chính là màn anh nhận ngay và số lời anh phải nói cho một màn;
  - độ lệch với điều đã quyết đếm sau khi người soát gạch ở cả hai nhánh, đích là 0;
  - «quyết định lặng lẽ» chỉ còn là lựa chọn máy không khai;
  - câu hỏi trước khi dựng chỉ tính là đúng khi điều được hỏi khó hoàn tác.

  Lượt đo ba đưa cho người dựng các lời anh đã đáp ở mức repo, để việc «quyết một lần» được thử thật.

- 2b. Giữ định nghĩa bản 2 và năm ngưỡng bản 3 cho lượt đo ba.

**3. Đóng giai đoạn 21.** Khuyến nghị: **3a**. Ba dòng «xong khi» đều đã có lệnh cho thấy; lượt đo hai có đủ năm dòng
sống hay chết.

- 3a. Gộp PR 260 khi CI xanh và đóng giai đoạn 21. Lượt đo hai ghi là chưa đóng hẳn: ba bản B anh chưa nhận không có lượt
  sửa, theo lời anh «Chỉ ghi kết quả». Hai thư mục bản sao của lượt đo được xoá sau khi gộp; lỗi của lệnh gỡ bản sao
  vào phần gác lại.
- 3b. Sửa ba bản B theo lời anh rồi trình lại, sau đó mới đóng; ước thêm 0,5 đến 0,7 triệu token.

**4. Trần token của giai đoạn mới.** Khuyến nghị: **4a**. Hai giai đoạn liền đều tốn hơn hai lần ước, và gần nửa là điều
phối. Trần mới tính mọi phiên, kể cả điều phối.

- 4a. Trần 3,5 triệu cho cả giai đoạn, tính mọi phiên; lượt đo ba trong đó tối đa 1,0 triệu. Để giữ được: một phiên điều
  phối duy nhất; phiên chạy lượt đo hỏi anh chấm trực tiếp, không qua phiên điều phối; không đổi mô hình giữa phiên, vì
  mỗi lần đổi nạp lại cả ngữ cảnh; máy báo anh khi tới 70% trần.
- 4b. Trần 2,5 triệu; lượt đo ba chỉ hai màn.
- 4c. Không đặt trần; máy báo số sau từng mục.

## Cách đáp

Một lời cho cả tờ: «Theo khuyến nghị» (1a, 2a, 3a, 4a). Hay đổi câu nào thì gõ số và chữ, ví dụ «Theo khuyến nghị, trừ
4b». Chọn 1a thì máy viết quyết định và kế hoạch mới cho anh duyệt trước khi làm; chọn 1c thì máy ghi lại và dừng.

## Lời chủ repo

«Đúng ý tôi», ngày 2026-12-02, đáp câu «Hướng «tuân thủ tuyệt đối điều đã quyết, học gu từ lời chấm» có đúng ý anh?».

«Viết tờ quyết», ngày 2026-12-02, đáp câu «Viết ba điều học được thành tờ quyết hướng, để anh chốt khi đóng giai đoạn 21?».

«Theo khuyến nghị», ngày 2026-12-02, đáp câu «Bốn câu của tờ quyết hướng: theo khuyến nghị (1a, 2a, 3a, 4a)?»: 1a, 2a, 3a, 4a. Theo câu 3a, máy gộp PR 260 và đóng giai đoạn 21. Theo câu 1a, máy viết quyết định và kế hoạch mới để chủ repo duyệt trước khi làm mục nào của giai đoạn 22.

«Duyệt kế hoạch», ngày 2026-12-02, đáp câu «Duyệt kế hoạch mới, giai đoạn 22 «Học gu, tuân thủ tuyệt đối»?»: kế hoạch ở [quyết định 0160](../../wiki/decisions/0160-after-the-second-run-obey-what-is-decided-and-learn-taste.md).
