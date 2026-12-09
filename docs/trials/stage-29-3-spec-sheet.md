# Tờ duyệt đề bài «Gu theo hình» (mục 29.3)

Máy soạn ngày 2026-12-09. Đề bài đầy đủ: [0034](../../wiki/specs/0034-taste-travels-as-a-picture.md).

## Điều đã xảy ra, bằng hình

Màn đơn hàng của ứng dụng mẫu (a-orders). Ở cả hai lượt, A là bản có plugin, B là bản không có; nhãn nay đã mở. Mỗi ảnh là ảnh
mở màn anh đã chấm (`shots/a-orders/P-01-initial.png` và `C-01-initial.png` ở hồ sơ lượt đo, `~/dev/scoreboard-notes/`),
thu về bề rộng 960, không sửa gì khác.

**Lượt 26.7.** Anh nhận A: «Tôi chọn A, nhưng hệ thống filter nên bố trí lại ví dụ như hiện tại màn A khó phân biệt giữa filer
và search».

| A, bản có plugin (anh nhận, chê bộ lọc)                     | B, bản không có plugin                                             |
| ----------------------------------------------------------- | ------------------------------------------------------------------ |
| ![26.7, bản có plugin](stage-29-3/26-7-a-orders-plugin.png) | ![26.7, bản không có plugin](stage-29-3/26-7-a-orders-control.png) |

Giữa hai lượt, lời ấy thành một luật bằng chữ của plugin: «ô tìm và bộ lọc tách rõ». Người dựng ở 26.8 đọc tới luật ấy và làm
đúng chữ.

**Lượt 26.8.** Anh nhận B: «Chọn B, tôi không thích filter của A, nhưng thích màu status của A».

| A, bản có plugin (làm đúng chữ; anh chê bộ lọc, khen màu nhãn) | B, bản không có plugin (anh nhận)                                  |
| -------------------------------------------------------------- | ------------------------------------------------------------------ |
| ![26.8, bản có plugin](stage-29-3/26-8-a-orders-plugin.png)    | ![26.8, bản không có plugin](stage-29-3/26-8-a-orders-control.png) |

Chữ đã tới người dựng, gu chưa tới. Hình anh muốn chỉ có ở bản anh nhận.

## Đề bài làm gì, nói gọn

- **Chụp lúc dựng xong.** Dựng một màn xong, lệnh soát màn chụp nó (bề rộng lớn nhất, nền sáng, mọi trạng thái) và giữ ảnh
  trong repo, theo danh sách điều người dựng đã khai. Anh không làm gì thêm.
- **Lời chấm mang ảnh.** Lời chê của anh thành dòng sổ như hôm nay; dòng ấy nay có ảnh: bản anh chê là ảnh «tránh» cho phần anh
  chê; bản anh nhận sau đó là ảnh «theo»; phần anh khen thì chính bản ấy là ảnh «theo».
- **Người dựng sau nhìn ảnh.** Màn cùng loại (ví dụ mọi màn danh sách) nhận ảnh cùng lời; người dựng mở ảnh trước khi dựng, dựng
  phần được gọi tên giống ảnh «theo», và khai đã theo ảnh nào. Luật đã chốt vẫn thắng ảnh.
- **Không cổng nào so ảnh.** «Giống hình» không kiểm được bằng lệnh; lời chấm sau của anh là phép thử.
- **Tờ quyết nói ảnh nào sẽ mang lời anh.** Ảnh không dòng nào dùng thì bị xoá lúc anh chấm.

## Điều đổi với anh

- Không thêm câu nào lúc dựng màn.
- Đổi hợp đồng (câu 1 đến 3): thư mục ảnh `design/shots/`; lời khen và lời «nhận, nhưng …» thành dòng sổ. Phiên bản plugin lên
  một bậc; repo đã cài nhận khi nâng bản.
- Git nặng thêm khoảng 0,35 MB cho mỗi màn có lời chê (sáu ảnh của màn đơn hàng: 341 501 đến 373 053 byte mỗi bản).
- Lượt thử hỏi anh một lần (câu 4).

## Lượt thử, khai trước

Một bản sao mới của ứng dụng mẫu, hai nhánh chỉ khác nhau ở ảnh: nhánh chữ (lời anh, không ảnh) và nhánh hình (lời anh cùng ảnh
của ba bản trên). Mỗi nhánh dựng lại màn đơn hàng. Anh chấm kín một lần, trên ảnh, cùng câu như các lượt đo. Ước khoảng nửa triệu
token (đánh giá, theo số của 26.8).

- Trước khi hỏi anh, máy kiểm: người dựng nhánh hình đã mở các ảnh trước khi sửa màn. Không thì sửa rồi chạy lại, chưa hỏi anh.
- **Đạt:** anh nhận bản nhánh hình, và không chê bộ lọc của nó.
- **Không đạt:** anh không nhận nó, hay nhận mà chê bộ lọc.
- Nhận cả hai mà không chê: ghi là lần này hình chưa chứng được hơn chữ.

## Điều máy chọn khi soạn, anh gạch được

- **M1.** Ảnh chụp lúc dựng xong, không lúc chấm; một bề rộng, nền sáng, mọi trạng thái.
- **M2.** Ảnh ở `design/shots/<mã danh sách>/`; không khoá mới trong sổ.
- **M3.** Hai vai «theo» và «tránh».
- **M4.** Phần được gọi bằng điều người dựng trước đã khai, không cắt ảnh.
- **M5.** Ảnh chỉ tới màn cùng loại; lời tới mọi màn như hôm nay.
- **M6.** Người dựng mở ảnh mở màn và khai đã theo ảnh nào; lệnh khai từ chối nếu không nêu.
- **M7.** Không cổng nào so ảnh; mắt soát màn được trao ảnh.
- **M8.** Ảnh không dòng nào dùng bị xoá lúc chấm; tờ quyết nêu thư mục ảnh.
- **M9.** Mặc định của plugin vẫn bằng chữ; ảnh chỉ ở mức repo.
- **M10.** Mã mới ở tệp mới (ba tệp phải sửa đã đứng đúng trần độ dài).
- **M11.** Luật đã chốt thắng ảnh; người dựng có lối đề xuất đổi luật.

## Bốn câu

1. **Giữ ảnh trong repo?** Khuyến nghị **1a**, giữ trong repo, chỉ cho màn có lời chê (người dựng ở máy nào cũng có ảnh). Sai
   nếu màn của repo anh vẽ dữ liệu thật của người dùng lúc dựng. 1b giữ ngoài git; 1c không giữ, người dựng tự vẽ lại bản cũ.
2. **Lời khen trong một lời chê thành dòng sổ?** Khuyến nghị **2a**, có, kèm ảnh của chính bản ấy («thích màu status của A»
   không mất khi anh nhận B). Sai nếu lời khen của anh thường chỉ cho một màn. 2b chỉ đánh dấu «đồng ý»; 2c như hôm nay.
3. **Lời «nhận, nhưng …» thành dòng sổ?** Khuyến nghị **3a**, có (hôm nay nó chỉ là lời ghi, người dựng sau không nhận được). Sai
   nếu anh hay dùng «nhận: …» cho nhận xét không nhằm thành luật. 3b như hôm nay.
4. **Thử thế nào?** Khuyến nghị **4a**, lượt thử nhỏ ở trên, hỏi anh một lần. Sai nếu anh muốn giữ đúng số lần xuất hiện của tờ
   kế hoạch bản 2. 4b không thử riêng, để lượt đo cuối (31.2) làm phép thử; 4c một tác tử so ảnh thay anh.

## Cách đáp

Một câu: **Duyệt đề bài 0034 với bốn câu theo khuyến nghị (1a, 2a, 3a, 4a) và M1–M11?** Đáp «Theo khuyến nghị» là duyệt tất
cả. Muốn khác thì nêu số, ví dụ «Theo khuyến nghị, 4b, gạch M8».
