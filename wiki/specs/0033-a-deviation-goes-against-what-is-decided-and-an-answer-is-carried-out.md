---
type: spec
title: "Lệch là đi khác điều đã quyết, và lời đáp của chủ repo được thực hiện — đề bài theo kết quả mục 29.1"
status: approved
tier: 1
links:
  - wiki/charter.md
  - wiki/specs/0022-the-scoreboard-does-the-plugin-stop-the-guessing.md
  - wiki/specs/0024-decide-and-declare-and-learn-from-verdicts.md
  - wiki/specs/0027-every-choice-reaches-every-builder.md
  - wiki/specs/0029-the-system-that-evolves.md
  - wiki/specs/0031-the-owners-words-go-through-their-channels.md
  - wiki/specs/0032-a-chosen-plug-runs-in-the-loop.md
  - wiki/decisions/0190-after-the-charter-review-item-28-3-is-filtered-and-files-may-not-grow.md
  - wiki/decisions/0191-the-guide-keeps-the-row-the-owner-answered.md
  - wiki/decisions/0192-item-28-3-is-done-at-the-level-reached.md
  - docs/trials/stage-29-1-deviations.md
  - docs/trials/stage-29-2-spec-sheet.md
  - docs/plan/plan.json
sources:
  - docs/trials/stage-29-1-deviations.json
  - docs/scoreboard/definition.json
  - docs/scoreboard/thresholds.json
  - tools/scoreboard_count.mjs
  - tools/scoreboard_strikes.mjs
  - plugins/design-assembly/references/checks.md
  - plugins/design-assembly/references/contract.md
  - plugins/design-assembly/references/limits.json
  - plugins/design-assembly/scripts/decide.mjs
  - plugins/design-assembly/scripts/change-decision.mjs
  - plugins/design-assembly/scripts/answered-rows.mjs
  - plugins/design-assembly/scripts/audit.mjs
  - plugins/design-assembly/scripts/apply.mjs
  - plugins/design-assembly/scripts/brief-readers.mjs
  - plugins/design-assembly/scripts/structure-record.mjs
  - plugins/design-assembly/tests/test-answered-rows-kept.mjs
  - plugins/design-assembly/templates/tools/design-assembly/owner-calls.mjs
  - tools/scoreboard_copies.mjs
  - tools/file_size.json
  - "sổ ghi của lượt 26.7, ca b (~/dev/scoreboard-notes/2026-12-04-rerun-267/case-b/notes.md, chỉ đọc): lời «Phủ từ phải» đáp qua decide --answers trên dòng record-panel, dòng vẫn ghi beside"
  - "commit 4947131 (mục 26.7) và a5f041d (mục 26.8): sổ cấu trúc kéo lựa chọn record_panel của bản thiết kế theo lời chủ repo, rồi hướng dẫn chạy ngay"
  - "chủ repo, 2026-12-05: «Theo khuyến nghị», đáp năm câu của tờ duyệt kế hoạch bản 2 (docs/trials/plan-v2-sheet.md)"
  - "chủ repo, 2026-12-08: «Theo khuyến nghị», đáp câu «Chuyển sáu dòng còn mở sang giai đoạn 29 và 30 như khuyến nghị?»"
  - "chủ repo, 2026-12-09: «Theo khuyến nghị», đáp câu «Duyệt đề bài 0033 với bốn câu theo khuyến nghị (1a, 2a, 3a, 4a) và M1–M11?»"
---

# 0033 Lệch là đi khác điều đã quyết, và lời đáp của chủ repo được thực hiện

Máy viết ngày 2026-12-08 cho mục 29.2 của [kế hoạch](../../docs/plan/plan.json). **Chủ repo duyệt ngày 2026-12-09:
«Theo khuyến nghị»**, đáp câu «Duyệt đề bài 0033 với bốn câu theo khuyến nghị (1a, 2a, 3a, 4a) và M1–M11?»
([tờ duyệt](../../docs/trials/stage-29-2-spec-sheet.md)): 1a, 2a, 3a, 4a và cả mười một điều máy chọn M1–M11, không gạch
điều nào. Câu 3a là lời cho đổi cổng màu gốc và chữ hợp đồng mà M11 nêu. Phần dựng là mục 29.4.

## Intent

Kế hoạch giao cho mục này ba đường, viết trước khi có số: thiếu dòng thì người dựng khai trước khi dựng và điều khai thành
đề xuất anh gạch; đọc không tới thì đưa dòng vào đề bài dựng màn; chọn khác thì cổng bắt. Cộng ba phần còn mở của mục 28.3
mà [quyết định 0192](../decisions/0192-item-28-3-is-done-at-the-level-reached.md) chuyển sang đây. Mục 29.1 nay đã có số
([tờ 29.1](../../docs/trials/stage-29-1-deviations.md)). Đề bài này đặt từng đường cạnh số ấy và chỉ dựng chỗ số cho thấy
đáng dựng.

**Giới hạn của số.** Loại của mỗi điều lệch là cách máy đọc. Không còn bản ghi phiên của người dựng; loại 2 và 3 được
suy từ bản chụp sổ và lời khai của chính người dựng. Bản sao của bốn lượt đo đã xoá, nên không đếm lại được bằng máy: mọi
con số «sẽ đổi bao nhiêu» dưới đây là ước từ các dòng của tờ 29.1, và lượt đo cuối (giai đoạn 31) mới cho số thật.

### Đường một: sổ không có dòng

Số: từ lượt 26.6, cả 102 điều lệch của nhánh P thuộc loại 1. 80 là phần người dựng tự đặt tên trong tệp của màn, ghép từ
linh kiện có trong sổ; 12 là gốc của chính màn; 6 là trạng thái trang hành vi không kể; 4 là liên kết trang. 86 trong 102
đã được khai.

- **Việc khai đã có, và đã là đề xuất anh gạch.** Danh sách đã khai của màn (`design/waiting/chosen-<màn>-<n>.json`, đề
  bài 0024 và 0027) bày cho anh lúc chấm mọi điều người dựng tự chọn; đường hướng nói «điều máy tự chọn rồi khai cũng là
  một đề xuất chủ repo gạch được». Thước M1 đã không đếm điều đã khai. Chỉ thước độ lệch vẫn đếm.
- **Thước độ lệch đếm trái với chính câu của nó.** Câu định nghĩa: đếm chỗ mã «đi khác một dòng sổ đã chốt». Nhưng loại
  «linh kiện chưa ghi sổ» của nó đếm mọi tên thẻ mà sổ linh kiện không có, kể cả phần một màn tự ghép. Luật của plugin có
  hai vế. Vế một cho phép phần riêng: «One screen's own drawing stays in that screen» (trang luật hướng dẫn viết, mục «The
  system itself», `scripts/apply.mjs`), và «a row of the ledger is for a rule a second screen must follow; one screen's
  own choice stays in that screen» (`references/checks.md`). Vế hai cấm bản chép, cùng câu ở trang luật: việc tải, thử lại
  và lọc mà hai màn danh sách cùng làm là «one shared piece, not two copies». Thước đếm cả hai như nhau. Vế một không
  thiếu dòng sổ nào để anh quyết: luật đã có, thước không đọc nó. Vế hai thì P đã phạm thật: cùng một `Notice` được định
  nghĩa lại ở màn thứ hai của cùng ca, cùng lượt, ở năm ca (26.6 a và b, 26.7 a, 26.8 a và b), và `DateValue` ở 26.7 c.
  Chỗ sửa là thước: thôi đếm phần riêng của một màn, vẫn đếm bản chép sang màn thứ hai. Thước là của anh.
- **Gốc của màn bị đếm vì cách đọc của máy.** Bộ đếm chỉ nhận ra gốc màn khi màn được nạp qua `src/screens.ts`
  (`loadedScreen` ở `tools/scoreboard_strikes.mjs`). Ở repo Next.js, trang của đường dẫn hay ngăn chủ vẽ gốc màn bằng tên
  của nó (`ContactsGrid`, `CampaignSheet`), nên bị đếm. Đó là phần riêng của màn, cùng luật trên.
- **Đi đúng chữ kế hoạch thì đắt mà không đổi số.** P tự đặt 92 tên trên 24 lượt dựng màn, khoảng bốn tên mỗi màn; 79
  tên đã khai, 13 chưa (như `CampaignSheet`, `ActivitySheet` ở 26.7 và 26.8; `Loading`, `LoadFailed` ở 26.8, màn đơn hàng
  của ca b). Biến mỗi tên đã khai thành một đề xuất riêng là đặt khoảng bốn tên mỗi màn trên bàn anh, ngược G2 và K1. Và
  độ lệch đo theo bản chụp sổ lúc màn bắt đầu, nên một đề xuất viết trong lúc dựng không bớt được dòng nào của chính màn
  ấy.
- **Còn lại sau khi sửa thước: bản chép, và hai chỗ trống lặp lại.** 16 dòng của P từ lượt 26.6 còn đếm. Sáu là bản chép
  ở trên: đúng điều luật cấm, nên còn đếm là đúng. Mười là hai chỗ trống. Sáu dòng là trạng thái «đang mở một hồ sơ» ở
  màn đầu của ca a và b, mỗi lượt một lần, mỗi người dựng một tên (`record`, `record-open`, `open-record`): plugin cài ngăn
  hồ sơ (`WithRecord`) mà trang hành vi không kể trạng thái nó mở. Bốn dòng là liên kết sang trang khác của Next.js
  (`Link`, `NextLink`) ở ca c và d. Mỗi chỗ là một dòng thiếu, lặp ở mọi lượt: đây mới là chỗ chữ của kế hoạch hợp. Nhưng
  hôm nay cả hai không có nơi plugin được ghi: trang hành vi là của sàn (đường hướng, mục Boundaries: dòng của người khác
  giữ nguyên từng byte), sổ linh kiện do cổng dựng lại từ mã. Cho chúng một nơi là đổi hợp đồng: câu 2.

### Đường hai: sổ có mà người dựng không đọc tới

Số: 37 dòng, cả 37 ở nhánh C, nhánh không có sổ nào; nhánh P không có dòng nào ở cả bốn lượt. Các dòng C dựa vào
(`WithRecord`, `AppFrame`, `RecordLink`) đã tới người dựng P ba lối: ô «linh kiện» của tờ đề bài dựng màn kê mọi linh
kiện của sổ và khung của loại màn (`components`, `frameOf` ở `scripts/brief-readers.mjs`); ô «bố cục» nêu linh kiện repo
giữ cho cặp đối tượng × việc (`keptFor`, nêu `WithRecord`); trang luật có câu «A record opened from a list opens with
`WithRecord` … Never build a panel, a sheet or a page of a screen's own for it» (`scripts/apply.mjs`). Đề bài 0032 (mục
29.5) thêm dòng phích. **Không dựng gì thêm.**

### Đường ba: đọc mà vẫn chọn khác

Số: 6 dòng, chỉ ở lượt mốc, và yếu (tờ 29.1, «Điều thấy được» điểm 2: dòng sổ là cách người chạy đọc lời anh, và anh sau
đó chọn đúng cách người dựng đọc). Dáng duy nhất là bề mặt của ngăn hồ sơ, và nó đã có người giữ: phép kiểm
`record-layout` và bài kiểm trong trình duyệt đo bề mặt (`references/checks.md`, «A record beside a list» và phần đọc
hộp thoại hay tấm theo dòng sổ). Từ khi anh nói «Phủ từ phải», không còn dòng nào. **Không thêm cổng.**

### Ba phần còn mở của mục 28.3

Mục 29.1 không xếp phần nào: thước độ lệch không đọc lời đáp trên tờ quyết, ngoại lệ hay ghi chú của dòng sổ. Nên mỗi
phần là một câu cho anh.

- **Lời bác không đổi gì** (`decide-records-a-refusal-and-changes-nothing`). Anh bác hay đáp một giá trị khác cho một dòng
  của sổ quyết định; `decide` chỉ ghi lời ấy vào ghi chú của dòng (`recordAnswers` ở `scripts/decide.mjs`). Bản thiết kế
  chỉ được ghi khi anh «giữ» (`confirmInBlueprint`), khi anh đáp lời về vai màu (`roleWords`), hay khi anh đáp một câu hỏi
  lại chính một lựa chọn của bản thiết kế (`choiceAskedAgain`); một giá trị khác trên dòng sổ thì không. Kho vẫn giữ giá
  trị bị bác, và kiểm định đếm dòng là đã đáp (`audit.mjs`: dòng phán đoán mang trạng thái `recorded`, nằm trong nhóm đã
  đáp). Đó là phạm thẳng N2. Thấy hai lần ở bốn lượt đo. Ở lượt 26.6, ca b, lời anh về màu nguồn đi vào tờ quyết và
  plugin ghi «trả lời khác, không lệnh nào đổi gì». Ở lượt 26.7, ca b, lời «Phủ từ phải» của anh được đáp qua
  `decide --answers` trên dòng sổ về cách mở hồ sơ cạnh danh sách (`record-panel`), và dòng vẫn ghi «cạnh danh sách»
  (`beside`) (sổ ghi của lượt, `case-b/notes.md`, mục ghi lời anh). Cả hai lời là chữ, không phải một giá trị, nên dáng
  giống mà không phải điều lệch đếm được; cả hai là đúng chỗ việc B nói thật. Sửa chạm `scripts/`, chữ của
  `checks.md` và `contract.md`, và một phép kiểm của công cụ repo chép về: cổng màu gốc (M11). Bản
  sửa đầu ở PR 316 bị gỡ vì dòng báo «chưa thực hiện» không rời đi khi giá trị đã đổi bằng tay (quyết định 0191); bản ở
  đây so với giá trị đã bị bác, nên dòng rời đi khi giá trị khác.
- **Ngoại lệ viết cạnh luật không lên tờ nào** (`decide-exceptions-not-read`). Sửa cần một mục mới trên danh sách đóng
  của cổng, tức đổi hợp đồng. Không thấy ở màn nào của bốn lượt; chỉ ở bước thiết lập ca d. Lối để người dựng xin đi khác
  một luật đã có (`decide --propose`, đề bài 0029).
- **Hướng dẫn viết lại dòng đã đáp** (`decide-guide-rewrites-an-answered-row`). Sửa cần đổi công cụ repo chép về và hợp
  đồng. Tờ 29.1 nêu dòng `record-panel` nói `beside` ở lượt 26.6 và 26.7 sau khi anh nói «Phủ từ phải». Máy đọc git và
  thấy nguyên nhân khác: dòng ấy lấy từ lựa chọn `record_panel` của bản thiết kế, và lựa chọn ấy chưa theo lời anh vì hai
  lỗi thiết lập, đã sửa ở mục 26.7 (commit 4947131: lệnh ghi sổ cấu trúc kéo `record_panel` theo lời anh) và 26.8 (commit
  a5f041d: plugin chạy hướng dẫn ngay sau đó). Phần này không làm dòng ấy sai, nên không có lý do kéo nó vào đây.

### Hai việc đề bài này dựng

- **A. Thước độ lệch không đếm phần riêng của màn, vẫn đếm bản chép.** Một tên mà màn này định nghĩa mới, và không vẽ
  ở tệp khởi động ứng dụng hay khung, thì không là điều lệch; mọi thứ nó vẽ vẫn được đọc riêng như hôm nay. Một tên mà
  lượt chạy đã định nghĩa mới ở tệp của một màn khác cùng ca, cùng lượt, rồi màn này định nghĩa lại, là bản chép, và vẫn
  bị đếm ở màn chép (vế hai của luật). Ngăn hồ sơ tự dựng của nhánh C vẫn bị đếm một lần mỗi màn, ở `Sheet` mà nó vẽ;
  khung tự dựng của C (`AppNav` ở `src/App.tsx`) vẫn bị đếm. Thước M1 không đổi. Luật này cũng bỏ khỏi độ lệch 13 tên P
  tự đặt mà không khai; chỉ M1 còn bắt chúng, như M1 bắt hôm nay.
- **B. Lời đáp của anh được thực hiện, hay được nói thật là chưa.** Một giá trị anh đáp cho một lựa chọn của bản thiết kế
  được ghi vào bản thiết kế và hướng dẫn chạy lại. Một lời bác, hay chữ không đọc ra giá trị: ghi như hôm nay, và kiểm
  định không coi dòng ấy là đã đáp cho tới khi kho thôi giữ điều bị bác.

Ước theo tờ 29.1, từ lượt 26.6: độ lệch của P bớt nhiều nhất 86 trong 102 dòng (73 tên đã khai, 13 chưa), còn 16 (6 bản
chép, 6 trạng thái chưa kể, 4 liên kết trang), trên 16 trong 24 lượt dựng màn, mỗi lượt một dòng; của C bớt nhiều nhất 105
trong 154, còn 49 (18 bản chép như `Notice`, `Field`, `Loading` ở màn đơn hàng, 12 `Sheet` bên cạnh `WithRecord`, 10
trạng thái chưa kể, 6 khung tự dựng, 3 liên kết trang). Trong 31 dòng loại 2 của C từ lượt 26.6, 18 dòng còn, mỗi lần đi
vòng một dòng sổ còn đếm một lần; 12 dòng rời là tên của chính ngăn tự dựng (đếm hai lần cùng một việc), và 1 dòng
(`MoHoatDong`, nút tự dựng thay `RecordLink`) rời thước này nhưng thước nhất quán D1 đã bắt nó theo nhu cầu `button`.
Ngưỡng độ lệch (P không lệch ở màn nào) vẫn chết ở 16 lượt dựng màn ấy: 10 vì hai chỗ trống ở đường một, 6 vì bản chép
mà luật đã cấm.

### Điều máy tự chọn và khai

Anh gạch được mỗi điều khi duyệt. M2 đến M4 cắt một thước chặn, nên không phải điều máy tự quyết: duyệt 1a là duyệt đúng
đường cắt của M2 đến M4, và câu 1 nêu chúng. M11 đổi một phép kiểm của công cụ repo chép về và chữ của hợp đồng, nên
duyệt 3a là duyệt M11, và câu 3 nêu nó. Các điều còn lại dễ đổi lại, nên không hỏi riêng.

- **M1.** Loại của tờ 29.1 dùng như máy đã đọc. Số «sẽ đổi bao nhiêu» là ước từ các dòng của tờ ấy, không đếm lại; số
  thật lấy ở lượt đo cuối.
- **M2.** «Phần riêng của màn», với bộ đếm: một tên mà màn này định nghĩa mới (đúng cách bộ đếm đã đọc «định nghĩa
  mới» hôm nay), không vẽ ở tệp khởi động ứng dụng hay vẽ khung (`src/main.*`, `src/App.*` và mọi `layout.*` dưới một
  thư mục `app/`), và không phải bản chép. Bản chép là một tên mà lượt chạy đã định nghĩa mới ở tệp của một màn khác cùng
  ca, cùng lượt, trước màn này (giữa gốc của bản sao và đầu màn này), rồi màn này định nghĩa lại: nó vẫn bị đếm ở màn
  chép; màn đầu định nghĩa nó vẫn được gạch, vì lúc đếm màn ấy bản chép chưa có. Bộ đếm chỉ phân biệt được khi biết gốc
  của bản sao (`--since`); không có nó, L15 không gạch gì và bộ đếm nói vì sao. Gốc của màn
  đi theo luật này, không cần luật riêng. Bộ đếm không đọc `design/parts.json` (bản chụp sổ không chép nó), nên danh sách
  tệp khung là danh sách cố định trên.
- **M3.** Đó là một lần gạch của máy, luật `L15`, có lý do, như L1 đến L5, chỉ ở độ lệch. Ô `deviation-counted` (số trước
  khi gạch) giữ nghĩa của bản 6, nên vẫn so được với bốn lượt đo giai đoạn 26. M1 vẫn đếm phần riêng của màn khi người dựng
  không khai.
- **M4.** Định nghĩa lên bản 7; ngưỡng lên bản 8, chỉ để trỏ sang định nghĩa bản 7, không đổi số nào.
- **M5.** Đường hai không dựng gì, vì các lối đã kê ở trên.
- **M6.** Đường ba không thêm cổng. Gác sang giai đoạn 30, mở lại khi một lượt đo thấy người dựng nêu một dòng sổ đã chốt
  bằng chữ của mình rồi dựng khác, ở chỗ không phép kiểm nào giữ dòng ấy.
- **M7.** `decide` chỉ thực hiện một lời đáp đúng là một giá trị của lựa chọn duy nhất mà dòng ấy lấy từ bản thiết kế:
  một trong các giá trị lựa chọn có (như `change --to` nhận), hay, với màu nguồn, đúng một màu `#rrggbb`, viết lại một
  cách duy nhất, chữ thường (`#0A7F3F` thành `#0a7f3f`), để giá trị bản thiết kế, vế `about` và mục của tệp lời đáp là
  cùng một chuỗi mà luật mang lời so. Chữ không bao giờ được đọc thành giá trị. Sau một lời bác, giá trị thay đi qua `change --to` như hôm nay, tức một câu cho anh.
- **M8.** Kiểm định cho dòng phán đoán mà lời đáp cuối là lời bác (hay chữ không đọc ra giá trị) trạng thái mới
  `refused`, không nằm trong nhóm đã đáp, chừng nào dòng còn là dòng đã bị bác: với dòng lấy từ bản thiết kế, giá trị còn
  là giá trị mà vế `about` của ghi chú nêu; với dòng khác, chữ trước lời đáp còn y nguyên.
- **M9.** Bài kiểm mới của plugin nằm ở tệp mới, không nới tệp đã có (chốt chặn phình mã của quyết định 0190). Bài ở
  `test-answered-rows-kept.mjs` đang ghim giới hạn «lời bác không đổi gì» như nó là thì viết lại theo điều mới. Mã mới
  cũng vậy: `decide.mjs`, `audit.mjs` và `status.mjs` đã đứng đúng trần của `tools/file_size.json`, nên phần việc B sửa
  ở mỗi tệp được tách ra tệp mới trong cùng PR (bước 3 của Plan).
- **M10.** Cách máy đọc dòng `record-panel` nói `beside` (hai lỗi thiết lập đã sửa, không phải phần hướng dẫn viết lại).
  Gạch M10 thì khuyến nghị của câu 4 nên xét lại.
- **M11.** Cổng màu gốc (phép kiểm `owner-calls` của công cụ repo chép về) đòi, cho một nhánh đổi màu gốc, một dòng chờ
  mục `source-color:<giá trị>` mà anh «giữ», giá trị đọc nguyên văn từ dòng `--primary` cuối của `:root`
  (`rootColour`, `colourItem`). Hướng dẫn không viết màu anh đáp vào đó: nó viết màu chính đã giải cho đủ tương phản, dạng
  oklch, và độ sáng có thể dời (`solvePrimary`, `asWritten`, `formatOklch` ở `theme.mjs`, `color.mjs`). Ở chính kho này,
  bản thiết kế nói `#0246ff` mà `src/index.css` viết `--primary: oklch(0.51 0.274 263.68)`. Nên một dòng chờ ghi màu anh
  đáp không khớp gì, còn một dòng ghi màu của tệp kiểu thì đặt chữ ký anh lên một giá trị anh chưa thấy. Máy chọn: không
  ghi dòng chờ hay lời nào thay anh; đổi cổng, và giữ tên anh trên dòng sổ qua lượt chạy hướng dẫn.
  - **Tên anh còn trên dòng sau khi hướng dẫn chạy.** Hôm nay `decide` ghi vào ghi chú của dòng lấy từ bản thiết kế
    giá trị dòng đang mang (`about source_color <giá trị cũ>`, `valueSaid` ở `scripts/answered-rows.mjs`), và hướng dẫn
    chỉ mang lời anh sang dòng nó viết lại khi dòng ấy nói đúng giá trị ấy (quyết định 0191). Thực hiện H mà ghi chú vẫn
    nói giá trị cũ thì dòng thành dòng của hướng dẫn, không tên anh, và lối dưới không bao giờ mở. Nên khi `decide` thực
    hiện một giá trị, ghi chú nói giá trị nó đặt vào (`about <khoá> <giá trị mới>`), cho mọi giá trị việc B thực hiện,
    không chỉ màu. Điều `valueSaid` giữ («lời anh không được mang sang một giá trị anh chưa thấy») vẫn đứng: H là chính
    giá trị anh gõ. Lời bác hay chữ không đọc ra giá trị thì ghi chú vẫn nói giá trị cũ, như hôm nay; trạng thái
    `refused` (M8) đọc đúng vế ấy.
  - **Lối mới của cổng.** Với nhánh đổi màu gốc, `owner-calls` nhận khi cả ba điều đứng. (1) Dòng sổ `source-color` mang
    một lời đáp của anh còn đứng, «giữ» hay một giá trị, và H là giá trị vế `about source_color H` của ghi chú nêu, một
    màu `#rrggbb` bằng màu nguồn bản thiết kế mang ở đầu nhánh. Lời «giữ» hôm nay chỉ nói giá trị ở vế `about`; lời giá trị
    việc B thực hiện cũng nói ở đó (mục «Tên anh còn trên dòng» ở trên). Cổng tự xét lời ấy đi qua kênh lời đáp (lời ở
    `decision:source-color` không nằm trong số lời không khớp, `unmatched`), không dựa vào việc phép kiểm `decision-sheet`
    đỏ; lớp có chữ ký giữ nó như mọi lời khác. Không có lời như thế thì không có H: màu nguồn đọc từ một tệp thiết kế,
    ghi «không bao giờ là lời anh» (quyết định 0176, `scripts/init.mjs`, `scripts/setup-foundation.mjs`), hay một đề
    xuất của hướng dẫn anh chưa xác nhận. Khi ấy nhánh dời màu chính, kể cả vì mức AAA, đi theo luật hôm nay: một câu hỏi
    cho màu viết ra. Một câu, chỉ khi anh chưa từng đáp màu nguồn hay chỉ đáp trước bản 0.133.0, khi lời đáp chưa ghi giá trị. (2) Mỗi đầu vào của phép giải mà nhánh đổi so với nhánh gốc là một lựa chọn của bản thiết kế mà
    dòng sổ của nó mang lời anh đáp trên nhánh này, qua kênh, đúng giá trị ấy: màu nguồn H, mức tiếp cận (mức AAA dời màu
    chính: ở kho này `#0246ff` cho `oklch(0.51 0.274 263.68)` ở mức AA và `oklch(0.474 0.263 263.68)` ở mức AAA), họ
    trung tính. Mọi đầu vào không ai đáp phải bằng nhánh gốc: phần màu khi rê chuột của `design/theme.json`
    (`primaryHover`, không phép kiểm nào giữ), `--background` mà tệp kiểu khai ngoài khối của plugin, một lựa chọn
    không có lời anh trên nhánh này, và chính mã giải: bản chép công cụ của nhánh (`theme.mjs`, `color.mjs`) phải là bản
    của nhánh gốc. Nên một nhánh nâng bản đổi `solvePrimary` mà dữ liệu y nguyên không qua lối này, như hôm nay nó đỏ.
    Sửa tay công cụ đã chép là chỗ hở có từ hôm nay, không phải chỗ hở mới. (3) Dòng `--primary` của `:root` đúng bằng màu mà chính bộ dựng chủ đề của công cụ
    (`buildTheme`) giải từ các đầu vào ở đầu nhánh, trên cùng tệp kiểu mà phép kiểm `generated` đọc (`loadStyles(...).css`,
    các tệp nhập đã gộp vào), và một lỗi phông chữ được xử như `generated` xử (dựng lại không có phông), để một lỗi phông
    không liên quan không làm `owner-calls` đỏ. Thiếu một điều thì là luật hôm nay. Phép giải là tất định: `solvePrimary`
    chỉ đọc H, nền, ngưỡng của mức tiếp cận và phần màu khi rê chuột, đều đọc được trong kho. `--primary` sửa tay thì cổng
    đỏ như hôm nay. Dòng chờ `source-color:…` anh «giữ» vẫn được nhận như hôm nay.
  - Đó là đổi công cụ repo chép về và chữ của hợp đồng, nên lên phiên bản plugin; repo đã cài nhận nó khi nâng bản.
    `owner-calls.mjs` đứng đúng trần độ dài (1890 dòng), nên phần mới nằm ở tệp mới.
  - Một giá trị được thực hiện cũng ghi một mục trên ghi chú phát hành (`design/release-notes.md`), như `decide` làm hôm
    nay cho lời đáp đổi một luật: phép kiểm `release-notes` đỏ ở nhánh đổi một lựa chọn của bản thiết kế mà không thêm
    mục (`references/contract.md`, mục «Not a ledger: the release notes»).

## Charter fit

- **G3, C1 (điều đã quyết được tuân thủ tuyệt đối; độ lệch):** thước C1 nay đếm phần lớn là điều luật của plugin cho
  phép. Một thước chặn đếm sai thì không cho anh biết tuân thủ thật ra sao. Việc A làm nó đếm đúng điều nó nói: thôi đếm
  phần riêng luật cho phép, vẫn đếm bản chép luật cấm.
- **N2 (điều đã quyết thì tuân thủ tuyệt đối):** lời bác của anh mà kho vẫn giữ giá trị bị bác là phạm N2 ngay trong công
  cụ của plugin. Việc B sửa chỗ ấy.
- **N1 và G2 (người quyết, máy kiểm; anh chỉ xuất hiện ở quyết định thật của mình):** đề bài không thêm câu nào trong lúc
  dựng. Nó từ chối đường «mỗi tên đã khai thành một đề xuất» vì đường ấy đặt khoảng bốn tên mỗi màn trước anh. Việc B
  không hỏi thêm: một giá trị anh đã đáp được thực hiện mà không hỏi lại. Căng: sau một lời bác, giá trị thay vẫn qua một
  câu (M7); theo N1 máy có thể tự chọn rồi khai, nhưng màu nguồn nằm trong danh sách khó hoàn tác, nên giữ như hôm nay.
  M11 không ghi lời nào thay anh: cổng màu gốc đọc chính lời anh đáp và tự tính lại màu viết ra từ đó.
- **N8 (đổi luật hơn lách luật) và N4:** hai chỗ trống lặp lại ở đường một là hai dòng thiếu, mỗi dòng nên được thêm một
  lần cho mọi màn. Câu 2 hỏi có làm ngay không.
- **N3 (lệnh kiểm là phương tiện):** không thêm cổng nào cho đường hai, ba; không thêm sổ. M11 không thêm phép kiểm: nó
  cho phép kiểm màu gốc đã có đọc thêm một lối lời anh đã đi. Đổi thước không làm tăng số
  dòng có lệnh kiểm.
- **Căng, nói thẳng:** đổi định nghĩa của một thước sau khi đã thấy số trông như dời cột gôn. Ba điều giữ: câu định nghĩa
  không đổi, chỉ cách đếm khớp lại với nó; ngưỡng không đổi; ô `deviation-counted` giữ nghĩa cũ để so với giai đoạn 26.
  Lối «tối ưu sai» mà đường hướng ghi cho C1 là «quyết ít đi để không có gì mà lệch»; đề bài này không bớt dòng sổ nào.
- **N9:** không câu nào ở đây là lựa chọn về hình; bốn câu là về thước và về cách lệnh làm, nên dùng chữ, ngắn.

## Acceptance criteria

Mỗi tiêu chí kiểm được bằng một lệnh (bài kiểm ở mục Test plan).

1. `tools/scoreboard_count.mjs m1 --ledgers` (độ lệch): một tên màn này định nghĩa mới, không phải bản chép, chỉ vẽ
   trong tệp của màn (phần ghép, gốc của màn) nằm ở `struck` với luật `L15` và lý do, không ở `found`. Với `--since` là
   gốc của bản sao: một tên lượt chạy đã định nghĩa mới ở tệp của màn khác cùng ca, cùng lượt, rồi màn này định nghĩa lại
   (`Notice` ở màn khách hàng, rồi lại ở màn đơn hàng) vẫn ở `found` khi đếm màn thứ hai; ở màn đầu, đếm trước khi có bản
   chép, nó ở `struck`. Không có `--since`: L15 không gạch gì, và kết quả nói vì sao.
2. Cùng lệnh: thứ mà phần riêng ấy vẽ vẫn được đọc riêng: một `Sheet` của thư viện mà sổ không có, vẽ trong
   `CustomerSheet` tự dựng, vẫn ở `found`.
3. Cùng lệnh: một tên bản dựng tự định nghĩa mà vẽ ở tệp khởi động ứng dụng hay tệp khung (M2) vẫn ở `found`.
4. Không có `--ledgers` (M1): phần riêng của màn vẫn được đếm như hôm nay; danh sách đã khai vẫn do người soát gạch.
5. `docs/scoreboard/definition.json` bản 7: định nghĩa và cách đếm của độ lệch nói luật L15 bằng lời; `changed_by` nêu đề
   bài này và lời duyệt của anh; `thresholds.json` bản 8 trỏ sang định nghĩa bản 7 và các luật ngưỡng y như bản 7;
   `versions.json` có dấu của hai bản mới. `make check` xanh.
6. `decide --answers` với `ID GIÁ_TRỊ`, ở dòng lấy từ một lựa chọn của bản thiết kế, giá trị hợp lệ theo M7: bản thiết
   kế mang giá trị ấy, tên anh và ngày; hướng dẫn đã chạy; dòng đứng tên anh và không bị hỏi lại; tệp lời đáp giữ lời;
   ghi chú phát hành có một mục mới; cổng xanh, kể cả `release-notes` và `owner-calls`. Đúng cho `conformance-level` và
   `source-color`. Ghi chú của dòng nói giá trị mới (`about <khoá> <giá trị mới>`); sau khi hướng dẫn chạy, dòng vẫn
   mang tên anh. Tệp lời đáp của lượt có cả hai chỗ: `decision:<id>` (ghi chú của dòng) và `blueprint:<khoá>` (lựa chọn của bản thiết
   kế, `answers.mjs`). Với `source-color`, và với `conformance-level` khi màu nguồn đã có lời anh còn đứng (mức AAA dời
   màu chính), danh sách chờ không có dòng mới và không có lời nào anh không nói; `owner-calls` xanh theo ba điều của
   M11. Khi màu nguồn chưa từng có lời anh, hay chỉ có lời đáp trước bản 0.133.0 không ghi giá trị, thực hiện mức AAA làm `owner-calls` hỏi một câu cho màu viết ra, như hôm nay. Mỗi điều sau làm `owner-calls` đỏ: sửa tay
   `--primary` sau đó; dòng sổ mang một lời không qua kênh lời đáp; nhánh cũng đổi phần màu khi rê chuột hay
   `--background` của tệp kiểu, hay một lựa chọn mà anh không đáp trên nhánh.
7. `decide --answers` với lời bác, hay chữ không là giá trị (`AAA please`): ghi như hôm nay và không ghi gì khác; kiểm
   định cho dòng trạng thái `refused`, không tính vào số đã đáp của bậc.
8. `status` kê mỗi dòng `refused`: mã dòng, ai bác, ngày, điều kho còn giữ, và với lựa chọn của bản thiết kế, lệnh đổi
   (`change ID --to GIÁ_TRỊ`). Đổi giá trị bằng tay rồi chạy hướng dẫn: dòng ấy không còn trong danh sách và không còn
   `refused` (bài kiểm của PR 316 vẫn xanh).
9. Tờ quyết sau khi đáp: lời đã thực hiện được kê là đã thực hiện; câu «no command changes anything» chỉ còn cho lời bác
   và chữ không đọc ra giá trị.
10. `limits.json`: `decide-records-a-refusal-and-changes-nothing` đóng, ghi chú nói điều đã làm và điều không làm (chữ
    không được đọc thành giá trị). `checks.md`, mục «What decide reads and writes», thay câu «A refusal is recorded and
    nothing else changes»; mục «Held, claimed, recorded» thêm trạng thái `refused` của kiểm định bên cạnh `recorded`.
11. Kế hoạch: phần nào anh không nhận ở câu 2 và câu 4 có dòng gác ở giai đoạn 30 kèm «Mở lại khi»; đường ba cũng vậy
    (M6). Lệnh của quyết định 0192 in `[30]` cho hai dòng của câu 4 khi anh chọn 4a, và `closed` cho dòng lời bác.

## Domain impact

Không đổi `ontology/`. Đổi lời, cần anh xem cùng lúc duyệt:

- `docs/scoreboard/definition.json` (bản 7) và `docs/scoreboard/thresholds.json` (bản 8, chỉ trỏ), `versions.json`: thước
  độ lệch có luật L15. Đây là đổi thước, của anh.
- `docs/plan/plan.json`, nếu anh chọn 1a: dòng «xong khi» đầu của giai đoạn 31 nói «cùng định nghĩa bản 6 và ngưỡng bản
  7», sửa thành bản 7 và bản 8; mục 31.2 nói «cùng thước», sửa thành «cùng thước bản 7». Cả hai trong commit ghi lời
  duyệt. Thêm dòng gác cho phần không nhận; dòng gác «ba phần còn mở của mục 28.3» ở giai đoạn 29 tách theo câu 3 và câu 4.
- `plugins/design-assembly/references/checks.md`: `decide` ghi giá trị anh đáp vào bản thiết kế và chạy hướng dẫn, tức
  ghi ra ngoài chỗ câu hỏi nằm (hôm nay chỉ lời «giữ», lời về vai màu và câu hỏi lại một lựa chọn của bản thiết kế làm
  vậy), và thêm một mục ghi chú phát hành; kiểm định có trạng thái `refused`, ở mục «What decide reads and writes» và
  mục «Held, claimed, recorded»; phép kiểm `owner-calls` nhận màu gốc giải từ lời anh đáp ở dòng sổ `source-color`
  (M11), ở bảng phép kiểm và ở mục về câu chỉ chủ repo đáp.
- `plugins/design-assembly/templates/tools/design-assembly/` (công cụ repo chép về): `owner-calls` có thêm lối nhận ấy, ở
  một tệp mới vì `owner-calls.mjs` đứng đúng trần độ dài. Repo đã cài nhận nó khi nâng bản.
- `plugins/design-assembly/references/contract.md`: chữ về điều cổng nhận cho màu gốc. Phiên bản plugin lên một bậc, và
  dấu các cây mẫu và lệnh mà `make plugin-version-check` giữ.
- `plugins/design-assembly/references/limits.json`: một dòng đóng; hai dòng của câu 4 ghi giai đoạn gác.
- Repo đã cài, khi nâng bản: dòng anh đã bác mà kho còn giữ giá trị cũ sẽ hiện `refused` và bậc có thể tụt. Đó là đúng sự
  thật, nhưng là thay đổi anh thấy.
- Nếu anh chọn 2b: thêm hai chỗ đổi hợp đồng (câu 2), kê ở câu ấy.

## Plan

Mỗi bước một PR, ở mục 29.4.

1. Bài kiểm đỏ của mục Test plan, chạy đỏ trên bản lúc ấy, lưu lượt đỏ vào `docs/trials/item-29-4-<việc>-red-run.txt`.
2. Việc A: luật L15 ở `tools/scoreboard_strikes.mjs`; ở `tools/scoreboard_count.mjs`, «định nghĩa mới» tách làm hai:
   tên màn này định nghĩa (đầu màn tới cuối màn) và tên các màn trước của lượt đã định nghĩa (gốc của bản sao, `--since`,
   tới đầu màn này), để L15 biết bản chép; và danh sách cố định của tệp khởi động và khung. L15 dựa vào `--since` là gốc
   của bản sao, như lệnh đếm một màn của ca đã truyền (`countCaseBuild` ở `tools/scoreboard_case_copies.mjs`); gọi
   `scoreboard_count.mjs m1` không có `--since` thì L15 không gạch gì và kết quả nói không tách được màn đầu với bản
   chép. Không đổi bản chụp sổ (`tools/scoreboard_case_copies.mjs`). Định nghĩa bản 7, ngưỡng bản 8. Tiêu chí 1 đến 5.
3. Việc B: `decide` thực hiện giá trị, ghi chú của dòng nói giá trị mới, với mục ghi chú phát hành; cổng màu gốc nhận
   màu giải từ lời anh, chỉ khi mọi đầu vào khác của phép giải là lời anh hay bằng nhánh gốc (M11); kiểm định
   `refused`; dòng của `status`; câu của tờ quyết; `checks.md`, `contract.md`, `limits.json`; lên phiên bản plugin. Tiêu
   chí 6 đến 10. `decide.mjs` (2448 dòng), `audit.mjs` (1144), `status.mjs` (1324) và `owner-calls.mjs` (1890) đứng đúng
   trần của `tools/file_size.json`: theo quyết định 0190, phần việc này sửa ở mỗi tệp được tách ra tệp mới trong cùng PR
   (việc thực hiện giá trị và đọc lời bác ra một tệp `scripts/` mới mà `decide.mjs`, `audit.mjs` và `status.mjs` gọi;
   lối nhận màu gốc ra một tệp mới của công cụ mà `owner-calls.mjs` gọi), để không tệp nào vượt trần; không viết lại lớn.
4. Kế hoạch và dòng gác theo lời anh. Tiêu chí 11.

## Test plan

Mỗi bài chạy đỏ trước khi có mã, rồi xanh ở cùng PR. Mọi bài chạy trên repo bỏ đi; không gọi mô hình hay mạng.

| Bài kiểm                                                                | Khẳng định                                                                                                                                                                                                                                                                                                   | Vì sao đỏ hôm nay                                                                                                                                                                                                                  |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tools/scoreboard_count_test.mjs`                                       | độ lệch: phần ghép tự đặt tên và gốc của màn vẽ ở trang của đường dẫn nằm ở `struck`, luật `L15` (tiêu chí 1)                                                                                                                                                                                                | `whyStruck` ở `tools/scoreboard_strikes.mjs` trả `null`, tức đếm, cho mọi tên bản dựng tự định nghĩa; gốc màn chỉ được gạch khi nạp qua `src/screens.ts` (`loadedScreen`)                                                          |
| `tools/scoreboard_count_test.mjs`                                       | `CustomerSheet` tự dựng vẽ `Sheet` mà sổ không có: `CustomerSheet` bị gạch, `Sheet` vẫn đếm (tiêu chí 2)                                                                                                                                                                                                     | cả hai đều đếm                                                                                                                                                                                                                     |
| `tools/scoreboard_count_test.mjs`                                       | `AppNav` tự định nghĩa, vẽ ở `src/App.tsx`: vẫn đếm (tiêu chí 3)                                                                                                                                                                                                                                             | xanh hôm nay; giữ cho L15 không nuốt khung tự dựng                                                                                                                                                                                 |
| `tools/scoreboard_count_test.mjs`                                       | `Notice` định nghĩa mới ở màn khách hàng rồi lại ở màn đơn hàng: ở `struck` (L15) khi đếm màn đầu, ở `found` khi đếm màn thứ hai (tiêu chí 1)                                                                                                                                                                | đỏ ở vế đầu: hôm nay cả hai màn đều đếm; vế sau giữ cho L15 không nuốt bản chép                                                                                                                                                    |
| `tools/scoreboard_count_test.mjs`                                       | không có `--since`: L15 không gạch gì, và kết quả nói không tách được màn đầu với bản chép (tiêu chí 1)                                                                                                                                                                                                      | đỏ ở vế «nói vì sao»: hôm nay kết quả không nói gì về L15 hay về `--since`                                                                                                                                                         |
| `tools/scoreboard_count_test.mjs`                                       | M1, không `--ledgers`: phần riêng của màn vẫn đếm; số trước khi gạch không đổi khi có L15 (tiêu chí 4, M3)                                                                                                                                                                                                   | xanh hôm nay; giữ M1 và ô `deviation-counted`                                                                                                                                                                                      |
| `tools/scoreboard_test.mjs`                                             | định nghĩa bản 7 và ngưỡng bản 8 có dấu trong `versions.json`; ngưỡng bản 8 bằng bản 7 trừ chỗ trỏ (tiêu chí 5)                                                                                                                                                                                              | chưa có hai bản ấy                                                                                                                                                                                                                 |
| `plugins/design-assembly/tests/test-answers-carried-out.mjs` (mới)      | `conformance-level AAA` và `source-color #0a7f3f`: bản thiết kế mang giá trị, tên, ngày; hướng dẫn đã chạy; dòng đứng tên anh, không bị hỏi lại; một mục ghi chú phát hành; cổng xanh (tiêu chí 6)                                                                                                           | `recordAnswers` ở `scripts/decide.mjs` chỉ viết lại ghi chú của dòng sổ; bản thiết kế không mang giá trị anh đáp                                                                                                                   |
| `plugins/design-assembly/tests/test-answers-carried-out.mjs`            | `source-color #0a7f3f` được thực hiện: danh sách chờ không có dòng mới; `owner-calls` không báo màu gốc vì `--primary` của `:root` bằng màu `buildTheme` giải từ `#0a7f3f`; sửa tay `--primary` sau đó thì `owner-calls` đỏ; một lời ở dòng sổ không qua kênh lời đáp thì `owner-calls` đỏ (tiêu chí 6, M11) | cổng chỉ nhận một dòng chờ `source-color:<giá trị>` anh «giữ», giá trị đọc nguyên văn từ `--primary`: một nhánh đổi màu gốc mà chỉ có lời ở dòng sổ `source-color` thì `owner-calls` đỏ, «the waiting list holds no answer for it» |
| `plugins/design-assembly/tests/test-answers-carried-out.mjs`            | `source-color #0a7f3f` đáp, thực hiện, rồi hướng dẫn chạy: dòng sổ `source-color` vẫn đứng tên anh, ghi chú nói `about source_color #0a7f3f`, và `owner-calls` xanh (tiêu chí 6, M11)                                                                                                                        | ghi chú vẫn nói giá trị cũ, nên hướng dẫn viết dòng thành dòng của nó, không tên anh (quyết định 0191); và cổng chỉ nhận một dòng chờ anh «giữ»                                                                                    |
| `plugins/design-assembly/tests/test-answers-carried-out.mjs`            | màu nguồn H anh đáp và thực hiện, mà nhánh cũng đổi phần màu khi rê chuột (`primaryHover`) hay `--background` ngoài khối: `owner-calls` đỏ; chỉ H: xanh (tiêu chí 6, M11)                                                                                                                                    | vế đỏ đỏ như hôm nay; vế xanh đỏ hôm nay vì cổng chỉ nhận một dòng chờ anh «giữ»                                                                                                                                                   |
| `plugins/design-assembly/tests/test-answers-carried-out.mjs`            | kho mẫu có màu nguồn anh đã «giữ» (ghi chú `confirmed by …; about source_color #0246ff`): `conformance-level AAA` đáp và thực hiện dời màu chính; `owner-calls` xanh, không dòng chờ mới (tiêu chí 6, M11)                                                                                                   | màu gốc đổi mà không có dòng chờ `source-color:<giá trị>` anh «giữ»: `owner-calls` đỏ                                                                                                                                              |
| `plugins/design-assembly/tests/test-answers-carried-out.mjs`            | kho mẫu có màu nguồn đọc từ tệp thiết kế, chưa có lời anh: `conformance-level AAA` thực hiện dời màu chính; `owner-calls` đỏ và nói câu hỏi cho màu viết ra, như hôm nay (tiêu chí 6, M11)                                                                                                                   | xanh hôm nay ở vế đỏ; giữ cho lối mới không nhận màu nguồn không ai đáp                                                                                                                                                            |
| `plugins/design-assembly/tests/test-answers-carried-out.mjs`            | `source-color #0A7F3F`: bản thiết kế, vế `about` và mục `blueprint:source_color` của tệp lời đáp đều là `#0a7f3f`; tệp lời đáp có cả `decision:source-color` và `blueprint:source_color` (tiêu chí 6, M7)                                                                                                    | `decide` chưa thực hiện giá trị nào                                                                                                                                                                                                |
| `plugins/design-assembly/tests/test-answers-carried-out.mjs`            | nhánh nâng bản đổi bản chép `theme.mjs` (phép giải khác), dữ liệu y nguyên, màu chính dời: `owner-calls` đỏ (M11, điều 2)                                                                                                                                                                                    | xanh hôm nay ở vế đỏ; giữ cho lối mới không nhận mã giải khác                                                                                                                                                                      |
| `plugins/design-assembly/tests/test-answers-carried-out.mjs`            | một lỗi phông chữ không liên quan: `owner-calls` vẫn xét màu như `generated` (dựng lại không có phông), không đỏ vì phông (M11)                                                                                                                                                                              | lối mới chưa có                                                                                                                                                                                                                    |
| `plugins/design-assembly/tests/test-owner-calls.mjs` (bài đã có)        | một nhánh đổi màu gốc với dòng chờ `source-color:<giá trị>` anh «giữ» vẫn xanh như hôm nay; không dòng chờ, không lời ở dòng sổ: vẫn đỏ                                                                                                                                                                      | xanh hôm nay; giữ cho lối mới không nới lối cũ                                                                                                                                                                                     |
| `plugins/design-assembly/tests/test-answers-carried-out.mjs`            | `conformance-level AAA please` và lời bác: không ghi gì ngoài như hôm nay; kiểm định cho `refused` (tiêu chí 7)                                                                                                                                                                                              | `audit.mjs` cho mọi dòng phán đoán trạng thái `recorded`, nằm trong `ANSWERED`                                                                                                                                                     |
| `plugins/design-assembly/tests/test-answers-carried-out.mjs`            | `status` kê dòng bị bác với điều kho còn giữ và lệnh đổi; đổi giá trị rồi chạy hướng dẫn thì hết (tiêu chí 8)                                                                                                                                                                                                | `status` không có dòng ấy: bản đầu của PR 316 đã gỡ nó (quyết định 0191)                                                                                                                                                           |
| `plugins/design-assembly/tests/test-answers-carried-out.mjs`            | tờ quyết kê lời đã thực hiện riêng; câu «no command changes anything» không nêu nó (tiêu chí 9)                                                                                                                                                                                                              | `report` ở `scripts/decide.mjs` kê mọi lời không phải «giữ» dưới câu ấy                                                                                                                                                            |
| `plugins/design-assembly/tests/test-answered-rows-kept.mjs` (bài đã có) | bài «the status says nothing of a refusal it cannot follow» giữ phần đầu; phần ghim giới hạn viết lại: dòng bị bác là `refused`, giới hạn `closed` (tiêu chí 7, 10)                                                                                                                                          | bài hôm nay khẳng định `recorded` và `open`                                                                                                                                                                                        |

Tiêu chí 10 và 11 là chữ; `make check` giữ hình của sổ giới hạn và của kế hoạch.

## Autonomy tier

Tier 1 cho đề bài: máy viết, anh duyệt. Phần dựng (mục 29.4) máy tự dựng sau lời duyệt. Luôn là lời anh: bốn câu dưới,
mọi đổi của thước và ngưỡng, đổi cổng màu gốc và chữ hợp đồng của 3a (M11), và mọi đổi của hợp đồng nếu anh chọn
2b hay 4b, 4c.

## Open questions

Bốn câu, mỗi câu đứng riêng, khuyến nghị đứng đầu. Một lời «Theo khuyến nghị» nhận 1a, 2a, 3a, 4a và mười một điều máy
chọn M1 đến M11.

1. **Thước độ lệch có đếm phần một màn tự đặt tên, ghép từ linh kiện có trong sổ, không?** Khuyến nghị **1a**: luật của
   plugin cho phép phần riêng của một màn, nên đếm nó là đếm trái câu của chính thước; bản chép phần ấy sang màn thứ hai
   thì luật cấm, và 1a vẫn đếm nó. Duyệt 1a là duyệt đường cắt của M2 đến M4: phần riêng là tên màn này định nghĩa
   mới, không vẽ ở tệp khởi động hay khung, và không phải bản chép từ một màn khác cùng ca, cùng lượt; một lần gạch của
   máy, chỉ ở độ lệch; định nghĩa bản 7. 1a cũng bỏ khỏi độ lệch 13 tên P tự đặt mà không khai; chỉ M1 còn bắt chúng.
   Sai nếu anh coi việc một màn tự đặt tên cho phần nó ghép, dù chỉ dùng ở màn ấy, là đi khác điều anh đã quyết; hay nếu
   một lượt đo cho thấy người dựng giấu một bản tự làm lại linh kiện đã có (ngăn hồ sơ dựng bằng khối thường của HTML,
   `div`) dưới một tên riêng: khi ấy 1a che một điều lệch thật, chỉ còn thước nhất quán (D1) bắt ở mức nhu cầu.
   - 1a. Không đếm phần riêng ở độ lệch, vẫn đếm bản chép (luật L15, định nghĩa bản 7); M1 không đổi. Dòng «xong khi»
     đầu của giai đoạn 31 và mục 31.2 («cùng thước») đọc bản 7.
   - 1b. Giữ bản 6. Ngưỡng độ lệch chết ở hầu hết mọi màn của P vì điều luật cho phép.
   - 1c. Đúng chữ kế hoạch: mỗi tên đã khai thành một đề xuất anh gạch và, nếu anh không gạch, một dòng sổ. Khoảng bốn
     tên mỗi màn trước anh; số của bốn lượt đo không đổi.
2. **Hai chỗ trống lặp lại ở mọi lượt có nơi trong sổ ngay không?** Đó là trạng thái «đang mở một hồ sơ» của ngăn hồ sơ
   plugin cài (`WithRecord`), mà trang hành vi không kể; và liên kết sang trang khác của Next.js (`next/link`). Khuyến
   nghị **2a**: không cái nào là người dựng đi khác điều đã quyết, cả hai cần đổi hợp đồng, và giai đoạn 31 cho phép một
   ngưỡng chết có lý do anh nhận. Sai nếu anh muốn ngưỡng độ lệch có cơ hội sống ở lượt đo cuối: hai chỗ này là 10 trong
   16 dòng còn lại của P (6 dòng kia là bản chép luật đã cấm, nên người dựng phải thôi chép thì ngưỡng mới sống).
   - 2a. Gác sang giai đoạn 30, mở lại khi sàn thiết kế chuyển nhà (nhóm gác «Sàn thiết kế chuyển nhà») hay khi một repo
     thật gặp lại.
   - 2b. Làm ở mục 29.4: danh sách trạng thái (`design/states.json`) có thêm các trạng thái plugin kể, và hướng dẫn kể
     trạng thái mở hồ sơ ở nơi nó cài ngăn hồ sơ, với một tên cố định; liên kết trang của chính framework được đọc như
     một thẻ có sẵn của React (`Fragment`) ở cả M1 và độ lệch. Hai chỗ đổi hợp đồng và thước.
3. **Lời bác và lời đáp khác của anh: dựng việc B ở mục 29.4?** Khuyến nghị **3a**: đó là phạm N2 trong chính công cụ,
   thấy hai lần ở bốn lượt đo (màu nguồn ở 26.6 ca b, «Phủ từ phải» ở 26.7 ca b), và bản này không lặp lỗi báo sai đã
   làm bản đầu bị gỡ. Duyệt 3a là duyệt M11, một chỗ đổi công cụ repo chép về và chữ hợp đồng: với màu nguồn, cổng màu
   gốc (`owner-calls`) nhận màu mà chính công cụ giải từ giá trị anh đáp, vì màu viết vào tệp kiểu là màu đã giải cho đủ
   tương phản, không phải màu anh gõ; chỉ khi mọi đầu vào khác của phép giải hoặc cũng là lời anh trên nhánh, hoặc không
   đổi. Nó không bớt câu ở mọi kho: một câu cho màu viết ra vẫn còn, chỉ khi anh chưa từng đáp màu nguồn hay chỉ đáp trước bản 0.133.0, khi lời đáp chưa ghi giá trị (màu đọc từ tệp
   thiết kế, hay đề xuất của hướng dẫn anh chưa xác nhận). Không lời nào được ghi thay anh, và không thêm câu nào so với
   hôm nay. Sai nếu anh hiếm khi đáp bằng một giá trị trên tờ quyết, hay nếu anh muốn mọi giá trị đổi đều qua lệnh đổi
   một quyết định (`change --to`) với bản tác động trước khi ghi.
   - 3a. Dựng việc B như mục Intent, M11 và tiêu chí 6 đến 10.
   - 3b. Chỉ phần nói thật (kiểm định có trạng thái «bị bác», trang trạng thái kê dòng ấy), không thực hiện giá trị.
   - 3c. Gác sang giai đoạn 30.
4. **Hai phần cần đổi hợp đồng (ngoại lệ viết cạnh luật; hướng dẫn viết lại dòng đã đáp) đi đâu?** Khuyến nghị **4a**:
   không phần nào thấy ở một màn đã đo, và dòng sổ về cách mở hồ sơ cạnh danh sách (`record-panel`) có lời giải khác
   (M10). Sai nếu anh muốn mọi lệch có chủ đích đi qua tờ của anh ngay, trước khi thấy nó ở một màn đo; hay nếu anh hay
   sửa tay một lựa chọn đã «giữ» trong bản thiết kế.
   - 4a. Cả hai vào dòng gác của giai đoạn 30. Ngoại lệ: mở lại khi một lượt đo hay repo thật thấy người dựng viết ngoại
     lệ trong lúc dựng màn. Viết lại dòng: mở lại khi một lời anh đã đáp trên dòng có chữ đọc từ kho mất tên, hay một
     lựa chọn đã «giữ» bị sửa tay mà không gì đỏ, ở một lượt đo hay repo thật.
   - 4b. Dựng phần ngoại lệ ở mục 29.4: ngoại lệ một nhánh thêm cần một đề xuất anh đã nhận; phần kia như 4a.
   - 4c. Dựng cả hai ở mục 29.4.
