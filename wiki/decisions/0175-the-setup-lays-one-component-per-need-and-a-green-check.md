---
type: decision
title: "Thiết lập đặt một linh kiện cho một nhu cầu, để check của repo xanh, và lời chủ repo thắng bản thiết kế"
links:
  - wiki/specs/0026-the-foundation-decided-once.md
  - wiki/specs/0028-setup-in-one-sitting.md
  - wiki/decisions/0168-the-foundation-and-the-source-ladder.md
  - wiki/decisions/0170-setup-in-one-sitting.md
  - docs/trials/stage-26-6-rerun-sheet.md
sources:
  - docs/trials/stage-26-6-rerun-sheet.md
  - docs/trials/item-26-7-setup-tests-red-run.txt
---

# 0175 Thiết lập đặt một linh kiện cho một nhu cầu, để check của repo xanh, và lời chủ repo thắng bản thiết kế

## Status

Đã quyết, 2026-12-04, mục 26.7 (các lỗi thiết lập lộ ra ở lượt đo lại 26.6). Plugin 0.124.0.

## Context

Lượt đo lại 26.6 cho thấy tám chỗ thiết lập của plugin làm sai, không do người dựng:

1. Màn mẫu của sàn vẽ danh sách bằng `Table` của thư viện, mà thiết lập vẫn đặt `TypedTable` làm khung trang `list`: hai
   linh kiện cho một nhu cầu (D1 = 1 ở ca a, b, e), và trang cấm chính `Table` màn mẫu đang dùng.
2. Thiết lập viết toast, module báo kết quả và bài kiểm của chúng khi repo không có gói toast: `make check` đỏ ngay sau
   thiết lập; mẫu bài kiểm toast cũng chưa qua Prettier ở bề rộng 100.
3. Phiên thiết lập khai registry `@reui` trong `components.json`, nhưng `init --finish` chỉ commit tệp plugin tự ghi.
4. Ở ca d (tuyến nâng cấp), hai câu chờ chủ repo nằm trong một spec: lời của plugin không có hàng chờ cho điều thiết lập
   tự chọn (`decide --chosen` cần một màn, `decide --ask` từ chối điều dễ đổi lại).
5. Bốn câu vai màu bảo chủ repo trả lời bằng lệnh khác (`/design-assembly:new`), trái spec 0028.
6. Ở gốc một workspace (CRM), init không tìm ra tuyến vì chỉ tìm `src/index.css`.
7. Bản thiết kế chọn «hồ sơ bên cạnh danh sách» trong khi dòng `*` × `view` của sổ cấu trúc nói hộp thoại; không gì bắt,
   và `structure-record` không sửa bản thiết kế.
8. Lời chấm kín ngày 2026-12-04: tên ở cột tên nên màu trung tính đen (a-customers, b-customers); hàng của a-orders nên
   cao rõ như bản C (hàng dày ở 375px của P chỉ 32px).

## Decision

- **Bậc «mã đang chạy» cho nhu cầu bảng** (`runningTableOf` trong `scripts/foundation.mjs`): khi một màn của sổ màn đã
  vẽ `Table` của thư viện, trang `list` lấy `Table` làm khung, không cấm gì, và plugin không đặt `TypedTable`; `useList`
  vẫn đặt. Đúng thang nguồn của spec 0026 (mã đang chạy đứng trước dự phòng của plugin). Bỏ phương án dời
  `typed-table.tsx` ra khỏi `components/ui` (chỉ đổi cách đếm) và phương án viết lại màn mẫu của sàn.
- **Khung không toast khi repo không có gói toast** (`toastInstalled`, `TOASTLESS` trong `scripts/apply.mjs`): khung không
  vẽ toaster, không xoá toast; toast, module báo kết quả và bài kiểm của chúng không đặt; thiết lập nói một dòng cách
  thêm. Mẫu `notify.test.tsx` qua Prettier; một bài kiểm giữ mọi mẫu `.ts`, `.tsx`, `.css` sạch theo Prettier của sàn.
- **`init --finish` lấy cả tệp cấu hình thư viện** (`components.json` ở gốc và ở các gói workspace khai) khi nó đổi trong
  lúc thiết lập và không đổi trước đó (`librarySettings` trong `scripts/setup-finish.mjs`).
- **Mọi câu chờ chủ repo vào `design/waiting/`**: `decide --chosen --screen setup` khai điều thiết lập hay nâng cấp tự
  chọn lên danh sách `chosen:setup`, mỗi dòng có lệnh đổi lại, không cần sổ màn. Skill `init` và `upgrade` nói rõ: không
  bao giờ ghi câu chờ vào spec, tài liệu, trang wiki hay lời commit.
- **Vai màu trả lời trên tờ của decide, bằng lời**: câu vai màu có bản thiết kế thì nằm ở `questions`; câu đáp («giữ»,
  một nguồn, hay giá trị của công thức) ghi vào `foundations.roles` của bản thiết kế với người và ngày, rồi decide chạy
  lại guide để stylesheet và cổng theo.
- **Gốc workspace là sàn**: status và audit đọc stylesheet gói thư viện khai (`workspaceDeclaration`), nên init chọn
  tuyến (CRM ở `074c10a`: adopt).
- **Lời chủ repo thắng bản thiết kế**: phép kiểm `record-layout` đỏ khi dòng `*` × `view` nói khác `record_panel`;
  `structure-record` (và verdict, propose khi ghi dòng ấy) viết lại đáp án của bản thiết kế và dòng `RECORD_LAYOUT`;
  `setupBlueprint` theo dòng có sẵn. Bản đồ mặt → cách mở (`LAYOUT_OF_SURFACE`, `layoutOfRows`) nằm một chỗ ở
  `patterns.mjs` của công cụ.
- **Gu của chủ repo**: hàng dày của `TypedTable` cao `h-11` (44px), không còn 32px; trang luật nói tên ở hàng đọc màu chữ
  của chính nó (`text-foreground`), không màu thương hiệu; lời nguyên văn kèm ngày là nguồn `owner-verdicts-2026-12-04`
  của `references/standard-decisions.json`, `table-density` và `record-panel` dẫn nguồn ấy.

Sau phản biện độc lập:

- **Chiều cao hàng và màu tên tới cả `Table` của thư viện**: ở sàn có màn vẽ `Table`, bản thiết kế lúc thiết lập ghi
  `list_row: 2.75rem`; khối sinh ra của stylesheet viết chiều cao ấy cho hàng thân bảng (`data-slot="table-row"` trong
  `data-slot="table-body"`, ở lớp base để thành phần riêng của repo vẫn thắng), cổng đọc lại từ bản thiết kế như mọi
  đáp án. Trang `list` nói hàng 44px và tên `text-foreground`. Không ghi đè `table.tsx` của repo: đó là mã của repo.
- **Màu tên có phép kiểm**: phép kiểm `cells` thêm luật `name`, đặt dưới dòng `record-panel` khi nó đang đúng; đỏ khi ô
  đầu của một hàng (tên) mang màu thương hiệu lúc nghỉ, hay dáng liên kết mà không có `text-foreground`. Bảng của chính
  repo này (`src/components/item-table.tsx`) theo luật ấy.
- **Lời chủ repo về cách mở bản ghi làm nguồn của lớp patterns thành của chủ repo** (`source: user`, lời và ngày), bỏ
  câu «máy chọn, chưa ai duyệt».
- **Khung không toast hỏng to tiếng**: mỗi đoạn cắt khỏi mẫu phải có trong mẫu, không thì lượt chạy dừng với lời nói rõ.
- **Giới hạn `frame-toastless-stays-toastless` đóng**: dòng `notification-channel` đã đỏ khi màn báo kết quả qua toast mà
  không nơi nào vẽ toaster.

## Consequences

- Ở sàn có màn mẫu vẽ `Table`, lượt đo lại phải thấy D1 = 0 ở nhánh P sau thiết lập; ở sàn chưa có màn nào vẽ bảng,
  `TypedTable` vẫn là dự phòng như trước.
- Khung đặt không toast giữ nguyên khi chủ repo thêm gói toast sau này: guide đặt toast và module, nhưng khung là của repo,
  không viết đè, nên toaster phải gắn tay (mở ở `references/limits.json`, `frame-toastless-stays-toastless`).
- Lỗi `/example` của ui-floor (nút xoá ra ngoài 320px, tương phản khi rê chuột, hộp thoại không đóng) là của màn mẫu sàn
  mà `templates.spec.ts` chấm, không thuộc mục này.
- Câu vai màu ở tuyến adopt (không bản thiết kế) vẫn chờ ở danh sách chờ như trước.
- `structure-record` giờ viết bản thiết kế, nên nó nằm trong plug `decide` của ổ `decision` ở
  `references/capabilities.json` (ổ duy nhất viết `blueprint`), không mở ổ mới.
- Bảng của chính repo này (`src/components/ui/typed-table.tsx`, `tests/typed-table.test.tsx`) theo mẫu: hàng dày `h-11`.
- Các bản ghi của phiên bản cũ ở repo được dẫn dắt (guided) được một phép trừ riêng
  (`tests/helpers/role-cards-shift-0.124.0.mjs`): thẻ vai màu đọc lại lệnh cũ, dòng `next` tách lại như trước; mọi xê
  dịch khác vẫn đỏ.
