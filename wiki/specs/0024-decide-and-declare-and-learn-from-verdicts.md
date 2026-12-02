---
type: spec
title: Học gu, tuân thủ tuyệt đối — điều dễ đổi lại thì tự chọn rồi khai, lời chê thành dòng sổ mức repo, lựa chọn đã khai ghi cạnh lời chấm, và thước đo mới ở dạng đề xuất
status: approved
tier: 1
links:
  - docs/plan/plan.json
  - wiki/decisions/0160-after-the-second-run-obey-what-is-decided-and-learn-taste.md
  - wiki/specs/0022-the-scoreboard-does-the-plugin-stop-the-guessing.md
  - wiki/specs/0023-decide-the-layout-once-per-repository.md
  - docs/trials/stage-22-direction-sheet.md
sources:
  - docs/scoreboard/runs/2026-12-02-second.json
  - docs/scoreboard/definition.json
  - docs/scoreboard/thresholds.json
  - docs/scoreboard/blind-verdicts.md
  - plugins/design-assembly/references/contract.md
  - plugins/design-assembly/references/checks.md
  - plugins/design-assembly/skills/brief/SKILL.md
  - plugins/design-assembly/skills/decide/SKILL.md
  - plugins/design-assembly/skills/review/SKILL.md
  - plugins/design-assembly/scripts/decide.mjs
  - plugins/design-assembly/scripts/brief-sheet.mjs
  - plugins/design-assembly/scripts/brief.mjs
  - plugins/design-assembly/scripts/brief-readers.mjs
  - plugins/design-assembly/scripts/queue.mjs
  - plugins/design-assembly/skills/status/SKILL.md
  - plugins/design-assembly/scripts/apply.mjs
  - plugins/design-assembly/templates/tools/design-assembly/waiting.mjs
---

# 0024 Học gu, tuân thủ tuyệt đối

Máy viết ngày 2026-12-02 theo quyết định
[0160](../decisions/0160-after-the-second-run-obey-what-is-decided-and-learn-taste.md) (mục 22.1 của kế hoạch). **Chủ repo duyệt cùng ngày: «Theo khuyến nghị»**, đáp câu «Đề bài 0024, 10 câu: theo khuyến nghị?» (hai lựa chọn «Theo khuyến nghị» và «Chưa, cần sửa»): cả mười câu hỏi mở theo khuyến nghị, 1a đến 10a. Câu 7a, 8a và 9a là lời cho phép đổi các đoạn của `contract.md` mà chúng nêu (đoạn «Not a ledger: the waiting list» ở hai chỗ; dòng `decisions` của bảng sổ và đoạn `### decisions`) ở mục 22.2 và 22.3; câu 10a giữ nguyên đoạn `### structure`. Lời duyệt không chốt ngưỡng nào của thước đo mới (mục «Thước đo mới» chỉ là đề xuất, chủ repo chốt từng ngưỡng ở mục 22.4, trước khi có số nào), và không mở mục 22.2 hay 22.3 trước: mỗi mục là một phiên chạy theo kế hoạch. Trước lời ấy chủ repo được báo mục 22.1 vượt trần 350 nghìn token mới và cho làm tiếp tới 750 nghìn.

## Intent

Mục tiêu chủ repo nêu ngày 2026-12-02: người xuất hiện ít, đứng ở biên; Claude Code có gu giống người ra quyết định; điều
design system đã quyết thì tuân thủ tuyệt đối. Lượt đo hai
([docs/scoreboard/runs/2026-12-02-second.json](../../docs/scoreboard/runs/2026-12-02-second.json), plugin 0.114.0) cho
thấy plugin hôm nay đi ngược điều ấy ở ba chỗ:

| Điều thấy ở lượt đo hai                                                                                                                                                                                                                                                                                                             | Cơ chế sửa             |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| Người dựng P xếp 13 câu vào `design/waiting/`; 10 câu tự ghi `hard_to_undo: false` và kèm sẵn khuyến nghị (phần lẻ của ô «Tổng», trạng thái chọn sẵn của biểu mẫu…). Ba câu ghi `true` đều về bề mặt và cách bày (`pending-add-surface`, `pending-edit-surface`, `screens-layout-repository`), và không ai đáp chúng trong lượt đo. | Tự chọn rồi khai       |
| Chủ repo nhận «A» ở cả ba màn; A là đối chứng, đối chứng, plugin. Lý do cho các bản B: «Tôi đã có hình dung trong đầu là detail sheet xuống hiện bên phải, nên cách xuất hiện của B ko đúng như ý của tôi». Lời ấy chưa vào sổ nào: lần dựng sau máy vẫn không biết.                                                                | Lời chê thành dòng sổ  |
| Trong 27 quyết định lặng lẽ người soát đếm ở ba màn P (5, 13, 9), 15 chỗ (3, 8, 4) là điều chính người dựng đã khai là «chọn không nguồn»; 10 chỗ là ô cấu trúc không dòng sổ, 2 chỗ người soát thấy thêm. Thước bản 2 phạt điều đã khai như điều giấu, và không ghi lại lời chấm có trùng lựa chọn đã khai hay không.              | Lựa chọn cạnh lời chấm |

Thêm một điều: câu bày màn cho cả repo của giai đoạn 21 (`screens-layout-repository`, item `screens:layout:*`) được hỏi đúng
một lần nhưng không ai đáp trong lượt đo, nên cổng structure-first đỏ ở cả ba bản P và «quyết một lần» chưa được thử thật.

Ba cơ chế nằm trong kỹ năng, lệnh và dòng cổng đã có. Đóng băng tính năng: không kỹ năng, phích hay lệnh mới; một cờ mới
của lệnh đã có (`decide.mjs --chosen`, `--conflict`) không phải lệnh mới. Số của cơ chế theo tờ quyết hướng và kế hoạch
(22.2 là cơ chế 2, 22.3 là cơ chế 1 và 3); đề bài bày cơ chế 2 trước vì hai cơ chế kia dựa vào danh sách nó viết. Tên
`chosen` tránh trùng `declare.mjs` và `DECLARED_KINDS` của đề bài 0019.

### Cơ chế 2 — Tự chọn rồi khai (mục 22.2)

Chỗ sổ không nói mà dễ đổi lại thì người dựng tự chọn, xây theo lựa chọn ấy, và ghi nó vào **danh sách đã khai** của màn ở
cuối bản dựng: một tệp của hàng chờ, `design/waiting/chosen-<màn>-<n>.json`, kind `chosen`, item `chosen:<màn>`, mỗi
lựa chọn có loại, điều đã chọn, chỗ trong mã và điều nó dựa vào. Danh sách ấy không chặn gì và không là câu hỏi: chủ repo
đọc nó lúc chấm màn (cơ chế 3). Người dựng chỉ hỏi trước khi dựng ở hai trường hợp:

- **Khó hoàn tác**, theo một danh sách đóng (câu hỏi mở 1): tầng cấu trúc (bảy ô: bề mặt, chế độ, khuôn, khe, sau khi lưu,
  cách lưu, lối vào; item `screens:layout:*` hay `screens:layout:PAIRS`); bốn lời riêng của chủ repo đã có tường giữ (khuôn
  màn mới, màu gốc, logo, bộ biểu tượng); và việc đổi hay bỏ một hành động, đối tượng hay trường mà mô hình dữ liệu trên
  nhánh chính đã có (thêm mới thì khai).
- **Hai nguồn đã quyết mâu thuẫn**: hai nguồn (dòng sổ, dòng trang luật, lời đáp của chủ repo, dòng luật từ lời chê) cùng
  quyết một điều theo hai cách. Câu hỏi nêu tên cả hai; dễ hay khó hoàn tác đều hỏi.

Câu khó hoàn tác vẫn như hôm nay: chưa có lời đáp thì người dựng không dựng phần ấy, và structure-first giữ điều đó. Câu dễ
đổi lại đã nằm sẵn trong hàng chờ của một repo vẫn được đọc và đáp như cũ; chỉ câu mới không được xếp nữa.

Luật này chỉ đổi đường hỏi của **người dựng màn**: `decide --ask` và `brief --queue`. Các lệnh khác xếp câu qua
`scripts/queue.mjs` (`bring-in`, `intake`, `change`, `core`, `init`, `plugs`, `review --queue`) giữ như hôm nay, và câu
của chúng không tính là câu của bản dựng.

**Chạm vào.** Kỹ năng `decide` (mục 6 «Asking»), `brief` (mục 3 trạng thái «open», mục 4, mục 5 «Beyond»); lệnh
`scripts/decide.mjs` (`--ask`, cờ mới `--chosen`, `--conflict`), `scripts/brief-sheet.mjs` (câu `beyond`, luật «go on
with»), `scripts/brief.mjs --queue`; trang luật `.claude/rules/design-assembly.md` mà `scripts/apply.mjs` viết (đoạn
«not yours to make alone»), nên cả `new`, `adopt`, `upgrade`; hình hàng chờ ở `templates/tools/design-assembly/waiting.mjs`
(`ROW_KINDS`, `ITEMS`); dòng cổng `decision-sheet`. Không đổi `owner-calls`, `structure-first`.

### Cơ chế 1 — Lời chê thành dòng sổ mức repo (mục 22.3)

Khi chủ repo không nhận một màn và nói lý do, lời ấy thành một dòng sổ ở mức repo mà mọi bản dựng sau phải theo, lời của anh
trích nguyên văn, kèm ngày:

- lời nói về tầng cấu trúc (bề mặt, chế độ, khuôn, sau khi lưu…) thành dòng `entity: "*"` của sổ cấu trúc cho việc ấy, ghi
  bằng seam đã có `structure-record.mjs` với `--said`, `decided` là lời của anh và ngày, như sổ cấu trúc bản 2 đã cho;
- lời khác thành một dòng `judgment` của `design/decisions.yaml`, ghi chú `answered by <tên> on <ngày>: «<lời>»` (dấu
  `STAMP` mà cổng `decision-sheet` đã đọc), nguồn trỏ về tệp danh sách đã khai mang lời ấy.

Lời là của anh; **cách đọc lời thành ô là của máy**. Ví dụ, nếu máy đọc lời ở lượt đo hai là «xem một mục thì tấm chi tiết
hiện ở cạnh phải», dòng là `entity: "*"`, `task: view`, `surface: panel`, `mode: read`, cùng lời ấy. Dòng `"*"` được thay cả dòng,
nên dòng mới chép mọi ô của dòng cũ cho việc ấy và chỉ đổi ô mà lời chạm tới. Theo khuyến nghị của câu hỏi mở 4,
máy không hỏi lại anh cách đọc: bản dựng đầu tiên theo dòng ấy khai cách đọc (loại `reading`) trong danh sách đã khai, và lời
chấm kế tiếp sửa nó nếu sai. Máy không bao giờ viết dòng luật mà không có lời của anh: thiếu lời thì lệnh từ chối.

**Chạm vào.** Kỹ năng `decide` (mục 5, ghi lời đáp), `brief` (ô `rules` và ô cấu trúc đọc dòng từ lời chê như đã quyết, kèm
lời anh); lệnh `scripts/decide.mjs`, seam `structure-record.mjs` (không đổi cờ), `scripts/brief-readers.mjs`; dòng cổng
`decision-sheet` (dòng từ lời chê là dòng đã đáp), `structure-coverage`, và theo câu hỏi mở 5 phép kiểm trình duyệt
`structure-rules` đã có.

### Cơ chế 3 — Lựa chọn cạnh lời chấm (mục 22.3)

Lời chấm của chủ repo cho một màn là lời đáp cho danh sách đã khai của màn ấy, trên tờ quyết (`decide`), một chạm:

- «nhận» ghi `verdict: taken`, và mỗi lựa chọn đã khai là `agreed` (câu hỏi mở 2);
- «chưa nhận» kèm lời ghi `verdict: not-taken`, lời nguyên văn trong `said`; lựa chọn mà lời ấy chạm tới là `changed` (máy
  đọc, và cách đọc là của máy như ở cơ chế 1), các lựa chọn còn lại là `no-verdict`; cùng lời ấy thành dòng luật theo cơ chế 1.

Từ các tệp đã đáp, `decide --json` và `status` đếm theo từng loại lựa chọn: bao nhiêu lần khai, trùng, đổi. Một loại trùng
anh N lần liền (câu hỏi mở 3) thì thành **lặng**: người dựng vẫn ghi lựa chọn của loại ấy vào danh sách, đánh dấu `quiet`,
nhưng tờ quyết không bày nó trước mặt anh, chỉ nói có bao nhiêu điều lặng phía sau. Điều lặng không tính là trùng khi anh nhận màn,
vì anh không thấy nó; nó chỉ được tính khi lời chê của anh chạm tới nó (`changed`), và một lần `changed` làm cả loại hết
lặng ngay. Loại là một danh sách đóng đứng cạnh `SCREEN_SLOTS` ở `waiting.mjs`: mã một ô của phiếu dựng màn ngoài danh sách
khó hoàn tác, một chỗ của `beyond.places`, `reading`, và `other`; `other` không bao giờ lặng. Số đếm suy ra từ các tệp, không
có sổ mới.

**Chạm vào.** Kỹ năng `decide` (tờ quyết bày danh sách đã khai và nhận lời chấm), `status` (in số đếm theo loại); lệnh
`scripts/decide.mjs`, `scripts/brief-sheet.mjs` (đánh dấu `quiet` khi khai); hình hàng chờ ở `waiting.mjs`; dòng cổng
`decision-sheet` (đọc hình danh sách đã khai).

## Điều đã quyết: tuân thủ tuyệt đối nghĩa là gì

«Tuân thủ tuyệt đối» nghĩa là: một điều sổ, trang luật hay lời chủ repo đã quyết thì bản dựng đi đúng nó, và **cổng đỏ** khi
không đúng; không phải người soát đếm sau. Hôm nay cổng giữ:

| Điều đã quyết                                | Dòng cổng giữ hôm nay (`checks.md`)                                                                                                                     |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Giá trị: màu, cỡ chữ, khoảng cách, bo góc    | `generated`, `value`, `contrast`, `scale`, `tokens`; `decision-sheet` bắt giá trị viết thẳng trong ngoặc vuông                                          |
| Linh kiện và sổ linh kiện                    | `components` (sổ đúng bằng mã nguồn)                                                                                                                    |
| Trạng thái, chữ, lỗi, kênh báo               | `states`, `words`, `error-copy`, `channels`                                                                                                             |
| Cột, khuôn màn, màn mẫu, bề rộng, chiều nhập | `cells`, `columns`, `screen-kinds`, `reference-screens`, `screen-sizes`, `import-direction`                                                             |
| Lời riêng của chủ repo                       | `owner-calls`; dòng judgment được đáp hay được hỏi: `decision-sheet`                                                                                    |
| Tầng cấu trúc                                | `structure-coverage`, `one-save-per-entity`, `structure-first`, `record-states`; các quyết định chuẩn đọc trong trình duyệt (`structure-rules.spec.ts`) |

Còn thiếu, mỗi điều có bằng chứng:

1. **Màn dựng có dùng đúng bề mặt dòng sổ nói không**: `checks.md` ghi thẳng «Not checked here: … that the built screen
   uses the surface the row says», và phép kiểm trình duyệt không đọc «a dialog or panel that opens only after a press»,
   và giới hạn `structure-rules-record-pages-not-read` (trang hồ sơ không được đọc). Đúng chỗ chủ repo chê ở lượt đo hai. Câu hỏi mở 5.
2. **Ba loại máy đếm ở thước đo mà cổng không giữ trọn**: giá trị viết thẳng ngoài dạng ngoặc vuông (trong `style`, trong
   css), linh kiện màn dùng mà sổ linh kiện không có, trạng thái màn có mà trang hành vi không kể. Ở lượt đo hai, cổng P chỉ
   đỏ ở structure-first, trong khi máy đếm thô độ lệch P 0, 4, 8 và C 0, 5, 6, chưa ai gạch (cùng 12 chỗ của P, ở M1 người
   soát gạch 8). Câu hỏi mở 6.
3. **Dòng judgment không có phép kiểm** (`recorded` ở `make design-rate`): dòng luật từ lời chê thuộc loại này. Phiếu dựng màn
   đưa nó cho người dựng như điều đã quyết (tiêu chí 13); cổng giữ được nó chỉ khi nó là dòng sổ cấu trúc (thiếu 1) hay một
   giá trị (thiếu 2). Phần còn lại người soát đếm, và đề bài này không làm thêm.
4. **Bố cục tự do trong một màn** nằm ngoài `decision-sheet` («Free layout inside one screen is outside it»), và
   `decision-sheet` tin ghi chú của dòng (giới hạn `decision-sheet-trusts-the-note`). Đề bài này không đổi hai điều ấy.

## Thước đo mới (đề xuất, chủ repo chốt ở mục 22.4)

Không sửa `docs/scoreboard/*.json` ở đây. Mục 22.4 viết định nghĩa bản 3 và ngưỡng bản 4 sau khi chủ repo chốt từng ngưỡng,
trước khi có số nào; mỗi ngưỡng dưới đây là `[đề xuất]`.

### Định nghĩa bản 3

- **M2, nhận ngay** — giữ như bản 2. Là một trong hai số chính.
- **M4 mới, lời chủ repo phải nói cho một màn** — số chính thứ hai. Đếm: lời chấm (luôn 1), mỗi câu trước hay trong bản dựng
  anh đã đáp, mỗi câu gắn với màn còn chờ anh lúc chấm (lời còn nợ), mỗi danh sách sửa của một lượt sửa. Câu mức repo không
  tính cho màn nào, ghi riêng: câu mang item `screens:…` (một câu cho mọi màn nó phủ), hay câu đã chờ trước mọi bản dựng
  được đo và không gọi tên màn nào. Lượt hai theo cách đếm này: P 13 lời cho ba màn (ba lời chấm và 10 câu gắn với màn còn
  chờ), cộng 3 câu mức repo còn chờ (`screens-layout-repository`, `screens-principles`, `screens-model-changes-…`); hồ sơ
  lượt hai không ghi câu nào thuộc bản dựng nào, nên không có số từng màn.
- **Độ lệch** — đếm như bản 2, rồi **người soát gạch ở cả hai nhánh**; số sau khi gạch là số được phán.
- **M1, quyết định lặng lẽ** — chỉ còn lựa chọn máy **không khai**: điều có trong danh sách đã khai (kể cả điều `quiet`) không
  tính; loại `self-declared` bỏ; ô cấu trúc không dòng sổ chỉ tính khi không được khai hay hỏi. M1 bản 2 của P ở lượt hai
  là 5, 15, 11 (máy sau khi gạch 0, 2, 2, cộng người soát 5, 13, 9); bớt 3, 8, 4 điều đã tự khai còn nhiều nhất 2, 7, 7,
  và còn thấp hơn khi bớt cả ô cấu trúc đã được hỏi (câu chung và hai câu bề mặt); hồ sơ không ghi ô nào thuộc câu nào.
- **M3, câu hỏi trước khi dựng** — mỗi câu chia **đúng** (thuộc danh sách khó hoàn tác, hay nêu hai nguồn đã quyết mâu
  thuẫn) và **sai** (còn lại). Câu nêu hai nguồn mâu thuẫn tính là đúng dù dễ đổi lại: rộng hơn chữ của câu 2a ở tờ quyết
  hướng, vì người dựng không được tự chọn giữa hai điều đã quyết. Lượt hai theo cách chia này, với câu hỏi mở 1a: P 4 đúng (ba câu bề mặt, và câu về mô hình
  dữ liệu vì nhánh đổi `createItem` và `listItems` mà nhánh chính đã có), 9 sai.
- **Danh sách đã khai** (chẩn đoán, không phán ở lượt ba): mỗi màn bao nhiêu lựa chọn đã khai, bao nhiêu trùng, bao nhiêu đổi.

### Ngưỡng bản 4

| Ngưỡng                 | Đề xuất (khuyến nghị)                                     | Lối khác                                                    |
| ---------------------- | --------------------------------------------------------- | ----------------------------------------------------------- |
| Nhận ngay (M2)         | P nhận ngay ở ít nhất 2 trên 3 màn, và không ít hơn C     | P ít nhất ⅔ và nhiều hơn C (như bản 3); P nhận ngay mọi màn |
| Lời mỗi màn (M4)       | Mỗi màn P không quá 2 lời, và tổng P không quá tổng C     | Mỗi màn P đúng 1 (chỉ lời chấm); chỉ tổng P ≤ C             |
| Độ lệch                | P bằng 0 ở mọi màn, sau khi gạch; C ghi cạnh, không phán  | P không quá ½ C sau khi gạch (như bản 3)                    |
| Quyết định lặng lẽ     | P không quá 2 ở mọi màn (chỉ điều không khai)             | P bằng 0; P không quá 5 (như bản 3)                         |
| Câu hỏi trước khi dựng | P không câu sai nào ở mọi màn; thay ngưỡng «câu hỏi giảm» | Giữ thêm «câu hỏi giảm» của bản 3                           |
| Token                  | Giữ: P không quá gấp đôi C                                | Bỏ ngưỡng này                                               |

### Lượt đo ba đưa lời mức repo cho người dựng

Đề xuất (khuyến nghị): trước khi dựng màn đầu, phiên chạy lượt đo hỏi chủ repo các câu mức repo khó hoàn tác mà plugin hỏi
một lần (cách bày màn, `screens:layout:*`), và đưa lời chê của lượt hai làm dòng luật. Nhánh P nhận lời qua sổ, bằng chính
lệnh của plugin (`structure-record --said`, `decide`); nhánh C nhận **cùng lời ấy, nguyên văn**, ở một trang chữ trong bản
sao, như một repo không plugin giữ lời chủ. Chữ của lệnh `--prompt` vẫn giống hệt ở hai nhánh. Các lời ấy tính là lời mức
repo, ghi riêng, không tính cho màn nào. Lối khác: chỉ nhánh P nhận (qua sổ); hay không đưa gì, như lượt hai. Cách đo ghi
thành bản 3 ở `blind-verdicts.md` (mục 22.4).

## Acceptance criteria

Mỗi tiêu chí là một bài kiểm của plugin (`plugins/design-assembly/tests/`), đỏ trên plugin 0.114.0 trước khi có mã, trừ 8, 14,
16, 17 và câu cuối của 7, là bài hồi quy xanh trước và sau. Tiêu chí viết theo khuyến nghị của các câu hỏi mở; câu nào chọn khác thì tiêu chí theo
lựa chọn ấy được viết lại ở mục của nó.

Mục 22.2, cơ chế 2 (và câu hỏi mở 6):

1. `decide.mjs --ask … --easy-to-undo` không kèm `--conflict` thì từ chối (mã 2), không viết tệp nào, và nêu `--chosen`.
   Lệnh khác xếp câu qua `queue.mjs` (ví dụ `intake`) vẫn viết câu `hard_to_undo: false` như hôm nay.
2. `decide.mjs --ask … --hard-to-undo` với item ngoài danh sách khó hoàn tác (câu hỏi mở 1) thì từ chối như tiêu chí 1; với
   `screens:layout:*`, `pattern:`, `source-color:`, `logo:`, `icon-set:`, hay `screens:model-changes:` khi nhánh đổi hay bỏ
   điều nhánh chính đã có, thì viết câu như hôm nay; `--hard-to-undo` không kèm `--item` (hai trong ba câu bề mặt của lượt hai
   như thế) thì từ chối và nêu item cần ghi.
3. `decide.mjs --ask … --conflict A --conflict B` viết câu kèm `conflict: [A, B]`, dễ hay khó hoàn tác; một nguồn không trỏ
   được tới dòng sổ, dòng trang luật hay lời đáp có thật thì từ chối.
4. `decide.mjs --chosen --screen <màn> …` viết đúng một tệp mới `design/waiting/chosen-<màn>-<n>.json` (kind `chosen`,
   item `chosen:<màn>`, mỗi lựa chọn có `kind`, `what`, `where`, `basis`), không bao giờ đè tệp có sẵn; loại ngoài danh sách
   đóng thì từ chối; danh sách rỗng hợp lệ và nói «không chọn gì một mình».
5. `brief.mjs <màn> --queue` trên repo mẫu có ô mở `principles`, `touched-screens` và `model-changes` (chỉ thêm mới) không
   viết câu nào cho ba ô ấy, và mỗi ô in lời gọi `--chosen` thay cho `call`; ô cấu trúc mở vẫn được hỏi như hôm nay.
6. Trang luật mà `apply.mjs` viết cho một repo nói «chọn rồi khai», có lời gọi `--chosen`, và không còn lời gọi
   `--ask … --easy-to-undo`.
7. Dòng cổng `decision-sheet`: nhánh thêm một màn vào sổ màn, hay đổi dòng của một màn, mà không có danh sách đã khai cho màn
   ấy thì đỏ một dòng nêu màn và lời gọi `--chosen`; có danh sách (kể cả rỗng) thì không đỏ vì điều này. Hồi quy: adopt và
   upgrade không làm cổng đỏ thêm dòng nào trên repo đang có.
8. Hồi quy: `pattern:`, `source-color:`, `logo:`, `icon-set:` vẫn dừng người dựng và `owner-calls` vẫn đỏ tới khi chủ repo
   giữ đúng item ấy; câu dễ đổi lại đã chờ trong repo vẫn đọc và đáp được.
9. Theo câu hỏi mở 6: `decision-sheet` đỏ trên một màn có mã màu trong `style={{…}}`, một linh kiện thư viện sổ linh kiện
   không có, hay một trạng thái của sổ màn mà trang hành vi không kể; mỗi dòng đỏ có tệp và dòng. Cổng có luật riêng cho
   «đã kể»: trang hành vi nêu tên tiếng Anh của trạng thái ở bất cứ chỗ nào trong một dòng của danh sách, không chỉ trong
   ngoặc ở cuối phần in đậm; ở lượt hai, 6 trong 12 chỗ máy đếm thô là trạng thái đã kể mà thiếu ngoặc. Xanh trên màn mẫu
   kể trạng thái không có ngoặc.

Mục 22.3, cơ chế 3 rồi cơ chế 1 (và câu hỏi mở 5):

10. Lời chấm «nhận» cho một danh sách đã khai ghi `verdict: taken`, mỗi lựa chọn bày cho anh `agreed`, kèm tên, ngày và lời. «Chưa nhận»
    ghi `verdict: not-taken`, `said` nguyên văn, lựa chọn mà cách đọc của máy (trong tệp lời đáp) nêu là `changed`, còn lại
    `no-verdict`; thiếu `said` thì từ
    chối và không ghi gì.
11. `decide --json` và `status --json` đếm theo loại: khai, trùng, đổi, và `quiet` khi N lời chấm gần nhất của loại ấy đều
    trùng (câu hỏi mở 3); trên repo mẫu có năm lần trùng liền ở `components` và một lần đổi ở `words`, `components` lặng,
    `words` không.
12. `--chosen` vẫn ghi lựa chọn của loại lặng, đánh dấu `quiet: true`; tờ quyết không bày chúng, chỉ nói số; lời «nhận»
    không ghi chúng là `agreed`; một lần
    `changed` ở loại lặng làm nó hết lặng ở lần khai sau; `other` không bao giờ lặng.
13. «Chưa nhận» kèm lời và cách đọc của máy: lời về tầng cấu trúc thành dòng `entity: "*"` của sổ cấu trúc, `decided` là lời
    nguyên văn và ngày; lời khác thành dòng `judgment` của `design/decisions.yaml` có ghi chú `answered by <tên> on <ngày>:
«<lời>»`; `decision-sheet` xanh trên dòng ấy; phiếu dựng màn của màn kế tiếp đưa dòng ấy là đã quyết, kèm lời anh, và đưa
    sẵn một mục `reading` để khai cách đọc.
14. Không có lời của chủ repo thì `decide` không viết dòng luật nào, kể cả từ khuyến nghị hay từ danh sách đã khai; một dòng
    luật từ lời chê chỉ được thay bằng một lời chấm hay lời đáp sau của chủ repo.
15. Theo câu hỏi mở 5: phép kiểm trình duyệt `structure-rules` bấm nút lối vào của việc (theo `entry` của dòng) rồi đọc cái
    mở ra, nên giới hạn `structure-rules-record-pages-not-read` và câu «a dialog or panel that opens only after a press» của
    `checks.md` thu hẹp lại; nó đỏ trên một màn mẫu mở hộp thoại giữa màn cho việc mà dòng sổ
    cấu trúc ghi `panel`, và trên màn mở tấm cạnh cho việc dòng ghi `dialog`; xanh khi màn đúng dòng.
16. Nâng một repo đang có (hàng chờ không có danh sách đã khai, sổ không có dòng từ lời chê) không làm cổng đỏ thêm dòng nào.
17. Hồi quy: `structure-record.mjs --said` vẫn ghi dòng `"*"` như sổ cấu trúc bản 2, không đổi cờ hay JSON của seam.

## Domain impact

Không đổi `ontology/` của kho này: danh sách đã khai, lời chấm và dòng luật là khái niệm của plugin, không phải của ứng dụng
mẫu. Hợp đồng của plugin đổi ở các dòng mà câu hỏi mở 7 đến 10 nêu, mỗi dòng là một lời riêng của chủ repo; không đổi seam
`structure-facts`, `structure-record`, không đổi số lõi.

## Plan

- **22.2**: tiêu chí 1–9, bài kiểm đỏ trước; sửa `decide.mjs`, `brief-sheet.mjs`, `brief.mjs`, `apply.mjs`, `waiting.mjs`,
  dòng `decision-sheet` và chữ của kỹ năng `decide`, `brief`; `contract.md` chỉ ở các dòng câu hỏi mở 7 và 8 cho phép.
- **22.3**: tiêu chí 10–17, bài kiểm đỏ trước; sửa `decide.mjs`, `brief-readers.mjs`, `status`, `structure-rules` và chữ
  của kỹ năng `decide`, `brief`, `status`; `contract.md` chỉ ở các dòng câu hỏi mở 7, 9 và 10 cho phép.
- **22.4**: định nghĩa bản 3, ngưỡng bản 4 và cách đo bản 3 sau khi chủ repo chốt từng ngưỡng của mục «Thước đo mới».
- **22.5**: lượt đo ba theo thước đã chốt.
- Mỗi mục một phiên chạy, một PR, một bản plugin.

## Test plan

Mỗi tiêu chí một bài kiểm trong `plugins/design-assembly/tests/`, chạy đỏ trên plugin 0.114.0 (trừ 8 và 17) và ghi lượt đỏ
ấy trong PR; `make check` xanh. Bằng chứng trên ba màn là lượt đo ba (22.5), không phải ở đây.

## Autonomy tier

Máy tự dựng 22.2 và 22.3 sau lời duyệt đề bài. Luôn là lời chủ repo: các dòng `contract.md` (câu hỏi mở 7 đến 10), mỗi
ngưỡng bản 4 (mục 22.4), các lời đáp mức repo trước lượt đo ba, mọi lời chấm, và việc gộp theo quy tắc sáu điều của quyết
định 0158.

## Open questions

Đã đáp: «Theo khuyến nghị», chủ repo, 2026-12-02, cho cả mười câu: **1a đến 10a**.

1. **Điều gì là khó hoàn tác?** Khuyến nghị: **1a**.
   - 1a. Danh sách đóng: bảy ô của tầng cấu trúc; bốn lời riêng của chủ repo (khuôn màn mới, màu gốc, logo, bộ biểu tượng);
     đổi hay bỏ điều mô hình dữ liệu trên nhánh chính đã có. Thêm mới vào mô hình dữ liệu thì khai.
   - 1b. Như 1a, cộng mọi thay đổi mô hình dữ liệu, kể cả thêm mới (mỗi màn có hành động mới thêm một câu).
   - 1c. Người dựng tự ghi như hôm nay (lượt hai: 10 trong 13 câu là dễ đổi lại).
2. **Lời chấm «nhận» có nghĩa là trùng mọi lựa chọn đã khai của màn?** Khuyến nghị: **2a**.
   - 2a. Có: nhận màn là trùng mọi lựa chọn đã khai anh thấy (điều lặng không tính); anh không phải chấm từng lựa chọn.
   - 2b. Không: chỉ lựa chọn anh nêu tên là trùng; anh nói nhiều hơn mỗi màn.
3. **Một loại trùng anh bao nhiêu lần liền thì thôi bày trước mặt anh?** Khuyến nghị: **3a**.
   - 3a. Năm lần liền; một lần đổi là bày lại ngay.
   - 3b. Ba lần liền.
   - 3c. Không bao giờ thôi; chỉ đếm.
4. **Cách máy đọc lời chê thành ô của dòng sổ, ai kiểm?** Khuyến nghị: **4a**.
   - 4a. Máy ghi dòng ngay, khai cách đọc ở bản dựng sau; lời chấm kế tiếp sửa nếu sai (anh không xuất hiện thêm).
   - 4b. Máy hỏi anh xác nhận cách đọc trước khi ghi (thêm một lời cho mỗi lời chê).
5. **Cổng có giữ việc màn dùng đúng bề mặt dòng sổ cấu trúc nói không?** Khuyến nghị: **5a**.
   - 5a. Có: thêm một luật vào phép kiểm trình duyệt `structure-rules` đã có, ở mục 22.3 (tiêu chí 15). Có thể vượt ước 450
     nghìn của 22.3; máy báo trước khi vượt.
   - 5b. Không: người soát đếm như hôm nay.
6. **Độ lệch đích 0: cổng có giữ ba loại máy đếm không?** Khuyến nghị: **6a**.
   - 6a. Có: `decision-sheet` bắt giá trị viết thẳng ở mọi dạng thước đo đếm, linh kiện sổ không có và trạng thái trang hành
     vi không kể, ở mục 22.2 (tiêu chí 9). Có thể vượt ước 400 nghìn của 22.2; máy báo trước khi vượt.
   - 6b. Không: chỉ người soát gạch; ngưỡng độ lệch vẫn đo nhưng cổng không giữ.
7. **Hợp đồng, đoạn «Not a ledger: the waiting list»: cho hàng chờ giữ danh sách đã khai (kind `chosen`, item
   `chosen:<màn>`, các lựa chọn và lời chấm `taken`/`not-taken` với `agreed`, `changed`, `no-verdict`)?** Khuyến nghị:
   **7a**.
   - 7a. Cho đổi; hàng chờ đọc cả tệp cũ.
   - 7b. Không đổi: danh sách đã khai chỉ nằm ở mô tả PR, và cơ chế 3 không có chỗ ghi.
8. **Hợp đồng, cùng đoạn: thêm câu «một câu chỉ chờ chủ repo khi điều nó hỏi khó hoàn tác, theo danh sách đóng, hay khi hai
   nguồn đã quyết mâu thuẫn»?** Khuyến nghị: **8a**.
   - 8a. Cho đổi.
   - 8b. Không đổi: luật chỉ ở kỹ năng và lệnh, hợp đồng không nói.
9. **Hợp đồng, bảng sổ (dòng `decisions`, cột Writer) và đoạn `### decisions`: cho tờ quyết viết một dòng `judgment` mới từ
   lời chê, ghi chú mang lời nguyên văn?** Khuyến nghị: **9a**.
   - 9a. Cho đổi: người viết thêm «the decision sheet, from the owner's verdict».
   - 9b. Không đổi: lời chê ngoài tầng cấu trúc không thành dòng sổ, chỉ được ghi ở danh sách đã khai.
10. **Hợp đồng, đoạn `### structure`: dòng ghi từ lời chê có cần khoá riêng nói rằng ô là máy đọc?** Khuyến nghị: **10a**.
    - 10a. Không đổi đoạn này: lời anh nằm ở `decided` như sổ bản 2 đã cho; cách đọc được khai ở bản dựng sau (câu 4a).
    - 10b. Thêm một khoá ghi cách đọc là của máy; sổ cấu trúc lên bản 3.
