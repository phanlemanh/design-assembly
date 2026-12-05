# Tờ duyệt kế hoạch bản 2

Máy soạn ngày 2026-12-05, sau khi anh đóng giai đoạn 26 và chọn «Kế hoạch mới» (quyết định
[0179](../../wiki/decisions/0179-stage-26-closed-and-the-plan-ends.md)). Đầu vào là
[báo cáo tổng kết giai đoạn 26](stage-26-report.md): ba ngưỡng chưa đạt, 46 dòng gác lại của giai đoạn 26 (kể cả giai đoạn
24 và 25 cũ), và đường hướng. Anh duyệt tờ này thì máy ghi kế hoạch bản 2 vào `docs/plan/plan.json`; trước đó không dựng gì.

## Kế hoạch này nhắm vào đâu

Giai đoạn 26 chứng được điều đường hướng hứa ở G1: anh nhận bản có plugin nhiều hơn (7 trên 8 so với 5), và màn nhất quán
(ba thước ở 0 trên cả năm ca). Còn ba điều chưa đạt, mỗi điều chết ở cả bốn lượt đo, và một điều kiện chưa giữ:

| Điều chưa đạt                                                     | Mục tiêu | Vì sao chưa đạt                                                                                      |
| ----------------------------------------------------------------- | -------- | ---------------------------------------------------------------------------------------------------- |
| Câu hỏi sai: câu đến anh không phải của anh, hay đi sai đường     | G2       | Câu hỏi chưa có một kênh duy nhất; thiết lập ghi lời đáp đứng tên anh khi anh chưa đáp               |
| Độ lệch so với sổ: người dựng chọn điều sổ không nói hay nói khác | G3       | Chưa rõ lệch đến từ sổ thiếu dòng hay từ người dựng; chưa có cơ chế bắt                              |
| Lời anh cho một màn, lời chê lặp lại                              | G4       | Lời anh vào được mặc định, nhưng người dựng làm đúng chữ mà vẫn chưa đúng gu (bộ lọc a-orders)       |
| Điều kiện: repo nào cũng cài được, giai đoạn nào cũng dùng được   | cả bốn   | Thiết lập làm khác nhau trên cùng bản; nâng từ 0.76.0 hỏng; CRM thiếu ba phần; chưa có repo ngoài họ |

Kế hoạch bản 2 đi theo thứ tự: làm chắc nền (thiết lập) trước, vì lỗi thiết lập làm nhiễu mọi số đo sau; rồi ba cơ chế cho
ba điều chưa đạt; rồi một lượt đo cuối, có thêm một repo ngoài họ.

## Năm giai đoạn

### 27. Thiết lập chắc (G2, G3; điều kiện chung)

Thiết lập trên cùng một bản plugin, cùng một repo, cho cùng một kết quả, kết thúc với cổng xanh và một commit, ở mọi tuyến.

- 27.1 Đề bài: thiết lập là một lệnh có kết quả định sẵn, phiên chỉ trả lời câu hỏi, không tự ứng biến (không amend, không
  gỡ khối, không để tệp ngoài commit, không ghi lời đáp đứng tên anh).
- 27.2 Nâng từ bản cũ: một bộ thử nâng từ mỗi bản đã phát hành mà một repo thật đang đứng (0.76.0 trở đi) lên bản mới, cổng
  phải xanh; kỹ năng và cổng lệch bản thì một bên nói rõ, không ghi tệp bên kia không đọc được.
- 27.3 Repo khác kiểu: repo nhiều gói, nhánh gốc không tên `main`, repo chưa có sổ màn.
- Gom vào: nhóm gác lại «Lần dùng đầu» (18 dòng) và các dòng thiết lập của nhóm «Việc nhỏ lẻ», «Repo khác kiểu».
- **Xong khi:** trên năm ca, chạy thiết lập hai lần ở hai bản sao cho cùng kết quả; cổng xanh, không commit nào do người
  chạy làm hộ; Inventory nâng từ 0.76.0 sạch.

### 28. Lời anh đi đúng kênh (G2; gồm giai đoạn 24 cũ)

Mọi câu gửi anh đi qua một kênh; mọi lời đáp của anh đi qua một kênh tác tử không viết được.

- 28.1 Đề bài: kênh lời đáp không giả được (24.1 cũ) và một kênh câu hỏi duy nhất; cổng đỏ khi có câu gửi anh ở chỗ khác
  (trang wiki, `CONTEXT.md`, chú thích mã).
- 28.2 Dựng hai kênh ấy; `decide`, tờ quyết và tờ điểm đọc lời qua nó (24.2 cũ).
- 28.3 Lát «lời đáp giữ trong sổ»: 23 dòng, 12 dòng báo sai (24.3 cũ).
- **Xong khi:** bài kiểm cho thấy một lời do tác tử viết bị từ chối, và một câu viết ngoài kênh làm cổng đỏ.

### 29. Tuân thủ và gu (G3, G4)

Tìm lệch từ đâu trước, rồi mới dựng cơ chế.

- 29.1 Đọc lại mọi ô độ lệch của bốn lượt đo (bốn lượt, tám màn, hai nhánh), xếp mỗi điều lệch vào một trong ba loại: sổ không có
  dòng, sổ có mà người dựng không đọc tới, người dựng đọc mà vẫn chọn khác. Chỉ đọc, không dựng.
- 29.2 Đề bài theo kết quả 29.1: thiếu dòng thì người dựng khai trước khi dựng và điều khai thành đề xuất anh gạch (N1, N8);
  đọc không tới thì đưa dòng vào đề bài dựng màn; chọn khác thì cổng bắt.
- 29.3 Gu theo hình (N4, N9): lời chê của anh đi kèm hình của bản anh nhận, người dựng sau dựng theo hình ấy, không chỉ theo
  chữ. Thử trên bộ lọc của a-orders.
- **Xong khi:** đề bài được anh duyệt, có bài kiểm đỏ trước khi có mã, và dựng xong.

### 30. Ngừng báo sai (G3; gồm giai đoạn 25 cũ)

Cổng xanh phải nghĩa là màn đúng.

- 30.1 Những chỗ cổng xanh mà màn sai đã thấy ở giai đoạn 26: vòng tiêu điểm dùng token không ai khai, lệnh in bảy phần báo
  «tới» khi lệnh kiểm đỏ, một người dựng bỏ trạng thái để cổng xanh.
- 30.2 Lát «báo cáo nói điều đúng»: 32 dòng báo sai trong 48 dòng (25.1 cũ).
- 30.3 Bước cài trình duyệt trên CI có thử lại (25.3 cũ).
- **Xong khi:** mỗi chỗ ở 30.1 có bài kiểm đỏ trước khi sửa; lát 30.2 không còn dòng báo sai nào mở.

### 31. Đo cuối, thêm một repo ngoài họ (G1 đến G4)

- 31.1 Thêm ca f: `floorplanstudio`, repo ngoài họ OneHub anh đã nêu ngày 2026-11-17, chỉ đọc, chạy trên bản sao.
- 31.2 Lượt đo lại trên sáu ca, cùng thước (định nghĩa bản 6, ngưỡng bản 7), anh chấm kín.
- **Xong khi:** cả chín ngưỡng sống, hay mỗi ngưỡng chết có lý do anh nhận; mỗi ca tới bảy phần hay nêu phần chưa tới.

## Không làm trong kế hoạch này

- Nhóm gác lại «Repo kiểm chứng», «Sàn thiết kế chuyển nhà», «Phích ngoài gác lại», «Tầng cấu trúc, phần của giai đoạn 17»
  và đổi khoá tiếng Việt (giai đoạn 19): giữ ở phần gác lại, như hôm nay.
- Không đo lại sau mỗi giai đoạn như 26.6 đến 26.8: mỗi lượt khoảng 4 triệu token và một lần anh chấm. Giai đoạn 27 có
  lượt thử rẻ riêng (chỉ thiết lập, không dựng màn); lượt đo đủ chỉ ở 31.

## Anh xuất hiện mấy lần

1. Duyệt tờ này.
2. Duyệt bốn đề bài (27.1, 28.1, 29.2, 29.3), mỗi đề bài một tờ ngắn có khuyến nghị.
3. Chấm kín ở 31.2.
4. Lời đóng mỗi giai đoạn, kèm báo cáo ngắn.

Ngoài ra chỉ khi một cờ dừng bật.

## Câu hỏi

Mỗi câu có khuyến nghị đứng đầu. Anh đáp một lời: «Theo khuyến nghị», hay gõ số câu và chữ đổi.

1. **Năm giai đoạn 27 đến 31 theo thứ tự trên?**
   - a (khuyến nghị) Đúng thứ tự: thiết lập chắc trước, vì mọi số đo sau đứng trên nó.
   - b Đưa 29 «Tuân thủ và gu» lên đầu: nó nhắm thẳng hai ngưỡng chết, nhưng số của nó vẫn bị lỗi thiết lập làm nhiễu.
2. **Một lượt đo đủ ở cuối (31), không đo lại sau mỗi giai đoạn?**
   - a (khuyến nghị) Một lượt cuối; giai đoạn 27 có lượt thử thiết lập riêng.
   - b Đo đủ sau mỗi giai đoạn, như giai đoạn 26.
3. **Ca repo ngoài họ là `floorplanstudio`?**
   - a (khuyến nghị) Đúng, chỉ đọc, chạy trên bản sao.
   - b Anh nêu repo khác.
4. **Quy tắc gộp không cần hỏi** (sáu điều, như kế hoạch giai đoạn 17 đến 23: soát độc lập không còn lỗi chặn, `make check`
   và CI xanh, không đổi hợp đồng, không cần lời anh ngoài tờ duyệt, không chạm kho khác và `.github/workflows/`) dùng lại
   cho các mục của kế hoạch này? Vẫn không gồm: chốt ngưỡng, chấm kín, việc ở kho khác, đổi hợp đồng, đóng giai đoạn.
   - a (khuyến nghị) Dùng lại.
   - b Mỗi PR chờ anh như hôm nay (gộp khi CI xanh, có báo).
5. **Mục tiêu chung của kế hoạch** giữ câu của bản 1: «Một plugin repo nào cũng cài được, ở giai đoạn nào cũng dùng được, để
   Claude Code dựng màn mà không phải đoán; làm việc như một studio thiết kế, chạy với kỷ luật của kỹ sư.»?
   - a (khuyến nghị) Thay bằng câu Purpose của đường hướng: «Trao cho Claude Code quyền tối đa để dựng và sửa màn của một
     repo, trong khuôn khổ những quyết định thiết kế đã chốt, và giữ cho những quyết định ấy tốt lên theo thời gian.»
   - b Giữ câu của bản 1.

## Ước lượng

Khoảng 12 đến 16 triệu token mới cho năm giai đoạn, sai số khoảng ba mươi phần trăm; lượt đo cuối trên sáu ca khoảng 5
triệu trong số ấy. Máy chỉ ghi số, không đặt trần.

## Lời chủ repo

Ngày 2026-12-05, anh đáp «Theo khuyến nghị»: 1a, 2a, 3a, 4a, 5a. Máy ghi kế hoạch bản 2 vào `docs/plan/plan.json`
(quyết định [0180](../../wiki/decisions/0180-plan-v2-stages-27-to-31.md)); giai đoạn 27 mở.
