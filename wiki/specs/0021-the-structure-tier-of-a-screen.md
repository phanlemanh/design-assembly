---
type: spec
title: Tầng cấu trúc của màn — mỗi đối tượng, mỗi việc ở bề mặt nào, chế độ nào, khuôn nào; một sổ, một phép kiểm và một lệnh đọc cho vòng thi công
status: approved
tier: 1
links:
  - wiki/decisions/0140-the-next-plan-stages-14-15-and-16.md
  - wiki/specs/0002-meta-layer-for-many-repositories.md
  - wiki/specs/0003-screens-join-the-domain-model.md
  - wiki/specs/0013-the-two-neighbours-call-and-read.md
  - wiki/specs/0020-the-plugin-reads-a-saved-design-file-itself.md
sources:
  - docs/plan/plan.json
  - docs/trials/how-outside-standards-settle-screen-structure.md
  - plugins/design-assembly/references/standard-decisions.json
  - plugins/design-assembly/references/brief-slots.json
  - plugins/design-assembly/references/contract.md
  - plugins/design-assembly/references/limits.json
  - plugins/design-assembly/scripts/audit.mjs
  - plugins/design-assembly/templates/tools/design-assembly/screen-actions.mjs
  - plugins/design-assembly/templates/tools/design-assembly/screen-facts.mjs
  - "Repo Standards, docs/three-repo-boundaries.md ở commit 79c0dcc (PR 95 của kho ấy), mục «Nguồn đối tượng × việc: soát ngày 2026-11-30»; chỉ đọc"
  - "onehub-inventory, nhánh origin/claude/happy-dewdney-916dba ở commit 69ed5d68 (2026-11-30), thư mục _acceptance/khuon-tao-moi-va-luat-truong/ (contract.md, design.md, decisions.jsonl, gap-probe.md); bản nháp chưa gộp; chỉ đọc"
  - "chủ repo, 2026-11-30, gõ ở phiên điều phối: «Mở mục 16.0»"
  - "chủ repo, 2026-11-30, gõ ở phiên điều phối: «Xem 0021 trước», rồi «Nhận cả mười một», đáp câu «Anh nhận cả mười một khuyến nghị, hay đổi câu nào?»"
---

# 0021 Tầng cấu trúc của màn

Máy viết ngày 2026-11-30 theo lời chủ repo («Mở mục 16.0»). **Chủ repo duyệt cùng ngày («Nhận cả mười một»):** cả mười một câu hỏi mở nhận theo khuyến nghị; lời đáp ghi dưới từng câu. Lời duyệt không mở lát nào: mở từng lát là một lời riêng. Chưa gì được dựng.

Đề bài này là mục 16.0 của kế hoạch (`docs/plan/plan.json`, giai đoạn 16, nay đang mở). Nó không mở lát nào và không đổi
kế hoạch: mục 16.0 vẫn «chưa làm» cho tới khi chủ repo duyệt. Phần của hai kho láng giềng ở đây là đề xuất cho chính kho
ấy quyết; kho này không ghi gì ở đó.

## Intent

Plugin giữ vật liệu của một màn (token, linh kiện, hành vi, loại trang) mà không giữ cách ghép chúng: không chỗ nào nói
đối tượng nào, việc nào (xem, tạo, thêm, sửa, gỡ) diễn ra ở bề mặt nào (trang, ngăn bên, hộp thoại, tại chỗ, từng bước),
ở chế độ nào (đọc, sửa, bản nháp), dựng trên khuôn nào. Người dựng một luồng «tạo mới» vì thế phải đoán, mọi cổng vẫn xanh,
và audit vẫn chấm đủ lõi. Ở repo đang dùng plugin, chính lát mẫu cho luồng ấy (VP10-4, mục «Đối chiếu» ở dưới) kê 22 dòng
lỗi lọt phải đóng.

Đề bài này đưa tầng ấy vào plugin, theo đúng định nghĩa «tận gốc» của trang ghi lượt đọc: trên bất kỳ repo nào dùng bộ
công cụ, việc «tạo mới một đối tượng» chỉ có hai kết cục. Đã có quyết định thì dựng mà không phải đoán. Chưa có thì cổng
đỏ trước khi dựng, và câu hỏi tới chủ repo đúng một lần. Kết cục thứ ba, tự đoán rồi mọi cổng vẫn xanh, không còn xảy ra.

### Hôm nay đứng ở đâu

- **Thước đo khép kín.** [`references/standard-decisions.json`](../../plugins/design-assembly/references/standard-decisions.json)
  có 80 quyết định rút từ bốn nguồn (`reference-ledger`, `component-audit`, `repo-standards-floor`, `design-assembly`),
  cả bốn nội bộ. Audit gọi một quyết định là lõi khi thấy ở từ hai nguồn trở lên
  ([`scripts/audit.mjs`](../../plugins/design-assembly/scripts/audit.mjs), dòng 414). Không chuẩn bên ngoài nào là
  nguồn, nên điều các nguồn ấy chưa quyết không thể có trong 80, và audit chấm đủ lõi khi tầng cấu trúc trống.
  `primary-task` và `information-order` là phán đoán, không có phép kiểm.
- **Plugin đã biết thao tác nào thuộc đối tượng nào.** Phép `screen-actions`
  ([đề bài 0003](0003-screens-join-the-domain-model.md);
  [`screen-actions.mjs`](../../plugins/design-assembly/templates/tools/design-assembly/screen-actions.mjs)) đọc `entity`,
  `kind` và `lifecycle` của mô hình nghiệp vụ và nối mỗi thao tác với màn mang nó. Khi repo không có
  `ontology/actions.yaml`, nó báo «nothing is joined». Phần chưa có là bề mặt, chế độ và khuôn của từng việc.
- **Vòng thi công đã đọc sổ màn.** Từ bản 3.2.0 của kit, ở bước soạn trước cổng phạm vi, kit gọi lệnh đọc màn của plugin
  ([`screen-facts.mjs`](../../plugins/design-assembly/templates/tools/design-assembly/screen-facts.mjs)), điền bảng trạng
  thái rồi so với sổ màn; lệnh đọc lỗi thì ghi một dòng lên thẻ, không dừng vòng (trang ghi lượt đọc, mục «Sửa sau lượt
  soát của vòng thi công»). Đường dẫn lệnh ấy ghi cứng ở phía kit, không có hợp đồng mối nối.
- **Khuôn chỉ có đơn vị cả trang.** Phép `page-layouts` nhận mỗi màn vào đúng một họ theo tệp của trang; nó không đọc chỗ
  trống có tên của khuôn, không có chế độ, không có một phần của màn (như ngăn hồ sơ cạnh danh sách). Giới hạn
  `decision-sheet-free-layout-not-read` đang mở.
- **Tờ giao việc không hỏi bố cục, và không tới mọi repo.**
  [`references/brief-slots.json`](../../plugins/design-assembly/references/brief-slots.json) có 12 ô (`kind`, `shows`,
  `actions`, `states`, `components`, `words`, `rules`, `principles`, `widths-and-checks`, `model-changes`, `navigation`,
  `touched-screens`), không ô nào về bề mặt, chế độ hay chỗ trống. Lời dặn «chạy brief trước khi dựng» chỉ được ghi khi
  plugin giữ sổ màn (`scripts/apply.mjs`, điều kiện `held("screen-ledger")`).
- **Lỗi lọt không buộc được đóng** (giới hạn `escapes-ledger-unenforced`), và bức tường `owner-calls` hỏi «họ màn mới»
  lần hai sau khi chủ repo đã đáp ở cổng phạm vi.
- **Điều kiện mở chưa đạt.** Năm mục gác lại của nhóm «Bố cục trong màn và lỗi lọt» chờ «Sau lát Tạo mới»: một repo đang
  dùng plugin gộp lát mẫu. Lát ấy (VP10-4) chưa gộp khi chủ repo mở mục này ngày 2026-11-30.

### Ba kho, mỗi kho một phần

Vai ba kho đã chốt ở đề bài [0002](0002-meta-layer-for-many-repositories.md) và
[0013](0013-the-two-neighbours-call-and-read.md): plugin là bên duy nhất ghi bộ sổ thiết kế; Repo Standards đặt repo và
mô hình nghiệp vụ; vòng thi công chỉ đọc. Chiều đọc đi một hướng: vòng thi công đọc hai kho kia, không ai đọc vòng thi
công.

| Kho                 | Phần ở giai đoạn này                                                                                                                                                              | Không làm                                                               |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Plugin (kho này)    | sổ tầng cấu trúc; phép kiểm «đã phủ chưa»; lệnh đọc cho vòng thi công; lệnh ghi câu trả lời; trang khuôn máy đọc; quyết định chuẩn mới; ô bố cục của tờ giao việc; audit; lỗi lọt | không chạy cổng của vòng; không quyết bề mặt thay chủ repo              |
| Repo Standards      | nguồn «đối tượng × việc» (bảng thao tác) có mặt ở repo có màn; hợp đồng mối nối cho các khoá plugin đọc ở mô hình; trạng thái của bản ghi                                         | bề mặt, chế độ, khuôn, chữ nút, luật biểu mẫu (kho ấy ghi «Không mang») |
| Vòng thi công (kit) | một câu hỏi trên thẻ cổng đã có, ở hai thời điểm: lúc cắt hàng việc và ở cổng phạm vi; gọi lệnh đọc của plugin; gọi lệnh ghi của plugin để câu trả lời vào sổ thiết kế            | không ghi sổ thiết kế; không thêm lượt gọi mới                          |
| Repo sản phẩm       | dữ liệu và ca mẫu: gộp lát mẫu, điền sổ cho từng đối tượng (phần chủ repo quyết), nâng bản công cụ                                                                                | không tự vá công cụ tại chỗ                                             |

**Repo Standards đã có gì** (trang ranh giới ba kho của kho ấy ở `79c0dcc`, mục «Nguồn đối tượng × việc: soát ngày
2026-11-30»): bảng thao tác `ontology/actions.yaml` với `entity`, `kind` (`create`, `query`, `update`, `delete`,
`command`), `roles`, `own`, `output`; phép kiểm bốn việc buộc mỗi thực thể có tạo, xem, sửa, gỡ hay một dòng dưới
`lifecycle:` (`later`, `never`, `via`); «tạo» trên thực thể tách khỏi «thêm» cái đã có (`attach`, cùng `detach`,
`reassign`) trên quan hệ; loại trang `flow` của wiki.

**Giai đoạn này cần ở Repo Standards ba điều**, đúng ba đề xuất đầu của mục «Nên mang thêm» của kho ấy, cả ba chờ chủ
repo quyết ở đó:

1. **Bảng thao tác có mặt ở repo có màn.** Hôm nay mẫu chỉ đặt `ontology/actions.yaml` khi lớp `ai` bật ở bậc `agent`;
   repo có lớp `design` không có tệp ấy, và phép kiểm bốn việc im lặng. Thiếu nó, sổ tầng cấu trúc không có gì để suy.
2. **Hợp đồng mối nối cho mô hình nghiệp vụ**, ghim đúng các khoá plugin đọc: ở `ontology/actions.yaml` là `name`,
   `entity`, `kind`, `roles`, `scope` (thay cho `roles`; kho ấy mới định nghĩa một nửa), `status` (`planned`; kho ấy
   chưa định nghĩa); ở `ontology/roles.yaml` là `name`, `inherits`; ở `ontology/entities/*` là `lifecycle` (gồm `via` và
   ô `query`) và `display` trên thuộc tính (chưa định nghĩa). Kèm bài kiểm ghim chúng, như `tests/seams.sh` của kho ấy
   đã làm cho các mối nối khác.
3. **Trạng thái của bản ghi** (khoá `states`, cùng bước chuyển): nền cho chế độ bản nháp và cho nút đổi theo trạng thái.

Đề xuất 4 của kho ấy (phần con lưu cùng cha; việc ngoài bốn việc) là nền cho ứng viên 5 ở dưới; đề xuất 5 (một bộ kiểm cho
repo sản phẩm) không chặn giai đoạn này.

**Phần của vòng thi công** là nối thêm một lệnh đọc vào khe đã có, đứng sau khi plugin có sổ và lệnh đọc. Bề mặt chưa có
quyết định thì thành **một câu hỏi trên thẻ cổng đã có**, không thành một lượt gọi mới (kit có trần số lượt gọi mỗi
vòng). Hai thời điểm: lúc cắt hàng việc (ca bốn hàng cùng thêm giao diện vào một màn chưa có khuôn lộ ở đây) và ở cổng
phạm vi. Khi cần khuôn mới, ứng viên bày ngay trước cổng. Câu trả lời của chủ repo được **lệnh của plugin ghi vào sổ
thiết kế** ngay trong vòng; plugin không đọc sổ của vòng thi công.

### Sổ tầng cấu trúc: hình đề xuất

Một sổ mới của hợp đồng, `structure`, mỗi dòng một cặp đối tượng × việc. Hình dưới là đề xuất; các cột bề mặt và chế độ
là lời chủ repo (câu hỏi 2), và hợp đồng chỉ đổi sau lời duyệt.

| Khoá      | Nghĩa                                                                                        | Ví dụ               |
| --------- | -------------------------------------------------------------------------------------------- | ------------------- |
| `entity`  | tên thực thể, như ở mô hình nghiệp vụ                                                        | `listing`           |
| `task`    | `view`, `create`, `attach`, `edit`, `remove`, hay tên một việc riêng (`command`)             | `create`            |
| `actions` | tên các thao tác của bảng thao tác mà dòng này phủ (máy điền từ `screen-actions`)            | `createListing`     |
| `surface` | `page`, `panel`, `dialog`, `inline`, `steps`, hay `in-parent` (phần con sửa trong hồ sơ cha) | `panel`             |
| `mode`    | `read`, `edit`, `draft`                                                                      | `draft`             |
| `screen`  | id màn ở sổ màn mang bề mặt ấy                                                               | `inventory`         |
| `pattern` | khuôn (`design/patterns/<tên>.md`), và chỗ trống nếu chỉ một phần của khuôn                  | `ho-so-can`         |
| `then`    | điểm đến sau khi xong (ứng viên 4): `same-surface-read`, `back`, `next-step`                 | `same-surface-read` |
| `save`    | cách lưu (ứng viên 2): `whole`, `part`, `with-parent`                                        | `whole`             |
| `decided` | nguồn và ngày của lời quyết (lời chủ repo nguyên văn, hay id dòng của cổng)                  | `«…», 2026-11-29`   |

Kind của bảng thao tác chuyển sang việc như sau: `create` → `create`, `query` → `view`, `update` → `edit`, `delete` →
`remove`, `command` → tên riêng; `attach` trên quan hệ → `attach`. Một dòng `lifecycle: never` hay `later` của thực thể
thì việc ấy không cần dòng; `via` thì dòng của phần con mặc định `surface: in-parent`.

### Lệnh đọc cho vòng thi công, và lệnh ghi câu trả lời

**Đọc** (đề xuất tên): `node tools/design-assembly/structure-facts.mjs [--screens ID,...] [--entities NAME,...]
[--actions NAME,...] [--keys …] [--json] [--target DIR]`, cùng dáng với `screen-facts.mjs` mà kit đã gọi. Với mỗi cặp
đối tượng × việc mà hàng việc chạm (nhận theo màn, theo thực thể hay theo thao tác), nó trả: `entity`, `task`, `actions`,
và hoặc dòng đã quyết (`surface`, `mode`, `screen`, `pattern`, `then`, `save`, `decided`), hoặc `undecided` kèm **câu
hỏi viết sẵn cho thẻ cổng** và các ứng viên (khuôn đã có ở repo, bề mặt các đối tượng cùng loại đã dùng). Nó chỉ đọc;
thoát 0 cả khi có dòng chưa quyết (cổng của kit tự quyết cách trình), và khác 0 chỉ khi không đọc được. Khi repo không
có nguồn đối tượng × việc, nó nói đúng điều ấy một lần, không im.

**Ghi** (đề xuất tên): `node tools/design-assembly/structure-record.mjs --entity NAME --task TASK --surface … --mode …
[--pattern …] [--then …] [--save …] --said "<lời chủ repo nguyên văn>"`. Kit gọi nó sau khi chủ repo đáp trên thẻ; nó ghi
một dòng vào sổ thiết kế qua bộ ghi của plugin, từ chối giá trị ngoài danh sách đã duyệt, và không ghi khi thiếu lời.
Đây là lối duy nhất để lời ở cổng vào sổ, nên luật «mỗi sổ một bên ghi» đứng nguyên.

Cả hai lệnh đi kèm **một hợp đồng mối nối** ở `references/contract.md` (đường dẫn, tham số, hình JSON, bản) và một bài
kiểm ghim hình ấy, để kit không phải ghi cứng đường dẫn như với `screen-facts.mjs` hôm nay.

### Tám ứng viên: khuyến nghị từng điều

Trang ghi lượt đọc nêu tám chỗ thiếu khi đặt 80 quyết định chuẩn cạnh các chuẩn bên ngoài; chủ repo nhận hay gạt từng
điều (câu hỏi 1). Chỗ trống, chế độ của khuôn và luật xếp ô nhập không nằm trong tám; chúng là mục gác lại thứ nhất của
nhóm và đã thuộc mục 16.3.

| #   | Chỗ thiếu (chuẩn nêu)                                                          | Khuyến nghị                                                                                                                                                                                                                                                                     | Vào mục    |
| --- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| 1   | Kiến trúc thông tin: đối tượng × việc → bề mặt, chế độ (SAP Fiori, OOUX, NN/g) | **Nhận.** Là lõi của giai đoạn: sổ, phép kiểm «đã phủ chưa», lệnh đọc. Dòng «xong khi» thứ ba nói đúng điều này.                                                                                                                                                                | 16.1, 16.2 |
| 2   | Cách lưu và bản nháp (SAP Fiori, Shopify)                                      | **Nhận một phần.** Nhận: mỗi đối tượng một cách lưu (cột `save`); bản nháp là một chế độ của khuôn, không phải khuôn riêng; rời bề mặt khi chưa lưu thì hỏi. Để sau: hai người cùng sửa và khoá, vì cần trạng thái của bản ghi (Repo Standards, điều 3) và chưa repo nào có ca. | 16.2, 16.3 |
| 3   | Ngữ pháp tên nút theo việc (SAP Fiori, Carbon)                                 | **Nhận.** Một quyết định chuẩn: nút mở và nút chốt của tạo, thêm, sửa lấy động từ của việc; phép kiểm đọc dòng của sổ cấu trúc và sổ chữ (`design/terms.json`), đỏ khi nút của một việc dùng động từ của việc khác.                                                             | 16.3       |
| 4   | Luồng qua nhiều màn và điểm đến sau khi xong (GOV.UK)                          | **Nhận một phần.** Nhận điểm đến sau khi xong (cột `then`), vì lát mẫu đã quyết nó bằng tay. Để sau luồng nhiều trang có danh sách việc và trang soát lại: chưa repo nào có ca để đo.                                                                                           | 16.2       |
| 5   | Đối tượng lồng nhau (SAP Fiori)                                                | **Nhận một phần.** Bề mặt `in-parent` và cách lưu `with-parent` là giá trị của sổ; phép kiểm cho chúng chờ Repo Standards đề xuất 4 (phần con lưu cùng cha). Trước đó, dòng ghi được nhưng phép kiểm là phán đoán, có dòng giới hạn.                                            | 16.2       |
| 6   | Luật biểu mẫu ngoài chuyện xếp ô (Carbon, Atlassian, GOV.UK)                   | **Nhận.** Lúc báo lỗi, chỗ đặt nút theo chỗ chứa, không khoá nút gửi, đánh dấu ô không bắt buộc: quyết định chuẩn kèm phép kiểm trình duyệt. Luật trường T1–T10 của lát mẫu là ca đầu.                                                                                          | 16.3       |
| 7   | Đường về (Shopify)                                                             | **Nhận.** Một quyết định chuẩn: mỗi bề mặt không phải danh sách có lối đóng hay quay lại thấy được; phép kiểm trình duyệt rẻ.                                                                                                                                                   | 16.3       |
| 8   | Dễ học: trợ giúp, gợi ý, lần đầu dùng (ISO 9241-110)                           | **Gạt khỏi giai đoạn này, ghi vào phần gác lại.** Nguồn duy nhất là bản tóm thứ cấp của một tiêu chuẩn chưa đọc được ở trang gốc; không chuẩn nào đã đọc cho một luật kiểm được; không dòng «xong khi» nào cần nó.                                                              | gác lại    |

### Đối chiếu với lát mẫu VP10-4 (bản nháp ở 69ed5d68)

Đọc ngày 2026-11-30 ở nhánh `origin/claude/happy-dewdney-916dba` của onehub-inventory, commit `69ed5d68`, thư mục
`_acceptance/khuon-tao-moi-va-luat-truong/`. **Hồ sơ ở trạng thái `draft`, chưa gộp, chưa qua cổng phạm vi, và có thể
đổi**; một lượt phản biện của chính nó (`gap-probe.md`) còn hai điều P0 và ba điều P1. Không gì ở dưới là sự thật của
nhánh chính kho ấy.

Lát ấy quyết bằng tay đúng những điều sổ tầng cấu trúc sẽ giữ:

| Lát mẫu quyết (nơi ghi)                                                                                                                         | Ở giai đoạn này thành                                                                                     |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Tạo một căn trong ngăn hồ sơ, ở dạng bản nháp («lối A», `design.md`; `decisions.jsonl`)                                                         | một dòng của sổ: `listing` × `create` → `panel`, `draft`, khuôn `ho-so-can` (16.2)                        |
| Bản nháp là một trạng thái của khuôn hồ sơ căn (đọc · sửa · bản nháp), không phải khuôn riêng                                                   | cột `mode`; chế độ của khuôn máy đọc (16.3); ứng viên 2                                                   |
| Phần máy đọc của `design/patterns/ho-so-can.md` khai ba trạng thái và mọi khe, với chỗ, tệp và hàng điền (AC-1)                                 | trang khuôn có chỗ trống và chế độ máy đọc, phép `page-layouts` đọc nó (16.3)                             |
| Lưu xong, cùng ngăn chuyển sang hồ sơ đọc; tóm tắt đứng yên (AC-3)                                                                              | cột `then: same-surface-read`; ứng viên 4                                                                 |
| Bản nháp đã gõ mà đóng thì hỏi «Bỏ bản nháp này?» (AC-2)                                                                                        | quyết định chuẩn về rời bề mặt khi chưa lưu; ứng viên 2                                                   |
| Mười luật trường T1–T10 ở `design/behaviors.md` mục «Trường»: nhãn trái trong ngăn, nhãn trên trong hộp, không dấu sao, lỗi dưới ô (AC-5, AC-6) | luật biểu mẫu theo chỗ chứa thành quyết định chuẩn (16.3); ứng viên 6                                     |
| Sửa đi qua hộp «Sửa» (3g, 3h); sửa tại chỗ trong ngăn để sau                                                                                    | dòng `listing` × `edit` → `dialog` khác dòng `create` → `panel`: sổ cho thấy hai bề mặt của một đối tượng |
| Bảng «Bảng thao tác của bản nháp» (Thêm, Xem, Sửa, Xoá / Gỡ, Việc riêng), viết tay                                                              | dòng do `structure-facts` dựng từ bảng thao tác và sổ cấu trúc                                            |
| Nút «+ Tạo» chung trên App Shell và «Thêm căn» trong ⌘K, chưa hàng nào nhận                                                                     | lối vào của việc tạo: ngoài các cột đề xuất; câu hỏi 9                                                    |
| Sổ lỗi lọt `design/escapes.md`, mỗi dòng đóng bằng tên một bài đỏ được (AC-8)                                                                   | ba cách đóng một lỗi lọt, cổng đỏ khi thiếu (16.5)                                                        |

Điều lát ấy cho thấy thêm: repo ấy giữ đối tượng × việc trong khối `vong_doi` riêng (bốn ô `them`, `xem`, `sua`, `go` và
`rieng`), không dùng `lifecycle` của Repo Standards, và khai `scope` theo vai thay cho `roles`. Sổ tầng cấu trúc vì thế
phải đọc được repo ấy qua bảng khoá, như `screen-facts.mjs` đã đọc sổ màn «viết khoá theo cách riêng» (câu hỏi 5). Luật
trường T1 của lát ấy (nhãn trái trong ngăn) khác Carbon và Atlassian (nhãn trên): quyết định chuẩn phải cho chọn theo chỗ
chứa, không ép một hướng.

### Không làm trong đề bài này

- Không viết gì ở Repo Standards, vòng thi công hay repo sản phẩm; ba điều cần ở Repo Standards và câu hỏi trên thẻ cổng
  của kit là đề xuất cho chính kho ấy.
- Không quyết bề mặt cho đối tượng nào của repo nào: đó là lời chủ repo, qua câu hỏi trên thẻ hay qua lệnh ghi.
- Không đặt ngưỡng số ô mặc định cho hộp thoại hay ngăn (câu hỏi 7).
- Không đổi `primary-task` và `information-order`: chúng vẫn là phán đoán.

## Acceptance criteria

Mỗi dòng chứng bằng một lệnh hay một bản ghi lượt thử. Mỗi lát, bài kiểm được thấy đỏ trước khi có mã.

Mục 16.1 — chuẩn bên ngoài thành nguồn; audit tính tầng cấu trúc:

1. `references/standard-decisions.json` có nguồn bên ngoài, mỗi nguồn với địa chỉ và ngày đọc lấy từ trang ghi lượt đọc;
   mỗi quyết định mới của giai đoạn nêu ít nhất một nguồn bên ngoài. Một bài kiểm đỏ khi một nguồn thiếu địa chỉ hay
   ngày.
2. Luật «lõi khi thấy ở từ hai nguồn» đứng nguyên; một quyết định thấy ở hai chuẩn bên ngoài thành lõi. Bài kiểm của audit
   cho thấy số quyết định lõi trước và sau.
3. Trên một repo mẫu có một thực thể có việc «tạo» mà sổ tầng cấu trúc không có dòng, audit không chấm đủ lõi và gọi tên
   thực thể cùng việc. Trên repo mẫu đã đủ dòng, audit như trước.

Mục 16.2 — sổ tầng cấu trúc, phép kiểm «đã phủ chưa», lệnh đọc và lệnh ghi:

4. `references/contract.md` có sổ `structure`, bản 1, với các khoá chủ repo đã duyệt (câu hỏi 2); bộ đọc sổ chung nhận
   một tệp hay một thư mục như sổ màn.
5. Phép kiểm «đã phủ chưa» đỏ khi một cặp đối tượng × việc mà một màn mang (qua `screen-actions`) không có dòng, hay có dòng
   mà `surface` hoặc `mode` trống; lời đỏ gọi tên thực thể, việc và màn. `lifecycle: never` và `later` miễn; `via` mặc
   định `in-parent`.
6. Trên repo có màn mà không có nguồn đối tượng × việc, phép kiểm không xanh lặng: nó nói một lần «không có nguồn đối
   tượng × việc», đọc những dòng chủ repo khai tay ở sổ, và audit tính repo ấy chưa phủ.
7. `structure-facts.mjs --json` trả hình đã ghi ở hợp đồng mối nối; một bài kiểm ghim hình ấy bằng tệp mẫu. Dòng chưa quyết
   mang câu hỏi viết sẵn và ứng viên. Lệnh thoát 0 khi có dòng chưa quyết, khác 0 chỉ khi không đọc được.
8. `structure-record.mjs` ghi đúng một dòng, giữ lời chủ repo nguyên văn và ngày, từ chối giá trị ngoài danh sách đã duyệt
   và lời trống. Chạy lại `structure-facts.mjs` sau đó trả dòng đã quyết: câu hỏi không lặp.
9. Với bảng khoá (`--keys`), lệnh đọc đọc được một mô hình viết khoá theo cách riêng; bài kiểm dùng tệp mẫu tự dựng theo
   hình `vong_doi` mà trang ranh giới của Repo Standards tả, không chép tệp của repo sản phẩm.

Mục 16.3 — trang khuôn máy đọc; luật biểu mẫu, cách lưu, tên nút thành quyết định chuẩn:

10. Phần máy đọc của trang khuôn khai chế độ (đọc, sửa, bản nháp) và chỗ trống có tên (chỗ, tệp); phép `page-layouts` đọc
    nó và đỏ khi một phần dựng ngoài chỗ trống, hay khi một dòng sổ cấu trúc trỏ tới chế độ khuôn không khai. Giới hạn
    `decision-sheet-free-layout-not-read` đóng.
11. Mỗi ứng viên chủ repo nhận trong số 2, 3, 5, 6, 7 có một quyết định chuẩn, với một phép kiểm đỏ được hoặc ghi rõ là
    phán đoán kèm một dòng giới hạn. Luật biểu mẫu cho chọn theo chỗ chứa (ngăn, hộp, trang).
12. Chế độ bản nháp và nút đổi theo trạng thái: khi Repo Standards chưa có trạng thái của bản ghi, quyết định vẫn ghi được
    nhưng phép kiểm là phán đoán, có dòng giới hạn nói nó chờ điều 3 của kho ấy.

Mục 16.4 — tờ giao việc có ô bố cục, và tới được mọi repo:

13. `references/brief-slots.json` có ô bố cục đọc dòng sổ cấu trúc của mọi cặp đối tượng × việc hàng việc chạm (bề mặt,
    chế độ, khuôn, chỗ trống, điểm đến); dòng chưa quyết thì tờ ghi câu hỏi cho chủ repo, không đoán.
14. Lời dặn «chạy brief trước khi dựng» được ghi cả ở repo tự giữ sổ màn; bài kiểm của `apply` cho thấy cả hai ca.

Mục 16.5 — lỗi lọt đóng bằng một trong ba cách; «họ màn mới» không hỏi lần hai:

15. Mỗi dòng lỗi lọt về thiết kế đóng bằng tên một phép kiểm đỏ được, id một dòng sổ quyết định, hay một dòng chủ repo
    chấp nhận không giữ; cổng đỏ khi một dòng không có cách nào trong ba. Giới hạn `escapes-ledger-unenforced` đóng.
16. Câu `pattern:NAME` của bức tường `owner-calls` đọc dòng mà `structure-record.mjs` đã ghi ở cổng phạm vi; một bài kiểm
    cho thấy chủ repo đáp một lần thì `make check` không hỏi lại. Plugin không đọc tệp nào của vòng thi công.

Mục 16.6 — lượt thử độc lập:

17. Một bản ghi ở `docs/trials/` của một lượt thử trên đề có màn tạo mới hay sửa: trên repo đã có dòng sổ cấu trúc, tác tử
    độc lập dựng luồng chỉ từ tờ giao việc và khai 0 chỗ phải đoán về bề mặt, chế độ và cách xếp ô nhập; trên repo chưa có
    dòng, cổng đỏ trước khi dựng và câu hỏi tới chủ repo đúng một lần; audit không chấm đủ lõi khi chưa bề mặt nào được
    quyết. Ba điều ấy là ba dòng «xong khi» của giai đoạn.

## Domain impact

Không đổi `ontology/` của kho này. **Đổi hợp đồng sổ:** thêm sổ `structure` và hợp đồng mối nối cho hai lệnh mới; mỗi
thay đổi hợp đồng cần chủ repo duyệt riêng (`needs_owner` của giai đoạn). Quyết định chuẩn thêm mới và nguồn bên ngoài đổi
cách audit chấm lõi, nên một repo đang chấm đủ lõi có thể tụt sau khi nâng bản plugin; lời phát hành phải nói điều ấy.
Ở Repo Standards, ba điều cần đổi hình mô hình nghiệp vụ của các repo nó dựng (bảng thao tác, hợp đồng mối nối, trạng
thái bản ghi): việc của kho ấy, chủ repo quyết ở đó.

## Plan

Bảy mục của giai đoạn 16 giữ nguyên tên trong kế hoạch; đề bài chỉ định tiêu chí. Mỗi lát một PR.

| Mục  | Việc                                                      | Tiêu chí | Cần chủ repo                                         | Phụ thuộc                                                          |
| ---- | --------------------------------------------------------- | -------- | ---------------------------------------------------- | ------------------------------------------------------------------ |
| 16.0 | Đề bài này                                                | —        | duyệt; đáp các câu hỏi mở; nhận hay gạt tám ứng viên | —                                                                  |
| 16.1 | Chuẩn bên ngoài thành nguồn; audit tính tầng cấu trúc     | 1–3      | không                                                | 16.2 cho tiêu chí 3                                                |
| 16.2 | Sổ tầng cấu trúc, phép kiểm, lệnh đọc, lệnh ghi           | 4–9      | quyết cột bề mặt và chế độ; duyệt thay đổi hợp đồng  | Repo Standards điều 1 và 2 cho repo thật; tệp mẫu tự dựng trước đó |
| 16.3 | Khuôn máy đọc; luật biểu mẫu, cách lưu, tên nút, đường về | 10–12    | duyệt thay đổi hợp đồng của trang khuôn              | Repo Standards điều 3 cho phần bản nháp                            |
| 16.4 | Ô bố cục của tờ giao việc; tới mọi repo                   | 13, 14   | không                                                | 16.2                                                               |
| 16.5 | Lỗi lọt ba cách; «họ màn mới» một lần                     | 15, 16   | không                                                | 16.2 (lệnh ghi)                                                    |
| 16.6 | Lượt thử độc lập có màn tạo mới                           | 17       | cho chạy; trần token                                 | 16.1–16.5; kit đã nối lệnh đọc; lát mẫu đã gộp                     |

**Thứ tự với hai kho kia**, theo trang ghi lượt đọc, sửa theo thực tế ngày 2026-11-30: (1) plugin viết đề bài này; (2)
song song, Repo Standards đưa bảng thao tác tới repo có màn và ghi hợp đồng mối nối cho mô hình, repo sản phẩm gộp lát mẫu;
(3) plugin dựng 16.1 đến 16.5; (4) vòng thi công nối câu hỏi trên thẻ cổng vào lệnh đọc và lệnh ghi; (5) repo sản phẩm
nâng bản công cụ, điền sổ, rồi lượt thử 16.6.

- **Xong khi:** ba dòng «xong khi» của giai đoạn 16 trong `docs/plan/plan.json`, chứng bằng tiêu chí 17.

## Test plan

- Mỗi tiêu chí của 16.1 đến 16.5 có bài kiểm của plugin, chạy trên repo mẫu do bài kiểm dựng, không mạng, không tệp của
  repo nào khác; mỗi bài được thấy đỏ trước khi có mã.
- Phép làm hỏng: một cặp đối tượng × việc không dòng; dòng có `surface` trống; giá trị ngoài danh sách; repo không có bảng
  thao tác; mô hình viết khoá theo cách riêng; lời trống ở lệnh ghi; một lỗi lọt không có cách đóng; một phần dựng ngoài
  chỗ trống của khuôn.
- Hợp đồng mối nối của hai lệnh có tệp mẫu ghim hình JSON; đổi hình thì bài đỏ.
- Lượt thử 16.6 theo cách của lượt thử 14: tác tử độc lập, đề chuẩn mới có màn tạo mới hay sửa, bản ghi chỉ có số đếm và
  lời tác tử khai, không chép mã của repo sản phẩm.

## Autonomy tier

Máy tự dựng 16.1, 16.4 và 16.5 sau lời duyệt đề bài và lời mở từng lát. Luôn là lời chủ repo: cột bề mặt và chế độ, mỗi
thay đổi hợp đồng sổ (16.2, 16.3), bề mặt của từng đối tượng ở từng repo, mỗi lượt thử tốn token, mọi việc ở kho khác.

## Open questions

Mỗi câu có một khuyến nghị. Chủ repo đáp ngày 2026-11-30 («Nhận cả mười một»): cả mười một câu nhận theo khuyến nghị.

1. **Nhận hay gạt từng ứng viên trong tám chỗ thiếu?** Khuyến nghị: như bảng «Tám ứng viên»: nhận 1, 3, 6, 7; nhận một
   phần 2, 4, 5 (phần để sau ghi vào phần gác lại); gạt 8 khỏi giai đoạn này, ghi vào phần gác lại.
   Đã nhận, ngày 2026-11-30 («Nhận cả mười một»).

2. **Cột bề mặt và chế độ lấy giá trị nào?** Khuyến nghị: `surface` ∈ {`page`, `panel`, `dialog`, `inline`, `steps`,
   `in-parent`}, `mode` ∈ {`read`, `edit`, `draft`}. Căn cứ: bảng chỗ chứa của SAP Fiori và Carbon, cộng ngăn hồ sơ và
   bản nháp mà lát mẫu đã dùng. Thêm giá trị sau này là một thay đổi hợp đồng.
   Đã nhận, ngày 2026-11-30 («Nhận cả mười một»).

3. **Sổ là một tệp hay một thư mục?** Khuyến nghị: `design/structure.yaml`, bộ đọc nhận cả dạng thư mục như sổ màn
   (`design/screens/`), để repo nhiều đối tượng tách được.
   Đã nhận, ngày 2026-11-30 («Nhận cả mười một»).

4. **Repo có màn mà không có bảng thao tác thì sao?** Khuyến nghị: chủ repo khai dòng tay ở sổ; phép kiểm nói một lần «không
   có nguồn đối tượng × việc» và audit tính repo chưa phủ, cho tới khi Repo Standards đưa bảng thao tác tới repo ấy.
   Đã nhận, ngày 2026-11-30 («Nhận cả mười một»).

5. **Repo dùng hình riêng (khối `vong_doi`, `scope` theo vai) thì sao?** Khuyến nghị: lệnh đọc nhận bảng khoá (`--keys`)
   như `screen-facts.mjs`, để repo ấy dùng được ngay; việc đưa repo ấy về hình chung là đề xuất 3 và 5 của Repo Standards,
   không chặn giai đoạn này.
   Đã nhận, ngày 2026-11-30 («Nhận cả mười một»).

6. **Lệnh ghi riêng hay một cờ của lệnh đọc?** Khuyến nghị: riêng (`structure-record.mjs`). Lệnh đọc giữ lời hứa «chỉ đọc»
   như `screen-facts.mjs`, và lệnh ghi là chỗ duy nhất lời ở cổng vào sổ.
   Đã nhận, ngày 2026-11-30 («Nhận cả mười một»).

7. **Có đặt ngưỡng số ô mặc định (như hộp thoại tới bốn hay tám ô)?** Khuyến nghị: không. SAP Fiori nói tới 8, Carbon bản
   10 nói tới 4, trang biểu mẫu hiện hành của Carbon nói dưới 5: các chuẩn lệch nhau, và lát mẫu chọn ngăn theo lý do khác
   số ô. Quyết định chuẩn nêu các ngưỡng ấy làm gợi ý cho câu hỏi trên thẻ, không làm luật.
   Đã nhận, ngày 2026-11-30 («Nhận cả mười một»).

8. **Giai đoạn mở khi lát mẫu chưa gộp: dựng trên gì?** Khuyến nghị: 16.1 đến 16.5 dựng trên repo mẫu tự dựng; lát mẫu
   chỉ là ca đối chiếu, đọc lại ở commit đã gộp trước khi dùng làm ca của 16.6. Lượt thử 16.6 chờ lát gộp.
   Đã nhận, ngày 2026-11-30 («Nhận cả mười một»).

9. **Lối vào của việc tạo (nút «+ Tạo» chung, bảng lệnh) có thành một cột?** Khuyến nghị: chưa. Lát mẫu để nó sau, và một
   cột không ai điền là một ô trống mới; ghi vào phần gác lại cùng ứng viên 4.
   Đã nhận, ngày 2026-11-30 («Nhận cả mười một»).

10. **Ba điều cần ở Repo Standards đi tới kho ấy bằng gì?** Khuyến nghị: chủ repo mở chúng ở kho ấy theo mục «Nên mang
    thêm» đã có; kho này không viết ở đó, và 16.2 không chờ: nó dựng trên tệp mẫu, chỉ lượt thử trên repo thật cần điều 1
    và 2.
    Đã nhận, ngày 2026-11-30 («Nhận cả mười một»).

11. **Câu hỏi trên thẻ cổng ở hai thời điểm: kit hỏi ở cả hai, hay chỉ lần đầu?** Khuyến nghị: hỏi ở lúc cắt hàng việc nếu
    đã thấy cặp chưa quyết; cổng phạm vi chỉ hỏi những cặp còn chưa quyết, vì lệnh ghi đã ghi câu trả lời lần trước. Cách
    trình trên thẻ là việc của kit.
    Đã nhận, ngày 2026-11-30 («Nhận cả mười một»).

### Chưa kiểm được

- Mã của kit ở bản 3.3.0 (thẻ cổng, trần lượt gọi, ghi chú «bảng bề mặt lúc cắt lượt») chưa đọc ở đây; các điều về kit lấy
  từ trang ghi lượt đọc, nơi ba trong bốn điều ghi theo lời phiên của kho ấy.
- Lát mẫu đọc ở bản nháp `69ed5d68`; bản gộp có thể khác.
- ISO 9241-143 (biểu mẫu) chưa đọc; ngưỡng của Carbon lệch giữa hai trang.
- Chưa rõ kit nhận gọi lệnh ghi của plugin trong vòng (tức chạy một lệnh ghi sổ của kho khác) hay cần một bước ở phiên;
  câu hỏi 11 và đề bài của kit phải chốt.
