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
  từng tệp. Lượt thử ở mục 27.4 làm thiết lập hai lần trên hai bản sao của mỗi ca rồi so.
- **Phiên chỉ trả lời câu hỏi.** Lệnh in trước những điều nó cần phiên đáp (phiên có công cụ nào, có ai ngồi đó không, tệp
  thiết kế ở đâu, thư viện khối nào). Mọi tệp do lệnh viết; phiên không viết tay, không tự commit, không sửa lại commit,
  không gỡ phần lệnh đã đặt, không ghi lời đáp đứng tên anh khi anh chưa đáp. Phiên thấy điều gì sai thì nói, hay hỏi anh
  trên tờ khi hai điều đã quyết kéo ngược nhau, như đường hướng đã nói: làm đúng trước, rồi đề xuất.
- **Giữ bằng lệnh, không bằng lời dặn.** Lời dặn trong hướng dẫn đã có từ hai bản trước mà phiên vẫn lệch. Nên: trong lúc
  thiết lập, plugin chặn việc viết tay và tự commit; commit của thiết lập mang dấu để biết nó có bị sửa sau đó không.
- **Kết thúc xanh hay không commit.** Lệnh chạy lệnh kiểm của repo trước khi commit; đỏ thì không commit và nói đó là lỗi
  của plugin.
- **Nâng cấp cũng trong cùng lệnh.** Bản thử nâng cấp báo đỏ thì lệnh không ghi gì. Làm cho Inventory nâng xanh từ bản
  0.76.0 là mục 27.2; repo nhiều gói, nhánh gốc không tên `main`, repo chưa có sổ màn là mục 27.3. Cả hai có bài kiểm riêng.

Đề bài đổi hợp đồng của plugin ở bốn chỗ, cần anh xem cùng tờ này: lời commit của thiết lập có hình cố định kèm dấu; lệnh
`init` có ba cờ mới cho điều phiên đáp; lệnh `status` có một dòng nói commit của thiết lập còn nguyên không; plugin có thêm
một rào trong lúc thiết lập. Không đổi mô hình nghiệp vụ.

## Hai câu chờ anh

Chỉ hai điều là của anh: một chỗ hai điều đã quyết kéo ngược nhau, và một điều anh đã giữ lại để tự quyết.

**1. Ở repo đã có màn vẽ bảng (như CRM), thiết lập có làm các hàng bảng đang có cao lên 44px không?**

Lời anh ngày 2026-12-04 «hàng của bảng rõ hơn» thành mặc định 44px cho mọi repo. Nhưng đường hướng cũng nói: giữ thứ repo
đã có, không ghi đè khi không ai bảo thay. Ở CRM, phiên thấy hai điều ấy kéo ngược nhau và tự gỡ phần chiều cao. Từ nay
phiên không được gỡ, nên anh quyết.

- 1a. **Khuyến nghị.** Giữ chiều cao của repo: hàng bảng ở màn đang có không đổi; màn mới dựng theo đúng chiều cao ấy, nên
  màn cũ và mới khớp nhau. 44px chỉ là mặc định ở repo chưa có màn vẽ bảng. Lý do: lời anh nói về màn mới của ứng dụng
  mẫu, không về màn đang chạy của CRM; ở CRM anh nhận cả hai bản ở hai lượt đo gần nhất. Sai khi: anh muốn mọi bảng trong
  mọi repo của anh cao như nhau ngay, kể cả màn cũ.
- 1b. Mọi hàng bảng cao 44px, cả ở màn đang có; báo cáo thiết lập nói bao nhiêu màn đổi theo.

Muốn xem trước thì đáp «xem hình câu 1»: máy chụp một màn của CRM ở hai chiều cao để anh chọn bằng mắt.

**2. Phông chữ không nằm trong repo mà tải về lúc dựng (Inter ở Inventory) thì ghi giữ thế nào?**

Sổ nguồn hôm nay chỉ ghi được phông là một gói đã cài hay một tệp trong repo. Inter ở Inventory là cả hai không: lúc dựng,
Next tải nó từ Google. Anh đã để điều này lại cho mình quyết (ngày 2026-12-02).

- 2a. **Khuyến nghị.** Ghi theo tên: tên phông, độ đậm, và bộ nạp cùng bản của nó mà repo đã khoá. Repo không đổi gì. Lý
  do: không đụng tới mã của repo, và cùng repo thì cùng dòng ghi. Sai khi: anh muốn giữ đúng từng byte của tệp phông, vì
  Google có thể đổi tệp mà giữ tên, hay bản dựng phải chạy được không cần mạng.
- 2b. Tải tệp phông vào repo và đổi cách nạp sang tệp ấy: giữ từng byte, nhưng đổi mã và cách nạp phông của repo.

## Điều máy chọn khi soạn, anh gạch được

- **Chặn bằng rào chỉ trong lúc thiết lập** (M1): từ lúc lệnh bắt đầu tới khi nó commit, plugin từ chối việc viết tay và
  tự commit; sau đó nó chỉ từ chối việc sửa lại chính commit ấy, tới khi có một commit khác đè lên. Ngoài lúc ấy không chặn
  gì. Vì lời dặn đã không giữ được ba lượt liền.
- **Lệnh kiểm đỏ thì không commit** (M2): tệp ở lại để xem, lời nói rõ lỗi của plugin; phép kiểm đã đỏ từ trước được nêu
  và không chặn.
- **«Cùng commit» là cùng tệp, cùng lời commit, cùng gốc** (M3): không giả giờ commit để mã băm trùng.
- **Thiết lập không lên mạng** (M4): thư viện khối anh nêu được ghi lại, chưa ghim; ghim khi màn đầu dùng một khối.
- **Dòng nhật ký của repo do lệnh viết, chữ cố định** (M5), chỉ khi repo có nhật ký đúng khuôn của sàn.
- **Lượt thử 27.4 dùng phiên Claude thật** (M6), cùng một câu giao cho mọi ca, chỉ khác tệp thiết kế và thư viện khối;
  câu giao không nêu tuyến và không bảo phiên commit.

## Cách đáp

Một lời cho cả tờ: «Theo khuyến nghị», tức 1a, 2a, đề bài được duyệt cùng bốn chỗ đổi hợp đồng và sáu điều máy chọn ở
trên. Muốn đổi câu nào thì gõ số và chữ, ví dụ «Theo khuyến nghị, trừ 1b». Muốn gạch một điều máy chọn thì nêu điều ấy.
