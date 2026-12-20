---
type: decision
title: "Chỗ dùng của khuôn được đọc từ mã mỗi lần hỏi: lệnh template-uses bản 1; tệp sổ và phép kiểm lệch dời sang lát 2"
links:
  - wiki/charter.md
  - wiki/specs/0038-places-that-share-a-template-share-its-decisions.md
  - wiki/decisions/0141-the-kit-only-reads-the-ledgers-here.md
  - wiki/decisions/0190-after-the-charter-review-item-28-3-is-filtered-and-files-may-not-grow.md
  - docs/proposal-delivery-loop-places-that-share-a-template.md
sources:
  - plugins/design-assembly/templates/tools/design-assembly/template-uses.mjs
  - plugins/design-assembly/scripts/audit.mjs
  - plugins/design-assembly/references/contract.md
  - plugins/design-assembly/references/checks.md
  - plugins/design-assembly/references/limits.json
  - plugins/design-assembly/tests/test-template-uses.mjs
  - plugins/design-assembly/tests/helpers/template-uses-v1.json
  - "chủ repo, 2026-12-20: «Duyệt cả năm», đáp câu «Duyệt đề bài 0038 theo cả năm khuyến nghị?»"
  - "lượt thử chỉ đọc ở onehub-inventory, 2026-12-20, bản main của repo ấy: 7 khuôn, 31 chỗ dùng, 33 tuỳ chọn truyền khác nhau"
---

# 0199 Chỗ dùng của khuôn được đọc từ mã mỗi lần hỏi

## Status

Accepted, 2026-12-20. Chủ repo: «Duyệt cả năm» (đề bài 0038, câu 1 và 2a: lát 1 dựng ngay). Plugin 0.144.0. Ngoài kế hoạch.
Hai điều máy chọn lúc dựng, khác chữ của đề bài, chủ repo gạch được trên PR: không ghi tệp sổ ở lát này, và hình của lời đáp.

## Context

Đề bài 0038 muốn điều một khuôn quyết tới mọi chỗ dùng nó. Lát 1 là phần chỉ đọc: máy biết mỗi khuôn được vẽ ở những chỗ
nào, mỗi chỗ truyền gì, và kit nghiệm thu hỏi được điều ấy cho một nhánh
([trang đề nghị](../../docs/proposal-delivery-loop-places-that-share-a-template.md)).

Đề bài viết hai ý cho lát này mà dựng ra thì chọi nhau: M2 nói có một tệp sổ suy ra và cổng đỏ khi tệp lệch mã; dòng kế
hoạch của lát 1 nói «không thêm chỗ đỏ nào». Thêm nữa, ở lát 1 chưa có gì đọc tệp ấy: kit gọi lệnh, người gọi lệnh, và phép
kiểm so các chỗ dùng là việc của lát 2.

## Decision

- **Lệnh `template-uses.mjs`, một chỗ nối của hợp đồng, bản 1** (M1, M3). Với mỗi khuôn một trang kiểu nêu ở `khuon.ten`, nó
  kể mọi lần vẽ khuôn trong mã, màn tới được chỗ ấy, tuỳ chọn chỗ ấy truyền (giá trị khi viết thẳng, `given` khi là biểu
  thức), tuỳ chọn các chỗ truyền khác nhau (`differs`), tuỳ chọn không so được (`unread`), và với `--base`, tuỳ chọn nhánh vừa
  thêm mà chỉ một chỗ truyền (`new_single_use`). Đơn vị là khuôn: tệp vẽ khuôn là chỗ dùng dù trang kiểu có kê nó hay không.
  Lời đáp có bản ghim ở `tests/helpers/template-uses-v1.json`.
- **Không ghi tệp nào ở lát này (khác M2).** Lời đáp đọc từ mã mỗi lần hỏi, nên không thể lệch mã và không cần phép kiểm
  lệch. Tệp `design/template-uses.json` cùng phép kiểm của nó dời sang lát 2, nơi phép kiểm `template-use` là thứ đầu tiên
  cần một bản ghi, và lúc ấy mới định có cần tệp hay phép kiểm đọc thẳng mã. Lý do: một tệp suy ra mà không gì đọc là thêm
  một chỗ đỏ không giữ điều gì; và các tệp phải sửa để nối tệp ấy vào cổng đều đang ở đúng trần số dòng
  ([quyết định 0190](0190-after-the-charter-review-item-28-3-is-filtered-and-files-may-not-grow.md)).
- **Màn tới một chỗ dùng không nằm trong bản ghi nào, chỉ trong lời đáp.** Nó là điều suy từ import của cả repo, đổi khi một
  import không liên quan đổi.
- **Một dòng đếm ở `audit`**, chỉ in khi repo có khuôn được vẽ: bao nhiêu khuôn, bao nhiêu chỗ dùng, bao nhiêu tuỳ chọn
  truyền khác nhau. Không đỏ.
- **Đọc lịch sử git qua bộ đọc sẵn có của cổng** (`fileAtBase`), nên tập tệp công cụ đọc lịch sử git không đổi.
- **Sáu dòng giới hạn** (M10): giá trị không viết thẳng; truyền gộp; tệp bọc là một chỗ dùng; «tới» là theo import; chỉ nhận
  ra khuôn viết thành thẻ; chưa có tệp và chưa có phép kiểm nào giữ.

## Consequences

- Repo lên bản 0.144.0 nhận một tệp công cụ mới và một bước `make design-template-uses`; không thêm phép kiểm, không thêm
  dòng sổ, không đổi tệp nào của repo. Repo không có trang kiểu màn thì lệnh đáp rỗng và `audit` không in thêm gì.
- Kit dựng được mục «Chỗ dùng cùng khuôn» của thẻ phạm vi trên lời đáp này; trang đề nghị đã chép lời đáp thật.
- Lượt thử chỉ đọc ở onehub-inventory (tiêu chí 11): 7 khuôn, 31 chỗ dùng, 33 tuỳ chọn truyền khác nhau; riêng khuôn bảng có
  10 chỗ dùng (5 ở màn sản phẩm, 5 ở màn trưng bày) và 24 tuỳ chọn truyền khác nhau. Đề bài ước khoảng 11 câu hỏi lần đầu;
  số đo là trần 33 câu nếu hỏi mọi tuỳ chọn đang khác. Lát 2 phải gom câu hỏi (C4, K1) trước khi đưa lên tờ quyết.
- Ở repo ấy, năm chỗ dùng của khuôn bảng đều kể ra mọi màn, vì khung ứng dụng nạp cả thư mục của mô-đun: «màn tới được» rộng
  hơn «màn vẽ» (giới hạn `template-use-reach-is-by-imports`). Thẻ phạm vi của kit nên in tệp chỗ dùng là chính, màn là phụ.
- Tiêu chí 1 và 9 của đề bài (tệp sổ lệch thì đỏ; bản xem trước của `upgrade` nêu tệp sổ) chưa đạt ở lát này và thuộc lát 2.
- Mã viết trước, bài kiểm viết sau trong cùng lượt; đề bài nói bài kiểm đỏ trước. Bài kiểm đã được thấy đỏ ở một chỗ thật
  (bước make và trang hợp đồng chưa có) trước khi xanh.
