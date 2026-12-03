# Tờ chốt thước nhất quán và hình lượt đo mốc (mục 26.4)

Máy soạn ngày 2026-12-03, trước khi có số đo nào của lượt đo mốc. Giai đoạn 26 xong khi «thước nhất quán cùng K2 qua ngưỡng
chủ repo chốt trước khi có số» ở lượt đo lại 26.6 (dòng ba của «xong khi»). Thước đo bản 3 và ngưỡng bản 4 anh đã chốt ở
[tờ của mục 22.4](stage-22-threshold-sheet.md); tờ này chỉ thêm phần thước ấy chưa có.

Mỗi ca chạy trên bản sao ([tờ bảng ca](stage-26-case-sheet.md)); hai repo thật chỉ được đọc. Nhánh P là bản dựng có
plugin, nhánh C là bản dựng không có plugin. Lệnh `audit --parts` in bảy phần tới, lùi hay chưa tới cho mỗi ca, trước và
sau lượt đo.

## Tám câu

**1. Thước nhất quán đếm gì, ở đâu.** Khuyến nghị: **1a**. Ba số, máy đếm được ở mọi repo:

- D1, một nhu cầu dùng mấy linh kiện: với mỗi nhu cầu mà màn đã dựng dùng (nút, ô nhập, bảng, hộp thoại, tấm cạnh, chọn
  ngày, thông báo, trạng thái rỗng…), đếm số linh kiện khác nhau repo dùng cho nhu cầu ấy, trừ một.
- D2, màn lệch khuôn của loại: số màn đã dựng mà bố cục khác trang loại màn của nó.
- D3, giá trị ngoài token: màu, cỡ, khoảng cách, bo góc viết thẳng trong phần đã dựng.

Các lựa chọn:

- 1a. Chỉ phán phần lượt đo dựng hay chạm vào; số của cả repo ghi cạnh làm chẩn đoán. CRM và Inventory đã có màn cũ không
  đều, và màn cũ không phải việc của lượt đo.
- 1b. Phán trên cả repo sau lượt đo.

**2. Ngưỡng D1, một nhu cầu một linh kiện.** Khuyến nghị: **2a**.

- 2a. Nhánh P bằng 0 ở mọi ca.
- 2b. Nhánh P không quá 1 ở mỗi ca.
- 2c. Nhánh P không quá một nửa nhánh C.

**3. Ngưỡng D2, màn đúng khuôn của loại.** Khuyến nghị: **3a**.

- 3a. Nhánh P bằng 0 ở mọi ca.
- 3b. Nhánh P không quá 1 ở mỗi ca.

**4. Ngưỡng D3, giá trị ngoài token.** Khuyến nghị: **4a**. Cùng tinh thần với độ lệch bằng 0 anh đã chốt (4a ở tờ 22.4).

- 4a. Nhánh P bằng 0 ở mọi ca.
- 4b. Nhánh P không quá một nửa nhánh C.

**5. K2 (anh nhận ngay) trên bộ ca.** Khuyến nghị: **5a**.

- 5a. Ngưỡng 2a của bản 4 tính trên mọi màn của các ca có người quyết, cộng lại; mỗi ca ghi riêng làm chẩn đoán.
- 5b. Ngưỡng 2a phải đạt ở từng ca.

**6. Mỗi ca dựng mấy màn.** Khuyến nghị: **6a**. D2 cần ít nhất hai màn cùng loại mới so được với nhau.

- 6a. Hai màn cùng loại ở mỗi ca, cả hai nhánh: anh chấm kín 8 cặp ở bốn ca có người quyết.
- 6b. Một màn ở mỗi ca: anh chấm 4 cặp, D2 chỉ so màn với trang loại màn.
- 6c. Ba màn ở mỗi ca như lượt hai: anh chấm 12 cặp.

**7. Ca e (không người quyết).** Khuyến nghị: **7a**.

- 7a. Ca e không có lời chấm: chỉ đo bảy phần, D1, D2, D3 và C4. K1 và K2 đo ở bốn ca a, b, c, d.
- 7b. Anh vẫn chấm kín màn của ca e, như một người dùng nhìn vào.

**8. Đầu vào của ca b.** Ca b cần máy chủ registry anh tự cấu hình bằng tài khoản của mình, và đường dẫn một tệp .fig. Anh
gõ hai điều ấy, hay chọn «chưa có», khi đó ca b chạy sau bốn ca kia.

## Cách đáp

Một lời cho câu 1 đến 7: «Theo khuyến nghị», tức 1a đến 7a. Muốn đổi thì gõ số và chữ. Câu 8 gõ riêng. Máy ghi lời anh
nguyên văn vào định nghĩa và ngưỡng của tờ điểm, kèm dấu bản, trước khi lượt đo mốc mở.

## Lời chủ repo

- 2026-12-03, trên tờ chọn: «C1: 1a · C2: 2a · C3: 3a · C4: 4a · C6: 6a · C7: 7a · Case b inputs: đang ở folder downloads».
  Câu 5 chưa có lựa chọn; ngưỡng ấy chờ lời anh.
- 2026-12-03, câu 5: «5a, cộng các ca». Tờ đủ lời cho cả tám câu: 1a, 2a, 3a, 4a, 5a, 6a, 7a và đầu vào ca b ở trên.
- Tệp .fig của ca b: máy chọn và khai (N1) `~/Downloads/🦄 OMRE - OneHub Design System.fig`, tệp hệ thiết kế; tệp còn lại
  (`✅ [Official]  WEB OneHub - Agent.fig`) là màn sản phẩm.
- Registry của ca b là phần có khuôn (blocks) của `@reui`, cần giấy phép. Giấy phép có: biến `REUI_LICENSE_KEY` đặt ở
  `~/dev/crm/.env`; bậc Pro hay Ultimate chưa biết, vì máy không gửi khoá đi để thử.
- 2026-12-03: «vậy chép qua đi nơi nào cần đặt», đáp câu cho phép chép đúng một dòng `REUI_LICENSE_KEY=…` từ `~/dev/crm/.env`.
  Cách làm khi lượt đo dựng bản sao: chép đúng dòng ấy (không dòng nào khác của tệp) vào `.env` của bản sao các ca dùng
  `@reui` có `Authorization` (b, c, d); kiểm `.env` bị git bỏ qua trước khi chép; không in giá trị, không commit, không
  ghi vào hai repo thật. Ca e dùng phần miễn phí, không cần khoá. Gỡ bản sao là gỡ luôn khoá.

## Ghi vào tờ điểm

Máy ghi ngày 2026-12-03: lời anh vào [định nghĩa bản 4](../scoreboard/definition.json) (câu 1a, 6a, 7a: ba thước D1, D2,
D3 đếm theo ca, phần lượt đo dựng được phán, cả repo ghi cạnh) và [ngưỡng bản 5](../scoreboard/thresholds.json) (câu 2a,
3a, 4a: D1, D2, D3 của nhánh P bằng 0 ở mọi ca; câu 5a: K2 cộng mọi màn của các ca có người quyết, mỗi ca ghi riêng; câu
7a: ngưỡng đọc theo màn chỉ phán màn của ca có người quyết), dấu bản ở [versions.json](../scoreboard/versions.json). Cách
máy đếm, và đường lùi khi một repo thiếu sổ: [quyết định 0165](../../wiki/decisions/0165-how-the-consistency-measures-count.md).
