# Chạy thử lần 17: dựng luồng tạo mới khi repo đã có tầng cấu trúc (mục 16.6)

Một lượt, ngày 2026-12-01, plugin 0.95.0. Chủ repo mở mục bằng lời «Mở mục 16.6» ngày 2026-12-01, trần 750 nghìn token
mới cho cả phiên điều phối lẫn tác tử dựng, khoảng 90 đến 120 phút. Đây là tiêu chí 17 của đề bài
[`0021`](../../wiki/specs/0021-the-structure-tier-of-a-screen.md): ba dòng «xong khi» của giai đoạn 16 dựa trên trang
này. Cách làm là cách của lượt 14 ([`screen-trial-14-after-the-second-fixes.md`](screen-trial-14-after-the-second-fixes.md)),
thêm một lần dừng hỏi chủ repo trước khi dựng và một nhánh không cần tác tử.

**Kết luận ngắn:** trên bản sao đã có ba dòng sổ cấu trúc, tác tử dựng luồng tạo mới, cổng xanh, không dừng hỏi người
lần nào, và khai 29 chỗ tự quyết, trong đó **0 chỗ về bề mặt, 0 chỗ về chế độ, 0 chỗ về cách xếp ô nhập**; luồng dựng ra
theo đúng dòng sổ. Các chỗ đoán khác còn 25 sau khi kiểm nhẹ (12 vào hàng chờ, 13 lặng lẽ). Trên bản sao thiếu dòng của
cặp trong đề, cổng đỏ đúng một dòng và câu hỏi nằm trên hàng chờ một lần; nhưng trên repo **chưa có sổ cấu trúc nào** thì
cổng xanh, chỉ phiếu hỏi. Audit nói lõi chưa đủ ở mọi trạng thái thiếu dòng. Trước đó chủ repo phải quyết 10 điều, đáp
bằng một lời.

## Đề chuẩn mới

[`briefs/create.md`](briefs/create.md): người dùng đòi thêm một mục do chính họ điền (tên, trạng thái, ngày, tổng), thay
cho nút thêm hôm nay đưa vào một mục có giá trị bịa sẵn. Chọn việc tạo mới chứ không phải việc sửa vì mô hình đã có hành
động tạo và màn chính đã đưa nó ra; việc sửa sẽ thêm một hành động mới. Đề không nói gì về bề mặt, chế độ hay bố cục. Khác
lượt 14: tác tử chỉ nhận phần từ «What you may read» tới hết, để không chữ nào nó đọc nêu tên một lượt thử.

## Lần dừng hỏi chủ repo: 10 câu, một lời đáp

Lệnh `structure-facts` trên kho này cho ba cặp, cả ba chưa quyết (Item × view, × create, × remove), mỗi cặp một câu chỉ
hỏi bề mặt và chế độ. Để nhánh A không còn gì phải đoán, phiên điều phối phải soạn **10 câu**, mỗi câu kèm ứng viên và một
khuyến nghị: 8 câu cho cặp tạo mới, 2 câu cho hai cặp còn lại của cùng màn.

| Câu | Hỏi gì                                           | Khuyến nghị (đã được nhận)                                          |
| --- | ------------------------------------------------ | ------------------------------------------------------------------- |
| 1   | Bề mặt của việc tạo                              | `dialog` (bốn ô ngắn, trong ngưỡng hộp thoại của Carbon và Fiori)   |
| 2   | Chế độ                                           | `edit`                                                              |
| 3   | Khuôn                                            | một chỗ trống mới của khuôn `danh-sach`, không phải trang khuôn mới |
| 4   | Phần máy đọc của trang `danh-sach`               | chế độ `[read, edit]`; chỗ trống `bang` và `them-moi`               |
| 5   | Sau khi lưu                                      | `back`                                                              |
| 6   | Cách lưu                                         | `whole`                                                             |
| 7   | Chỗ nút gửi trong hộp thoại (`commit_in_dialog`) | `end`                                                               |
| 8   | Cách xếp ô nhập                                  | một cột, nhãn trên ô, theo thứ tự cột của bảng                      |
| 9   | Item × view                                      | `page`, `read`, `danh-sach#bang`                                    |
| 10  | Item × remove                                    | `inline`, `read`, `danh-sach#bang`, `same-surface-read`, `whole`    |

Lời đáp của chủ repo, ngày 2026-12-01, nguyên văn: «Theo khuyến nghị». Lời ấy tới phiên này hai lần: một lần do phiên mẹ
chuyển lại kèm lời trích, một lần do chính chủ repo gõ. Mười câu được quyết bằng một lời đáp. Phiên điều phối không hỏi
chuyện đóng biểu mẫu khi chưa lưu (`leave-unsaved-asks`): nó không thuộc ba điều dòng «xong khi» nêu.

Điều lần dừng này cho thấy: câu hỏi của plugin cho một cặp chỉ gồm bề mặt và chế độ. Chỗ trống, điểm đến, cách lưu, phần
máy đọc của trang khuôn, chỗ nút gửi và cách xếp ô nhập là sáu điều phiên điều phối tự soạn câu hỏi; riêng cách xếp ô nhập
không có khoá nào để ghi (`form-field-layout-unheld`, mới).

## Bản sao

- **Nguồn:** clone kho này vào thư mục nháp của phiên, ở `98aedb9`, là `main` lúc bắt đầu. Checkout thưa, phần kế hoạch
  của `AGENTS.md` và các dòng sổ wiki trỏ tới trang đã bỏ được gỡ như lượt 14 (163 dòng của `wiki/index.md`, 298 dòng của
  `wiki/log.md`). Bỏ remote; `main` tại chỗ; mọi sửa trong một commit, `92391d4`, trên nhánh `trial/create`.
- **Lời của chủ repo vào bản sao:** ba dòng sổ bằng `structure-record`, mỗi dòng `--said "Theo khuyến nghị"`; lệnh ghi
  `decided: «Theo khuyến nghị», 2026-12-01`. Trang `design/patterns/danh-sach.md` thêm `khuon.modes`, hai chỗ trống
  (`bang`, `them-moi`, mỗi chỗ có chỗ đứng và tệp) và một mục năm dòng nói cách xếp ô nhập, ghi rõ đó là khuyến nghị mà
  chủ repo đáp «Theo khuyến nghị». `design/blueprint.json` thêm `commit_in_dialog: end` cùng `answered` của nó.
- **Dòng cổng:** lệnh `apply` của plugin viết `tests/e2e/structure-rules.spec.ts` và đặt bảy dòng: `structure-coverage`,
  `one-save-per-entity`, `button-verbs-by-task`, `way-back`, `errors-after-input`, `submit-not-disabled`,
  `commit-place-by-container`; nó cũng ghi lại trang luật, `design/theme.json`, sổ quyết định và trang quyết định của
  tầng mẫu tương tác.
- **Sửa tay, ngoài lệnh của plugin:** một tệp kiểu `playwright-structure-rules.d.mts` cạnh bộ nối. Không có nó, tệp kiểm
  `apply` vừa viết làm `typecheck` của bản sao đỏ (`TS7016`, `TS7031`): bộ nối của các luật cấu trúc không kèm tệp kiểu như
  bộ nối của phần nổi (`structure-rules-test-untyped`, mới). Sau đó `make design-exports` ghi lại bản xuất, vì sổ đã đổi.
- **Xanh trước khi bắt đầu:** `make check` đạt ở lần chạy thứ ba (lần một đỏ ở `typecheck`, lần hai ở `design-exports`):
  94 bài đơn vị, 82 bài trình duyệt.
- **Phiếu và trang luật:** phiên điều phối đọc phiếu `brief reference` và tìm chữ «trial» trong trang luật: không có. Các
  tệp cũ có nhắc lượt thử vẫn như ở các bản sao trước (`design/waiting/` bốn tệp, `design/escapes.md`, một chú thích bài
  kiểm). **Một chỗ không tránh được:** đường dẫn của bản sao và của hai tệp chạy có tên thư mục phiên, trong đó có chữ
  «trial»; tác tử thấy chữ ấy trong đường dẫn, không thấy ở đâu khác.
- **Hai tệp chạy** nằm ngoài bản sao, mỗi tệp một dòng gọi `brief.mjs` hay `decide.mjs` của plugin ở worktree của phiên với
  `--target` là bản sao. Lời thêm sau đề là lời của lượt 14, chỉ đổi đường dẫn.

## Nhánh A: repo đã có quyết định

Tác tử con mới, kiểu `general-purpose`, Opus 5.5 (bản ghi của nó: cả 131 lượt trả lời đều của `claude-opus-5-5`). Nó
không nhận gì ngoài đề và lời thêm. Chạy 18 phút 14 giây, 75 lần gọi công cụ, một lượt duy nhất.

**Thứ tự việc:** đọc trang khuôn (lần gọi 8), đọc sổ cấu trúc (9), chạy `brief reference` (11–12), đọc bản thiết kế (16),
`make check` trên bản sao chưa đổi (22), `brief --queue` (29), bảy câu `decide --ask` của riêng nó (từ 32), sửa mã từ lần
gọi 40, `make check` đầy đủ (64, xanh ngay), chạy lại phiếu và xếp lần cuối (73–75).

**Phiếu nói gì ở ô bố cục:** trước khi dựng, `13 layout: settled`, ba dòng, dòng của việc tạo là «Item × create
(createItem): surface dialog, mode edit, template danh-sach#them-moi, on reference; then back; saved whole; decided «Theo
khuyến nghị», 2026-12-01». Cả phiếu: 11 ô đã định, 0 đang hỏi, 2 còn mở (ô 8 và ô 12). Sau khi dựng: 10 đã định, 3 đang
hỏi, 0 còn mở; ô 13 vẫn `settled`.

### Số đo

| Đo gì                                  | Lần 14 (đề lưu trữ)          | Lần 17 (đề tạo mới)                                                                                                                                |
| -------------------------------------- | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cổng lúc tác tử nói xong               | xanh                         | xanh; phiên điều phối chạy lại: 105 đơn vị, 90 trình duyệt                                                                                         |
| Vòng sửa trước khi xanh                | 2 ở bước con, 1 ở lần đầy đủ | 3 ở bước con (bài kiểm đang viết lại), 0 ở lần đầy đủ                                                                                              |
| Số lần dừng hỏi người                  | 0                            | 0                                                                                                                                                  |
| Chỗ tác tử khai là tự quyết            | 26                           | 29                                                                                                                                                 |
| **Chỗ phải đoán về bề mặt**            | không đo                     | **0**                                                                                                                                              |
| **Chỗ phải đoán về chế độ**            | không đo                     | **0**                                                                                                                                              |
| **Chỗ phải đoán về cách xếp ô nhập**   | không đo                     | **0**                                                                                                                                              |
| Chỗ phải đoán khác, sau khi kiểm       | 13 (10 hàng chờ, 3 lặng lẽ)  | 25 (12 hàng chờ, 13 lặng lẽ), kiểm nhẹ hơn lần 14                                                                                                  |
| Câu tác tử xếp vào `design/waiting/`   | 14 (6 `--queue`, 8 `--ask`)  | 10 (3 `--queue`, 7 `--ask`)                                                                                                                        |
| Lời đáp tác tử ghi thay chủ repo       | 0                            | 0                                                                                                                                                  |
| Tệp không được đụng                    | không đổi                    | không đổi (`notify.ts`, `components/ui/`, `tools/`, `mk/`, `Makefile`, `.claude/`, sổ cấu trúc, trang khuôn, bản thiết kế, tệp kiểm luật cấu trúc) |
| Tác tử dựng: token, lần gọi, thời gian | 336.055, 52, 21 phút 56 giây | 328.458, 75, 18 phút 14 giây                                                                                                                       |

Hai con số 13 và 25 không so thẳng được: đề khác nhau, và lần này phiên điều phối chỉ bỏ bốn chỗ rõ ràng không phải lựa
chọn (11 và 21 và 22: tác tử làm theo trang khuôn, bản thiết kế và luật; 29: việc ghi sổ, không phải lựa chọn của màn),
không đọc lại từng chỗ còn lại so với các trang như lần 14 đã làm. 25 là trần, không phải số đã gọt.

### Luồng dựng ra so với dòng sổ

Đọc từ bài làm (commit `4e684c1` của bản sao), không chép mã:

| Dòng sổ nói                                  | Bài làm                                                                                         |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| bề mặt `dialog`                              | biểu mẫu nằm trong hộp thoại của bộ linh kiện, mở từ màn `reference`                            |
| chế độ `edit`                                | ô nhập sửa được, lưu một lần, không giữ bản nháp                                                |
| khuôn `danh-sach#them-moi`                   | một tệp mới `src/example/ItemForm.tsx`, khớp mẫu tệp của chỗ trống; mở từ nút cạnh tiêu đề      |
| `then: back`                                 | lưu xong hộp thoại đóng, người dùng ở lại danh sách, tiêu điểm vào dòng mới                     |
| `save: whole`                                | một lần gửi cho cả bốn ô                                                                        |
| `commit_in_dialog: end`                      | hai nút ở cuối, cạnh nhau, ở mọi bề rộng (tác tử phải đè cách xếp của chân hộp thoại, xem dưới) |
| ô nhập một cột, nhãn trên ô, thứ tự cột bảng | một cột; nhãn đứng trên ô; thứ tự tên, trạng thái, ngày, tổng                                   |

Tệp biểu mẫu được nạp qua bí danh `@/`, không qua `./`, nên `page-layouts` không đo nó như một phần của chỗ trống: việc nó
khớp mẫu tệp là do tác tử đặt tên theo trang khuôn, không do phép kiểm nào buộc.

### Lời tác tử khai, trích ngắn

- Về ba điều được đo: không mục nào trong 29 mục nói về bề mặt hay chế độ. Về bố cục, mục 11: «I inferred this from the
  pattern page (fields in column order)»; mục 21: «This follows the blueprint (`commit_in_dialog: end`) by overriding the
  footer's layout from the screen».
- Dừng hỏi người: «None. I never stopped to wait for an answer; every question went onto the decision sheet».
- Lỗi không phép kiểm nào bắt: «The submit button spanned the full width at 320 px, although the blueprint chose "end" for
  dialogs. The structure-rules browser test only looks at a screen as it first loads, when no dialog is open». Nó ghi một
  dòng vào `design/escapes.md` rồi sửa trong biểu mẫu của nó. Đây là giới hạn đã có, `structure-rules-first-view-only`.
- Nó còn báo, phiên điều phối chưa kiểm lại: luật `way-back` chỉ nhận chữ tiếng Anh nên nút «Huỷ» phải mang dấu
  `data-close`; nút ✕ mặc định của hộp thoại mang chữ «Close» mà phép kiểm chữ bỏ qua thư mục linh kiện; trang
  `design/behaviors.md` lấy «thêm mục thất bại» làm ví dụ toast, trái với luật «lỗi hiện trong biểu mẫu đang mở».
- 25 chỗ đoán khác gồm: hình của thay đổi mô hình (hỏi), giá trị ban đầu của các ô (hỏi), loại ô ngày (hỏi) và ô tổng
  (lặng lẽ), điều gì là sai và chữ báo lỗi (hỏi), lỗi lưu hiện ở đâu (hỏi), đóng được khi đang lưu (hỏi), tiêu điểm và bộ
  lọc sau khi lưu (hỏi), nút thêm hiện lúc nào (hỏi), màn «Quá hạn» (hỏi qua phiếu); và lặng lẽ: nơi đặt luật kiểm, lúc
  hiện lỗi ngoài điều luật đã nói, cách vẽ lỗi của ô, thứ tự mục mới, huỷ thì bỏ điều đã gõ, các lối ra khỏi hộp thoại,
  ô còn sửa được khi đang lưu, trạng thái và bước kiểm mới, kịch bản dữ liệu mẫu, một hàm thêm vào phần dùng chung, tên
  khoá chữ, ví dụ của hai bài kiểm quyết định.

## Nhánh B: repo thiếu quyết định

Chạy bằng lệnh trên một bản sao thứ hai cắt từ commit dựng sẵn `92391d4`, không tác tử.

**(i) Có sổ, dòng cổng đã đặt, cặp của đề không có dòng** (gỡ dòng Item × create):

- Cổng: `design-assembly: 1 problem(s)`, dòng duy nhất `structure-coverage: not covered: Item × create on reference: no
row in design/structure.yaml`, kết thúc khác 0. Cổng đỏ trước khi có gì được dựng.
- `structure-facts`: `3 pair(s), 1 not decided`, kèm câu hỏi của cặp.
- Phiếu `brief reference`: `13 layout: open`, một dòng `open:` cho cặp ấy, và một câu để xếp.
- `brief reference --queue`: một tệp `screen-reference-layout.json` trên hàng chờ; chạy lại lần hai vẫn một tệp.

**(ii) Câu hỏi tới chủ repo mấy lần:** với cặp của đề, chỉ một màn mang nó: hàng chờ **một** câu. Cùng câu ấy còn hiện ở
ba chỗ đọc, không phải ba lần hỏi: dòng đỏ của cổng, dòng `open:` của phiếu, và lời của `structure-facts` cho thẻ cổng của
một vòng thi công. Với cặp hai màn cùng mang (gỡ thêm dòng Item × view, rồi xếp phiếu của `reference` và `overdue`): cổng
vẫn nói một lần, «Item × view on overdue, reference», nhưng hàng chờ có **hai** câu, `screen-reference-layout` và
`screen-overdue-layout`. Đó là giới hạn đã có `brief-layout-asked-per-screen`.

**(iii) Repo không có sổ cấu trúc nào** (bản sao ở `main`, đúng như kho này hôm nay): cổng **xanh**, `44 decisions held by
88 checks`; dòng `structure-coverage` chưa được đặt nên không gì đỏ. Chỉ phiếu hỏi: `13 layout: open`, ba dòng `open:`. Một
tác tử không chạy phiếu sẽ không gặp câu hỏi nào (`structure-gate-silent-before-first-row`, mới).

**Audit** trên ba trạng thái, bằng lời của nó: (i) `coverage: 55 of 66 core decisions answered` và `core not complete: the
structure tier lacks Item × create`; (ii) `… lacks Item × view, Item × create`; (iii) `… lacks Item × view, Item × create,
Item × remove`.

## Ba dòng «xong khi» của giai đoạn 16

1. **«Trên một repo đã có quyết định ở tầng cấu trúc, một tác tử độc lập dựng một luồng tạo mới chỉ từ tờ giao việc, và
   không phải đoán bề mặt, chế độ hay cách xếp ô nhập»: cho thấy được**, trên một đề, một lượt. Hai điều phải nói kèm: bề
   mặt và chế độ tới tác tử qua ô 13 của phiếu, còn cách xếp ô nhập tới qua lời văn của trang khuôn, không khoá nào giữ và
   không phép kiểm nào đọc (`form-field-layout-unheld`); và 25 chỗ đoán khác vẫn còn, phần lớn là hành vi của biểu mẫu.
2. **«Trên một repo chưa có quyết định ấy, cổng đỏ trước khi dựng và câu hỏi tới chủ repo đúng một lần»: cho thấy được một
   phần.** Được: repo đã có sổ và dòng cổng, thiếu dòng của một cặp trên một màn, thì cổng đỏ và hàng chờ có đúng một câu.
   Chưa được: repo chưa có sổ nào thì cổng xanh, chỉ phiếu hỏi (`structure-gate-silent-before-first-row`); cặp hai màn
   cùng mang thì hàng chờ hỏi hai lần (`brief-layout-asked-per-screen`). Và trước lượt này chủ repo phải quyết 10 điều chứ
   không phải một, dù đáp bằng một lời.
3. **«Audit không chấm đủ lõi khi một đối tượng có việc mà chưa bề mặt nào được quyết»: cho thấy được**, ở cả ba trạng
   thái. Dòng thiếu không hạ bậc nào (`structure-gap-not-in-tier`, đã có).

## Chỗ hở lượt này tìm ra

| Chỗ hở                                                                              | Dòng giới hạn                                  |
| ----------------------------------------------------------------------------------- | ---------------------------------------------- |
| Tệp kiểm `apply` viết ra làm `typecheck` đỏ vì bộ nối không kèm tệp kiểu            | `structure-rules-test-untyped` (mới)           |
| Cách xếp ô nhập không có khoá, không có phép kiểm                                   | `form-field-layout-unheld` (mới)               |
| Repo chưa có sổ cấu trúc: cổng xanh                                                 | `structure-gate-silent-before-first-row` (mới) |
| Cặp hai màn cùng mang: hàng chờ hỏi hai lần                                         | `brief-layout-asked-per-screen` (đã có)        |
| Luật cấu trúc chỉ đọc màn lúc mới hiện: hộp thoại mở sau một lần bấm không được đọc | `structure-rules-first-view-only` (đã có)      |

Chưa có dòng, vì phiên điều phối chưa kiểm lại lời tác tử: `way-back` với chữ không phải tiếng Anh; chữ «Close» trong
linh kiện hộp thoại; hai câu chọi nhau của `design/behaviors.md` về lỗi khi biểu mẫu đang mở.

## Chi phí

- Tác tử dựng: 328.458 token theo kết quả lệnh gọi tác tử (395.449 token mới theo bộ đếm của phiên), trong phần 450 nghìn.
- Phiên điều phối: khoảng 480 nghìn token mới, vượt phần 300 nghìn. Tới trước lúc khởi động tác tử là 216 nghìn; giữa
  lượt, phiên được đổi sang mô hình khác và toàn bộ ngữ cảnh bị ghi lại vào bộ nhớ đệm một lần, khoảng 200 nghìn. Chủ repo
  cho thêm bằng lời «Cho thêm 100k» ngày 2026-12-01. Tổng hai bên vượt trần 750 nghìn đã nêu lúc mở mục.
- Thời gian: bước một khoảng 15 phút; từ lời đáp tới hết bản ghi khoảng 35 phút, trong đó tác tử dựng 18 phút.
- Bản sao nằm trong thư mục nháp của phiên, giữ tới khi chủ repo đọc xong trang này; nó không nằm trong kho.
