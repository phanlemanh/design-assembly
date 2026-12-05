# Báo cáo tổng kết giai đoạn 26: Rà theo đường hướng

Máy soạn ngày 2026-12-05, sau lượt đo lại 26.8, trước khi xin lời anh đóng giai đoạn. Báo cáo đặt lúc bắt đầu cạnh lúc kết
thúc: anh muốn gì, giai đoạn hứa gì, và đã đạt được gì. Số lấy từ các tệp lượt đo ở `docs/scoreboard/runs/`, mục «Kết quả»
của các tờ chạy, quyết định [0163](../../wiki/decisions/0163-stage-26-review-against-the-charter.md) và
[đường hướng](../../wiki/charter.md); máy không đo thêm gì cho báo cáo này.

## 1. Lúc bắt đầu (2026-12-02)

**Đường hướng vừa được duyệt.** Ngày 2026-12-02 anh duyệt đường hướng bản 1: trao cho Claude Code quyền tối đa để dựng màn
trong khuôn khổ những quyết định thiết kế đã chốt, và anh chỉ xuất hiện ở quyết định thật sự là của anh. Ngày 2026-12-03,
bản 2 thêm nguyên tắc N9: cố vấn dẫn, anh chọn bằng mắt.

**Plugin lúc ấy chưa đi đúng hướng ấy.** Lượt đo hai (giai đoạn 21, chỉ trên ứng dụng mẫu, ba màn) có 4 trong 5 ngưỡng
chết: quyết định lặng lẽ (bản có plugin tới 15, ngưỡng 5), độ lệch so với sổ, nhận ngay lần đầu, câu hỏi. Anh chấm kín «A»
cả ba màn, và hai trong ba chữ A ấy là bản không plugin.

**Bằng chứng chỉ đến từ một repo.** Mọi lượt đo tới lúc ấy chạy trên ứng dụng mẫu của kho này. Dòng gác lại
`trials-on-this-repository-only` còn mở: không ai biết plugin làm gì trên một repo đang chạy, một repo đã dùng bản cũ, hay
một repo đi từ tệp thiết kế.

**Anh sửa hướng của kế hoạch.** Bản đề xuất đầu neo vào ca của anh: một tệp .fig, một tài khoản registry, delivery-loop
dựng màn, và điều anh khó chịu nhất là các màn không nhất quán. Anh sửa: plugin được làm để đúng trên nhiều trường hợp và
nhiều giai đoạn repo, nên việc rà phải khái quát, không giải một tình huống. Anh nêu hai repo anh đang làm, Inventory và
CRM, để đưa vào bộ ca.

## 2. Ý định

Từ lời anh, giai đoạn 26 đặt sáu ý định (quyết định 0163):

1. **Hợp đồng đầu ra trước, cầu nối sau.** Định nghĩa một lần «bản design system» gồm những phần nào, rồi rà mỗi tuyến và
   mỗi lớp nguồn theo hợp đồng ấy, thay vì rà từng công cụ ở từng ca.
2. **Tên công cụ thành lớp nguồn.** Ca của anh lộ ra một lớp chưa có: nguồn khuôn.
3. **Bằng chứng từ nhiều repo**, không từ một ứng dụng mẫu.
4. **Thước là đường hướng**, không là ca ồn nhất.
5. **Plugin chạy được một mình**: ô «không có nguồn nào» là ô bắt buộc.
6. **Nhất quán phải đo được ở mọi repo**, bằng máy, không bằng cảm nhận.

## 3. Mục tiêu và điều hứa

Giai đoạn phục vụ cả bốn mục tiêu của đường hướng, kèm một điều kiện chung:

| Mục tiêu  | Nói gì                                                                            |
| --------- | --------------------------------------------------------------------------------- |
| G1        | Màn dựng ra được anh nhận ngay                                                    |
| G2        | Anh chỉ xuất hiện ở quyết định thật là của anh                                    |
| G3        | Điều hệ thiết kế đã quyết được tuân thủ tuyệt đối                                 |
| G4        | Hệ thiết kế tốt lên theo thời gian: luật lỗi thời được đổi, lời chê không lặp lại |
| Điều kiện | Repo nào cũng cài được, ở giai đoạn nào cũng dùng được, plugin chạy được một mình |

Giai đoạn đóng khi ba dòng «xong khi» đứng:

1. Bộ ca, hợp đồng «Bản design system» và bảng rà năng lực có lời anh.
2. Bốn đề bài S1 đến S4 được anh duyệt, mỗi đề bài có mục «Charter fit» và bài kiểm đỏ trước khi có mã.
3. Lượt đo trên cả năm ca: mỗi ca tới bảy phần của hợp đồng hay nêu phần nào chưa tới, và thước nhất quán cùng «anh nhận
   ngay» (K2) qua ngưỡng anh chốt trước khi có số.

Kế hoạch ban đầu có sáu mục. Anh thêm 26.7 (ngày 2026-12-04) và 26.8 (ngày 2026-12-05), mỗi lần sau khi lượt đo lại cho
thấy dòng thứ ba chưa đứng.

## 4. Đã làm

| Mục  | Việc                                                                              | Kết quả                                          |
| ---- | --------------------------------------------------------------------------------- | ------------------------------------------------ |
| 26.1 | Bộ năm ca: ứng dụng mẫu, ứng dụng mẫu có Figma, CRM, Inventory, không người quyết | Anh «Giữ cả năm ca»; phủ 62 trên 115 cặp giá trị |
| 26.2 | Hợp đồng «Bản design system»: bảy phần mọi tuyến phải tới                         | Đề bài 0025, anh duyệt                           |
| 26.3 | Rà hai mươi năng lực của plugin theo đường hướng                                  | 6 giữ, 12 sửa, 2 đóng băng, 0 bỏ                 |
| 26.4 | Thước nhất quán, lệnh in bảy phần, lượt đo mốc trên năm ca                        | PR 275, plugin 0.118.0; sống 4, chết 5           |
| 26.5 | Bốn đề bài theo cơ chế: khung nền, giao kèo với người dựng, một ngồi, hệ sống     | Đề bài 0026 đến 0029, anh duyệt                  |
| 26.6 | Dựng theo bốn đề bài, đo lại                                                      | PR 280 đến 285, v0.122.0; sống 5, chết 4         |
| 26.7 | Sửa lỗi lộ ra ở 26.6, đo lại                                                      | PR 287 đến 291, v0.124.0; sống 5, chết 4         |
| 26.8 | Sửa lỗi lộ ra ở 26.7, đo lại                                                      | PR 292 đến 296, v0.126.0; sống 6, chết 3         |

## 5. Đã đạt được

### Theo ý định

| Ý định                       | Lúc bắt đầu                                                    | Sau giai đoạn 26                                                                                  | Đạt      |
| ---------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | -------- |
| Hợp đồng đầu ra              | Không có định nghĩa «bản design system»                        | Bảy phần (đề bài 0025) và một lệnh chỉ đọc in phần nào tới, ở bất kỳ repo nào (`audit --parts`)   | Đạt      |
| Tên công cụ thành lớp nguồn  | Năng lực gắn với tên công cụ                                   | Hai mươi năng lực rà theo phần và lớp nguồn; thêm lớp nguồn khuôn (đề bài 0026)                   | Đạt      |
| Bằng chứng từ nhiều repo     | Một ứng dụng mẫu                                               | Năm ca, trong đó hai repo thật của anh; bốn lượt đo trên cả năm ca. Chưa có repo ngoài họ OneHub  | Một phần |
| Thước là đường hướng         | Không có thước cho điều anh khó chịu nhất: màn không nhất quán | Ngưỡng của ba thước nhất quán anh chốt trước khi có số; mọi lượt đo đặt cạnh nhau trên cùng thước | Đạt      |
| Plugin chạy được một mình    | Chưa thử                                                       | Ứng dụng mẫu và ca không người quyết tới đủ bảy phần, không cần nguồn ngoài                       | Đạt      |
| Nhất quán đo được ở mọi repo | Không có thước                                                 | Ba thước máy đếm ở mọi repo; bản có plugin ở 0 cả ba, ở cả năm ca                                 | Đạt      |

### Theo mục tiêu

| Mục tiêu                           | Lúc bắt đầu (lượt mốc 26.4)                  | Sau giai đoạn 26 (lượt 26.8)                                                                                                | Đạt      |
| ---------------------------------- | -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | -------- |
| G1, anh nhận ngay                  | Bản có plugin 4/8, bản không plugin 4/8: hòa | Bản có plugin 7/8, bản không plugin 5/8. Ở CRM và Inventory anh nhận cả hai bản                                             | Đạt      |
| G2, anh chỉ ở quyết định thật      | Quyết định lặng lẽ sống; câu hỏi sai chết    | Quyết định lặng lẽ vẫn sống; câu hỏi sai vẫn chết, còn một câu đi sai chỗ, và người dựng còn viết câu hỏi ngoài hàng chờ    | Một phần |
| G3, tuân thủ tuyệt đối             | Nhất quán 0; độ lệch so với sổ chết          | Nhất quán 0 ở cả năm ca; độ lệch so với sổ vẫn 1 đến 7 ở mọi màn của bản có plugin                                          | Một phần |
| G4, lời chê không lặp lại          | Chưa đo                                      | Bộ lọc ở Đơn hàng, ứng dụng mẫu, bị anh chê hai lượt liền, dù lượt sau người dựng đã làm theo lời anh                       | Chưa     |
| Điều kiện: repo nào, giai đoạn nào | Chưa đo                                      | Ứng dụng mẫu và ca không người: đủ bảy phần. Có Figma: thiếu một. CRM: thiếu ba. Inventory: nâng từ 0.76.0 lên 0.126.0 hỏng | Một phần |

### Theo dòng «xong khi»

| Dòng                                                 | Đứng | Bằng chứng                                                                                                                                        |
| ---------------------------------------------------- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bộ ca, hợp đồng, bảng rà có lời anh                  | Có   | «Giữ cả năm ca», «Theo khuyến nghị» cho đề bài 0025, «Tôi duyệt theo khuyến nghị» cho bảng rà; `make cases-check` xanh                            |
| Bốn đề bài duyệt, có «Charter fit», kiểm đỏ trước    | Có   | Đề bài 0026 đến 0029, anh đáp 1a–5a; `make charter-check` xanh                                                                                    |
| Lượt đo năm ca, bảy phần, nhất quán và K2 qua ngưỡng | Có   | Lượt `2026-12-05-rerun-268.json`; `node tools/scoreboard_run.mjs --check` xanh; `judge` phán D1, D2, D3 sống; K2 phán bằng tay là sống (7 trên 8) |

## 6. Bốn lượt đo cạnh nhau

**Ngưỡng** (theo bảng ở mục «Kết quả» của tờ chạy 26.8; cột «Mục tiêu» là máy xếp theo nghĩa của thước, anh gạch được):

| Ngưỡng                         | Mục tiêu | Lượt mốc | 26.6  | 26.7  | 26.8  |
| ------------------------------ | -------- | -------- | ----- | ----- | ----- |
| Quyết định lặng lẽ (M1)        | G2       | sống     | sống  | sống  | sống  |
| Độ lệch so với sổ              | G3       | chết     | chết  | chết  | chết  |
| Anh nhận ngay (K2)             | G1       | chết     | sống  | sống  | sống  |
| Lời anh cho một màn (M4)       | G4       | chết     | chết  | chết  | chết  |
| Câu hỏi sai (M3)               | G2       | chết     | chết  | chết  | chết  |
| Chi phí token                  | —        | sống     | sống  | sống  | sống  |
| Mỗi nhu cầu một linh kiện (D1) | G3       | sống     | chết  | sống  | sống  |
| Màn đứng trên khuôn (D2)       | G3       | sống     | sống  | sống  | sống  |
| Giá trị lấy từ token (D3)      | G3       | sống     | sống  | chết  | sống  |
| **Sống / chết**                |          | 4 / 5    | 5 / 4 | 5 / 4 | 6 / 3 |

**Anh nhận bản nào** (P có plugin, C không plugin; chấm kín, nhãn rút thăm từng màn):

| Màn                      | Lượt mốc | 26.6   | 26.7   | 26.8   |
| ------------------------ | -------- | ------ | ------ | ------ |
| Khách hàng, ứng dụng mẫu | P        | P      | P      | P      |
| Đơn hàng, ứng dụng mẫu   | P        | P      | P      | C      |
| Khách hàng, có Figma     | C        | P      | P      | P      |
| Đơn hàng, có Figma       | C        | C      | P      | P      |
| Ngăn chiến dịch, CRM     | C        | P      | cả hai | cả hai |
| Ngăn hoạt động, CRM      | C        | C      | cả hai | cả hai |
| Liên hệ, Inventory       | P        | cả hai | cả hai | cả hai |
| Lần nhập tệp, Inventory  | P        | cả hai | cả hai | cả hai |
| **K2, P / C**            | 4 / 4    | 6 / 4  | 8 / 4  | 7 / 5  |

**Token mới cả lượt:** lượt mốc 5,11 triệu; 26.6 4,67 triệu; 26.7 4,02 triệu; 26.8 4,08 triệu.

## 7. Chưa đạt, và học được gì

1. **Tuân thủ chưa tuyệt đối.** Người dựng giữ đúng linh kiện, khuôn và token, nhưng vẫn chọn thêm những điều sổ không nói,
   hay nói khác sổ. Độ lệch chết ở cả bốn lượt: đây là việc của một cơ chế mới, không phải một lần sửa lỗi.
2. **Lời chê đi vào mặc định, nhưng gu chưa đi theo.** Lời anh «lọc và tìm phải tách rõ» được đưa vào plugin; người dựng làm
   đúng chữ mà anh vẫn chưa ưng. Plugin học được lời, chưa học được gu.
3. **Phần thiết lập là chỗ yếu nhất.** Ba lượt sửa liền, lượt nào cũng lộ lỗi thiết lập mới: để lệnh kiểm đỏ, để tệp ngoài
   commit, gỡ token vừa thêm, các phiên trên cùng một bản plugin làm khác nhau. Bộ ca năm repo bắt được những lỗi ấy; ứng
   dụng mẫu một mình thì không.
4. **Nâng từ bản cũ hỏng được.** Plugin 0.124.0 nâng Inventory sạch, 0.126.0 thì không. Đường nâng từ bản cũ chỉ được thử
   trong lượt đo, nên lỗi lộ ra muộn.
5. **Câu hỏi chưa có một kênh duy nhất.** Người dựng còn viết câu hỏi vào trang wiki, `CONTEXT.md` hay chú thích, và cổng
   không thấy chúng.
6. **Cách đo đã vững.** Niêm phong nhãn trước lời chấm, bộ đếm trong công cụ, người soát độc lập và mốc đếm đúng đã thay
   phần gạch tay.

## 8. Điều anh nên biết trước khi đóng

1. «Anh nhận ngay» phán bằng tay: `judge` trả «chưa đo» vì bốn bản chưa nhận chưa có lượt sửa. Ô ấy nhận giá trị nào (1 đến 4) thì phán vẫn là sống.
2. Ở Inventory, repo của bản có plugin ở lại 0.76.0, chỉ phiên dựng có kỹ năng 0.126.0. Số của Inventory không đo phần sửa
   26.8.
3. Ở CRM, thiết lập gỡ khối khai `--list-row` và `--focus-ring-width`. Vòng tiêu điểm người dựng viết bằng token có thể không
   hiện, mà cổng vẫn xanh: D3 bằng 0 đúng luật, nhưng màn có thể thiếu vòng tiêu điểm.
4. Nếu anh coi câu hỏi về nút hành động chính ở CRM là câu đúng, thì ngưỡng câu hỏi sai tùy hai ô của Inventory, nơi máy
   đếm 2 câu sai.

## 9. Còn lại sau giai đoạn

- **43 mục gác lại** gắn với giai đoạn 26 ở `docs/plan/plan.json`, không mục nào chặn dòng «xong khi». Gom theo cơ chế:
  thiết lập làm khác nhau hay để cổng đỏ; nâng từ bản cũ và lệch bản; câu hỏi đi ngoài hàng chờ; repo nhiều gói; trang hành
  vi của sàn trái với mặc định.
- **Ba ngưỡng chết ở cả bốn lượt** cần cơ chế mới: độ lệch so với sổ (G3), lời anh cho một màn và lời chê lặp lại (G4), câu
  hỏi sai (G2).
- **Một repo ngoài họ OneHub** vẫn chưa có trong bộ ca.
- **Giai đoạn 24 «Kênh lời đáp không giả được» và 25 «Ngừng báo sai»** đang ở «để sau». Đóng giai đoạn 26 thì không còn giai
  đoạn nào đang mở; giai đoạn kế tiếp do anh chọn.
- **Dọn máy:** các bản sao dưới `~/dev/workbench-*` và bản plugin 0.82.0 cũ chờ anh xoá; máy đưa lệnh khi anh muốn.

## 10. Máy khuyên

Đóng giai đoạn 26 với số của lượt 26.8. Cả ba dòng «xong khi» đứng, và năm trong sáu ý định đạt. Thêm 26.9 thì lại là một
vòng «sửa rồi đo lại», trong khi lượt đo nào cũng lộ lỗi thiết lập mới, nên vòng ấy không tự dừng. Những điều chưa đạt (tuân
thủ, gu, câu hỏi, nâng từ bản cũ) cần cơ chế mới, nên đặt vào kế hoạch kế tiếp, nơi anh chọn giai đoạn nào đi trước.
