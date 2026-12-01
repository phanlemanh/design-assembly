# Giai đoạn 17: tờ quyết một lượt cho chủ repo

Ngày 2026-12-01, mục 17.0 của kế hoạch (quyết định [0143](../../wiki/decisions/0143-the-next-plan-stages-17-18-and-19.md)).
Trang này gom mọi câu chỉ chủ repo trả lời được của giai đoạn 17, 18 và 19. Mỗi câu có số, các phương án, một khuyến
nghị và lý do. Khuyến nghị là của máy; chưa câu nào có lời đáp, và không dòng nào ở đây là lời chủ repo.

## Cách đáp

Đáp một lần, mỗi câu một mẩu. Một ví dụ về dạng (không phải lời của ai): «1a; 2 theo khuyến nghị; 3: chấp nhận cả mười hai, …; 4a; …; 19: không biết
nguồn». Câu nào không đáp thì máy để chờ, không chọn thay. Lời đáp được chép nguyên văn, kèm ngày, vào mục «Lời đáp»
cuối trang; máy làm theo lời ấy và không suy thêm.

Ba câu cần chính lời của chủ repo chứ không chỉ một chữ cái: câu 3 (lời chấp nhận không giữ một lỗi lọt được chép vào
`design/escapes.md` dưới dạng `` `accepted:NGÀY` «lời» ``), câu 19 (nguồn gốc của bộ máy dựng hình) và câu 25 (cho phép
tốn token ngoài trần).

## Phần 1. 27 dòng lỗi lọt của kho này

Nguồn: [trang chờ của mục 16.5](item-16-5-escapes-waiting-for-the-owner.md). Một dòng của `design/escapes.md` đóng bằng
một trong ba dấu: (A) `` `check:TÊN` ``, tên một dòng của `design/theme.json` hay kiểu kiểm nó đặt; (B)
`` `decision:ID` ``, một dòng của `design/decisions.yaml`; (C) `` `accepted:NGÀY` «lời chủ repo» ``. Cổng chỉ kiểm tên có
thật, không kiểm phép kiểm ấy có bắt đúng lỗi không; khuyến nghị dưới có xét điều đó. Chừng nào còn một dòng mở, kho
không có dòng cổng `escapes-closed`.

Khi đọc lại, máy thấy gợi ý của trang chờ ở năm dòng đã sai hay đã cũ: dòng 7 (cặp chữ phụ trên nền phụ nay được đo ở cả hai chế
độ), dòng 8 (dòng `tonal-palette` đặt kiểu kiểm `blueprint`, so các câu trả lời với giá trị đã áp), dòng 25 (`ledger-shapes`
không đọc `ontology/entities/`), dòng 20 và 22 (phép kiểm của `navigation-in-frame` không bắt hai lỗi ấy; bài kiểm không
gắn thẻ của kho mới bắt).

**Câu 1. Hai dòng chưa có phép kiểm nào giữ (dòng 2: tương phản khi rê chuột; dòng 27: tiêu điểm về nút của trạng thái
rỗng).**

- 1a (khuyến nghị): để hai dòng chờ phép kiểm của mục 18.1 và 18.3, rồi đóng bằng (A). Dòng cổng `escapes-closed` được đặt
  ở cuối giai đoạn 18. Lý do: kế hoạch đã có mục dựng đúng hai phép kiểm ấy; chấp nhận bây giờ rồi mở lại là thêm một vòng
  lời.
- 1b: đóng cả hai bằng (C) ngay, kèm điều kiện mở lại; dòng cổng đặt được sau tờ này.
- 1c: chỉ đóng các dòng (A) và (B) bây giờ; mọi dòng (C) và hai dòng này chờ một lượt sau.

**Câu 2. Mười ba dòng có phép kiểm hay dòng sổ quyết định đã giữ.** Máy đã tìm thấy từng tệp được nêu.

| Dòng | Lỗi (tóm)                                                    | Khuyến nghị                         | Điều đã giữ                                                     |
| ---- | ------------------------------------------------------------ | ----------------------------------- | --------------------------------------------------------------- |
| 1    | Thêm hay hoàn tác hỏng mà màn lặng                           | `decision:failed-action`            | `tests/failed-action.test.tsx` gắn thẻ                          |
| 3    | Một dòng chú thích nêu tên tệp đủ qua lệnh kiểm cỡ màn       | `check:test-screen-sizes`           | `screens.mjs` đọc mã đã bỏ chú thích                            |
| 4    | Bốn trạng thái của màn mẫu làm mất tiêu điểm                 | `decision:focus-after-action`       | `tests/e2e/templates.spec.ts` gắn thẻ; lỗi là mất hẳn tiêu điểm |
| 7    | Chữ phụ trên nền phụ dưới 4,5:1                              | `check:color-contrast`              | cặp được đo ở `:root` và `.dark`, ngưỡng 4,5                    |
| 8    | Đổi một câu trả lời của bản thiết kế mà không gì đỏ          | `check:tonal-palette`               | kiểu kiểm `blueprint` so câu trả lời với giá trị đã áp          |
| 9    | Chữ «widths» trong phần khai kiểu đủ qua lệnh kiểm cỡ màn    | `check:test-screen-sizes`           | `screens.mjs` đòi mã đọc trường `.widths`                       |
| 10   | Mô-đun thứ hai gọi thẳng thư viện thông báo vẫn qua          | `check:notification-channel`        | `patterns.mjs` báo khi hai mô-đun cùng gọi                      |
| 14   | Kho mới đỏ ở phép kiểm cột thao tác mà không có lối sửa      | `decision:row-actions-in-view`      | `tests/table-actions.test.tsx`, `templates.spec.ts` gắn thẻ     |
| 16   | Lệnh kiểm vùng bấm không hiểu `Root` và lớp giả nới vùng bấm | `check:target-size`                 | `components.mjs` đọc cả hai                                     |
| 19   | Sổ linh kiện thiếu phần vừa cài, cổng đỏ ngay                | `check:component-manifest`          | chính dòng này đỏ khi sổ thiếu                                  |
| 20   | Ở 320 px tên ứng dụng và liên kết bẻ đôi giữa chữ            | `decision:navigation-in-frame` (\*) | `tests/e2e/frame.spec.ts`, chưa gắn thẻ                         |
| 22   | Đổi màn tải lại trang nên dữ liệu mẫu quên việc vừa làm      | `decision:navigation-in-frame` (\*) | bài kiểm khung của kho, chưa gắn thẻ                            |
| 23   | Sổ token ghi oklch, cổng của kit chỉ đọc hex                 | `check:design-tokens`               | `tokens.mjs` viết hex, đỏ khi tệp lệch                          |

(\*) Phép kiểm của dòng sổ `navigation-in-frame` chỉ giữ «không màn nào tự liên kết sang màn khác»; thứ thật sự bắt hai
lỗi này là bài kiểm của kho, chưa gắn thẻ quyết định. Cột «Khuyến nghị» của hai dòng này chỉ đúng khi bài kiểm ấy được
gắn thẻ (câu 2b).

- 2a (khuyến nghị): đóng mười một dòng theo cột «Khuyến nghị»; dòng 20 và 22 đóng bằng (C), với lời của chủ repo, vì phép
  kiểm của dòng sổ `navigation-in-frame` không bắt chúng. Lý do: một dấu đóng chỉ vào chỗ không giữ lỗi là đúng điều cổng
  không thấy được.
- 2b: đóng cả mười ba theo cột «Khuyến nghị», và thêm vào mục 18.7 việc gắn thẻ `decision:navigation-in-frame` vào hai bài
  kiểm của kho đang bắt dòng 20 và 22. Việc ấy chưa có trong kế hoạch: chọn 2b là cho thêm nó vào 18.7.
- 2c: chủ repo nêu từng dòng khác đi.

**Câu 3. Mười hai dòng là lỗi của công cụ plugin hay của nơi khác, không có dòng cổng nào của kho này giữ được.** Plugin
giữ phần lớn bằng bài kiểm của chính nó. Đóng chúng chỉ bằng (C), với lời của chủ repo.

| Dòng | Lỗi (tóm)                                                          | Nơi đã giữ                                                                     |
| ---- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| 5    | Audit im khi thiếu trang kiểu màn, không nêu câu chưa ai xác nhận  | bài kiểm plugin `tests/test-screens.mjs`                                       |
| 6    | Trang luật của sàn dạy vẽ liên kết trông như nút                   | không ở đây; giới hạn `floor-prose-contradicts-rules`, giao cho kho chuẩn repo |
| 11   | Cuốn sổ bàn giao bịa bề rộng và lệnh ở kho plugin không dựng       | bài kiểm plugin `tests/test-book.mjs`                                          |
| 12   | Audit đếm cả ngoại lệ trong thư viện linh kiện                     | bài kiểm plugin `tests/test-audit.mjs`                                         |
| 13   | Cuốn sổ mất ảnh trạng thái mà vẫn báo thành công                   | máy chưa tìm được bài kiểm giữ việc thử lại                                    |
| 15   | Trang luật đặt hai luật không có lệnh kiểm dưới tiêu đề «cổng giữ» | máy chưa tìm được bài kiểm giữ                                                 |
| 17   | Audit làm mất một quyết định ngoài lõi đang đỏ                     | mã ở `scripts/audit.mjs`; bài kiểm riêng chưa tìm được                         |
| 18   | Cuốn sổ cắt cụt dòng mẫu chữ lớn                                   | `tests/test-book.mjs` giữ một phần                                             |
| 21   | Cuốn sổ nói mọi khoảng cách đều là bảy nấc đã vẽ                   | `tests/test-book.mjs`                                                          |
| 24   | CI đếm 0 bài kiểm plugin đạt mà vẫn xanh                           | một bước của `make check` (`mk/plugin.mk`), không phải dòng cổng               |
| 25   | Một thư mục con trong `ontology/entities/` làm cổng sập            | `tests/test-screen-actions.mjs`; lỗi là sập, không phải đỏ                     |
| 26   | Nhãn «Đang xoá» hiện ngay thay vì từ một giây                      | chưa có; giới hạn `held-label-says-working-at-once` (mức nhẹ)                  |

- 3a (khuyến nghị): chấp nhận không giữ cả mười hai ở kho này, bằng một câu của chủ repo; điều kiện mở lại của dòng 6 là
  kho chuẩn repo sửa trang ấy, của dòng 26 là lượt soát 19.2 xếp giới hạn ấy vào một lát. Lý do: lỗi nằm ở công cụ plugin
  hay kho khác; kho này không có chỗ để giữ chúng bằng cổng của mình.
- 3b: như 3a, trừ dòng 13, 15, 17: để chờ tới khi máy tìm ra (hay viết) bài kiểm của plugin giữ chúng.
- 3c: chủ repo nêu từng dòng khác đi.

## Phần 2. Lựa chọn của giai đoạn 17

### Mục 17.1: hướng dẫn hỏi chuyển động và chế độ chủ đề

Hôm nay câu hỏi của hai quyết định có ở `standard-decisions.json` nhưng hướng dẫn (`skills/new`) không hỏi chúng. Câu và
phương án dưới đây viết bằng tiếng Anh như plugin sẽ viết, kèm lời dịch. Giá trị của Carbon dưới đây máy nhớ lại; mục 17.1
đọc lại trang gốc trước khi viết.

**Câu 4. Câu hỏi về chuyển động.** «Which motion may the screens use: the floor's own, or a set of named durations and
easings, quiet for working screens or marked for moments a person should notice?» (Màn được dùng chuyển động nào: của sàn,
hay một bộ thời lượng và đường cong có tên, lặng cho màn làm việc hay rõ cho lúc người dùng cần thấy?)

- 4a `floor` (khuyến nghị): thời lượng và đường cong mà linh kiện và thư viện của sàn đã có; màn không tự đặt. Lý do:
  không phải sửa linh kiện của sàn (quyết định `no-restyled-component`); có phép kiểm đọc được: không màn nào tự viết thời
  lượng hay đường cong.
- 4b `productive`: bộ token thời lượng có tên của Carbon với đường cong «productive» (lặng, cho màn làm việc); phải viết
  token và kiểm việc dùng token.
- 4c `productive-and-expressive`: như 4b, thêm đường cong «expressive» cho vài lúc đáng chú ý; chỉ đáng khi sản phẩm có màn
  trình diễn. Theo trí nhớ của máy, Carbon phân hai kiểu chủ yếu bằng đường cong chứ không bằng thời lượng; 17.1 kiểm lại.

**Câu 5. Giảm chuyển động khi máy của người dùng xin.**

- 5a (khuyến nghị): luật cố định của mọi phương án ở câu 4; phép kiểm đọc stylesheet có khối
  `@media (prefers-reduced-motion: reduce)`. Lý do: rẻ, một nghĩa, giúp người dễ chóng mặt.
- 5b: chỉ bắt buộc khi mức accessibility là AAA (WCAG 2.2 tiêu chí 2.3.3 ở mức AAA).

**Câu 6. Câu hỏi về chế độ chủ đề.** «Which modes does the theme have: light and dark, light only, or dark only?» (Chủ đề
có những chế độ nào: sáng và tối, chỉ sáng, hay chỉ tối?)

- 6a `light-and-dark` (khuyến nghị): như sàn đã viết; mọi vai màu được viết và đo ở cả hai. Lý do: sàn và phép kiểm tương
  phản đã có cả hai; mục 18.1 cũng giả định giữ chế độ tối.
- 6b `light`: bỏ khối tối, không gì đo hay mời nó.
- 6c `dark`: chỉ có giá trị tối.

**Câu 7. Có cả hai chế độ thì ai chọn.** «With both, does the device's setting choose, a switch in the frame, or the
setting first and a switch after it?» (Thiết lập của máy chọn, một công tắc trên khung, hay thiết lập trước rồi công tắc
đổi được?) Câu này chỉ hỏi khi câu 6 là `light-and-dark`.

- 7a `system` (khuyến nghị): không phải dựng công tắc.
- 7b `switch`: công tắc trên khung, nhớ lựa chọn.
- 7c `both`: thiết lập của máy trước, công tắc đổi được.

**Câu 8. Câu trả lời cho chính kho này.** Kho này có khối `.dark` nhưng không gì đặt lớp ấy.

- 8a (khuyến nghị): theo khuyến nghị của câu 4–7 (`floor`, giảm chuyển động, `light-and-dark`, `system`); khung ứng dụng
  mẫu đặt `.dark` theo `prefers-color-scheme`, kèm bài kiểm. Lý do: kho này là ca thử của plugin.
- 8b: `light` cho kho này; phần tối của mục 18.1 hết lý do và kế hoạch nhẹ đi.
- 8c: chủ repo nêu khác.

**Câu 9. «Giữ theo sàn» ở bảng vai màu có tính là một câu trả lời cho tông trạng thái (`status-tone`) không?** Kho này
đáp `color-roles-status: floor`, nên hôm nay không có dòng `status-tone`.

- 9a có (khuyến nghị): hướng dẫn luôn viết dòng `status-tone`, nguồn «theo sàn, chỉ tông lỗi qua `--destructive`», phép
  kiểm giữ rằng không tông nào khác được khai. Lý do: người đã đáp câu ấy ở bảng vai màu.
- 9b không: hướng dẫn hỏi lại cho tới khi chọn một công thức; repo giữ sàn sẽ không tới bậc nền.

Mục 17.1 gắn nguồn cho bốn quyết định này nên số lõi đổi (66 lên 70). Theo 0143 đó luôn là cờ dừng: PR của 17.1 chờ chủ
repo duyệt, tờ này không thay lời duyệt ấy.

### Mục 17.3: câu hỏi của mỗi cặp và lối vào của việc tạo

Lượt thử 17 phải quyết mười điều cho một màn tạo mới, trong khi câu hỏi của plugin chỉ hỏi bề mặt và chế độ. Ba trong số
ấy đã có cột mà câu hỏi không hỏi (khuôn và chỗ trống, điểm đến sau khi lưu, cách lưu); hai là quyết một lần cho cả repo
(chỗ nút gửi, cách xếp ô nhập); một chưa có chỗ: lối vào của việc tạo.

**Câu 10. Cột mới `entry` (lối vào của việc tạo) của sổ cấu trúc.** Giá trị: `screen` (nút trên chính màn mang bề mặt),
`frame` (nút «+ Tạo» chung trên khung), `command` (một mục trong bảng lệnh), `parent` (từ bản ghi cha).

- 10a (khuyến nghị): thêm `entry`, vắng thì đọc là `screen`. Lý do: sổ cũ không phải viết thêm; repo chỉ viết khi có lối
  vào khác.
- 10b: thêm `entry` và bắt buộc ở mọi dòng tạo mới; rõ hơn, nhưng mọi sổ cũ phải viết thêm.
- 10c: không thêm cột; đó là đổi kế hoạch, vì mục 17.3 nói lối vào thành một cột.

**Câu 11. Cách hỏi mỗi cặp.**

- 11a (khuyến nghị): một câu cho mỗi cặp, kèm một dòng điền sẵn mọi ô (bề mặt, chế độ, khuôn và chỗ trống, điểm đến sau
  khi lưu, cách lưu, lối vào) suy từ bề mặt; chủ repo đáp «theo khuyến nghị» hay sửa từng ô. Các câu cả repo (chỗ nút gửi,
  cách xếp ô nhập, rời bề mặt khi chưa lưu) hỏi một lần ở hướng dẫn. Ước: một màn tạo mới thứ hai cần một câu cho mỗi cặp
  chưa quyết, thay vì mười.
- 11b: mỗi ô một câu; nhiều câu hơn, ngược điều 17.3 muốn bớt.

Đổi hình JSON của `structure-facts` (đưa danh sách lỗi của sổ ra cho tầng gọi, mục gác lại ngày 2026-12-01) và thêm cột là
đổi hợp đồng sổ: PR của 17.3 chờ chủ repo duyệt dù tờ này đã đáp.

### Mục 17.2: cách xếp ô nhập của một biểu mẫu

Chuẩn ngoài đã đọc trong repo ([how-outside-standards-settle-screen-structure.md](how-outside-standards-settle-screen-structure.md)):
Carbon và Atlassian cùng nói một cột, nhãn ở trên; GOV.UK đánh dấu ô không bắt buộc và không đánh sao ô bắt buộc. Lượt thử
17 đã nhận «một cột, nhãn trên ô, theo thứ tự cột của bảng» trên bản sao bỏ đi.

**Câu 12. Số cột.**

- 12a `one` (khuyến nghị): một cột ở mọi bề rộng; Carbon và Atlassian cùng nói; kiểm được trong trình duyệt (mọi ô cùng
  mép trái).
- 12b `two-from-wide`: hai cột từ 1024 px, cho biểu mẫu dài trên trang.
- 12c `any`: không chọn, không kiểm.

**Câu 13. Chỗ nhãn, theo chỗ chứa (trang, hộp thoại, ngăn).**

- 13a `above` ở cả ba (khuyến nghị): ba chuẩn đã đọc cùng đặt nhãn trên ô; một luật cho mọi chỗ.
- 13b `above`, riêng ngăn `beside`: hợp khi ngăn hồ sơ hiện nhiều trường ngắn.
- 13c `any`.

**Câu 14. Đánh dấu ô bắt buộc và không bắt buộc.**

- 14a `optional-word` (khuyến nghị, theo GOV.UK): ô không bắt buộc mang chữ lấy từ `design/terms.json`; không đánh sao ô
  bắt buộc. Lý do: một nghĩa, kiểm được; chữ thay ký hiệu nên trình đọc màn hình đọc đúng.
- 14b `fewer` (theo Carbon): đánh dấu loại ít hơn trong mỗi biểu mẫu; phép kiểm phải đếm từng biểu mẫu.
- 14c `required-star`: sao ở ô bắt buộc kèm một câu giải thích; không chuẩn nào đã đọc khuyến nghị.

**Câu 15. Thứ tự ô.**

- 15a `columns` (khuyến nghị): theo thứ tự cột của bảng của đối tượng, theo mô hình khi không có bảng; như lượt thử 17.
- 15b `model`: theo thứ tự thuộc tính trong mô hình.
- 15c `own`: mỗi biểu mẫu tự xếp, không kiểm.

**Câu 16. Chỗ nút gửi theo chỗ chứa.** Khoá đã có (`commit_on_page`, `commit_in_dialog`, `commit_in_panel`), kho này
chưa chọn.

- 16a (khuyến nghị): trang `start`, hộp thoại `end`, ngăn `full`. Lượt thử 17 đã nhận `end` cho hộp thoại; `start` và
  `full` máy nhớ theo Carbon, mục 17.2 đọc lại trang gốc trước khi viết.
- 16b: `end` ở cả ba, một luật cho mọi chỗ.

## Phần 3. Mục máy không đóng được ở kho này, và khung dựng ở bản cũ

Mỗi mục có ba hướng: làm cùng chủ repo; giao đi (ghi rõ nơi nhận, kho này không làm); để chờ (kèm điều kiện mở lại). Kết
cục được ghi ở mục 19.3. Kế hoạch đếm sáu mục; ở đây mục của phích logo-design tách làm hai câu (19: nguồn gốc, 20: lượt
đo), và câu 24 là khung dựng ở bản cũ, nên phần này có tám câu.

**Câu 17. Đo phích Stitch theo bốn thước.** Cần tài khoản và một lượt ngồi của chủ repo.

- 17a để chờ (khuyến nghị). Mở lại khi một repo muốn dùng Stitch ở một ổ, hay chủ repo muốn nó được mời chọn. Lý do:
  không dòng «xong khi» nào cần; ổ hướng đi và ổ nền đã có lối khác đo được.
- 17b làm cùng chủ repo: một lượt ngồi, tài khoản riêng, tốn token ngoài trần.

**Câu 18. Đo phích Open Design theo bốn thước.** Plugin chưa có tệp phích cho nó và chưa có dòng giới hạn nào nêu nó.

- 18a để chờ (khuyến nghị), cùng điều kiện mở lại như câu 17; mục 19.3 ghi rõ phích này chưa được khai ở ổ nào.
- 18b làm cùng chủ repo: phải viết tệp phích trước rồi mới đo.

**Câu 19. Nguồn gốc và giấy phép của bộ máy dựng hình mà phích logo-design dùng.** Theo tệp trên máy: đến từ một tệp
zip, không có kho gốc, không tệp nào nêu giấy phép hay tác giả. Mục measured của phích (giới hạn
`logo-design-plug-unmeasured`) chờ câu này.

- Chủ repo đáp bằng lời của mình nếu biết. «Không biết» cũng là một câu trả lời: khi ấy phích không có mục measured cho
  tới khi bộ máy có nguồn rõ.

**Câu 20. Lượt đo ca A của phích logo-design** (repo có bộ biểu tượng, chưa có logo).

- 20a để chờ (khuyến nghị). Mở lại khi câu 19 đã có lời và một repo có bộ biểu tượng mà chưa có logo cần logo.
- 20b làm cùng chủ repo ở giai đoạn 19, tốn token ngoài trần.

**Câu 21. Đưa repo kiểm chứng lên bản plugin mới.** Repo ấy còn ở bản công cụ rất cũ; chủ repo đã cho phép ngày
2026-11-21, mỗi bước ở repo ấy nêu trước khi làm.

- 21a giao đi (khuyến nghị): một trang bàn giao cho phiên của repo ấy, nêu lệnh nâng, các bước và điều cần kiểm. Mở lại ở
  kho này khi repo ấy báo lệnh nâng hỏng hay lộ một giới hạn mới. Lý do: việc diễn ra ở kho khác.
- 21b làm cùng chủ repo: một phiên ở repo ấy, PR ở đó; quy tắc tự gộp không áp dụng.

**Câu 22. Phép đo 30 PR ở repo kiểm chứng** (tiêu chí 11 của đề bài 0005; việc tách mảnh `design/behaviors.md` chờ nó).
Chỉ làm được sau khi repo ấy gộp đủ 30 PR trên bản mới.

- 22a giao đi cùng câu 21 (khuyến nghị): phiên của repo ấy báo khi đủ; khi ấy kho này đo và quyết việc tách mảnh.
- 22b để chờ không giao.

**Câu 23. Sàn thiết kế chuyển từ kho chuẩn repo sang plugin.** Chủ repo đã chọn không chuyển ở giai đoạn 6; cần đề bài
riêng và chạm hai kho.

- 23a để chờ (khuyến nghị). Mở lại khi kho chuẩn repo đổi các tệp sàn, một dòng lỗi lọt mới quy về sàn, hay chủ repo duyệt
  một kế hoạch có giai đoạn này.
- 23b giao đi: đưa vào kế hoạch của kho chuẩn repo.
- 23c làm cùng chủ repo: đề bài mới, giai đoạn riêng ở kế hoạch sau.

**Câu 24. Khung dựng của kho này đứng ở bản cũ của công cụ dựng khung.** Phép khám chấm 93, đỏ hai dòng; chạy thử nâng
thấy dấu xung đột ở 11 tệp, có bài kiểm của kho và màn mẫu; nâng có thể chạm `.github/workflows/`, nơi phiên chạy không
được chạm. Kèm một điều thuộc kho chuẩn repo: phép khám báo thiếu `design/screens.yaml` dù sổ màn đã tách thành thư mục.

- 24a (khuyến nghị): để chờ phần nâng; giao điều về `design/screens.yaml` cho kho chuẩn repo. Mở lại khi công cụ dựng khung
  ra một thay đổi về an toàn hay CI mà kho này cần, phép khám tụt dưới 90 hay đỏ thêm một dòng nặng. Lý do: không dòng
  «xong khi» nào cần; 11 xung đột chạm màn mẫu mà giai đoạn 18 đang sửa.
- 24b làm cùng chủ repo: một PR riêng ngoài kế hoạch, sau mục 18.6, chủ repo duyệt ở PR.

## Phần 4. Token ngoài trần

**Câu 25. Lượt thử của dòng «xong khi» thứ ba** (một màn tạo mới quyết ở tầng cấu trúc bằng ít câu hơn mười, người dựng
vẫn không phải đoán). Kế hoạch ghi rằng mỗi lượt thử tốn token ngoài trần của mục cần lời chủ repo; kế hoạch không ghi trần
nào. Trần 400 nghìn token mới của mục 17.3 là do phiên điều phối đặt khi giao việc; con số dưới là máy ước theo lượt thử
17, không phải số của kế hoạch.

- 25a (khuyến nghị): cho một lượt thử tới khoảng 150 nghìn token mới ngoài trần của 17.3, chạy sau khi 17.2 và 17.3 đã
  gộp. Lý do: không lượt thử thì dòng «xong khi» ấy không được cho thấy bằng lệnh.
- 25b: không cho; dòng «xong khi» thứ ba để chủ repo tự thử khi đóng giai đoạn.
- 25c: chủ repo nêu mức khác.

## Câu không ở tờ này

Giai đoạn 18 cần lời chủ repo để chuyển một dòng giới hạn mức nặng thành «giữ» (mục 18.4). Câu ấy chưa đặt được: chưa biết
dòng nào sẽ cần, và mỗi dòng cần lý do riêng. Phiên của giai đoạn 18 hỏi khi tới, như một cờ dừng. Cũng vậy với mỗi lần đổi
hợp đồng sổ hay số lõi: chủ repo duyệt ở PR, tờ này không thay lời duyệt ấy.

## Lời đáp

Câu 10 và 11, ngày 2026-12-01: chủ repo gõ «Gộp cả năm», do phiên điều phối chuyển lại, đáp câu «Gộp cả chồng năm PR
213–217, gồm thay đổi hợp đồng của 217?». Bản báo cáo chủ repo đáp nói rõ rằng gộp PR 217 là nhận phương án 10a và 11a của
tờ này (cột `entry`, vắng thì đọc là `screen`; một câu cho mỗi cặp, đề xuất cả dòng), cùng thay đổi hợp đồng đi với chúng.
Lời ấy không đáp câu nào khác trong 25 câu.

Câu 25, ngày 2026-12-01: chủ repo gõ «Cho lượt thử, 150k», do phiên điều phối chuyển lại, đáp câu phiên điều phối đặt «Cho chạy lượt thử của
dòng «xong khi» thứ ba, khoảng 150k token?». Lời ấy không đáp câu nào khác. Lượt thử ấy là
[lượt thử 18](screen-trial-18-create-questions-counted.md).

Câu 1, 2, 4, 5, 6, 7, 8, 9, 12, 13, 14, 15, 16, 17, 18, 20, 21, 22, 23, 24, ngày 2026-12-01: chủ repo gõ «Theo khuyến
nghị», do phiên điều phối chuyển lại, đáp câu «Hai mươi câu có chữ cái của tờ quyết: đáp theo khuyến nghị?», sau khi được
xem bảng hai mươi câu ấy với phương án khuyến nghị của mỗi câu (1a, 2a, 4a, 5a, 6a, 7a, 8a, 9a, 12a, 13a, 14a, 15a, 16a, 17a,
18a, 20a, 21a, 22a, 23a, 24a). Lời ấy không đáp câu 3 và 19.

Lời ấy được làm như sau, ngày 2026-12-01:

- **1a:** dòng 2 và 27 chờ phép kiểm của mục 18.1 và 18.3.
- **2a:** mười một dòng của `design/escapes.md` đóng bằng dấu của cột «Khuyến nghị» (dòng 1, 3, 4, 7, 8, 9, 10, 14, 16, 19, 23
  của tờ này); mỗi tên đã được tìm thấy. Dòng 20 và 22 đóng bằng lời của chủ repo, nên chờ cùng lời với câu 3.
- **4a, 6a:** bản thiết kế của kho ghi `motion: floor` và `theme_modes: light-and-dark`; người dẫn viết hàng `motion` và
  `theme-modes`. **5a, 7a:** plugin chưa có khoá hay phép kiểm cho giảm chuyển động và cho việc thiết bị chọn chế độ (giới hạn
  `motion-and-modes-offer-the-floor-only`). **8a:** khung của ứng dụng mẫu đặt chế độ tối theo thiết bị
  (`src/lib/theme-mode.ts`, bài kiểm `tests/theme-mode.test.ts`). **9a:** người dẫn viết hàng `status-tone` từ lời chủ repo
  ở bảng vai màu.
- **12a, 13a:** bản thiết kế ghi `form_columns: one`, `form_labels: above`. **14a, 15a:** chưa có khoá trong plugin (giới hạn
  `form-optional-marks-not-decided`, `form-field-order-unread`). **16a:** bản thiết kế ghi `commit_on_page: start`,
  `commit_in_dialog: end`, `commit_in_panel: full`. Trang biểu mẫu của Carbon, đọc lại ngày 2026-12-01, nói biểu mẫu trong
  trang canh trái và biểu mẫu trong ngăn bên trải hết bề ngang; trang ấy cũng nói biểu mẫu trong hộp thoại trải hết bề ngang,
  khác `end` mà 16a chọn. Kho này chưa có bài kiểm trình duyệt của luật cấu trúc, nên các khoá của 12a, 13a, 16a chưa có dòng
  cổng.
- **21a, 22a:** trang bàn giao cho phiên của repo kiểm chứng: [handover-reference-repository-upgrade.md](../handover-reference-repository-upgrade.md).
- **17a, 18a, 20a, 23a, 24a:** không dựng gì; chúng được ghi là đang chờ, kèm điều kiện mở lại của mỗi câu, khi mục 19.3 làm.

Câu 3, ngày 2026-12-01: chủ repo gõ «Chấp nhận không giữ», do phiên điều phối chuyển lại, đáp câu «Câu 3: chấp nhận không
giữ ở repo này 14 dòng lỗi lọt thuộc công cụ plugin hay kho khác?». Chủ repo được nói rằng mười bốn dòng ấy là mười hai dòng
của câu 3 (5, 6, 11, 12, 13, 15, 17, 18, 21, 24, 25, 26) và dòng 20, 22 của câu 2a, và được nói rõ rằng với dòng 13, 15 và 17
không tìm thấy bài kiểm nào của plugin giữ; lựa chọn khác là để ba dòng ấy ra ngoài, và chủ repo nhận cả mười bốn. Lời ấy là
phương án 3a, và là lời đóng hai dòng 20 và 22 của 2a.

Mười bốn dòng ấy đóng trong `design/escapes.md` bằng `` `accepted:2026-12-01` «Chấp nhận không giữ» ``. Đi cùng lời chấp
nhận:

- Dòng 6 mở lại khi kho chuẩn repo sửa trang luật của sàn, hay sàn chuyển sang plugin. Dòng 26 mở lại khi lượt soát 19.2 xếp
  giới hạn `held-label-says-working-at-once` vào một lát.
- Dòng 13, 15 và 17 không có gì giữ: ba lỗi ấy của công cụ thành ba dòng giới hạn của plugin (`book-component-retry-unheld`,
  `rules-page-unchecked-rules-unheld`, `audit-failing-beyond-core-unheld`), để lượt soát sổ giới hạn của mục 19.2 xếp chúng.
- Dòng 2 và 27 vẫn mở, chờ phép kiểm của mục 18.1 và 18.3, nên dòng cổng `escapes-closed` chưa được đặt ở kho này.

Câu 19, ngày 2026-12-01: chủ repo gõ «Đó là của tôi», do phiên điều phối chuyển lại, đáp câu «Câu 19: anh có biết nguồn gốc
và giấy phép của bộ máy dựng hình mà phích logo dùng không?» (hai lựa chọn đưa ra là «Không biết» và «Tôi sẽ ghi nguồn»; chủ
repo gõ lời của mình). Lời ấy ghi nguồn gốc của bộ máy dựng hình là của chính chủ repo; nó không nêu văn bản giấy phép, dòng
tác giả hay kho nào, và trang này không thêm gì. Giới hạn `logo-design-plug-unmeasured` nay nói vậy. Mục measured của phích
vẫn chờ theo câu 20 (20a): tới khi một repo có bộ biểu tượng mà chưa có logo cần logo.

Với lời này, cả 25 câu của tờ đã có lời đáp. Lời đáp của chủ repo được chép vào đây nguyên văn, kèm ngày và nơi gõ.

Một lời khác, không phải lời đáp của tờ này: ngày 2026-12-01, chủ repo gõ «Gộp, chạy đủ 7 mục», do phiên điều phối chuyển
lại, đáp câu hỏi gộp mục 17.0 rồi chạy bốn mục (khoảng 2,5 triệu token) hay đủ bảy mục (khoảng 3,1 triệu). Lời ấy cho gộp
trang này dù mục 17.0 vượt trần token, và cho giai đoạn chạy đủ bảy mục với trần mới; nó không đáp câu nào trong 25 câu.
