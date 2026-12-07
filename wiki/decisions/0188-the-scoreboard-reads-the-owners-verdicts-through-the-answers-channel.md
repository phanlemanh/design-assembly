---
type: decision
title: "Tờ điểm đọc lời chấm kín của lượt đo mới qua kênh lời đáp, và bản sao của ca không mang khoá (mục 28.2, PR 3)"
links:
  - wiki/specs/0031-the-owners-words-go-through-their-channels.md
  - wiki/decisions/0186-the-owners-answers-go-through-their-channel.md
  - wiki/decisions/0187-the-owners-answers-signed-by-the-owners-key.md
  - docs/scoreboard/blind-verdicts.md
  - docs/trials/item-28-2-scoreboard-tests-red-run.txt
  - docs/trials/item-28-2-scoreboard-review-tests-red-run.txt
  - docs/trials/item-28-2-scoreboard-order-tests-red-run.txt
  - docs/trials/item-28-2-scoreboard-signed-red-run.txt
sources:
  - tools/scoreboard_verdicts.mjs
  - tools/scoreboard_run.mjs
  - tools/scoreboard_case_copies.mjs
  - tools/scoreboard_signed_verdicts_test.mjs
  - tools/scoreboard_case_copies_test.mjs
  - plugins/design-assembly/templates/tools/design-assembly/answers.mjs
  - plugins/design-assembly/templates/tools/design-assembly/signatures.mjs
  - "chủ repo, 2026-12-07: «Duyệt», đề bài 0031 (PR 307), cả M9"
---

# 0188 Tờ điểm đọc lời chấm kín của lượt đo mới qua kênh lời đáp

## Status

Đã dựng, 2026-12-07, mục 28.2, PR thứ ba trong bốn PR của đề bài 0031 (tiêu chí 10, M9, bài kiểm 12). Chỉ công cụ của kho
này: không đổi tệp nào của plugin, không đổi hợp đồng. Dựng trên `main` ở plugin 0.131.0; sau khi
lớp ký (PR 310, quyết định 0187, plugin 0.132.0) vào `main`, nhánh này gộp `main` và ký tệp lời chấm.

## Context

Hôm nay lời chấm kín M2 của chủ repo vào tệp lượt đo (`docs/scoreboard/runs/<id>.json`, khoá `verdicts`) bằng tay người
chuyển lời: «lời đi qua phiên điều phối, chép nguyên văn; kênh ấy chưa chống được giả» (`docs/scoreboard/blind-verdicts.md`).
`make scoreboard-check` kiểm câu hỏi, ngày, nhãn đã niêm và M2 khớp số lượt, nhưng không kiểm chữ là của anh. Đề bài 0031
muốn lời chấm của một lượt đo mới là một tệp lời đáp có dấu, viết một lần cho cả tờ chấm, có chữ ký khi kho này bật lớp ký
(tiêu chí 10), và muốn bản sao của lượt đo chạy lớp mặc định, không mang khoá (M9). Bài kiểm đỏ trước:
[lượt đỏ](../../docs/trials/item-28-2-scoreboard-tests-red-run.txt).

## Decision

**Lời chấm đi qua kênh** (tiêu chí 10). Mỗi tờ chấm là một tệp
`docs/scoreboard/verdicts/<id lượt đo>/<ngày>-<n>.json`, đúng khuôn tệp lời đáp của plugin: `n`, `by`, `on`, `entries`,
`mark`. Mỗi màn là một entry: `where` là `waiting:<màn>`, `of` là mã băm của id lượt đo, dấu bảng nhãn đã niêm
(`labels_hash`) và câu hỏi của màn (`--question`), `answer` là `other`, `said` là lời anh nguyên văn. Dấu tính bằng `answersMark` của plugin. `make scoreboard-check` (qua
`node tools/scoreboard_run.mjs --check`) đọc thư mục ấy bằng `judgeAnswers` của plugin (`answers.mjs`), chỗ duy nhất đọc lời
anh: tệp viết tay hay sửa sau là đỏ, hai tệp cùng ngày và số là đỏ, và tệp mà `main` đã có thì không được sửa hay xoá. Rồi mỗi
lời chấm mới phải khớp một entry (cùng màn, câu, ngày, lời, cùng lượt đo và bảng nhãn), và mỗi entry là đúng một lời chấm dưới
mỗi nhãn A, B của màn: bỏ một lời, đếm một lời hai lần dưới một nhãn, bỏ một nhãn, chép tờ của lượt đo khác, hay sửa một chữ của
anh (kể cả sửa chữ hoa «CHọn») đều đỏ. Mã ở [`tools/scoreboard_verdicts.mjs`](../../tools/scoreboard_verdicts.mjs).

Bốn điều máy chọn, khai ra ở đây (anh gạch được):

- **Lời chấm mới nhận ra bằng điều nhánh gốc đã có, và bằng ngày nó mang; không bằng đồng hồ.** Một lời chấm đọc qua kênh
  khi tệp lượt đo ấy trên `origin/main` không có nó (thêm hay đổi trên nhánh), dù nó ghi ngày nào; và khi `on` của nó, hay
  `day` của lượt đo, là 2026-12-07 trở đi: ngày PR 309 (plugin 0.131.0, kênh lời đáp) vào `main`. Luật ngày giữ lời chấm mới
  sau khi đã gộp; luật nhánh gốc chặn lùi ngày. Sáu lượt đo đã có (lời chấm muộn nhất 2026-12-05, đều đã ở `main`) giữ như cũ
  và xanh. Không chọn `plugin_version`, vì lượt đo có thể đo một bản plugin cũ để so; không chọn thêm `method_version`, vì một
  lượt đo mới chọn cách đo cũ là thoát được. **Sửa sau lượt soát PR 312:** bản đầu nói phép kiểm niêm phong bắt việc lùi ngày;
  sai: commit niêm mang ngày do người viết commit đặt (`GIT_COMMITTER_DATE`), và một lượt đo cũ chưa xong nhận thêm lời chấm ghi
  ngày 2026-12-06 thì không gì bắt. Nay cả hai đỏ vì nhánh gốc không có lời chấm ấy. Ở nơi git không biết `origin/main`, chỉ
  luật ngày áp dụng (CI lấy đủ lịch sử, `fetch-depth: 0`).
- **Chỗ của lời là `waiting:<màn>`.** Plugin chỉ nhận năm chỗ (`decision`, `waiting`, `structure`, `escape`, `blueprint`), và
  thêm chỗ `verdict:` là đổi plugin. Câu hỏi của tờ chấm là câu chờ anh, nên `waiting:` đúng nghĩa trong thư mục của lượt đo;
  thư mục ấy không phải hàng chờ `design/waiting/` của kho này, và cổng của plugin không đọc nó.
- **Một công cụ nhỏ của kho viết tệp, không `decide`.** `decide --ask` đòi khuyến nghị (`--recommend`) và chỉ nhận điều khó
  hoàn tác: một tờ chấm kín không được có khuyến nghị (khuyến nghị nghiêng lời chấm), và chọn A hay B không là điều khó hoàn tác.
  Nên người chuyển lời chạy
  `node tools/scoreboard_verdicts.mjs --run <tệp lượt đo> --answers <tệp lời> --by <tên> [--on <ngày>]`, tệp lời mỗi dòng
  «màn lời». Như `decide --answers`, công cụ từ chối và không viết gì khi thiếu tệp lời, tệp không có lời nào, một dòng chỉ có
  màn mà không lời, màn không thuộc lượt đo, một màn hai lần, thiếu `--by`, ngày sai, hay lượt đo đã xong; nó không bao giờ viết
  đè một tệp có sẵn.
- **Mỗi tờ một tệp.** Lượt sửa thứ hai (M2 đếm lượt) là một tờ mới, một tệp mới cùng ngày thì `n` tăng; mỗi lời anh trên tờ
  sau cũng cần lời chấm dưới cả hai nhãn, kể cả nhãn đã nhận ở lượt trước. **Nhãn đã nhận mà anh không nhắc lại** ở tờ sau
  ghi một cách, luôn một cách: **nhận** (`accepted: true`), với lời của tờ sau. Anh đã nhận nó, và tờ sau không rút lại; M2 đọc
  lần nhận đầu, nên lời chấm thêm ấy không đổi số. Lời chấm của tệp lượt đo vẫn do người chuyển lời ghi, kèm nhãn A, B và nhận hay chưa; phép kiểm so chữ, ngày, câu, không
  đọc nghĩa. Công cụ từ chối lượt đo chưa niêm bảng nhãn, vì `of` cần dấu ấy.

**Lời chấm theo thứ tự lời anh** (sửa sau khi lượt soát PR 312 duyệt 303272e). Bản trước chỉ hỏi mỗi lời chấm có một lời
anh nào giữ: hai lượt của một màn cùng ngày, cùng chữ, thì lượt sau không ghi được (lời thứ hai bị coi là đếm hai lần), và đảo
thứ tự lời chấm của một nhãn làm M2 đổi mà phép kiểm vẫn xanh. Nay phép kiểm ghép theo thứ tự: lời anh trên mỗi màn xếp theo
ngày rồi theo số tệp trong ngày; lời chấm của mỗi nhãn của màn ấy giữ thứ tự trong tệp lượt đo; lời chấm thứ i của nhãn phải là
lời anh thứ i của màn (cùng màn, câu, ngày, chữ). Thiếu, thừa hay lệch một cặp là đỏ. Đảo hai dòng A, B của cùng một lượt thì
vẫn xanh, vì thứ tự của mỗi nhãn và M2 không đổi. Luật «nhánh gốc có» cũng theo thứ tự: lời chấm của một nhãn mà `origin/main`
có phải đứng đầu nhãn ấy, đúng thứ tự trên `main`; đổi chỗ chúng trên nhánh là lời chấm `main` không có, nên đi qua kênh. Sáu
lượt đo đã ghi có tối đa một lời chấm dưới mỗi nhãn của mỗi màn, nên không lượt nào trên `main` lệch thứ tự, và không lượt nào
phải sửa. **Trên GitHub Actions, không có `origin/main` là đỏ** cho mỗi lượt đo có lời chấm, không quay về luật ngày: CI phải
lấy lịch sử của `main` (`fetch-depth: 0`, như `ci.yml` đang làm). Bài kiểm đỏ trước:
[lượt đỏ](../../docs/trials/item-28-2-scoreboard-order-tests-red-run.txt).

**Lớp ký đi qua cùng hàm.** Công cụ gọi `judgeAnswers({ base, now })` với hai bộ đọc cùng đọc kho này (nhánh `origin/main`
khi git biết nó, không thì đĩa), trừ thư mục `design/answers/`: bộ đọc «nhánh gốc» thấy thư mục lời chấm của lượt đo như
`origin/main` có, bộ đọc «bây giờ» thấy nó như trên đĩa. Nên tệp mà `main` đã có thì không được sửa hay xoá, và tệp nhánh thêm
được xét dấu (sửa sau lượt soát PR 312: bản đầu cho nhánh gốc không có tệp nào, nên sửa rồi tính lại dấu một tệp đã gộp, hay xoá
nó cùng các lời chấm, vẫn xanh). Ở PR 310, `judgeAnswers` không có `keys` thì
đọc `design/owner-keys` qua bộ đọc nhánh gốc: khi kho này ghi khoá lên `main`, tệp lời chấm không chữ ký sẽ đỏ, không sửa gì ở
đây. **Lời chấm có chữ ký** (sau khi PR 310 vào `main`): công cụ viết tệp qua `channelWrites` của plugin, cùng đường mà
`decide --answers` dùng, không bộ ký thứ hai. Ở kho có `design/owner-keys` trên `main`, tệp ghi mã của kho (`repo`), dấu tính
lại, và chữ ký `<tệp>.sig` bằng khoá của người đáp (`--by`); không khoá nào của người ấy ký được thì không viết gì. Kho không có
khoá thì như trước, không chữ ký. Tệp không chữ ký, chữ ký của khoá khác, hay sửa sau khi ký đều đỏ qua `judgeAnswers` của
PR 310, và dòng đỏ chỉ về `node tools/scoreboard_verdicts.mjs --answers`, không về `decide`. Bài kiểm dùng khoá dùng một lần
(`ssh-keygen` trong thư mục tạm, không `SSH_AUTH_SOCK`), đỏ trước:
[lượt đỏ](../../docs/trials/item-28-2-scoreboard-signed-red-run.txt).

**Bản sao không mang khoá** (M9). `tools/scoreboard_case_copies.mjs` bỏ mọi `design/owner-keys` và `design/owner-keys.sig`
(cạnh bất kỳ thư mục `design/` nào, kể cả tên thư mục ngoài ASCII như `gói/`, đọc bằng `git ls-files -z` sau lượt soát PR 312)
ngay trong commit gốc của bản sao: với sàn dựng mới, trong commit «start»; với repo thật,
trong một commit trên đúng commit bộ ca đọc, ghi ngày của commit ấy nên hai bản P và C có cùng một gốc. Commit ấy là `base` của
mỗi bản sao, nơi mọi phép đếm của lượt dựng bắt đầu, nên nó không nằm trên nhánh chạy; `copies.json` vẫn ghi `commit` là commit
bộ ca đọc. Repo không có khoá thì không có commit nào thêm, như trước.

Thử tay trên kho này (không commit): chép lượt đo 2026-12-05-rerun-268 thành một lượt ngày 2026-12-08, `--check` nói 16 lời
chấm không có lời đáp nào giữ; viết tệp lời bằng công cụ thì không còn dòng nào của kênh; sửa «CHọn cả 2» thành «Chọn cả 2» ở
lượt đo thì đỏ ba dòng (hai lời chấm, một lời đáp không lời chấm nào mang). Sau lượt soát PR 312, bài kiểm chạy đúng lối ấy:
`node tools/scoreboard_run.mjs --check --root <bản chép>` trên một bản chép của tờ điểm có thêm một lượt đo mới; phép kiểm của
mỗi lượt đo là một hàm nhận gốc của kho (`runProblems`), và bỏ dòng gọi kênh trong hàm ấy làm bài kiểm đỏ.

## Consequences

- Lượt đo cuối của giai đoạn 31 ghi lời chấm qua công cụ; `blind-verdicts.md` nói cách làm. Lớp mặc định không chặn người chuyển
  lời tự chạy công cụ đứng tên anh, như `decide`: điều ấy vẫn ở năm dòng giới hạn mức nặng.
- `repository_words` (lời mức repo của cách đo bản 3) không đi qua kênh: tiêu chí 10 chỉ nói lời chấm M2. Đổi M3, M4 của tờ
  điểm theo kênh mới là việc của lượt đo cuối 31, như đề bài nói.
- Câu hỏi của màn (`verdictQuestion`) dời sang `tools/scoreboard_verdicts.mjs`, `scoreboard_run.mjs` xuất lại như cũ.
