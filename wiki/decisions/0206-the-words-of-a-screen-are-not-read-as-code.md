---
type: decision
title: "Chữ trên màn không bị đọc như mã, và giá trị đứng trước một đối tượng trải ra là chưa đọc được"
links:
  - wiki/charter.md
  - wiki/specs/0038-places-that-share-a-template-share-its-decisions.md
  - wiki/decisions/0199-template-uses-are-read-from-the-source-on-each-call.md
  - wiki/decisions/0201-a-template-says-what-it-decides-and-letting-go-is-the-owners-word.md
sources:
  - plugins/design-assembly/templates/tools/design-assembly/jsx-text.mjs
  - plugins/design-assembly/templates/tools/design-assembly/template-uses.mjs
  - plugins/design-assembly/references/contract.md
  - plugins/design-assembly/references/checks.md
  - plugins/design-assembly/references/limits.json
  - plugins/design-assembly/tests/test-template-uses.mjs
  - plugins/design-assembly/tests/test-template-use.mjs
  - "chủ repo, 2027-01-01: «Chữa rồi gắn thẻ»"
---

# 0206 Chữ trên màn không bị đọc như mã

## Status

Accepted, 2027-01-01. Plugin 0.148.1. Chữa hai lỗi một repo dùng plugin báo lại khi nâng lên 0.145.0; ngoài kế hoạch, làm mục 30.1
chậm thêm một PR.

## Context

Phép kiểm `template-use` ([0201](0201-a-template-says-what-it-decides-and-letting-go-is-the-owners-word.md)) so cách các màn truyền tuỳ
chọn cho một khuôn. Nó đọc sai ở hai chỗ, và cả hai đều im lặng:

- Dấu nháy đơn trong chữ của màn («Don't») bị đọc là chỗ mở một chuỗi. Mọi tuỳ chọn viết sau nó biến mất: đỏ oan, hoặc lọt chỗ lệch.
- `density="compact" {...rest}`: đối tượng trải ra phía sau có thể thay giá trị ấy, mà máy vẫn tính là đã đọc và giống nhau.

Hai lỗi nằm yên khi chưa trang nào khai `khuon.props`, và có hiệu lực đúng lúc trang đầu tiên khai.

## Decision

- **Chữ giữa hai thẻ được nhận ra và bỏ các dấu dễ nhầm** (nháy, ngoặc, gạch chéo, sao) trước khi bất kỳ bước nào đọc tiếp. Mọi vị trí
  trong tệp giữ nguyên. Một dấu `<` chỉ là thẻ khi ở đó có thể có một giá trị và tìm được chỗ đóng; còn lại để nguyên như đã viết.
- **Giá trị viết trước một đối tượng trải ra là `given`,** tức có truyền mà không đọc được giá trị. Viết sau thì vẫn đọc.
- **Ngoặc không tìm được chỗ đóng thì nói là có thể còn tuỳ chọn chưa thấy,** không dừng trong im lặng nữa.
- Không thêm bộ phân tích cú pháp vào công cụ: nó chạy ở mọi repo, kể cả repo chưa cài gì.

## Consequences

- Đối chiếu với bộ phân tích cú pháp của TypeScript trên bản sao onehub-inventory (643 tệp, 4924 lượt vẽ): 180 cặp tệp và khối đọc sai
  còn 4. Chèn 4584 dấu gây nhiễu vào chữ của mọi thẻ: bản cũ sai 889 cặp, bản này vẫn 4. Ở repo này: 0 trên 145. Bốn cặp còn lại thuộc
  loại khác: thẻ nằm trong một chuỗi, tên kiểu trùng tên khối, và số viết có dấu gạch dưới.
- Một tuỳ chọn khai `same` mà có màn viết trước đối tượng trải ra thì nay là «không đọc được», không còn được đếm là đã giữ. Muốn được
  giữ thì viết nó sau đối tượng.
- Câu trả lời của `template-uses` giữ nguyên hình và vẫn là bản 1; riêng ở chỗ nói trên `value` nay thành `given`.
- Ở bản sao onehub-inventory hôm nay, câu trả lời của `template-uses` và phép canh màn trống y như trước.
- Các bộ đọc mã khác của công cụ chưa đi qua bước này.
