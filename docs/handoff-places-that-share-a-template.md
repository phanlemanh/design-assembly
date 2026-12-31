# Bàn giao: «Cùng khuôn, cùng cách», để máy khác làm tiếp ở Design Assembly và ở kit

Viết ngày 2026-12-20, theo lời chủ repo («Đẩy và mở PR, tôi muốn đẩy cả luôn bối cảnh để chạy sửa cho cả design assembly và
kit», rồi «Ở máy khác»). Một phiên ở máy khác không có cuộc trò chuyện này, không có ghi nhớ của máy này, và **không thừa
hưởng quyền nào chủ repo đã cho bằng lời**. Trang này là thứ nó cần đọc; mọi thứ trang nêu đều nằm trên GitHub.

**Cập nhật ngày 2026-12-31:** phần báo đỏ của lát 2 đã dựng ở plugin 0.145.0; các mục dưới đã sửa theo.

Trang chỉ nói về một việc: giữ cho các chỗ dùng chung một khuôn không đi lệch nhau. Việc khác của repo xem `make plan`.
Trang bàn giao chung [`HANDOFF.md`](HANDOFF.md) viết lần cuối ngày 2026-11-24 và đã cũ.

## Câu để dán vào phiên mới

Phiên ở repo **design-assembly**:

> Đọc `docs/handoff-places-that-share-a-template.md` rồi làm tiếp từ mục «Việc kế ở Design Assembly». Trả lời bằng tiếng
> Việt.

Phiên ở repo **delivery-loop** (kit nghiệm thu):

> Đọc hai trang của repo công khai `phanlemanh/design-assembly`: `docs/handoff-places-that-share-a-template.md` (mục «Việc
> kế ở kit») và `docs/proposal-delivery-loop-places-that-share-a-template.md`. Đây là một lời đề nghị gửi kho này; nhận
> hay không và dựng ra sao theo luật của kho này và lời chủ repo. Trả lời bằng tiếng Việt.

Hai PR #351 và #352 đã gộp ngày 2026-12-20, nên cả hai trang nằm ở `main`.

## Chuyện gì đã xảy ra

Ngày 2026-12-19 chủ repo nêu ba điều ở onehub-inventory, một repo dùng plugin:

- Các bảng vẽ bằng cùng một khuôn mà mỗi nơi một cách.
- Cùng một việc, màn này gọi «Hiển thị», màn kia gọi «Cột», lúc đặt bên trái lúc bên phải. Chủ repo muốn một nguyên tắc.
- Một phiên được nhờ sửa việc kéo giãn cột đã chỉ sửa ở một bảng, dù bảng kia dùng cùng khuôn.

Lượt rà chỉ đọc ngày 2026-12-19 và 2026-12-20 đi tới một gốc chung, không phải ba lỗi rời.

## Gốc

**Nhất quán là điều đúng trên mọi chỗ dùng cùng lúc. Mọi việc, mọi phép kiểm và mọi chữ ký lại theo từng màn.** Một cổng
chỉ nhìn một màn thì không giữ được điều phải đúng trên mọi màn.

Năm chỗ hở, đều đã đối chiếu với mã và hồ sơ của repo ấy:

1. **«Cùng khuôn» không là dữ kiện máy giữ.** Sổ biết khuôn nhận tuỳ chọn gì, không biết chỗ nào truyền gì. Trang kiểu màn
   kê tay ba màn trong khi nhiều bảng hơn thế dùng khuôn.
2. **Mọi lực kéo về một màn.** Hồ sơ của một việc tự khai màn của nó. Thay đổi lan sang màn khác bị coi là lỗi; không gì
   coi «không lan» là lỗi. Tách riêng một màn là đường rẻ nhất.
3. **«Có phép kiểm» bị đọc là «luật được giữ».** Bài kiểm theo một danh sách chốt sẵn, chỉ nhận một cách viết, hay chỉ so
   trong một màn vẫn làm dòng sổ xanh.
4. **Máy tự viết ngoại lệ** vào trang luật và vào bài kiểm cũ, không qua lời chủ repo, và thẻ duyệt không nêu.
5. **Bài học ở lại hồ sơ của một việc.** Lời chê sửa đúng ở một màn, hôm sau màn khác lặp lại.

### Nguyên tắc chủ repo đã nhận

**Một quyết định chỉ được đưa ra một lần, ở một nơi. Mọi chỗ dùng nhận lại nó, và chỗ khác đi mới là chỗ phải có lý do.**

Người giữ nhất quán bằng trí nhớ và con mắt. Claude Code không có trí nhớ giữa các phiên, nên với máy, nhất quán phải nằm
trong cấu trúc. Bốn mức, từ chắc tới yếu: không thể khác (quyết định nằm trong khuôn); khác thì cổng đỏ; khác thì hỏi chủ
repo tại cổng duyệt; lời dặn.

**Lời dặn không đủ.** Nguyên tắc «đổi ở mọi nơi, không tách riêng một màn» đã có ở repo ấy từ 2026-11-12, ở mức lời dặn.
Một việc không đọc tới nó; một việc đọc tới mà vẫn thu hẹp về một màn. Vì thế mọi điều dưới đây là phép kiểm, dòng sổ hay
câu hỏi tại cổng, không phải câu thêm vào trang hướng dẫn.

### Ai giữ gì

- **Design Assembly giữ dữ kiện và phép kiểm:** máy biết mọi chỗ dùng của một khuôn và chỗ nào truyền gì; khuôn khai điều
  nó quyết; cổng đỏ khi một chỗ đi khác mà không có lời chủ repo; một dòng sổ không tính là giữ trọn khi bài kiểm chỉ nhìn
  một phần. Dựng ở plugin nên mọi repo nhận qua lên bản.
- **Kit giữ lúc hỏi và chữ ký:** thẻ phạm vi kể mọi chỗ dùng cùng khuôn; việc hẹp hơn thế phải hiện trên thẻ và có lời chủ
  repo; lời gốc của chủ repo đứng cạnh câu của hàng việc; lời chê vừa sửa được hỏi «riêng màn này hay cả kiểu».
- **Dọn các chỗ đang lệch ở onehub-inventory** là việc của các phiên ở repo ấy, không thuộc trang này.

## Đã xong

| Việc                                                                     | Ở đâu                                                                                                                   | Trạng thái ngày 2026-12-20         |
| ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| Đề bài 0038, mười điều máy chọn (M1–M10), ba lát                         | [`wiki/specs/0038-…`](../wiki/specs/0038-places-that-share-a-template-share-its-decisions.md)                           | Đã duyệt; PR #351, đã gộp          |
| Trang đề nghị gửi kit, bốn điều (D1–D4), bản hai                         | [`docs/proposal-delivery-loop-places-that-share-a-template.md`](proposal-delivery-loop-places-that-share-a-template.md) | Ở `main`; kit chưa đọc             |
| Lát 1, chỉ đọc: lệnh kể chỗ dùng, plugin 0.144.0                         | [quyết định 0199](../wiki/decisions/0199-template-uses-are-read-from-the-source-on-each-call.md)                        | Đã dựng, CI xanh; PR #352, đã gộp  |
| Lát 2, phần báo đỏ: khai `khuon.props`, phép kiểm, tường, plugin 0.145.0 | [quyết định 0201](../wiki/decisions/0201-a-template-says-what-it-decides-and-letting-go-is-the-owners-word.md)          | Đã dựng ngày 2026-12-31            |
| Lát 3, tầm phủ của luật (mục 30.4), plugin 0.146.0                       | [quyết định 0202](../wiki/decisions/0202-a-rule-lists-its-places-and-the-gate-only-tells.md)                            | Đã dựng ngày 2026-12-31, chỉ kể ra |

Cả hai PR gộp bằng commit gộp, theo lời chủ repo («Gộp cả hai»). Plugin trên `main` là 0.144.0.

### Lát 1 cho gì

Một lệnh chỉ đọc, không ghi tệp nào. Với mỗi khuôn một trang kiểu màn nêu tên, nó kể mọi chỗ trong mã vẽ khuôn ấy, màn tới
được chỗ ấy, tuỳ chọn chỗ ấy truyền, tuỳ chọn các chỗ truyền khác nhau, và với một nhánh, tuỳ chọn nhánh vừa thêm mà chỉ một
chỗ truyền. Lời đáp dạng JSON là một chỗ nối của hợp đồng, bản 1 (`plugins/design-assembly/references/contract.md`, mục
«template-uses, version 1»).

Đo lại bằng lệnh, không cần thư mục tạm nào:

- `make design-template-uses`: ở một repo đã có bản công cụ 0.144.0.
- `make design-template-uses-reference`: từ repo này, đọc repo thử đặt cạnh. Không ghi gì ở đó.

### Số đo ở onehub-inventory, chỉ đọc, ngày 2026-12-20

- 7 khuôn, 31 chỗ dùng, 33 tuỳ chọn truyền khác nhau giữa các chỗ dùng của cùng một khuôn.
- Khuôn bảng: 10 chỗ dùng (5 ở màn sản phẩm, 5 ở màn trưng bày), 24 tuỳ chọn truyền khác nhau.
- Đề bài ước khoảng 11 câu hỏi lần đầu cho chủ repo. Số đo cho trần là 33.
- «Màn tới được một chỗ dùng» rộng hơn «màn vẽ chỗ ấy»: năm chỗ dùng của khuôn bảng đều kể ra mọi màn, vì khung ứng dụng
  nạp cả thư mục mô-đun (giới hạn `template-use-reach-is-by-imports`).

## Lời chủ repo đã cho, và điều không theo sang máy mới

| Ngày       | Lời                          | Phủ điều gì                                                                                                  |
| ---------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------ |
| 2026-12-20 | «Đồng ý»                     | Viết đề bài 0038 và trang gửi kit                                                                            |
| 2026-12-20 | «Mở PR»                      | Mở PR #351                                                                                                   |
| 2026-12-20 | «Duyệt cả năm»               | Đề bài 0038 với M1–M10; lát 1 ngay và lát 2 kế đó, ngoài kế hoạch; lát 3 là mục 30.4; ba lựa chọn 3a, 4a, 5a |
| 2026-12-20 | «Đẩy và mở PR», «Ở máy khác» | Đẩy lát 1, mở PR #352, viết trang này                                                                        |
| 2026-12-20 | «Gộp cả hai»                 | Gộp PR #351 và PR #352                                                                                       |
| 2026-12-31 | «Làm gói này»                | Dựng phần báo đỏ của lát 2, mở PR, gộp khi CI xanh                                                           |
| 2026-12-31 | «Chốt luồng này»             | Chỗ để riêng chờ lời chủ repo; câu hỏi là một dòng trên thẻ chủ repo vốn đã ký                               |
| 2026-12-31 | «Duyệt thứ tự»               | Thứ tự bốn việc chữa gốc; hai điểm đổi của lát 3: chỗ cũ trái luật cũng tính, ngoại lệ do máy ghi và lên thẻ |
| 2026-12-31 | «Mở lát 3»                   | Mở phiên dựng lát 3; không gồm đẩy, mở PR hay gộp                                                            |

Lời «Duyệt cả năm» nằm trong đề bài đã duyệt, nên **lát 2 không cần xin duyệt lại**. Phiên mới vẫn phải xin lời chủ repo
cho: gộp một PR; đẩy một nhánh mới và mở PR của nó; mọi việc ở repo khác.

Hai điều máy chọn lúc dựng lát 1, khác chữ của đề bài, chủ repo chưa nói nhận hay gạch:

1. Lát 1 không ghi tệp sổ; lệnh đọc mã mỗi lần hỏi. Tệp sổ và phép kiểm lệch của M2 dời sang lát 2.
2. Hình của lời đáp khác bản nháp đầu của trang gửi kit (trang ấy đã sửa theo lời đáp thật).

## Việc kế ở Design Assembly

Theo thứ tự:

1. **Bắt đầu từ `main`.** Hai PR #351 và #352 đã gộp; không còn nhánh nào dở của việc này.
2. **Lát 2, phần còn lại** (M6 và M8 của đề bài; ngoài kế hoạch, thuộc giai đoạn 30). Phần báo đỏ (M4, M5, M7) đã dựng ở
   0.145.0 ([quyết định 0201](../wiki/decisions/0201-a-template-says-what-it-decides-and-letting-go-is-the-owners-word.md)): khuôn khai điều nó quyết, cổng đỏ khi một chỗ truyền khác, chỗ khác
   đi chờ lời chủ repo. Phép kiểm đọc thẳng mã, không có tệp sổ. Còn lại:
   - **Tờ quyết lần đầu (M8).** Hôm nay lời khai đầu tiên viết tay. Tờ quyết nên hỏi mỗi tuỳ chọn đang khác một câu, có ảnh
     các chỗ dùng. 33 câu là quá nhiều cho một lần ngồi: gom theo khuôn và theo nhóm tuỳ chọn, và đề nghị sẵn nhóm «màn tự
     điền» cho thứ rõ là nội dung.
   - **Khuôn tự giữ giá trị (M6).** `audit` nói tuỳ chọn nào mọi chỗ truyền như nhau, nên bỏ được khỏi các màn.
   - **Trần số dòng.** Các tệp của cổng, của lệnh lên bản và của lệnh áp đều đang ở đúng trần (quyết định 0190): thêm một
     dòng phải trả bằng một dòng.
3. **Lát 3, tầm phủ** (M9, mục 30.4): đã dựng ở 0.146.0
   ([quyết định 0202](../wiki/decisions/0202-a-rule-lists-its-places-and-the-gate-only-tells.md)). Một dòng sổ kê chỗ nó áp vào,
   công cụ nói «6 trên 7» kèm tên chỗ thiếu. Cổng **không đỏ** vì chỗ thiếu: ở lượt thử nhiều nhất 23 trên 85 chỗ là trái luật.
   Việc kế là phép so giữa các màn (dòng gác «Giá trị đo trong trình duyệt theo chỗ đặt»), cần một đề bài riêng.
   - **Lên bản ở repo đã thử:** phép canh màn trống mới sẽ đỏ ở một chỗ, màn trống của danh sách hội thoại trong Hộp thư. Sửa chỗ
     ấy trước, rồi lên bản, rồi mới khai `applies_to`: bản công cụ cũ đọc khoá ấy là lạ và đỏ.
4. **Lượt thử chỉ đọc ở onehub-inventory sau mỗi lát.** Đưa bản mới vào repo ấy đi qua vòng nghiệm thu của chính nó.

Mỗi lát: bài kiểm đỏ trước, rồi mã, trang hợp đồng, trang phép kiểm, sổ giới hạn, một quyết định mới, và số bản mới của
plugin. `make check` xanh trước khi nói xong. Lát 1 đã không giữ thứ tự «bài kiểm đỏ trước»; lát 2 giữ.

## Việc kế ở kit

Đọc [trang đề nghị](proposal-delivery-loop-places-that-share-a-template.md). Tóm tắt bốn điều:

- **D1.** Thẻ Cổng Phạm vi có mục «Chỗ dùng cùng khuôn»: kể mọi chỗ dùng của khuôn mà việc chạm, lấy từ lệnh của plugin.
  Mặc định là đổi ở mọi chỗ dùng; hồ sơ muốn hẹp hơn thì đó là một câu hỏi cho chủ repo ngay trên thẻ.
- **D2.** Tách riêng phải hiện trên thẻ Cổng Bằng chứng: việc thêm cho khuôn một tuỳ chọn chỉ một chỗ dùng, hay đổi một bài
  kiểm của hồ sơ đã ký thành hai kiểu theo màn, là một dòng đầu thẻ để chủ repo duyệt hay bác.
- **D3.** Lời gốc của chủ repo đứng cạnh câu của hàng việc trên thẻ.
- **D4.** Ở Cổng Bằng chứng, lời chê vừa sửa được hỏi «riêng màn này, hay mọi chỗ cùng kiểu?».

Điều phiên của kit cần biết:

- **Đây là lời đề nghị.** Repo design-assembly không ghi gì ở repo của kit
  ([quyết định 0141](../wiki/decisions/0141-the-kit-only-reads-the-ledgers-here.md)). Nhận hay không, nhận lúc nào và dựng
  ra sao là lời chủ repo ở phiên của kit, theo luật của repo ấy.
- **D1 và D2 dựa vào lệnh của lát 1.** Kit gọi `node tools/design-assembly/template-uses.mjs --json --files <tệp>` hay
  `--base <commit>` trong repo sản phẩm, in danh sách, hỏi, và ghi lời đáp. Kit không diễn giải tên tuỳ chọn nào. Lời đáp
  thật, từng khoá, nằm trong trang đề nghị.
- **Repo chưa có lệnh thì kit im lặng**, như với các lệnh khác của plugin hôm nay. Một repo có lệnh khi nó lên bản công cụ
  0.144.0 trở lên; bản ấy đã ở `main`.
- **In chỗ dùng là chính, màn là phụ.** Số đo ở repo thử cho thấy «màn tới được» kể quá rộng.
- **D3 và D4 không dựa vào lệnh mới**: dựng được dù repo sản phẩm chưa lên bản.
- Trang đề nghị kết bằng bốn câu hỏi cho phiên của kit; lời đáp của kit về hình của lời đáp (cần thêm khoá nào, khoá nào
  thừa) nên quay về repo này trước khi lát 2 đổi số bản của chỗ nối.
- Trang đối chiếu với kit 3.10.0, chỉ đọc. Kit đã đổi từ đó thì đọc lại mục «Kit hôm nay» của trang ấy trước.

## Máy mới cần gì

- Các repo đặt cạnh nhau dưới một thư mục (`~/dev` ở các máy trước): `design-assembly`, `delivery-loop`,
  `onehub-inventory`. Bộ kiểm của plugin tìm hai repo kia ở bên cạnh; thiếu thì bài kiểm ấy bị bỏ qua và dòng đếm nói rõ.
- `git pull` ở `main`.
- `make setup`, rồi `make check` phải xanh. `make plan` nói giai đoạn đang mở.
- Luật của repo ở `AGENTS.md`. Repo này công khai: không ghi vào repo, PR hay wiki điều gì riêng của một repo khác.
