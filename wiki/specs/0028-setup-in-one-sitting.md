---
type: spec
title: Một ngồi — bốn tuyến thiết lập, một bản nháp có đích, một tờ chọn bằng hình, một commit, không câu licence
status: approved
tier: 1
links:
  - wiki/charter.md
  - wiki/specs/0025-the-design-system-release-in-seven-parts.md
  - wiki/specs/0024-decide-and-declare-and-learn-from-verdicts.md
  - wiki/specs/0019-set-up-in-one-sitting-init-and-where-a-plug-comes-from.md
  - docs/trials/stage-26-capability-review.md
  - docs/trials/setup-journey-simulated.md
  - docs/trials/stage-26-4-baseline-sheet.md
  - docs/plan/plan.json
sources:
  - docs/scoreboard/runs/2026-12-03-baseline.json
  - plugins/design-assembly/skills/init/SKILL.md
  - plugins/design-assembly/skills/new/SKILL.md
  - plugins/design-assembly/scripts/init-report.mjs
  - plugins/design-assembly/scripts/release-parts.mjs
  - plugins/design-assembly/scripts/status.mjs
  - plugins/design-assembly/scripts/decide.mjs
  - plugins/design-assembly/templates/tools/design-assembly/sources-ledger.mjs
  - "chủ repo, 2026-12-02: «Ý tôi là không nên hỏi licence làm phức tạp người dùng?» (mục gác lại 12)"
  - "trang người soát của lượt đo mốc, ngoài kho: scoreboard-notes/2026-12-03-baseline/review.md và notes.md của từng ca"
  - "chủ repo, 2026-12-04: đáp tờ docs/trials/stage-26-5-spec-sheet.md bằng hai tờ bấm: «Phủ từ phải (Recommended)», «Có, vào sổ hết (Recommended)», «Bốn thứ gu (Recommended)», «Một chỗ ở gốc repo (Recommended)», «Bỏ cả câu ấy (Recommended)», «Giữ cả năm (Recommended)» — tức 1a đến 5a và năm điều máy chọn"
---

# 0028 Một ngồi — thiết lập trên cả bốn tuyến

Máy viết ngày 2026-12-04 cho mục 26.5. Chờ chủ repo duyệt.

## Intent

Đường hướng nói thiết lập là **một lệnh, một tờ duyệt, một nhánh, một commit, một vòng nghiệm thu ở cuối**, và đầu ra cho
người chỉ nói điều người cần biết để quyết (nguyên tắc «một ngồi, một thay đổi», N7). Hôm nay plugin 0.118.0 chưa làm vậy
ở tuyến nào. Đề bài này nói cơ chế chung để cả bốn tuyến thiết lập — repo mới (`new`), repo đã có giá trị riêng (`adopt`),
repo dùng bản cũ của plugin (`upgrade`), và không ai ngồi đó (`init --starter`) — tới đích của
[bảy phần](0025-the-design-system-release-in-seven-parts.md) trong một ngồi. Cơ chế không gắn với công cụ nào: tệp .fig,
registry hay skill ngoài chỉ là nguồn đổ vào, như đề bài 0025 đã nói.

Đề bài nhận năm dòng «sửa» của [bảng rà năng lực](../../docs/trials/stage-26-capability-review.md) (dòng 1 audit, 3 nguyên
tắc, 6 tờ quyết, 8 tài sản thương hiệu, 20 sổ giới hạn), sáu mục gác lại của nhóm «Lần dùng đầu» (11, 12, 13, 14, 28, 29),
và sáu trong bảy đề xuất của [hành trình thiết lập mô phỏng](../../docs/trials/setup-journey-simulated.md). Đề xuất thứ bảy
(phích đã chọn vào trang luật, D7) thuộc đề bài 0027 về giao kèo với người dựng.

### Hôm nay, theo số đo

Lượt đo mốc 26.4 ([tờ chạy](../../docs/trials/stage-26-4-baseline-sheet.md), số ở tệp lượt đo, ô `setup` của nhánh có plugin):

| Ca                   | Tuyến                | Câu chờ chủ repo | Commit | Điều đã xảy ra                                                                                                             |
| -------------------- | -------------------- | ---------------- | ------ | -------------------------------------------------------------------------------------------------------------------------- |
| a, sàn trống         | new                  | 6                | 0      | `new` dừng trước khi áp vì bản nháp cần chủ repo duyệt; phiên tự chạy `adopt --starter` để có sổ và cổng                   |
| b, tệp .fig và @reui | init --starter → new | 6                | 0      | dừng ở bản nháp, mọi giá trị «đề xuất»: màu của tệp .fig không được áp, màn xám; chủ repo nhận bản không plugin cả hai màn |
| c, CRM               | adopt                | 4                | 0      | sổ đặt dưới `packages/ui/design/`, màn ở `apps/` không dùng; đọc ở gốc, bảy phần đều chưa tới                              |
| d, Inventory         | upgrade              | 3                | 1      | ba câu mới ghi ở một trang đề bài vì hàng chờ không nhận loại câu ấy                                                       |
| e, không người       | init --starter       | 5                | 0      | không nguyên tắc nào được ghi, nên phần «sổ quyết định và nguyên tắc» chưa tới                                             |

Trong các câu ấy có câu licence phông (ca b, e), câu «repo khai gì» khuyến nghị giữ như hôm nay (ca a, b, c, e), và hai
cửa đáp (`status` bảo đáp ba câu qua `adopt`, câu thứ tư qua `decide`). Lượt mô phỏng ngày 2026-12-02 đếm khoảng 20 câu,
hai tới ba lượt «chạy, chờ, chạy lại» và khoảng 50 mã giới hạn in thẳng cho người.

### Cách làm: bảy cơ chế chung

1. **Đích trước, rồi lộ trình** (đề xuất D1, mục gác lại 11, dòng rà 1). Bản nháp của `init` mở đầu bằng bảy dòng: mỗi
   phần của bản design system hôm nay ở đâu (tới, lùi hay chưa tới) và tuyến này đưa nó tới đâu. Phép tính là của lệnh chỉ
   đọc đã có (`audit --parts`, mã ở `scripts/release-parts.mjs`), không viết luật thứ hai. Kế đó một dòng: chủ repo sẽ thấy
   bao nhiêu thẻ, trên một tờ; và một dòng «một nhánh, một commit». Phần còn lại của bản nháp (phích, dò máy, tệp sẽ ghi)
   đứng sau, gọn; chi tiết đầy đủ ở `--json`.
2. **Câu dễ đổi lại thì khai, không hỏi** (đề xuất D2, mục gác lại 13, dòng rà 6). Cơ chế «tự chọn rồi khai» của đề bài
   0024 mở rộng từ người dựng màn sang phiên thiết lập. Những câu sau không còn được xếp chờ: «repo khai plugin nào cho cả
   đội» (`repo-declares`), câu chọn phích mà khuyến nghị là phích của plugin hay ổ trống, loại sản phẩm, mức tuân thủ, thứ
   tự các phần của mã, và lời giới thiệu sổ lỗi lọt (bước 13 «The system itself» của skill `new`). Máy chọn theo khuyến
   nghị đã có, ghi mỗi lựa chọn vào danh sách đã khai của phiên thiết lập (lựa chọn khai 4a), kèm điều nó dựa vào và lệnh để
   đổi (`plugs --reask`, `adopt --product-type`, `decide`). Phích ngoài vào theo nấc thang (nguyên tắc «ghép trước, tự làm
   sau», N6): phích ngoài có trong phiên mà là một bậc của ổ có nấc thang thì được ghép làm bậc ấy và khai; phích đo thắng
   phích của plugin thì được khai vào danh sách repo khai; không câu nào hỏi về phích.
3. **Một tờ, chọn bằng hình, một cửa** (đề xuất D3, dòng rà 6, giới hạn `guide-review-answers-outside-the-sheet`). Mọi điều
   còn là của chủ repo (danh sách đóng ở câu hỏi mở 1) nằm trên **một** tờ quyết ở bước duyệt cuối, mỗi điều một thẻ vẽ trên
   màn của chính repo (`specimen`, như ba hướng hôm nay), khuyến nghị đứng đầu kèm lý do và khi nào nó sai. Hai câu vai màu
   và câu bộ biểu tượng lên cùng tờ ấy, không hỏi bằng lời ngoài tờ. Cửa đáp duy nhất là `decide`; `status` không còn bảo
   đáp qua `adopt`. Bước dựng của `new` không dừng giữa chừng: bộ biểu tượng đã có lời đáp trên tờ trước khi dựng, nên
   «Stop there» của bước 6 bỏ. Chủ repo vẫn chọn bộ biểu tượng trước khi dựng, như lời anh ngày 2026-11-28.
4. **Không hỏi licence ở đâu cả** (đề xuất D4, mục gác lại 12, dòng rà 8). Phông, bộ biểu tượng, logo: máy đọc licence mà
   gói đã cài nêu, ghi nó cùng chỗ đọc (`licence_from`); gói không nêu thì ghi «không nêu» và chỗ đã tìm. Logo là tài sản
   của repo như mã (lời chủ repo ngày 2026-11-28), dòng của nó ghi theo luật ấy. Cổng vẫn giữ phần ghim nguồn (gói, bản),
   nhưng không đỏ vì thiếu một câu licence do người viết; giới hạn `font-licence-is-words` đóng. Câu cho phép chuyển một
   khối nguồn ngoài sang repo khác trong họ: câu hỏi mở 3.
5. **Không ai đáp vẫn tới nền** (mục gác lại 29 và 28, dòng rà 3). Khi không ai duyệt (tuyến không người, hay `new` không
   có ai ở bước duyệt cuối), phiên không dừng ở bản nháp. Nguồn chủ repo đã đặt vào repo (tệp thiết kế như .fig, theme của
   registry đã khai) là lời của anh, nên giá trị của nó được áp. Không có nguồn nào thì áp hướng khuyến nghị đứng đầu và ghi
   «máy chọn, chưa ai duyệt» (lựa chọn khai 2a). Ba nguyên tắc máy chọn theo loại sản phẩm được ghi và khai, như đường lùi của
   đề bài 0025. Thẻ của chủ repo vẫn chờ trên tờ; khi anh chọn khác, lệnh hướng dẫn áp lại. Phần khung (khung ứng dụng,
   khuôn màn) giữ gì khi lùi là việc của đề bài 0026; đề bài này chỉ hứa tuyến không dừng trước khi có nền.
6. **Một thay đổi** (đề xuất D6, mục gác lại 14 và 28). Cả thiết lập là một nhánh, không commit giữa chừng, và một commit ở
   cuối do chính phiên thiết lập làm, có người hay không. Nếu đang đứng ở nhánh mặc định, phiên tạo nhánh
   `design-assembly/setup` (lựa chọn khai). Commit ấy mang cả mục đầu tiên của `design/release-notes.md` (hình mục do đề bài 0029 quyết). Commit chỉ gồm các tệp bản nháp đã liệt kê; tệp người khác sửa trong lúc ấy để
   ngoài và được nêu tên. Không bao giờ đẩy lên remote. Việc này là một cờ mới của `init` (`--finish`), bước cuối của
   skill mọi tuyến và của lượt không người (`init --starter --finish`); không thêm lệnh, skill hay phích nào. Luật xong việc của repo (log, vòng nghiệm thu) chạy một lần, sau commit ấy.
7. **Lời máy nói với máy ở lại với máy** (đề xuất D5, dòng rà 20). `decide`, `audit`, `status` và bản nháp của `init` không
   in mã giới hạn cho người; thay bằng một dòng đếm. Cờ `--limits` in đủ cho người làm plugin; `--json` giữ như hôm nay.

### Bốn tuyến trong một ngồi

| Tuyến          | Câu trước tờ                      | Tờ                                  | Khi không ai đáp                        | Kết thúc   |
| -------------- | --------------------------------- | ----------------------------------- | --------------------------------------- | ---------- |
| new            | không câu nào; họ sản phẩm nếu có | một tờ ở bước duyệt cuối, mọi thẻ   | áp nguồn đã đặt hay hướng khuyến nghị   | một commit |
| adopt          | không câu nào                     | cùng tờ, chỉ các thẻ repo chưa có   | giữ giá trị của repo, khai phần còn lùi | một commit |
| upgrade        | không câu nào                     | chỉ thẻ mới mà bản mới cần          | giữ lời đáp cũ, khai phần mới           | một commit |
| init --starter | không câu nào                     | tờ chờ sẵn cho lần chủ repo mở repo | như new                                 | một commit |

Repo nhiều gói (ca c): đề bài 0026 quyết sổ đặt ở đâu và phủ những thư mục nào; bản nháp của `init` in chỗ ấy ở dòng đích,
và tuyến không dừng vì nó. Việc giữ nguyên lời đáp cũ khi lên đời và hình của ghi chú phát hành là của đề bài 0029; mục ghi chú đầu tiên nằm trong commit của thiết lập (cơ chế 6).

## Charter fit

- **Chủ repo chỉ xuất hiện ở quyết định thật của mình (G2):** câu dễ đổi lại thành dòng khai; còn lại một tờ, các thẻ khó
  hoàn tác. Đối trọng là chỉ số thiết lập (C4) không được tốt lên bằng cách dời câu sang lúc dựng màn, nên tiêu chí 9 đòi
  số câu và số lời ở bước dựng không tăng.
- **Màn được nhận ngay (G1):** ca b thua vì nền không được áp; cơ chế 5 áp nguồn chủ repo đã đặt.
- **Nguyên tắc của đường hướng:** người quyết, máy kiểm (N1) — không câu nào khuyến nghị «giữ như hôm nay»; nhận trước,
  sinh sau (N5) — nguồn chủ repo đặt vào là nguồn đã quyết, adopt và upgrade giữ giá trị của repo; ghép trước, tự làm sau
  (N6) — phích ngoài làm bậc của nấc thang, không thành câu hỏi; một ngồi, một thay đổi (N7) — cả đề bài; cố vấn dẫn, chủ
  repo chọn bằng mắt (N9) — thẻ vẽ trên màn của repo, khuyến nghị đứng đầu, lý do, khi nào sai.
- **Phạm vi «không hỏi licence ở bất kỳ đâu»:** cơ chế 4.
- **Bảy phần (đề bài 0025):** cơ chế 1 cho người dùng biết đích; cơ chế 5 đưa phần «sổ quyết định và nguyên tắc» và phần
  «nền» của ca a, b, e tới hay lùi có khai; cơ chế 6 đóng chỗ hở «thiết lập tách thành nhiều commit».

## Acceptance criteria

1. Bản nháp của `init --dry-run` mở đầu bằng dòng `destination:` và bảy dòng phần, mỗi dòng trạng thái hôm nay và trạng thái
   tuyến này đưa tới; trạng thái «hôm nay» bằng đúng `audit --parts`, và sau lượt chạy thật, `audit --parts` bằng đúng trạng
   thái đã hứa.
2. Bản nháp có dòng số thẻ chủ repo sẽ thấy trên một tờ, và số ấy bằng số thẻ `decide` liệt kê sau lượt chạy thật.
3. Sau thiết lập trên mọi tuyến, hàng chờ không có `repo-declares`, không có câu phích mà khuyến nghị là phích của plugin hay
   ổ trống, và `decide` không liệt kê loại sản phẩm hay mức tuân thủ là câu; mỗi điều ấy là một dòng của danh sách đã khai
   của phiên thiết lập, có điều đã chọn, điều nó dựa vào và lệnh để đổi.
4. Không lệnh nào xếp câu licence, `status` và `decide` không in câu licence nào, không skill nào bảo hỏi licence; dòng sổ
   nguồn của phông hay bộ biểu tượng có licence đọc từ gói hay «không nêu» kèm `licence_from`, và cổng xanh trên dòng ấy khi
   phần ghim đúng.
5. Trên tuyến có người, mọi thẻ của danh sách đóng nằm trên một tờ `decide`, mỗi thẻ có hình do `specimen` vẽ; bước dựng
   chạy hết mà không xếp câu mới (bộ biểu tượng, vai màu) và không dừng.
6. Không ai đáp: trên bản sao sàn trống, `init --starter` để lại stylesheet có nền của hướng khuyến nghị, ghi «máy chọn, chưa
   ai duyệt»; trên bản sao có tệp thiết kế, nền mang màu gốc của tệp ấy; cả hai có ba nguyên tắc đã khai, và `audit --parts`
   báo phần «sổ quyết định và nguyên tắc» và phần «nền» là tới hay lùi, không chưa tới.
7. Thiết lập trên một repo git để lại đúng một commit mới, trên một nhánh không phải nhánh mặc định, cây làm việc sạch, và commit ấy có mục đầu tiên của `design/release-notes.md`; tệp
   người khác sửa trong lúc ấy không vào commit và được nêu tên; không lệnh đẩy nào chạy.
8. `decide`, `audit`, `status` và `init` không in mã giới hạn nào nếu không có `--limits`; có `--limits` thì in như hôm nay.
9. Lượt đo lại của 26.6 trên năm ca: ở mọi ca, chạy lại 0, commit của thiết lập 1, câu licence 0, và mọi câu chờ đều thuộc
   danh sách đóng; số câu và số lời ở bước dựng không cao hơn lượt đo mốc; màn của nhánh có plugin ở ca b mang màu của tệp
   .fig.

## Domain impact

Không đổi `ontology/` của kho này: thiết lập, thẻ, danh sách đã khai là khái niệm của plugin. Hợp đồng của plugin
(`references/contract.md`) đổi ở hai chỗ, đều cần chủ repo duyệt: danh sách đã khai nhận lựa chọn của phiên thiết lập (một tệp `chosen-setup-<n>.json`, item `chosen:setup`, cạnh
`chosen:<màn>`; máy chọn 4a dưới «Open questions»), và đoạn sổ nguồn cho licence «không nêu» kèm chỗ đọc (theo lời anh ngày 2026-12-02, máy viết dòng, anh duyệt
cùng đề bài). Không thêm sổ. Danh sách việc chỉ người quyết (`PERSON_CALLS` của `audit.mjs`) bớt loại sản phẩm và mức tuân
thủ nếu câu hỏi mở 1 chọn 1a.

## Plan

Một PR, một bản plugin, ở mục 26.6. Thứ tự bốn PR: 0026 → 0027 → 0028 → 0029, mỗi đề bài một PR: 0028 cần chỗ đặt sổ của
0026 (cơ chế 5), và 0028 cùng 0029 đều đổi tờ của `decide.mjs`. Ước khoảng 800
nghìn token: bài kiểm đỏ trước 80 nghìn; đích trong bản nháp (`init.mjs`, `init-report.mjs` dùng lại `release-parts.mjs`)
60; câu dễ đổi lại thành dòng khai (`init.mjs`, `plugs.mjs`, `adopt.mjs`, `status.mjs`) 120; một tờ, một cửa, bước dựng
không dừng (`decide.mjs`, `specimen.mjs`, `icon-source.mjs`, skill `new`) 150; không licence (`font-source.mjs`,
`icon-source.mjs`, `logo-source.mjs`, `sources-ledger.mjs`, skill `new`, `adopt`) 120; không ai đáp vẫn tới nền (skill
`new`, `init --starter`, `apply.mjs`, `principles.mjs`) 120; một commit (cờ `--finish` của `init`, chữ của skill `init`,
`new`, `adopt`, `upgrade`) 60; mã giới hạn ở lại với máy (`decide.mjs`, `audit.mjs`, `status.mjs`) 40; quyết định, log,
đóng các dòng `limits.json` tương ứng 50.

## Test plan

Tệp mới `plugins/design-assembly/tests/test-one-sitting.mjs`, trên repo bỏ đi dựng từ helper đã có (`init-repo.mjs`,
`saved-design-sample.mjs`), không mạng. Mỗi bài đỏ trên 0.118.0 trước khi có mã:

1. **«the draft says the destination first»** (tiêu chí 1): dòng đầu của `init --dry-run` là `destination:`, bảy dòng sau
   khớp `audit --parts`; sau lượt thật, `audit --parts` khớp trạng thái đã hứa. Đỏ vì `init-report.mjs` mở đầu bằng `route:`.
2. **«the draft counts the owner's cards»** (tiêu chí 2): dòng số thẻ bằng số thẻ của `decide --json`. Đỏ vì không có dòng ấy.
3. **«nothing easy to undo is asked at setup»** (tiêu chí 3), trên sàn trống, có người và `--starter`: hàng chờ không có
   `repo-declares`, `decide --json` không có `product-type`, `conformance-level`; danh sách đã khai có các dòng ấy. Đỏ vì
   `init.mjs` xếp `repo-declares` và `PERSON_CALLS` của `audit.mjs` giữ hai câu kia.
4. **«no licence is asked anywhere»** (tiêu chí 4): phông từ gói không nêu licence, bộ biểu tượng là tệp; không tệp chờ nào
   có «licence» trong id, `status` không in câu licence, cổng xanh, dòng sổ ghi «không nêu» và `licence_from`; không
   `SKILL.md` nào bảo hỏi licence. Đỏ vì `status.mjs` sinh `font-licence-<id>` (ca e có `font-licence-geist-variable`),
   `sources-ledger.mjs` đỏ khi thiếu licence, và skill `new` có «Ask the licence now».
5. **«the build step does not stop»** (tiêu chí 5): thẻ bộ biểu tượng đã đáp trên tờ; `icon-source.mjs` không xếp
   `icon-set:<id>`, skill `new` không còn «Stop there». Đỏ vì cả hai hôm nay đều có.
6. **«no one there still lays a foundation»** (tiêu chí 6): `init --starter` trên sàn trống và trên bản có tệp thiết kế mẫu;
   kiểm màu gốc trong `src/index.css`, ba nguyên tắc, `audit --parts`. Đỏ vì `apply.mjs` đòi bản nháp `approved`, và
   `--starter` không ghi nguyên tắc nào (ca e: phần một chưa tới).
7. **«setup is one change»** (tiêu chí 7): repo git có remote giả; sau thiết lập và `init --finish`, đúng một commit mới trên
   nhánh khác nhánh mặc định, cây sạch, `design/release-notes.md` có một mục trong commit ấy, tệp lạ ngoài commit, không lệnh đẩy nào trong nhật ký của PATH giả. Đỏ vì
   `init.mjs` không biết cờ `--finish` (thoát 2).
8. **«limit codes stay with the machine»** (tiêu chí 8): đầu ra không cờ không chứa id nào của `limits.json`; có
   `--limits` thì chứa. Đỏ vì `decide.mjs` in «decide does not see: …», `status.mjs` in «status does not see: …».

Các bài đã có mà khẳng định cách cũ đổi cùng PR, mỗi chỗ nêu trong mô tả PR: `test-init.mjs` (tiêu chí 13 và 17 của đề bài
0019: câu đi qua hàng chờ), `test-font-source.mjs` (cổng đỏ khi thiếu licence, `status` nêu licence là bước kế),
`test-icon-set-source.mjs` và `test-owner-rules.mjs` (dòng chờ câu của người), `test-starter.mjs` (việc của người nằm ở
hàng chờ), và nếu câu hỏi mở 3 chọn 3a, `test-core-promote.mjs`, `test-core-graduate.mjs`. Tiêu chí 9 đo bằng lượt đo lại
của 26.6, không bằng bài kiểm. `make check` xanh.

## Autonomy tier

Máy dựng cả bảy cơ chế sau lời duyệt đề bài. Luôn là lời chủ repo: hai câu hỏi mở dưới đây (và lời gạch của anh với hai lựa chọn máy khai), các dòng `contract.md` ở mục
Domain impact, mọi thẻ trên tờ khi lượt đo lại chạy, mọi lời chấm, và việc gộp PR theo quy tắc sáu điều của quyết định 0158.

## Open questions

Hai câu là lời của anh (1 và 3); 2 và 4 của bản nháp trước nay là lựa chọn máy khai, ở cuối mục.

- **Câu 1. Điều gì còn là thẻ của chủ repo trên tờ thiết lập?** Khuyến nghị: **1a**.
  - 1a. Danh sách đóng: nguyên tắc; hướng (màu gốc, chữ, bo góc, vẽ trên màn của repo); bộ biểu tượng; chữ trong logo khi
    repo có logo. Loại sản phẩm, mức tuân thủ, repo khai gì, phích, thứ tự phần của mã: máy chọn rồi khai. Lý do: mỗi điều
    sau đổi lại bằng một lệnh và lệnh hướng dẫn chạy lại; còn bốn điều trước là gu và khó hoàn tác.
  - 1b. Như 1a, cộng loại sản phẩm và mức tuân thủ là thẻ (thêm hai thẻ mỗi repo).
- **Câu 3. Câu cho phép chuyển một khối nguồn ngoài sang repo khác trong họ (`core --licence-allows`)?** Khuyến nghị: **3a**.
  - 3a. Bỏ cả ở đó: máy ghi licence nguồn nêu, hay «không nêu». Lý do: hai điều đã quyết mâu thuẫn — đường hướng đóng băng
    phần họ sản phẩm («phần đã dựng giữ nguyên»), còn lời anh nói «không hỏi licence ở bất kỳ đâu»; bỏ một câu không thêm
    gì vào phần đóng băng, nên lời «không hỏi licence» nên thắng. Vì mâu thuẫn ấy, đây là lời của anh.
  - 3b. Giữ nguyên vì phần họ sản phẩm đang đóng băng; mở lại khi phần ấy mở.

### Máy chọn và khai (anh gạch được)

- **2a. Không ai duyệt thì nền lấy gì:** áp nguồn chủ repo đã đặt vào repo (tệp thiết kế, theme registry); không có thì áp
  hướng khuyến nghị đứng đầu, ghi «máy chọn, chưa ai duyệt», thẻ vẫn chờ. Vì: ca b thua vì màn xám (mục gác lại 29), và anh
  chọn khác thì lệnh áp lại, không mất gì.
- **4a. Danh sách đã khai nhận lựa chọn của thiết lập** (`chosen-setup-<n>.json`, item `chosen:setup`): dòng hợp đồng duyệt
  cùng đề bài, ở mục Domain impact. Vì: anh gạch lựa chọn của thiết lập ở cùng chỗ với lựa chọn của màn, và đề bài 0025 đòi
  mỗi lần lùi có một dòng khai.
