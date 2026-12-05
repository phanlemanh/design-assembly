# Báo cáo tổng kết giai đoạn 26: Rà theo đường hướng

Máy soạn ngày 2026-12-05, sau lượt đo lại 26.8, trước khi xin lời anh đóng giai đoạn. Số trong báo cáo lấy từ bốn tệp lượt
đo ở `docs/scoreboard/runs/` và mục «Kết quả» của bốn tờ chạy; máy không đo thêm gì cho báo cáo này.

## Kết luận trước

- **Dòng «xong khi» cuối đứng ở lượt 26.8.** Ba thước nhất quán (mỗi nhu cầu một linh kiện, màn đứng trên khuôn, giá trị
  lấy từ token) đều sống, bản có plugin ở 0 trong cả năm ca; «anh nhận ngay» sống với bản có plugin 7 trên 8, bản không
  plugin 5 trên 8.
- **Plugin tốt lên qua bốn lượt đo:** số ngưỡng sống đi từ 4 lên 6 (trên 9), anh nhận bản có plugin từ 4 lên 7 hoặc 8 trên
  8 màn, token cả lượt giảm từ 5,11 triệu xuống 4,08 triệu.
- **Ba ngưỡng chết ở cả bốn lượt:** độ lệch so với sổ, số lời anh phải nói cho một màn, câu hỏi sai. Đây là chỗ plugin chưa
  làm được điều đường hướng đòi: tuân thủ tuyệt đối và chỉ hỏi anh câu thật.
- **Ba điều làm số của lượt cuối kém chắc** (chi tiết ở mục «Điều anh nên biết trước khi đóng»): «anh nhận ngay» phán bằng
  tay; Inventory không được nâng lên bản mới; ở CRM vòng tiêu điểm có thể không hiện.
- **Máy khuyên đóng giai đoạn 26**, đưa các lỗi gác lại vào kế hoạch kế tiếp, thay vì thêm mục 26.9: lượt đo nào cũng lộ lỗi
  mới của phần thiết lập, nên vòng «sửa rồi đo lại» không tự dừng.

## Giai đoạn này đặt ra làm gì

Giai đoạn 26 rà plugin theo đường hướng (`wiki/charter.md`), phục vụ bốn mục tiêu:

| Mục tiêu | Nói gì                                                                            | Thước  |
| -------- | --------------------------------------------------------------------------------- | ------ |
| G1       | Màn dựng ra được anh nhận ngay                                                    | K2     |
| G2       | Anh chỉ xuất hiện ở quyết định thật là của anh                                    | K1, C4 |
| G3       | Điều hệ thiết kế đã quyết được tuân thủ tuyệt đối                                 | C1, C2 |
| G4       | Hệ thiết kế tốt lên theo thời gian: luật lỗi thời được đổi, lời chê không lặp lại | K3     |

Ba dòng «xong khi» và bằng chứng:

| Dòng «xong khi»                                                                                                         | Đứng? | Bằng chứng                                                                                                                                                                                                                                       |
| ----------------------------------------------------------------------------------------------------------------------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Bộ ca, hợp đồng «Bản design system» và bảng rà năng lực có lời anh                                                      | Có    | «Giữ cả năm ca» (26.1), «Theo khuyến nghị» cho đề bài 0025 (26.2), «Tôi duyệt theo khuyến nghị» cho bảng rà (26.3); `make cases-check` xanh                                                                                                      |
| Bốn đề bài S1 đến S4 được anh duyệt, mỗi đề bài có mục «Charter fit» và bài kiểm đỏ trước khi có mã                     | Có    | Đề bài 0026 đến 0029, anh đáp 1a–5a ngày 2026-12-04; `make charter-check` xanh                                                                                                                                                                   |
| Lượt đo nối vào tờ điểm số của cả năm ca: mỗi ca tới bảy phần hay nêu phần chưa tới, thước nhất quán cùng K2 qua ngưỡng | Có    | Lượt `2026-12-05-rerun-268.json`; `node tools/scoreboard_run.mjs --check` và `node tools/scoreboard.mjs --check` xanh; `judge` phán D1, D2, D3 sống; K2 phán bằng tay là sống. Dòng ấy viết «lượt đo của 26.6»; anh đã cho đo lại ở 26.7 và 26.8 |

## Tám mục đã làm

| Mục  | Việc                                                                              | Kết quả                                                            |
| ---- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| 26.1 | Bộ năm ca: ứng dụng mẫu, ứng dụng mẫu có Figma, CRM, Inventory, không người quyết | 62 trên 115 cặp giá trị phủ được; repo thật chỉ từ một họ (OneHub) |
| 26.2 | Hợp đồng «Bản design system»: bảy phần mọi tuyến phải tới                         | Đề bài 0025                                                        |
| 26.3 | Rà hai mươi năng lực của plugin                                                   | 6 giữ, 12 sửa, 2 đóng băng, 0 bỏ                                   |
| 26.4 | Lệnh chỉ đọc in bảy phần (`audit --parts`), rồi lượt đo mốc trên năm ca           | PR 275, plugin 0.118.0; lượt mốc: sống 4, chết 5                   |
| 26.5 | Bốn đề bài theo cơ chế: khung nền, giao kèo với người dựng, một ngồi, hệ sống     | Đề bài 0026 đến 0029                                               |
| 26.6 | Dựng theo bốn đề bài, đo lại                                                      | PR 280 đến 285, thẻ v0.122.0; sống 5, chết 4; D1 chết              |
| 26.7 | Sửa lỗi lộ ra ở 26.6 (bộ đếm, giao kèo, thiết lập), đo lại                        | PR 287 đến 291, thẻ v0.124.0; sống 5, chết 4; D1 sống lại, D3 chết |
| 26.8 | Sửa lỗi lộ ra ở 26.7 (công cụ đo, thiết lập, giao kèo), đo lại                    | PR 292 đến 296, thẻ v0.126.0; sống 6, chết 3; D3 sống lại          |

## Bốn lượt đo cạnh nhau

**Ngưỡng** (theo bảng ở mục «Kết quả» của tờ chạy 26.8):

| Ngưỡng                         | Lượt mốc | 26.6  | 26.7  | 26.8  |
| ------------------------------ | -------- | ----- | ----- | ----- |
| Quyết định lặng lẽ (M1)        | sống     | sống  | sống  | sống  |
| Độ lệch so với sổ              | chết     | chết  | chết  | chết  |
| Anh nhận ngay (K2)             | chết     | sống  | sống  | sống  |
| Lời anh cho một màn (M4)       | chết     | chết  | chết  | chết  |
| Câu hỏi sai (M3)               | chết     | chết  | chết  | chết  |
| Chi phí token                  | sống     | sống  | sống  | sống  |
| Mỗi nhu cầu một linh kiện (D1) | sống     | chết  | sống  | sống  |
| Màn đứng trên khuôn (D2)       | sống     | sống  | sống  | sống  |
| Giá trị lấy từ token (D3)      | sống     | sống  | chết  | sống  |
| **Cộng sống / chết**           | 4 / 5    | 5 / 4 | 5 / 4 | 6 / 3 |

**Anh nhận bản nào** (P là bản có plugin, C là bản không có; anh chấm kín, nhãn rút thăm từng màn):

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

## Theo bốn mục tiêu

- **G1, anh nhận ngay:** tiến rõ nhất. Từ hòa (4 và 4) lên hơn hẳn (7 và 5). Ở CRM và Inventory anh nhận cả hai bản từ lượt
  26.7, tức plugin không còn làm xấu đi một repo đang chạy, nhưng cũng chưa làm anh thấy khác.
- **G2, anh chỉ xuất hiện ở quyết định thật:** quyết định lặng lẽ sống ở cả bốn lượt, nhưng câu hỏi sai chết ở cả bốn: lần
  nào cũng còn một câu hỏi anh điều không phải của anh, hay một câu thật đi sai đường (viết tay ngoài hàng chờ).
- **G3, tuân thủ tuyệt đối:** ba thước nhất quán nay ở 0, nhưng độ lệch so với sổ vẫn 1 đến 7 ở mọi màn của bản có plugin.
  Người dựng giữ đúng linh kiện, khuôn và token, mà vẫn chọn thêm những điều sổ không nói, hay nói khác sổ.
- **G4, lời chê không lặp lại:** chưa đạt. Ở Đơn hàng, ứng dụng mẫu, anh chê bộ lọc của bản có plugin hai lượt liền; lượt
  thứ hai người dựng đã tách bộ lọc theo lời anh mà anh vẫn chưa ưng. Lời anh đi được vào mặc định, nhưng cách hiểu lời ấy
  chưa đúng gu anh.

## Điều học được

1. **Phần thiết lập là chỗ yếu nhất.** Ba lượt sửa liền, lượt nào cũng lộ lỗi mới của thiết lập: để lệnh kiểm đỏ, để tệp
   ngoài commit, gỡ token vừa thêm, và các phiên trên cùng một bản plugin làm khác nhau. Bộ ca năm repo bắt được những lỗi
   này; ứng dụng mẫu một mình thì không.
2. **Nâng từ bản cũ hỏng được.** Inventory đứng ở 0.76.0: plugin 0.124.0 nâng sạch, 0.126.0 thì bản thử nâng cấp báo cổng
   sẽ đỏ. Đường nâng từ bản cũ chỉ được thử trong lượt đo, nên lỗi lộ ra muộn.
3. **Câu hỏi chưa có kênh duy nhất.** Người dựng vẫn viết câu hỏi vào trang wiki, `CONTEXT.md` hay chú thích, và cổng không
   thấy chúng.
4. **Cách đo vững dần.** Niêm phong nhãn trước lời chấm, bộ đếm trong công cụ, người soát độc lập và mốc đếm đúng đã thay
   phần gạch tay. Hai ngưỡng vẫn phải phán bằng tay vì ô của bản chưa nhận còn mở.

## Điều anh nên biết trước khi đóng

1. «Anh nhận ngay» phán bằng tay: `judge` trả «chưa đo» vì bốn bản chưa nhận chưa có lượt sửa. Ô ấy nhận giá trị nào (1 đến 4) thì phán vẫn là sống.
2. Ở Inventory, repo của bản có plugin ở lại 0.76.0, chỉ phiên dựng có kỹ năng 0.126.0. Số của Inventory không đo phần sửa
   26.8.
3. Ở CRM, thiết lập gỡ khối khai `--list-row` và `--focus-ring-width`; vòng tiêu điểm người dựng viết bằng token có thể không
   hiện, mà cổng vẫn xanh. D3 bằng 0 đúng luật nhưng màn có thể thiếu vòng tiêu điểm.
4. Nếu anh coi câu hỏi về nút hành động chính ở CRM là câu đúng (plugin 0.126.0 xếp nó vào loại «hỏi anh một lần»), thì
   ngưỡng câu hỏi sai tùy hai ô của Inventory, nơi máy đếm 2 câu sai.

## Còn lại sau giai đoạn

- **43 mục gác lại** gắn với giai đoạn 26 ở `docs/plan/plan.json`, không mục nào chặn dòng «xong khi». Gom theo cơ chế:
  - thiết lập làm khác nhau, để cổng đỏ hay tệp ngoài commit, ghi lời đáp đứng tên anh khi anh chưa đáp;
  - nâng từ bản cũ (0.76.0 lên 0.126.0) và lệch bản giữa kỹ năng và cổng;
  - câu hỏi đi ngoài hàng chờ, `decide --convention` đòi nhánh `main`;
  - repo nhiều gói, `structure-record` lần hai không áp lại;
  - trang hành vi của sàn trái với mặc định chiều cao hàng.
- **Ba ngưỡng chết** cần cơ chế mới, không chỉ sửa lỗi: độ lệch so với sổ (G3), lời anh cho một màn và lời chê lặp lại
  (G4), câu hỏi sai (G2).
- **Hai giai đoạn đã có trong kế hoạch, đang «later»:** 24 «Kênh lời đáp không giả được» và 25 «Ngừng báo sai». Đóng giai
  đoạn 26 thì không còn giai đoạn nào đang mở; giai đoạn kế tiếp do anh chọn.
- **Dọn máy:** các bản sao dưới `~/dev/workbench-*` và bản plugin 0.82.0 cũ chờ anh xoá; máy đưa lệnh khi anh muốn.

## Câu hỏi cho anh

Đóng giai đoạn 26 với số của lượt 26.8, gác các lỗi trên cho kế hoạch kế tiếp (máy khuyên), hay thêm mục 26.9 để sửa tiếp
rồi đo lại?
