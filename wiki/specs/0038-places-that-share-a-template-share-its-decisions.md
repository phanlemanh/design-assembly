---
type: spec
title: "Cùng khuôn, cùng cách: điều khuôn quyết thì mọi chỗ dùng nhận, chỗ khác đi là lời chủ repo"
status: approved
tier: 1
links:
  - wiki/charter.md
  - wiki/specs/0031-the-owners-words-go-through-their-channels.md
  - wiki/specs/0033-a-deviation-goes-against-what-is-decided-and-an-answer-is-carried-out.md
  - wiki/specs/0036-a-reference-question-is-chosen-by-sight.md
  - wiki/decisions/0141-the-kit-only-reads-the-ledgers-here.md
  - docs/proposal-delivery-loop-places-that-share-a-template.md
  - docs/plan/plan.json
sources:
  - plugins/design-assembly/references/contract.md
  - plugins/design-assembly/references/checks.md
  - plugins/design-assembly/references/limits.json
  - plugins/design-assembly/templates/tools/design-assembly/components.mjs
  - plugins/design-assembly/templates/tools/design-assembly/patterns.mjs
  - plugins/design-assembly/templates/tools/design-assembly/affected.mjs
  - plugins/design-assembly/templates/tools/design-assembly/answers.mjs
  - "lượt rà chỉ đọc ở onehub-inventory, 2026-12-19 và 2026-12-20 (bản main của repo ấy, plugin 0.142.0): tám bảng vẽ bằng một khuôn mà mỗi màn một cách"
  - "bản soát «nhất quán giao diện» của một phiên khác ở onehub-inventory, 2026-12-19: 18 chỗ lệch giữa các màn, 12 chỗ có ảnh cặp; đã đối chiếu năm chỗ với mã, cả năm đúng"
  - "chủ repo, 2026-12-19: «Thống nhất hết về một nguyên tắc và nằm bên phải… Hãy rà soát tìm nguyên nhân cốt lõi»"
  - "chủ repo, 2026-12-20: «Mục đích của phiên này để giải quyết tránh tình lặp lại của inventory và các repo khác. Nên trọng tâm là phân tích tìm nguyên nhân từ đó đề xuất giải pháp cho kit và design assembly.»"
  - "chủ repo, 2026-12-20: «Đồng ý», đáp câu «Viết đề bài cho Design Assembly và soạn tín hiệu gửi Kit theo hướng đã chỉnh này chứ?»"
  - "chủ repo, 2026-12-20: «Duyệt cả năm», đáp câu «Duyệt đề bài 0038 theo cả năm khuyến nghị?»"
  - "chủ repo, 2026-12-31: «Duyệt thứ tự», về thứ tự bốn việc chữa gốc và hai điểm đổi của lát 3"
---

# 0038 Cùng khuôn, cùng cách

Máy viết ngày 2026-12-20, theo lời chủ repo cùng ngày («Đồng ý»). **Đã duyệt ngày 2026-12-20** («Duyệt cả năm»). Lát 1
đã dựng ở 0.144.0; phần báo đỏ của lát 2 (M4, M5, M7) ở 0.145.0; lát 3 ở 0.146.0, chỉ kể ra; M6 và M8 chưa. Ngày 2026-12-31
chủ repo đổi hai điểm của M9 và câu 5 («Duyệt thứ tự»): xem mục Plan.
Lát 1 và lát 2 dựng ngoài kế hoạch, như 0035 tới 0037, và làm mục 30.1 chậm hai PR; lát 3 là mục 30.4 của kế hoạch.
Phần của kit nghiệm thu nằm ở [trang đề nghị](../../docs/proposal-delivery-loop-places-that-share-a-template.md).

## Intent

### Nguyên tắc

**Một quyết định chỉ được đưa ra một lần, ở một nơi. Mọi chỗ dùng nhận lại nó, và chỗ khác đi mới là chỗ phải có lý do.**

Nhất quán là tính chất của cả nhóm chỗ dùng, không của chỗ nào riêng. Mọi việc, mọi phép kiểm và mọi chữ ký hôm nay lại theo
từng màn. Một cổng chỉ nhìn một màn thì không giữ được điều phải đúng trên mọi màn cùng lúc.

Người giữ nhất quán bằng trí nhớ và con mắt của một người ở lâu với sản phẩm. Claude Code không có trí nhớ giữa các phiên, nên
với máy, nhất quán phải nằm trong cấu trúc. Bốn mức, từ chắc tới yếu:

1. **Không thể khác:** quyết định nằm trong khuôn, màn chỉ đưa nội dung vào.
2. **Khác thì cổng đỏ:** phép kiểm nhìn mọi chỗ dùng, và danh sách chỗ dùng do máy tính ra.
3. **Khác thì hỏi chủ repo**, tại cổng duyệt.
4. **Lời dặn.**

### Điều đã thấy ở onehub-inventory

- **Dùng chung khuôn mà không chung cách.** Tám bảng và vài ngăn nhỏ vẽ bằng một khuôn. Khuôn nhận khoảng 27 tuỳ chọn, khoảng
  11 trong số ấy chỉ một màn dùng. Cùng một việc mà màn này gọi «Hiển thị», màn kia gọi «Cột», lúc bên trái lúc bên phải.
- **Trang kiểu màn kê tay ba màn**, trong khi tám bảng dùng khuôn. Nó chốt bốn phần bắt buộc và không nói gì về phần còn lại.
- **Nguyên tắc đã có, ở mức 4.** Lời «đổi ở mọi nơi, không tách riêng một màn» có từ 2026-11-12. Một việc không đọc tới nó; một
  việc đọc tới mà vẫn thu hẹp về một màn.
- **Chiều bị ngược.** Ngày 2026-12-12 một thay đổi lan ra mọi bảng bị coi là lỗi, và được «sửa» bằng một tuỳ chọn mới chỉ một
  màn bật. Một bản nháp tiêu chí còn ghi «bảng khác không được có» tính năng vừa thêm.
- **Cổng xanh mà luật bị phạm.** Ba luật có phép kiểm vẫn lọt: một bài kiểm theo danh sách sáu nút chốt sẵn (tấm thứ bảy viết
  sau thì không ai nhìn), một phép kiểm chỉ nhận một cách viết, một phép so cỡ nút chỉ so trong một màn.
- **Máy tự viết ngoại lệ.** Ba dòng «riêng một màn» được thêm vào trang luật chung, và một bài kiểm cũ bị tách thành hai kiểu,
  trong cùng một thay đổi, không qua lời chủ repo.

### Plugin hôm nay có gì

- Sổ linh kiện ghi mỗi linh kiện nhận những tuỳ chọn nào, đọc từ chữ ký. Không sổ nào ghi **chỗ nào truyền gì**.
- Trang kiểu màn nêu khuôn (`khuon.ten`), tệp thuộc kiểu theo glob viết tay (`nhan_dien`), và tuỳ chọn `khuon.modes`,
  `khuon.slots`. `page-layouts` kiểm mỗi màn thuộc đúng một kiểu và không dựng phần ngoài ngăn. Không phép nào so cách các chỗ
  dùng truyền tuỳ chọn cho cùng một khuôn.
- `affected` nói một thay đổi chạm màn nào, đọc theo import. Ở onehub, với khuôn bảng, nó đáp «chạy hết» vì một đường máy chủ
  cũng tới tệp ấy: đúng cho việc chọn bài kiểm, nhưng không kể ra được tám bảng.
- Lời chủ repo đi một kênh, đứng ở năm nơi (đề bài 0031). Mục `ngoai_le` của trang kiểu màn không nằm trong năm nơi ấy: ai viết
  cũng được, chỉ cần một lý do.
- Một dòng sổ trỏ tới bài kiểm của repo là `claimed`: công cụ không chạy nó và không biết nó nhìn những gì.

### Muốn gì

Ở mọi repo dùng plugin: máy biết mọi chỗ dùng của một khuôn và chỗ nào truyền gì; khuôn nói điều nó quyết thay mọi chỗ dùng;
cổng đỏ khi một chỗ đi khác mà không có lời chủ repo; và một dòng sổ không được tính là giữ trọn khi phép kiểm của nó chỉ nhìn
một phần. Chủ repo được hỏi một lần cho một tuỳ chọn, không phải một lần cho mỗi màn.

## Điều máy chọn

Anh gạch được mỗi điều khi duyệt. Tên tệp và tên lệnh có thể đổi lúc dựng.

- **M1. Đơn vị so là khuôn, không phải kiểu màn.** Mỗi tệp vẽ khuôn mà một trang kiểu nêu ở `khuon.ten` là một **chỗ dùng**, dù
  nó là màn của kiểu ấy, một phần của màn kiểu khác, hay không thuộc kiểu nào. Glob `nhan_dien` giữ nguyên nghĩa của kit.
- **M2. Sổ cách dùng, máy viết.** `design/template-uses.json`, suy từ mã như sổ linh kiện: mỗi khuôn, mỗi chỗ dùng (tệp, các
  màn tới nó), mỗi tuỳ chọn chỗ ấy truyền, kèm giá trị khi giá trị viết thẳng (`true`, một chuỗi, một số); còn lại ghi `given`.
  Cổng đỏ khi sổ và mã lệch nhau, bên nào đổi cũng vậy. Repo được giữ tệp ngoài git như sổ linh kiện.
- **M3. Một lệnh kể mọi chỗ dùng cùng khuôn**, cho người dựng và cho kit: `template-uses.mjs --json`, nhận các tệp một nhánh
  đổi. Nó đáp, cho mỗi khuôn nhánh chạm (tệp của khuôn hay một chỗ dùng): mọi chỗ dùng, màn của từng chỗ, tuỳ chọn nào đang
  khác nhau giữa các chỗ, và tuỳ chọn nào nhánh vừa thêm mà chỉ một chỗ truyền. Nó đáp được cả khi `affected` nói «chạy hết».
  Đây là một chỗ nối mới của hợp đồng, có số bản.
- **M4. Khuôn khai điều nó quyết.** Trong phần máy đọc của `khuon` (phần của plugin, kit không đọc) thêm `props`, tuỳ chọn. Mỗi
  tuỳ chọn của khuôn ở một trong hai nhóm:
  - `content`: màn tự điền, được khác nhau (tiêu đề, cột, dòng);
  - `same`: khuôn quyết, mọi chỗ dùng truyền như nhau, hoặc cùng không truyền.

  Trang không khai `props` thì đọc như hôm nay.

- **M5. Phép kiểm `template-use`.** Ở trang đã khai `props`, cổng đỏ, nêu tên chỗ dùng và tuỳ chọn, khi:
  - một tuỳ chọn `same` được truyền ở chỗ này mà không ở chỗ kia, hay với hai giá trị viết thẳng khác nhau;
  - một chỗ dùng truyền một tuỳ chọn chưa nằm ở nhóm nào (như một phần dựng ngoài ngăn hôm nay).

  Tuỳ chọn `same` truyền bằng một biểu thức thì công cụ nói «không đọc được» và không tính là đã kiểm.

- **M6. Đẩy về mức 1.** Khi mọi chỗ dùng truyền cùng một giá trị cho một tuỳ chọn `same`, `audit` nói tuỳ chọn ấy bỏ được: khuôn
  tự giữ giá trị, màn không còn gì để truyền khác đi. Máy chỉ nói; bỏ hay không là việc của repo.
- **M7. Chỗ khác đi là lời chủ repo.** Một chỗ dùng được truyền khác một tuỳ chọn `same` chỉ khi trang kiểu ghi nó ở `except`
  của tuỳ chọn ấy. Mỗi mục `except`, và mỗi mục `ngoai_le` mới, là nơi thứ sáu của kênh lời chủ repo (`kind:<nhóm>/<tệp>`):
  nhánh thêm một mục mà không có tệp lời đáp thì `owner-calls` đỏ; repo bật lớp chữ ký thì cần chữ ký. Người dựng gặp chỗ muốn
  khác đi thì xếp câu hỏi bằng `decide --ask` rồi đi tiếp, như hôm nay. Lời đã có trên nhánh chính không bị hỏi lại.
- **M8. Lần đầu, một câu cho một tuỳ chọn, chọn bằng mắt.** Trang chưa khai `props` thì `audit` nói bao nhiêu tuỳ chọn đang
  khác nhau giữa các chỗ dùng, không đỏ. `decide` đưa mỗi tuỳ chọn ấy lên tờ quyết thành một câu: mọi chỗ như nhau, màn tự điền,
  hay khác ở những chỗ này vì lý do này. Mỗi câu có khuyến nghị kèm điều nó dựa vào, và ảnh các chỗ dùng đặt cạnh nhau, vẽ
  bằng `review` (đề bài 0036). Lời đáp được ghi vào `khuon.props` của trang kiểu. Đây là chỗ duy nhất một lệnh ghi vào trang
  kiểu màn, và chỉ ghi điều chủ repo vừa đáp.
- **M9. Tầm phủ của một dòng `claimed`.** Dòng sổ trỏ tới bài kiểm của repo được khai `applies_to`: một linh kiện, kèm giá trị
  một tuỳ chọn khi cần («mọi chỗ vẽ nút với kiểu gửi»). Công cụ tính ra các tệp ấy từ sổ cách dùng, rồi đọc theo import xem tệp
  bài kiểm tới được những tệp nào. Dòng tới thiếu thì hiện «6 trên 7» kèm tên tệp thiếu, và `audit` đếm nó riêng khỏi dòng
  `claimed` trọn. Nhánh thêm một tệp vào tầm mà bài kiểm không tới thì cổng đỏ. Chỗ cũ đang trái luật cũng đỏ, tới khi được sửa
  hay ghi nợ kèm việc sẽ trả (sửa ngày 2026-12-31, «Duyệt thứ tự»; bản 2026-12-20 viết «nợ có từ trước chỉ được kể ra»). Ngoại
  lệ do máy ghi lý do và hiện trên thẻ chủ repo vốn phải ký để gạch, không hỏi từng cái. Dòng «người xét» cũng kê được chỗ. Quá
  nửa số chỗ bị kể mà không thật sự trái luật thì chỉ kể ra, không đỏ: lượt thử ngày 2026-12-31 rơi vào trường hợp này.
- **M10. Giới hạn nói trước.** Thêm dòng vào `limits.json` cho: giá trị không viết thẳng; tuỳ chọn truyền gộp (`{...props}`);
  chỗ dùng đi qua một tệp bọc (nhiều màn qua một tệp bọc là một chỗ dùng); bài kiểm «tới» một tệp chưa chắc đã thử điều luật
  nói. Plugin lên bậc nhỏ.

## Không bắt được

- Màn tự dựng không qua khuôn.
- Hai chỗ truyền cùng một tuỳ chọn `content` với nội dung lệch nghĩa nhau.
- Giá trị đo trong trình duyệt theo chỗ đặt, như cỡ nút ở đầu màn giữa các màn: ghi vào `parked`, không dựng ở đây.
- Câu «riêng một màn» viết bằng văn xuôi trong trang luật.
- Chuyện đẹp xấu.

## Charter fit

- **G3, N2:** điều khuôn đã quyết tới mọi chỗ dùng, và cổng giữ nó.
- **G2, K1:** chủ repo đáp một lần cho một tuỳ chọn; ngoại lệ là lời của chủ repo, không phải của máy.
- **C2:** bịt ba đường lỗi lọt đã thấy (so trong một màn, danh sách chốt sẵn, ngoại lệ tự viết).
- **N8:** muốn khác đi thì hỏi hay đề xuất đổi khuôn, không lách bằng một tuỳ chọn riêng.
- **N9:** câu hỏi «như nhau hay khác» có ảnh các chỗ dùng cạnh nhau.
- **N3:** M9 không thêm phép kiểm; nó nói thật một phép kiểm đang nhìn tới đâu.
- **Căng, nói thẳng:** (1) lần đầu ở một repo đã lệch nhiều thì thêm câu hỏi; ở onehub ước khoảng 11 câu, chưa đo (C4, K1).
  (2) Khai mọi tuỳ chọn là `content` thì phép kiểm không còn gì để giữ (cách lách C1); `status` phải nói tỷ lệ ấy cho chủ repo
  thấy. (3) M8 ghi vào trang kiểu màn, trái câu «lệnh không bao giờ viết trang» của hôm nay, dù chỉ ghi lời vừa đáp.

## Acceptance criteria

1. Repo mẫu có một khuôn dùng ở ba chỗ: sổ cách dùng kê đủ ba chỗ, màn của từng chỗ và tuỳ chọn từng chỗ truyền; đổi mã mà
   không viết lại sổ thì cổng đỏ, và ngược lại.
2. Lệnh của M3, với một nhánh đổi tệp của khuôn hay đổi một chỗ dùng, kê cả ba chỗ, kể cả khi `affected` đáp «chạy hết»; nó
   nêu tuỳ chọn nhánh vừa thêm mà chỉ một chỗ truyền. Mã thoát 0 khi có lời đáp, 2 khi gọi sai hay không đọc được repo.
3. Trang đã khai `props`: tuỳ chọn `same` truyền ở hai trên ba chỗ thì cổng đỏ, nêu chỗ thứ ba; cả ba như nhau thì xanh; hai
   giá trị viết thẳng khác nhau thì đỏ; một biểu thức thì câu trả lời nói «không đọc được».
4. Một tuỳ chọn chưa ở nhóm nào: đỏ ở trang đã khai `props`. Trang chưa khai: mọi lệnh đáp như hôm nay, và `audit` in số tuỳ
   chọn đang khác nhau.
5. Mục `except` hay `ngoai_le` có tệp lời đáp: xanh. Nhánh thêm một mục mà không có lời đáp: `owner-calls` đỏ. Lớp chữ ký bật
   mà lời đáp không ký: đỏ. Mục đã có trên nhánh chính: không bị hỏi.
6. Tờ quyết: mỗi tuỳ chọn đang khác nhau một câu, có khuyến nghị, điều nó dựa vào và ảnh các chỗ dùng; lời đáp ghi vào
   `khuon.props` và trang vẫn đọc được bằng bộ đọc của kit.
7. `audit` nói một tuỳ chọn `same` mà mọi chỗ truyền cùng một giá trị là bỏ được.
8. Dòng có `applies_to`, tầm bảy tệp, bài kiểm tới sáu: hiện «6 trên 7» kèm tên tệp thiếu. Nhánh thêm tệp thứ tám mà bài kiểm
   không tới: tệp ấy được nêu tên, cổng vẫn xanh; tới thì không còn gì để nói. Nợ thiếu việc sẽ trả, hay ngoại lệ thiếu lý do:
   đỏ. (Bản 2026-12-20 viết «đỏ» cho tệp thứ tám; phần đỏ không bật, theo kết quả lượt thử.)
9. Repo không có trang kiểu màn, hay chưa khai gì: lên bản không thêm chỗ đỏ nào; bản xem trước của `upgrade` nêu tệp sổ mới.
10. Lệnh chỉ đọc, trừ tệp sổ suy ra và điều `decide` ghi; không gửi gì ra ngoài.
11. Lượt thử chỉ đọc trên một bản sao của onehub-inventory: tám bảng hiện ra là chỗ dùng của một khuôn; ghi số tuỳ chọn đang
    khác nhau và số câu chủ repo sẽ phải đáp.

## Domain impact

Không đổi `ontology/`. Đổi hợp đồng của plugin (`contract.md`): một tệp sổ suy ra mới, một khoá tuỳ chọn trong phần máy đọc của
`khuon`, nơi thứ sáu của kênh lời chủ repo, một khoá tuỳ chọn `applies_to` của dòng sổ, và một chỗ nối mới cho kit. Khuôn trang
kiểu màn là của kit: mọi khoá mới nằm trong `khuon`, phần kit không đọc.

## Plan

1. **Lát 1, chỉ đọc:** sổ cách dùng, lệnh kể chỗ dùng, dòng đếm ở `audit` (M1 tới M3, M10). Không thêm chỗ đỏ nào. Kit cần lát
   này cho mục «Chỗ dùng cùng khuôn» trên thẻ phạm vi.
2. **Lát 2, giữ:** khai `props`, phép kiểm `template-use`, câu trên tờ quyết, ngoại lệ qua kênh lời chủ repo (M4 tới M8).
3. **Lát 3, tầm phủ:** `applies_to` và số «mấy trên mấy» (M9).
4. **Lượt thử** ở onehub-inventory sau mỗi lát; đưa bản mới vào repo ấy qua vòng nghiệm thu của chính nó.

Mỗi lát: bài kiểm đỏ trước, rồi mã, `contract.md`, `checks.md`, `limits.json`, một quyết định mới.

**Lát 1 đã dựng ngày 2026-12-20, plugin 0.144.0**
([quyết định 0199](../decisions/0199-template-uses-are-read-from-the-source-on-each-call.md)): lệnh kể chỗ dùng (M1, M3),
dòng đếm ở `audit`, sáu dòng giới hạn (M10). Khác chữ của M2: lát 1 không ghi tệp sổ; lệnh đọc mã mỗi lần hỏi. Tệp sổ và phép
kiểm lệch (tiêu chí 1 và 9) dời sang lát 2. Số đo ở onehub-inventory: 33 tuỳ chọn truyền khác nhau, không phải khoảng 11.

**Phần báo đỏ của lát 2 đã dựng ngày 2026-12-31, plugin 0.145.0**
([quyết định 0201](../decisions/0201-a-template-says-what-it-decides-and-letting-go-is-the-owners-word.md)), theo lời chủ repo «Làm gói này»: khai `props` (M4), phép kiểm `template-use` (M5) và
ngoại lệ qua lời chủ repo (M7). Đạt tiêu chí 3, 4, 5 và phần không thêm chỗ đỏ của tiêu chí 9. Khác chữ của đề bài:

- **Không có tệp sổ** (M2): phép kiểm đọc thẳng mã, nên phần tệp sổ của tiêu chí 1 và 9 không còn đối tượng.
- **Không có nơi thứ sáu của kênh lời** (M7): lời đáp đứng ở câu hỏi của hàng chờ, một trong năm nơi đã có.
- **Thêm `value: own`:** tuỳ chọn mọi chỗ phải truyền, mỗi chỗ một giá trị riêng.
- **Thêm một câu hỏi:** ở trang đã khai, tuỳ chọn mới dưới `content` mà chỉ một trong nhiều chỗ truyền thì phải có lời chủ repo.
- **Hẹp hơn M7:** mục `ngoai_le` mới chỉ bị hỏi ở trang đã khai `props` (chủ repo, 2026-12-31: «Chỉ trang đã khai»).

Luồng hỏi, chủ repo chốt ngày 2026-12-31 («Chốt luồng này»): phiên thử đưa thiết lập cho mọi chỗ trước; muốn để riêng một chỗ
thì xếp câu hỏi kèm khuyến nghị và lý do rồi làm tiếp việc khác; câu hỏi là một dòng trên thẻ chủ repo vốn đã ký cho việc ấy;
nhánh đỏ tới khi có lời giữ, và bị bác thì đỏ tới khi thiết lập có ở mọi chỗ hoặc được gỡ. Cổng giữ lời đáp; việc đưa câu hỏi
lên thẻ là cách làm ở repo dùng plugin, không phép kiểm nào ở đây giữ.

**Lát 3 đã dựng ngày 2026-12-31, plugin 0.146.0**
([quyết định 0202](../decisions/0202-a-rule-lists-its-places-and-the-gate-only-tells.md)), mục 30.4 của kế hoạch. Dòng sổ kê chỗ
bằng `applies_to`; lệnh `rule-places` nói bài kiểm tới mấy trên mấy; nợ và ngoại lệ ở `design/rule-places.json`; phép canh màn
trống nhận mọi cách viết liên kết mặc áo nút. Khác chữ của đề bài:

- **Chỉ kể ra, không đỏ.** Lượt thử: 85 chỗ bị kể, 5 chỗ chắc chắn trái luật, nhiều nhất 23. Dưới nửa, nên phần đỏ của M9, cũ
  lẫn mới, không bật. Mở lại khi phép so giữa các màn cho biết chỗ nào thật sự trái.
- **Tính cả bài đọc mã nguồn, luật lint và khối tự giữ luật**, không chỉ bài nhập tới tệp.

**Chưa dựng của lát 2:** M6 (tiêu chí 7) và M8 (tiêu chí 6). Lời khai đầu tiên còn viết tay.

## Test plan

- Đơn vị: đọc tuỳ chọn viết thẳng, biểu thức, truyền gộp, tệp bọc; `props` hỏng (tên trùng, tên không có ở chữ ký của khuôn);
  mục `except` trỏ tệp không có.
- Tích hợp: repo mẫu ba chỗ dùng, có và không khai `props`; nhánh thêm ngoại lệ có và không có lời đáp; lớp chữ ký bật.
- Bộ đọc của kit đọc được trang kiểu đã có `khuon.props` (bài chạy khi có repo của kit bên cạnh).
- Lượt thử thật ở onehub-inventory, chỉ đọc.

## Autonomy tier

Tier 1: máy viết và dựng sau lời duyệt, anh duyệt trên PR.

## Open questions

Đã đáp ngày 2026-12-20: «Duyệt cả năm» nhận câu 1 (duyệt, M1–M10), 2a, 3a, 4a và 5a.

1. **Duyệt đề bài 0038 với M1–M10?** Khuyến nghị: duyệt. Lý do: nó đưa nguyên tắc từ mức 4 lên mức 1 và 2, và dựng ở plugin
   nên mọi repo nhận qua lên bản. Sai khi: anh muốn giữ nhất quán bằng bộ kiểm riêng của từng repo.
2. **Dựng lúc nào?**
   - (a, khuyến nghị) Lát 1 ngay, ngoài kế hoạch; lát 2 kế đó; lát 3 thành mục 30.4 của giai đoạn «Ngừng báo sai».
   - (b) Cả ba lát sau khi giai đoạn 30 đóng.
   - (c) Cả ba lát ngay.

   Lý do của (a): lát 1 chỉ đọc và là thứ kit chờ; lát 3 cùng loại với giai đoạn 30 (cổng xanh mà sai). Giá: mục 30.1 chậm
   hai PR. Sai khi: anh muốn giai đoạn 30 đóng trước mọi việc mới.

3. **Điều khuôn quyết ghi ở đâu?**
   - (a, khuyến nghị) Trong trang kiểu màn, ở `khuon.props`; `decide` ghi lời anh vừa đáp vào đó.
   - (b) Một tệp riêng do máy giữ, trang kiểu màn không đổi.

   Lý do của (a): mọi điều về một kiểu ở một trang. Sai khi: anh không muốn lệnh nào ghi vào trang kiểu màn.

4. **Tuỳ chọn chưa ở nhóm nào, ở trang đã khai?**
   - (a, khuyến nghị) Đỏ ngay: thêm một tuỳ chọn cho khuôn là một quyết định về cả nhóm.
   - (b) Chỉ kể ra.

   Sai khi (a): repo thêm tuỳ chọn rất thường xuyên và câu hỏi thành tiếng ồn.

5. **Nhánh thêm một tệp vào tầm của luật mà bài kiểm không tới (M9)?**
   - (a, khuyến nghị) Đỏ, và ngoại lệ đi qua kênh lời chủ repo.
   - (b) Chỉ hiện «mấy trên mấy».

   Sai khi (a): «tới theo import» báo nhầm nhiều ở lượt thử.

   Sửa ngày 2026-12-31 («Duyệt thứ tự»): ngoại lệ do máy ghi lý do và hiện trên thẻ chủ repo vốn phải ký, không đi qua kênh lời.
   Lượt thử cùng ngày rơi đúng vào «sai khi», nên lát 3 dựng như (b) kèm phần ghi nợ và ngoại lệ.
