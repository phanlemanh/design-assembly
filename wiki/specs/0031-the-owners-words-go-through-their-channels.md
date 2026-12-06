---
type: spec
title: Lời chủ repo đi đúng kênh — lời đáp mang chữ ký của chủ repo, câu hỏi chỉ ở hàng chờ
status: draft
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
---

# 0031 Lời chủ repo đi đúng kênh

Máy viết ngày 2026-12-06 cho mục 28.1. Bản nháp, chờ chủ repo duyệt ([tờ duyệt](../../docs/trials/stage-28-1-spec-sheet.md)).
Mục này gồm mục 24.1 của kế hoạch bản 1 («Đề bài: một kênh mang lời của chủ repo mà tác tử không viết được»).

## Intent

Giai đoạn 28 có hai việc. **Lời đáp** của chủ repo đi qua một kênh mà tác tử không viết được, và cổng từ chối mọi lời đáp
không qua kênh ấy. **Câu hỏi** gửi chủ repo chỉ có một chỗ, hàng chờ `design/waiting/`, và cổng đỏ khi một nhánh viết câu
hỏi ở chỗ khác.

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
tay anh với tay nó, trừ một thứ nó không có: **anh có mặt**. Một khoá ký chỉ ký khi anh chạm khoá bảo mật hay đặt ngón tay
lên máy thì tác tử không tự ký được.

| Cách                                                                    | Vì sao không đủ, hay vì sao chọn                                                                                                        |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Lệnh chỉ chạy khi có màn hình gõ (TTY), hay khi thiếu biến `CLAUDECODE` | tác tử giả được màn hình gõ (`script`), xoá được biến, và gõ được vào ô Terminal của anh                                                |
| Một lượt duyệt, một bình luận, hay commit trên GitHub                   | phiên dùng chính quyền của anh trên GitHub (kế hoạch bản 1 đã nói); commit tạo qua giao diện hay API đều được GitHub ký như nhau        |
| Commit git do anh ký                                                    | gộp kiểu squash làm lại commit và mất chữ ký của anh; phải cấu hình git của mỗi người ký commit                                         |
| Rào đọc chữ của lệnh (như cơ chế 5 của 0030)                            | chỉ làm chậm: `node -e` hay một tệp script vẫn lọt                                                                                      |
| **Chữ ký SSH tách rời trên từng lần đáp** (chọn)                        | chữ ký nằm trong repo, không phụ thuộc cách gộp hay cấu hình git; `ssh-keygen -Y sign`, `-Y verify` có từ OpenSSH 8.1, khoá `sk` từ 8.2 |

**Điều đề bài này hứa:** từ khi khoá của chủ repo có ở nhánh gốc, không lời đáp nào một nhánh thêm qua được cổng nếu không
mang chữ ký của khoá ấy (khoá ở nhánh gốc, không ở nhánh) trên đúng những chữ ấy, đúng câu hỏi hay dòng sổ ấy, ở đúng repo
ấy. **Điều nó không hứa:**

- Khoá ký mà không cần anh có mặt (khoá thường nằm trong `ssh-agent`, không mật khẩu) thì tác tử ký được. Khi ấy đề bài chỉ
  còn giữ điều mọi ca ở bảng trên cần: lời viết tay, hay viết ngoài lệnh, bị từ chối. `status` nói khoá của repo thuộc
  loại nào (lựa chọn máy khai M3).
- Lần ghi khoá đầu tiên: ai đưa khoá đầu lên nhánh gốc thì là chủ. Sau đó đổi khoá phải được khoá ở nhánh gốc ký.
- Commit thẳng lên nhánh gốc, không qua nhánh: như mọi tường hôm nay, không có gì để so.
- Anh chạm mà không đọc. `decide` in đúng những dòng sẽ ký ngay trước khi khoá đòi anh chạm.

Máy này có OpenSSH 10.2 và `/usr/lib/ssh-keychain.dylib` của macOS, nên một khoá kiểu `sk` giữ trong chip bảo mật của máy
là có thể. Máy chưa thử tạo khoá như thế: tạo khoá là việc của anh, và mục 28.2 thử cơ chế bằng khoá bỏ đi của bài kiểm.

### Cách làm: bảy cơ chế

1. **Kênh lời đáp** (tiêu chí 1, 2). Mỗi lần chủ repo đáp là một tệp `design/answers/<ngày>-<n>.json` với `by`, `on` và
   `entries`; mỗi entry có `where` (chỗ lời ấy đi tới: `decision:<id>`, `waiting:<id>`, `structure:<thực thể>/<việc>`,
   `escape:<ngày> <vài chữ đầu>`, `blueprint:<khoá>`), `of` (mã băm của điều được đáp: dấu `filed` của câu hỏi, hay các khoá
   của dòng sổ trừ ghi chú), `answer` (`keep`, `refuse` hay `other`) và `said`, lời anh nói, nguyên văn. Tệp có `repo`, mã
   của commit gốc đầu tiên của repo, để một lời không chép được sang repo khác. Cạnh nó là `<cùng tên>.json.sig`, chữ ký
   SSH trên đúng các byte của tệp, không gian tên `design-assembly-answer`. Tệp không bao giờ bị sửa; đáp lại là một tệp
   mới. Câu hỏi hay dòng sổ đổi sau lời đáp thì `of` không còn khớp, và lời ấy không còn là lời đáp của nó.
2. **Khoá của chủ repo** (tiêu chí 3). `design/owner-keys`, theo khuôn `allowed_signers` của OpenSSH: mỗi dòng một người
   (tên ở `by`) và khoá công khai của họ. Tệp nằm cạnh `design/` mà plugin đã dùng cho repo ấy (ở CRM: gốc workspace). Chỉ
   `decide --owner-key <tệp khoá công khai>` viết nó. Lần đầu, tệp được chính khoá ấy ký (`design/owner-keys.sig`), để
   chứng người ghi giữ khoá. Mỗi lần đổi sau đó (thêm người, thay khoá) phải được một khoá có trong bản ở nhánh gốc ký. Cổng
   chỉ kiểm chữ ký lời đáp bằng khoá ở nhánh gốc, nên một nhánh thêm hay đổi khoá không mang được lời đáp nào: ghi khoá là
   một nhánh riêng, chỉ có khoá. Lời đã có ở nhánh gốc trước khi có khoá được nhận như hôm nay, không ký lại (M4).
3. **`decide` ký** (tiêu chí 1, 2, 5). `decide --answers FILE` in các entry sẽ ký, gọi `ssh-keygen -Y sign` với khoá có
   tên ở `--by` trong `design/owner-keys`, rồi mới ghi lời vào sổ, hàng chờ, sổ lỗi lọt, sổ cấu trúc, như hôm nay. Ký không
   được (repo chưa có khoá, không có khoá ấy trên máy, anh không chạm, ký ra mà kiểm không qua) thì không ghi tệp nào, kết 2,
   và câu hỏi vẫn chờ. `structure-record --said`, lối delivery-loop đưa lời anh ở cổng phạm vi, ký y như thế.
4. **Cổng đọc lời qua kênh** (tiêu chí 1 đến 4). Phép kiểm `decision-sheet` có thêm một phần: mọi lời chủ repo mà nhánh
   thêm hay đổi, ở năm chỗ đã kể (danh sách đóng), phải khớp một entry đã ký bằng khoá ở nhánh gốc: cùng chỗ, cùng `of`,
   cùng ngày, cùng lời, cùng repo; người là người ký (sổ cấu trúc không ghi tên người). Không khớp, chữ ký sai, tệp sửa sau
   khi ký, hay ký bằng khoá không có ở nhánh gốc: đỏ, nêu chỗ ấy. Lời đã có ở nhánh gốc không đỏ. Phần này so với nhánh gốc
   như các tường hôm nay, kể cả cách chúng lấy thêm lịch sử ở bản nông của CI (`checks.md`, mục chung của `owner-calls` và
   `decision-sheet`). `owner-calls` mở tường, `escapes-closed` đóng một dòng, sổ cấu trúc nhận `decided` chỉ trên lời đã
   khớp. Repo chưa có khoá: không lời nào ghi được (cơ chế 3), và một lời chủ repo mà nhánh thêm thì đỏ.
5. **Một kênh câu hỏi** (tiêu chí 6, 7). Như 0177 đã nói: điều khó hoàn tác hay hai nguồn đã quyết mâu thuẫn thì
   `decide --ask`; điều khác thì máy tự chọn, dựng, rồi khai bằng `decide --chosen`. Phép kiểm `decision-sheet` thêm một phần
   nữa: trên các dòng nhánh thêm ở bốn chỗ (trang dưới thư mục `wiki/` ở gốc repo hay gốc nơi plugin đặt `design/`, tệp `CONTEXT.md` ở bất kỳ thư mục nào, chú thích trong tệp
   mã, lời commit của nhánh), một câu hỏi chủ repo làm cổng đỏ, nêu tệp, dòng và chữ bắt được, và nói hai lối đúng. Bộ dò là
   `asksOwner` của `waiting.mjs`, bộ mà `--chosen` đã dùng từ 0177, mở rộng theo câu thật («a question for the owner», «chủ
   kho chưa chốt») và siết lại để câu chỉ nhắc tới chủ repo không bị bắt (M7); với văn bản, nó không dùng luật «dòng kết bằng
   dấu hỏi» mà `--chosen` dùng, để `// still needed?` không đỏ. Không lối thoát nào trong dòng (M6). Dòng đã có ở nhánh gốc
   không bao giờ đỏ. Câu viết tay vào hàng chờ (ca 26.4 c, 26.8 d) đã do dấu `filed` của 0177 bắt; ở repo nhiều gói, hàng
   chờ là `design/waiting/` cạnh `design/` mà plugin dùng.
6. **`status` nói thật** (tiêu chí 8). Thêm ba dòng: `owner key:` (dấu vân tay và loại khoá; với khoá `sk-`, «every
   answer was signed with a touch» khi mọi chữ ký lời đáp mang cờ có mặt (user presence) mà chữ ký `sk` ghi kèm, và cổng đỏ
   khi một chữ ký `sk` thiếu cờ ấy; với khoá khác, «the plugin cannot tell whether the key asks for a touch»); `answers:`
   (số lần đáp đã ký, số lời ở nhánh gốc từ trước khi có khoá, số lời không khớp); `questions outside the waiting list:` (số
   dòng ở bốn chỗ trên nhánh gốc mà bộ dò bắt, không đỏ, kèm câu «pull requests and conversations are not read»).
7. **Không người thì không lời đáp** (tiêu chí 9). Thiết lập không người, người dựng màn, lượt chạy không người: không có ai
   chạm, nên không lời nào ghi được; câu hỏi chờ ở hàng chờ. `init` không bao giờ viết `design/owner-keys` hay
   `design/answers/`.

Tờ điểm của kho này (`tools/scoreboard*.mjs`) đọc lời chấm kín M2 của một lượt đo mới qua cùng kênh: lời chấm của anh là
một tệp lời đáp ký một lần cho cả tờ chấm (tiêu chí 10). Đây là công cụ của kho này, không là hợp đồng của plugin.

### Các repo của bộ ca

Bộ ca bản 1 (`docs/scoreboard/cases/v1.json`) và một repo mới, với bộ dò hôm nay trên bốn chỗ của cơ chế 5, đọc ở HEAD của
từng repo, chỉ đọc:

| Repo                         | Tuyến                | Câu bộ dò bắt hôm nay ở bốn chỗ                                                                                                                                                                                                          | Khi lên bản mới                                                        |
| ---------------------------- | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| ứng dụng mẫu (ca a, b, e)    | new                  | 0 (`src/`)                                                                                                                                                                                                                               | chưa có khoá; lời đáp mới chờ anh ghi khoá                             |
| CRM (ca c)                   | adopt, gốc workspace | 0. Ngoài bốn chỗ có 82 dòng «chờ chủ kho quyết», «hỏi chủ kho»: 54 ở thư mục của bộ nghiệm thu (`_acceptance/`, `.acceptance-runs/`), 26 ở `docs/`, 2 ở thư mục skill; kênh của công cụ khác, không quét                                 | lời đã có ở nhánh gốc không đỏ; không câu cũ nào đỏ                    |
| Inventory (ca d)             | upgrade từ 0.112.0   | 4 ở `wiki/`: ba câu chờ thật («còn chờ chủ kho duyệt», và «chờ chủ kho xác nhận» ở hai trang nhật ký), một câu nhắc quy trình («bày cho chủ kho chọn»: bỏ dấu thì «cho» đọc như «chờ»). Ngoài bốn chỗ: 54 dòng, phần lớn ở bộ nghiệm thu | không đỏ; `status` nêu ba câu cũ; 28.2 siết để câu thứ tư không bị bắt |
| floorplanstudio (ca f, 31.1) | new hay adopt        | 0                                                                                                                                                                                                                                        | như ứng dụng mẫu                                                       |

Ở CRM và Inventory, «chủ kho» là chủ repo («kho» là kho mã), và các trang đề bài của chính họ hỏi chủ kho bằng chữ: đó là
cách làm của công cụ khác trong repo ấy, nên cơ chế 5 không quét `docs/` hay thư mục của bộ nghiệm thu (M5).

### Ngoài phạm vi

- Mô tả PR và cuộc trò chuyện: cổng không đọc được; `status` nói thẳng điều ấy.
- Lời của một họ sản phẩm: dấu `inherited from`, `changed from`, `kept against the family core … (by <tên> on <ngày>)` ở ghi
  chú, và `accepted.by`, `accepted.on` của lõi. Họ sản phẩm đang đóng băng theo đường hướng; các dấu ấy đọc như hôm nay,
  không ký, và một dấu viết tay vẫn qua. Dòng `decide-cannot-tell-who-wrote-the-answers` nêu điều ấy (M9).
- Chứng khoá đầu tiên là của chủ repo thật, chứng khoá cần anh có mặt khi loại khoá không nói (khoá trong 1Password, chip
  của máy không qua `sk`), và lời commit thẳng lên nhánh gốc: không làm được trên một máy; còn ở dòng giới hạn mức nặng
  (M9).
- Đổi định nghĩa M3, M4 của tờ điểm theo kênh mới: lượt đo cuối 31.

## Charter fit

- **G2, chủ repo chỉ xuất hiện ở quyết định thật của mình:** câu hỏi chỉ ở một chỗ, nên câu không phải của anh (bốn câu
  «sai nếu tính» của lượt 26.8) bị cổng chặn trước khi tới anh; lời đứng tên anh chỉ có khi chính anh ký. Đối trọng (K1, C4):
  đề bài thêm một lần chạm cho mỗi tờ anh đáp, và một lần ghi khoá cho mỗi repo; không thêm câu nào.
- **G3, điều đã quyết được tuân thủ tuyệt đối:** «đã quyết» nay nghĩa là có chữ ký của anh; một quyết định giả không còn
  mở được tường.
- **Nguyên tắc:** người quyết, máy kiểm (N1) — điều dễ đổi lại máy tự chọn rồi khai, cổng đỏ khi nó thành câu hỏi ở chỗ
  khác; lệnh kiểm là phương tiện (N3) — bốn dòng mức nặng đóng vì cổng thôi tin chữ, không vì thêm lời dặn; một ngồi (N7) —
  một lần chạm cho cả tờ; cố vấn dẫn, chủ repo chọn bằng mắt (N9) — tờ vẫn có khuyến nghị và hình như hôm nay, chữ ký chỉ là
  cách lời anh đi vào sổ.
- **Điều kiện «repo nào cũng cài được»:** không đỏ khi lên bản mới (lời cũ ở nhánh gốc, câu cũ ở nhánh gốc); không cần
  GitHub; cần `ssh-keygen` của OpenSSH 8.2 trở lên, có sẵn trên macOS, trên máy CI Ubuntu và trong git cho Windows.

## Acceptance criteria

1. **Lời do tác tử viết bị từ chối** (dòng «xong khi» một). Trên repo mẫu có `design/owner-keys` với một khoá bỏ đi của bài
   kiểm: (a) `decide --answers` khi khoá có tên ở `--by` không ký được kết 2, không ghi tệp nào, câu hỏi vẫn chờ; (b) một
   nhánh viết tay `answered by <tên> on <ngày>: «…»` vào ghi chú một dòng sổ quyết định, `answer`/`by`/`on` vào một tệp hàng
   chờ, `accepted:<ngày> «…»` vào sổ lỗi lọt, `decided` vào sổ cấu trúc, `answered` vào bản thiết kế, mỗi thứ không có entry
   đã ký: `decision-sheet` đỏ, nêu đúng chỗ; (c) một tệp lời đáp đã ký rồi bị sửa một chữ: đỏ; (d) một tệp ký bằng khoá không
   có ở nhánh gốc, hay bằng một khoá mà chính nhánh ấy thêm vào `design/owner-keys`: đỏ; (e) một lời đã ký cho câu hỏi hay
   dòng sổ mà nhánh đổi sau đó, hay chép từ một repo khác: đỏ; (f) `owner-calls` không mở tường và `escapes-closed` không
   đóng dòng trên các lời ở (b).
2. **Lời thật qua được.** Cùng repo, `decide --answers` ký bằng khoá có tên: tệp lời đáp và chữ ký được ghi, lời vào đúng
   chỗ như hôm nay, `decision-sheet`, `owner-calls`, `escapes-closed` xanh; `structure-record --said` cũng thế.
3. **Khoá đổi chỉ bằng khoá cũ.** Nhánh thêm một khoá vào `design/owner-keys` mà chữ ký mới không do khoá của bản ở nhánh
   gốc: đỏ. Khoá cũ ký: xanh. Lần ghi đầu: chữ ký của chính khoá ấy, và nhánh ấy không mang lời đáp nào.
4. **Lời cũ không bị hỏi lại, không đỏ.** Ghi khoá trên repo đã có lời chủ repo ở nhánh gốc: cổng xanh, không câu nào được
   hỏi lại; một nhánh sửa một lời cũ sau đó: đỏ. Lên bản mới từ 0.112.0 (như Inventory) và từ 0.130.0, chưa ghi khoá: cổng
   xanh với mọi lời đã có.
5. **Repo chưa có khoá.** `decide --answers` kết 2, không ghi gì, in lệnh ghi khoá; một lời chủ repo nhánh thêm: đỏ.
6. **Câu ngoài kênh làm cổng đỏ** (dòng «xong khi» hai). Trên một nhánh: một dòng «… is a question for the owner once
   actions are added» thêm vào `wiki/entities/customer.md`; «chủ kho chưa chốt» thêm vào `CONTEXT.md`; `// TODO: ask the repo
owner which …` thêm vào một tệp `.tsx`; «Chiến dịch Đã kết thúc có mở lại được không, chờ chủ kho quyết» trong lời một
   commit của nhánh: mỗi thứ làm `decision-sheet` đỏ, nêu tệp và dòng (hay commit). Cùng câu qua `decide --ask`: xanh. Cùng
   câu ở `docs/` hay `_acceptance/`: không quét. Cùng câu đã có ở nhánh gốc: không đỏ.
7. **Bộ dò bắt câu thật, không bắt câu nhắc.** Một tệp mẫu của bài kiểm giữ nguyên văn mọi câu ngoài kênh của bảng ở mục
   Intent (bắt cả) và các câu chỉ nhắc tới chủ repo thấy ở bốn repo (không bắt cái nào), trong đó «bày cho chủ kho chọn»,
   «chủ kho chốt 20/10», «the deal owner should approve». Quyết định của 28.2 ghi số dòng bộ dò bắt ở bốn chỗ trên HEAD của
   bốn repo, như bảng ở mục Intent.
8. **`status` nói thật.** Ba dòng của cơ chế 6 và khoá tương ứng ở `--json`. Trên khoá `ed25519` dòng `owner key:` nói plugin
   không biết khoá có đòi chạm không; trên chữ ký mẫu của một khoá `ed25519-sk` (viết sẵn trong bài kiểm) nó đọc cờ có mặt,
   và một chữ ký `sk` thiếu cờ ấy làm cổng đỏ.
9. **Không người thì không lời.** Thiết lập không người trên năm repo mẫu của 0030 và một lượt dựng màn mẫu không ghi tệp nào
   dưới `design/answers/` hay `design/owner-keys`; mọi câu hỏi ở `design/waiting/`.
10. **Tờ điểm đọc lời chấm qua kênh.** `make scoreboard-check` đỏ trên một lượt đo bản mới có lời chấm M2 không khớp một tệp
    lời đáp đã ký, xanh khi khớp; lượt đo đã có giữ như cũ.
11. **Lát answers-kept-in-the-ledger** (dòng «xong khi» ba). Không dòng nào trong mười hai dòng báo sai dưới đây còn
    `status: open` ở `plugins/design-assembly/references/limits.json`; mỗi dòng đóng có `closed_by` nêu mục, bản plugin và
    bài kiểm đỏ trước. Đếm theo danh sách id cố định, vì đóng một dòng thì bỏ khoá `slice` của nó, cộng mọi dòng báo sai còn
    mang khoá lát (một dòng mới mở trong 28.2 hay 28.3):

    `python3 -I -c 'import json;ids={"guide-skips-record-question","decide-exceptions-not-read","decide-answer-kept-in-the-note","decide-guide-rewrites-an-answered-row","decide-records-a-refusal-and-changes-nothing","decide-hard-to-undo-by-layer-or-by-word","status-blind-outside-ledgers-and-waiting-list","brief-any-answer-settles-a-slot","decide-item-refusal-misnames-the-cause","decide-lists-inherited-answers-as-refused","decide-ask-says-red-on-the-main-branch","decide-ask-needs-a-recommendation-for-the-owners-words"};L=json.load(open("plugins/design-assembly/references/limits.json"))["limits"];print(sorted(r["id"] for r in L if r["status"]=="open" and (r["id"] in ids or (r.get("slice")=="answers-kept-in-the-ledger" and r["kind"]=="wrong-signal"))))'`
    in `[]`.

12. **Bốn dòng mức nặng đóng, một dòng thu hẹp.** `owner-calls-trusts-a-written-answer`, `decision-sheet-trusts-the-note`,
    `escapes-acceptance-trusts-written-words`, `new-kind-decided-at-gate-trusts-written-words` đóng, mỗi dòng dẫn bài kiểm của
    tiêu chí 1 cho chỗ của nó. `decide-cannot-tell-who-wrote-the-answers` vẫn mở, mức nặng, `plan: keep`, ghi chú thu hẹp về
    điều đề bài không hứa (M9). `filed-mark-is-no-signature` không đổi: đề bài ký lời đáp, không ký câu hỏi.

### Lát answers-kept-in-the-ledger

Kế hoạch ghi «23 dòng, 12 dòng báo sai» theo lần xếp loại của giai đoạn 19. Hôm nay còn 22 dòng mang khoá
`answers-kept-in-the-ledger`: dòng thứ 23, `person-calls-have-no-recommendation`, đã đóng ngày 2026-12-04 theo đề bài 0028.
Mười hai dòng báo sai (`kind: wrong-signal`) còn mở cả. «Không còn dòng báo sai nào mở» là tiêu chí 11. Mỗi dòng đóng bằng
sửa, có bài kiểm đỏ trước; không dòng nào đóng bằng «giữ», vì giữ cần lời anh.

| Dòng báo sai                                             | Đóng bằng                                                                                         |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `decide-answer-kept-in-the-note`                         | người, ngày, lời nằm ở khoá của tệp lời đáp đã ký; ghi chú chỉ là bản chép, cổng so (cơ chế 1, 4) |
| `decide-guide-rewrites-an-answered-row`                  | hướng dẫn không viết lại dòng có lời đã ký                                                        |
| `decide-records-a-refusal-and-changes-nothing`           | lời bác bỏ dòng khỏi số được đếm là giữ; `status` nêu giá trị bị bác còn nằm đâu                  |
| `decide-exceptions-not-read`                             | một lệch xin làm ngoại lệ lên tờ; ngoại lệ chỉ có với lời đã ký                                   |
| `guide-skips-record-question`                            | hướng dẫn khai cách mở một bản ghi trên danh sách điều máy chọn, thay vì ghi «đề xuất» lặng lẽ    |
| `decide-hard-to-undo-by-layer-or-by-word`                | dấu «khó hoàn tác» theo danh sách đóng của `waiting.mjs` cho cả dòng sổ, không theo tầng          |
| `status-blind-outside-ledgers-and-waiting-list`          | `status` đếm câu ở bốn chỗ và nói nó không đọc PR, cuộc trò chuyện (cơ chế 6)                     |
| `brief-any-answer-settles-a-slot`                        | lời bác không chữ không lấp ô; «ghi sổ trước» lấp ô khi sổ đã ghi                                 |
| `decide-item-refusal-misnames-the-cause`                 | lời từ chối nêu đúng tên ô không có                                                               |
| `decide-lists-inherited-answers-as-refused`              | dòng thừa từ lõi được kê là thừa từ lõi, không là bị bác                                          |
| `decide-ask-says-red-on-the-main-branch`                 | lời của `--ask` nói đúng nơi cổng giữ: nhánh, hay việc chưa commit trên nhánh gốc                 |
| `decide-ask-needs-a-recommendation-for-the-owners-words` | câu mà lời đáp là chữ của chính anh (chữ trong logo) không cần và không in khuyến nghị            |

Mười dòng còn lại của lát (không phải báo sai) giữ khoá lát; dòng nào cơ chế 1 đến 4 đóng được thì đóng cùng PR, như
`color-role-answer-written-by-hand` và `guide-review-answers-outside-the-sheet`.

## Domain impact

Không đổi `ontology/` của kho này: lời đáp, khoá, hàng chờ là khái niệm của plugin. Hợp đồng của plugin
(`references/contract.md`, `references/checks.md`) đổi ở bảy chỗ, đều cần chủ repo duyệt cùng đề bài:

1. Thư mục mới `design/answers/`: một tệp mỗi lần đáp (`repo`, `by`, `on`, `entries` với `where`, `of`, `answer`, `said`),
   chữ ký `.json.sig` cạnh nó, không gian tên `design-assembly-answer`. Một mục «Not a ledger: the owner's answers» ở
   `contract.md`.
2. Tệp mới `design/owner-keys` (khuôn `allowed_signers`) và chữ ký `design/owner-keys.sig`; chỉ `decide --owner-key` viết.
3. `decide`: `--answers` ký và từ chối khi không ký được (hôm nay nó ghi với bất kỳ `--by` nào); `--by` phải là một tên có
   trong `design/owner-keys`; cờ mới `--owner-key FILE`.
4. Phép kiểm `decision-sheet` thêm hai phần (lời chủ repo khớp lời đã ký; câu hỏi chủ repo ngoài hàng chờ trên dòng nhánh
   thêm), và `owner-calls`, `escapes-closed`, sổ cấu trúc chỉ đọc lời đã khớp. Câu «That the words are the owner's own is
   not checked: an agent never writes them» của `checks.md` đổi thành điều được kiểm.
5. Lối nối `structure-record --said` (bản 2, lối delivery-loop gọi) ký lời anh và kết 2 khi không ký được: lối nối lên bản 3.
   Bộ nghiệm thu delivery-loop phải biết điều ấy; mô tả PR nêu nó như một việc của ranh giới ba kho.
6. `status` có ba dòng mới và ba khoá mới ở `--json`.
7. Cổng cần `ssh-keygen` của OpenSSH 8.2 trở lên trên máy và ở CI; thiếu thì phần kiểm lời nói nó không kiểm được và đỏ.

Không thêm dòng nào vào sổ quyết định của repo (hai phần mới nằm trong phép kiểm `decision-sheet` đã có), không thêm skill.
Skill `decide` và trang luật đổi chữ theo cơ chế 3, 5.

## Plan

Ba PR theo thứ tự:

1. **28.2, hai kênh** (plugin 0.131.0): cơ chế 1 đến 7, tiêu chí 1 đến 9 và 12. Bài kiểm đỏ trước, commit riêng. Thứ tự
   trong PR: khoá và chữ ký (`templates/tools/design-assembly/answers.mjs` mới, đọc và kiểm; `scripts/owner-key.mjs` mới);
   `decide --answers` ký, `decide --owner-key`, `structure-record --said`; phần lời của `decision-sheet`, `owner-calls`,
   `escapes-closed`; bộ dò câu (`asksOwner` mở rộng và siết theo tệp mẫu của tiêu chí 7) và phần câu của `decision-sheet`;
   `status`; skill `decide`, trang luật; `contract.md`, `checks.md`; quyết định, đo bộ dò trên bốn repo, các dòng giới hạn
   của tiêu chí 12. Có đổi hợp đồng nên PR chờ lời anh, không gộp theo quy tắc sáu điều.
2. **28.2, tờ điểm** (kho này, không đổi plugin): tiêu chí 10. Không đổi hợp đồng của plugin, gộp theo quy tắc sáu điều.
3. **28.3, lát answers-kept-in-the-ledger** (plugin 0.132.0): tiêu chí 11, mỗi dòng một bài kiểm đỏ trước. Chỗ nào đổi hợp
   đồng (như `--ask` không cần `--recommend` cho chữ của chính anh) thì mô tả PR nêu, và PR chờ lời anh.

Đóng giai đoạn: ba dòng «xong khi» chứng bằng `node --test` hai tệp kiểm của tiêu chí 1 và 6, và lệnh của tiêu chí 11. Đóng
giai đoạn không cần anh ghi khoá thật: bài kiểm dùng khoá bỏ đi. Lần đầu anh đáp một tờ sau 0.131.0 ở repo nào, lệnh in cách
ghi khoá; anh tự làm việc ấy, máy không tạo khoá cho anh.

Ước khoảng 600 nghìn token cho PR 1, 400 nghìn cho PR 3, chỉ để biết, không là trần.

## Test plan

Tệp mới dưới `plugins/design-assembly/tests/`, trên repo bỏ đi dựng từ helper đã có, với khoá SSH bỏ đi tạo trong thư mục
tạm của bài kiểm (một `ed25519` đứng cho chủ repo, một cho tác tử). Phần khoá `sk` dùng một khoá công khai và chữ ký mẫu
viết sẵn (một có cờ có mặt, một không), chỉ để đọc; không bài nào cần thiết bị hay chạm. Mỗi bài đỏ trên 0.130.0 trước khi có
mã.

`tests/test-owner-answers-signed.mjs`

1. **«an answer the agent wrote is refused»** (tiêu chí 1: năm chỗ, ký sai khoá, khoá do chính nhánh thêm, sửa sau khi ký,
   câu hỏi đổi sau lời đáp, lời chép từ repo khác, tường và sổ lỗi lọt). Đỏ vì `decision-sheet` đọc lời từ chữ của ghi chú,
   và `decide --answers` ghi với bất kỳ `--by` nào.
2. **«an answer the owner signed is taken»** (tiêu chí 2). Đỏ vì không có `design/answers/`.
3. **«the owner's keys change only under an old key»** (tiêu chí 3). Đỏ vì không có `--owner-key`.
4. **«answers on the main branch before the key stay green»** (tiêu chí 4), kèm nâng từ 0.112.0 và 0.130.0 bằng bộ thử
   của 27.2. Đỏ vì không có phần kiểm lời nào để so; phần «một nhánh sửa lời cũ thì đỏ» đỏ vì hôm nay ghi chú sửa tay vẫn
   xanh.
5. **«without a key no answer is written»** (tiêu chí 5). Đỏ vì hôm nay nó ghi.
6. **«status says what kind of key holds the answers»** (tiêu chí 8, phần khoá và lời).
7. **«nobody there, no answer»** (tiêu chí 9), trên năm repo mẫu của `test-setup-fixed-result.mjs`. Có thể xanh ngay trên
   0.130.0 (0030 đã giữ phần thiết lập); khi ấy mô tả PR nói vậy.

`tests/test-questions-in-one-channel.mjs`

8. **«a question to the owner outside the waiting list turns the gate red»** (tiêu chí 6, bốn chỗ, hàng chờ xanh, `docs/` và
   `_acceptance/` không quét, dòng ở nhánh gốc không đỏ). Đỏ vì cổng chỉ đọc hàng chờ.
9. **«the detector takes the real questions and leaves the mentions»** (tiêu chí 7, tệp mẫu
   `tests/fixtures/owner-questions.json`, có cả `// still needed?`). Đỏ vì «a question for the owner» và «chủ kho chưa chốt»
   không bị bắt, và «bày cho chủ kho chọn» bị bắt.
10. **«status counts the old questions outside the waiting list»** (tiêu chí 8, phần câu).

`tools/scoreboard_signed_verdicts_test.mjs` (kho này)

11. **«a verdict of a new run is read through a signed answer»** (tiêu chí 10).

`tests/test-answers-kept-slice.mjs` (28.3): một bài cho mỗi dòng của bảng ở tiêu chí 11, đặt tên theo id của dòng.

Bài đã có khẳng định cách cũ đổi cùng PR, mỗi chỗ nêu trong mô tả PR: các bài của `decide --answers` ghi với `--by` tự do, của
`owner-calls` mở tường trên lời viết, của `escapes-closed` nhận lời bất kỳ có ngày thật. `make check` xanh.

## Autonomy tier

Máy dựng cả bảy cơ chế sau lời duyệt đề bài. Luôn là lời chủ repo: lời duyệt đề bài, lời gạch các điều máy chọn M1 đến M9,
bảy chỗ đổi hợp đồng ở mục Domain impact, việc ghi khoá thật của anh, và lời đóng giai đoạn. Một nhánh thêm hay đổi
`design/owner-keys` không bao giờ gộp theo quy tắc sáu điều, ở kho nào cũng thế; trang luật nói tác tử không bao giờ viết
tệp ấy.

## Open questions

Không câu nào chờ anh ngoài lời duyệt đề bài.

### Máy chọn và khai (anh gạch được)

- **M1. Chữ ký SSH tách rời trên từng lần đáp, không commit có chữ ký.** Vì: chữ ký không mất khi GitHub gộp kiểu squash,
  không phụ thuộc cách anh cấu hình git, và ký đúng từng lời, không cả một commit. Sai khi: anh muốn lời đáp chỉ là commit
  anh ký; khi ấy PR có lời đáp không gộp kiểu squash.
- **M2. Không khoá thì không ghi lời.** Repo chưa ghi khoá thì `decide --answers` không ghi gì và in cách ghi khoá. Vì: một
  kênh có lối thứ hai không ký thì tác tử đi lối ấy. Sai khi: anh muốn repo của người khác vẫn ghi lời như hôm nay cho tới
  khi họ ghi khoá; khi ấy lời không ký mang nhãn «chưa ký» và cổng chỉ giữ ở repo có khoá.
- **M3. Nhận mọi loại khoá SSH, và nói thật loại nào.** Khoá nào cũng ghi được; `status` nói khoá có tự đòi chạm không, và
  chỉ nói «có» với loại `sk-`. Khuyến nghị in khi ghi khoá: một khoá riêng cho lời đáp, cần chạm, không dùng để đẩy mã (để
  một lần chạm cho việc đẩy mã không ký nhầm một lời). Vì: chỉ nhận `sk-` thì người không có khoá bảo mật không dùng được.
  Sai khi: anh muốn chỉ nhận khoá `sk-`.
- **M4. Lời cũ ở nhánh gốc được nhận, không ký lại.** Cổng chỉ đòi chữ ký cho lời một nhánh thêm hay đổi; không câu cũ nào
  được hỏi lại. Vì: hỏi lại hàng chục lời cũ là đúng điều G2 tránh, và một danh sách lời cũ ký một lần có thể kèm cả lời
  giả của nhánh đang ghi khoá. Sai khi: anh muốn đọc lại từng lời cũ trước khi nhận.
- **M5. Quét đúng bốn chỗ.** Trang dưới thư mục `wiki/` ở gốc repo, `CONTEXT.md`, chú thích mã, lời commit của nhánh; chỉ dòng nhánh thêm;
  không quét `docs/`, thư mục của bộ nghiệm thu, mô tả PR. Vì: đó là bốn chỗ người dựng đã viết ở các lượt đo, và ở CRM,
  Inventory, `docs/` và bộ nghiệm thu là kênh hỏi của công cụ khác (82 dòng ở CRM). Sai khi: anh muốn cổng đỏ cả với câu
  hỏi ở trang đề bài trong `docs/`, như ca Inventory 26.6; khi ấy mọi nhánh của CRM có trang đề bài hỏi chủ kho sẽ đỏ.
- **M6. Không lối thoát trong dòng.** Không có dấu nào viết vào dòng để cổng bỏ qua; báo nhầm thì viết lại câu. Vì: một dấu
  như thế là đúng lối tác tử sẽ dùng. Sai khi: anh thấy báo nhầm nhiều hơn câu thật.
- **M7. Một bộ dò cho danh sách và cho văn bản.** `asksOwner` của 0177, mở rộng và siết theo tệp mẫu của tiêu chí 7; «chủ
  repo», «chủ kho», «repository owner», «owner of the repo»; «owner» một mình chỉ khi đi sau «a question for the». Vì: một
  chỗ cho một luật. Sai khi: repo của anh gọi chủ repo bằng tên khác; 28.2 đo trên bốn repo trước khi dựng.
- **M8. Lượt đo và tờ điểm.** Lượt chạy không người không có lời đáp nào. Lượt có người: người chạy chuyển lời anh bằng
  `decide`, và khoá đòi anh chạm một lần cho mỗi tờ ở mỗi bản sao. Lời chấm kín của anh ký một lần cho cả tờ chấm. Vì: lời
  người chạy tự hiểu rồi ghi `--by owner` (26.4, 26.6, 26.7) là đúng điều đề bài chặn. Sai khi: anh muốn người chạy được
  chuyển lời thay anh ở bản sao bỏ đi; khi ấy bản sao của lượt đo mang khoá của người chạy, và tờ chạy nói vậy.
- **M9. Bốn dòng mức nặng đóng, dòng thứ năm giữ phần còn lại.** Bốn dòng «cổng tin chữ» đóng vì cổng nay kiểm chữ ký.
  `decide-cannot-tell-who-wrote-the-answers` vẫn mở, mức nặng, `plan: keep`, ghi chú thu hẹp: khoá không đòi anh có mặt thì
  tác tử ký được; khoá đầu tiên ai đưa lên nhánh gốc cũng được; lời commit thẳng lên nhánh gốc không qua so sánh; anh chạm
  mà không đọc thì lời vẫn qua; dấu của một họ sản phẩm không ký. Vì: những điều ấy không sửa được trên một máy, và hạ mức
  của một rủi ro chưa đổi là báo sai. Sai khi: anh muốn cả năm dòng giữ mở tới khi mọi khoá đều chứng được anh có mặt.
