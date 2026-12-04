# Tờ duyệt bốn đề bài sửa (mục 26.5)

Máy soạn ngày 2026-12-04, sau lượt đo mốc (mục 26.4, [tờ chạy](stage-26-4-baseline-sheet.md), phần «Kết quả»). Anh nói
«Theo khuyến nghị, soạn bốn đề bài sửa». Bốn đề bài do bốn người viết soạn song song, một người soát độc lập đọc cả bốn
rồi mỗi người viết sửa theo lời soát.

## Lượt đo mốc nói gì, nói gọn

Anh chấm kín tám cặp màn: bốn lần anh chọn bản có plugin, bốn lần bản không plugin. Plugin không tốn hơn và giữ giao diện
nhất quán tốt, nhưng trượt bốn điều: anh chưa nhận ngay đủ nhiều (4 trên 8, cần 6), bản dựng chưa làm đúng hẳn điều anh
đã quyết (lệch 3 đến 7 chỗ mỗi màn), anh phải nói nhiều hơn (13 lời so với 8), và plugin hỏi 2 câu không đáng hỏi. Plugin
thua ở ứng dụng mẫu có tệp Figma (nền màu của tệp Figma không được áp) và ở CRM (sổ thiết kế nằm chỗ các màn không đọc).

## Bốn đề bài sửa gì

| Đề bài                                                                                      | Sửa gì, bằng lời thường                                                                                                                                                                                                                                       |
| ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [0026 Khung nền quyết một lần](../../wiki/specs/0026-the-foundation-decided-once.md)        | Khung ứng dụng, các loại màn và khuôn của chúng, danh mục linh kiện theo nhu cầu: quyết một lần cho cả repo, lấy được từ khối của thư viện hay từ màn đang chạy. Ở repo nhiều ứng dụng, một hệ thiết kế phủ mọi ứng dụng. Chữa chỗ CRM thua.                  |
| [0027 Giao kèo với người dựng](../../wiki/specs/0027-every-choice-reaches-every-builder.md) | Mọi điều đã chọn tới tay mọi loại người dựng, và người dựng làm theo: linh kiện tự viết phải vào sổ, ngăn chi tiết mở đúng kiểu anh đã nói, điều dễ đổi lại thì tự chọn rồi khai chứ không hỏi. Chữa chỗ lệch và hai câu hỏi thừa.                            |
| [0028 Một ngồi](../../wiki/specs/0028-setup-in-one-sitting.md)                              | Thiết lập xong trong một lần ngồi trên cả bốn đường (repo mới, nhận repo có sẵn, lên đời, khởi đầu): bản nháp nói đích và lộ trình, một tờ chọn bằng hình, một commit, không câu licence; không ai duyệt thì vẫn áp nền. Chữa chỗ ứng dụng mẫu có Figma thua. |
| [0029 Hệ sống](../../wiki/specs/0029-the-system-that-evolves.md)                            | Người dựng được đề xuất đổi một luật đã lỗi thời qua một làn riêng, luôn kèm bản làm đúng luật; mỗi luật nói nó phục vụ điều gì; lên đời giữ lời anh đã đáp; ghi chú phát hành ở lại trong repo.                                                              |

Thứ tự dựng ở mục 26.6: 0026, rồi 0027, rồi 0028, rồi 0029, mỗi đề bài một PR. Mỗi đề bài nêu sẵn các bài kiểm phải đỏ
trên plugin hôm nay; 26.6 viết chúng trước, thấy đỏ, rồi mới dựng.

## Năm câu chờ anh

Chỉ những điều thuộc gu của anh hay khó hoàn tác.

**1. Repo nhiều ứng dụng (như CRM): hệ thiết kế nằm ở đâu?** (đề bài 0026)

- 1a. **Khuyến nghị.** Một chỗ ở gốc repo, kê các ứng dụng và gói nó phủ. Quyết một lần cho cả repo, các màn ở mọi ứng
  dụng đọc cùng một sổ.
- 1b. Giữ trong gói linh kiện chung như hôm nay, thêm một dòng ở gốc trỏ tới nó.

**2. Ngăn chi tiết «hiện bên phải» trông thế nào?** (đề bài 0027) Anh chọn bằng hình. Cả tám bản dựng ở hai ứng dụng mẫu
đều mở kiểu 2a, nên anh chưa từng thấy hai kiểu kia trên màn thật.

- 2a. **Khuyến nghị.** Ngăn trượt từ cạnh phải, phủ lên danh sách, danh sách mờ phía sau.
- 2b. Ngăn đứng cạnh danh sách, chia đôi màn, danh sách vẫn bấm được.
- 2c. Chi tiết thay chỗ danh sách, có nút quay lại.

**3. Mọi linh kiện bản dựng tự viết có phải vào sổ không?** (đề bài 0027)

- 3a. **Khuyến nghị.** Có. Hai màn cùng nhu cầu đã ra hai linh kiện khác nhau, đúng điều sự nhất quán chống.
- 3b. Phần chỉ một màn dùng được khai là phần riêng, không vào sổ, và không tính là lệch.

**4. Khi thiết lập, điều gì còn là thẻ để anh chọn?** (đề bài 0028)

- 4a. **Khuyến nghị.** Nguyên tắc; hướng giao diện (màu gốc, chữ, bo góc, vẽ trên màn của repo); bộ biểu tượng; chữ trong
  logo khi repo có logo. Còn lại (loại sản phẩm, mức tuân thủ truy cập, phích) máy chọn rồi khai.
- 4b. Như 4a, thêm loại sản phẩm và mức tuân thủ thành thẻ.

**5. Câu cho phép khi chuyển một khối từ nguồn ngoài sang repo khác trong họ sản phẩm.** (đề bài 0028) Đây là chỗ hai lời
của anh kéo ngược nhau: phần họ sản phẩm đang đóng băng thì giữ nguyên, mà anh cũng nói không hỏi licence ở bất kỳ đâu.

- 5a. **Khuyến nghị.** Bỏ cả câu ấy: máy ghi licence mà nguồn nêu, hay «không nêu».
- 5b. Giữ nguyên tới khi phần họ sản phẩm mở lại.

## Máy chọn và khai, anh gạch được

- **Nền khi không ai duyệt** (0028): áp nguồn anh đã đặt trong repo (tệp Figma, theme của thư viện); không có thì áp hướng
  khuyến nghị đứng đầu, ghi «máy chọn, chưa ai duyệt». Anh chọn khác thì lệnh áp lại, không mất gì.
- **Lựa chọn của phiên thiết lập** (0028) vào cùng danh sách đã khai với lựa chọn của màn, để anh gạch ở một chỗ.
- **Khoá của trang khuôn** (0026) giữ như bộ nghiệm thu đang đọc; mọi chữ máy viết trong đó là tiếng Anh.
- **Lượt đo lại** (0027) giữ vòng delivery-loop tắt ở CRM và Inventory như lượt mốc, theo lời anh «5a … vòng tắt»; thêm
  một cặp màn chẩn đoán ở Inventory với vòng bật, không phán ngưỡng.
- **Đề xuất đổi luật** (0029) gặp anh ở lần chấm kế tiếp, không thêm lần anh xuất hiện; người dựng được đề xuất đổi cả lời
  của chính anh, vì đường hướng cho phép thách thức mọi điều đã quyết, luôn kèm bản làm đúng luật.

Đổi hợp đồng của plugin (cần anh xem, nêu ở mục «Domain impact» của từng đề bài): 0026 thêm một khoá «nguồn» ở trang
khuôn; 0028 cho danh sách đã khai nhận lựa chọn của thiết lập; 0029 thêm ô «phục vụ điều gì» ở dòng sổ quyết định, loại
«đề xuất» ở hàng chờ, trang ghi chú phát hành và cờ ngày cho lệnh ghi lời bày màn. Không đổi `ontology/`.

## Cách đáp

Một lời cho cả tờ: «Theo khuyến nghị», tức 1a đến 5a, bốn đề bài được duyệt cùng các điều máy chọn ở trên. Muốn đổi câu
nào thì gõ số và chữ, ví dụ «Theo khuyến nghị, trừ 2b». Muốn gạch một điều máy chọn thì nêu điều ấy.

## Lời chủ repo

Ngày 2026-12-04, qua hai tờ bấm sau khi xem ba hình của ngăn chi tiết: «Phủ từ phải (Recommended)» (câu 2), «Có, vào sổ hết (Recommended)» (câu 3), «Bốn thứ gu (Recommended)» (câu 4), «Một chỗ ở gốc repo (Recommended)» (câu 1), «Bỏ cả câu ấy (Recommended)» (câu 5), và «Giữ cả năm (Recommended)» cho năm điều máy chọn. Tức «Theo khuyến nghị»: bốn đề bài được duyệt, trạng thái `approved`.
