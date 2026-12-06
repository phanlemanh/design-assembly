# Tờ duyệt đề bài «Lời chủ repo đi đúng kênh» (mục 28.1)

Máy soạn ngày 2026-12-06, mở giai đoạn 28 «Lời chủ repo đi đúng kênh» của kế hoạch bản 2; sửa cùng ngày sau lượt soát độc
lập của PR 307. Đề bài đầy đủ: [0031 Lời chủ repo đi đúng kênh](../../wiki/specs/0031-the-owners-words-go-through-their-channels.md).

## Đề bài nói gì, nói gọn

Hôm nay một lời đáp của anh chỉ là vài dòng chữ trong sổ: «answered by Manh on …», hay khoá `answer` của một câu chờ. Tác
tử viết được những dòng ấy, và cổng tin chúng. Ở lượt 26.7 phiên thiết lập đã ghi màu nền đứng tên anh khi anh chưa đáp.
Câu hỏi gửi anh cũng chưa có một chỗ duy nhất: ở lượt 26.8, người dựng viết câu hỏi vào trang wiki và `CONTEXT.md`; trước đó
vào trang đề bài, vào thân commit, và viết tay vào hàng chờ. Người soát bắt được; cổng thì không.

Đề bài làm hai việc:

- **Lời đáp chỉ vào sổ qua lệnh.** `decide` (và lối của delivery-loop) viết mỗi lần anh đáp thành một tệp lời đáp có dấu;
  cổng chỉ nhận lời khớp một tệp như thế, đúng câu hỏi ấy, lời mới nhất. Lời viết tay vào sổ, tệp sửa tay, lời cho một câu hỏi
  đã đổi: cổng đỏ, tường không mở. Bài kiểm của mục 28.2 cho thấy điều ấy.
- **Câu hỏi chỉ ở hàng chờ.** Trên nhánh dựng màn hay thiết lập, một câu hỏi anh mà nhánh viết vào trang `wiki/entities/`,
  `CONTEXT.md`, chú thích mã hay lời commit làm cổng đỏ, nêu tệp và dòng. Câu đã có từ trước không đỏ; dòng trạng thái như
  «chờ chủ repo duyệt» không là câu hỏi; chú thích do plugin viết không bị quét, nên lên bản mới không đỏ.

## Đề bài đọc kế hoạch thế nào

Duyệt đề bài là nhận cách đọc này; commit ghi lời duyệt sửa chữ hai dòng «xong khi» trong kế hoạch cho khớp.

- Dòng «xong khi» hai được đọc hẹp hơn chữ của kế hoạch: chỉ trên nhánh dựng màn hay thiết lập, chỉ ở `wiki/entities/`,
  `CONTEXT.md`, chú thích mã và lời commit, và chỉ câu nêu chủ repo cùng một chữ chờ quyết. «Chủ kho chưa chốt điều này»
  viết vào `wiki/decisions/`, hay một câu hỏi trên nhánh không dựng màn, vẫn xanh.
- Dòng «xong khi» một chứng rằng lời tác tử viết tay vào sổ bị từ chối; nó không chứng tác tử không viết được lời đáp. Mục
  28.1 hỏi «một kênh mà tác tử không viết được»: chỉ lớp ký với khoá đòi chạm, và anh đọc trước khi chạm, tới gần điều ấy.
  Gạch M2 (chỉ lớp mặc định) thì giai đoạn đóng mà không đạt mục 28.1 như chữ của nó.

## Hai lớp, và giá của mỗi lớp

Tác tử chạy dưới tài khoản máy của anh, với git và GitHub của anh, nên trên một máy chỉ một thứ tách tay anh khỏi tay nó: anh
có mặt, và anh đọc. Vì thế đề bài có hai lớp.

- **Lớp mặc định, ở mọi repo: anh không làm thêm gì.** Chặn mọi lời viết tay, trừ khi tác tử tự tính dấu. Không chặn một tác tử gọi chính lệnh `decide`
  đứng tên anh, như người chạy lượt đo đã làm ở 26.4, 26.6 và 26.7.
- **Lớp ký, chỉ ở repo anh tự bật** bằng cách ghi một khoá của anh (một nhánh chỉ có khoá, anh tự gộp). Từ đó cổng của repo
  ấy đòi chữ ký trên mỗi tệp lời đáp. Với khoá thường, tác tử trên máy anh vẫn ký được: lớp này chỉ thêm việc chặn lời từ nơi
  không có khoá. Với khoá đòi chạm (khoá bảo mật, vân tay), nó chặn được tác tử **chỉ khi anh đọc tệp lời đáp rồi mới chạm**:
  chạm mà không đọc thì lời tác tử viết vẫn qua, và tác tử có thể xin chữ ký lúc anh tưởng chạm cho việc khác. Giá: một lần chạm
  mỗi tờ anh đáp, đúng lúc lệnh của tác tử đang chờ, và một lần mỗi lệnh `structure-record --said`: ở cổng phạm vi của delivery-loop, và khi người dựng màn ghi lời anh về
  cách bày màn qua lệnh ấy, như trang luật dặn (một lần mỗi việc cho cả repo, thêm một lần mỗi hàng riêng của một thực thể).
- **Lượt đo**, cả lượt cuối 31 (năm ca × hai bản = mười bản sao), chạy lớp mặc định: anh không ghi khoá, không chạm lần nào.

Điều không lớp nào làm được trên một máy: một nhánh sửa chính bản chép công cụ của cổng thì cổng nói gì cũng được (`status`
nói khi bản chép bị sửa); khoá đầu tiên ai đưa lên nhánh gốc thì là chủ. Năm dòng giới hạn mức nặng «cổng tin chữ» vẫn mở, ghi
chú thu hẹp về đúng các điều ấy.

## Điều đổi với anh

- Lớp mặc định: không thêm câu nào, không thêm lần chạm nào. Lời anh đã đáp từ trước vẫn nhận như hôm nay, không hỏi lại.
- Lớp ký: chỉ khi anh bật, theo giá ở trên. Máy không tạo khoá cho anh.
- Hợp đồng của plugin đổi ở bảy chỗ: thư mục mới `design/answers/` (tệp lời đáp có dấu, ở mọi repo); tệp `design/owner-keys`
  (chỉ ở repo bật lớp ký); `decide` viết tệp lời đáp, ký khi repo có khoá, thêm cờ `--owner-key`; lối nối `structure-record
--said` mà delivery-loop gọi cũng viết tệp ấy, vẫn bản 2, nên bộ nghiệm thu không phải đổi; phép kiểm `decision-sheet` thêm
  hai phần (lời phải khớp kênh, câu hỏi ngoài hàng chờ), và tường `owner-calls`, sổ lỗi lọt, sổ cấu trúc chỉ đọc lời đã khớp;
  `status` có ba dòng mới; lớp ký cần `ssh-keygen` (có sẵn trên macOS, máy CI, và git cho Windows). Không đổi mô hình nghiệp
  vụ.
- Mục 28.3 đóng mười hai dòng báo sai của lát answers-kept-in-the-ledger (hôm nay 22 dòng trong lát, không phải 23: một dòng
  đã đóng theo đề bài 0028), mỗi dòng một bài kiểm đỏ trước.

## Điều máy chọn khi soạn, anh gạch được

M1 không độc lập: gạch M1 thay cả cách làm lời đáp (cơ chế 1 đến 4). Các điều khác gạch riêng được.

- **Hai lớp** (M1): dấu của lệnh ở mọi repo, chữ ký chỉ ở repo anh bật. Gạch M1 thì về bản đầu: chữ ký bắt buộc ở mọi repo;
  repo chưa ghi khoá không ghi được lời nào; mọi bản sao của lượt đo phải ghi khoá, và anh chạm cho mỗi tờ ở mỗi bản.
- **Lớp ký dựng ngay trong 28.2** (M2). Gạch M2 thì 28.2 chỉ dựng lớp mặc định, lớp ký vào danh sách gác lại.
- **Lớp ký nhận mọi loại khoá, nói thật loại nào** (M3). Gạch M3 thì chỉ nhận khoá bảo mật (loại `sk-`).
- **Lời cũ ở nhánh gốc được nhận, không viết lại** (M4): không hỏi lại lời nào anh đã đáp.
- **Quét bốn chỗ** (M5): `wiki/entities/`, `CONTEXT.md`, chú thích mã, lời commit; không `docs/`, không bộ nghiệm thu, không
  các trang wiki khác. Câu hỏi ở trang đề bài trong `docs/` (ca Inventory 26.6) vẫn không phủ. Gạch M5 thì quét cả `docs/`, và
  nhánh dựng màn nào của CRM có trang đề bài hỏi chủ kho cũng đỏ.
- **Chỉ quét nhánh dựng màn hay thiết lập** (M6). Gạch M6 thì quét mọi nhánh, và nhánh sửa plugin của kho này đỏ vì chú thích
  trong mã của chính plugin.
- **Trạng thái duyệt không là câu hỏi** (M7): bộ dò cho văn bản không bắt «duyệt», «to be confirmed», «hỏi chủ …», dấu hỏi
  (trừ ở lời commit). Gạch M7 thì «chờ chủ kho duyệt …» cũng đỏ, và mọi trang nháp cần cách viết khác cho dòng trạng thái.
- **Không có dấu để cổng bỏ qua một dòng** (M8): báo nhầm thì viết lại câu.
- **Lượt đo chạy lớp mặc định** (M9): người chạy vẫn chuyển lời anh qua `decide`, và tờ chạy ghi lời anh cạnh lời nó ghi. Gạch
  M9 thì bản sao chạy lớp ký: mười lần ghi khoá ở lượt cuối, một lần chạm mỗi tờ ở mỗi bản.
- **Năm dòng giới hạn mức nặng giữ mở, thu hẹp** (M10): không dòng nào đóng, vì tác tử gọi `decide` đứng tên anh vẫn qua.
  Gạch M10 thì bốn dòng gộp vào dòng `decide-cannot-tell-who-wrote-the-answers`.

## Cách đáp

Một câu: **Duyệt đề bài 0031 với các điều máy chọn M1–M10?** Đáp «Duyệt» là duyệt đề bài cùng bảy chỗ đổi hợp đồng và mười
điều máy chọn ở trên. Muốn gạch một điều thì nêu số của nó, ví dụ «Duyệt, gạch M2».

## Lời chủ repo

2026-12-07, chủ repo đáp: «Duyệt». Đề bài 0031 được duyệt cùng bảy chỗ đổi hợp đồng, cách đọc hai dòng «xong khi» một và
hai, và mười điều máy chọn M1–M10, không gạch điều nào.
