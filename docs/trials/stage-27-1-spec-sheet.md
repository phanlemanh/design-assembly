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
  thấy điều gì sai thì nói, như đường hướng đã nói: làm đúng trước, rồi đề xuất.
- **Giữ bằng lệnh, không bằng lời dặn.** Lời dặn trong hướng dẫn đã có từ hai bản trước mà phiên vẫn lệch. Nên: trong lúc
  thiết lập, plugin chặn việc viết tay và tự commit; commit của thiết lập mang dấu để biết nó có bị sửa sau đó không. Dấu
  ấy mới là chỗ giữ chắc; phần chặn chỉ làm chậm việc lệch.
- **Luôn có đường ra.** Một lệnh bỏ thiết lập (`init --abandon`) dùng được lúc nào. Giữa chừng: nó trả mọi tệp thiết lập
  đã đổi về như cũ, kể cả tệp cấu hình git không theo dõi (nó giữ bản cũ để trả lại, không xoá), và nêu tên từng tệp. Sau
  khi commit: nó đưa repo về nhánh lúc bắt đầu (commit ghi nhánh ấy), hay làm một commit đảo lại; không xoá gì, không viết
  lại lịch sử. Mỗi lần plugin chặn, nó nêu lệnh này.
- **Kết thúc xanh hay không commit.** Lệnh chạy lệnh kiểm của repo trước khi thiết lập ghi gì, rồi chạy lại trước khi
  commit, từng phần nhỏ có tên; phần đỏ được chạy lại một lần trước khi chặn. Đỏ do thiết lập thì không commit và nói đó là
  lỗi của plugin. Repo phải cài gói sẵn; chưa cài thì lệnh dừng ngay, không ghi gì.
- **Nâng cấp cũng trong cùng lệnh.** Bản thử nâng cấp báo đỏ thì lệnh không ghi gì. Làm cho Inventory nâng xanh từ bản
  0.76.0 là mục 27.2; repo nhiều gói, nhánh gốc không tên `main`, repo chưa có sổ màn là mục 27.3. Cả hai có bài kiểm riêng.

## Điều đổi với anh

- Lần thiết lập tới ở repo nào cũng ra một commit xanh, giống hệt nhau nếu chạy lại; không còn câu chờ do phiên tự đặt.
- `status` nói commit thiết lập còn nguyên, đã bị sửa, hay đã bỏ.
- Hợp đồng của plugin đổi ở năm chỗ: lời commit của thiết lập có hình cố định kèm dấu; lệnh `init` có năm cờ mới (cho điều
  phiên đáp, và lệnh bỏ thiết lập); thiết lập nay chạy lệnh kiểm của repo, tức chạy mã của repo, trong khi hôm nay nó hứa
  chỉ đọc; lệnh `status` có một dòng về commit của thiết lập; plugin có thêm một rào trong lúc thiết lập. Không đổi mô hình
  nghiệp vụ.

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
  khối, và lệnh kiểm của CRM; câu giao không nêu tuyến và không bảo phiên commit. CRM chạy không có địa chỉ cơ sở dữ liệu,
  để thử điều máy mới đọc từ mã: lệnh kiểm của CRM không cần nó.
- **Phông tải về lúc dựng ghi theo tên** (M7): Inter ở Inventory không là gói đã cài hay tệp trong repo; lúc dựng, Next
  tải nó từ Google. Sổ nguồn ghi tên phông, độ đậm, và bộ nạp cùng bản của nó mà repo đã khoá; repo không đổi gì. Sai khi:
  anh muốn giữ đúng từng byte của tệp phông, hay bản dựng phải chạy không cần mạng.
- **Ở repo đã có màn vẽ bảng, hàng bảng giữ chiều cao repo đang có** (M8): màn đang có không đổi, màn mới dựng theo cùng
  chiều cao; 44px chỉ là mặc định ở repo chưa có màn vẽ bảng. Ngày 2026-12-04 anh nói «a-orders: nhận B, bổ sung chiều cao
  từng hàng rõ ràng hơn của A», về màn đơn hàng của ứng dụng mẫu; việc đưa 44px vào mọi repo, kể cả màn đang có, là plugin
  tự mở rộng, không là lời anh. Nên máy giữ như hôm nay và khai. Sai khi: anh muốn mọi bảng ở mọi repo cao như nhau ngay,
  kể cả màn cũ; gạch M8 là xong, mọi hàng bảng thành 44px.

  Ở CRM hôm nay: bảng thường cao 37px mỗi hàng; bảng dữ liệu (như màn Chiến dịch) 41px, hàng có nhãn trạng thái khoảng
  45px. Gạch M8 thì màn Chiến dịch gần như không đổi, còn bảng thường cao thêm 7px mỗi hàng.

  Màn Chiến dịch của CRM, ảnh chụp thật ở lượt đo 26.8, trên bản sao chưa cài plugin; bốn chiến dịch do người chạy nạp
  vào để chụp:

  ![Màn Chiến dịch của CRM hôm nay](stage-27-1-spec-sheet/crm-campaigns-today.png)

  Một bảng thường của CRM, máy vẽ lại từ đúng số đo trong mã bảng của CRM (không phải ảnh chụp màn thật), ở hai chiều cao:

  ![Bảng thường của CRM hôm nay: 37px mỗi hàng](stage-27-1-spec-sheet/rows-today.png)

  ![Cùng bảng ấy, 44px mỗi hàng](stage-27-1-spec-sheet/rows-44px.png)

## Cách đáp

Một câu: **Duyệt đề bài 0030 với các điều máy chọn M1–M8?** Đáp «Duyệt» là duyệt đề bài cùng năm chỗ đổi hợp đồng và tám
điều máy chọn ở trên. Muốn gạch một điều thì nêu số của nó, ví dụ «Duyệt, gạch M8».

## Lời chủ repo

2026-12-06, chủ repo đáp: «Duyệt». Đề bài 0030 được duyệt cùng năm chỗ đổi hợp đồng và tám điều máy chọn M1–M8, không
gạch điều nào.
