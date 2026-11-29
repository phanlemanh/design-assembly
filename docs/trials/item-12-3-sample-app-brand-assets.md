# Bộ biểu tượng và logo trên ứng dụng mẫu của kho này (mục 12.3)

Một lượt, ngày 2026-11-29 (giờ máy, UTC+7), theo lời chủ repo «Mở lát ấy» (đáp câu «Anh cho mở lát đưa bộ biểu tượng và
logo vào ứng dụng mẫu của kho này chứ?»). Lượt này cho thấy dòng «xong khi» thứ nhất của giai đoạn 12: «Ở ứng dụng mẫu
của kho này, bộ biểu tượng có dòng được giữ, lựa chọn dấu có lời chủ repo, và cổng xanh». Chỉ bằng lệnh của plugin
0.79.0 (nhánh chính của kho, `8e0de80`), như một chủ repo thật làm: không vẽ, không tải, không cài, không mạng, không
chạy phích ngoài nào, không gọi model nào để làm tài sản.

**Kết luận ngắn:**

- **Dòng «xong khi» thứ nhất được cho thấy.** Sổ nguồn có dòng bộ biểu tượng `lucide-react` (ghim 1.72.0, giấy phép ISC
  gói tự khai cùng nơi đọc), do chủ repo giữ; lựa chọn logo là logo chữ của sàn, có lời chủ repo; cổng thoát 0 (44 quyết
  định, 88 phép kiểm), `status` thoát 0, `make check` thoát 0.
- Chủ repo được hỏi **ba câu**, đáp bằng ba nhãn bấm. **Máy quyết thay: 0. Câu chủ repo phải gõ tay: 0.**
- **Một lỗi của plugin chạm đường đi:** `apply`, lệnh lời chọn logo cần, gỡ phép `icon-set-pin` mà `icon-source` đã đặt,
  nên sau `apply` cổng vẫn xanh mà không còn so phiên bản ghim với tệp khoá. Lượt này đi lại bằng chính cách 0134 nêu
  (gỡ dòng, chạy lại `icon-source`; lời chủ repo vẫn đứng) và mở dòng giới hạn mức nặng; không sửa plugin.
- **Lời giữ logo chữ không được gì giữ:** gỡ nó đi, cổng vẫn xanh. Dòng «xong khi» chỉ đòi lời ấy có mặt, và nó có mặt ở
  hàng chờ và ở bản thiết kế; việc không phép kiểm nào giữ nó là một dòng giới hạn.
- Mục 12.3 vẫn `todo`, giai đoạn 12 vẫn mở: đóng là lời chủ repo.

## Cách làm

- **Nơi chạy:** worktree của nhánh `claude/sample-app-brand-assets-88dc18`, cắt từ `main` ở `8e0de80`. Lệnh của plugin gọi
  thẳng `node plugins/design-assembly/scripts/<lệnh>.mjs --target .`; cổng là `node tools/design-assembly/check.mjs`
  (bản công cụ đã cài, dấu bản 0.79.0, trùng plugin).
- **Mỗi lệnh một tệp ghi và một mã thoát** trong thư mục nháp của phiên; số lệnh ở mục «Số đếm» đếm từ sổ ấy.
- **Thăm dò** chạy trên hai bản nhân bỏ đi trong thư mục nháp (`git clone` của worktree, chép việc chưa commit sang, cắt
  nhánh riêng, có nhánh `main` để tường so), không bao giờ trong worktree.
- **Hỏi chủ repo** bằng hộp hỏi, mỗi câu một khuyến nghị kèm căn cứ (trừ câu chữ của logo, xem dưới); lời đáp ghi bằng
  `decide --answers --by "Manh Phan" --on 2026-11-29`, đúng nhãn anh bấm.

## Trạng thái đầu

| Điều                         | Trên checkout sạch                                                          |
| ---------------------------- | --------------------------------------------------------------------------- |
| `design/sources/`            | chỉ `geist.json` (font); không dòng bộ biểu tượng, không dòng logo          |
| Mã đang nhập biểu tượng      | `lucide-react` ở 5 tệp của `src/`; `package-lock.json` ghim 1.72.0          |
| Tệp logo, biểu tượng trang   | không có; `index.html` không khai biểu tượng trang; không thư mục `public/` |
| Tên trên khung ứng dụng      | «Ứng dụng mẫu» (`appName` của `src/lib/labels.ts`)                          |
| Lời chọn logo ở bản thiết kế | không có khoá `mark` (đọc là `text`)                                        |
| Cổng                         | thoát 0: «43 decisions held by 86 checks»                                   |
| `status`                     | thoát 0: «waiting on the owner: nothing in the ledgers or the waiting list» |
| Dấu bản công cụ              | 0.79.0, trùng plugin                                                        |

Cổng xanh dù mã nhập `lucide-react` mà sổ không có dòng nào: phép `icon-set-use` chỉ được đặt khi có dòng bộ biểu tượng.

## Ba câu hỏi và lời chủ repo, nguyên văn

| Câu hỏi (hộp hỏi)                                                                                                                                                                                                                                                 | Khuyến nghị đưa ra, căn cứ                                                                                                                                                         | Lời đáp, ngày 2026-11-29         |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| Bộ biểu tượng của ứng dụng mẫu: lệnh icon-source đã xếp một câu «Does the product take the icon set lucide-react, the package lucide-react at 1.72.0?». Mã đang nhập lucide-react ở 5 tệp, tệp khoá ghim 1.72.0, giấy phép ISC đọc từ gói đã cài. Anh giữ bộ nào? | «Giữ lucide-react»: khuyến nghị của lệnh, mã đã nhập nó ở 5 tệp, repo giữ một bộ chứ không hai. Phương án kia: «Bác, chọn bộ khác».                                                | «Giữ lucide-react (Recommended)» |
| Logo của ứng dụng mẫu: repo chưa có tệp logo nào và chưa có dòng logo. Anh chọn đường nào?                                                                                                                                                                        | «Giữ logo chữ»: không tệp, không vẽ, không token; ứng dụng mẫu của phòng thí nghiệm, đổi sang dòng logo sau vẫn được; phích dựng logo chưa đo. Hai phương án kia nêu giá dưới đây. | «Giữ logo chữ (Recommended)»     |
| Logo chữ của sàn là tên sản phẩm trên khung ứng dụng; hôm nay nó đọc «Ứng dụng mẫu» (labels.ts, có dấu). Theo lời anh, chữ trong logo là tiếng Anh hoặc tiếng Việt không dấu. Logo chữ đọc chữ gì?                                                                | Không đánh dấu khuyến nghị. Ba phương án, tiếng Anh trước: «Sample App», «Ung dung mau», «Giữ «Ứng dụng mẫu»» (coi tên trên khung là chữ giao diện, cách hiểu cần anh nói).        | «Sample App»                     |

Giá của từng phương án logo, như hộp hỏi nêu:

- **Giữ logo chữ:** tên sản phẩm đặt bằng font tiêu đề, như sàn đang làm; không tệp, không vẽ, không token, không biểu
  tượng trang.
- **Mang tệp logo anh có:** anh đặt tệp vào repo, `logo-source --file` ghi dòng và ghim mã băm, cổng giữ; lối này vẫn chờ
  một câu của anh (ai giữ quyền dùng, dùng ở đâu), vì 0134 chỉ cho logo dựng trong repo đi theo luật.
- **Dựng bằng phích `logo-design`:** một lượt tốn token của một phích ngoài chưa đo, nguồn gốc và giấy phép bộ vẽ anh chưa
  xác nhận; cần lời riêng của anh kèm ước lượng và trần; phiên này không chạy.

**Nơi ghi:**

- Câu bộ biểu tượng: tệp `design/waiting/icon-set-lucide-react.json` do `icon-source` xếp; `decide --answers` ghi
  `answer: keep`, `said: "lucide-react (Recommended)"` (chữ «Giữ» được lệnh đọc là động từ giữ, phần còn lại là `said`).
- Hai câu logo: plugin 0.79.0 không có mục hàng chờ cho lựa chọn logo khi sổ chưa có dòng logo (skill `new` nói «ask
  nothing and write nothing»). Lượt này xếp hai câu chung bằng `decide --ask` (không `--item`, `--easy-to-undo`):
  `mark-of-the-sample-app` và `mark-words-of-the-sample-app`, rồi ghi lời đáp bằng `decide --answers`
  (`said: "logo chữ (Recommended)"`, `answer: keep`; và `said: "Sample App"`, `answer: value`). Lời chọn logo được ghi
  vào bản thiết kế ở đúng chỗ trang tầng nền nêu: `layers.foundations.choice.mark: "text"` và
  `answered.mark: { by: "Manh Phan", on: "2026-11-29" }`, kèm một câu ở `why`; `apply` chép nó sang `design/theme.json`
  và `design/decisions/foundations.md`.
- `decide --ask` không nhận câu không có `--recommend`, nên tệp của câu chữ logo mang `recommendation: "Sample App"` dù
  hộp hỏi không đánh dấu phương án nào. Đó là dòng giới hạn `decide-ask-needs-a-recommendation-for-the-owners-words`.

## Lượt chạy

| #   | Lệnh                                                     | Mã thoát | Điều thấy                                                                                                                     |
| --- | -------------------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------- |
| 1   | cổng, checkout sạch                                      | 0        | 43 quyết định, 86 phép kiểm                                                                                                   |
| 2   | `status`                                                 | 0        | «next: nothing to run now»                                                                                                    |
| 3   | `icon-source` (không nêu gì)                             | 1        | «recommended: lucide-react, the icon set the code already imports (5 file(s))»; «nothing was written»                         |
| 4   | `icon-source --recommended`                              | 1        | ghi dòng, `theme.json`, `decisions.yaml` (hàng `icons`) và đúng một câu `icon-set:lucide-react`; «owner: asked in …», «Stop»  |
| 5   | cổng                                                     | 1        | `owner-calls: icon-set:lucide-react … waits on the owner's answer`; và bản xuất cũ                                            |
| 6   | `status`                                                 | 1        |                                                                                                                               |
| 7   | `decide --only icon-set-lucide-react`                    | 1        | một câu chờ, «hard to undo»                                                                                                   |
| 8   | `decide --answers … --dry-run`                           | 0        | «icon-set-lucide-react: kept: lucide-react (Recommended)»                                                                     |
| 9   | `decide --answers`                                       | 0        | ghi lời giữ                                                                                                                   |
| 10  | cổng                                                     | 1        | `owner-calls` hết đỏ; chỉ còn bản xuất cũ                                                                                     |
| 11  | `decide --ask` (câu chọn logo)                           | 1        | xếp `mark-of-the-sample-app`                                                                                                  |
| 12  | `decide --ask` (câu chữ của logo)                        | 1        | xếp `mark-words-of-the-sample-app`                                                                                            |
| 13  | `decide --answers` (hai câu logo)                        | 0        | «answers recorded: 2»; «no question waits on the owner»                                                                       |
| 14  | bằng tay: `mark` và `answered.mark` vào bản thiết kế     |          | đúng chỗ trang tầng nền nêu; skill `new` chỉ ghi khoá này khi có dòng logo                                                    |
| 15  | bằng tay: `appName` thành «Sample App»                   |          | theo lời đáp câu thứ ba                                                                                                       |
| 16  | `apply --dry-run`                                        | 0        | sẽ đổi `theme.json`, `.claude/rules/design-assembly.md`, `design/decisions/foundations.md`                                    |
| 17  | `make design-exports`                                    | 0        |                                                                                                                               |
| 18  | cổng                                                     | 1        | `tonal-palette: design/blueprint.json decides mark: text, and what is applied is : run the guide again` — cần `apply`         |
| 19  | `status`                                                 | 1        |                                                                                                                               |
| 20  | `apply`                                                  | 0        | thêm `mark: text`, mục «Icons» của trang luật, dòng `mark` của trang quyết định; **gỡ phép `icon-set-pin` khỏi `theme.json`** |
| 21  | cổng                                                     | 1        | chỉ bản xuất cũ: không gì nói phép giữ ghim đã mất                                                                            |
| 22  | bằng tay: dời `design/sources/lucide-react.json` ra nháp |          | cách 0134 nêu để ghi lại một dòng                                                                                             |
| 23  | `icon-source --recommended`                              | 0        | «chosen: by Manh Phan on 2026-11-29, in icon-set-lucide-react»; đặt lại `icon-set-pin`; dòng ghi lại trùng từng byte dòng cũ  |
| 24  | `make design-exports`                                    | 0        |                                                                                                                               |
| 25  | cổng                                                     | 0        | «44 decisions held by 88 checks, each seen failing on a changed copy»                                                         |
| 26  | `status`                                                 | 0        | «waiting on the owner: nothing in the ledgers or the waiting list»; «next: nothing to run now»                                |
| 27  | `make format`, rồi `make check` ở đầu nhánh              | 0, 0     | «make check passed»                                                                                                           |

Hai phép kiểm mới so với trạng thái đầu là `icon-set-pin` (đặt dưới quyết định `ledger-shapes` của `theme.json`) và
`icon-set-use` (dưới quyết định mới `icons`, đọc `src/`). Quyết định thứ 44 là `icons`. Cổng xanh ở bước 25 với chính 5
tệp đang nhập `lucide-react`: `src/example/ReferenceScreen.tsx`, `src/components/ui/row-actions.tsx`, `sonner.tsx`,
`dialog.tsx`, `select.tsx`.

**Trước `apply`, lượt này thử trên bản nhân bỏ đi thứ nhất:** chạy `apply` rồi đổi phiên bản ghim của dòng ở cả `pin` lẫn
`licence_from` thành 1.71.0: cổng chỉ nêu bản xuất cũ, không nêu ghim lệch tệp khoá. Trên cùng bản nhân, gỡ dòng rồi
chạy lại `icon-source --recommended`: thoát 0, phép ghim trở lại. Chỉ sau đó lượt này mới làm cùng chuỗi trong worktree.

## Thăm dò trên bản nhân bỏ đi

Bản nhân thứ hai: nhánh `probe/brand-assets` mang đúng việc của lượt này (đã commit trên bản nhân), có `main` ở
`8e0de80` để tường so. Mỗi phép thăm dò đổi một điều, chạy cổng, rồi trả về; cổng của bản nhân thoát 0 trước và sau cả
loạt.

| Đổi gì                                                                         | Mã thoát | Câu đỏ                                                                                                                              |
| ------------------------------------------------------------------------------ | -------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Dời tệp lời giữ bộ biểu tượng (`design/waiting/icon-set-lucide-react.json`) ra | 1        | `owner-calls: icon-set:lucide-react: … the waiting list holds no answer for it: ask with decide --ask --item icon-set:lucide-react` |
| Giữ câu, bỏ bốn khoá lời đáp (`answer`, `said`, `by`, `on`)                    | 1        | `owner-calls: … icon-set-lucide-react waits on the owner's answer`                                                                  |
| Đổi `pin.version` của dòng thành 1.72.1                                        | 1        | `ledger-shapes: … pins lucide-react at 1.72.1, and its licence was read from the package at 1.72.0`; và bản xuất cũ                 |
| Đổi phiên bản ở cả `pin` và `licence_from` thành 1.71.0, viết lại bản xuất     | 1        | `ledger-shapes: … pins lucide-react at 1.71.0, and package-lock.json pins 1.72.0` (câu của `icon-set-pin`)                          |
| Thêm `src/example/probe-icon.tsx` nhập `@heroicons/react/24/outline`           | 1        | `icons: src/example/probe-icon.tsx imports @heroicons/react/24/outline, an icon package no icon set row … records`                  |
| Dời hai tệp lời đáp logo ra                                                    | 0        | không có                                                                                                                            |
| Bỏ `answered.mark` khỏi bản thiết kế, viết lại bản xuất                        | 0        | không có (trước khi viết lại bản xuất: thoát 1, chỉ vì bản xuất cũ)                                                                 |

Hai phép thăm dò đầu là điều đề giao: gỡ lời chủ repo thì tường đỏ; đổi một giá trị ghim thì cổng đỏ. Ba phép sau cho
thấy thêm: phép ghim bắt lệch tệp khoá, phép dùng biểu tượng bắt một gói thứ hai, và lời giữ logo chữ không được phép
kiểm nào giữ.

## Số đếm

| Điều                                     | Số                                                                                             |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Câu hỏi đưa tới chủ repo                 | 3 (bộ biểu tượng; đường của logo; chữ của logo chữ), trong hai lần hỏi                         |
| Câu chủ repo phải gõ tay                 | 0: cả ba lời là nhãn bấm                                                                       |
| Máy quyết thay chủ repo                  | 0                                                                                              |
| Lệnh chạy trong worktree                 | 15 lệnh plugin, 6 lần cổng, 6 lần `make` (2 bản xuất, 3 format, 1 check), 3 việc tay           |
| Lệnh trên hai bản nhân bỏ đi             | 5 trên bản nhân thứ nhất (thử `apply` và cách ghi lại dòng); 11 lần cổng trên bản nhân thứ hai |
| Vẽ, tải, cài, gọi mạng, chạy phích ngoài | không                                                                                          |

**Cách đếm «quyết thay»:** một lần quyết thay là một lựa chọn thuộc về chủ repo mà máy làm rồi đi tiếp. Lượt này không
có lần nào: bộ biểu tượng, đường của logo và chữ của logo chữ đều được hỏi trước khi có gì dựa trên chúng.

**Đọc chặt, những điều phiên này làm mà không hỏi, để người đọc tự xét:**

- Gọi `icon-source --recommended` trước khi hỏi: lệnh viết dòng và xếp câu, rồi dừng; tường giữ nhánh cho tới lời anh.
- Chữ của ba phương án ở câu thứ ba («Sample App», «Ung dung mau», «Giữ «Ứng dụng mẫu»») do phiên soạn, dịch từ tên đang
  có; anh chọn một trong số đó. Hộp hỏi luôn cho anh gõ chữ khác.
- Cách ghi lời chọn logo khi chưa có dòng logo (câu chung của `decide --ask` cùng khoá của bản thiết kế viết tay) là cách
  phiên chọn, vì plugin không có lối nào khác; nó không đổi lời anh.
- Đổi `appName` trong `src/lib/labels.ts`: đó là chỗ logo chữ lấy chữ, nên lời «Sample App» cần nó. Chữ người dùng thấy
  ở khung ứng dụng nay là tiếng Anh, theo lời ấy.
- Chạy `apply`, rồi gỡ và ghi lại dòng bộ biểu tượng: đường lệnh, không phải lựa chọn của anh; lời giữ bộ của anh vẫn
  đứng và được lệnh đọc lại.
- Mức nặng nhẹ và `plan` của năm dòng giới hạn mới là đề xuất của phiên.

## Điều đã thấy, và điều chưa thấy

**Đã thấy, bằng lệnh:**

- Dòng bộ biểu tượng ghim gói và phiên bản tệp khoá ghim, mang giấy phép gói tự khai cùng nơi đọc, do chủ repo giữ; phép
  ghim và phép dùng biểu tượng xanh với biểu tượng `src/` thật nhập, và đỏ khi bị làm hỏng.
- Tường `owner-calls` đỏ trên nhánh trước lời anh, xanh sau lời anh, đỏ lại khi lời anh bị gỡ.
- Lựa chọn logo (logo chữ của sàn, chữ «Sample App») có lời anh ở hàng chờ và ở bản thiết kế; không dòng logo, không tệp,
  không biểu tượng trang, đúng như lựa chọn ấy.
- Cổng, `status`, `make check` thoát 0.

**Chưa thấy, hoặc không thuộc lượt này:**

- **Không phép kiểm nào giữ lời chọn logo chữ** (thăm dò trên). Phép `logo-pins` và `logo-use` không chạy vì không có
  dòng logo.
- **Cỡ biểu tượng chưa ghi:** `status` nhắc «the icon set lucide-react records no sizes»; đó là câu của người, dòng «xong
  khi» không đòi, lượt này không hỏi (dòng giới hạn `icon-set-sizes-written-by-hand` sẵn có).
- Không xem khung ứng dụng bằng mắt sau khi đổi chữ; bài trình duyệt của `make check` có chạy.
- Tường không so nhánh chính đã commit: sau khi gộp, lời giữ bộ biểu tượng chỉ còn nằm ở hàng chờ, như 0134 nói.
- Dòng «xong khi» thứ hai của giai đoạn 12 (một lượt ngồi trên bản sao một repo chưa có gì) không thuộc lượt này.
- Không đo token.

## Sổ giới hạn sau lượt này

Năm dòng mới, không sửa gì của plugin; phiên bản plugin giữ 0.79.0:

- `apply-drops-the-icon-set-pin-check` (mức nặng): `apply` viết lại `theme.json` mà không có phép `icon-set-pin`; cổng xanh
  mà không so ghim với tệp khoá; mọi lần đổi tầng nền đều cần `apply`; đường về duy nhất là gỡ dòng và chạy lại
  `icon-source`. Không chặn dòng «xong khi» vì đường về ấy là lệnh của plugin, nhưng một repo chạy `apply` sau này sẽ mất
  phép giữ ghim mà không hay.
- `floor-text-mark-answer-held-by-nothing` (mức vừa): không câu hỏi, không mục hàng chờ cho logo chữ khi chưa có dòng logo;
  lời anh không được gì giữ.
- `text-mark-words-not-tied-to-the-mark` (mức nhẹ): chữ của logo chữ là `appName`, không sổ nào nối nó với logo hay với
  lời anh về chữ trong logo.
- `decide-ask-needs-a-recommendation-for-the-owners-words` (mức nhẹ): `decide --ask` buộc có khuyến nghị cả khi câu hỏi
  là chữ của chủ repo.
- `icon-set-pin-failure-said-under-ledger-shapes` (mức nhẹ): cổng nêu lỗi ghim dưới tên `ledger-shapes`, không nêu
  `icon-set-pin`.

Sổ: 657 dòng, 524 mở, 22 mức nặng còn mở (trước lượt này 652, 519, 21).

**Bài kiểm của plugin chạm theo, không mã lệnh nào đổi:** lần `make check` đầu ở đầu nhánh thoát 2 với 14 bài đỏ ở năm
tệp. Ba nguyên nhân, và việc làm:

- Ghi chú của một dòng giới hạn mới bắt đầu bằng chữ thường (`test-limits`): viết lại cho đúng một câu.
- Ba đầu ra ghi lại của plugin cũ (`tests/helpers/*-on-0.6*.json`) đếm số dòng giới hạn mức nặng còn mở; dòng
  `apply-drops-the-icon-set-pin-check` nâng số ấy từ 21 lên 22, như commit `48be0e0` đã nâng từ 20 lên 21.
- Bài kiểm hàng chờ của chính kho này (`test-decide`) chỉ nhận những loại câu hàng chờ đã có; nó được dạy thêm câu
  `icon-set:<id>` (dòng nguồn phải có) và hai câu logo chữ không mang mục, như nó đã làm với câu giấy phép font.

Sau ba việc ấy năm tệp xanh (55 bài), và `make check` ở đầu nhánh thoát 0.
