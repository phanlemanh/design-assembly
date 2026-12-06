# Tờ duyệt đề bài «Thiết lập có kết quả định sẵn» (mục 27.1)

Máy soạn ngày 2026-12-06, mở giai đoạn 27 «Thiết lập chắc» của kế hoạch bản 2. Đề bài đầy đủ:
[0030 Thiết lập có kết quả định sẵn](../../wiki/specs/0030-setup-has-a-fixed-result.md).

## Đề bài nói gì, nói gọn

Ở lượt đo vừa rồi, cùng một bản plugin mà năm lần thiết lập làm năm kiểu. Ở ứng dụng mẫu, phiên tự thêm hai câu hỏi mà hai
ca kia không có. Ở bản có tệp Figma, thiết lập để lệnh kiểm đỏ. Ở CRM, phiên tự sửa lại commit của thiết lập và gỡ phần
chiều cao hàng mà trang luật vẫn đòi. Ở Inventory, phiên tự viết tay một câu chờ. Chỉ ca không người làm đúng: gọi một
lệnh, lệnh làm hết.

Đề bài làm cho mọi ca như ca không người:

- **Một lệnh, kết quả định sẵn.** Cùng repo, cùng bản plugin, cùng những điều phiên đáp, cùng ngày thì cùng một commit,
  từng tệp. Lượt thử ở mục 27.4 làm thiết lập hai lần trên hai bản sao của mỗi ca rồi so. Lượt ấy chạy không người: không
  ai đáp thẻ nào, nên anh không bị hỏi lại cho từng bản sao.
- **Phiên chỉ trả lời câu hỏi.** Lệnh in trước những điều nó cần phiên đáp (phiên có công cụ nào, có ai ngồi đó không, tệp
  thiết kế ở đâu, thư viện khối nào, lệnh kiểm nào khi repo không tự khai). Mọi tệp do lệnh viết; phiên không viết tay,
  không tự commit, không sửa lại commit, không gỡ phần lệnh đã đặt, không ghi lời đáp đứng tên anh khi anh chưa đáp. Phiên
  thấy điều gì sai thì nói, hay hỏi anh trên tờ khi hai điều đã quyết kéo ngược nhau, như đường hướng đã nói: làm đúng
  trước, rồi đề xuất.
- **Giữ bằng lệnh, không bằng lời dặn.** Lời dặn trong hướng dẫn đã có từ hai bản trước mà phiên vẫn lệch. Nên: trong lúc
  thiết lập, plugin chặn việc viết tay và tự commit; commit của thiết lập mang dấu để biết nó có bị sửa sau đó không. Dấu
  ấy mới là chỗ giữ chắc; phần chặn chỉ làm chậm việc lệch.
- **Luôn có đường ra.** Một lệnh bỏ thiết lập (`init --abandon`) dùng được lúc nào: giữa chừng thì trả các tệp về như cũ;
  sau khi commit thì đưa repo về nhánh cũ, hay làm một commit đảo lại, không xoá gì. Mỗi lần plugin chặn, nó nêu lệnh này.
- **Kết thúc xanh hay không commit.** Lệnh chạy lệnh kiểm của repo trước khi thiết lập ghi gì, rồi chạy lại trước khi
  commit; đỏ do thiết lập thì không commit và nói đó là lỗi của plugin. Repo phải cài gói sẵn; chưa cài thì lệnh dừng ngay,
  không ghi gì.
- **Nâng cấp cũng trong cùng lệnh.** Bản thử nâng cấp báo đỏ thì lệnh không ghi gì. Làm cho Inventory nâng xanh từ bản
  0.76.0 là mục 27.2; repo nhiều gói, nhánh gốc không tên `main`, repo chưa có sổ màn là mục 27.3. Cả hai có bài kiểm riêng.

Đề bài đổi hợp đồng của plugin ở năm chỗ, cần anh xem cùng tờ này: lời commit của thiết lập có hình cố định kèm dấu; lệnh
`init` có năm cờ mới (cho điều phiên đáp, và lệnh bỏ thiết lập); thiết lập nay chạy lệnh kiểm của repo, tức chạy mã của
repo, trong khi hôm nay nó hứa chỉ đọc; lệnh `status` có một dòng nói commit của thiết lập còn nguyên không; plugin có thêm
một rào trong lúc thiết lập. Không đổi mô hình nghiệp vụ.

## Một câu chờ anh

**1. Ở repo đã có màn vẽ bảng (như CRM), thiết lập có làm các hàng bảng đang có cao lên 44px không?**

Ngày 2026-12-04, khi chấm màn đơn hàng của ứng dụng mẫu, anh nói «a-orders: nhận B, bổ sung chiều cao từng hàng rõ ràng
hơn của A». Plugin đưa lời ấy thành hàng cao 44px, mặc định cho mọi repo. Nhưng đường hướng cũng nói: giữ thứ repo đã có,
không ghi đè khi không ai bảo thay. Ở CRM, phiên thấy hai điều ấy kéo ngược nhau và tự gỡ phần chiều cao. Từ nay phiên
không được gỡ, nên anh quyết.

CRM hôm nay: hàng bảng chỉ có chữ cao 41px; hàng có nhãn trạng thái, như màn Chiến dịch, đã cao khoảng 45px. Nên chọn 1b
không đổi gì ở màn Chiến dịch, còn các bảng chỉ có chữ cao thêm 3px mỗi hàng.

Màn Chiến dịch của CRM, ảnh chụp thật ở lượt đo 26.8 (bản sao mà phiên đã gỡ phần chiều cao, tức đúng như CRM hôm nay):

![Màn Chiến dịch của CRM hôm nay](stage-27-1-spec-sheet/crm-campaigns-today.png)

Cùng một bảng chỉ có chữ, máy vẽ lại từ đúng số đo trong mã bảng của CRM (không phải ảnh chụp màn thật), ở hai chiều cao:

![Bảng chỉ có chữ, cao như CRM hôm nay: 41px mỗi hàng](stage-27-1-spec-sheet/rows-today.png)

![Cùng bảng ấy, 44px mỗi hàng](stage-27-1-spec-sheet/rows-44px.png)

- 1a. **Khuyến nghị.** Giữ chiều cao của repo: hàng bảng ở màn đang có không đổi; màn mới dựng theo đúng chiều cao ấy, nên
  màn cũ và mới khớp nhau. 44px chỉ là mặc định ở repo chưa có màn vẽ bảng. Lý do: lời anh nói về màn mới của ứng dụng
  mẫu, không về màn đang chạy của CRM; ở CRM anh nhận cả hai bản ở hai lượt đo gần nhất. Sai khi: anh muốn mọi bảng trong
  mọi repo của anh cao như nhau ngay, kể cả màn cũ.
- 1b. Mọi hàng bảng cao 44px, cả ở màn đang có; báo cáo thiết lập nói bao nhiêu màn đổi theo.

## Điều máy chọn khi soạn, anh gạch được

- **Chặn bằng rào chỉ trong lúc thiết lập, và luôn có đường ra** (M1): từ lúc lệnh bắt đầu tới khi nó commit, plugin từ
  chối việc viết tay và tự commit; sau đó nó chỉ từ chối việc sửa lại chính commit ấy, tới khi có một commit khác đè lên.
  Mỗi lời từ chối nêu lệnh bỏ thiết lập. Ngoài lúc ấy không chặn gì. Vì lời dặn đã không giữ được ba lượt liền.
- **Lệnh kiểm đỏ thì không commit** (M2): lệnh kiểm được tách thành từng phần có tên và chạy cả trước lẫn sau thiết lập;
  phần đã đỏ từ trước được nêu và không chặn; tệp lệnh kiểm tự viết ra (báo cáo thử) không vào commit; đỏ do thiết lập thì
  tệp ở lại để xem, lời nói rõ lỗi của plugin và tên phần đỏ.
- **«Cùng commit» là cùng tệp, cùng lời commit, cùng gốc** (M3): không giả giờ commit để mã băm trùng.
- **Thiết lập không lên mạng** (M4): thư viện khối anh nêu được ghi lại, chưa ghim; ghim khi màn đầu dùng một khối. Khoá
  của thư viện chỉ ghi tên biến chứa nó, không bao giờ ghi khoá.
- **Dòng nhật ký của repo do lệnh viết, chữ cố định** (M5), chỉ khi repo có nhật ký đúng khuôn của sàn; ở Inventory nhật
  ký là tệp sinh ra, nên không viết.
- **Lượt thử 27.4 dùng phiên Claude thật, không người** (M6), cùng một câu giao cho mọi ca, chỉ khác tệp thiết kế, thư viện
  khối, và lệnh kiểm của CRM; câu giao không nêu tuyến và không bảo phiên commit.
- **Phông tải về lúc dựng ghi theo tên** (M7): Inter ở Inventory không là gói đã cài hay tệp trong repo; lúc dựng, Next
  tải nó từ Google. Sổ nguồn ghi tên phông, độ đậm, và bộ nạp cùng bản của nó mà repo đã khoá; repo không đổi gì. Vì: không
  đụng tới mã của repo, cùng repo thì cùng dòng ghi, và đó chỉ là một dòng sổ, gạch đi dễ. Sai khi: anh muốn giữ đúng từng
  byte của tệp phông, hay bản dựng phải chạy không cần mạng; khi ấy phải chép tệp phông vào repo và đổi cách nạp.

## Cách đáp

Một lời cho cả tờ: «Theo khuyến nghị», tức 1a, đề bài được duyệt cùng năm chỗ đổi hợp đồng và bảy điều máy chọn ở trên.
Muốn đổi thì gõ «Theo khuyến nghị, trừ 1b». Muốn gạch một điều máy chọn thì nêu số của nó, ví dụ «gạch M7».
