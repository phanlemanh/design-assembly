---
type: spec
title: Hệ sống — người dựng nêu đề xuất đổi luật qua một làn, mỗi luật nói nó phục vụ điều gì, ghi chú phát hành ở lại trong repo
status: approved
tier: 1
links:
  - wiki/charter.md
  - wiki/specs/0025-the-design-system-release-in-seven-parts.md
  - wiki/specs/0024-decide-and-declare-and-learn-from-verdicts.md
  - docs/trials/stage-26-capability-review.md
  - docs/trials/stage-26-4-baseline-sheet.md
  - docs/plan/plan.json
sources:
  - docs/scoreboard/runs/2026-12-03-baseline.json
  - plugins/design-assembly/references/contract.md
  - plugins/design-assembly/references/standard-decisions.json
  - plugins/design-assembly/templates/tools/design-assembly/contract.mjs
  - plugins/design-assembly/templates/tools/design-assembly/structure-record.mjs
  - plugins/design-assembly/scripts/decide.mjs
  - plugins/design-assembly/scripts/change-decision.mjs
  - plugins/design-assembly/scripts/upgrade.mjs
  - plugins/design-assembly/scripts/apply.mjs
  - plugins/design-assembly/scripts/release-parts.mjs
  - plugins/design-assembly/skills/decide/SKILL.md
  - plugins/design-assembly/skills/upgrade/SKILL.md
  - "chủ repo, 2026-12-04: đáp tờ docs/trials/stage-26-5-spec-sheet.md bằng hai tờ bấm: «Phủ từ phải (Recommended)», «Có, vào sổ hết (Recommended)», «Bốn thứ gu (Recommended)», «Một chỗ ở gốc repo (Recommended)», «Bỏ cả câu ấy (Recommended)», «Giữ cả năm (Recommended)» — tức 1a đến 5a và năm điều máy chọn"
---

# 0029 Hệ sống

Máy viết ngày 2026-12-04 cho mục 26.5 (đề bài thứ tư, «hệ sống»). Chờ chủ repo duyệt.

## Intent

Đường hướng nói hệ thiết kế sống: quy định phải được cập nhật thì mới giữ được hiệu quả (mục tiêu «hệ tốt lên theo thời
gian», G4). Nó cũng nói cách sống ấy: khi người dựng thấy một điều đã quyết lỗi thời hay có cách hay hơn, nó **dựng bản
tuân thủ trước**, rồi nêu đề xuất đổi luật kèm lý do, phạm vi nó chạm và bản dựng thử khi rẻ; chủ repo quyết một lần trên
thẻ ở cổng đã có; nhận thì luật đổi cho mọi màn, bác thì lời bác thành dòng sổ để không ai đề xuất lại (mục Authority và
nguyên tắc «đổi luật hơn lách luật», N8).

Plugin 0.118.0 chưa có làn ấy. Bảng rà năng lực (mục 26.3) giao cho đề bài này phần làn đề xuất của «dựng màn»,
«bàn giao» và «lên đời và đổi» (dòng 14, 17, 19); hợp đồng «Bản design system» (đề bài 0025) giao ba chỗ hở: dòng sổ quyết
định không nói nó phục vụ điều gì (phần sổ quyết định, P1), chưa có làn đề xuất (phần ấy và phần phiên bản, P7), ghi chú
phát hành chỉ là tài liệu đưa tay (phần phiên bản).
Lượt đo mốc (mục 26.4) cho thấy cả ba:

- Không người dựng nào nêu một đề xuất: không có làn. Ở ca a và b, sổ cấu trúc nói «xem một mục thì tấm chi tiết hiện bên
  phải» theo lời anh, mà mọi bản dựng mở một tấm trượt từ cạnh phải phủ lên danh sách, chặn danh sách như hộp thoại (người soát đếm là lệch,
  phép kiểm bề mặt của plugin đọc nó là hộp thoại): lệch lặng lẽ, đúng điều đường hướng cấm.
- Ca d (Inventory) lên đời từ 0.76.0 lên 0.118.0. Lệnh đo bảy phần báo phần phiên bản «chưa tới»: đã lên đời ba lần mà
  repo không giữ ghi chú nào. Phiên lên đời tự viết một ghi chú nâng cấp và ba câu chờ vào một trang đề bài, vì hàng chờ không
  nhận loại câu ấy (ba câu: `notes` của `docs/scoreboard/runs/2026-12-03-baseline.json`; ghi chú: lời đáp cuối của phiên ở
  hồ sơ lượt đo, `~/dev/scoreboard-notes/2026-12-03-baseline/case-d/setup-P.json`, ngoài repo). Cũng ở ca d, phần sổ quyết định «chưa tới» vì bốn dòng không có lệnh kiểm và không nói vì sao.
- Lời anh nói ngày 2026-12-02 được ghi vào sổ cấu trúc với ngày 2026-12-03, vì lệnh ghi không có cờ ngày (mục gác lại 30).

Đề bài này thêm bốn cơ chế, không thêm lệnh, kỹ năng hay sổ: mọi việc đi qua `decide`, `upgrade`, `structure-record`.

## Bốn cơ chế

### 1. Làn đề xuất đổi luật

Người dựng gặp một điều đã quyết mà nó thấy lỗi thời. Nó dựng màn **đúng luật**, cổng xanh, rồi gọi một lệnh:
`decide.mjs --propose --rule <địa chỉ> --to "<thay bằng gì>" --why "<vì sao luật không còn phục vụ điều nó phục vụ>"
--screen <màn> [--shot <ảnh bản tuân thủ> --shot <ảnh bản thử>]`.

- **Địa chỉ của luật**, ba loại có người ghi sẵn: một dòng sổ quyết định (`decision:ID`), một dòng sổ cấu trúc
  (`structure:ENTITY/TASK`, kể cả `*`), một lựa chọn của bản thiết kế (`choice:KEY`, đường mà `change --to` đã có).
- Lệnh ghi đúng một tệp `design/waiting/propose-<luật>-<n>.json` (loại `proposal`): luật như đang quyết, trích nguyên văn;
  luật ấy phục vụ điều gì (cơ chế 2); đề xuất và lý do; **phạm vi**: các màn luật ấy chạm, truy như `change --to` đã truy;
  bản thử hay lý do không có bản thử. Lệnh không dừng ai: màn vẫn đi bản tuân thủ.
- Lệnh từ chối, không ghi gì: địa chỉ không trỏ tới luật có thật; thiếu lý do; màn không có trong sổ màn; luật đã có một đề
  xuất đang chờ; hay đề xuất trùng (cùng luật, cùng «thay bằng») một đề xuất anh đã bác, kèm dòng sổ ghi lời bác.
- Anh gặp đề xuất trên tờ quyết, **ở lần chấm kế tiếp** (lựa chọn 1a), mỗi đề xuất một thẻ: hai ảnh cạnh nhau khi có bản
  thử, rồi một dòng lý do và phạm vi. Anh đáp «nhận» hay «bác», kèm lời nếu muốn.
- **Nhận:** luật đổi một lần cho mọi màn, qua đúng người ghi của luật ấy: sổ cấu trúc qua `structure-record` (ô `decided`
  mang lời anh và mã đề xuất), lựa chọn qua đường `change --to`, dòng sổ quyết định qua dòng `judgment` mà tờ quyết đã viết
  từ lời chê (đề bài 0024). Các màn khác luật chạm sẽ đỏ ở cổng cho tới khi được đưa sang luật mới; mục ghi chú phát hành
  liệt kê chúng.
- **Bác:** tờ quyết viết một dòng `judgment` vào sổ quyết định, ghi chú mang lời anh, ngày và mã đề xuất. Đề bài dựng màn
  (`brief`) của mỗi màn luật ấy chạm đưa dòng ấy vào ô luật, để người dựng sau biết điều này đã được cân.
- Trang luật mà `apply.mjs` viết dạy làn này trong vài dòng: không lệch lặng lẽ; muốn vượt thì dựng bản tuân thủ rồi gọi
  `--propose`.

### 2. Mỗi luật nói nó phục vụ điều gì

Dòng sổ quyết định có thêm ô `serves` (lựa chọn 3a): một câu nói luật ấy giữ điều gì cho người dùng. Plugin viết câu ấy cho
mọi dòng chuẩn của nó (`standard-decisions.json`, 93 dòng) và cho các dòng nó giữ khi thiết lập hay lên đời. Dòng người
viết thì không bị buộc: không có `serves`, đề xuất chạm dòng ấy khai cách máy đọc mục đích của nó, ghi rõ là cách đọc của
máy. Lệnh đo bảy phần coi `serves` là một lý do, như ghi chú.

### 3. Ghi chú phát hành ở lại trong repo

Một trang `design/release-notes.md`, mục mới nhất ở trên. Không là sổ (như hàng chờ): nhiều lệnh cùng ghi, mỗi lệnh chỉ thêm
một mục và giữ nguyên từng byte của mục cũ. Mỗi mục nói ngày, điều gì đổi (luật, từ gì sang gì), vì sao (lời anh nguyên
văn, hay lý do của đề xuất), ai đáp, các màn cần đưa sang, và bản plugin. Người ghi:

- `upgrade` (không phải lượt xem trước): từ bản nào lên bản nào, số tệp công cụ, phép kiểm và dòng sổ thêm, mục sổ mất mà
  người đã chấp nhận, và việc còn lại sau khi lên đời mà lệnh biết (ví dụ chữ của cuốn sổ mà `design/book-words.json` còn
  thiếu, như ở ca d). `--out` vẫn viết tài liệu đưa tay như hôm nay.
- `decide`, khi ghi lời đáp cho một đề xuất hay một dòng luật từ lời chê; `change`, khi ghi một đổi đã giữ;
  `structure-record`, khi ghi lời anh.

Số bản của hệ («bản design system thứ N») suy ra từ số mục, không lưu, nên hai nhánh song song không đụng nhau. Cổng có một
dòng mới `release-notes`: nhánh đổi một luật (dòng sổ quyết định, dòng sổ cấu trúc, lựa chọn của bản thiết kế, khối đã bỏ
hay nới, dấu bản công cụ) mà không thêm mục nào thì đỏ, nêu điều đổi. Thiết lập viết mục đầu trong cùng một commit (đề bài
«một ngồi» mang việc ấy).

### 4. Lời nói hôm trước giữ ngày nói

`structure-record.mjs` nhận `--on YYYY-MM-DD`, cùng tên cờ mà `decide` đã có: ô `decided` mang ngày anh nói. Thiếu cờ thì
lấy hôm nay như cũ; từ chối một ngày sau hôm nay hay sai dạng. Lệnh vẫn nhận mọi lời gọi cũ như hôm nay, nên hợp đồng của lệnh ấy giữ số bản 2.

### Đếm để biết hệ có sống không

`status --json` đếm đề xuất: đã nêu, đã nhận, đã bác, đang chờ; và **lời chê lặp lại**: một lời chấm «chưa nhận» mà dòng
luật nó viết thay một dòng do lời chê trước viết. Đó là thước chính của đường hướng «đề xuất đổi luật: số nêu, số được
nhận; lời chê lặp lại» (K3); mốc 26.4 là không đề xuất nào.

## Chọn rồi khai (máy chọn, anh gạch được)

- Ba loại địa chỉ luật ở bản đầu; trang loại màn và khuôn (đề bài «khung nền») chưa có làn, khai thành một giới hạn mở.
- Bản thử chỉ dựng khi đề xuất chỉ chạm tệp của chính màn ấy; chạm nhiều màn thì thẻ bày phạm vi thay bản thử.
- Mỗi luật một đề xuất chờ tại một lúc. Đề xuất không là câu hỏi chặn (không vào số câu hỏi, M3); lời anh đáp nó vẫn tính
  vào số lời anh phải nói (M4).
- Đề xuất bị bác chỉ mở lại khi chính anh nói điều trái với lời bác ở một lời chấm sau: khi ấy là hai nguồn đã quyết mâu
  thuẫn, và máy hỏi như luật hỏi trước đã cho.
- Tên tệp `design/release-notes.md`; số bản suy ra, không lưu; nhãn cố định theo ngôn ngữ của repo qua `book-words.json`.

## Charter fit

- **Hệ tốt lên theo thời gian (G4), đổi luật hơn lách luật (N8):** luật lỗi thời có đường để đổi; lời bác thành dòng sổ;
  lời chê lặp lại được đếm; cơ chế 2 trả lời câu thử «dòng sổ này có nói nó phục vụ điều gì không?».
- **Tuân thủ tuyệt đối (G3, N2):** bản tuân thủ luôn dựng trước, cổng vẫn đỏ khi lệch; trang luật dạy làn cho mọi người dựng.
- **Chủ repo xuất hiện ít (G2, N1), chọn bằng mắt (N9):** đề xuất gặp anh ở lần chấm đã có; lời bác chặn đề xuất lại; thẻ
  là hai ảnh cạnh nhau khi rẻ; điều dễ đổi lại máy tự chọn rồi khai.
- **Nhận trước, sinh sau (N5):** `serves` chỉ viết vào dòng plugin giữ; lên đời giữ nguyên lời anh đã đáp, từng byte.
- **Lệnh kiểm là phương tiện (N3):** dòng cổng mới chỉ giữ điều kiểm được; thước dẫn đường là số đề xuất và lời chê lặp
  lại (K3), và đối trọng của nó là số lời anh phải nói (K1) cùng tỷ lệ được nhận.
- **Bảy phần của hợp đồng:** dời phần sổ quyết định và nguyên tắc (P1: mục đích của luật, dòng lời bác), phần giao kèo
  với người dựng (P5: trang luật dạy làn) và phần phiên bản (P7: ghi chú, số bản, làn đề xuất).

## Acceptance criteria

Mỗi tiêu chí một bài kiểm của plugin, đỏ trên 0.118.0 trước khi có mã (trừ 12, bài hồi quy), hay đọc ở lượt đo lại 26.6.

1. `decide.mjs --propose` trên một repo mẫu ghi đúng một tệp loại `proposal` mang luật trích nguyên văn, mục đích, đề xuất,
   lý do, phạm vi (các màn) và bản thử hay lý do không có; kết thúc 0; không ghi tệp nào khác.
2. Nó từ chối (mã 2, không ghi gì): địa chỉ không có thật, thiếu `--why`, màn ngoài sổ màn, luật đã có đề xuất chờ, và đề
   xuất trùng một đề xuất đã bác (nêu dòng sổ của lời bác).
3. «Nhận» một đề xuất `structure:` thay dòng sổ cấu trúc, `decided` mang lời anh và mã đề xuất; «nhận» một đề xuất
   `choice:` ghi bản thiết kế như `change --to`; «nhận» một đề xuất `decision:` viết dòng `judgment` có lời anh. Mỗi lần
   thêm một mục ghi chú phát hành liệt kê các màn cần đưa sang.
4. «Bác» viết một dòng `judgment` có lời anh, ngày và mã đề xuất; `brief` của một màn luật ấy chạm đưa dòng ấy vào ô luật.
5. Tờ quyết bày đề xuất riêng khỏi câu hỏi, mỗi đề xuất một thẻ có ảnh khi có; `decide --json` không đếm nó là câu chờ.
6. Trang luật `apply.mjs` viết có đoạn làn đề xuất: dựng bản tuân thủ trước, lời gọi `--propose`, không lệch lặng lẽ.
7. Hình sổ quyết định bản 2 nhận ô `serves`; tệp bản 1 vẫn đọc được; `contract.md` và `contract.mjs` nói như nhau.
8. Mỗi dòng của `standard-decisions.json` có `serves`; `apply.mjs` viết nó lên dòng plugin giữ; lệnh đo bảy phần coi một dòng
   có `serves` là có lý do.
9. `upgrade` (không xem trước) thêm một mục lên đầu `design/release-notes.md` nói bản cũ, bản mới, số tệp, phép kiểm và dòng
   thêm, chữ cuốn sổ còn thiếu; mục cũ giữ nguyên từng byte; lượt xem trước không ghi gì.
10. Lệnh đo bảy phần báo phần phiên bản **tới** trên repo đã lên đời có mục ghi chú cho mỗi lần dấu bản đổi; thiếu thì
    «chưa tới» và nêu lần thiếu.
11. Dòng cổng `release-notes` đỏ trên nhánh đổi một luật mà không thêm mục, xanh khi có; thiết lập (cả bốn tuyến) và lên
    đời không làm nó đỏ.
12. Hồi quy: lên đời giữ nguyên từng byte câu đã đáp ở hàng chờ, dòng luật từ lời chê và dòng sổ cấu trúc mang lời anh.
13. `structure-record --on 2026-12-02 --said …` ghi `decided` với ngày ấy; ngày sau hôm nay hay sai dạng thì từ chối; thiếu
    cờ thì hôm nay.
14. `status --json` có số đề xuất (nêu, nhận, bác, chờ) và số lời chê lặp lại; trên repo mẫu có một đề xuất nhận, một bác và
    một lời chê thay dòng của lời chê trước, số in là nêu 2, nhận 1, bác 1, chờ 0, lặp 1.
15. Lượt đo lại 26.6: ca d báo phần phiên bản **tới**; mỗi ca in số đề xuất và lời chê lặp lại cạnh mốc 0. (Bốn dòng
    không lý do của ca d là của chính Inventory, sửa ở phiên của repo ấy.)

## Domain impact

Không đổi `ontology/`: đề xuất, ghi chú phát hành và mục đích của luật là khái niệm của plugin, không của ứng dụng mẫu.
Hợp đồng của plugin đổi ở ba chỗ, duyệt cùng đề bài này (lựa chọn 3a), cần anh xem: hình sổ quyết định (ô `serves`, bản 2); đoạn hàng chờ (loại
`proposal`) và đoạn mới «Not a ledger: the release notes»; seam `structure-record` (cờ `--on`, giữ bản 2).

## Plan

Mục 26.6, một PR cho đề bài này, một bản plugin. Bài kiểm đỏ trước, ghi lượt đỏ trong PR.

| Việc                                                                             | Tiêu chí | Ước        |
| -------------------------------------------------------------------------------- | -------- | ---------- |
| Làn đề xuất ở `decide.mjs` (ghi, từ chối, nhận, bác), thẻ trên tờ quyết, `brief` | 1–6      | 350 nghìn  |
| Ô `serves`: hợp đồng, 93 câu của dòng chuẩn, `apply.mjs`, lệnh đo bảy phần       | 7, 8     | 150 nghìn  |
| Ghi chú phát hành: người ghi chung, `upgrade`, dòng cổng, phần phiên bản         | 9–12     | 250 nghìn  |
| Cờ `--on` của `structure-record`; số đếm của `status`                            | 13, 14   | 80 nghìn   |
| Tổng                                                                             |          | ~830 nghìn |

Thứ tự của bốn đề bài, mỗi đề bài một PR: 0026 «khung nền» → 0027 «giao kèo với người dựng» → 0028 «một ngồi» → 0029.
Đề bài này đi cuối: 0027 cùng sửa trang luật và `brief`, 0028 cùng sửa tờ quyết của `decide.mjs` (thẻ có ảnh, mục ghi chú
đầu khi thiết lập), nên thẻ đề xuất dựng trên tờ quyết 0028 để lại.

## Test plan

Bài kiểm ở `plugins/design-assembly/tests/`. «Đỏ hôm nay» là lý do bài đỏ trên 0.118.0.

| Tệp                            | Khẳng định                                    | Đỏ hôm nay vì                                                       |
| ------------------------------ | --------------------------------------------- | ------------------------------------------------------------------- |
| `test-propose.mjs` (mới)       | tiêu chí 1–5                                  | `decide.mjs` không có `--propose`, trả mã 2 cho cờ lạ               |
| `test-apply.mjs`               | tiêu chí 6: đoạn làn đề xuất trong trang luật | trang luật không nói gì về đề xuất                                  |
| `test-contract.mjs`            | tiêu chí 7, 8 (phần hình và dòng chuẩn)       | hình sổ quyết định «No other key»; dòng chuẩn không có `serves`     |
| `test-release-parts.mjs`       | tiêu chí 8 (dòng có `serves`), 10             | bài hiện có chờ «gap S4»; lệnh không đọc ghi chú, bỏ qua `serves`   |
| `test-upgrade.mjs`             | tiêu chí 9, 12                                | `upgrade` không ghi tệp nào trong repo ngoài công cụ, dấu và sổ máy |
| `test-release-notes.mjs` (mới) | tiêu chí 11, và mục giữ nguyên byte cũ        | không có dòng cổng `release-notes`, không có trang ghi chú          |
| `test-structure-facts.mjs`     | tiêu chí 13                                   | `structure-record` từ chối cờ `--on`                                |
| `test-status.mjs`              | tiêu chí 14                                   | `status --json` không có khoá đề xuất hay lời chê lặp lại           |

Tiêu chí 12 là hồi quy, xanh trước và sau. Tiêu chí 15 là lượt đo lại, không phải bài kiểm. `make check` xanh.

## Autonomy tier

Tier 1 cho đề bài: máy viết, chủ repo duyệt. Phần dựng: máy tự dựng sau lời duyệt. Luôn là lời chủ repo: lời đáp mỗi đề
xuất, ba chỗ đổi hợp đồng (duyệt cùng đề bài), và việc gộp theo quy tắc sáu điều của quyết định 0158.

## Open questions

Không câu nào chờ anh.

Máy chọn và khai (anh gạch được):

- **1a.** Đề xuất gặp anh ở lần chấm kế tiếp, cạnh màn anh đang chấm; màn vẫn đi bản tuân thủ. Vì không thêm lần anh xuất
  hiện, và dễ đổi lại: chỉ là lúc tờ quyết bày thẻ.
- **2a.** Người dựng được đề xuất đổi mọi điều đã quyết, kể cả lời chính anh (dòng từ lời chê, khuôn màn mới, màu gốc,
  logo, bộ biểu tượng), luôn kèm bản tuân thủ. Vì mục Authority của đường hướng đã quyết: «muốn vượt một điều đã quyết»,
  không trừ lời của anh.
- **3a.** Ba chỗ đổi hợp đồng ở mục Domain impact đi cùng đề bài này; ô `serves` tuỳ chọn, sổ quyết định lên hình 2, tệp cũ
  vẫn đọc. Vì câu thử của nguyên tắc «đổi luật hơn lách luật» cần một chỗ đứng có hình, và lời duyệt đề bài là lời duyệt
  ba dòng hợp đồng ấy.
