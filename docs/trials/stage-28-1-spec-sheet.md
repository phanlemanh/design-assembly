# Tờ duyệt đề bài «Lời chủ repo đi đúng kênh» (mục 28.1)

Máy soạn ngày 2026-12-06, mở giai đoạn 28 «Lời chủ repo đi đúng kênh» của kế hoạch bản 2. Đề bài đầy đủ:
[0031 Lời chủ repo đi đúng kênh](../../wiki/specs/0031-the-owners-words-go-through-their-channels.md).

## Đề bài nói gì, nói gọn

Hôm nay một lời đáp của anh chỉ là vài dòng chữ trong sổ: «answered by Manh on …», hay khoá `answer` của một câu chờ. Tác
tử viết được những dòng ấy, và cổng tin chúng. Ở lượt 26.7 phiên thiết lập đã ghi màu nền đứng tên anh khi anh chưa đáp.
Câu hỏi gửi anh cũng chưa có một chỗ duy nhất: ở lượt 26.8, người dựng viết câu hỏi vào trang wiki và `CONTEXT.md`; trước đó
vào trang đề bài, vào thân commit, và viết tay vào hàng chờ. Người soát bắt được; cổng thì không.

Đề bài làm hai việc:

- **Lời đáp mang chữ ký của anh.** Mỗi lần anh đáp một tờ, `decide` in đúng những dòng sẽ ghi, rồi ký chúng bằng khoá của
  anh; cổng chỉ nhận lời có chữ ký khớp. Lời viết tay, lời ghi ngoài lệnh, lời sửa sau khi ký, lời ký bằng khoá khác: cổng
  đỏ, tường không mở. Bài kiểm của mục 28.2 cho thấy điều ấy bằng khoá bỏ đi.
- **Câu hỏi chỉ ở hàng chờ.** Một câu hỏi anh mà nhánh viết vào trang wiki, `CONTEXT.md`, chú thích mã hay lời commit làm
  cổng đỏ, nêu tệp và dòng. Câu đã có từ trước không đỏ. Không quét `docs/` và thư mục của bộ nghiệm thu: ở CRM và Inventory
  đó là chỗ các công cụ khác hỏi anh (82 dòng ở CRM).

Điều phải nói thật: tác tử chạy dưới tài khoản máy của anh, với git và GitHub của anh, nên trên một máy chỉ một thứ tách tay
anh khỏi tay nó: anh có mặt. Chữ ký chỉ chặn được tác tử khi khoá đòi anh chạm (khoá bảo mật, hay vân tay khi máy có). Với
khoá thường không đòi gì, đề bài chặn được lời viết tay và lời ghi ngoài lệnh, tức mọi ca đã thấy, nhưng không chặn được một
tác tử cố ý ký. `status` nói khoá của repo thuộc loại nào.

## Điều đổi với anh

- Mỗi tờ anh đáp: một lần chạm khoá, sau khi đọc các dòng `decide` vừa in. Không thêm câu nào.
- Một lần cho mỗi repo, lần đầu anh đáp sau bản 0.131.0: anh tự tạo một khoá và ghi nó bằng `decide --owner-key`, trên một
  nhánh chỉ có khoá ấy; anh gộp nhánh ấy, không máy nào gộp hộ. Máy không tạo khoá cho anh. Trước khi khoá có ở nhánh gốc,
  không lời đáp nào ghi được ở repo đã lên bản ấy; câu hỏi vẫn chờ. Lời anh đã đáp từ trước vẫn nhận như hôm nay, không hỏi
  lại.
- Lượt đo có người: người chạy chuyển lời anh qua `decide`, và anh chạm một lần cho mỗi tờ ở mỗi bản sao; lời chấm kín ký
  một lần cho cả tờ chấm.
- Mỗi lời đáp ký kèm câu hỏi hay dòng sổ nó đáp và repo của nó: câu hỏi đổi sau lời đáp thì lời ấy không còn tính; lời không
  chép được sang repo khác.
- Hợp đồng của plugin đổi ở bảy chỗ: thư mục mới `design/answers/` (lời đáp và chữ ký); tệp mới `design/owner-keys`; `decide`
  ký và từ chối khi không ký được, thêm cờ `--owner-key`; phép kiểm `decision-sheet` thêm hai phần (lời phải khớp chữ ký, câu
  hỏi ngoài hàng chờ), và tường `owner-calls`, sổ lỗi lọt, sổ cấu trúc chỉ đọc lời đã khớp; lối nối `structure-record --said`
  mà delivery-loop gọi cũng ký, lên bản 3; `status` có ba dòng mới; cổng cần `ssh-keygen` (có sẵn trên macOS, máy CI, và git
  cho Windows). Không đổi mô hình nghiệp vụ.
- Mục 28.3 đóng mười hai dòng báo sai của lát answers-kept-in-the-ledger (hôm nay 22 dòng trong lát, không phải 23: một dòng
  đã đóng theo đề bài 0028), mỗi dòng một bài kiểm đỏ trước.

## Điều máy chọn khi soạn, anh gạch được

- **Chữ ký riêng trên từng lần đáp, không dùng commit có chữ ký** (M1): không mất khi GitHub gộp PR kiểu squash, không cần
  anh cấu hình git để ký commit.
- **Không khoá thì không ghi lời** (M2): repo chưa ghi khoá thì `decide` không ghi lời nào, in cách ghi khoá. Gạch M2 thì lời
  không ký vẫn ghi, mang nhãn «chưa ký», và cổng chỉ giữ ở repo có khoá.
- **Nhận mọi loại khoá, nói thật loại nào** (M3): khuyến nghị một khoá riêng cho lời đáp, cần chạm, không dùng để đẩy mã. Gạch
  M3 thì chỉ nhận khoá bảo mật (loại `sk-`).
- **Lời cũ ở nhánh gốc được nhận, không ký lại** (M4): cổng chỉ đòi chữ ký cho lời một nhánh thêm hay đổi; không hỏi lại
  lời nào anh đã đáp.
- **Quét đúng bốn chỗ** (M5): trang `wiki/`, `CONTEXT.md`, chú thích mã, lời commit của nhánh; không `docs/`, không bộ nghiệm
  thu, không mô tả PR. Gạch M5 thì quét cả `docs/`, và mọi nhánh CRM có trang đề bài hỏi chủ kho sẽ đỏ.
- **Không có dấu để cổng bỏ qua một dòng** (M6): báo nhầm thì viết lại câu.
- **Một bộ dò cho danh sách và văn bản** (M7): bộ mà `decide --chosen` đã dùng, mở rộng theo câu thật («a question for the
  owner», «chủ kho chưa chốt») và siết để câu chỉ nhắc tới anh («bày cho chủ kho chọn») không bị bắt.
- **Lượt đo** (M8): lượt không người không có lời đáp nào; lượt có người thì anh chạm cho mỗi tờ ở mỗi bản sao; người chạy
  không chuyển lời thay anh.
- **Bốn dòng giới hạn mức nặng «cổng tin chữ» đóng, dòng thứ năm vẫn mở ở mức nặng** (M9): dòng ấy nay chỉ nói điều đề bài
  không hứa: khoá không đòi anh có mặt thì tác tử ký được; khoá đầu tiên ai đưa lên nhánh gốc cũng được; lời commit thẳng lên
  nhánh gốc không qua so sánh; anh chạm mà không đọc thì lời vẫn qua; dấu của một họ sản phẩm không ký. Những điều ấy không
  sửa được trên một máy.

## Cách đáp

Một câu: **Duyệt đề bài 0031 với các điều máy chọn M1–M9?** Đáp «Duyệt» là duyệt đề bài cùng bảy chỗ đổi hợp đồng và chín
điều máy chọn ở trên. Muốn gạch một điều thì nêu số của nó, ví dụ «Duyệt, gạch M5».
