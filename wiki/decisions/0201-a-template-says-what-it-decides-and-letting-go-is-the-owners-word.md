---
type: decision
title: "Khuôn nói điều nó quyết, cổng giữ ở mọi chỗ dùng, và chỗ khác đi là lời chủ repo: phép kiểm template-use và tường"
links:
  - wiki/charter.md
  - wiki/specs/0038-places-that-share-a-template-share-its-decisions.md
  - wiki/specs/0031-the-owners-words-go-through-their-channels.md
  - wiki/decisions/0199-template-uses-are-read-from-the-source-on-each-call.md
  - wiki/decisions/0141-the-kit-only-reads-the-ledgers-here.md
  - wiki/decisions/0190-after-the-charter-review-item-28-3-is-filtered-and-files-may-not-grow.md
  - docs/proposal-delivery-loop-places-that-share-a-template.md
sources:
  - plugins/design-assembly/templates/tools/design-assembly/template-use.mjs
  - plugins/design-assembly/templates/tools/design-assembly/template-props.mjs
  - plugins/design-assembly/templates/tools/design-assembly/owner-calls.mjs
  - plugins/design-assembly/templates/tools/design-assembly/waiting.mjs
  - plugins/design-assembly/scripts/decide.mjs
  - plugins/design-assembly/references/contract.md
  - plugins/design-assembly/references/checks.md
  - plugins/design-assembly/references/limits.json
  - plugins/design-assembly/tests/test-template-use.mjs
  - plugins/design-assembly/tests/test-template-use-exceptions.mjs
  - "chủ repo, 2026-12-20: «Duyệt cả năm», đáp câu «Duyệt đề bài 0038 theo cả năm khuyến nghị?»"
  - "chủ repo, 2026-12-31: «Làm gói này», đáp câu «Dựng phần báo đỏ của lát 2 ngay, hạn 20:00, gộp khi CI xanh?»"
  - "chủ repo, 2026-12-31: «Chốt luồng này», đáp câu «Chốt luồng này, với câu hỏi nằm trên thẻ anh vẫn ký?»"
  - "chủ repo, 2026-12-31: «Chỉ trang đã khai», đáp câu «Chỉ hỏi việc để tệp ngoài khuôn ở trang đã khai khuôn quyết gì?»"
  - "lượt đọc lại lịch sử một tháng của một repo dùng plugin, chỉ đọc, trên bản sao, 2026-12-31: 88 trạng thái, 12 lần một nhánh mở một tuỳ chọn cho đúng một chỗ, ba lần thành lỗi"
---

# 0201 Khuôn nói điều nó quyết, và chỗ khác đi là lời chủ repo

## Status

Accepted, 2026-12-31. Plugin 0.145.0. Ngoài kế hoạch, theo lời chủ repo «Làm gói này»; thuộc giai đoạn 30, làm chậm mục 30.1.
Đây là phần báo đỏ của lát 2 đề bài 0038 (M4, M5, M7). M6 và M8 chưa dựng. Hai điều dưới đây là phần **thêm vào** đề bài đã
duyệt, không có trong chữ của nó: giá trị `own`, và câu hỏi cho một tuỳ chọn mới chỉ một chỗ dùng.

## Context

Lát 1 cho máy biết mỗi khuôn được vẽ ở đâu và mỗi chỗ truyền gì, nhưng không gì đỏ khi một chỗ đi khác
([quyết định 0199](0199-template-uses-are-read-from-the-source-on-each-call.md)). Thử phép so trên mã cũ của một repo dùng
plugin, đúng ở những lần gộp đã sinh lỗi, lộ hai chỗ hở của bản thiết kế:

- Có tuỳ chọn mà mọi chỗ đều phải truyền, mỗi chỗ một giá trị riêng (tên để nhớ độ rộng cột của từng bảng). Để ở `same` thì
  đỏ mãi mãi; để ở `content` thì chỗ quên truyền không bị nhìn thấy.
- Một phiên mở tuỳ chọn mới cho riêng một màn chỉ cần xếp nó vào `content` là cổng xanh và im lặng. Đó đúng là cách các màn
  đã lệch nhau: trong một tháng có 12 lần, ba lần thành lỗi chủ repo phải tự thấy.

## Decision

- **Trang kiểu màn khai `khuon.props`** (M4): `content`, màn tự điền; `same`, khuôn quyết. Mỗi mục `same` là một tên, hay một
  tên kèm `except` (chỗ được khác, mỗi chỗ một lý do) và `value`. Một trang nói thay một khuôn.
- **Thêm vào đề bài: `value: own`.** Mọi chỗ phải truyền tuỳ chọn ấy, mỗi chỗ một giá trị riêng. Đổi một tuỳ chọn từ «như
  nhau» sang `own` là nới, nên phải hỏi.
- **Phép kiểm `template-use`** (M5), dưới dòng `ledger-shapes`: đỏ khi một chỗ đi khác, khi một chỗ truyền thứ chưa ở nhóm
  nào, và khi lời khai không trọn. Giá trị tính ra thì cổng nói «không đọc được» và không tính là đã giữ. Mọi chỗ vẽ khuôn
  đều tính, kể cả màn trưng bày.
- **Đọc thẳng mã, không có tệp sổ.** Câu quyết định 0199 để lại cho lát này: phép kiểm không cần bản ghi nào, và không có tệp
  thì không có gì để lệch. Repo không có trang nào khai thì không đọc mã, và lên bản không thêm chỗ đỏ nào.
- **Chỗ khác đi là lời chủ repo** (M7), giữ bởi tường `owner-calls`. Nhánh thêm một mục `except`, hay một mục
  `ngoai_le` ở trang đã khai, thả một tuỳ chọn đang giữ, hay bỏ điều trang nói về khuôn, thì đỏ cho tới khi hàng chờ có lời giữ của chủ repo cho đúng điều ấy
  (`kind:<trang>/<tệp>`, thêm `#<tuỳ chọn>`; `kind:<trang>#<tuỳ chọn>`; `kind:<trang>`). Lời đáp đi qua kênh sẵn có và được giữ
  như mọi lời khác, chữ ký cũng vậy. Khác chữ của M7: không thêm nơi thứ sáu cho kênh; lời đáp đứng ở câu hỏi của hàng chờ, một
  trong năm nơi đã có. Siết lại thì không hỏi; điều nhánh chính đã có thì không hỏi lại.
- **Hẹp hơn đề bài: tệp ngoài khuôn chỉ hỏi ở trang đã khai.** M7 hỏi mọi mục `ngoai_le` mới. Ở repo đã thử, hơn một tháng có
  18 tệp như vậy qua chín lần gộp: 16 phần con nằm trong màn, một tệp không vẽ gì, một hộp thoại, không màn nào bỏ khuôn. Chủ
  repo chốt ngày 2026-12-31 («Chỉ trang đã khai»): trang có `props`, hay vừa bỏ nó ở nhánh này, thì hỏi; trang khác thì không.
  Cái giá: ở trang chưa khai, cả một màn vẽ ngoài khuôn vẫn qua bằng lời phiên tự viết
  (`template-use-only-where-a-page-declares`). Xét lại khi các trang kiểu thôi nhận nhầm phần con là màn.
- **Thêm vào đề bài: tuỳ chọn mới chỉ một chỗ dùng thì hỏi.** Ở trang đã khai từ trước, tên mới dưới `content` mà đúng một
  trong nhiều chỗ truyền thì tường đỏ như trên. Hai chỗ trở lên, hay chưa chỗ nào, thì cổng nói ra và không hỏi. Lần khai đầu
  không hỏi gì về nhóm `content`. Khuôn chỉ có một chỗ dùng thì không hỏi, vì chưa có chỗ nào để lệch.
- **Luồng hỏi, chủ repo chốt ngày 2026-12-31 («Chốt luồng này»).** Phiên thử đưa thiết lập cho mọi chỗ trước. Chỉ khi muốn để
  riêng một chỗ thì nó xếp câu hỏi, kèm khuyến nghị và lý do, rồi làm tiếp việc khác. Câu hỏi nằm thành một dòng trên thẻ chủ
  repo vốn đã ký cho việc ấy, không phải một lần gọi riêng. Chủ repo giữ thì nhánh xanh. Chủ repo bác thì nhánh còn đỏ cho tới
  khi thiết lập có ở mọi chỗ hoặc được gỡ.

### Máy giữ gì, không giữ gì

- **Máy giữ lời đáp:** thiếu lời giữ của chủ repo thì nhánh đỏ, và lời tự viết tay không mở được tường.
- **Máy không giữ việc đưa câu hỏi lên thẻ.** Đó là cách làm ở repo dùng plugin, được dặn ở skill `decide` và trang luật. Plugin
  không biết thẻ nào. Quên dòng ấy thì tốn một lần hỏi riêng, không lọt lỗi (giới hạn `kind-question-on-the-card-is-not-checked`).

## Consequences

- Repo lên bản nhận một phép kiểm mới, chưa đỏ vì chưa trang nào khai. Tường cũng chưa hỏi gì cho tới lúc
  ấy.
- Lời khai đầu tiên do người hay phiên viết tay. Chưa có tờ quyết hỏi từng tuỳ chọn bằng ảnh (M8), nên lần khai đầu xếp
  gì vào `content` cổng cũng không hỏi lại. Chỗ nào được miễn (`except`) thì vẫn hỏi, kể cả ở lần khai đầu: trang bảng của
  repo đã thử có năm chỗ như vậy, thành năm câu.
- Phép kiểm chỉ nhìn khuôn mà một trang đã khai. Khối dùng chung mà không trang nào nêu thì không được so
  (`template-use-only-where-a-page-declares`). Tuỳ chọn mới có ở hai chỗ, kể cả một màn trưng bày cộng một màn thật, thì chỉ
  được nói ra (`template-use-content-is-the-pages-word`). Khuôn tự rẽ nhánh bên trong thì không thấy
  (`template-use-inside-the-template`).
- Trên mã cũ của repo đã thử, với trang bảng khai sẵn, phép so đỏ ở cả ba lần gộp đã sinh lỗi và xanh ở mã hôm nay, mỗi lượt
  0,4 tới 0,7 giây. Tuỳ chọn mới xếp vào `content` thì phép so im lặng; câu hỏi thêm vào ở trên giữ chỗ ấy.
- Lên từ 0.142.0 trên một bản sao đúng mã hôm nay của repo ấy: cổng xanh, không thêm chỗ đỏ. Sau khi trang bảng khai và năm
  câu có lời đáp, cổng xanh; một thiết lập mới chỉ truyền ở một trong 11 chỗ thì đỏ, xếp vào `content` cũng đỏ.
- Dòng `template-uses-kept-in-no-file` đóng. Còn lại của đề bài: M6 (khuôn tự giữ giá trị), M8 (tờ quyết lần đầu), và lát 3.
