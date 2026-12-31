---
type: decision
title: "Luật kê chỗ của nó, công cụ nói bài kiểm tới mấy trên mấy; cổng chỉ kể ra, chưa đỏ, theo lượt thử"
links:
  - wiki/charter.md
  - wiki/specs/0038-places-that-share-a-template-share-its-decisions.md
  - wiki/decisions/0199-template-uses-are-read-from-the-source-on-each-call.md
  - wiki/decisions/0201-a-template-says-what-it-decides-and-letting-go-is-the-owners-word.md
sources:
  - plugins/design-assembly/templates/tools/design-assembly/rule-places.mjs
  - plugins/design-assembly/templates/tools/design-assembly/empty-state.mjs
  - plugins/design-assembly/templates/tools/design-assembly/check.mjs
  - plugins/design-assembly/scripts/audit.mjs
  - plugins/design-assembly/references/contract.md
  - plugins/design-assembly/references/checks.md
  - plugins/design-assembly/references/limits.json
  - plugins/design-assembly/tests/test-rule-places.mjs
  - plugins/design-assembly/tests/test-rule-places-command.mjs
  - plugins/design-assembly/tests/test-rule-places-gate.mjs
  - plugins/design-assembly/tests/test-empty-state.mjs
  - "chủ repo, 2026-12-20: «Duyệt cả năm», đáp câu «Duyệt đề bài 0038 theo cả năm khuyến nghị?»"
  - "chủ repo, 2026-12-31: «Duyệt thứ tự», về thứ tự bốn việc chữa gốc và hai điểm đổi của lát này"
  - "chủ repo, 2026-12-31: «Mở lát 3»"
  - "lượt thử chỉ đọc trên bản sao của một repo dùng plugin, bốn mốc: 2026-12-03, 2026-12-11, 2026-12-19 và 2026-12-31"
---

# 0202 Luật kê chỗ của nó, và cổng chỉ kể ra

## Status

Accepted, 2026-12-31. Plugin 0.146.0. Mục 30.4 của kế hoạch, lát 3 của đề bài 0038 (M9).

## Context

Mười bảy trên 41 lỗi giao diện của một repo dùng plugin có chung một gốc: ngày luật ra đời, không ai kê nó phải đúng ở những
chỗ nào. Sổ ghi «đã có bài kiểm giữ», bài kiểm nhìn vài chỗ, cổng xanh. Ví dụ rõ nhất: luật «nút Lưu không được mờ mà không
nói vì sao» có bài kiểm tới 4 trên 23 tệp, và lỗi sinh ở tệp thứ 24 không ai nhìn.

Đề bài 0038 muốn hai chỗ đỏ: nhánh thêm một chỗ bài kiểm không tới, và (chủ repo nhận ngày 2026-12-31) chỗ cũ đang trái luật,
tới khi được sửa hay ghi nợ. Đề bài cũng đặt sẵn phép thử lật ngược: quá nửa số chỗ bị kể mà không thật sự trái luật thì chỉ
kể ra, không đỏ.

## Decision

- **Dòng sổ kê chỗ bằng `applies_to`:** một danh sách khối như màn vẽ chúng, kèm tuỳ chọn khi luật chỉ nói về một dạng (nút có
  thể khoá). Dòng «người xét» cũng kê được. Dòng chính công cụ này giữ thì không đếm.
- **Đếm đủ các kiểu giữ:** bài kiểm nhập tới tệp; bài đọc cả mã nguồn; luật lint; và khối tự giữ luật (`block:`), chỉ tính khi
  chính bài kiểm có thử khối ấy.
- **Cổng nói «6 trên 7» kèm tên chỗ thiếu, và không đỏ vì chỗ thiếu.** Đây là kết quả của phép thử lật ngược, không phải lựa
  chọn cho dễ: xem số ở dưới. Cổng chỉ đỏ khi lời khai viết hỏng: tầm không đọc được, khối không ai biết, ngoại lệ thiếu lý do,
  nợ thiếu việc sẽ trả.
- **Ngoại lệ và nợ do máy ghi**, mỗi dòng một lý do hay một việc sẽ trả, ở `design/rule-places.json`. Chủ repo không bị hỏi từng
  cái: lệnh `rule-places --base` kê những dòng nhánh vừa thêm, để đưa lên thẻ chủ repo vốn phải ký và gạch được. Ngoại lệ của
  khuôn (quyết định 0201) không đổi: vẫn cần lời chủ repo.
- **Trang luật dặn đúng lúc viết một luật mới:** kê chỗ, chạy lệnh, nhìn từng chỗ nó nêu trong cùng thay đổi ấy.
- **`audit` và tỷ lệ của cổng đếm riêng** luật được tới ở mọi chỗ, luật chỉ tới ở vài chỗ, và luật do người xét.
- **Phép canh màn trống nhận mọi cách viết:** nút vẽ ra liên kết, và liên kết đi vào khối qua một thuộc tính, dù qua mấy lớp khối.
  Phép này đỏ thật, vì nó đọc được đúng điều luật nói. Màn trống có tiêu đề chính của trang (`h1`) là trạng thái của cả trang
  («không tìm thấy», «không có quyền»), không phải danh sách trống, nên được để yên.

### Lượt thử, và vì sao chưa đỏ

Khai bảy luật trên bản sao, nhánh chính của bản sao là mã hôm nay. Mỗi lượt đếm dưới một giây.

| Điều đo ngày 2026-12-31                                      | Số                                                  |
| ------------------------------------------------------------ | --------------------------------------------------- |
| Chỗ của bảy luật                                             | 111                                                 |
| Chỗ bài kiểm không tới                                       | 85                                                  |
| Trong đó chắc chắn trái luật                                 | 5                                                   |
| Trái luật nếu đọc luật chặt nhất, tính cả 5 chỗ trên         | 13                                                  |
| Không kết luận được từ mã (luật về thời điểm và chỗ đặt nút) | 10                                                  |
| Chỗ mới từ 2026-12-11 mà bài kiểm không tới                  | 27: 6 trái nếu đọc chặt nhất, 2 không kết luận được |

Mười ba chỗ ấy, đọc tay từng tệp: ba màn báo lỗi không có lối thử lại, hai nút «…» tự dựng thay vì dùng khối chung, ba nút gửi bị
khoá khi chưa đủ dữ liệu, năm hộp thoại có nút mở và nút chốt cùng một chữ đầu. Tính cả mười chỗ không kết luận được là trái, vẫn
chỉ 23 trên 85. Cổng đỏ thì sai gần ba lần trong bốn, và mỗi lần đỏ sai là một ngoại lệ phải viết: đúng thứ tiếng ồn đã làm người
ta thôi tin cổng. Lý do nằm ở bản chất phép đếm: «bài kiểm không tới» không
phải «trái luật».

Trên mã cũ, trước các lần sửa, lệnh nêu đúng tệp hỏng của B2, B13, B18, C5 và C9; phép canh màn trống nêu đúng màn Đã gửi của
B11 ở cả ba mốc, và hôm nay nêu một chỗ cùng loại ở Hộp thư. B1, C4 và C12 thì được khi tầm viết đúng: B1 khi dòng sổ nêu loại
ngăn mới, C4 khi tầm là nút khoá được lúc gửi, C12 khi tầm là ô nhập đánh dấu lỗi được. Với ba mã này lệnh chỉ nêu tệp cho người
nhìn, không nói được là hỏng.

## Consequences

- Hai điểm chủ repo nhận ngày 2026-12-31 được dựng phần ghi và phần kể (nợ có việc sẽ trả, ngoại lệ do máy ghi và lên thẻ). Phần
  **đỏ** của điểm thứ nhất và của M9 không bật. Mở lại khi phép so giữa các màn cho biết chỗ nào thật sự trái, hay khi một lượt
  thử thấy quá nửa số chỗ bị kể là trái.
- Vì thế phép so giữa các màn, việc thứ tư trong thứ tự chủ repo duyệt, nên là việc kế tiếp: nó nhìn chỗ khác nhau thật, không
  nhìn chỗ chưa ai thử.
- Repo chưa khai gì: không đọc mã thêm cho phép này, không thêm dòng nào, không đỏ thêm. Phép canh màn trống thì có thể đỏ ở repo
  đang có màn trống mặc áo nút cho liên kết; repo đã thử có đúng một chỗ như vậy, và phải sửa trước khi lên bản.
- Bản công cụ cũ đọc `applies_to` là khoá lạ và đỏ, nên lên bản trước, khai sau.
- Sửa luôn một lỗi có sẵn lộ ra lúc dựng: hai khối khai trong một tệp thì khối thứ hai bị đọc là không ai dùng, ở cả lệnh kể chỗ
  dùng của lát 1.
