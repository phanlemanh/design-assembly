# Lát 16.3d: các trang chuẩn bên ngoài đã đọc cho ba quyết định phán đoán

Ngày 2026-12-01. Phiên điều phối đọc các trang dưới đây qua một tác tử con chuyên tải trang (đọc chữ của chính trang,
không qua bản tóm của bên thứ ba). Chủ repo chốt ngày 2026-12-01: «Cả ba là lõi». Vì vậy cả ba quyết định là lõi nhờ
nguồn ngoài thật, không thêm khoá mới, không đổi luật lõi, và không quyết định nào ghi nguồn `design-assembly` (nguồn ấy
là «điều plugin này quyết và kiểm hôm nay», mà plugin chưa kiểm điều nào trong ba).

## Trang đã đọc

**Rời một bề mặt khi còn dữ liệu chưa lưu** (`leave-unsaved-asks`: `sap-fiori`, `shopify-app-design`, `cloudscape`)

- Cloudscape, «Communicating unsaved changes» — <https://cloudscape.design/patterns/general/unsaved-changes/>: hỏi xác
  nhận sau mọi hành động có thể làm mất dữ liệu; không hỏi khi chưa đổi gì, đã lưu, hay mở tab khác. Nói về trang và hộp
  thoại, không nói về ngăn bên.
- Shopify, «Save Bar API» — <https://shopify.dev/docs/api/app-home/latest/apis/user-interface-and-interactions/save-bar-api>:
  trước khi rời trang còn thay đổi chưa lưu, ứng dụng phải quyết điều gì xảy ra với chúng; cách quyết để ngỏ.
- Shopify, «Details» (đã là trang của nguồn): nêu luồng lưu/bỏ và thanh lưu; không nói gì về việc rời trang.
- SAP Fiori, xử lý bản nháp: đã đọc ở mục 16.1.

**Đối tượng con lưu cùng cha hay tự lưu** (`child-saved-with-parent`: `sap-fiori`, `cloudscape`)

- Cloudscape, «Sub-resource create» —
  <https://cloudscape.design/patterns/resource-management/create/sub-resource-create/>: ô nhập nhúng lưu cùng cả trang;
  ngăn bên tự kiểm và tự lưu rồi gắn vào cha; tab mới khi con có bước riêng; không dùng hộp thoại.
- SAP Fiori, quản lý đối tượng: đã đọc ở mục 16.1 (đối tượng lồng, ba cách lưu).

**Việc làm được theo trạng thái của bản ghi** (`actions-follow-record-state`: `cloudscape`, `carbon`, `gov-uk`)

- Cloudscape, «Disabled and read-only states» —
  <https://cloudscape.design/patterns/general/disabled-and-read-only-states/>: tắt khi người dùng phải làm xong việc khác
  trước, ví dụ gắn với trạng thái của tài nguyên; ẩn điều không bao giờ bật được; lý do là tuỳ chọn.
- Carbon, «Disabled states» — <https://carbondesignsystem.com/patterns/disabled-states/>: tắt khi thiếu quyền, phụ thuộc
  hay điều kiện trước, không gỡ khỏi màn hình; ẩn khi không có quyền. Không dùng chữ «trạng thái bản ghi».
- GOV.UK, «Complete multiple tasks» — <https://design-system.service.gov.uk/patterns/complete-multiple-tasks/>: việc
  chưa thể bắt đầu có trạng thái «Cannot start yet», chữ xám, dòng không phải liên kết. «Cannot start yet» là trạng thái của một việc trong danh sách việc, không phải của một bản ghi: trang này giữ quyết định ở ý «việc chưa làm được thì hiện khác và không bấm được», như Carbon cũng không dùng chữ «trạng thái bản ghi».
- SAP Fiori: không trang nào đã ghi nói điều này, nên không gắn.

## Hai trang không đọc được, không giữ gì

- HPE Design System, «Managing child objects»: thân trang rỗng, bản xem trước trả 404.
- SAP Fiori, «UI element states» (v1-139): trả 403.

## Điều chưa ngã ngũ

Mỗi nguồn chỉ có một ngày đọc (`read`). Ba trang thêm vào `carbon`, `gov-uk`, `shopify-app-design` đọc ngày 2026-12-01,
nhưng ngày của nguồn vẫn là 2026-11-30, ngày của các trang cũ. Ngày đúng của ba trang ấy là ngày ghi ở trang này.
