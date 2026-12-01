# Quyết định ứng viên đọc đối chiếu chuẩn bên ngoài

Ngày 2026-12-01, theo lời chủ repo (ngoài kế hoạch; thuộc giai đoạn 16, nối tiếp mục 16.1). Câu hỏi: trong các quyết định
chuẩn chưa lõi, quyết định nào đã được một chuẩn thiết kế bên ngoài trả lời, đọc trên chính trang của chuẩn ấy. Trang này
chỉ ghi lượt đọc; nó không sửa `standard-decisions.json`. Chủ repo quyết có gắn nguồn hay không.

## Cách đọc

- Danh sách ứng viên lấy từ `plugins/design-assembly/references/standard-decisions.json` ngày 2026-12-01: 85 quyết định,
  38 quyết định có dưới hai nguồn. Mỗi ứng viên hiện có đúng **một** nguồn, nên theo luật sẵn có («thấy ở hai nguồn trở
  lên là lõi») chỉ cần **một** trang bên ngoài đúng câu hỏi là đủ lõi, như `component-level` ở mục 16.1.
- Gom ứng viên theo chủ đề để một trang phục vụ nhiều quyết định; đọc trước nhóm có nhiều khả năng có nguồn ngoài (nền
  tảng, chờ và trạng thái rỗng, bảng, khả năng tiếp cận, điều hướng).
- Khớp chặt: trang chỉ được tính khi nó trả lời đúng câu hỏi của quyết định (dù câu trả lời khác). Trang chỉ nói về cùng
  linh kiện, hoặc trả lời một phần câu hỏi, ghi «một phần» và không tính. Không trang nào được tính theo tóm tắt của kết
  quả tìm kiếm, bài kể lại hay trí nhớ. Truy vấn không mang tên sản phẩm hay repo nào.
- Các trang Cloudscape, Carbon, GOV.UK, Shopify đã đọc hôm nay cho lát 16.3d coi như đã đọc, không đọc lại.
- **Ba cách đọc, đều là chính trang của chuẩn:**
  - **fetch:** một tác tử đọc trang lấy văn bản trang, với câu hỏi hẹp, trả về tiêu đề, đề mục và một dòng diễn lại.
  - **trình duyệt:** trang Material 3 và trang Table của Cloudscape vẽ bằng JavaScript (fetch chỉ thấy tiêu đề). Chúng
    được mở trong trình duyệt của ứng dụng và lấy các đoạn quanh câu hỏi kèm đề mục.
  - **nguồn W3C:** w3.org trả 403 cho fetch và đòi xác minh chống bot trong trình duyệt; lượt đọc không vượt qua bước ấy.
    Ba trang W3C được đọc từ bản nguồn công khai của chính W3C trên GitHub (`w3c/wcag`, `w3c/aria-practices`), là nội dung
    mà trang w3.org hiển thị.
- **Lượt một** (trần 30 trang, 350k token): 21 trang, 15 đọc được. **Lượt hai** (chủ repo bảo «research sâu các hạng
  mục còn lại»; trần tự đặt khoảng 150k token): đọc lại 6 trang hỏng bằng hai cách trên, thêm 4 trang.
- **Chi phí:** cả hai lượt tốn khoảng 524k token mới, so với trần 350k. Lượt hai làm theo lời chủ repo «Tiếp tục research
  sâu các hạng mục còn lại»; riêng lượt ấy khoảng 190k, phần lớn do công cụ trình duyệt tốn hơn ước tính.
- **Chưa tới:** 13 ứng viên không có trang nào được đọc (ghi «chưa đọc» ở bảng), phần lớn là quản trị và cách làm riêng của
  plugin, nơi ít khả năng có chuẩn ngoài.

## Bảng: từng ứng viên

Cột «Trang» ghi nguồn, tiêu đề trang, đề mục; địa chỉ ở mục «Trang mới». Mọi trang đọc 2026-12-01.

| Quyết định                 | Tầng        | Nguồn nay        | Trang bên ngoài đã đọc (cách đọc)                                                                                                       | Diễn lại một dòng                                                                                                            | Kết luận                  |
| -------------------------- | ----------- | ---------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------- |
| `tonal-palette`            | foundations | design-assembly  | Material 3, «Color — how the system works», đề mục «1. It starts with a source color» tới «3. …key colors» (trình duyệt)                | Một màu nguồn sinh năm màu khoá, từ đó sinh các dải tông; tông được gán cho vai màu                                          | **đủ hai nguồn**          |
| `type-scale-values`        | foundations | design-assembly  | Material 3, «Typography», đề mục «Type scale tokens» (trình duyệt); Carbon, «Typography», đề mục «Scale» (fetch)                        | M3: mỗi kiểu chữ có token cho cỡ và chiều cao dòng; Carbon: bảng cỡ chữ cố định 12–92 px                                     | **đủ hai nguồn**          |
| `spacing-values`           | foundations | design-assembly  | Carbon, «Spacing», đề mục «Spacing scale» (fetch)                                                                                       | Thang khoảng cách bội 2, 4, 8 px; 13 token từ 2 tới 160 px                                                                   | **đủ hai nguồn**          |
| `radius-value`             | foundations | design-assembly  | Material 3, «Shape», đề mục «Corner radius scale» (trình duyệt)                                                                         | Thang mười bậc bo góc có tên, 0 tới 48 dp và «full»; bậc được gán cho linh kiện                                              | **đủ hai nguồn**          |
| `typeface`                 | foundations | design-assembly  | Material 3, «Typography», đề mục «Customize the typeface» (trình duyệt)                                                                 | Chữ «brand» cho Display, Headline; chữ «plain» cho Body, Label; mặc định cả hai là Roboto                                    | **đủ hai nguồn, giữ lại** |
| `motion`                   | foundations | reference-ledger | Carbon, «Motion», đề mục «Easing», «Duration tokens» (fetch)                                                                            | Đường cong easing có tên với giá trị cubic-bezier; sáu token thời lượng 70–700 ms                                            | **đủ hai nguồn, giữ lại** |
| `theme-modes`              | foundations | reference-ledger | Carbon, «Themes», đề mục «Default theme» (fetch)                                                                                        | Bốn chủ đề có tên: White, Gray 10, Gray 90, Gray 100 (không gọi là sáng/tối)                                                 | **đủ hai nguồn, giữ lại** |
| `status-tone`              | foundations | reference-ledger | Carbon, «Status indicators», đề mục «Status color palette» (fetch)                                                                      | Bảng màu trạng thái có mã màu; «thường» đỏ là lỗi, vàng cảnh báo, xanh lá thành công, xanh dương thông tin                   | **đủ hai nguồn, giữ lại** |
| `icons`                    | components  | reference-ledger | Material 3, «Icons — applying icons», đề mục «Icon & Material Symbol styles», «Weight» (trình duyệt)                                    | Material Symbols là bộ mặc định; cỡ chuẩn 24 dp; độ đậm nét 100–700, ở 24 dp tối thiểu 200, không trộn độ đậm                | **đủ hai nguồn**          |
| `read-only-cell`           | patterns    | reference-ledger | Cloudscape, «Table» (usage), đề mục «Inline-edit» (trình duyệt)                                                                         | Ô tắt sửa tại chỗ phải nêu lý do không sửa được (`disabledReason`)                                                           | **đủ hai nguồn**          |
| `search-filter-pagination` | patterns    | component-audit  | Cloudscape, «Table» (usage), đề mục «Preferences», «Selection», «Progressive loading» (trình duyệt)                                     | Lọc, phân trang, sắp xếp chỉ khi quá năm mục và giữ nguyên khi số mục đổi; bỏ chọn khi đổi trang hay lọc; ưu tiên phân trang | **đủ hai nguồn**          |
| `feedback-by-delay`        | patterns    | reference-ledger | NN/g, «Response Times: The 3 Important Limits», đề mục «Web-Based Application Response Time» (fetch)                                    | Dưới 0,1 s không cần gì; quá 1 s báo đang làm; quá 10 s chỉ báo phần trăm và cho dừng                                        | **đủ hai nguồn**          |
| `empty-state-actions`      | patterns    | design-assembly  | Carbon, «Empty states», đề mục «Anatomy», «User action empty states» (fetch)                                                            | Hành động chính là nút, liên kết trong lời hoặc chỉ tới phần giao diện; có thể không có gì khi không có việc                 | **đủ hai nguồn**          |
| `focus-after-action`       | patterns    | design-assembly  | WAI-ARIA APG, «Dialog (Modal) Pattern», mục tương tác bàn phím (nguồn W3C)                                                              | Đóng hộp thoại thì focus về phần tử đã mở nó, trừ khi phần tử ấy không còn: khi đó tới chỗ hợp luồng việc                    | **đủ hai nguồn**          |
| `paste-login-code`         | patterns    | reference-ledger | WCAG 2.2, Understanding «Accessible Authentication (Minimum)», phần «Copy and paste» (nguồn W3C)                                        | Phải dán được thông tin đăng nhập và mã xác minh; bắt chép tay mã xác minh là không đạt                                      | **đủ hai nguồn**          |
| `navigation-in-frame`      | templates   | design-assembly  | Material 3, «Navigation bar» (guidelines), đề mục «Usage», «Container», «Placement» (trình duyệt)                                       | Điểm đến cấp cao ở thanh điều hướng, luôn ở đáy cửa sổ, không bị che lâu dài trên màn nào                                    | **đủ hai nguồn**          |
| `mobile-navigation`        | templates   | reference-ledger | Material 3, «Navigation bar», đề mục «Usage» (trình duyệt)                                                                              | Thanh điều hướng chỉ cho điện thoại và máy tính bảng; mục dọc ở cửa sổ hẹp, mục ngang ở cửa sổ vừa                           | **đủ hai nguồn**          |
| `focus-not-obscured`       | templates   | reference-ledger | WCAG 2.2, Understanding «Focus Not Obscured (Minimum)» (nguồn W3C)                                                                      | Phần tử đang nhận focus không được bị nội dung của tác giả (đầu, chân trang dính, hộp thoại không chặn) che hết              | **đủ hai nguồn**          |
| `web-vitals`               | templates   | reference-ledger | web.dev, «Web Vitals», đề mục «Core Web Vitals» (fetch)                                                                                 | LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1, đo ở phân vị 75                                                                        | **đủ hai nguồn**          |
| `edit-in-cell`             | patterns    | reference-ledger | Cloudscape, «Inline edit», đề mục «Inline table cell edit» (fetch); «Table», đề mục «Inline-edit» (trình duyệt)                         | Nói cách báo ô sửa được và độ rộng cột; không nói ô nào được sửa tại chỗ                                                     | một phần                  |
| `row-actions-in-view`      | patterns    | design-assembly  | Cloudscape, «Table», đề mục «Sticky columns», «Columns» (trình duyệt)                                                                   | Cột ghim giữ cột trong tầm nhìn khi bảng rộng hơn màn, tự tắt khi chật, không quá 70%; không nói riêng cột hành động         | một phần                  |
| `failed-action`            | patterns    | design-assembly  | Carbon, «Notifications», đề mục «Notification types», «Actionable» (trình duyệt); Cloudscape, «Delete with simple confirmation» (fetch) | Carbon: thông báo lỗi; thông báo có nút ở lại tới khi người dùng đóng. Không nói undo hỏng. Cloudscape: không nói            | một phần                  |
| `native-dialogs`           | components  | reference-ledger | Cloudscape, «Communicating unsaved changes» (đã đọc cho 16.3d)                                                                          | Hộp thoại của trang khi huỷ, hộp thoại của trình duyệt khi đóng hay tải lại; không hỏi mọi hộp thoại                         | một phần                  |
| `font-loaded`              | foundations | design-assembly  | GOV.UK, «Typeface» (fetch)                                                                                                              | Không nói phông được nạp thế nào hay dùng phông thay nào                                                                     | chưa thấy                 |
| `asked-action-closes`      | patterns    | design-assembly  | Cloudscape, «Delete with simple confirmation» (fetch); Carbon, «Notifications» (trình duyệt)                                            | Không trang nào nói điều gì chờ kết quả sau khi người dùng đã trả lời hộp thoại                                              | chưa thấy                 |
| `design-tokens`            | foundations | design-assembly  | —                                                                                                                                       | —                                                                                                                            | chưa đọc                  |
| `brand-exceptions`         | foundations | reference-ledger | —                                                                                                                                       | —                                                                                                                            | chưa đọc                  |
| `no-aschild`               | components  | reference-ledger | —                                                                                                                                       | —                                                                                                                            | chưa đọc                  |
| `component-manifest`       | components  | design-assembly  | —                                                                                                                                       | —                                                                                                                            | chưa đọc                  |
| `screen-actions-seen`      | templates   | design-assembly  | —                                                                                                                                       | —                                                                                                                            | chưa đọc                  |
| `label-lookup`             | content     | reference-ledger | —                                                                                                                                       | —                                                                                                                            | chưa đọc                  |
| `tone-position`            | content     | reference-ledger | —                                                                                                                                       | —                                                                                                                            | chưa đọc                  |
| `module-doors`             | governance  | reference-ledger | —                                                                                                                                       | —                                                                                                                            | chưa đọc                  |
| `product-invariants`       | governance  | reference-ledger | —                                                                                                                                       | —                                                                                                                            | chưa đọc                  |
| `escapes`                  | governance  | component-audit  | —                                                                                                                                       | —                                                                                                                            | chưa đọc                  |
| `ledger-shapes`            | governance  | design-assembly  | —                                                                                                                                       | —                                                                                                                            | chưa đọc                  |
| `decision-sheet`           | governance  | design-assembly  | —                                                                                                                                       | —                                                                                                                            | chưa đọc                  |
| `owner-calls`              | governance  | design-assembly  | —                                                                                                                                       | —                                                                                                                            | chưa đọc                  |

Tổng 38: **đủ hai nguồn 19**, trong đó 15 gắn và 4 giữ lại (xem «Đã quyết»), một phần 4, chưa thấy sau khi đọc 2, chưa đọc 13. Không còn ứng viên nào ở «không đọc
được».

Carbon «Loading» (đề mục «Loading indicators», «Skeleton states») cũng nói về chờ, nhưng chọn kiểu báo theo phạm vi, không
theo độ dài chờ: một phần cho `feedback-by-delay`, không tính.

## Trang mới và nguồn mới

Nếu chủ repo gắn, chỉ các trang giữ một quyết định «đủ hai nguồn» được ghi vào `pages` (đọc 2026-12-01):

- `material-3` thêm năm trang: <https://m3.material.io/styles/color/system/how-the-system-works>,
  <https://m3.material.io/styles/typography/type-scale-tokens>, <https://m3.material.io/styles/shape/corner-radius-scale>,
  <https://m3.material.io/styles/icons/applying-icons>, <https://m3.material.io/components/navigation-bar/guidelines>.
- `carbon` thêm năm trang: <https://carbondesignsystem.com/elements/spacing/overview/>,
  <https://carbondesignsystem.com/elements/motion/overview/>, <https://carbondesignsystem.com/elements/themes/overview/>,
  <https://carbondesignsystem.com/patterns/status-indicator-pattern/>,
  <https://carbondesignsystem.com/patterns/empty-states-pattern/>; và nếu muốn ghi trang cỡ chữ cho `type-scale-values`,
  <https://carbondesignsystem.com/elements/typography/overview/>.
- `cloudscape` (nguồn lát 16.3d đang thêm) thêm một trang: <https://cloudscape.design/components/table/?tabId=usage>.
- `nngroup` thêm một trang: <https://www.nngroup.com/articles/response-times-3-important-limits/>.
- **Nguồn mới** `web-dev` («web.dev Core Web Vitals»): <https://web.dev/articles/vitals>.
- **Nguồn mới** cho W3C (tên gợi ý `w3c-wai`: «WCAG 2.2 và WAI-ARIA Authoring Practices»), ba trang:
  <https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html>,
  <https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html>,
  <https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/>. Đọc từ bản nguồn của W3C:
  <https://github.com/w3c/wcag/blob/main/understanding/22/focus-not-obscured-minimum.html>,
  <https://github.com/w3c/wcag/blob/main/understanding/22/accessible-authentication-minimum.html>,
  <https://github.com/w3c/aria-practices/blob/main/content/patterns/dialog-modal/dialog-modal-pattern.html>. Chủ repo chấp
  nhận cách đọc này ngày 2026-12-01 (xem «Đã quyết»).

Trang đã đọc mà không giữ quyết định nào (ghi để khỏi đọc lại): Carbon «Loading», «Notifications»
(<https://carbondesignsystem.com/patterns/loading-pattern/>, <https://carbondesignsystem.com/patterns/notification-pattern/>,
nay chuyển tới đường dẫn `building-blocks/core/patterns/notifications`); Carbon «Icons»
(<https://carbondesignsystem.com/elements/icons/usage/>: chỉ cỡ); Cloudscape «Inline edit», «Filtering patterns», «Delete
with simple confirmation» (<https://cloudscape.design/patterns/resource-management/edit/inline-edit/>,
<https://cloudscape.design/patterns/general/filter-patterns/>,
<https://cloudscape.design/patterns/resource-management/delete/delete-with-simple-confirmation/>); GOV.UK «Typeface»,
«Service navigation» (<https://design-system.service.gov.uk/styles/typeface/>,
<https://design-system.service.gov.uk/components/service-navigation/>).

## Con số và ý nghĩa vận hành

Mười lăm ứng viên thành lõi (đo ban đầu cho mười chín; bốn quyết định ở tầng foundations được giữ lại, xem «Đã quyết»):

- **foundations (4):** `tonal-palette`, `type-scale-values`, `spacing-values`, `radius-value`.
- **components (1):** `icons`.
- **patterns (6):** `read-only-cell`, `search-filter-pagination`, `feedback-by-delay`, `empty-state-actions`,
  `focus-after-action`, `paste-login-code`.
- **templates (4):** `navigation-in-frame`, `mobile-navigation`, `focus-not-obscured`, `web-vitals`.

Ý nghĩa:

- Mẫu số lõi của mọi repo tăng thêm 19 so với con số sau lát 16.3d. Audit của mỗi repo hiện thêm tối đa 19 quyết định lõi
  còn mở cho tới khi repo ghi câu trả lời; repo đã có hàng cho quyết định ấy thì không đổi.
- Tám trong mười chín nằm ở tầng foundations, bậc đầu tiên. Năm trong tám (`tonal-palette`, `type-scale-values`,
  `spacing-values`, `radius-value`, `typeface`) là quyết định plugin đã tự viết hàng khi dựng nền, nên repo đi theo hướng dẫn
  của plugin nhiều khả năng đã có hàng. Ba quyết định (`motion`, `theme-modes`, `status-tone`) là việc mới phải trả lời
  trước khi tới bậc «foundations».
- Đo khi gắn (plugin 0.94.0, bài kiểm `plugins/design-assembly/tests/test-audit.mjs`): repo mà hướng dẫn của plugin dựng
  không còn tới bậc «foundations» chỉ với các hàng cũ. Hướng dẫn chỉ viết hàng `typeface` khi đã chọn phông, chỉ viết
  `status-tone` khi đã chọn tông trạng thái, và không hỏi `motion` hay `theme-modes` ở đâu cả. Muốn tới bậc ấy, repo phải
  tự ghi hàng cho các quyết định này.
- Các bản ghi của bản cũ mà bài kiểm ghim vẫn được so từng byte. Helper `tests/helpers/core-shift-0.88.0.mjs` nay đọc
  audit của repo mẫu để biết quyết định mới lõi nào repo đã trả lời, và theo cách nào: giữ bằng phép kiểm, nhận là giữ,
  hay ghi tay. Nhờ đó helper đưa các quyết định ấy về dòng «beyond the core» như bản cũ in ra, chứ không đoán.
- Theo cách mục 16.1 đã đo, đổi nguồn chỉ đổi mẫu số và điều kiện bậc; không hàng nào của gate chuyển đỏ. Lượt này không
  chạy lại audit trên các repo mẫu để xác nhận có repo nào tụt bậc; việc ấy nên làm cùng thay đổi gắn nguồn.

## Phần 5: nguồn `design-assembly` có thật sự «quyết và kiểm» không

`design-assembly` nghĩa là «điều plugin này quyết và kiểm hôm nay». Soát ngày 2026-12-01 trong
`plugins/design-assembly/references/checks.md` (bảng «What a check of this plugin is» và các mục) và `scripts/apply.mjs`.
«Kiểm bằng công cụ» là một kiểu kiểm trong bảng. «Claimed» là phép thử của chính repo hay phép thử trình duyệt mà công cụ
chỉ đọc tên, không chạy.

| Quyết định                                                                                                   | Nguồn khác                            | Kiểm hôm nay                                                                                                      |
| ------------------------------------------------------------------------------------------------------------ | ------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `tonal-palette`                                                                                              | —                                     | công cụ: `generated` (khối màu đúng điều màu nguồn cho) và `blueprint`                                            |
| `design-tokens`                                                                                              | —                                     | công cụ: `tokens`                                                                                                 |
| `type-scale-values`                                                                                          | —                                     | công cụ: `scale` (bậc sau lớn hơn bậc trước) hoặc `absent`; không so với giá trị đã quyết                         |
| `spacing-values`                                                                                             | —                                     | công cụ: `absent` (stylesheet không khai lại `--spacing`); không kiểm đơn vị là bao nhiêu                         |
| `radius-value`                                                                                               | —                                     | công cụ: `value` (`--radius` ra đúng giá trị đã quyết)                                                            |
| `typeface`                                                                                                   | —                                     | công cụ: `font-row`                                                                                               |
| `font-loaded`                                                                                                | —                                     | công cụ: kiểu `font-loaded` trong `apply.mjs`; kiểu này không có dòng trong bảng kiểu kiểm của `checks.md`        |
| `component-manifest`                                                                                         | —                                     | công cụ: `components`                                                                                             |
| `empty-state-actions`                                                                                        | —                                     | công cụ: `empty-state` (không trạng thái rỗng nào khoác liên kết thành nút); phần còn lại là người soát           |
| `navigation-in-frame`                                                                                        | —                                     | công cụ: không màn nào liên kết sang màn khác                                                                     |
| `failed-action`                                                                                              | —                                     | claimed: phép thử của repo mang tên `decision:failed-action`; không công cụ nào đọc mã nguồn                      |
| `focus-after-action`                                                                                         | —                                     | claimed: phép thử trình duyệt; chỉ kiểm có thứ nhận focus, không kiểm đúng chỗ                                    |
| `row-actions-in-view`                                                                                        | —                                     | claimed: phép thử trình duyệt                                                                                     |
| `asked-action-closes`                                                                                        | —                                     | claimed: phép thử trình duyệt                                                                                     |
| `screen-actions-seen`                                                                                        | —                                     | công cụ giữ hàng (tệp lối vào và phép thử có mặt); bản thân phép thử là trình duyệt                               |
| `ledger-shapes`, `decision-sheet`, `owner-calls`                                                             | —                                     | công cụ: hàng `ledger-shapes`, kiểu `decision-sheet`, kiểu `owner-calls`                                          |
| `checks-in-gate`                                                                                             | repo-standards-floor                  | công cụ: `gate`                                                                                                   |
| `color-contrast`                                                                                             | repo-standards-floor, component-audit | công cụ: `contrast`                                                                                               |
| `product-type`, `conformance-level`, `source-color`                                                          | một nguồn khác mỗi quyết định         | không thấy kiểu kiểm mang tên; giá trị được audit, adopt và các kiểm khác dùng — chưa soát kỹ                     |
| `screen-ledger`, `screen-actions`                                                                            | reference-ledger                      | không soát tới                                                                                                    |
| `button-verbs-by-task`, `way-back`, `errors-after-input`, `submit-not-disabled`, `commit-place-by-container` | một tới hai nguồn ngoài               | id không xuất hiện trong `checks.md` hay `scripts/*.mjs` (tìm theo chuỗi); có thể được giữ ở chỗ khác — chưa soát |

Hai dòng: mọi quyết định ứng viên mang nguồn `design-assembly` đều có một kiểm. Nhưng bốn chỉ là «claimed» qua phép thử
không do công cụ chạy, và hai (`spacing-values`, `type-scale-values`) kiểm hình dạng của thang chứ không kiểm giá trị mà
câu hỏi nói. Năm quyết định mới của 16.3b/c mang `design-assembly` mà không tìm thấy id trong tài liệu kiểm hay script.

## Đã quyết

- **Giữ bốn.** Ngày 2026-12-01, sau lượt soát độc lập của commit gắn nguồn, chủ repo nói «Giữ bốn, sửa 80k». `typeface`,
  `status-tone`, `motion` và `theme-modes` đủ hai nguồn nhưng giữ lại làm ứng viên; nguồn của chúng trở lại như trước, còn
  trang đã đọc vẫn nằm trong `pages`, vì đó là bản ghi của lượt đọc. Lý do: mỗi bậc đứng trên bậc dưới nó, nên một repo
  thiếu bốn hàng ấy sẽ đọc «foundations not reached» và mọi bậc trên rơi theo. Trong khi đó, hướng dẫn của plugin không
  hỏi `motion` hay `theme-modes`, và chỉ viết `typeface`, `status-tone` khi đã chọn: plugin sẽ đòi một câu trả lời mà nó
  không hề hỏi. Ghi ở giới hạn `four-foundations-held-as-candidates` và một mục `parked` của kế hoạch. Lõi từ 51 lên 66.
- **Lượt đỏ của bảng trạng thái** (helper `core-shift`, bài kiểm `test-outside-sources.mjs`), dòng in ra trước khi sửa:

  ```text
  ✖ the allowance takes a sample kind's answered gained decisions back from a written table (7.680917ms)
  ℹ pass 1
  ℹ fail 1
  ✖ failing tests:
  ```

- **Gắn nguồn.** Ngày 2026-12-01 chủ repo nói «Gắn 19 nguồn vào standard-decisions.json». Mười chín quyết định (nay mười lăm, xem «Giữ bốn») ở bảng trên
  mang thêm nguồn đúng như cột «Trang bên ngoài đã đọc». Có một điều chỉnh: `type-scale-values` chỉ mang `material-3`, vì
  trang cỡ chữ của Carbon chỉ khớp một phần. Các trang ở mục «Trang mới và nguồn mới» được thêm vào `pages`; hai nguồn
  `web-dev` và `w3c-wai` là nguồn mới. Lõi từ 51 lên 70, plugin 0.94.0. Nguồn đã có giữ nguyên ngày `read` cũ khi thêm
  trang, như lát 16.3d đã làm.

- **Cách đọc W3C.** Ngày 2026-12-01 chủ repo trả lời câu hỏi «Chấp nhận đọc W3C qua bản nguồn GitHub của chính W3C
  không?» bằng lời «Chấp nhận». Phiên điều phối chuyển lại câu trả lời ấy bằng lời «Nhận cách đọc W3C». Vì vậy một trang
  W3C đọc từ kho nguồn công khai của chính W3C được tính như đọc chính trang ấy, `reading: page`.
- **Ba văn bản đọc theo cách ấy.** Mỗi tệp dưới đây là nguồn của trang w3.org tương ứng. Trang đã xuất bản từ chối phục
  vụ người đọc tự động: 403 với fetch, và đòi xác minh chống bot trong trình duyệt. Lượt đọc không ghi commit; tệp được lấy
  ngày 2026-12-01 từ nhánh `main`, qua `raw.githubusercontent.com`.
  - `w3c/wcag`, `understanding/22/focus-not-obscured-minimum.html` → `focus-not-obscured`: đủ hai nguồn.
  - `w3c/wcag`, `understanding/22/accessible-authentication-minimum.html` → `paste-login-code`: đủ hai nguồn.
  - `w3c/aria-practices`, `content/patterns/dialog-modal/dialog-modal-pattern.html` → `focus-after-action`: đủ hai nguồn.

## Điểm còn mở

- **`focus-after-action`**: APG nói trường hợp hộp thoại đóng mà phần tử mở nó không còn; quyết định hỏi rộng hơn (mọi
  điều khiển rời trang). Tính vì trường hợp «phần tử không còn» đúng là điều câu hỏi nhắm tới.
- **`type-scale-values`**: trang M3 nói mỗi kiểu chữ có token cỡ và chiều cao dòng, nhưng bảng giá trị nằm trong một bảng
  tương tác mà lượt đọc không lấy ra; Carbon cho cỡ mà không cho chiều cao dòng.
- **`status-tone`**: Carbon nói màu trạng thái «thường» mang nghĩa nào, không bắt cố định. Tính vì trang trả lời đúng câu
  hỏi (tông nào, màu gì); chủ repo có thể coi đó là «một phần».
- **`theme-modes`**: Carbon đặt tên bốn chủ đề, không dùng chữ sáng/tối. Tính vì câu hỏi là «chủ đề có những chế độ nào».
- **`mobile-navigation`**: M3 nói thanh điều hướng chỉ dành cho điện thoại và máy tính bảng, ngụ ý cửa sổ lớn dùng thứ
  khác; trang thanh bên (rail) không được đọc.
- **Nguồn `design-assembly`.** Tám quyết định thành lõi nhờ một nguồn ngoài cộng `design-assembly`. Nếu chủ repo cho rằng
  nguồn ấy chỉ tính khi kiểm đúng câu hỏi, ít nhất `spacing-values` và `type-scale-values` cần xem lại (phần 5).
- **13 ứng viên chưa đọc trang nào.** Có thể có chuẩn ngoài: `tone-position` (hướng dẫn giọng văn của một hệ thiết kế),
  `design-tokens` (định dạng của nhóm cộng đồng Design Tokens, dù nhiều khả năng chỉ khớp một phần, vì định dạng không nói
  tệp phải khớp stylesheet). Nhóm quản trị (`module-doors`, `escapes`, `ledger-shapes`, …) và `no-aschild`,
  `component-manifest`, `label-lookup`, `brand-exceptions` nhiều khả năng là riêng của repo.
- Con số `design-assembly` ở phần 5 tìm theo chuỗi id; một kiểm đặt tên khác có thể bị bỏ sót.
