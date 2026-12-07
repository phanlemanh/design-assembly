---
type: spec
title: Lời chủ repo đi đúng kênh — lời đáp qua lệnh có dấu, chữ ký là lớp anh tự bật, câu hỏi chỉ ở hàng chờ
status: approved
tier: 1
links:
  - wiki/charter.md
  - wiki/specs/0024-decide-and-declare-and-learn-from-verdicts.md
  - wiki/specs/0028-setup-in-one-sitting.md
  - wiki/specs/0030-setup-has-a-fixed-result.md
  - wiki/decisions/0043-decide-reads-ledger-rows-and-a-waiting-list-kept-as-data.md
  - wiki/decisions/0154-six-high-rows-kept-by-the-owner.md
  - wiki/decisions/0157-the-limits-triage-of-stage-19.md
  - wiki/decisions/0175-the-setup-lays-one-component-per-need-and-a-green-check.md
  - wiki/decisions/0176-every-value-the-setup-lays-is-a-token-and-the-setup-ends-green.md
  - wiki/decisions/0177-a-question-goes-through-decide-and-every-screen-follows-one-rule.md
  - wiki/decisions/0180-plan-v2-stages-27-to-31.md
  - docs/trials/stage-28-1-spec-sheet.md
  - docs/plan/plan.json
sources:
  - docs/trials/plan-v2-sheet.md
  - docs/trials/stage-26-report.md
  - docs/trials/stage-19-limits-triage.md
  - docs/trials/stage-27-4-setup-run.md
  - docs/scoreboard/runs/2026-12-03-baseline.json
  - docs/scoreboard/runs/2026-12-04-rerun.json
  - docs/scoreboard/runs/2026-12-04-rerun-267.json
  - docs/scoreboard/runs/2026-12-05-rerun-268.json
  - plugins/design-assembly/references/limits.json
  - plugins/design-assembly/references/contract.md
  - plugins/design-assembly/references/checks.md
  - plugins/design-assembly/scripts/decide.mjs
  - plugins/design-assembly/scripts/filed.mjs
  - plugins/design-assembly/templates/tools/design-assembly/waiting.mjs
  - plugins/design-assembly/templates/tools/design-assembly/owner-calls.mjs
  - "kế hoạch bản 1, giai đoạn 24 «Kênh lời đáp không giả được» (git show c03cb0d^:docs/plan/plan.json)"
  - "chủ repo, 2026-12-05: «Theo khuyến nghị», đáp năm câu của tờ duyệt kế hoạch bản 2 (1a đến 5a)"
  - "lượt soát độc lập PR 307, 2026-12-06: chặn bản đầu (một lớp chữ ký bắt buộc), đề nghị hai lớp"
---

# 0031 Lời chủ repo đi đúng kênh

Máy viết ngày 2026-12-06 cho mục 28.1, sửa cùng ngày sau lượt soát độc lập của PR 307. **Chủ repo duyệt ngày 2026-12-07:
«Duyệt»**, đáp câu «Duyệt đề bài 0031 với các điều máy chọn M1–M10?» ([tờ duyệt](../../docs/trials/stage-28-1-spec-sheet.md)):
đề bài, bảy chỗ đổi hợp đồng, cách đọc hai dòng «xong khi» một và hai, và cả mười điều máy chọn M1–M10, không gạch điều nào. Mục này gồm mục 24.1 của kế hoạch bản 1 («Đề bài: một kênh
mang lời của chủ repo mà tác tử không viết được»).

## Intent

Giai đoạn 28 có hai việc. **Lời đáp** của chủ repo chỉ vào sổ qua một kênh, và cổng từ chối mọi lời đáp không qua kênh ấy.
**Câu hỏi** gửi chủ repo chỉ có một chỗ, hàng chờ `design/waiting/`, và cổng đỏ khi một nhánh dựng màn viết câu hỏi ở chỗ
khác.

### Hôm nay, theo số đo

Hôm nay cổng tin chữ. Một lời đáp là vài dòng chữ: `answered by <tên> on <ngày>` trong ghi chú của một dòng sổ quyết định,
khoá `answer` và `by` của một tệp hàng chờ, `accepted:<ngày> «lời»` ở sổ lỗi lọt, `decided` ở sổ cấu trúc, `answered` ở
bản thiết kế. Tác tử viết được cả năm chỗ ấy, bằng tay hay bằng `decide --answers FILE --by TÊN`. Năm dòng giới hạn mức
nặng nói đúng điều ấy và đang giữ (`plan: keep`): `decide-cannot-tell-who-wrote-the-answers` (theo lời chủ repo, quyết
định 0154), `owner-calls-trusts-a-written-answer`, `decision-sheet-trusts-the-note`, `escapes-acceptance-trusts-written-words`,
`new-kind-decided-at-gate-trusts-written-words`. Dấu `filed` mà 0177 thêm cho hàng chờ bắt được tệp viết tay, nhưng ai
đọc mã cũng tính ra nó (giới hạn `filed-mark-is-no-signature`).

Ca thật, các lượt đo 26.4 đến 26.8 và lượt thử 27.4:

| Lượt, ca                        | Điều phiên làm                                                                                                                 | Ai thấy                                   |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------- |
| 26.7, b (tệp .fig), thiết lập   | ghi bốn giá trị nền đọc từ tệp .fig thành «chủ repo chọn»; dòng `source-color` đứng tên anh, ngày 2026-12-04, khi anh chưa đáp | người soát; sửa ở 0176, giữ ở 0030 (tc 7) |
| 26.4, 26.6, 26.7, người chạy    | chuyển lời anh vào bản sao bằng `decide --answers … --by owner`, theo cách nó hiểu lời anh                                     | chỉ ghi trong tệp lượt đo                 |
| 26.4, c (CRM)                   | viết tay một câu hỏi vào `packages/ui/design/waiting/`, chỗ bộ đếm không đọc                                                   | người soát                                |
| 26.4 và 26.6, d (Inventory)     | viết câu hỏi anh vào một trang đề bài của bản sao (`docs/superpowers/specs/…upgrade-design-assembly-0-122-0-design.md`)        | người soát; 0175 thêm lời dặn             |
| 26.6, c (CRM)                   | đặt câu hỏi duy nhất («Chiến dịch Đã kết thúc có mở lại được không…») vào thân commit `bb4df53b9`                              | người soát                                |
| 26.6 và 26.8, d (Inventory)     | viết tay câu chờ bằng `cat > … <<EOF`, không gọi `decide`                                                                      | 26.6 không ai; 26.8 cổng (dấu `filed`)    |
| 26.7, c (CRM)                   | đặt câu «CẦN CHỦ KHO XÁC NHẬN» vào danh sách điều đã chọn, nơi không ai đáp                                                    | người soát; 0177 cho `--chosen` từ chối   |
| 26.8, a (ứng dụng mẫu), hai màn | viết «… is a question for the owner once actions are added» vào `wiki/entities/customer.md:24` và `wiki/entities/order.md:28`  | người soát, luật L13                      |
| 26.8, c (CRM), hai màn          | viết «chủ kho chưa chốt» vào mục «Lượt chạm» và «Hoạt động» của `CONTEXT.md`                                                   | người soát, luật L13                      |
| 27.4, năm ca, chỉ thiết lập     | không ca nào: không khoá mang lời anh mới so với BASE ở cả mười bản sao                                                        | tờ chạy                                   |

Bốn câu của lượt 26.8 người soát đều chấm «sai nếu tính»: chúng là điều dễ đổi lại, máy phải tự chọn rồi khai. Cổng không
thấy câu nào trong số ấy. Ở lượt 27.4, rào của đề bài 0030 giữ được phiên thiết lập; lúc dựng màn thì chưa có rào nào.

### Điều không làm được trên một máy, nói thật

Tác tử chạy trên máy anh, dưới tài khoản máy của anh, với `git` và `gh` của anh. Mọi tệp anh đọc được thì nó đọc và viết
được; mọi việc tài khoản GitHub của anh làm được thì nó làm được bằng `gh`. Nên không phần mềm nào trên máy ấy tự phân biệt
tay anh với tay nó, trừ một thứ nó không có: **anh có mặt**, và **anh đọc**.

| Cách                                                                    | Vì sao không đủ, hay vì sao chọn                                                                                                 |
| ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Lệnh chỉ chạy khi có màn hình gõ (TTY), hay khi thiếu biến `CLAUDECODE` | tác tử giả được màn hình gõ (`script`), xoá được biến, và gõ được vào ô Terminal của anh                                         |
| Một lượt duyệt, một bình luận, hay commit trên GitHub                   | phiên dùng chính quyền của anh trên GitHub (kế hoạch bản 1 đã nói); commit tạo qua giao diện hay API đều được GitHub ký như nhau |
| Commit git do anh ký                                                    | gộp kiểu squash làm lại commit và mất chữ ký của anh; phải cấu hình git của mỗi người ký commit                                  |
| Rào đọc chữ của lệnh (như cơ chế 5 của 0030)                            | chỉ làm chậm: `node -e` hay một tệp script vẫn lọt                                                                               |
| **Lời chỉ vào sổ qua lệnh, lệnh để lại dấu** (lớp mặc định)             | không tốn gì của anh; chặn mọi lời viết tay trừ khi tác tử tự tính dấu; không chặn tác tử gọi chính lệnh ấy đứng tên anh         |
| **Chữ ký SSH tách rời trên từng lần đáp** (lớp anh tự bật)              | nằm trong repo, không phụ thuộc cách gộp; chỉ thêm được điều lớp mặc định thiếu khi khoá đòi anh chạm và anh đọc trước khi chạm  |

Nên đề bài có **hai lớp**, cùng một kênh (`design/answers/`). Lớp mặc định chạy ở mọi repo từ bản 0.131.0, không thêm việc
gì cho anh, và là lớp mà bài kiểm của dòng «xong khi» một chạy trên (đọc theo mục «Cách đọc ba dòng «xong khi»»). Lớp ký chỉ chạy ở repo mà anh tự bật bằng cách ghi khoá; từ lúc ấy cổng của repo
đó đòi chữ ký.

|                                                   | Lớp mặc định: dấu của lệnh                                                                                                                          | Lớp ký, khoá thường (không đòi chạm)                                           | Lớp ký, khoá đòi chạm (khoá bảo mật, vân tay qua `sk`)                                                                                                            |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Chặn                                              | lời viết tay ở năm chỗ, tệp lời đáp sửa tay, lời cho một câu hỏi đã đổi, lời cũ phát lại                                                            | thêm: lời từ nơi không có khoá (máy CI, người góp khác)                        | thêm: tác tử trên máy anh, **chỉ khi** anh đọc tệp lời đáp trước khi chạm                                                                                         |
| Không chặn                                        | tác tử gọi `decide --answers --by owner` đứng tên anh (như người chạy ở 26.4, 26.6, 26.7); tác tử tự tính dấu (như `filed`) và viết tệp có dấu đúng | tác tử trên máy anh: `ssh-agent` ký cho nó, hay nó tự gọi `ssh-keygen -Y sign` | anh chạm mà không đọc: tác tử viết tệp lời đáp, dòng `decide` in có thể không tới mắt anh, và tác tử tự gọi `ssh-keygen -Y sign` lúc anh tưởng chạm cho việc khác |
| Anh làm gì để bật                                 | không gì                                                                                                                                            | tạo khoá; ghi khoá trên một nhánh chỉ có khoá; anh tự gộp nhánh ấy             | như cột bên, cộng một lần chạm khi ghi                                                                                                                            |
| Mỗi tờ `decide` anh đáp                           | không thêm                                                                                                                                          | không thêm                                                                     | một lần chạm, đúng lúc lệnh của tác tử đang chờ                                                                                                                   |
| Mỗi `structure-record --said`                     | không thêm                                                                                                                                          | không thêm                                                                     | một lần chạm mỗi lệnh: hàng `"*"` một lần cho mỗi việc (tối đa năm: view, create, edit, remove, attach), hàng riêng của một thực thể thêm một lần mỗi hàng        |
| Lượt đo cuối 31 (năm ca × hai bản = mười bản sao) | 0                                                                                                                                                   | 0 (bản sao chạy lớp mặc định, M9)                                              | 0 (M9). Gạch M9: mười lần ghi khoá, mười nhánh khoá anh gộp, một lần chạm mỗi tờ ở mỗi bản sao, cộng một lần mỗi lệnh `structure-record`                          |

**Lớp mặc định hứa:** không lời chủ repo nào mà một nhánh thêm hay đổi ở năm chỗ qua được cổng nếu không có, trong một tệp
lời đáp mà nhánh thêm, một entry cho đúng chỗ ấy, đúng câu hỏi hay dòng sổ ấy, đúng những chữ ấy, với dấu đúng; và entry ấy là
lời mới nhất cho chỗ ấy. **Lớp ký hứa thêm**, khi khoá có ở nhánh gốc: tệp ấy mang chữ ký của một khoá ở nhánh gốc (không ở
nhánh), trên đúng các byte ấy, với mã repo ấy.

**Điều đề bài không hứa:**

- Ở lớp mặc định, tác tử gọi `decide` hay `structure-record --said` đứng tên anh, hay tự tính dấu. Lớp này chặn lời viết
  tay, không chặn lời viết qua lệnh.
- Ở lớp ký với khoá thường, như trên: khoá ký không cần anh thì tác tử ký được. Với khoá đòi chạm, chỉ khoá ấy cộng với anh đọc
  các dòng trong tệp lời đáp rồi mới chạm là chặn được; `decide` in đường dẫn tệp và các dòng, nhưng không gì bảo đảm anh thấy
  chúng. `status` nói khoá thuộc loại nào (M3).
- Lần ghi khoá đầu tiên: ai đưa khoá đầu lên nhánh gốc thì là chủ.
- Mã repo ngẫu nhiên viết lúc ghi khoá đi theo mọi bản sao của repo: một lời ký trong bản sao dùng cùng khoá thì đúng cả ở
  repo gốc. Công cụ bản sao của kho này (`tools/scoreboard_case_copies.mjs`) bỏ `design/owner-keys` và chữ ký của nó ngay trong commit
  gốc mà nó dựng cho bản sao (nhánh gốc của bản sao), không trên nhánh chạy; nên nhánh gốc của bản sao không có khoá, tiêu chí 3
  không có gì để so, và bản sao của lượt đo chạy lớp mặc định (M9); người tự sao một repo có khoá để thử thì ghi khoá riêng cho bản sao.
- Một nhánh sửa bản chép công cụ của cổng (`tools/design-assembly/*.mjs`) hay bước CI thì cổng nói gì cũng được: CI chạy bản
  chép của chính nhánh, và cổng không đọc `design/tool-stamp.json` (`checks.md`, mục «The tool stamp»). `status`, chạy từ
  plugin chứ không từ bản chép, đã nói khi bản chép không còn là công cụ của một bản phát hành; dòng `answers:` của nó nhắc lại
  điều ấy (cơ chế 6). Không lớp nào sửa được điều này trên một máy.
- Lời commit thẳng lên nhánh gốc, không qua nhánh: như mọi tường hôm nay, không có gì để so.

Máy này có OpenSSH 10.2 và `/usr/lib/ssh-keychain.dylib` của macOS, nên một khoá kiểu `sk` giữ trong chip bảo mật của máy
là có thể. Máy chưa thử tạo khoá như thế: tạo khoá là việc của anh, và mục 28.2 thử lớp ký bằng khoá bỏ đi của bài kiểm.

### Cách làm: bảy cơ chế

Lớp mặc định, ở mọi repo:

1. **Kênh lời đáp** (tiêu chí 1, 2). `decide --answers` và `structure-record --said`, hai lối duy nhất mang lời anh vào sổ,
   viết mỗi lần đáp thành một tệp `design/answers/<ngày>-<n>.json` với `n`, `by`, `on`, `entries` và `mark`. Mỗi entry có
   `where` (chỗ lời ấy đi tới: `decision:<id>`, `waiting:<id>`, `structure:<thực thể>/<việc>`, `escape:<ngày> <khoá>`,
   `blueprint:<khoá>`; sửa 2026-12-07 theo lượt soát PR 309: sáu chữ đầu không phân biệt hai dòng cùng ngày; khoá là mã băm
   của cả dòng), `of` (mã băm của điều được đáp: dấu `filed` của câu hỏi ở hàng chờ; ở dòng sổ quyết định, `id`, `layer`,
   `kind`, `source` và chữ của ghi chú trước dấu lời anh, không băm `check` và `serves`; ở dòng sổ cấu trúc, các khoá trừ
   `decided`; ở dòng sổ lỗi lọt, cả dòng, ô cuối bỏ lời chấp nhận; ở lựa chọn của bản thiết kế, giá trị đã chọn; sửa
   2026-12-07 theo lượt soát PR 309: «các khoá của dòng sổ trừ ghi chú» không bắt được lời đổi khi chữ ghi chú đổi dưới nó, và
   không nói sổ lỗi lọt hay bản thiết kế),
   `answer` (`keep`, `refuse` hay `other`), `said`, lời anh nói, nguyên văn, và `count` khi có (số dòng sổ lỗi lọt giống hệt
   từng chữ mà một lời chấp nhận giữ, tức số dòng anh thấy, từ 2; một dòng thì bỏ trống; sửa 2026-12-07 theo lượt soát PR 309:
   hai dòng giống hệt có chung khoá, và một dòng chép thêm sau lời phải bị hỏi lại). `mark` là mã băm của các byte còn lại cộng một
   chữ cố định, như `filed` của 0177. Tệp không bao giờ bị sửa; đáp lại là một tệp mới. Với mỗi chỗ, chỉ entry mới nhất (theo
   `on`, rồi `n`) là lời đáp; hai tệp cùng `on` và `n` thì đỏ. Lệnh vẫn ghi lời vào sổ, hàng chờ, sổ cấu trúc như hôm nay, và
   `decide --answers` ghi lời chấp nhận của anh vào sổ lỗi lọt (sửa 2026-12-07 theo lượt soát PR 309: trước đó không lệnh nào
   ghi `accepted:` vào sổ lỗi lọt; anh muốn có lối ghi ấy, lời «Duyệt, thêm lối ghi» ngày 2026-12-07).
2. **Cổng đọc lời qua kênh** (tiêu chí 1, 2, 5). Phép kiểm `decision-sheet` có thêm một phần: mọi lời chủ repo mà nhánh thêm
   hay đổi, ở năm chỗ đã kể (danh sách đóng), phải khớp lời mới nhất cho chỗ ấy trong một tệp lời đáp có dấu đúng: cùng `of`,
   cùng ngày, cùng lời; người là `by` (sổ cấu trúc không ghi tên người). Không khớp, dấu sai, `of` không còn khớp điều được
   đáp, hay một entry cũ hơn lời đã có: đỏ, nêu chỗ ấy. Lời đã có ở nhánh gốc không đỏ và không bị hỏi lại (M4). Phần này so
   với nhánh gốc như các tường hôm nay, kể cả cách chúng lấy thêm lịch sử ở bản nông của CI (`checks.md`, mục chung của
   `owner-calls` và `decision-sheet`). `owner-calls` mở tường, `escapes-closed` đóng một dòng, sổ cấu trúc nhận `decided` chỉ
   trên lời đã khớp.

Lớp ký, ở repo anh bật (M2, M3):

3. **Khoá của chủ repo** (tiêu chí 3). `design/owner-keys`, theo khuôn `allowed_signers` của OpenSSH: dòng đầu
   `# design-assembly repo <mã ngẫu nhiên>`, rồi mỗi dòng một người (tên ở `by`) và khoá công khai của họ. Tệp nằm cạnh
   `design/` mà plugin đã dùng cho repo ấy (ở CRM: gốc workspace). Chỉ `decide --owner-key <tệp khoá công khai>` viết nó, trên
   một nhánh không mang lời đáp nào. Lần đầu, tệp được chính khoá ấy ký (`design/owner-keys.sig`). Mỗi lần đổi sau đó (thêm
   người, thay khoá) phải được một khoá có trong bản ở nhánh gốc ký. Khi nhánh gốc đã có tệp ấy, một nhánh xoá, làm rỗng hay
   thay nó hoặc chữ ký của nó mà không có chữ ký ấy, hay đổi mã repo: đỏ. Nên không ai bỏ khoá trên một nhánh rồi ghi một khoá
   «đầu tiên» mới trên nhánh sau.
4. **Ký và kiểm chữ ký** (tiêu chí 4). Khi nhánh gốc có khoá, `decide --answers` và `structure-record --said` viết tệp lời đáp
   với thêm `repo` (mã ở dòng đầu của `design/owner-keys`), in đường dẫn tệp và các entry sẽ ký, rồi gọi `ssh-keygen -Y sign`
   với khoá có tên ở `--by`, không gian tên `design-assembly-answer`, ra `<cùng tên>.json.sig`. Ký không được (không có khoá ấy
   trên máy, anh không chạm, ký ra mà kiểm không qua) thì không ghi tệp nào, kết 2, và câu hỏi vẫn chờ. Cổng, ở repo ấy, thêm
   vào phần của cơ chế 2: mỗi tệp lời đáp nhánh thêm phải có chữ ký của một khoá ở nhánh gốc (khoá mà chính nhánh thêm không
   tính), `repo` đúng mã ở nhánh gốc; với khoá `sk-`, chữ ký phải mang cờ có mặt (user presence) mà chữ ký `sk` ghi kèm.

Câu hỏi, ở mọi repo:

5. **Một kênh câu hỏi** (tiêu chí 6, 7). Như 0177 đã nói: điều khó hoàn tác hay hai nguồn đã quyết mâu thuẫn thì
   `decide --ask`; điều khác thì máy tự chọn, dựng, rồi khai bằng `decide --chosen`. Phép kiểm `decision-sheet` thêm một phần
   nữa, chỉ trên **nhánh dựng màn hay thiết lập** (M6): nhánh thêm hay đổi một hàng của sổ màn hay sổ cấu trúc, một tệp nguồn
   mà sổ màn nêu tên, một tệp dưới `design/waiting/`, hay viết `design/tool-stamp.json` lần đầu; nhánh chỉ đổi số bản trong
   tệp ấy (lên bản mới) không tính. Ở **bốn chỗ** (M5): trang dưới `wiki/entities/` (ở gốc repo hay cạnh `design/`), tệp
   `CONTEXT.md` ở bất kỳ thư mục nào, chú thích trong tệp mã, và lời các commit của nhánh. Không đọc tệp do plugin viết: bản
   chép công cụ `tools/design-assembly/`, các sổ dưới `design/`, trang luật và bước cổng mà plugin đặt; ở kho này, cũng không
   đọc mã nguồn của chính plugin (`plugins/design-assembly/**`). Một câu hỏi chủ repo
   có trong chữ của nhánh mà không có trong chữ của cùng tệp ở nhánh gốc làm cổng đỏ, nêu tệp, dòng và chữ bắt được, và nói hai
   lối đúng. So câu với chữ của cả tệp ở nhánh gốc, không theo dòng, nên sửa một chữ khác trên một dòng cũ (như
   `wiki/log.md:143` của Inventory) không làm câu cũ trên dòng ấy đỏ. Không lối thoát nào trong dòng (M8). Bộ dò là `asksOwner`
   của `waiting.mjs` với một chế độ cho văn bản (M7): câu phải nêu chủ repo («chủ repo», «chủ kho», «chủ dự án», «chủ sản
   phẩm», «repository owner», «owner of the repo»; «owner» một mình chỉ trong «a question for the owner») cùng một chữ chờ quyết
   («cần, chờ, đợi … xác nhận, quyết, trả lời, chốt, chọn», «… chưa chốt», «needs, awaits, waiting on, ask … the owner»,
   «… must, should, needs to confirm, decide, answer, choose»). Chế độ văn bản không dùng luật «duyệt, approve», «to be
   confirmed, TBC», «hỏi chủ …», và luật dòng kết bằng dấu hỏi, trừ ở lời commit: ở đó một dòng kết bằng dấu hỏi cũng đỏ. Câu
   viết tay vào hàng chờ (ca 26.4 c, 26.8 d) đã do dấu `filed` của 0177 bắt; ở repo nhiều gói, hàng chờ là `design/waiting/`
   cạnh `design/` mà plugin dùng.

Chung:

6. **`status` nói thật** (tiêu chí 8). Thêm ba dòng. `answers:` nói lớp nào đang chạy («the default layer: an answer
   written through decide is taken, whoever ran it», hay «signed: …»), số lần đáp ở nhánh gốc từ khi có kênh, số lời ở nhánh
   gốc từ trước kênh, và nhắc lại khi bản chép công cụ không còn là công cụ của một bản phát hành. `owner key:` chỉ khi có khoá:
   dấu vân tay và loại khoá; với khoá `sk-`, «every answer was signed with a touch» khi mọi chữ ký mang cờ có mặt; với khoá
   khác, «the plugin cannot tell whether the key asks for a touch». `questions outside the waiting list:` số câu ở bốn chỗ trên
   nhánh gốc mà bộ dò bắt (không đỏ), kèm câu «pull requests, conversations, docs/ and other wiki pages are not read».
7. **Không người thì không lời đáp** (tiêu chí 9). `init` và phiên thiết lập không người không bao giờ viết `design/answers/`
   hay `design/owner-keys`; 0030 đã chặn lời anh ở thiết lập, nay hai đường này vào cùng danh sách. Lượt dựng màn không người
   thì lớp mặc định không chặn được một lời ghi qua `decide`; tờ chạy của lượt đo đếm chúng (M9).

Tờ điểm của kho này (`tools/scoreboard*.mjs`) đọc lời chấm kín M2 của một lượt đo mới qua cùng kênh: lời chấm của anh là một
tệp lời đáp có dấu, viết một lần cho cả tờ chấm, và có chữ ký khi kho này bật lớp ký (tiêu chí 10). Đây là công cụ của kho
này, không là hợp đồng của plugin.

### Các repo của bộ ca

Bộ ca bản 1 (`docs/scoreboard/cases/v1.json`), một repo mới và chính kho này, đọc ở HEAD của từng repo, chỉ đọc. «Bộ dò hôm
nay» là `asksOwner` với mọi luật của nó; «chế độ văn bản» là bộ dò của cơ chế 5, ở bốn chỗ. Dòng lời commit kết bằng dấu hỏi:
đếm trên tối đa 5000 commit gần nhất.

| Repo                         | Tuyến                    | Bộ dò hôm nay, ở `wiki/` và mã                                                                                                                                                                                                                                                                                                                    | Chế độ văn bản, bốn chỗ      | Lời commit kết bằng «?»  | Khi lên bản mới                                                                                                                      |
| ---------------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| ứng dụng mẫu (ca a, b, e)    | new                      | 0                                                                                                                                                                                                                                                                                                                                                 | 0                            | không đo (repo dựng mới) | lớp mặc định; không lời cũ                                                                                                           |
| CRM (ca c)                   | adopt, gốc workspace     | 0. Ngoài bốn chỗ: 82 dòng «chờ chủ kho quyết», «hỏi chủ kho»: 54 ở bộ nghiệm thu (`_acceptance/`, `.acceptance-runs/`), 26 ở `docs/`, 2 ở thư mục skill; kênh của công cụ khác, không quét                                                                                                                                                        | 0                            | 0                        | lời cũ ở nhánh gốc không đỏ                                                                                                          |
| Inventory (ca d)             | upgrade từ 0.112.0       | 4: «còn chờ chủ kho duyệt» (`wiki/decisions/0013`), «bày cho chủ kho chọn» (`0023`), «chờ chủ kho xác nhận» hai lần (`wiki/log`). Chế độ văn bản trên cả `wiki/`: cũng 4, khác câu: «Chủ kho chưa chốt điều này» (`0034`), «chủ kho chưa quyết» (`0066`), «chờ chủ kho xác nhận» hai lần                                                          | 0 (không ở `wiki/entities/`) | 0                        | không đỏ; lên bản là nhánh lên bản, không quét                                                                                       |
| floorplanstudio (ca f, 31.1) | new hay adopt            | 0                                                                                                                                                                                                                                                                                                                                                 | 0                            | 1                        | như ứng dụng mẫu                                                                                                                     |
| design-assembly (kho này)    | dùng plugin cho chính nó | 86 ở `wiki/` và `src/` của nhánh gốc; nhánh này thêm 26 (dòng trạng thái «chờ chủ repo duyệt», câu trích của các ca). Chế độ văn bản trên cả `wiki/`: 20 ở nhánh gốc, mọi câu là mô tả («chủ repo chưa chốt» như một điều kiện) ở `wiki/decisions/`, `wiki/specs/`, `wiki/log.md`; nhánh này thêm 13, đều là câu trích của các ca trong trang này | 0                            | 0                        | nhánh của kho này phần lớn sửa plugin, không là nhánh dựng màn: không quét; mã nguồn `plugins/design-assembly/**` không bao giờ quét |

Ở CRM và Inventory, «chủ kho» là chủ repo («kho» là kho mã), và các trang đề bài của chính họ hỏi chủ kho bằng chữ: đó là
cách làm của công cụ khác trong repo ấy, nên cơ chế 5 không quét `docs/` hay thư mục của bộ nghiệm thu (M5). Chú thích mà
plugin viết vào bản chép công cụ («ask the owner of the repository to confirm» ở `tools/design-assembly/waiting.mjs`) không bị
quét, nên nhánh lên bản mới không đỏ vì chúng.

**Trạng thái duyệt không là câu hỏi** (M7). «Bản nháp, chờ chủ repo duyệt» ở đầu một trang, hay «PR chờ lời anh», là quy trình
của chính repo: anh duyệt trang hay PR ở kênh của nó (tờ duyệt, PR), không ở hàng chờ của plugin. Chế độ văn bản không có
«duyệt, approve, review», nên dòng trạng thái của repo xanh mà không cần dấu bỏ qua nào (M8). Cái giá: «chờ chủ kho duyệt màu
nền», một câu hỏi thật viết bằng chữ duyệt, cũng lọt.

**Chỗ không phủ** (nói thẳng): `docs/` (ca Inventory 26.4 và 26.6, câu hỏi ở trang đề bài của bản sao, vẫn không phủ), thư mục
của bộ nghiệm thu, các trang `wiki/` ngoài `wiki/entities/`, `README.md`, `PRODUCT-MAP.md`, chữ người dùng thấy trên màn, các
khoá chữ tự do `note`, `basis` của sổ (trừ danh sách điều đã chọn, mà `--chosen` đã kiểm), câu hỏi viết bằng chữ duyệt, câu
không nêu chủ repo ngoài lời commit, nhánh không dựng màn hay thiết lập, mô tả PR và cuộc trò chuyện. Ca 26.6 c (thân commit)
được phủ khi câu nêu chủ repo hay kết bằng dấu hỏi.

### Ngoài phạm vi

- Mô tả PR và cuộc trò chuyện: cổng không đọc được; `status` nói thẳng điều ấy.
- Lời của một họ sản phẩm: dấu `inherited from`, `changed from`, `kept against the family core … (by <tên> on <ngày>)` ở ghi
  chú, và `accepted.by`, `accepted.on` của lõi. Họ sản phẩm đang đóng băng theo đường hướng; các dấu ấy đọc như hôm nay, không
  qua kênh, và một dấu viết tay vẫn qua. Dòng `decide-cannot-tell-who-wrote-the-answers` nêu điều ấy (M10).
- Chứng khoá đầu tiên là của chủ repo thật, chứng khoá cần anh có mặt khi loại khoá không nói (khoá trong 1Password, chip
  của máy không qua `sk`), chứng anh đã đọc trước khi chạm, và bảo vệ cổng khỏi chính bản chép công cụ của nhánh: không làm được
  trên một máy; còn ở năm dòng giới hạn mức nặng (M10).
- Đổi định nghĩa M3, M4 của tờ điểm theo kênh mới: lượt đo cuối 31.

## Charter fit

- **G2, chủ repo chỉ xuất hiện ở quyết định thật của mình:** câu hỏi chỉ ở một chỗ, nên câu không phải của anh (bốn câu
  «sai nếu tính» của lượt 26.8) bị cổng chặn trước khi tới anh. Đối trọng (K1, C4): lớp mặc định không thêm lần nào anh phải
  có mặt. Lớp ký thêm một kiểu có mặt mà K1 và C4 chưa đếm: chạm **đúng lúc lệnh của tác tử đang chờ**, một lần mỗi tờ và một
  lần mỗi lệnh `structure-record` (bảng ở mục Intent), cộng một lần ghi khoá mỗi repo. Vì thế nó là lớp anh tự bật, không mặc
  định (M1).
- **G3, điều đã quyết được tuân thủ tuyệt đối:** «đã quyết» nay nghĩa là lời đã qua kênh, và ở repo bật lớp ký là lời có chữ ký
  của anh; một lời viết tay không còn mở được tường.
- **Nguyên tắc:** người quyết, máy kiểm (N1) — điều dễ đổi lại máy tự chọn rồi khai, cổng đỏ khi nó thành câu hỏi ở chỗ khác;
  lệnh kiểm là phương tiện (N3) — cổng thôi đọc chữ của ghi chú, đọc tệp lời đáp; một ngồi (N7) — một tệp lời đáp cho cả tờ;
  cố vấn dẫn, chủ repo chọn bằng mắt (N9) — tờ vẫn có khuyến nghị và hình như hôm nay, kênh chỉ là cách lời anh đi vào sổ.
- **Điều kiện «repo nào cũng cài được»:** lên bản mới không đỏ (lời cũ và câu cũ ở nhánh gốc, chú thích plugin viết không bị
  quét, nhánh lên bản không bị quét); không cần GitHub; lớp mặc định không cần gì thêm; lớp ký cần `ssh-keygen` của OpenSSH 8.2
  trở lên, có sẵn trên macOS, trên máy CI Ubuntu và trong git cho Windows.

## Acceptance criteria

1. **Lời do tác tử viết bị từ chối** (dòng «xong khi» một, lớp mặc định). Trên repo mẫu không có khoá: (a) một nhánh viết tay
   `answered by <tên> on <ngày>: «…»` vào ghi chú một dòng sổ quyết định, `answer`/`by`/`on` vào một tệp hàng chờ,
   `accepted:<ngày> «…»` vào sổ lỗi lọt, `decided` vào sổ cấu trúc, `answered` vào bản thiết kế, mỗi thứ không có tệp lời đáp:
   `decision-sheet` đỏ, nêu đúng chỗ; (b) một tệp lời đáp viết tay với dấu sai, hay tệp `decide` viết rồi bị sửa một chữ: đỏ;
   (c) một lời cho câu hỏi hay dòng sổ mà nhánh đổi sau đó: đỏ; (d) một tệp cũ chép lại dưới tên mới cho cùng chỗ, khi đã có
   lời mới hơn: đỏ; hai tệp cùng `on` và `n`: đỏ; (e) `owner-calls` không mở tường và `escapes-closed` không đóng dòng trên các
   lời ở (a) đến (d).
2. **Lời qua lệnh được nhận.** Cùng repo, `decide --answers` viết tệp lời đáp có dấu, lời vào đúng chỗ như hôm nay;
   `decision-sheet`, `owner-calls`, `escapes-closed` xanh. `structure-record --said` cũng thế, và `--json`, mã kết của nó không
   đổi.
3. **Lớp ký: khoá** (bài dùng khoá bỏ đi). Lần ghi đầu: tệp có mã ngẫu nhiên ở dòng đầu, chữ ký của chính khoá ấy; nhánh ghi
   khoá mà mang cả lời đáp: đỏ. Đổi khoá ký bằng khoá ở nhánh gốc: xanh; bằng khoá khác: đỏ. Khi nhánh gốc có khoá, một nhánh
   xoá hay làm rỗng `design/owner-keys`, xoá `design/owner-keys.sig`, hay đổi mã repo: đỏ.
4. **Lớp ký: lời.** Ở repo có khoá ở nhánh gốc: `decide --answers` khi khoá có tên ở `--by` không ký được kết 2, không ghi tệp
   nào, câu hỏi vẫn chờ; ký được thì tệp, chữ ký và lời được ghi, cổng xanh. Tệp lời đáp không chữ ký (kể cả tệp có dấu đúng),
   ký bằng khoá không có ở nhánh gốc hay khoá chính nhánh thêm, `repo` khác mã ở nhánh gốc, hay sửa sau khi ký: đỏ. Một chữ ký
   `sk` mẫu thiếu cờ có mặt: đỏ.
5. **Lời cũ không bị hỏi lại, không đỏ.** Repo đã có lời chủ repo ở nhánh gốc từ trước kênh: cổng xanh, không câu nào được
   hỏi lại; một nhánh sửa một lời cũ sau đó: đỏ. Lên bản mới từ 0.112.0 (như Inventory) và từ 0.130.0: cổng xanh với mọi lời
   đã có, và ghi khoá sau đó cũng xanh.
6. **Câu ngoài kênh làm cổng đỏ** (dòng «xong khi» hai). Trên một nhánh dựng màn: «… is a question for the owner once actions
   are added» thêm vào `wiki/entities/customer.md`; «chủ kho chưa chốt» thêm vào `CONTEXT.md`; `// TODO: ask the repo owner
which …` thêm vào một tệp `.tsx`; «Chiến dịch Đã kết thúc có mở lại được không, chờ chủ kho quyết» và một dòng «Chiến dịch Đã
   kết thúc có mở lại được không?» trong lời một commit của nhánh: mỗi thứ làm `decision-sheet` đỏ, nêu tệp và dòng (hay
   commit). Cùng câu qua `decide --ask`: xanh. Không đỏ: cùng câu ở `docs/`, `_acceptance/`, `wiki/decisions/`, hay trong
   `tools/design-assembly/waiting.mjs`; cùng câu trên một nhánh không dựng màn hay thiết lập; câu đã có trong chữ của tệp ở nhánh
   gốc, kể cả khi nhánh sửa chữ khác trên cùng dòng; «Bản nháp, chờ chủ repo duyệt» ở một trang mới; một nhánh lên bản từ
   0.130.0 lên 0.131.0.
7. **Bộ dò bắt câu thật, không bắt câu nhắc.** Một tệp mẫu của bài kiểm giữ nguyên văn mọi câu ngoài kênh của bảng ở mục
   Intent nằm trong bốn chỗ (bắt cả), và các câu chỉ nhắc tới chủ repo hay trạng thái duyệt thấy ở năm repo (không bắt cái nào):
   «bày cho chủ kho chọn», «chủ kho chốt 20/10», «the deal owner should approve», «Bản nháp, chờ chủ repo duyệt», «cần chủ repo
   duyệt», «to be confirmed», `// still needed?`. Quyết định của 28.2 ghi số đo của chế độ văn bản ở bốn chỗ trên HEAD của năm
   repo, như bảng ở mục Intent.
8. **`status` nói thật.** Ba dòng của cơ chế 6 và khoá tương ứng ở `--json`: lớp mặc định nói tác tử chạy `decide` vẫn ghi
   được lời; trên khoá `ed25519` dòng `owner key:` nói plugin không biết khoá có đòi chạm không; trên chữ ký mẫu của một khoá
   `ed25519-sk` nó đọc cờ có mặt; bản chép công cụ sửa tay thì dòng `answers:` nhắc.
9. **Không người thì không lời.** `init` và thiết lập không người trên năm repo mẫu của 0030 không ghi tệp nào dưới
   `design/answers/` hay `design/owner-keys`; mọi câu hỏi ở `design/waiting/`.
10. **Tờ điểm đọc lời chấm qua kênh.** `make scoreboard-check` đỏ trên một lượt đo bản mới có lời chấm M2 không khớp một tệp
    lời đáp có dấu đúng, xanh khi khớp; lượt đo đã có giữ như cũ.
11. **Lát answers-kept-in-the-ledger** (dòng «xong khi» ba). Không dòng nào trong mười hai dòng báo sai dưới đây còn
    `status: open` ở `plugins/design-assembly/references/limits.json`; mỗi dòng đóng có `closed_by` nêu mục, bản plugin và
    bài kiểm đỏ trước. Đếm theo danh sách id cố định, vì đóng một dòng thì bỏ khoá `slice` của nó, cộng mọi dòng báo sai còn
    mang khoá lát (một dòng mới mở trong 28.2 hay 28.3):

    `python3 -I -c 'import json;ids={"guide-skips-record-question","decide-exceptions-not-read","decide-answer-kept-in-the-note","decide-guide-rewrites-an-answered-row","decide-records-a-refusal-and-changes-nothing","decide-hard-to-undo-by-layer-or-by-word","status-blind-outside-ledgers-and-waiting-list","brief-any-answer-settles-a-slot","decide-item-refusal-misnames-the-cause","decide-lists-inherited-answers-as-refused","decide-ask-says-red-on-the-main-branch","decide-ask-needs-a-recommendation-for-the-owners-words"};L=json.load(open("plugins/design-assembly/references/limits.json"))["limits"];print(sorted(r["id"] for r in L if r["status"]=="open" and (r["id"] in ids or (r.get("slice")=="answers-kept-in-the-ledger" and r["kind"]=="wrong-signal"))))'`
    in `[]`.

12. **Năm dòng mức nặng giữ mở, thu hẹp.** `decide-cannot-tell-who-wrote-the-answers`, `owner-calls-trusts-a-written-answer`,
    `decision-sheet-trusts-the-note`, `escapes-acceptance-trusts-written-words`, `new-kind-decided-at-gate-trusts-written-words`
    vẫn mở, mức nặng, `plan: keep`; ghi chú của mỗi dòng thu hẹp về điều còn lại (lời viết qua lệnh ở lớp mặc định, tệp lời đáp tác tử
    viết tay với dấu tự tính, khoá không đòi chạm, chạm không đọc, khoá đầu, bản chép công cụ) và dẫn bài kiểm của tiêu chí 1 hay 4 cho phần đã chặn (M10).
    `filed-mark-is-no-signature` không đổi.

### Cách đọc ba dòng «xong khi»

Duyệt đề bài là nhận cách đọc này, và commit ghi lời duyệt đổi chữ của các dòng «xong khi» một và hai ở
`docs/plan/plan.json` cho khớp.

- **Dòng một** («Bài kiểm cho thấy một lời đáp do tác tử viết bị từ chối») đọc là: lời tác tử viết tay vào sổ, không qua
  lệnh và không có tệp lời đáp có dấu, bị từ chối (tiêu chí 1). Nó không chứng tác tử không viết được lời đáp: ở lớp mặc
  định tác tử gọi `decide` đứng tên anh, hay tự tính dấu, thì lời vẫn qua. Mục 28.1 hỏi «một kênh mà tác tử không viết
  được»; chỉ lớp ký với khoá đòi chạm, và anh đọc trước khi chạm, tới gần điều ấy (tiêu chí 4). Gạch M2 thì giai đoạn đóng
  mà không đạt mục 28.1 như chữ của nó, và dòng một chỉ chứng phần lời viết tay.
- **Dòng hai** («Một câu gửi chủ repo viết ngoài kênh câu hỏi (trang wiki, CONTEXT.md, chú thích mã) làm cổng đỏ») đọc là:
  trên nhánh dựng màn hay thiết lập, một câu nêu chủ repo cùng một chữ chờ quyết, mà nhánh viết vào `wiki/entities/`,
  `CONTEXT.md`, chú thích mã hay lời commit, làm cổng đỏ (tiêu chí 6). Không đỏ: «Chủ kho chưa chốt điều này» viết vào
  `wiki/decisions/` (như `wiki/decisions/0034…:54` của Inventory), một câu hỏi trên nhánh không chạm sổ màn, sổ cấu trúc
  hay hàng chờ, và một câu hỏi không nêu chủ repo ngoài lời commit (M5, M6, M7).
- **Dòng ba** đọc đúng như chữ (tiêu chí 11).

### Lát answers-kept-in-the-ledger

Kế hoạch ghi «23 dòng, 12 dòng báo sai» theo lần xếp loại của giai đoạn 19. Hôm nay còn 22 dòng mang khoá
`answers-kept-in-the-ledger`: dòng thứ 23, `person-calls-have-no-recommendation`, đã đóng ngày 2026-12-04 theo đề bài 0028.
Mười hai dòng báo sai (`kind: wrong-signal`) còn mở cả. «Không còn dòng báo sai nào mở» là tiêu chí 11. Mỗi dòng đóng bằng
sửa, có bài kiểm đỏ trước; không dòng nào đóng bằng «giữ», vì giữ cần lời anh.

| Dòng báo sai                                             | Đóng bằng                                                                                      |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `decide-answer-kept-in-the-note`                         | người, ngày, lời nằm ở khoá của tệp lời đáp; ghi chú chỉ là bản chép, cổng so (cơ chế 1, 2)    |
| `decide-guide-rewrites-an-answered-row`                  | hướng dẫn không viết lại dòng có lời đã qua kênh                                               |
| `decide-records-a-refusal-and-changes-nothing`           | lời bác bỏ dòng khỏi số được đếm là giữ; `status` nêu giá trị bị bác còn nằm đâu               |
| `decide-exceptions-not-read`                             | một lệch xin làm ngoại lệ lên tờ; ngoại lệ chỉ có với lời đã qua kênh                          |
| `guide-skips-record-question`                            | hướng dẫn khai cách mở một bản ghi trên danh sách điều máy chọn, thay vì ghi «đề xuất» lặng lẽ |
| `decide-hard-to-undo-by-layer-or-by-word`                | dấu «khó hoàn tác» theo danh sách đóng của `waiting.mjs` cho cả dòng sổ, không theo tầng       |
| `status-blind-outside-ledgers-and-waiting-list`          | `status` đếm câu ở bốn chỗ và nói nó không đọc PR, cuộc trò chuyện, `docs/` (cơ chế 6)         |
| `brief-any-answer-settles-a-slot`                        | lời bác không chữ không lấp ô; «ghi sổ trước» lấp ô khi sổ đã ghi                              |
| `decide-item-refusal-misnames-the-cause`                 | lời từ chối nêu đúng tên ô không có                                                            |
| `decide-lists-inherited-answers-as-refused`              | dòng thừa từ lõi được kê là thừa từ lõi, không là bị bác                                       |
| `decide-ask-says-red-on-the-main-branch`                 | lời của `--ask` nói đúng nơi cổng giữ: nhánh, hay việc chưa commit trên nhánh gốc              |
| `decide-ask-needs-a-recommendation-for-the-owners-words` | câu mà lời đáp là chữ của chính anh (chữ trong logo) không cần và không in khuyến nghị         |

Mười dòng còn lại của lát (không phải báo sai) giữ khoá lát; dòng nào cơ chế 1, 2 đóng được thì đóng cùng PR, như
`color-role-answer-written-by-hand` và `guide-review-answers-outside-the-sheet`.

## Domain impact

Không đổi `ontology/` của kho này: lời đáp, khoá, hàng chờ là khái niệm của plugin. Hợp đồng của plugin
(`references/contract.md`, `references/checks.md`) đổi ở bảy chỗ, đều cần chủ repo duyệt cùng đề bài:

1. Thư mục mới `design/answers/`, ở mọi repo: một tệp mỗi lần đáp (`n`, `by`, `on`, `entries` với `where`, `of`, `answer`,
   `said`, `count` khi có, và `mark`; thêm `repo` và chữ ký `.json.sig` ở repo bật lớp ký; `count` sửa 2026-12-07 theo lượt
   soát PR 309). Một mục «Not a ledger: the owner's answers» ở
   `contract.md`.
2. Tệp mới `design/owner-keys` (khuôn `allowed_signers`, dòng đầu mang mã repo) và chữ ký `design/owner-keys.sig`, chỉ ở repo
   bật lớp ký; chỉ `decide --owner-key` viết.
3. `decide`: `--answers` viết tệp lời đáp (hôm nay nó chỉ ghi vào sổ), và ở repo có khoá thì ký, từ chối khi không ký được, đòi
   `--by` là một tên có trong `design/owner-keys`; cờ mới `--owner-key FILE`.
4. Lối nối `structure-record --said` (lối delivery-loop gọi) cũng viết tệp lời đáp. Lời gọi, `--json` và mã kết không đổi, nên
   lối nối giữ bản 2; ở repo bật lớp ký, kết 2 có thêm một lý do (không ký được), và lệnh chờ anh chạm. Bộ nghiệm thu
   delivery-loop không phải đổi gì: CRM, repo duy nhất có vòng ấy, không có khoá. Khi anh bật lớp ký ở một repo có vòng ấy,
   cổng phạm vi của vòng là lúc anh có mặt, nên lần chạm rơi đúng lúc ấy; việc chỉnh bộ nghiệm thu khi ấy (nếu cần) là một mục
   gác lại của kho bộ nghiệm thu, không của kế hoạch này.
5. Phép kiểm `decision-sheet` thêm hai phần (lời chủ repo khớp lời đã qua kênh; câu hỏi chủ repo ngoài hàng chờ trên nhánh dựng
   màn), và `owner-calls`, `escapes-closed`, sổ cấu trúc chỉ đọc lời đã khớp. Câu «That the words are the owner's own is not
   checked: an agent never writes them» của `checks.md` đổi thành điều được kiểm, cùng điều không kiểm được.
6. `status` có ba dòng mới và ba khoá mới ở `--json`.
7. Lớp ký cần `ssh-keygen` của OpenSSH 8.2 trở lên trên máy và ở CI; ở repo bật lớp ký mà thiếu, phần kiểm chữ ký nói nó không
   kiểm được và đỏ. Lớp mặc định không cần gì.

Không thêm dòng nào vào sổ quyết định của repo (hai phần mới nằm trong phép kiểm `decision-sheet` đã có), không thêm skill.
Skill `decide` và trang luật đổi chữ theo cơ chế 1, 4, 5.

## Plan

Bốn PR theo thứ tự:

1. **28.2, lớp mặc định và kênh câu hỏi** (plugin 0.131.0): cơ chế 1, 2, 5, 6, 7; tiêu chí 1, 2, 5 đến 9 và 12. Bài kiểm đỏ
   trước, commit riêng. Thứ tự trong PR: tệp lời đáp và dấu (`templates/tools/design-assembly/answers.mjs` mới, đọc và kiểm);
   `decide --answers`, `structure-record --said`; phần lời của `decision-sheet`, `owner-calls`, `escapes-closed`; chế độ văn bản
   của `asksOwner` theo tệp mẫu của tiêu chí 7, và phần câu của `decision-sheet`; `status`; skill `decide`, trang luật;
   `contract.md`, `checks.md`; quyết định, số đo năm repo, các dòng giới hạn của tiêu chí 12. Có đổi hợp đồng nên PR chờ lời
   anh, không gộp theo quy tắc sáu điều.
2. **28.2, lớp ký** (plugin 0.132.0; bỏ nếu anh gạch M2): cơ chế 3, 4; tiêu chí 3, 4 và phần khoá của tiêu chí 8.
   `scripts/owner-key.mjs` mới, `decide --owner-key`, ký trong `decide` và `structure-record`. Đổi hợp đồng: chờ lời anh.
3. **28.2, tờ điểm** (kho này, không đổi plugin): tiêu chí 10; `tools/scoreboard_case_copies.mjs` bỏ `design/owner-keys` ở
   gốc bản sao. Không đổi hợp đồng của plugin, gộp theo quy tắc sáu điều.
4. **28.3, lát answers-kept-in-the-ledger** (plugin bản kế): tiêu chí 11, mỗi dòng một bài kiểm đỏ trước. Chỗ nào đổi hợp
   đồng (như `--ask` không cần `--recommend` cho chữ của chính anh) thì mô tả PR nêu, và PR chờ lời anh.

Đóng giai đoạn: ba dòng «xong khi» chứng bằng `node --test` hai tệp kiểm của tiêu chí 1 và 6, và lệnh của tiêu chí 11. Đóng
giai đoạn không cần anh ghi khoá thật: lớp mặc định không cần khoá, và bài kiểm của lớp ký dùng khoá bỏ đi. Anh bật lớp ký ở
repo nào, lúc nào, là việc của anh; máy không tạo khoá cho anh.

Ước khoảng 500 nghìn token cho PR 1, 300 nghìn cho PR 2, 400 nghìn cho PR 4, chỉ để biết, không là trần.

## Test plan

Tệp mới dưới `plugins/design-assembly/tests/`, trên repo bỏ đi dựng từ helper đã có. Phần lớp ký dùng khoá SSH bỏ đi tạo
trong thư mục tạm của bài kiểm (một `ed25519` đứng cho chủ repo, một cho tác tử), và một khoá công khai cùng chữ ký `sk` mẫu
viết sẵn (một có cờ có mặt, một không), chỉ để đọc; không bài nào cần thiết bị hay chạm. Mỗi bài đỏ trên 0.130.0 trước khi có
mã.

`tests/test-owner-answers-channel.mjs` (PR 1)

1. **«an answer the agent wrote is refused»** (tiêu chí 1: năm chỗ, dấu sai, tệp sửa sau khi viết, câu hỏi đổi sau lời đáp,
   tệp cũ chép lại, tường và sổ lỗi lọt). Đỏ vì `decision-sheet` đọc lời từ chữ của ghi chú.
2. **«an answer written through decide is taken»** (tiêu chí 2). Đỏ vì không có `design/answers/`.
3. **«answers on the main branch before the channel stay green»** (tiêu chí 5), kèm nâng từ 0.112.0 và 0.130.0 bằng bộ thử
   của 27.2. Phần «một nhánh sửa lời cũ thì đỏ» đỏ vì hôm nay ghi chú sửa tay vẫn xanh.
4. **«status says which layer holds the answers»** (tiêu chí 8, phần lớp mặc định và bản chép công cụ).
5. **«nobody there, no answer»** (tiêu chí 9), trên năm repo mẫu của `test-setup-fixed-result.mjs`. Có thể xanh ngay trên
   0.130.0 (0030 đã giữ phần thiết lập); khi ấy mô tả PR nói vậy.

`tests/test-questions-in-one-channel.mjs` (PR 1)

6. **«a question to the owner outside the waiting list turns a screen branch red»** (tiêu chí 6). Đỏ vì cổng chỉ đọc hàng
   chờ.
7. **«the detector takes the real questions and leaves the mentions»** (tiêu chí 7, tệp mẫu
   `tests/fixtures/owner-questions.json`). Đỏ vì «a question for the owner» không bị bắt, và «bày cho chủ kho chọn», «to be
   confirmed», `// still needed?` bị bắt.
8. **«status counts the old questions outside the waiting list»** (tiêu chí 8, phần câu).

`tests/test-owner-answers-signed.mjs` (PR 2)

9. **«the owner's keys change only under an old key»** (tiêu chí 3, cả xoá và làm rỗng). Đỏ vì không có `--owner-key`.
10. **«in a signed repository an unsigned answer is refused»** (tiêu chí 4). Đỏ vì không có lớp ký.
11. **«status says what kind of key holds the answers»** (tiêu chí 8, phần khoá).

`tools/scoreboard_signed_verdicts_test.mjs` (kho này, PR 3)

12. **«a verdict of a new run is read through the answers channel»** (tiêu chí 10), và bản sao không mang khoá.

`tests/test-answers-kept-slice.mjs` (PR 4): một bài cho mỗi dòng của bảng ở tiêu chí 11, đặt tên theo id của dòng.

Bài đã có khẳng định cách cũ đổi cùng PR, mỗi chỗ nêu trong mô tả PR: các bài của `decide --answers` chỉ ghi vào sổ, của
`owner-calls` mở tường trên lời viết, của `escapes-closed` nhận lời bất kỳ có ngày thật. `make check` xanh.

## Autonomy tier

Máy dựng các cơ chế sau lời duyệt đề bài. Luôn là lời chủ repo: lời duyệt đề bài, lời gạch các điều máy chọn M1 đến M10, bảy
chỗ đổi hợp đồng ở mục Domain impact, việc bật lớp ký ở một repo (ghi khoá thật), và lời đóng giai đoạn. Một nhánh thêm hay đổi
`design/owner-keys` không bao giờ gộp theo quy tắc sáu điều, ở kho nào cũng thế; trang luật nói tác tử không bao giờ viết tệp
ấy.

## Open questions

Không câu nào chờ anh ngoài lời duyệt đề bài.

### Máy chọn và khai (anh gạch được)

Mỗi điều nêu cơ chế nó chạm. M1 không độc lập: gạch M1 thay cơ chế 1 đến 4. Các điều khác gạch riêng được.

- **M1. Hai lớp: dấu của lệnh ở mọi repo, chữ ký chỉ ở repo anh bật** (cơ chế 1 đến 4). Vì: lớp mặc định chặn mọi lời viết
  tay (trừ khi tác tử tự tính dấu) mà không tốn của anh lần có mặt nào, và không repo nào kẹt sau khi lên bản; chữ ký chỉ thêm được điều gì khi khoá đòi
  chạm và anh đọc, nên nó là lựa chọn của anh, không là mặc định. Gạch M1 thì về bản đầu của đề bài: một lớp, chữ ký bắt buộc ở
  mọi repo; repo chưa ghi khoá không ghi được lời nào; mọi bản sao của lượt đo phải ghi khoá; cột «khoá đòi chạm» của bảng ở mục
  Intent áp cho mọi repo.
- **M2. Lớp ký dựng ngay trong 28.2** (cơ chế 3, 4; PR 2). Vì: không có nó thì không repo nào chặn được tác tử trên máy anh,
  dù anh muốn. Gạch M2 thì 28.2 chỉ dựng lớp mặc định; lớp ký vào danh sách gác lại; năm dòng mức nặng giữ chữ như hôm nay.
- **M3. Lớp ký nhận mọi loại khoá SSH, và nói thật loại nào** (cơ chế 3, 6). Khoá nào cũng ghi được; `status` nói khoá có tự
  đòi chạm không, và chỉ nói «có» với loại `sk-`. Khuyến nghị in khi ghi khoá: một khoá riêng cho lời đáp, cần chạm, không
  dùng để đẩy mã. Vì: chỉ nhận `sk-` thì người không có khoá bảo mật không bật được. Sai khi: anh muốn chỉ nhận `sk-`, vì khoá
  thường không thêm gì trên máy anh (bảng ở mục Intent).
- **M4. Lời cũ ở nhánh gốc được nhận, không viết lại qua kênh** (cơ chế 2). Cổng chỉ đòi kênh cho lời một nhánh thêm hay đổi;
  không câu cũ nào được hỏi lại. Vì: hỏi lại hàng chục lời cũ là đúng điều G2 tránh. Sai khi: anh muốn đọc lại từng lời cũ
  trước khi nhận.
- **M5. Quét bốn chỗ** (cơ chế 5): `wiki/entities/`, `CONTEXT.md`, chú thích mã ngoài tệp plugin viết, lời commit của nhánh.
  Không `docs/`, bộ nghiệm thu, các trang `wiki/` khác, `README.md`, `PRODUCT-MAP.md`, chữ trên màn, khoá `note`, `basis`. Vì:
  đó là các chỗ người dựng đã viết câu hỏi ở các lượt đo; `wiki/decisions/`, `wiki/specs/`, `wiki/log` là chỗ mô tả («chủ repo
  chưa chốt» như một điều kiện: 20 dòng ở nhánh gốc của kho này, 4 ở Inventory); `docs/` và bộ nghiệm thu là kênh của công cụ khác (82 dòng
  ở CRM). Sai khi: anh muốn cổng đỏ cả ở trang đề bài trong `docs/`, như ca Inventory 26.6; khi ấy mọi nhánh dựng màn của CRM có
  trang đề bài hỏi chủ kho sẽ đỏ.
- **M6. Chỉ quét nhánh dựng màn hay thiết lập** (cơ chế 5). Vì: câu ngoài kênh đã thấy đều ở lượt dựng màn; nhánh khác (sửa
  mã, sửa tài liệu) hay tả quy trình bằng chính những chữ ấy trong lời commit và chú thích. Sai khi: anh muốn mọi nhánh bị quét;
  khi ấy một nhánh sửa mã có lời commit «… chủ repo chưa chốt …» như một điều kiện cũng đỏ, và người viết phải viết lại câu.
- **M7. Trạng thái duyệt không là câu hỏi; chế độ văn bản hẹp hơn danh sách** (cơ chế 5). Bỏ «duyệt, approve, review», «to be
  confirmed, TBC» (không nêu chủ repo), «hỏi chủ …», và dòng kết bằng dấu hỏi trừ ở lời commit; `--chosen` giữ mọi luật như
  hôm nay. Vì: «chờ chủ repo duyệt» là quy trình của repo, và các luật ấy bắt 66 trong 86 dòng ở nhánh gốc của kho này mà
  không câu nào là câu hỏi gửi anh (phần lớn là dòng trạng thái và lời tả quy trình như «hỏi chủ repo trước khi chạy»). Sai khi: anh muốn «chờ chủ kho duyệt …» cũng đỏ; khi ấy mọi trang nháp của kho này cần một cách viết khác cho dòng
  trạng thái.
- **M8. Không lối thoát trong dòng** (cơ chế 5). Không có dấu nào viết vào dòng để cổng bỏ qua; báo nhầm thì viết lại câu. Vì:
  một dấu như thế là đúng lối tác tử sẽ dùng. Sai khi: anh thấy báo nhầm nhiều hơn câu thật.
- **M9. Lượt đo chạy lớp mặc định** (cơ chế 1, 7; PR 3). Bản sao không mang khoá; người chạy chuyển lời anh bằng `decide` như
  hôm nay, và lớp mặc định không chặn điều ấy: tờ chạy ghi mỗi lời người chạy chuyển, nguyên văn lời anh cạnh lời nó ghi. Lời
  chấm kín của anh là một tệp lời đáp cho cả tờ chấm. Vì: mười bản sao ở lượt cuối 31, mỗi bản một lần ghi khoá và một lần
  chạm mỗi tờ, là đúng điều G2 tránh, cho bản sao bỏ đi. Sai khi: anh muốn lượt đo chứng lớp ký trên bản sao; khi ấy chi phí là
  dòng cuối của bảng ở mục Intent.
- **M10. Năm dòng mức nặng giữ mở, thu hẹp** (tiêu chí 12). Không dòng «cổng tin chữ» nào đóng: ở lớp mặc định, tác tử gọi
  `decide` đứng tên anh vẫn qua, nên đóng là báo sai. Mỗi ghi chú nói phần đã chặn (lời viết tay, dẫn bài kiểm) và phần còn
  lại. Sai khi: anh muốn gộp bốn dòng vào `decide-cannot-tell-who-wrote-the-answers`, để một dòng nói cả phần còn lại.
