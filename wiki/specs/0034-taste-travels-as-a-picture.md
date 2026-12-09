---
type: spec
title: "Gu theo hình — lời chấm của chủ repo mang theo hình của bản anh nhận tới người dựng sau"
status: draft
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
  - plugins/design-assembly/scripts/action-rules.mjs
  - plugins/design-assembly/references/standard-decisions.json
  - plugins/design-assembly/references/contract.md
  - plugins/design-assembly/references/limits.json
  - plugins/design-assembly/templates/tools/design-assembly/waiting.mjs
  - plugins/design-assembly/skills/brief/SKILL.md
  - plugins/design-assembly/skills/decide/SKILL.md
  - plugins/design-assembly/skills/review/SKILL.md
  - tools/file_size.json
  - "hồ sơ lượt 26.7 và 26.8 (~/dev/scoreboard-notes/2026-12-04-rerun-267/, ~/dev/scoreboard-notes/2026-12-05-rerun-268/, chỉ đọc): shots/a-orders/, shots/index.md, case-a/chosen-orders-1.json, case-a/notes.md"
  - "chủ repo, 2026-12-05: «Theo khuyến nghị», đáp năm câu của tờ duyệt kế hoạch bản 2 (docs/trials/plan-v2-sheet.md)"
---

# 0034 Gu theo hình — lời chấm của chủ repo mang theo hình của bản anh nhận tới người dựng sau

Máy viết ngày 2026-12-09 cho mục 29.3 của [kế hoạch](../../docs/plan/plan.json). **Bản nháp, chờ anh duyệt** ở
[tờ duyệt](../../docs/trials/stage-29-3-spec-sheet.md). Mục 29.3 giữ `todo` tới khi anh duyệt; phần dựng là mục 29.4.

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
mà anh không nhận ở cả hai lượt; P của màn ấy ở 26.8 có ô tìm phía trên hàng nút và anh nhận. Nên máy không đọc gu của anh
thành một luật chữ mới («lọc bằng hàng nút»): đó lại là chữ, và chữ đã hỏng một lần.

### Hôm nay plugin mang lời chấm tới người dựng thế nào

- Ở một repo thật, lời chấm là lời đáp cho danh sách đã khai của màn (`design/waiting/chosen-<màn>-<n>.json`) trên tờ quyết
  (`decide`). «chưa nhận» kèm lời và cách máy đọc lời ấy thành **một** dòng sổ, mức repo: một dòng `judgment` của
  `design/decisions.yaml` hay dòng cho mọi đối tượng của sổ cấu trúc; nguồn của dòng là tệp danh sách (`verdictsOf`,
  `judgmentRow` ở `scripts/verdict.mjs`; đề bài 0024, cơ chế 1).
- Tờ đề bài dựng màn đưa dòng ấy cho người dựng **bằng chữ**: ô luật kê lời anh nguyên văn (`verdictRules` ở
  `scripts/brief-readers.mjs`), và `readings` đưa một lời khai cách đọc để người dựng điền «SAY HOW» (`readingsOf` ở
  `scripts/brief.mjs`).
- Không chỗ nào giữ hình của màn anh chấm. Lệnh soát màn vẽ được màn ở mọi bề rộng và mọi trạng thái (`drawScreen` ở
  `scripts/review-shots.mjs`), nhưng chỉ ghi ảnh vào thư mục `--out` và «the pictures never leave it» (kỹ năng `review`, mục
  6). Kỹ năng `decide` nói anh «looks at the screen» rồi đáp. Chỗ duy nhất một hình đi cùng một mục của hàng chờ là đề xuất
  đổi luật: hai tệp `shots` cạnh nhau (`scripts/propose.mjs`, đề bài 0029).

Cùng dữ liệu ấy cho thấy thêm hai chỗ hở về lời, không phải về hình:

- **Lời «nhận, nhưng …» không thành dòng.** Lời 26.7 là nhận kèm một điều sửa (người điều phối đọc như thế: các ghi chú về
  cách đọc lời chấm và về lỗi lọt trong `notes` của tệp lượt 26.7). Ở một repo thật, `decide` từ chối cách đọc đi với «nhận» («a reading goes with a screen not taken, not
  with «nhận»», `verdictsOf`), nên lời ấy chỉ được giữ như một lời ghi, không thành dòng sổ, và người dựng sau không nhận được.
- **Lời khen trong một lời chê không có chỗ.** Ở danh sách anh không nhận, mỗi lựa chọn chỉ được là «đổi» hay «không xét»
  (`waiting.mjs`, quy tắc của lựa chọn khi chưa nhận). «thích màu status của A» không ghi được ở đâu, và màu nhãn trạng thái
  của bản anh nhận (C) khác màu anh khen.

Ở phòng thử, lời 26.7 đi vào plugin như mặc định chung, vì mỗi lượt đo dựng bản sao mới; ở repo thật, lời đi vào sổ của
repo (N4). Đề bài này là đường của repo; mặc định của plugin vẫn bằng chữ (M9).

### Hình đi thế nào

1. **Chụp lúc dựng xong, không lúc chấm.** Kỹ năng đề bài dựng màn đã bảo người dựng khai danh sách rồi chạy lệnh soát màn
   (`skills/brief/SKILL.md`, mục 6). Lệnh soát màn có thêm cờ giữ ảnh: nó vẽ màn ở bề rộng lớn nhất repo khai, nền sáng, mọi
   trạng thái mà danh sách màn của ứng dụng tới được (như `--states`), và ghi ảnh vào repo cho danh sách mới nhất chưa có lời
   chấm của màn ấy: `design/shots/<mã danh sách>/<trạng thái>.png`. Anh không phải làm gì thêm.
2. **Hình gắn vào dòng qua danh sách.** Dòng sổ từ lời chấm đã trỏ về tệp danh sách; thư mục ảnh mang đúng mã danh sách. Không
   thêm khoá nào vào sổ quyết định hay vào dạng của danh sách.
3. **Hai vai của hình.** Với mỗi dòng sổ từ lời chấm:
   - **Tránh:** ảnh của danh sách mà lời chấm viết ra dòng, cho những phần lời chê chạm tới.
   - **Theo:** ảnh của danh sách sau đó của cùng màn mà anh nhận (bản đã sửa anh nhận); và, cho phần lời anh khen, ảnh của
     chính danh sách ấy. Khi chưa có bản sửa được nhận, dòng chỉ có ảnh «tránh», kèm lời anh.
4. **Phần nào thì đã có tên.** Cách đọc của máy nêu số các lựa chọn đã khai mà lời anh chạm (`changed`) hay khen (`kept`, mới);
   mỗi lựa chọn có `what` và `where`. Nên ảnh là cả màn, còn phần được gọi bằng chính chữ người dựng trước đã khai («The status
   filter is one Select … in a group named Filters»). Không cắt ảnh.
5. **Người dựng sau nhận hình.** Tờ đề bài dựng màn kê, cho mỗi dòng từ lời chấm mà màn gặp, các ảnh «theo» và «tránh» kèm phần
   của mỗi ảnh, chỉ cho màn cùng loại (ô `kind` của sổ màn) với màn được chấm; màn loại khác nhận lời như hôm nay. Ảnh đi cùng
   dòng chừng nào dòng còn đứng. Người dựng là Claude Code, đọc được ảnh: kỹ năng bảo nó mở ảnh mở màn của mỗi hình trước khi
   dựng, dựng phần được gọi tên giống ảnh «theo», không giống ảnh «tránh», và để mọi phần khác cho luật. Lời khai cách đọc nêu
   tên ảnh nó đã theo; lệnh khai từ chối một lời khai cách đọc của dòng có ảnh mà không nêu ảnh nào.
6. **Luật thắng hình.** Một ảnh không bao giờ vượt một dòng sổ đã chốt: chỗ hai bên gặp nhau, người dựng dựng theo luật và, nếu
   thấy luật lỗi thời, nêu đề xuất đổi (đề bài 0029). Ví dụ có thật: cả hai P thêm ô gõ mà đề không đòi, vì trang khuôn danh
   sách và danh sách trạng thái của plugin đòi tới được «không kết quả» (điều khai 6 ở 26.7, 9 ở 26.8); bản C anh nhận không
   có ô gõ, còn b-orders P ở 26.8 có ô tìm và anh nhận.
7. **Soát màn nhìn cùng hình.** Gói của lệnh soát màn (`review-pack.json`) kê cùng các ảnh ấy, để mắt anh đã chọn ở ổ soát
   (đề bài 0032) so bản mới với chúng. Không cổng nào so ảnh: ảnh không giống nhau tới từng điểm giữa hai máy (giới hạn
   `screenshots-nondeterministic`), và «giống hình» không kiểm được bằng lệnh (N3). Lời chấm sau của anh là phép thử.
8. **Tờ quyết nói ảnh nào sẽ mang lời anh.** Một danh sách chờ lời chấm có một dòng nêu thư mục ảnh của nó, hay nói không có
   ảnh. Lúc anh chấm, ảnh của một danh sách được nhận mà không dòng nào dùng tới thì `decide` xoá và nói ra; ảnh chỉ ở lại cho
   màn có dòng từ lời chấm.

### Thử trên bộ lọc của a-orders

Sau khi dựng (bước cuối của mục 29.4), một lượt thử nhỏ, theo câu 4. Mọi điều dưới đây khai trước khi chạy và ghi vào tờ thử
trước lượt dựng đầu.

- **Cỡ.** Một bản sao mới của ứng dụng mẫu, dựng như ca a của lượt 26.8, plugin ở bản của mục 29.4; thiết lập một lần, màn
  khách hàng dựng một lần chung. Vào bản sao, máy đặt các tệp một repo thật sẽ có sau hai lời chấm, đọc theo 2a và 3a: ba danh
  sách của màn đơn hàng (P 26.7 nhận kèm lời chê bộ lọc; P 26.8 chưa nhận, chê bộ lọc, khen màu nhãn trạng thái; bản anh nhận ở
  26.8, C, như bản sửa được nhận) và các dòng sổ lời chấm viết ra. Tệp mã mà danh sách nêu không có ở bản sao (màn dựng lại từ
  đầu), nên danh sách chỉ được đọc lấy lời và ảnh. Rồi hai nhánh, cùng chữ đề của màn đơn hàng: **nhánh chữ** không có thư mục
  ảnh; **nhánh hình** có ảnh của ba bản ấy, chép từ hồ sơ lượt đo. Mỗi nhánh một người dựng. Ước (đánh giá, chưa đo): khoảng
  nửa triệu token mới, theo số của 26.8 ở ca a (màn khách hàng P 184 637, màn đơn hàng P 170 716), so với khoảng bốn triệu
  của một lượt đo đủ (tờ kế hoạch bản 2).
- **Hỏi anh một lần.** Ảnh 01–03, 05–08 của hai nhánh như các lượt đo, A và B rút thăm kín, một câu như các lượt: «Màn a-orders:
  anh nhận A, B, cả hai hay không cái nào? Cái chưa nhận thì cần sửa gì?»
- **Điều kiện trước khi hỏi (máy kiểm).** Bản ghi phiên của người dựng nhánh hình cho thấy nó mở ảnh mở màn của mỗi ảnh «theo»
  và «tránh» trước lần sửa đầu vào tệp của màn, và danh sách nó khai có lời khai cách đọc nêu tên ảnh. Thiếu thì lượt thử hỏng,
  không hỏi anh; sửa rồi chạy lại.
- **Đạt:** anh nhận bản nhánh hình (một mình hay cả hai), và lời anh không chê bộ lọc của nó.
- **Không đạt:** anh không nhận bản nhánh hình, hay nhận mà chê bộ lọc của nó.
- **Ghi thêm, không đổi đạt hay không:** anh nhận cả hai mà không chê thì ở lượt này hình chưa chứng được hơn chữ; nhãn trạng
  thái của nhánh hình giữ kiểu anh khen hay không (máy đọc từ ảnh).
- **Sau lượt thử.** Kết quả vào tờ thử và vào lời đóng giai đoạn 29. Phần đã dựng ở lại dù không đạt: nó không thêm câu nào cho
  anh. Không đạt thì máy nêu một đề xuất ở tờ đóng giai đoạn, không tự sửa.

### Điều máy tự chọn và khai

Anh gạch được mỗi điều khi duyệt. Ba câu đầu nêu những gì đổi hợp đồng; các điều dưới dễ đổi lại, nên không hỏi riêng.

- **M1.** Ảnh chụp lúc dựng xong, bằng lệnh soát màn với một cờ mới (`--keep-shots`), không lúc chấm: `decide` không mở trình
  duyệt. Bề rộng lớn nhất repo khai, nền sáng, mọi trạng thái `--states` tới được. Không có bản dựng vẽ được thì không có ảnh,
  và lời chấm đi bằng lời như hôm nay.
- **M2.** Thư mục `design/shots/<mã danh sách>/`, tệp `<trạng thái>.png`. Không khoá mới trong sổ hay trong danh sách.
- **M3.** Hai vai «theo» và «tránh» như mục «Hình đi thế nào», điểm 3; «theo» là danh sách sau đó của cùng màn mà anh nhận.
- **M4.** Phần được gọi bằng các lựa chọn đã khai mà cách đọc nêu, không cắt ảnh.
- **M5.** Ảnh chỉ tới màn cùng loại với màn được chấm, và đi cùng dòng chừng nào dòng còn đứng; lời đi tới mọi màn như hôm nay.
- **M6.** Người dựng mở ảnh mở màn của mỗi hình; lời khai cách đọc nêu tên ảnh; lệnh khai từ chối lời khai không nêu.
- **M7.** Không cổng nào so ảnh; gói soát màn kê ảnh cho mắt đã chọn.
- **M8.** Lúc chấm, ảnh của danh sách được nhận mà không dòng nào dùng thì bị xoá; tờ quyết nêu thư mục ảnh của danh sách chờ.
- **M9.** Mặc định của plugin vẫn bằng chữ; ảnh chỉ ở mức repo, không đi sang lõi của họ sản phẩm hay repo khác.
- **M10.** Mã mới ở tệp mới (quyết định 0190): `decide.mjs` (2448 dòng), `brief-readers.mjs` (1472) và `waiting.mjs` (1042)
  đứng đúng trần của `tools/file_size.json`. Phần sửa ở mỗi tệp ấy tách ra tệp mới trong cùng PR.
- **M11.** Ảnh không vượt dòng sổ đã chốt; gặp nhau thì luật thắng và người dựng có lối đề xuất (điểm 6).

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
  lệnh (lời khai cách đọc nêu ảnh) và ở lượt thử bằng bản ghi phiên. Hình không vượt luật (M11).
- **N3 (lệnh kiểm là phương tiện):** không thêm cổng nào so ảnh; không làm tăng số dòng có lệnh kiểm. Điều không kiểm được
  («giống hình») thì khai và học.
- **N5 và N8:** chỉ ảnh của chính repo; một lời chấm sau thay dòng thì ảnh đi theo dòng mới, như lời. Luật lỗi thời thì người
  dựng đề xuất, không dựng theo ảnh để lách.
- **Chỉ số.** Đích là K2 (màn được nhận ngay) và K3 (lời chê lặp lại): màn đơn hàng có lời chê về bộ lọc ở hai lượt liền. Đối
  trọng là C3 (token trên mỗi màn): mỗi ảnh người dựng mở là thêm token; giới hạn theo loại màn và ảnh mở màn (M5, M6). Chưa đo;
  lượt thử đo.
- **Căng, nói thẳng:** (1) Ảnh làm git nặng thêm, và một màn vẽ dữ liệu thật của người dùng thì ảnh mang dữ liệu ấy vào lịch sử
  git: câu 1. (2) Một ảnh cả màn có thể bị chép cả những phần lời không nhắc tới (như mã đơn «DH-» của C ở 26.8); phần được gọi
  tên và luật thắng hình là hai chỗ giữ, nhưng không cổng nào giữ. (3) Lượt thử thêm một lần anh xuất hiện.

## Acceptance criteria

Mỗi tiêu chí kiểm được bằng một bài kiểm (mục Test plan) hay một lượt đã ghi.

1. `review <màn> --keep-shots`: ghi ảnh của mọi trạng thái `--states` tới được, ở bề rộng lớn nhất repo khai, nền sáng, vào
   `design/shots/<mã danh sách>/<trạng thái>.png`, cho danh sách mới nhất chưa có lời chấm của màn; không ghi gì khác vào repo;
   kết quả `--json` nêu từng tệp. Màn chưa có danh sách: thoát 2, nói khai danh sách trước. Chạy hai lần: cùng tên tệp.
2. Tờ quyết: mỗi danh sách chờ lời chấm có dòng nêu thư mục ảnh của nó, hay «no pictures» kèm lý do.
3. `decide --answers` với «chưa nhận: lời» và cách đọc có `changed` và `kept`: lựa chọn ở `changed` là `changed`, ở `kept` là
   `agreed`, còn lại `no-verdict`; dòng viết ra như hôm nay. Theo 2a: lời khen viết thêm một dòng `judgment` thứ hai, nguồn là
   cùng danh sách, ghi chú là lời anh nguyên văn.
4. Theo 3a: `decide --answers` với «nhận: lời» và cách đọc: dòng viết ra như với «chưa nhận»; lựa chọn ở `changed` là
   `changed`, còn lại `agreed`; dạng của danh sách hợp lệ ở cổng `decision-sheet`. «nhận» không kèm cách đọc: như hôm nay.
   Một lời «nhận: lời» thay dòng một lời chấm trước đã viết thì danh sách mang `repeats`.
5. Lúc chấm: ảnh của danh sách được nhận mà không dòng nào dùng bị xoá, `decide` nói ra; ảnh của danh sách được nhận sau một
   danh sách chưa nhận của cùng màn, mà dòng của danh sách ấy còn đứng, ở lại.
6. `brief <màn> --json`, màn cùng loại: mỗi dòng từ lời chấm có `pictures`: `avoid` và `follow`, mỗi ảnh có tệp và phần
   (`what` của lựa chọn đã khai). Màn khác loại: không có `pictures`. Danh sách không có thư mục ảnh: `pictures` nói không có
   ảnh. Bản chữ của tờ in các ảnh dưới dòng.
7. `decide --chosen` từ chối một lời khai cách đọc (`reading`) của dòng có ảnh mà không nêu tệp ảnh nào của dòng, và nhận lời
   khai nêu một tệp.
8. `review-pack.json` kê ảnh của các dòng từ lời chấm mà màn gặp, kèm vai và phần.
9. Repo có `design/shots/` vẫn xanh ở mọi phép kiểm của cổng. Nâng từ bản 0.133.0 một repo có danh sách và dòng từ lời chấm
   theo dạng cũ: không dòng nào của cổng đỏ.
10. `contract.md` (mục hàng chờ), `checks.md` (điều `decide` đọc và ghi), ba kỹ năng `brief`, `decide`, `review` nói điều mới;
    `limits.json` có một dòng mở: cổng không kiểm bản dựng có theo hình không; phiên bản plugin lên một bậc.
11. Lượt thử: `docs/trials/stage-29-4-picture-trial.md` mang điều kiện, đạt và không đạt, commit trước lượt dựng đầu; rồi bằng
    chứng của điều kiện trước khi hỏi, lời anh nguyên văn, nhãn mở sau lời anh, và kết quả.

## Domain impact

Không đổi `ontology/`, thước hay ngưỡng của bảng điểm. Đổi cần anh xem cùng lúc duyệt:

- `plugins/design-assembly/references/contract.md`, mục «Not a ledger: the waiting list» và đoạn về dòng tờ quyết viết: thư
  mục `design/shots/<mã danh sách>/`; cách đọc có `kept`; lựa chọn `agreed` ở danh sách chưa nhận (lời khen) và `changed` ở
  danh sách được nhận (lời chê đi kèm «nhận»); dòng thứ hai từ lời khen (2a); dòng từ «nhận: lời» (3a); `repeats` ở danh sách
  được nhận. Đổi hợp đồng: phiên bản plugin lên một bậc (đang là 0.133.0).
- `plugins/design-assembly/templates/tools/design-assembly/` (công cụ repo chép về): quy tắc lựa chọn của danh sách đã chấm, ở
  một tệp mới tách khỏi `waiting.mjs`; repo đã cài nhận khi nâng bản.
- `plugins/design-assembly/scripts/`: `review.mjs` (cờ mới), `verdict.mjs` (cách đọc), `brief.mjs`; tệp mới cho việc giữ và xoá
  ảnh và cho việc đọc ảnh của dòng (M10).
- `plugins/design-assembly/references/checks.md`, `limits.json`; ba kỹ năng `brief`, `decide`, `review`.
- Repo đã cài, khi nâng bản: thư mục `design/shots/` xuất hiện ở commit của màn; git nặng thêm khoảng 0,35 MB cho mỗi danh sách
  giữ ảnh (sáu ảnh nền sáng ở bề rộng 1440 của màn đơn hàng: 341 501 đến 373 053 byte mỗi bản, bốn bản của hai lượt), chỉ cho
  màn có dòng từ lời chấm (M8).
- `docs/plan/plan.json`: không đổi ở đây. Lời duyệt ghi vào mục 29.3; chữ mục 29.4 thêm phần của đề bài này.

## Plan

Mỗi bước một PR, ở mục 29.4.

1. Bài kiểm đỏ của mục Test plan, chạy đỏ trên bản lúc ấy, lưu vào `docs/trials/item-29-4-pictures-red-run.txt`.
2. Cách đọc và dạng của danh sách đã chấm: `kept`, lời khen thành dòng (2a), «nhận: lời» thành dòng (3a), quy tắc lựa chọn ở tệp
   mới của công cụ chép về, `contract.md`, `checks.md`, kỹ năng `decide`. Tiêu chí 3, 4, 9 (phần nâng bản), 10 (phần hợp đồng).
3. Giữ và đưa ảnh: `review --keep-shots`, xoá ảnh lúc chấm, dòng của tờ quyết, `pictures` của tờ đề bài, lời khai cách đọc nêu
   ảnh, gói soát màn, kỹ năng `brief` và `review`, giới hạn mới, phiên bản plugin. Tiêu chí 1, 2, 5 đến 9, 10.
4. Lượt thử (câu 4): tờ thử commit trước, rồi chạy và ghi. Tiêu chí 11.

## Test plan

Mỗi bài chạy đỏ trước khi có mã, rồi xanh ở cùng PR. Mọi bài chạy trên repo bỏ đi; không gọi mô hình hay mạng. Bài cần trình
duyệt chạy như các bài của lệnh soát màn đã chạy.

| Bài kiểm                                                          | Khẳng định                                                                                                                                 | Vì sao đỏ hôm nay                                                                                                                                 |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `plugins/design-assembly/tests/test-verdict-pictures.mjs` (mới)   | `review --keep-shots` ghi ảnh vào `design/shots/<mã danh sách>/`, đủ trạng thái, một bề rộng, nền sáng; chạy lại cùng tên tệp (tiêu chí 1) | `review.mjs` không có cờ ấy (cờ lạ: thoát 2), và lệnh «writes nothing in the repository» ngoài `--queue`                                          |
| `test-verdict-pictures.mjs`                                       | màn chưa có danh sách: thoát 2, nói khai trước (tiêu chí 1)                                                                                | như trên                                                                                                                                          |
| `test-verdict-pictures.mjs`                                       | tờ quyết nêu thư mục ảnh của danh sách chờ, hay «no pictures» (tiêu chí 2)                                                                 | tờ quyết chỉ in các lựa chọn của danh sách                                                                                                        |
| `test-verdict-pictures.mjs`                                       | cách đọc có `kept`: lựa chọn ấy `agreed` ở danh sách chưa nhận; lời khen thành dòng thứ hai (tiêu chí 3)                                   | `readingOf` ở `verdict.mjs` từ chối mọi khoá ngoài `changed`, `structure`, `judgment`; cách đọc làm đúng một dòng                                 |
| `test-verdict-pictures.mjs`                                       | «nhận: lời» kèm cách đọc viết dòng, lựa chọn `changed` và `agreed`, danh sách hợp lệ (tiêu chí 4)                                          | `verdictsOf` ném «a reading goes with a screen not taken, not with «nhận»»; quy tắc ở `waiting.mjs` đòi mọi lựa chọn `agreed` khi nhận            |
| `test-verdict-pictures.mjs`                                       | ảnh của danh sách được nhận không dòng nào dùng bị xoá; ảnh của bản sửa được nhận ở lại (tiêu chí 5)                                       | không có ảnh nào được giữ, không có việc xoá                                                                                                      |
| `test-verdict-pictures.mjs`                                       | tờ đề bài màn cùng loại có `pictures` với `avoid`, `follow` và phần; màn khác loại không có (tiêu chí 6)                                   | `fromVerdicts` ở `brief-readers.mjs` chỉ đưa lời, ngày, người và mã dòng; vế «khác loại không có» xanh hôm nay, giữ cho ảnh không đi sai loại màn |
| `test-verdict-pictures.mjs`                                       | `decide --chosen` từ chối lời khai cách đọc của dòng có ảnh mà không nêu ảnh, nhận lời khai nêu một ảnh (tiêu chí 7)                       | lệnh khai không đọc ảnh nào; vế «nhận» xanh hôm nay                                                                                               |
| `test-verdict-pictures.mjs`                                       | `review-pack.json` kê ảnh của dòng từ lời chấm (tiêu chí 8)                                                                                | `packOf` ở `review-pack.mjs` chỉ kê ảnh vừa vẽ của chính lượt soát                                                                                |
| `test-verdict-pictures.mjs`                                       | repo có `design/shots/` xanh ở cổng; nâng từ 0.133.0 với danh sách cũ không đỏ (tiêu chí 9)                                                | xanh hôm nay; giữ cho thư mục mới và quy tắc mới không làm đỏ repo đã cài                                                                         |
| `plugins/design-assembly/tests/test-verdict-rows.mjs` (bài đã có) | bài «a reading with «nhận» are refused» viết lại theo 3a: phần từ chối danh sách đã chấm và lựa chọn ngoài danh sách giữ nguyên            | bài hôm nay khẳng định lời khai đi với «nhận» bị từ chối                                                                                          |

Tiêu chí 10 là chữ; `make check` giữ dạng của sổ giới hạn và mẫu phiên bản. Tiêu chí 11 là một lượt đã ghi.

## Autonomy tier

Tier 1 cho đề bài: máy viết, anh duyệt. Phần dựng (mục 29.4) máy tự dựng sau lời duyệt. Luôn là lời anh: bốn câu dưới, mọi đổi
hợp đồng (câu 1 đến 3), và lời chấm của lượt thử.

## Open questions

Bốn câu, mỗi câu đứng riêng, khuyến nghị đứng đầu. Một lời «Theo khuyến nghị» nhận 1a, 2a, 3a, 4a và mười một điều máy chọn M1
đến M11.

1. **Ảnh của màn được giữ trong repo không?** Khuyến nghị **1a**: giữ trong repo, ở `design/shots/<mã danh sách>/`, cả màn, một
   bề rộng, nền sáng, mọi trạng thái; chỉ ở lại cho màn có dòng từ lời chấm (M8). Lý do: người dựng sau, ở máy nào, nhánh nào,
   cũng có ảnh như có lời; đó là đổi hợp đồng, nên là của anh. Sai nếu màn của repo anh vẽ dữ liệu thật của người dùng lúc dựng
   (ảnh mang dữ liệu ấy vào lịch sử git), hay nếu anh không muốn git nặng thêm khoảng 0,35 MB mỗi màn có lời chê.
   - 1a. Giữ trong repo, như trên.
   - 1b. Giữ ngoài git (thư mục bị bỏ qua): không nặng git, không mang dữ liệu đi, nhưng người dựng ở bản sao khác hay máy khác
     không có ảnh, chỉ có lời.
   - 1c. Không giữ ảnh; tờ đề bài trỏ tới commit của bản anh nhận, và người dựng tự vẽ lại. Không thêm tệp, nhưng đắt mỗi lần
     dựng và hỏng khi bản cũ không còn chạy.
2. **Lời khen trong một lời chê có thành dòng sổ không?** Ví dụ «thích màu status của A» khi anh không nhận A. Khuyến nghị
   **2a**: có, một dòng thứ hai với ảnh của chính bản ấy là ảnh «theo» cho phần anh khen; nếu không, màu nhãn anh khen mất khi
   anh nhận bản kia, vì bản kia có màu khác. Sai nếu lời khen của anh thường chỉ cho một màn ấy, không cho mọi màn sau.
   - 2a. Lời khen thành dòng thứ hai, kèm ảnh «theo».
   - 2b. Lời khen chỉ đánh dấu lựa chọn ấy là «đồng ý» trên danh sách; không dòng, không đi tới người dựng sau.
   - 2c. Như hôm nay: lời khen không có chỗ.
3. **Lời «nhận, nhưng …» có thành dòng sổ không?** Ví dụ lời 26.7. Khuyến nghị **3a**: có, như lời «chưa nhận»: cách đọc của máy
   nói phần nào phải sửa, dòng viết ra, ảnh của bản ấy là ảnh «tránh» cho phần ấy. Hôm nay lời ấy chỉ là lời ghi, nên ở repo thật
   người dựng sau không nhận được nó. Sai nếu anh hay dùng «nhận: …» cho lời nhận xét không nhằm thành luật; khi ấy cách đọc của
   máy thành luật mà anh không định, dù lời chấm sau sửa được.
   - 3a. «nhận: lời» kèm cách đọc thành dòng; «nhận» không cách đọc như hôm nay.
   - 3b. Như hôm nay; muốn có dòng thì anh nói «chưa nhận».
4. **Thử trên bộ lọc của a-orders thế nào?** Khuyến nghị **4a**: lượt thử nhỏ như mục «Thử trên bộ lọc của a-orders»: một màn,
   hai nhánh chỉ khác nhau ở ảnh, anh chấm kín một lần trên ảnh, đạt và không đạt khai trước. Lý do: đó là cách duy nhất biết
   hình có tới người dựng và có đổi kết quả không trước lượt đo cuối, với khoảng nửa triệu token. Sai nếu anh muốn giữ đúng số
   lần xuất hiện của tờ kế hoạch bản 2 (lượt thử là một lần chấm thêm).
   - 4a. Lượt thử nhỏ, hai nhánh chữ và hình, hỏi anh một lần.
   - 4b. Không thử riêng: ở lượt đo cuối (mục 31.2), ca a mang ảnh của hai lượt, và lời chấm a-orders ở đó là phép thử. Không
     thêm lần chấm nào, nhưng kết quả có ở giai đoạn 31, và so P với C, không tách hình với chữ.
   - 4c. Thử không hỏi anh: một tác tử mới so bản dựng với ảnh «theo» và «tránh». Rẻ, nhưng đó không phải gu của anh.
