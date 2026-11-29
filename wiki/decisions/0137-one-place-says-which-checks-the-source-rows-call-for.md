---
type: decision
title: "Một chỗ nói các dòng của sổ nguồn cần phép kiểm nào; lối dẫn dắt hỏi chỗ ấy mỗi lần viết lại dữ liệu công cụ"
links:
  - wiki/decisions/0123-the-icon-set-enters-through-the-sources-ledger.md
  - wiki/decisions/0134-three-owner-rules-for-brand-assets.md
  - wiki/specs/0017-brand-assets-the-logo-and-the-icon-set.md
sources:
  - plugins/design-assembly/templates/tools/design-assembly/sources-ledger.mjs
  - plugins/design-assembly/scripts/apply.mjs
  - plugins/design-assembly/scripts/upgrade.mjs
  - plugins/design-assembly/scripts/status.mjs
  - plugins/design-assembly/tests/test-source-checks-kept.mjs
  - plugins/design-assembly/references/contract.md
  - docs/trials/item-12-3-sample-app-brand-assets.md
  - "chủ repo, 2026-11-29, gõ ở phiên điều phối: «Mở lát sửa», đáp câu «Anh cho mở lát sửa lỗi lệnh apply gỡ phép giữ ghim bộ biểu tượng chứ?»"
  - "chủ repo, 2026-11-29, gõ ở phiên điều phối: «Nhận cả 14», đáp câu «Anh nhận cả 14 bản theo khuyến nghị, hay muốn đáp từng nhóm?», về phiếu docs/owner-decision-sheet-2026-11-29.md"
---

# 0137 Một chỗ nói các dòng của sổ nguồn cần phép kiểm nào; lối dẫn dắt hỏi chỗ ấy mỗi lần viết lại dữ liệu công cụ

## Status

Accepted, 2026-11-29: chủ repo nhận bảy điểm máy chọn kê ở cuối trang bằng một lời cho cả mười bốn bản quyết định của [phiếu gom](../../docs/owner-decision-sheet-2026-11-29.md) («Nhận cả 14», đáp câu «Anh nhận cả 14 bản theo khuyến nghị, hay muốn đáp từng nhóm?»; câu 5.2 của phiếu). Lời ấy theo khuyến nghị của phiếu và không xét riêng từng điểm.

Lúc viết: Proposed, 2026-11-29, plugin 0.80.0. Việc ngoài kế hoạch chủ repo cho mở («Mở lát sửa»), thuộc vùng của giai đoạn 12
đã đóng, không làm chậm mục nào vì không giai đoạn nào đang mở. Đóng dòng giới hạn mức nặng
`apply-drops-the-icon-set-pin-check`. Không đổi hợp đồng sổ (không khoá mới, không loại dòng mới, không đổi phiên bản
sổ), không đổi `ontology/`. Mọi điểm của mục Decision là máy chọn trong lúc dựng, chờ chủ repo bác; danh sách ở cuối
trang.

## Context

Lượt chạy mục 12.3 trên ứng dụng mẫu ([trang ghi lượt](../../docs/trials/item-12-3-sample-app-brand-assets.md), bước 16
đến 25) thấy: `icon-source` đặt phép `icon-set-pin` dưới quyết định `ledger-shapes` của `design/theme.json`, rồi `apply`
viết lại tệp ấy mà không có phép đó. Cổng vẫn thoát 0, từ «88 phép kiểm» xuống «87», và một dòng ghim phiên bản mà tệp
khoá không ghim vẫn qua. Không gì báo cho chủ repo.

Nguyên nhân: `apply` viết toàn bộ dữ liệu công cụ mỗi lần chạy, và tự kê các phép đặt dưới `ledger-shapes`. Danh sách
của nó có phép của logo (`logo-pins`, `logo-use`) mà thiếu `icon-set-pin`: khi bộ biểu tượng vào sổ ở plugin 0.70.0,
phép mới được thêm vào `icon-source`, `adopt` và `upgrade` ([0123](0123-the-icon-set-enters-through-the-sources-ledger.md),
điểm 4), không vào `apply`. Mỗi lệnh giữ một danh sách riêng nên một chỗ bị sót. Cơ chế giữ phép cũ của `apply` không
cứu được, vì nó giữ cả một quyết định khi quyết định ấy vắng trong lần viết mới, còn `ledger-shapes` thì luôn được viết
lại.

Đo trên mọi cặp (phép do lệnh nguồn đặt) × (lệnh viết lại `design/theme.json`), trên một repo do lối dẫn dắt dựng và
một repo do `adopt` viết, mỗi repo có dòng bộ biểu tượng, dòng logo và bản xuất: chỉ `apply` (cả khi có `--replace`)
làm mất một phép, và chỉ `icon-set-pin`. `upgrade`, `adopt`, `adopt --starter`, `icon-source` lần hai, `logo-source
--into` và `bring-out` không làm mất phép nào; `icon-set-use` (dưới quyết định `icons`) và các phép `export` đứng vì
`apply` giữ những quyết định nó không tự viết. Không chỗ nào ghi rằng việc mất phép ấy là cố ý. Font không đặt phép nào
dưới `ledger-shapes`: phép của font (`font-loaded`, `font-row`) do chính `apply` viết từ bản thiết kế.

## Decision

1. **Một chỗ nói các dòng của sổ nguồn cần phép kiểm nào** bên cạnh hình dạng của các sổ: hàm `sourceRowChecks` của
   công cụ, trong `sources-ledger.mjs`. Có dòng logo thì `logo-pins` và `logo-use`; có dòng bộ biểu tượng thì
   `icon-set-pin`. Chỗ ấy đọc các dòng có trên đĩa, không đọc gì khác.
2. **Lệnh viết lại cả danh sách hay bổ sung cho đủ thì hỏi chỗ ấy, không tự kê.** `apply` (viết toàn bộ dữ liệu công cụ)
   và `upgrade` (bổ sung phép còn thiếu) dùng hàm ấy. Các lệnh nguồn (`icon-source`, `logo-source`) và `adopt` giữ
   cách đặt của mình: chúng chỉ thêm phép của loại dòng mình vừa viết và không bao giờ gỡ phép, nên không làm mất gì;
   `logo-source` còn phải biết bản công cụ đã cài có biết `logo-use` chưa, điều hàm chung không cần biết vì `apply` và
   `upgrade` luôn cài công cụ mới.
3. **Không phép nào đến hay đi mà không được nói.** Khi `apply` viết lại `ledger-shapes`, nó in mỗi phép nó đặt mà dữ
   liệu cũ không có («the check icon-set-pin is laid, which the tool data did not hold: a row of design/sources calls for
   it»), và mỗi phép nó gỡ, thành một dòng `note:` («the check … is taken off: nothing of the repository calls for it
   now»). Bản xem trước (`--dry-run`) in đúng các dòng ấy. Lần chạy đầu tiên, khi chưa có `ledger-shapes`, không in gì.
4. **Repo đã bị lỗi thì tự về bằng lệnh nó vẫn chạy.** Chạy lại `apply`, hay `upgrade`, đặt lại phép mà một dòng cần;
   `upgrade` đã làm thế từ 0.70.0. Cổng không đỏ vì thiếu phép (điều ấy sẽ đổi điều cổng nhận trên repo đang có), mà
   `status` nói: mục «rows of the sources ledger the gate does not hold, though a check of this tool would», mỗi dòng
   nêu tệp dòng, phép thiếu và lệnh đặt nó; JSON của `status` có khoá `unheld_sources`. Repo đủ phép, hay không có dòng
   nào của hai loại, không có mục ấy.
5. **Chữ của các câu mới là máy chọn**, theo nếp các câu đang có của `apply` và `status`.

Bài kiểm ở [`test-source-checks-kept.mjs`](../../plugins/design-assembly/tests/test-source-checks-kept.mjs): chín bài, tám
bài đỏ trên 0.79.0 trước khi mã đổi (bài thứ chín, `upgrade` đặt lại phép, xanh từ trước, ghi lại cho thấy đường về ấy
đứng). Lời của hợp đồng ở [`references/contract.md`](../../plugins/design-assembly/references/contract.md), mục bộ biểu
tượng.

## Consequences

- Trên repo này, `apply` để `design/theme.json` trùng từng byte, và cổng vẫn «44 decisions held by 88 checks».
- Trên bản nhân bỏ đi của repo này: với 0.80.0, `apply` rồi đổi phiên bản ghim của dòng `lucide-react` ở cả `pin` lẫn
  `licence_from` và viết lại bản xuất thì cổng thoát 1 với câu của `icon-set-pin`; cùng chuỗi ấy trên 0.79.0 thoát 0
  với 87 phép kiểm.
- Một loại dòng nguồn mới về sau cần phép của nó thì thêm vào một chỗ; `apply` và `upgrade` theo luôn. Bài kiểm ma
  trận giữ rằng không lệnh nào viết lại dữ liệu công cụ làm mất phép của lệnh nguồn.
- `apply` từ nay cũng nói khi nó gỡ một phép dưới `ledger-shapes` vì dòng đã đi (ví dụ dòng bộ biểu tượng bị dời ra):
  việc gỡ ấy đúng, nhưng không còn lặng lẽ.
- Còn lại: cổng vẫn nêu lỗi ghim dưới tên `ledger-shapes`, không nêu `icon-set-pin` (dòng giới hạn mức nhẹ
  `icon-set-pin-failure-said-under-ledger-shapes`, không thuộc lát này, vẫn mở).
- Thấy thêm trong lúc đo, ghi thành dòng giới hạn, không sửa: `adopt --product-type` chạy trên repo do lối dẫn dắt dựng
  ghi `productType` vào dữ liệu công cụ mà bản thiết kế không khai ở chỗ phép `tonal-palette` đọc, nên cổng đỏ
  (`adopt-product-type-reddens-a-guided-repository`).

Các điểm máy chọn (chủ repo nhận cả bảy ngày 2026-11-29):

1. Đặt chỗ chung trong công cụ (`sources-ledger.mjs`), bên cạnh các phép nó kê, chứ không trong thư mục lệnh.
2. Để `icon-source`, `logo-source` và `adopt` giữ cách đặt riêng, vì chúng chỉ thêm và không gỡ.
3. Thiếu phép thì `status` nói, cổng không đỏ.
4. `apply` nói cả phép nó đặt và phép nó gỡ dưới `ledger-shapes`, và chỉ dưới quyết định ấy.
5. Tên hàm `sourceRowChecks`, `sourceChecksLacking`, khoá `unheld_sources`, và chữ của ba câu mới.
6. Số phiên bản 0.80.0 (bậc giữa, như mọi lát trước).
7. Ghi `adopt-product-type-reddens-a-guided-repository` là mức nhẹ, `plan: keep`.
