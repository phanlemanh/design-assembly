---
type: spec
title: "Cùng một chỗ thì đo ra như nhau ở mọi màn"
status: approved
tier: 1
links:
  - wiki/charter.md
  - wiki/specs/0038-places-that-share-a-template-share-its-decisions.md
  - wiki/specs/0037-review-reaches-a-screen-the-way-a-person-does.md
  - wiki/decisions/0201-a-template-says-what-it-decides-and-letting-go-is-the-owners-word.md
  - wiki/decisions/0202-a-rule-lists-its-places-and-the-gate-only-tells.md
  - docs/plan/plan.json
sources:
  - plugins/design-assembly/scripts/measure.mjs
  - plugins/design-assembly/scripts/review-shots.mjs
  - plugins/design-assembly/templates/owned/templates.spec.ts.template
  - plugins/design-assembly/templates/tools/design-assembly/adapters/playwright-targets.mjs
  - plugins/design-assembly/templates/tools/design-assembly/rule-places.mjs
  - plugins/design-assembly/references/contract.md
  - plugins/design-assembly/references/limits.json
  - "lượt đo thử chỉ đọc ngày 2026-12-31 trên hai bản sao của onehub-inventory: mã ngày 2026-12-22 và mã ngày 2026-12-31, chạy thật trên trình duyệt với dữ liệu mẫu của repo ấy"
  - "chủ repo, 2026-12-31: «Duyệt thứ tự», về thứ tự bốn việc chữa gốc; việc này đứng thứ tư"
  - "chủ repo, 2027-01-01: «Duyệt đề bài 0039 theo cả ba khuyến nghị»"
---

# 0039 Cùng một chỗ thì đo ra như nhau ở mọi màn

Máy viết ngày 2026-12-31. **Đã duyệt ngày 2027-01-01** («Duyệt đề bài 0039 theo cả ba khuyến nghị»). Hai lát dựng ngoài kế
hoạch, như lát 1 và lát 2 của 0038, và làm mục 30.1 chậm hai PR.

## Intent

### Chuyện gì đang xảy ra

Nút ở đầu màn cao 28 px ở màn này và 32 px ở màn kia. Người dùng thấy lệch; mọi cổng đều xanh, vì cổng nào cũng chấm từng màn
một. Từng màn riêng thì không màn nào sai: chỗ sai chỉ hiện ra khi đặt hai màn cạnh nhau.

Đề bài 0038 đã so **cách mã truyền tuỳ chọn** cho một khuôn. Nó không thấy hai màn không dùng chung khuôn, hay dùng chung mà
ra kích thước khác nhau. Đề bài này so **thứ trình duyệt vẽ ra**.

Nó còn một việc nữa. Lát 3 của đề bài 0038 kê được 85 chỗ bài kiểm không tới, nhưng nhiều nhất 23 chỗ trái luật, nên cổng chỉ
kể ra ([0202](../decisions/0202-a-rule-lists-its-places-and-the-gate-only-tells.md)). Phần đỏ ấy chờ một phép đo cho biết chỗ
nào thật sự trái.

### Phép đo đã có, và chỗ nó dừng

| Ở đâu                                                      | Đo gì                                                              | Dừng ở đâu                                                                                                          |
| ---------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| Plugin, lệnh `review`                                      | Độ tương phản, chữ gãy, chữ bị cắt, ở mọi bề rộng                  | Mỗi lần một màn                                                                                                     |
| Plugin, các bài trình duyệt giao cho repo (`playwright-*`) | Vùng bấm, tiêu điểm, lớp nổi, ở mọi màn repo khai                  | Mỗi màn được chấm riêng                                                                                             |
| onehub-inventory, phép canh nút (từ 2026-12-04)            | Cao, rộng, vùng bấm và kiểu của mọi nút, theo khoảng 33 chỗ kê tay | Chỉ so trong một màn. Ngày 2026-12-04 nó đo ra cả 28 lẫn 32 px mà không đỏ                                          |
| onehub-inventory, phép canh nút đầu màn (từ 2026-12-24)    | Riêng nút đầu màn, phải là 28 px, trên một danh sách màn           | Một chỗ, một bề rộng, một con số viết sẵn. Câu «phép so của repo ấy chỉ so trong một màn» vì thế không còn đúng hẳn |

Vậy phần đo đã có người làm; phần thiếu là **đặt các màn cạnh nhau**. Đề bài này nối vào họ bài trình duyệt của plugin, không
dựng bộ đi màn thứ hai.

### Muốn gì

Ở mọi repo dùng plugin: máy tự biết những thứ nào đứng ở cùng một chỗ trên nhiều màn, đo chúng, và nêu chỗ khác nhau kèm tên màn
và hai con số. Không ai phải kê tay danh sách chỗ.

## Lượt đo thử

Hai bản sao của onehub-inventory chạy thật, có đăng nhập và dữ liệu mẫu: mã ngày 2026-12-22 (trước khi repo ấy sửa nút đầu màn)
và mã ngày 2026-12-31. Bản đầu đo 20 địa chỉ của 14 màn, bản sau 23 địa chỉ của 16 màn; ở mỗi địa chỉ mở thêm các ngăn, bảng chọn và hồ sơ
đầu tiên; ba màn bảng có thêm trạng thái trống và lỗi. Chỉ đọc: không lời gọi ghi nào phát sinh.

**Chỗ** = loại bề mặt (trang, hồ sơ, lớp nổi) + khối có tên gần nhất bao quanh + loại phần tử. Một **nhóm** là một chỗ ở một bề rộng.

| Điều đo (nút, ô nhập, tiêu đề; cao, cỡ chữ, bo góc, đệm) | Mã 2026-12-22 | Mã 2026-12-31   |
| -------------------------------------------------------- | ------------- | --------------- |
| Bề rộng đã đo                                            | 1440, 360     | 1440, 1024, 360 |
| Nhóm có mặt ở hơn một màn (so được)                      | 54            | 89              |
| Nhóm lệch                                                | 6             | 5               |
| Gộp theo nguyên nhân                                     | 3             | 2               |
| Nguyên nhân là lỗi thật                                  | 3             | 1               |
| Nguyên nhân là cố ý                                      | 0             | 1               |

Từng nguyên nhân, đã đối chiếu với mã:

| Chỗ                                  | Số đo                                                                                                          | Kết luận                                                                                                    |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Nút đầu màn                          | 2026-12-22: 28 px ở bảy địa chỉ, **32 px** ở Đã gửi, Thành viên và một màn cấu hình. 2026-12-31: 28 px cả mười | **Lỗi thật, ca đã biết.** Sổ ghi 28 px. Đã sửa giữa hai mốc, và phép đo cũng hết báo                        |
| Nút «…» của một dòng trong danh sách | 2026-12-22: 28 px ở Thành viên, **32 px** ở một màn cấu hình (nút tự dựng)                                     | **Lỗi thật.** Đã sửa                                                                                        |
| Cùng chỗ ấy, màn hẹp                 | 2026-12-31: **44 px** ở Thành viên, 28 px ở một màn cấu hình                                                   | **Cố ý:** chủ repo chọn cho riêng danh sách người. Chỉ một ghi chú trong mã nói điều này                    |
| Nút trong vùng trống hoặc vùng lỗi   | Cả hai mốc: 32 px ở ba màn bảng, riêng nút lúc trống của Liên hệ **28 px**                                     | **Lệch thật, còn tới hôm nay.** Sổ không nói cỡ nào đúng, nên phép đo chỉ nói «khác nhau», không nói ai sai |

Điều học được, và nó quyết các mục M bên dưới:

- **Máy tự nhận ra chỗ được.** Không phần tử nào rơi ra ngoài một khối có tên. Bỏ khối, chỉ giữ loại phần tử, thì 14 trên 30 nhóm
  lệch thay vì 6 trên 54: gần như toàn nhiễu.
- **Kê tay thì sót.** Bộ đi màn sẵn có của repo ấy bỏ qua đúng màn cấu hình ấy, vì sổ màn ghi một địa chỉ cho một màn có nhiều địa chỉ.
- **Hơn nửa số chỗ không so được:** 125 trên 214 nhóm của mã hôm nay chỉ có ở một màn.
- **Khoảng cách tới mép không so được bằng một con số:** 52 trên 244 nhóm lệch mép trái, 76 trên 244 lệch mép phải, gần như mọi chỗ
  là do nội dung dài ngắn. So theo vị trí tuyệt đối còn tệ hơn: 40 trên 71 phần lệch, vì hai màn không có cột bên.
- **Màu và viền chưa so được:** sáu nguyên nhân lệch. Một là chính nút 28/32 ở trên; hai là ô đang có tiêu điểm và nút đang
  mở bảng chọn; ba là khác nhau có lý do hoặc chưa kết luận được. Không thêm lỗi chắc chắn nào.
- **Chữ trong bảng 14 và 16 px là đúng luật:** sổ ghi bảng chật thì chữ nhỏ. So cả các hộp thì những luật như thế bị báo oan.
- **Số chênh nhỏ nhất là 4 px.** Không có vùng mập mờ quanh 1 px.
- Một bản, hai bề rộng, đo hết trong 3,3 phút.

**Giới hạn của lượt thử:** một repo, một người đăng nhập đủ mọi vai, hai mốc cách nhau chín ngày; Hộp thư không có cuộc trò chuyện
nào để mở; chưa thử ở repo không đặt tên khối trong trang.

## Chạy lại bằng công cụ đã dựng, ngày 2027-01-01

Cùng hai bản sao, đo bằng bài đo của 0.147.0 (tiêu chí 10). Một dòng là một chỗ lệch.

| Điều đo                            | Mã 2026-12-22 | Mã 2026-12-31   |
| ---------------------------------- | ------------- | --------------- |
| Bề rộng đã đo                      | 1440, 360     | 1440, 1024, 360 |
| Chỗ so được giữa các màn           | 24            | 27              |
| Chỗ chỉ có ở một màn               | 43            | 43              |
| Dòng lệch                          | 5             | 5               |
| Là nguyên nhân đã biết ở bảng trên | 3 trên 3      | 2 trên 2        |
| Dòng thừa, không phải lỗi          | 2             | 3               |

- **Mọi nguyên nhân đã biết đều được nêu,** gồm cả màn cấu hình mà bản kê tay bỏ sót.
- **Tiêu chí 10 chưa đạt trọn:** mã 2026-12-31 phải ra đúng hai dòng, nhưng ra năm. Dòng thừa có ba loại:
  - Nút của bộ lọc cột (28 px) đứng chung khối với tên cột (24 px): hai thứ khác nhau mà máy coi là một chỗ. Có ở cả hai mã.
  - Hai nút chỉ có hình của một thanh công cụ, rộng 28 và 36 px. Chỉ ở mã 2026-12-22.
  - Nút dính nhau trong một nhóm thì góc bên trong vuông, nút đứng một mình thì bo 8 px: hai dòng. Chỉ ở mã 2026-12-31.
- **Lượt này bắt được một lỗi của chính công cụ.** Lần so đầu làm mất cả hai nguyên nhân của mã 2026-12-31, vì một lớp vỏ có lúc bọc
  cả nhóm nút. Đã sửa, có bài kiểm giữ. Các số ở bảng là phép so đã sửa, chạy trên chính số đo của lượt ấy, không đo lại trình duyệt.
- **Giới hạn:** vẫn một repo và hai mốc như lượt thử; các dòng thừa nằm ở `limits.json`. Chúng không làm đỏ gì, nhưng mỗi dòng thừa
  làm danh sách khó đọc hơn, và không được đếm là lỗi thật khi xét ngưỡng M8.

### Đo lại sau khi lọc dòng thừa, cùng ngày

Mở lại trình duyệt ở cả hai bản sao với 0.147.1, cùng số màn, trạng thái và bề rộng như trên
([0204](../decisions/0204-two-sizes-drawn-together-are-two-things.md)).

| Điều đo                            | Mã 2026-12-22 | Mã 2026-12-31 |
| ---------------------------------- | ------------- | ------------- |
| Chỗ so được giữa các màn           | 24            | 27            |
| Dòng lệch                          | 3             | 2             |
| Là nguyên nhân đã biết ở bảng trên | 3 trên 3      | 2 trên 2      |
| Dòng thừa, không phải lỗi          | 0             | 0             |

- **Tiêu chí 10 đạt trọn.**
- **Giới hạn:** cách lọc được nghĩ ra từ chính năm dòng thừa của hai bản sao này rồi đo lại trên chúng, nên số 0 chưa nói gì về repo
  khác. Điểm mù mới nằm ở `limits.json` (`measured-places-together-is-two-things`, `measured-places-joined-corners`).

### Lát 2 trên cùng số đo, cùng ngày

Khai `page/page-header/button height=28` rồi so với số đo của lượt vừa nêu, không mở lại trình duyệt: mã 2026-12-22 đỏ một dòng, nêu ba
màn cao 32 px (7 trên 10 màn đúng); mã 2026-12-31 xanh, 10 trên 10 màn. Đúng như M7 dự tính. Trọn đường trong trình duyệt được thử ở
chính repo này bằng một dòng sổ tạm: con số sai thì đỏ, con số đúng thì xanh.

## Điều máy chọn

Anh gạch được mỗi điều khi duyệt. Tên tệp và tên lệnh có thể đổi lúc dựng.

- **M1. Vị trí do máy nhận ra.** Chỗ = loại bề mặt + khối có tên gần nhất + loại phần tử (nút chữ, nút chỉ có hình, ô nhập, tiêu đề
  từng bậc), so ở cùng một bề rộng. Tên khối lấy từ dấu mà linh kiện để lại trong trang (`data-slot`); không có thì lấy vùng của
  trang theo nghĩa HTML (đầu trang, thanh, hộp thoại). Vỏ chỉ bọc đúng một phần tử không tính là khối. Trạng thái không nằm trong
  khoá: nút lúc trống và nút lúc lỗi đứng cùng một chỗ.
- **M2. So hình dạng, không so màu và khoảng cách tới mép.** Chiều cao, cỡ và độ đậm chữ, bo góc, đệm, khe giữa hình và chữ; bề rộng
  chỉ so ở nút chỉ có hình. Cỡ chữ chỉ so ở phần tử có chữ. Chỉ nút, ô nhập và tiêu đề; các hộp chứa thì không.
- **M3. Lệch là khi chênh quá 1 px**, và một màn có một giá trị mà màn khác cùng chỗ không có. Trước khi đo thì bỏ tiêu điểm và đưa
  chuột ra ngoài; nút đang mở một lớp thì không đo. Phép đo nêu mọi giá trị kèm màn, không gọi số đông là đúng.
- **M4. Repo tự đi màn, plugin đo và so.** Plugin giao một bài đo cho bộ kiểm trình duyệt của repo, cạnh các bài đã có. Repo đã biết
  đăng nhập và có dữ liệu mẫu; plugin không phải học lại. Bài đo nhận danh sách màn từ sổ, và **kể tên** màn, địa chỉ hay trạng
  thái nào không tới được.
- **M5. Đếm theo nguyên nhân.** Một chỗ lệch ở ba bề rộng, ở bốn giá trị, là một dòng.
- **M6. Cố ý khác thì ghi một dòng, cùng tệp với lát 3.** `design/rule-places.json` nhận thêm phần chỗ đo: máy ghi chỗ, màn và lý do,
  hoặc ghi nợ kèm việc sẽ trả. Dòng mới hiện trên thẻ chủ repo vốn phải ký, gạch được, không hỏi từng cái. Đây là cách anh đã nhận
  ngày 2026-12-31 cho lát 3. Khác với ngoại lệ của khuôn (0201), vốn vẫn cần lời anh.
- **M7. Hai mức.**
  - **Đỏ** khi sổ đã ghi con số cho chỗ ấy và trang vẽ ra số khác. Dòng sổ khai chỗ và giá trị ở dạng máy đọc được. Ở lượt thử
    luật này chỉ đúng nút đầu màn: đỏ ở ba màn ngày 2026-12-22, cả ba là lỗi thật, và xanh hôm nay.
  - **Chỉ kể ra** khi sổ không nói gì mà các màn khác nhau.
- **M8. Ngưỡng để phần «chỉ kể ra» thành đỏ:** đủ năm nguyên nhân mới ở các repo thật, và quá nửa là lỗi thật. Hôm nay mới có bốn
  nguyên nhân (ba thật, một cố ý), và riêng mã hôm nay là một trên hai: chưa đủ để đỏ.
- **M9. Lần chạy đầu ở một repo không bao giờ đỏ** vì chỗ lệch có sẵn mà sổ chưa nói tới.

## Giúp gì cho phần đỏ của lát 3

Giúp thật, nhưng hẹp. Khi một luật của lát 3 nói về hình dạng và khai giá trị (M7), mỗi chỗ của nó mà bài đo tới được sẽ có một
trong hai lời đáp: đúng hay trái. Chỗ trái thì đỏ tới khi sửa hoặc ghi nợ; chỗ đúng thì không còn bị kể là «chưa ai nhìn». Đó là
phần đỏ mà quyết định 0202 để ngỏ, chỉ bật ở nơi máy biết chắc.

Trong 13 chỗ trái luật nếu đọc chặt nhất của lượt thử lát 3, chỉ **hai** chỗ (nút «…» tự dựng) thuộc loại đo được hình dạng. Lượt
đo thử hôm nay chưa mở tới hai chỗ ấy. Mười một chỗ còn lại nói về việc có nút thử lại hay không, nút gửi có bị khoá không, và lời
trên nút: phép đo này không thấy. Phần đỏ của lát 3 cho các luật ấy **vẫn đóng**.

## Không bắt được

- Chỗ chỉ có ở một màn; thứ thiếu hẳn hay thừa ra ở một màn; lời, nghĩa, thứ tự và cách bấm.
- Màu, viền và khoảng cách tới mép, gồm bề rộng trang và bề rộng cột nhãn. Hai lỗi loại này đã có ở repo thử; khối dùng chung
  tự giữ luật là chỗ chặn chúng, không phải phép này.
- Mọi màn cùng sai như nhau: không có gì khác để so. Chỉ M7 bắt được, khi sổ có con số.
- Màn, trạng thái hay hồ sơ mà bộ kiểm của repo không mở được: được kể tên, không được đo.
- Repo không đặt tên khối trong trang: chỗ thô hơn, nhiễu nhiều hơn. Chưa đo.

## Charter fit

- **G3, N2:** con số đã quyết được đối chiếu với thứ người dùng thật sự thấy, ở mọi màn, không chỉ với mã.
- **G4, N4:** chỗ chưa ai chốt mà các màn đang khác nhau tự hiện ra, để thành một dòng sổ.
- **G2, K1:** không thêm câu hỏi nào cho chủ repo; ngoại lệ lên thẻ vốn đã ký. Ước chừng một dòng mới mỗi tuần, chưa đo.
- **C2:** bịt đường lọt «phép canh chỉ so trong một màn».
- **N3:** phần chưa đủ chắc thì chỉ kể ra; ngưỡng để đỏ được đặt trước khi có số.
- **N5, N6:** nối vào bộ kiểm trình duyệt repo đã có, không thêm bộ đi màn thứ hai.
- **Căng, nói thẳng:** (1) thêm vài phút trình duyệt mỗi lượt kiểm của repo (C3). (2) Máy ghi ngoại lệ thì máy có thể ghi cho xong
  chuyện; lưới duy nhất là dòng ấy nằm trên thẻ anh ký. (3) Bốn nguyên nhân từ một repo là ít; vì thế M8.

## Acceptance criteria

1. Repo mẫu có ba màn, nút đầu màn cao 28, 28 và 32 px, sổ không nói gì: bài đo nêu một dòng có chỗ, hai con số và tên màn; cổng
   xanh.
2. Cùng repo ấy, sổ ghi 28 px cho chỗ ấy: cổng đỏ, nêu màn 32 px; sửa về 28 thì xanh.
3. Ghi chỗ ấy là cố ý kèm lý do, hoặc là nợ kèm việc sẽ trả: xanh, và lệnh `rule-places --base` kê dòng nhánh vừa thêm. Thiếu lý do
   hay thiếu việc sẽ trả: đỏ. Dòng không còn chỗ nào cần: được nêu là thừa.
4. Chênh 1 px: không báo. Chênh 2 px: báo.
5. Ô đang có tiêu điểm, nút đang mở bảng chọn, vỏ bọc đúng một nút, và ô chọn không có chữ: không sinh dòng nào.
6. Một chỗ lệch ở ba bề rộng: một dòng.
7. Màn có nhiều địa chỉ: mọi địa chỉ khai trong sổ được đo. Màn, địa chỉ hay trạng thái không mở được: được kể tên, và số đếm nói
   «đo được mấy trên mấy».
8. Luật của lát 3 có khai giá trị: chỗ đo ra đúng được tính là đã tới, chỗ đo ra khác thì đỏ. Luật không khai giá trị: đáp như bản
   0.146.0.
9. Repo chưa nối bài đo: lên bản không thêm chỗ đỏ nào.
10. Chạy lại trên hai bản sao của lượt thử này: mã 2026-12-22 nêu đủ ba nguyên nhân ở bảng trên, gồm cả màn cấu hình ấy; mã 2026-12-31 nêu đúng
    hai.

## Domain impact

Không đổi `ontology/`. Đổi hợp đồng của plugin (`contract.md`): một bài đo mới giao cho repo; một khoá tuỳ chọn của dòng sổ cho chỗ
và giá trị; một phần mới trong `design/rule-places.json`; `rule-places` lên bản vì trả lời thêm phần đo. Thêm dòng vào
`limits.json` cho từng mục của «Không bắt được». Kit không phải đổi gì.

## Plan

1. **Lát 1, chỉ kể ra:** bài đo, phép so, dòng kê chỗ lệch, phần cố ý và nợ (M1 tới M6, M9). Không thêm chỗ đỏ nào. **Đã dựng ngày 2027-01-01** ở 0.147.0,
   [0203](../decisions/0203-one-place-is-compared-between-screens-and-the-test-only-tells.md). Tiêu chí 1, 3 tới
   7, 9, 10.
2. **Trước khi bắt đầu lát 2, lọc dòng thừa.** Chủ repo, 2027-01-01: «Đẩy luôn khi kiểm xanh, lọc dòng thừa trước lát 2». Xong khi chạy
   lại trên trình duyệt ở cả hai bản sao, không phải so lại số đo cũ: mọi nguyên nhân đã biết vẫn được nêu, và mã 2026-12-31 ra đúng
   hai dòng như tiêu chí 10. **Xong ngày 2027-01-01** ở 0.147.1, [0204](../decisions/0204-two-sizes-drawn-together-are-two-things.md).
3. **Lát 2, đỏ ở nơi chắc:** dòng sổ khai giá trị, nối với `applies_to` của lát 3 (M7). Tiêu chí 2 và 8. **Đã dựng ngày 2027-01-01** ở 0.148.0,
   [0205](../decisions/0205-the-browser-test-is-red-where-a-row-states-the-size.md).
4. **Sau đó chỉ đếm:** đủ ngưỡng M8 thì trình anh một câu, không tự bật.

Mỗi lát: bài kiểm đỏ trước, rồi mã, `contract.md`, `checks.md`, `limits.json`, một quyết định mới. Đưa vào onehub-inventory qua vòng
nghiệm thu của chính repo ấy; khi ấy phép canh riêng cho nút đầu màn của họ bỏ được.

## Test plan

- Đơn vị, không cần trình duyệt: phép so trên số đo viết sẵn (tiêu chí 1 tới 6, 8), gồm chính các số của bốn nguyên nhân ở trên.
- Trình duyệt: một trang mẫu có đủ các bẫy của tiêu chí 5, và một màn có nhiều địa chỉ.
- Lượt thử chỉ đọc trên hai bản sao như tiêu chí 10, ghi số lại vào đề bài này.

## Autonomy tier

Tier 1: máy viết và dựng sau lời duyệt, anh duyệt trên PR.

## Open questions

Đã đáp ngày 2027-01-01: «Duyệt đề bài 0039 theo cả ba khuyến nghị» nhận câu 1 (duyệt, M1–M9), 2a và 3a.

1. **Duyệt đề bài 0039 với M1–M9?** Khuyến nghị: duyệt. Lý do: lượt thử bắt đúng ca đã biết, thêm một màn mà bản kê tay bỏ sót, và
   một chỗ lệch còn sống hôm nay. Sai khi: anh thấy lệch vài px giữa các màn không đáng thêm vài phút mỗi lượt kiểm.
2. **Dựng lúc nào?**
   - (a, khuyến nghị) Lát 1 ngay, ngoài kế hoạch; lát 2 ngay sau đó.
   - (b) Sau khi giai đoạn 30 đóng.

   Lý do của (a): đúng thứ tự anh duyệt ngày 2026-12-31, và phần đỏ của lát 3 đang chờ. Giá: mục 30.1 chậm thêm hai PR. Sai khi:
   anh muốn đóng giai đoạn 30 trước.

3. **Khi nào đỏ?**
   - (a, khuyến nghị) Đỏ ngay ở chỗ sổ đã ghi con số; chỗ sổ chưa nói thì chỉ kể ra tới ngưỡng M8.
   - (b) Mọi chỗ lệch mới đều đỏ, tới khi sửa hoặc ghi lý do.

   Lý do của (a): ở mã hôm nay chỉ một trên hai nguyên nhân là lỗi, nên (b) sẽ đỏ oan khoảng một nửa. Sai khi: chỗ chỉ được kể ra
   không ai đọc, và lệch vẫn sinh thêm.
