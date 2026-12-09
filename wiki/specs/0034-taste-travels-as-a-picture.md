---
type: spec
title: "Gu theo hình — lời chấm của chủ repo mang theo hình của bản anh nhận tới người dựng sau"
status: approved
tier: 1
links:
  - wiki/charter.md
  - wiki/specs/0024-decide-and-declare-and-learn-from-verdicts.md
  - wiki/specs/0027-every-choice-reaches-every-builder.md
  - wiki/specs/0029-the-system-that-evolves.md
  - wiki/specs/0032-a-chosen-plug-runs-in-the-loop.md
  - wiki/specs/0033-a-deviation-goes-against-what-is-decided-and-an-answer-is-carried-out.md
  - wiki/decisions/0190-after-the-charter-review-item-28-3-is-filtered-and-files-may-not-grow.md
  - docs/trials/stage-29-3-spec-sheet.md
  - docs/trials/stage-26-8-rerun-sheet.md
  - docs/trials/plan-v2-sheet.md
  - docs/plan/plan.json
sources:
  - docs/scoreboard/runs/2026-12-04-rerun-267.json
  - docs/scoreboard/runs/2026-12-05-rerun-268.json
  - docs/scoreboard/cases/v1.json
  - plugins/design-assembly/scripts/verdict.mjs
  - plugins/design-assembly/scripts/brief.mjs
  - plugins/design-assembly/scripts/brief-readers.mjs
  - plugins/design-assembly/scripts/review.mjs
  - plugins/design-assembly/scripts/review-shots.mjs
  - plugins/design-assembly/scripts/review-pack.mjs
  - plugins/design-assembly/scripts/propose.mjs
  - plugins/design-assembly/scripts/lengths.mjs
  - plugins/design-assembly/scripts/command.mjs
  - plugins/design-assembly/references/standard-decisions.json
  - plugins/design-assembly/references/contract.md
  - plugins/design-assembly/references/checks.md
  - plugins/design-assembly/references/limits.json
  - plugins/design-assembly/templates/tools/design-assembly/waiting.mjs
  - plugins/design-assembly/skills/brief/SKILL.md
  - plugins/design-assembly/skills/decide/SKILL.md
  - plugins/design-assembly/skills/review/SKILL.md
  - tools/file_size.json
  - "hồ sơ lượt 26.7 và 26.8 (~/dev/scoreboard-notes/2026-12-04-rerun-267/, ~/dev/scoreboard-notes/2026-12-05-rerun-268/, chỉ đọc): shots/a-orders/, shots/index.md, case-a/chosen-orders-1.json, case-a/notes.md, case-a/setup-P.json, case-a/build-a-customers-P.json, case-a/build-a-orders-P.json"
  - "chủ repo, 2026-12-05: «Theo khuyến nghị», đáp năm câu của tờ duyệt kế hoạch bản 2 (docs/trials/plan-v2-sheet.md)"
  - "chủ repo, 2026-12-09: «Theo khuyến nghị», đáp câu «Duyệt đề bài 0034 với bốn câu theo khuyến nghị (1a, 2a, 3a, 4a) và M1–M11?»"
---

# 0034 Gu theo hình — lời chấm của chủ repo mang theo hình của bản anh nhận tới người dựng sau

Máy viết ngày 2026-12-09 cho mục 29.3 của [kế hoạch](../../docs/plan/plan.json). **Chủ repo duyệt ngày 2026-12-09:
«Theo khuyến nghị»**, đáp câu «Duyệt đề bài 0034 với bốn câu theo khuyến nghị (1a, 2a, 3a, 4a) và M1–M11?»
([tờ duyệt](../../docs/trials/stage-29-3-spec-sheet.md)): 1a, 2a, 3a, 4a và cả mười một điều máy chọn M1–M11, không gạch
điều nào. Câu 1 đến 3 là lời cho các đổi hợp đồng mà chúng nêu; câu 4a là lời cho lượt thử hỏi anh một lần. Phần dựng là
mục 29.4.

## Intent

Kế hoạch giao: lời chê của anh đi kèm hình của bản anh nhận, người dựng sau dựng theo hình ấy, không chỉ theo chữ; thử trên
bộ lọc của màn đơn hàng ở ứng dụng mẫu (a-orders, ca a: repo mới chỉ có sàn, `docs/scoreboard/cases/v1.json`). Đầu vào là
lời anh chấm màn ấy ở lượt 26.7 và 26.8.

### Điều đã thấy ở màn đơn hàng

Ở cả hai lượt, nhãn A là bản có plugin (P), B là bản không có (C) (`labels` của hai tệp lượt đo; nhãn nay đã mở).

| Lượt | Bộ lọc của P                                                                         | Bộ lọc của C                    | Lời anh, ngày 2026-12-05                                                                                       | Anh nhận |
| ---- | ------------------------------------------------------------------------------------ | ------------------------------- | -------------------------------------------------------------------------------------------------------------- | -------- |
| 26.7 | ô gõ «Filter by customer» cạnh ô chọn trạng thái «All statuses»                      | hàng nút trạng thái, không ô gõ | «Tôi chọn A, nhưng hệ thống filter nên bố trí lại ví dụ như hiện tại màn A khó phân biệt giữa filer và search» | P        |
| 26.8 | ô gõ «Search by order code»; ô chọn trạng thái trong một nhóm «Filters» có nền riêng | hàng nút trạng thái, không ô gõ | «Chọn B, tôi không thích filter của A, nhưng thích màu status của A»                                           | C        |

Nguồn của cột bộ lọc: ảnh `01-initial` của bốn bản (`shots/a-orders/` của hai hồ sơ lượt đo) và danh sách đã khai của P
(`case-a/chosen-orders-1.json`: điều 5 và 6 ở 26.7, điều 8 và 9 ở 26.8).

**Chữ đã tới người dựng, gu chưa tới.** Giữa hai lượt, lời anh ở 26.7 thành một mặc định của plugin bằng chữ:
`search-and-filters`, nguồn `owner-verdicts-2026-12-05` (`scripts/lengths.mjs`, `references/standard-decisions.json`), có
trong `design/defaults.json` và trên trang luật ở mục «The same on every screen» của bản sao ca a, dòng 136 (`repository_words`
của lượt 26.8). Người dựng P ở 26.8 đọc tới nó: điều khai số 8 nêu nguồn là «the owner's rule that the search and the filters
are clearly apart». Nó làm đúng chữ (ô tìm một bên, nhóm lọc có nền riêng một bên), và anh vẫn không thích bộ lọc ấy. Đây là
chỗ hỏng mục này sinh ra để sửa: lời chê nói cái sai, không nói hình anh muốn; hình anh muốn chỉ có ở bản anh nhận (C ở 26.8).

Điều máy đọc từ ảnh (đánh giá, không đo): ở cả hai lượt, P của màn đơn hàng ở ứng dụng mẫu lọc trạng thái bằng một ô chọn, và
cả hai lần lời anh chạm vào bộ lọc. Mọi màn đơn hàng khác của hai lượt lọc bằng hàng nút (`shots/index.md` của 26.7, dòng 43–44;
của 26.8, dòng 56–58). Hàng nút một mình không đủ: C của màn đơn hàng ở ứng dụng mẫu có Figma (b-orders) cũng dùng hàng nút
mà anh không nhận ở cả hai lượt; P của màn ấy ở 26.8 có hàng nút và thêm một ô tìm (`shots/index.md` của 26.8, dòng 68) và
anh nhận. Nên máy không đọc gu của anh thành một luật chữ mới («lọc bằng hàng nút»): đó lại là chữ, và chữ đã hỏng một lần.

### Hôm nay plugin mang lời chấm tới người dựng thế nào

- Ở một repo thật, lời chấm là lời đáp cho danh sách đã khai của màn (`design/waiting/chosen-<màn>-<n>.json`) trên tờ quyết
  (`decide`). «chưa nhận» kèm lời và cách máy đọc lời ấy thành **một** dòng sổ, mức repo: một dòng `judgment` của
  `design/decisions.yaml`, có nguồn là tệp danh sách (`judgmentRow` ở `scripts/verdict.mjs`), hay một dòng cho mọi đối tượng
  của sổ cấu trúc, không trỏ về danh sách nào mà mang lời anh và ngày làm ô `decided` (`structureRow`). Khi đưa dòng cho người
  dựng, `verdictRows` tìm lại danh sách của dòng: dòng `judgment` theo nguồn, dòng cấu trúc theo lời và ngày (đề bài 0024, cơ
  chế 1).
- Tờ đề bài dựng màn đưa dòng ấy cho người dựng **bằng chữ**: ô luật kê lời anh nguyên văn (`verdictRules` ở
  `scripts/brief-readers.mjs`), và `readings` đưa một lời khai cách đọc để người dựng điền «SAY HOW» (`readingsOf` ở
  `scripts/brief.mjs`).
- Không chỗ nào giữ hình của màn anh chấm. Lệnh soát màn vẽ được màn ở mọi bề rộng và mọi trạng thái (`drawScreen` ở
  `scripts/review-shots.mjs`), nhưng chỉ ghi ảnh vào thư mục `--out` và «the pictures never leave it» (kỹ năng `review`, mục
  6). Kỹ năng `decide` nói anh «looks at the screen» rồi đáp. Chỗ duy nhất một hình đi cùng một mục của hàng chờ là đề xuất
  đổi luật: hai tệp `shots` cạnh nhau (`scripts/propose.mjs`, đề bài 0029).

Cùng dữ liệu ấy cho thấy thêm hai chỗ hở về lời, không phải về hình:

- **Lời «nhận, nhưng …» không thành dòng.** Lời 26.7 là nhận kèm một điều sửa (người điều phối đọc như thế: các ghi chú về
  cách đọc lời chấm và về lỗi lọt trong `notes` của tệp lượt 26.7). Ở một repo thật, `decide` từ chối cách đọc đi với «nhận»
  («a reading goes with a screen not taken, not with «nhận»», `verdictsOf`), nên lời ấy chỉ được giữ như một lời ghi, không
  thành dòng sổ. Dù có dòng, người dựng sau cũng không nhận được: `verdictRows` chỉ đọc danh sách chưa nhận, và ô luật nói lời
  ấy là lời «not taking a screen» (`verdictRules`).
- **Lời khen trong một lời chê không có chỗ.** Ở danh sách anh không nhận, mỗi lựa chọn chỉ được là «đổi» hay «không xét»
  (`waiting.mjs`, quy tắc của lựa chọn khi chưa nhận). «thích màu status của A» không ghi được ở đâu, và màu nhãn trạng thái
  của bản anh nhận (C) khác màu anh khen.

Ở phòng thử, lời 26.7 đi vào plugin như mặc định chung, vì mỗi lượt đo dựng bản sao mới; ở repo thật, lời đi vào sổ của
repo (N4). Đề bài này là đường của repo; mặc định của plugin vẫn bằng chữ (M9).

### Hình đi thế nào

1. **Chụp lúc dựng xong, vào thư mục chung của bản sao trong git.** Kỹ năng đề bài dựng màn đã bảo người dựng khai danh sách rồi
   chạy lệnh soát màn (`skills/brief/SKILL.md`, mục 6). Lệnh soát màn có thêm cờ giữ ảnh (`--keep-shots`): nó vẽ màn ở bề rộng
   lớn nhất repo khai, nền sáng, mọi trạng thái mà danh sách màn của ứng dụng tới được (như `--states`), cho danh sách mới nhất
   chưa có lời chấm của màn ấy mà không chỉ khai mắt đã nhìn: danh sách do lệnh khai mắt của đề bài 0032 viết
   (`eyeDeclarations` ở `scripts/review-eyes.mjs`), nhận ra vì mọi lựa chọn của nó có `kind` `other` và `basis` là dòng phích
   ở một ổ (`decision:plug-<ổ>`), như `eyeDeclarations` viết; một danh sách của người dựng có thêm một lựa chọn như thế cạnh
   lựa chọn của nó thì không bị bỏ qua. Lệnh ghi vào `$(git rev-parse --git-common-dir)/design-assembly/shots/<mã danh sách>/`:
   mỗi trạng thái một tệp `<trạng thái>.png`, cùng tệp `taken.json` nêu commit lúc chụp, cây có thay đổi chưa commit hay không
   (như dòng «the pictures of the screen … at …» mà lệnh soát màn đã in, `review-eyes.mjs`), và dấu nội dung (mã băm) của tệp màn
   (`screen.file` của dữ kiện màn, tìm theo `route`; `factsOf` ở `scripts/review-pack.mjs`) và của mỗi tệp mà các lựa chọn nêu ở
   `where`. Danh sách rỗng được phép (`checks.md`), nên dấu của tệp màn có khi `factsOf` tìm được tệp màn; không tìm được (`file`
   là null, sổ màn của ứng dụng không có màn ở `route` ấy) thì `taken.json` nói vậy. Ghi không được vào thư mục chung (chẳng
   hạn phiên bị giới hạn chỗ ghi) thì lệnh thoát 1, nói ra, và lời chấm đi bằng lời. Thư mục ấy nằm trong thư mục git chung của bản
   sao: mọi worktree của bản sao thấy nó, nên ảnh người dựng chụp trong một worktree còn đó khi worktree ấy bị dọn và lời chấm
   đến sau ở phiên khác; git không bao giờ theo dõi nó, nên không cần `.gitignore` nào. Lúc dựng, không ảnh nào vào git. Anh
   không phải làm gì thêm.
2. **Chỉ ảnh một dòng dùng mới vào git, lúc anh chấm.** Lúc anh chấm một danh sách, `decide` chép vào
   `design/shots/<mã danh sách>/` (thư mục được commit) những ảnh mà một dòng dùng (điểm 4), cùng `taken.json`, rồi xoá mọi ảnh
   còn lại của danh sách ấy ở thư mục chung. Ảnh không có ở đó thì dòng viết ra bằng lời như hôm nay, và `decide` nói ra: khi
   anh chấm ở máy khác hay ở bản sao khác với chỗ người dựng chụp, hay khi thư mục ấy đã bị xoá. Một lời chấm trên màn có nhiều
   danh sách chờ thì ảnh và phần được gọi tên lấy từ danh sách của người dựng; danh sách khai mắt không mang ảnh. Nên lịch sử
   git chỉ mang ảnh
   của màn có lời chấm thành dòng; dữ liệu thật của người dùng, nếu màn vẽ nó lúc dựng, chỉ vào git ở các bộ ảnh ấy.
3. **Hình gắn vào dòng qua danh sách.** Thư mục ảnh mang mã danh sách. Dòng `judgment` từ lời chấm có nguồn là tệp danh sách;
   dòng của sổ cấu trúc không trỏ về đâu, nhưng `verdictRows` đã tìm lại danh sách của nó theo lời và ngày ở ô `decided`, và
   đưa mã danh sách cho tờ đề bài với cả hai loại dòng. Nên không thêm khoá nào vào sổ hay vào dạng của danh sách. Chỗ yếu, như
   hôm nay với lời: hai danh sách cùng lời, cùng ngày thì dòng cấu trúc gắn với danh sách đầu.
4. **Hai vai của hình.** Với mỗi dòng sổ từ lời chấm:
   - **Tránh:** ảnh của chính danh sách mà lời chấm viết ra dòng, cho những phần lời chê chạm tới.
   - **Theo:** ảnh của danh sách đầu tiên của cùng màn mà anh nhận sau đó (bản đã sửa anh nhận), chép vào `design/shots/` lúc
     anh nhận nó; danh sách nhận sau nữa không thêm ảnh cho dòng ấy. Cho phần lời anh khen (câu 2): ảnh của chính danh sách ấy.
   - Khi chưa có bản sửa được nhận, dòng chỉ có ảnh «tránh», kèm lời anh. Một màn có lời chê giữ ít nhất hai bộ ảnh («tránh»
     và «theo»); mỗi lời chê sau ở cùng màn thêm một bộ.
5. **Phần nào thì đã có tên.** Cách đọc của máy nêu số các lựa chọn đã khai mà lời anh chạm (`changed`) hay khen (`kept`, mới);
   mỗi lựa chọn có `what` và `where`. Nên ảnh là cả màn, còn phần được gọi bằng chính chữ người dựng trước đã khai («The status
   filter is one Select … in a group named Filters»). Không cắt ảnh. Dòng khen và dòng chê của một lời chấm (câu 2) cùng nguồn
   và cùng lời anh; ghi chú của dòng khen thêm sau lời anh chữ «kept:» và chữ `what` của các lựa chọn được khen, nên tờ đề bài
   đưa dòng khen với vai «theo», dòng chê với vai «tránh», và người dựng không lẫn hai dòng.
6. **Người dựng sau nhận hình.** Tờ đề bài dựng màn kê, cho mỗi dòng từ lời chấm mà màn gặp, các ảnh «theo» và «tránh» kèm phần
   của mỗi ảnh, chỉ cho màn cùng loại với màn được chấm, tức cùng ô `family` của sổ màn (`design/screens.yaml`; `contract.md`,
   mục screens); màn khác loại, hay có `family` trống, nhận lời như hôm nay. Tờ chỉ đọc ảnh ở `design/shots/`, không đọc thư mục
   chung của bản sao. Ảnh đi cùng dòng chừng nào dòng còn đứng. Người dựng là Claude Code, đọc được ảnh: kỹ năng bảo nó mở ảnh
   mở màn của mỗi hình trước khi dựng, dựng phần được gọi tên giống ảnh «theo», không giống ảnh «tránh», và để mọi phần khác cho
   luật. Lời khai cách đọc nêu tên ảnh nó đã theo; lệnh khai từ chối một lời khai cách đọc của dòng có ảnh mà không nêu ảnh nào.
7. **Thứ bậc: sổ đã chốt, rồi lời chấm cùng ảnh, rồi mặc định của plugin.** Ảnh không bao giờ vượt một dòng khác đã chốt của sổ
   repo (dòng quyết định, trang loại màn ở `design/patterns/`, `design/states.json`); dòng do bước thiết lập viết cũng tính là
   đã chốt. Chỗ hai bên gặp nhau, người dựng dựng theo sổ và, nếu thấy sổ lỗi thời, nêu đề xuất đổi (đề bài 0029). Còn dòng từ
   lời chấm, cùng ảnh của nó, vượt mặc định của plugin (`design/defaults.json` và mục «The same on every screen» của trang
   luật): sổ của repo thắng mọi mặc định của công cụ (N2). Mặc định nói bằng chữ điều gì cũng đúng; ảnh nói vẽ thế nào ở repo
   này. Ví dụ ở lượt thử, mục dưới.
8. **Soát màn nhìn cùng hình.** Gói của lệnh soát màn (`review-pack.json`) kê cùng các ảnh ấy, để mắt anh đã chọn ở ổ soát
   (đề bài 0032) so bản mới với chúng. Không cổng nào so ảnh: ảnh không giống nhau tới từng điểm giữa hai máy (giới hạn
   `screenshots-nondeterministic`), và «giống hình» không kiểm được bằng lệnh (N3). Lời chấm sau của anh là phép thử.
9. **Tờ quyết nói ảnh nào sẽ mang lời anh, và ảnh có cũ không.** Một danh sách chờ lời chấm có một dòng nêu thư mục ảnh của nó ở
   thư mục chung của bản sao, commit lúc chụp, và tệp nào đã đổi từ lúc chụp: `taken.json` giữ dấu nội dung của tệp màn và của
   mỗi tệp mà các lựa chọn nêu ở `where`, và dấu nào khác dấu hôm nay thì tệp ấy được nêu, để anh biết ảnh còn là màn anh đang
   xem hay không; `taken.json` không có dấu của tệp màn thì dòng nói không biết ảnh có cũ không; hay nói không có ảnh và vì
   sao.
10. **Dòng bị thay.** Một lời chấm sau thay một dòng (`repeats`, đề bài 0029) thì dòng trỏ về danh sách mới, và ảnh đi theo danh
    sách mới. Ảnh của danh sách cũ ở `design/shots/` mà không dòng nào còn dùng thì `decide` xoá khỏi cây và nói ra; lịch sử
    git vẫn giữ chúng.

### Thử trên bộ lọc của a-orders

Sau khi dựng (bước cuối của mục 29.4), một lượt thử nhỏ, theo câu 4. Mọi điều dưới đây khai trước khi chạy và ghi vào tờ thử
trước lượt dựng đầu.

- **Cỡ.** Một bản sao mới của ứng dụng mẫu, dựng như ca a của lượt 26.8, plugin ở bản của mục 29.4; thiết lập một lần, màn
  khách hàng dựng một lần chung. Vào bản sao, máy đặt các tệp một repo thật sẽ có sau hai lời chấm, đọc theo 2a và 3a: ba danh
  sách của màn đơn hàng (P 26.7 nhận kèm lời chê bộ lọc; P 26.8 chưa nhận, chê bộ lọc, khen màu nhãn trạng thái; bản anh nhận ở
  26.8, C, như bản sửa được nhận) và các dòng sổ lời chấm viết ra. Tệp mã mà danh sách nêu không có ở bản sao (màn dựng lại từ
  đầu), nên danh sách chỉ được đọc lấy lời và ảnh. Rồi hai nhánh, cùng chữ đề của màn đơn hàng: **nhánh chữ** không có thư mục
  ảnh; **nhánh hình** có ảnh của ba bản ấy ở `design/shots/<mã danh sách>/`, chép từ hồ sơ lượt đo như `decide` sẽ chép, với
  `taken.json` nêu lượt đo thay cho commit. Mỗi nhánh một người dựng.
- **Danh sách của C do máy viết.** Người dựng C ở 26.8 không khai gì (nhánh không có plugin), nên danh sách «theo» chưa có. Máy
  viết nó từ ảnh `01-initial` và `03-filtered` của C, chỉ điều ảnh cho thấy: (1) bộ lọc trạng thái là một hàng nút dưới nhãn
  «Filter by status», «All» đứng đầu rồi bốn trạng thái, nút đang chọn tô đậm; (2) không có ô gõ nào; (3) số đơn («20 orders»)
  ở bên phải, cùng hàng với bộ lọc. Danh sách mang lời anh ngày 2026-12-05 và mọi lựa chọn `agreed`, và được chép nguyên vào
  tờ thử commit trước lượt dựng đầu.
- **Theo thứ bậc (điểm 7), người dựng nhánh hình làm gì.** Ảnh «theo» (C ở 26.8) không có ô gõ. Nhưng sổ của bản sao, do bước
  thiết lập viết và nên tính là đã chốt, đòi lọc theo tên ở mọi danh sách (`design/patterns/list.md`, theo lý do người dựng
  khai) và đòi trạng thái «không kết quả» (`design/states.json`), và mọi trạng thái đều có đơn; đó là lý do cả hai P thêm ô gõ
  (điều khai 6 ở 26.7, 9 ở 26.8). Sổ đã chốt thắng ảnh, nên người dựng giữ một ô tìm. Nó không miễn màn khỏi «không kết quả» (ô
  `exempt` của `design/states.json`) khi anh chưa nói. Còn mặc định `search-and-filters` của plugin thua ảnh: ở đây chữ của nó
  không trái ảnh (hàng nút cũng là một nhóm riêng, khác ô tìm, và nói nút nào đang bật), nên ảnh quyết cách vẽ: bộ lọc trạng
  thái là hàng nút như C, không phải một ô chọn trong nhóm «Filters» có nền riêng như P ở 26.8. Màu nhãn trạng thái theo P ở
  26.8 (dòng khen).
- **Token.** Ước (đánh giá, chưa đo): khoảng sáu trăm nghìn token mới, theo số của 26.8 ở ca a: thiết lập 82 970
  (`case-a/setup-P.json`), màn khách hàng 184 637, màn đơn hàng 170 716 mỗi nhánh, hai nhánh (`build-a-*-P.json`); cộng 609 039.
  Một lượt đo đủ là khoảng bốn triệu (tờ kế hoạch bản 2).
- **Hỏi anh một lần.** Ảnh 01–03, 05–08 của hai nhánh như các lượt đo, A và B rút thăm kín, một câu như các lượt: «Màn a-orders:
  anh nhận A, B, cả hai hay không cái nào? Cái chưa nhận thì cần sửa gì?»
- **Điều kiện trước khi hỏi (máy kiểm).** Bản ghi phiên của người dựng nhánh hình cho thấy nó mở ảnh mở màn của mỗi ảnh «theo»
  và «tránh» trước lần sửa đầu vào tệp của màn, và danh sách nó khai có lời khai cách đọc nêu tên ảnh. Thiếu thì lượt thử hỏng,
  không hỏi anh; sửa rồi chạy lại.
- **Đạt:** anh nhận bản nhánh hình (một mình, hay cả hai), và lời anh không chê bộ lọc của nó.
- **Không đạt:** anh không nhận bản nhánh hình, hay nhận mà chê bộ lọc của nó (kể cả chê ô tìm mà sổ đòi).
- **Ghi thêm, không đổi đạt hay không.**
  - Anh nhận cả hai mà không chê: vẫn là đạt, nhưng ghi là «hình chưa chứng được hơn chữ» ở lượt này.
  - Nhãn trạng thái của nhánh hình giữ kiểu anh khen hay không (máy đọc từ ảnh).
  - Lời chê nhắm vào ô tìm mà sổ đòi: không đạt như đã khai, và máy ghi đó là chỗ sổ va với hình, nêu đề xuất đổi
    `design/patterns/list.md` ở tờ đóng giai đoạn.
  - **Lượt chấm không kín hẳn.** Anh đã thấy trên tờ duyệt này ảnh của C ở 26.8, tức ảnh «theo», và có thể nhận ra bản giống
    nó; điều ấy nghiêng về nhánh hình. Cách giảm: anh chỉ thấy hai bản mới, nhãn A và B rút thăm, tờ hỏi không nói nhánh nào
    là nhánh nào, và nhãn chỉ mở sau lời anh. Không khử hết được, nên một lần đạt ở đây là bằng chứng yếu hơn một lần đạt mù.
- **Sau lượt thử.** Kết quả vào tờ thử và vào lời đóng giai đoạn 29. Phần đã dựng ở lại dù không đạt: nó không thêm câu nào cho
  anh. Không đạt thì máy nêu một đề xuất ở tờ đóng giai đoạn, không tự sửa.

### Điều máy tự chọn và khai

Anh gạch được mỗi điều khi duyệt. Ba câu đầu nêu những gì đổi hợp đồng; các điều dưới dễ đổi lại, nên không hỏi riêng.

- **M1.** Ảnh chụp lúc dựng xong, bằng lệnh soát màn với một cờ mới (`--keep-shots`), không lúc chấm: `decide` không mở trình
  duyệt. Bề rộng lớn nhất repo khai, nền sáng, mọi trạng thái `--states` tới được. Ảnh vào thư mục chung của bản sao trong git,
  `$(git rev-parse --git-common-dir)/design-assembly/shots/<mã danh sách>/`, mà mọi worktree thấy và git không theo dõi, cùng
  `taken.json`: commit lúc chụp, dấu nội dung của tệp màn và của mỗi tệp mà các lựa chọn nêu ở `where`. Không có bản dựng vẽ
  được thì không có ảnh, và lời chấm đi bằng lời như hôm nay.
- **M2.** Ảnh một dòng dùng ở `design/shots/<mã danh sách>/<trạng thái>.png`, được commit; không thư mục nào khác của repo,
  không `.gitignore` nào. Không khoá mới trong sổ hay trong danh sách: dòng `judgment` tìm danh sách theo nguồn, dòng cấu trúc
  theo lời và ngày, như `verdictRows` đã làm.
- **M3.** Hai vai «theo» và «tránh» như mục «Hình đi thế nào», điểm 4; «theo» là danh sách đầu tiên của cùng màn mà anh nhận
  sau đó.
- **M4.** Phần được gọi bằng các lựa chọn đã khai mà cách đọc nêu, không cắt ảnh; dòng khen mang chữ «kept:» trong ghi chú.
- **M5.** Ảnh chỉ tới màn cùng ô `family` của sổ màn với màn được chấm, và đi cùng dòng chừng nào dòng còn đứng; lời đi tới mọi
  màn như hôm nay.
- **M6.** Người dựng mở ảnh mở màn của mỗi hình; lời khai cách đọc nêu tên ảnh; lệnh khai từ chối lời khai không nêu.
- **M7.** Không cổng nào so ảnh; gói soát màn kê ảnh cho mắt đã chọn.
- **M8.** Lúc chấm, `decide` chép vào `design/shots/` chỉ những ảnh một dòng dùng và xoá phần còn lại của danh sách ở thư mục
  chung; ảnh không có ở đó (máy khác, bản sao khác, hay thư mục đã bị xoá) thì dòng đi bằng lời và `decide` nói ra; ảnh của dòng
  bị thay mà không dòng nào còn dùng thì bị xoá khỏi cây. Tờ quyết nêu thư mục ảnh của danh sách chờ, commit lúc chụp và tệp đã
  đổi từ lúc ấy.
- **M9.** Mặc định của plugin vẫn bằng chữ; ảnh chỉ ở mức repo, không đi sang lõi của họ sản phẩm hay repo khác.
- **M10.** Mã mới ở tệp mới (quyết định 0190): `decide.mjs` (2447 dòng), `brief-readers.mjs` (1472) và `waiting.mjs` (1042)
  đứng đúng trần của `tools/file_size.json`. Phần sửa ở mỗi tệp ấy tách ra tệp mới trong cùng PR; chữ của ô luật ở
  `brief-readers.mjs` (`verdictRules`) đổi tại chỗ, không thêm dòng.
- **M11.** Thứ bậc: dòng khác đã chốt của sổ repo thắng ảnh (người dựng có lối đề xuất đổi sổ); dòng từ lời chấm, cùng ảnh,
  thắng mặc định của plugin (điểm 7).

## Charter fit

- **N4 (gu học được):** câu thử là «lời chê này đã thành dòng sổ chưa, hay lần dựng sau sẽ lặp lại?». Màn đơn hàng là chỗ lời
  đã thành luật (bằng chữ) mà lần dựng sau vẫn lặp lại. Đề bài này cho dòng ấy mang hình. Câu 3 lấp chỗ một lời chê đi kèm
  «nhận» không thành dòng nào.
- **N9 (cố vấn dẫn, chủ repo chọn bằng mắt):** anh chọn bằng mắt, nên gu của anh tới người dựng cũng bằng mắt. Anh không viết
  thêm chữ nào: ảnh do máy chụp lúc dựng, lời là lời anh đã nói. Tờ quyết nêu ảnh nào sẽ mang lời anh, để anh thấy điều sẽ được
  học. Bốn câu ở đây là về cách lệnh làm và về lượt thử, nên dùng chữ, ngắn; tờ duyệt có bốn ảnh thật của hai lượt.
- **N1 (người quyết, máy kiểm):** không thêm câu nào lúc dựng. Cách đọc phần nào của lời là của máy, khai trong lời khai cách
  đọc, và lời chấm sau của anh sửa nó (như đề bài 0024). Lượt thử hỏi anh một lần ngoài danh sách lần xuất hiện của tờ kế hoạch
  bản 2: đó là câu 4.
- **N2 (điều đã quyết tới tay người dựng):** dòng sổ từ lời chấm nay tới người dựng cả bằng hình. Việc tới tay kiểm được bằng
  lệnh (lời khai cách đọc nêu ảnh) và ở lượt thử bằng bản ghi phiên. Sổ của repo thắng mọi mặc định của công cụ: dòng từ lời
  chấm, cùng ảnh, thắng mặc định của plugin; ảnh không vượt dòng khác đã chốt của sổ (M11).
- **N3 (lệnh kiểm là phương tiện):** không thêm cổng nào so ảnh; không làm tăng số dòng có lệnh kiểm. Điều không kiểm được
  («giống hình») thì khai và học.
- **N5 và N8:** chỉ ảnh của chính repo; một lời chấm sau thay dòng thì ảnh đi theo dòng mới, như lời. Luật lỗi thời thì người
  dựng đề xuất, không dựng theo ảnh để lách.
- **Chỉ số.** Đích là K2 (màn được nhận ngay) và K3 (lời chê lặp lại): màn đơn hàng có lời chê về bộ lọc ở hai lượt liền. Đối
  trọng là C3 (token trên mỗi màn): mỗi ảnh người dựng mở là thêm token; giới hạn theo loại màn và ảnh mở màn (M5, M6). Chưa đo;
  lượt thử đo.
- **Căng, nói thẳng:** (1) Ảnh một dòng dùng làm git nặng thêm, và nếu màn vẽ dữ liệu thật của người dùng lúc dựng thì các ảnh
  ấy mang dữ liệu vào lịch sử git; xoá sau không gỡ khỏi lịch sử. Chỉ ảnh của màn có lời chấm thành dòng vào git: câu 1.
  (2) Một ảnh cả màn có thể bị chép cả những phần lời không nhắc tới (như mã đơn «DH-» của C ở 26.8); phần được gọi tên và thứ
  bậc của điểm 7 là hai chỗ giữ, nhưng không cổng nào giữ. (3) Lượt thử thêm một lần anh xuất hiện, và không kín hẳn.

## Acceptance criteria

Mỗi tiêu chí kiểm được bằng một bài kiểm (mục Test plan) hay một lượt đã ghi.

1. `review <màn> --keep-shots`: ghi ảnh của mọi trạng thái `--states` tới được, ở bề rộng lớn nhất repo khai, nền sáng, vào
   `$(git rev-parse --git-common-dir)/design-assembly/shots/<mã danh sách>/<trạng thái>.png`, cho danh sách mới nhất chưa có
   lời chấm của màn mà không chỉ khai mắt đã nhìn (`eyeDeclarations`), cùng `taken.json` (commit lúc chụp, cây có thay đổi chưa
   commit hay không, dấu nội dung của tệp màn và của mỗi tệp mà các lựa chọn nêu ở
   `where`; với danh sách rỗng, chỉ dấu của tệp màn; không tìm được tệp màn thì `taken.json` nói vậy); ghi không được vào
   thư mục chung thì thoát 1 và nói ra; không ghi gì vào cây của repo, và `git status` không thấy tệp mới nào;
   chạy trong một worktree thì ảnh ở cùng thư mục chung mà bản sao chính thấy; kết quả `--json` nêu từng tệp. Màn chưa có danh
   sách: thoát 2, với lời bảo khai danh sách trước. Chạy hai lần: cùng tên tệp.
2. Tờ quyết: mỗi danh sách chờ lời chấm có dòng nêu thư mục ảnh của nó, commit lúc chụp, và tệp nào trong tệp màn và các tệp
   lựa chọn nêu đã đổi từ lúc ấy; hay «no pictures» kèm lý do.
3. `decide --answers` với «chưa nhận: lời» và cách đọc có `changed` và `kept`: lựa chọn ở `changed` là `changed`, ở `kept` là
   `agreed`, còn lại `no-verdict`; dòng viết ra như hôm nay. Theo 2a: lời khen viết thêm một dòng `judgment` thứ hai, nguồn là
   cùng danh sách, ghi chú là lời anh nguyên văn rồi «kept:» và chữ `what` của các lựa chọn được khen.
4. Theo 3a: `decide --answers` với «nhận: lời» và cách đọc: dòng viết ra như với «chưa nhận»; lựa chọn ở `changed` là
   `changed`, lựa chọn khác anh thấy là `agreed`, lựa chọn lặng (`quiet`) vẫn không mang dấu như hôm nay (`waiting.mjs`, quy
   tắc của lựa chọn khi nhận); dạng của danh sách hợp lệ ở cổng `decision-sheet`. «nhận» không kèm cách đọc: như hôm nay. Một
   lời «nhận: lời» thay dòng một lời chấm trước đã viết thì danh sách mang `repeats`. Rồi `brief <màn> --json` của một màn gặp
   dòng ấy đưa dòng ấy ở ô luật, không nói «not taking a screen», và đưa nó trong `readings` để khai cách đọc.
5. Lúc chấm: `decide` chép vào `design/shots/<mã danh sách>/` đúng những ảnh một dòng dùng (bộ «tránh» của dòng vừa viết; bộ
   «theo» của danh sách nhận đầu tiên sau một dòng còn đứng của cùng màn), cùng `taken.json`, và xoá phần còn lại của danh sách
   ở thư mục chung; danh sách được nhận mà không dòng nào cần: không chép gì. Màn có cả danh sách khai mắt chờ lời chấm: ảnh và
   phần được gọi tên lấy từ danh sách của người dựng; danh sách khai mắt không mang ảnh. Ảnh không có ở thư mục chung (máy khác, bản sao
   khác, hay thư mục đã bị xoá): dòng viết bằng lời, `decide` nói ra. Dòng bị thay: ảnh của danh sách cũ ở `design/shots/` mà
   không dòng nào còn dùng bị xoá, `decide` nói ra.
6. `brief <màn> --json`, màn cùng ô `family` với màn được chấm: mỗi dòng từ lời chấm có `pictures`: `avoid` và `follow`, mỗi ảnh
   có tệp ở `design/shots/` và phần (`what` của lựa chọn đã khai); dòng khen chỉ có `follow`. Màn khác `family`, hay `family`
   trống: không có `pictures`. Danh sách không có ảnh ở `design/shots/`: `pictures` nói không có ảnh. Bản chữ của tờ in các ảnh
   dưới dòng.
7. `decide --chosen` từ chối một lời khai cách đọc (`reading`) của dòng có ảnh mà không nêu tệp ảnh nào của dòng, và nhận lời
   khai nêu một tệp.
8. `review-pack.json` kê ảnh của các dòng từ lời chấm mà màn gặp, kèm vai và phần.
9. Repo có `design/shots/` vẫn xanh ở mọi phép kiểm của cổng. Nâng từ bản plugin ngay trước bước 2 của
   mục 29.4 một repo có danh sách và dòng từ lời chấm theo dạng cũ: không dòng nào của cổng đỏ.
10. `contract.md` (mục hàng chờ), `checks.md` (điều `decide` đọc và ghi), ba kỹ năng `brief`, `decide`, `review` nói điều mới;
    `limits.json` có một dòng mở: cổng không kiểm bản dựng có theo hình không; phiên bản plugin lên một bậc.
11. Lượt thử: `docs/trials/stage-29-4-picture-trial.md` mang điều kiện, đạt và không đạt, danh sách của C do máy viết, commit
    trước lượt dựng đầu; rồi bằng chứng của điều kiện trước khi hỏi, lời anh nguyên văn, nhãn mở sau lời anh, và kết quả.

## Domain impact

Không đổi `ontology/`, thước hay ngưỡng của bảng điểm. Đổi cần anh xem cùng lúc duyệt:

- `plugins/design-assembly/references/contract.md`, mục «Not a ledger: the waiting list» và đoạn về dòng tờ quyết viết: thư
  mục ảnh lúc dựng ở thư mục chung của bản sao trong git (`<git-common-dir>/design-assembly/shots/`) và thư mục được commit
  `design/shots/<mã danh sách>/`, mỗi thư mục có `taken.json` (commit, dấu của tệp màn và các tệp `where`); cách
  đọc có `kept`; lựa chọn `agreed` ở danh sách chưa nhận (lời khen) và `changed` ở danh sách được nhận (lời chê đi kèm
  «nhận»); dòng thứ hai từ lời khen (2a) và chữ «kept:» trong ghi chú của nó; dòng từ «nhận: lời» (3a); `repeats` ở danh sách
  được nhận. Đổi hợp đồng: phiên bản plugin lên một bậc.
- `plugins/design-assembly/templates/tools/design-assembly/` (công cụ repo chép về): quy tắc lựa chọn của danh sách đã chấm, ở
  một tệp mới tách khỏi `waiting.mjs`; repo đã cài nhận khi nâng bản.
- `plugins/design-assembly/scripts/`: `review.mjs` (cờ mới), `verdict.mjs` (cách đọc; `verdictRows` đọc cả danh sách nhận có
  lời và cách đọc), `brief.mjs`, chữ của `verdictRules` ở `brief-readers.mjs`; tệp mới cho việc chụp, chép và xoá ảnh và cho
  việc đọc ảnh của dòng (M10).
- `plugins/design-assembly/references/checks.md`, `limits.json`; ba kỹ năng `brief`, `decide`, `review`.
- Repo đã cài, khi nâng bản: lúc dựng, ảnh chỉ ở thư mục chung của bản sao trong git, ngoài cây của repo, mà mọi worktree thấy;
  không `.gitignore` nào đổi. Lúc chấm, `design/shots/` nhận ảnh của màn có dòng từ lời chấm (M8). Một bộ ảnh là khoảng 0,35 MB
  (sáu ảnh nền sáng ở bề rộng 1440 của màn đơn hàng: 341 501 đến 373 053 byte mỗi bộ, bốn bộ của hai lượt). Một màn có lời chê
  giữ ít nhất hai bộ («tránh» và «theo»), tức khoảng 0,7 MB, và mỗi lời chê sau ở cùng màn thêm một bộ. Dữ liệu thật của người
  dùng, nếu màn vẽ nó lúc dựng, chỉ vào git ở các bộ ấy, và ở lại lịch sử git dù sau này bị xoá khỏi cây.
- `docs/plan/plan.json`: không đổi ở đây. Lời duyệt ghi vào mục 29.3; chữ mục 29.4 thêm phần của đề bài này; giai đoạn 29 thêm lời chấm của lượt
  thử vào điều cần chủ repo.

## Plan

Mỗi bước một PR, ở mục 29.4.

1. Bài kiểm đỏ của mục Test plan, chạy đỏ trên bản lúc ấy, lưu vào `docs/trials/item-29-4-pictures-red-run.txt`.
2. Cách đọc và dạng của danh sách đã chấm: `kept`, lời khen thành dòng (2a), «nhận: lời» thành dòng và tới tờ đề bài (3a),
   quy tắc lựa chọn ở tệp mới của công cụ chép về, `contract.md`, `checks.md`, kỹ năng `decide`. Tiêu chí 3, 4, 9 (phần nâng
   bản), 10 (phần hợp đồng).
3. Giữ và đưa ảnh: `review --keep-shots` vào thư mục chung của bản sao, chép và xoá ảnh lúc chấm, dòng của tờ quyết, `pictures`
   của tờ đề bài, lời khai cách đọc nêu ảnh, gói soát màn, kỹ năng `brief` và `review`, giới hạn mới, phiên bản plugin. Tiêu chí
   1, 2, 5 đến 9, 10.
4. Lượt thử (câu 4): tờ thử, cùng danh sách của C do máy viết, commit trước; rồi chạy và ghi. Tiêu chí 11.

## Test plan

Mỗi bài chạy đỏ trước khi có mã, rồi xanh ở cùng PR. Mọi bài chạy trên repo bỏ đi; không gọi mô hình hay mạng. Bài cần trình
duyệt chạy như các bài của lệnh soát màn đã chạy.

| Bài kiểm                                                          | Khẳng định                                                                                                                                                                                                                                                                                                     | Vì sao đỏ hôm nay                                                                                                                                                                                                                |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `plugins/design-assembly/tests/test-verdict-pictures.mjs` (mới)   | `review --keep-shots` ghi ảnh và `taken.json` (dấu của tệp màn và các tệp `where`) vào `<git-common-dir>/design-assembly/shots/<mã danh sách>/`, đủ trạng thái, một bề rộng, nền sáng; chạy trong một worktree thì bản sao chính thấy ảnh; `git status` không thấy tệp mới; chạy lại cùng tên tệp (tiêu chí 1) | `review.mjs` không có cờ ấy (cờ lạ: thoát 2), và lệnh «writes nothing in the repository» ngoài `--queue`                                                                                                                         |
| `test-verdict-pictures.mjs`                                       | màn chưa có danh sách: thoát 2 **và** lời bảo khai danh sách trước (tiêu chí 1)                                                                                                                                                                                                                                | thoát 2 hôm nay đã có, nhưng vì lý do khác: cờ lạ bị từ chối (`refuse` ở `command.mjs`, `main` ở `review.mjs`); nên bài khẳng định cả lời, và lời ấy chưa có                                                                     |
| `test-verdict-pictures.mjs`                                       | màn có cả danh sách khai mắt (lệnh khai mắt của đề bài 0032, chạy sau lượt soát đầu): `--keep-shots` ghi ảnh dưới mã danh sách của người dựng, chạy lần hai cùng tên tệp; `decide` chép ảnh theo danh sách của người dựng (tiêu chí 1 và 5)                                                                    | Hôm nay không có `--keep-shots`; và danh sách khai mắt là danh sách mới nhất chưa có lời chấm sau lượt soát hai (`chosenCall` không ghi đè danh sách, `keptList` ở `chosen-again.mjs` không dùng lại danh sách có lựa chọn khác) |
| `test-verdict-pictures.mjs`                                       | tờ quyết nêu thư mục ảnh, commit lúc chụp và tệp đã đổi từ lúc ấy, hay «no pictures» (tiêu chí 2)                                                                                                                                                                                                              | tờ quyết chỉ in các lựa chọn của danh sách                                                                                                                                                                                       |
| `test-verdict-pictures.mjs`                                       | cách đọc có `kept`: lựa chọn ấy `agreed` ở danh sách chưa nhận; lời khen thành dòng thứ hai, ghi chú có «kept:» (tiêu chí 3)                                                                                                                                                                                   | `readingOf` ở `verdict.mjs` từ chối mọi khoá ngoài `changed`, `structure`, `judgment`; cách đọc làm đúng một dòng                                                                                                                |
| `test-verdict-pictures.mjs`                                       | «nhận: lời» kèm cách đọc viết dòng, lựa chọn `changed` và `agreed`, lựa chọn lặng không dấu, danh sách hợp lệ (tiêu chí 4)                                                                                                                                                                                     | `verdictsOf` ném «a reading goes with a screen not taken, not with «nhận»»; quy tắc ở `waiting.mjs` đòi mọi lựa chọn anh thấy `agreed` khi nhận                                                                                  |
| `test-verdict-pictures.mjs`                                       | dòng từ «nhận: lời» tới `brief --json` ở ô luật và ở `readings`, không nói «not taking a screen» (tiêu chí 4)                                                                                                                                                                                                  | `verdictRows` ở `verdict.mjs` chỉ đọc danh sách chưa nhận; `verdictRules` ở `brief-readers.mjs` nói «not taking a screen»                                                                                                        |
| `test-verdict-pictures.mjs`                                       | lúc chấm, `decide` chép vào `design/shots/` đúng ảnh một dòng dùng và xoá phần còn lại; ảnh vắng thì dòng bằng lời và lời nói ra; dòng bị thay thì ảnh cũ không ai dùng bị xoá (tiêu chí 5)                                                                                                                    | không có ảnh nào được giữ, không có việc chép hay xoá                                                                                                                                                                            |
| `test-verdict-pictures.mjs`                                       | tờ đề bài màn cùng `family` có `pictures` với `avoid`, `follow` và phần; màn khác `family` hay `family` trống không có (tiêu chí 6)                                                                                                                                                                            | `fromVerdicts` ở `brief-readers.mjs` chỉ đưa lời, ngày, người và mã dòng; vế «khác loại không có» xanh hôm nay, giữ cho ảnh không đi sai loại màn                                                                                |
| `test-verdict-pictures.mjs`                                       | `decide --chosen` từ chối lời khai cách đọc của dòng có ảnh mà không nêu ảnh, nhận lời khai nêu một ảnh (tiêu chí 7)                                                                                                                                                                                           | lệnh khai không đọc ảnh nào; vế «nhận» xanh hôm nay                                                                                                                                                                              |
| `test-verdict-pictures.mjs`                                       | `review-pack.json` kê ảnh của dòng từ lời chấm (tiêu chí 8)                                                                                                                                                                                                                                                    | `packOf` ở `review-pack.mjs` chỉ kê ảnh vừa vẽ của chính lượt soát                                                                                                                                                               |
| `test-verdict-pictures.mjs`                                       | repo có `design/shots/` xanh ở cổng; nâng từ bản trước bước 2 với danh sách cũ không đỏ (tiêu chí 9)                                                                                                                                                                                                           | xanh hôm nay; giữ cho thư mục mới và quy tắc mới không làm đỏ repo đã cài                                                                                                                                                        |
| `plugins/design-assembly/tests/test-verdict-rows.mjs` (bài đã có) | bài «a reading with «nhận» are refused» viết lại theo 3a: phần từ chối danh sách đã chấm và lựa chọn ngoài danh sách giữ nguyên                                                                                                                                                                                | bài hôm nay khẳng định lời khai đi với «nhận» bị từ chối                                                                                                                                                                         |

Tiêu chí 10 là chữ; `make check` giữ dạng của sổ giới hạn và mẫu phiên bản. Tiêu chí 11 là một lượt đã ghi.

## Autonomy tier

Tier 1 cho đề bài: máy viết, anh duyệt. Phần dựng (mục 29.4) máy tự dựng sau lời duyệt. Luôn là lời anh: bốn câu dưới, mọi đổi
hợp đồng (câu 1 đến 3), và lời chấm của lượt thử.

## Open questions

Bốn câu, mỗi câu đứng riêng, khuyến nghị đứng đầu. Một lời «Theo khuyến nghị» nhận 1a, 2a, 3a, 4a và mười một điều máy chọn M1
đến M11.

1. **Ảnh nào của màn vào git?** Khuyến nghị **1a**: chỉ ảnh một dòng từ lời chấm dùng. Lúc dựng, mọi ảnh ở thư mục chung của bản
   sao trong git (`<git-common-dir>/design-assembly/shots/`), git không theo dõi; lúc anh chấm, `decide` chép vào
   `design/shots/<mã danh sách>/` (được commit) đúng các ảnh một dòng dùng và xoá phần còn lại (M1, M8). Cỡ thật: một bộ ảnh
   khoảng 0,35 MB; một màn có lời chê giữ ít nhất hai bộ («tránh» và «theo»), khoảng 0,7 MB, mỗi lời chê sau thêm một bộ; màn
   được nhận ngay không thêm gì. Dữ liệu thật của người dùng, nếu màn vẽ nó lúc dựng, chỉ vào git ở các bộ ấy, và ở lại lịch sử
   git dù sau bị xoá. Lý do: khi đã có dòng, người dựng sau ở máy nào, nhánh nào cũng có ảnh như có lời; chỉ ảnh lúc dựng, trước
   khi anh chấm, không tới được máy khác hay bản sao khác, và ở đó lời chấm đi bằng lời. Giữ ảnh trong repo là đổi hợp đồng, nên
   là của anh. Sai nếu màn của repo anh vẽ dữ liệu thật của người dùng lúc dựng và anh không muốn dữ liệu ấy trong git dù chỉ ở
   màn có lời chê, hay nếu anh không muốn git nặng thêm khoảng 0,7 MB mỗi màn có lời chê.
   - 1a. Chỉ ảnh một dòng dùng vào git, như trên.
   - 1b. Không ảnh nào vào git: ảnh chỉ ở thư mục chung của bản sao, và tờ đề bài đọc ảnh từ đó. Không nặng git, không mang dữ
     liệu đi, nhưng người dựng ở bản sao khác hay máy khác không có ảnh, chỉ có lời; dọn thư mục là mất ảnh.
   - 1c. Không giữ ảnh nào; tờ đề bài trỏ tới commit của bản anh nhận, và người dựng tự vẽ lại. Không thêm tệp, nhưng đắt mỗi
     lần dựng và hỏng khi bản cũ không còn chạy.
2. **Lời khen trong một lời chê có thành dòng sổ không?** Ví dụ «thích màu status của A» khi anh không nhận A. Khuyến nghị
   **2a**: có, một dòng thứ hai với ảnh của chính bản ấy là ảnh «theo» cho phần anh khen; nếu không, màu nhãn anh khen mất khi
   anh nhận bản kia, vì bản kia có màu khác. Hai dòng cùng lời anh; ghi chú của dòng khen thêm «kept:» và phần được khen, nên
   người dựng không lẫn dòng khen với dòng chê (điểm 5). Sai nếu lời khen của anh thường chỉ cho một màn ấy, không cho mọi màn
   sau.
   - 2a. Lời khen thành dòng thứ hai, kèm ảnh «theo».
   - 2b. Lời khen chỉ đánh dấu lựa chọn ấy là «đồng ý» trên danh sách; không dòng, không đi tới người dựng sau.
   - 2c. Như hôm nay: lời khen không có chỗ.
3. **Lời «nhận, nhưng …» có thành dòng sổ không?** Ví dụ lời 26.7. Khuyến nghị **3a**: có, như lời «chưa nhận»: cách đọc của máy
   nói phần nào phải sửa, dòng viết ra, ảnh của bản ấy là ảnh «tránh» cho phần ấy, và tờ đề bài đưa dòng ấy tới người dựng sau
   như dòng của lời «chưa nhận» (`verdictRows` đọc cả danh sách nhận có lời và cách đọc). Hôm nay lời ấy chỉ là lời ghi, nên ở
   repo thật người dựng sau không nhận được nó. Sai nếu anh hay dùng «nhận: …» cho lời nhận xét không nhằm thành luật; khi ấy
   cách đọc của máy thành luật mà anh không định, dù lời chấm sau sửa được.
   - 3a. «nhận: lời» kèm cách đọc thành dòng; «nhận» không cách đọc như hôm nay.
   - 3b. Như hôm nay; muốn có dòng thì anh nói «chưa nhận».
4. **Thử trên bộ lọc của a-orders thế nào?** Khuyến nghị **4a**: lượt thử nhỏ như mục «Thử trên bộ lọc của a-orders»: một màn,
   hai nhánh chỉ khác nhau ở ảnh, anh chấm kín một lần trên ảnh, đạt và không đạt khai trước. Lý do: đó là cách duy nhất biết
   hình có tới người dựng và có đổi kết quả không trước lượt đo cuối, với khoảng sáu trăm nghìn token (đánh giá). Lượt chấm
   không kín hẳn, vì anh đã thấy ảnh «theo» trên tờ duyệt; điều ấy khai trước, và một lần đạt đọc nhẹ hơn. Sai nếu anh muốn
   giữ đúng số lần xuất hiện của tờ kế hoạch bản 2 (lượt thử là một lần chấm thêm).
   - 4a. Lượt thử nhỏ, hai nhánh chữ và hình, hỏi anh một lần.
   - 4b. Không thử riêng: ở lượt đo cuối (mục 31.2), ca a mang ảnh của hai lượt, và lời chấm a-orders ở đó là phép thử. Không
     thêm lần chấm nào, nhưng kết quả có ở giai đoạn 31, và so P với C, không tách hình với chữ.
   - 4c. Thử không hỏi anh: một tác tử mới so bản dựng với ảnh «theo» và «tránh». Rẻ, nhưng đó không phải gu của anh.
