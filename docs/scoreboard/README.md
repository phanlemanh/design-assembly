# Tờ điểm

Hệ đo của [đề bài 0022](../../wiki/specs/0022-the-scoreboard-does-the-plugin-stop-the-guessing.md): plugin có thật giúp
Claude Code bớt đoán khi dựng màn, và giúp chủ repo nhận màn mà không phải sửa, hay không. Hệ đo sống ở kho này; không
phép kiểm nào của nó vào cổng của một repo dùng plugin.

| Tệp                 | Là gì                                                                                                                                                                                                             |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `definition.json`   | Bản 4: bốn chỉ số then chốt (M2 và M4 là hai số chính), ba thước nhất quán đếm theo ca (D1, D2, D3), độ lệch, ba chỉ số chẩn đoán và hai thước canh; mỗi thứ một danh sách đóng của thứ được đếm, và các ô nó ghi |
| `thresholds.json`   | Bản 5: chín ngưỡng, mỗi ngưỡng «proposed» (số của máy) hay «settled» (lời chủ repo nguyên văn, ngày, câu hỏi), và phạm vi của câu 7a; các ngưỡng đã thay nguyên vẹn ở `superseded`                                |
| `tasks/v1.json`     | Bộ đề bản 1: ba màn (danh sách, tạo mới, sửa) trên đối tượng mẫu Item, cùng chữ cho hai nhánh, và cách chuẩn bị hai bản sao                                                                                       |
| `tasks/v2.json`     | Bộ đề bản 2, cho lượt đo mốc 26.4: mỗi ca của bộ ca hai màn cùng loại (câu 6a), cùng chữ cho hai nhánh, và cách dựng hai bản sao của mỗi ca (`copies`)                                                            |
| `cases/v1.json`     | Bộ ca của giai đoạn 26: năm repo (ba repo bỏ đi, CRM và Inventory chỉ đọc), mỗi ca một giá trị trên sáu trục, cùng các khoảng chưa phủ; `make cases-check` (`tools/cases.mjs`) giữ hình và đếm cặp giá trị đã phủ |
| `blind-verdicts.md` | Cách dựng, đo, niêm phong nhãn, chấm kín và mở nhãn; hình của tệp lượt đo `runs/<id>.json`                                                                                                                        |
| `versions.json`     | Dấu (sha256 của nội dung) của từng số bản của định nghĩa, ngưỡng và bộ đề                                                                                                                                         |

Luật, giữ bởi `make scoreboard-check` (`tools/scoreboard.mjs`, bài kiểm `tools/scoreboard_test.mjs` và `tools/scoreboard_rules_test.mjs`):

- Đổi định nghĩa hay ngưỡng mà không lên số bản và ghi dấu mới vào `versions.json` thì đỏ.
- Ngưỡng «proposed» không phán: lượt đo in «chưa chốt» cạnh nó, không in sống hay chết.
- Ngưỡng «settled» phải có lời chủ repo nguyên văn, ngày và câu hỏi lời ấy đáp. Máy không viết lời ấy.
- Ngưỡng đã được dùng để phán một lượt đo thì không sửa tại chỗ: bản cũ sang `superseded` kèm ngày và lý do.

## Bản sao và cách đo bản 2, bản 3

`tools/scoreboard_copies.mjs`, gọi qua `tools/scoreboard_run.mjs` (`--prepare`, `--snapshot`, `--remove`), dựng hai bản sao
của một lượt đo trong hai thư mục tên trung tính ngay dưới `~/dev/`, chụp sổ lúc mỗi bản dựng bắt đầu, và chép các câu người
dựng hỏi vào hồ sơ lượt đo, rồi in lệnh xoá bản sao cho chủ repo chạy: máy không tự xoá dưới `~/dev`. Lượt đo ghi `"method_version": 2` thì `make scoreboard-check` giữ thêm: chấm
từng màn có «cả hai» và «không cái nào», số M1 xong và được niêm cùng nhãn, và trường `asked`. Lượt đo ghi
`"method_version": 3` đo theo định nghĩa bản 3 và giữ thêm: các ô của định nghĩa bản 3, độ lệch trước và sau khi gạch được
niêm cùng nhãn, và lời mức repo ở `repository_words`. Cách làm từng bước: [blind-verdicts.md](blind-verdicts.md).

Lượt đo trên bộ ca (bộ đề bản 2, `tools/scoreboard_case_copies.mjs` và `tools/scoreboard_case_run.mjs`, bài kiểm
`tools/scoreboard_case_copies_test.mjs` và `tools/scoreboard_case_run_test.mjs`): `--prepare`, `--snapshot` và `--remove`
nhận `--case <ca>`, và dựng, chụp hay gỡ đúng hai bản sao của ca ấy, hồ sơ ở `<ghi chú>/case-<ca>/copies.json`. Ca sàn lát
một sàn bằng repo-setup rồi chép sang bản kia; ca repo thật `git clone --local` rồi gỡ remote, repo thật chỉ được đọc; dòng
giấy phép vào `.env` của bản sao khi git bỏ qua tệp ấy, không in, không ghi vào hồ sơ. Clone đứng ở commit ghim trong bộ
đề. Mỗi bản sao mang dấu của lượt trong `.git/config`; `--remove` chỉ đưa lệnh xoá cho bản sao mang đúng dấu ấy, không cho một liên
kết, và không ghi câu hỏi nào mang giá trị của `.env`. `--builder --case <ca> --screen <màn>` in lệnh của người dựng hai
nhánh: cùng mô hình, cờ và tệp settings cấm đọc `.env`, tắt plugin của bản sao; plugin của nhánh P, tệp settings và danh
sách lõi rỗng nằm ở `<ghi chú>-plugin`. Ở cách đo 3, D1 đến D3 và số máy đếm của mỗi ca được niêm phong cùng nhãn.
`--prompt`, `--labels` và `--question`
nhận `--version 2` (và `--case`); không có `--version 2` thì `--labels` từ chối màn của ca; `--labels judged` bốc nhãn cho tám màn của bốn ca có người quyết. Tệp lượt đo của bộ đề bản 2
giữ thêm, cho mỗi nhánh của mỗi ca, bảy dòng của `audit --parts` trước và sau (`parts`) và thiết lập của nhánh P (`setup`, C4
của đường hướng); màn của ca không người quyết không có ô nào được đo, không lời chấm, không nhãn (câu 7a); `k2` cộng số màn
được nhận ngay trên các ca có người quyết (câu 5a). Tờ chạy: [stage-26-4-baseline-sheet.md](../trials/stage-26-4-baseline-sheet.md).

Vệ sinh lượt chạy (mục 26.6): mỗi bản sao lát sàn có cổng riêng cho phép kiểm trình duyệt (`playwright.config.ts` của sàn
đổi 4173 thành một cổng từ 41730 trở lên, ghi ở `port` của `copies.json`, không cổng nào hai lần trong một hồ sơ), để bản
sao của nhiều ca chạy cổng cùng lúc; tệp settings của người dựng cấm `pkill` và `killall`, vì người dựng của bản sao khác
chạy cùng máy; luật Bash chỉ khớp phần đầu của lệnh, nên chúng hẹp cửa chứ không đóng hẳn (`sh -c "pkill …"` lọt). Bản sao là thư mục Claude Code chưa tin, nên nó bỏ qua `permissions.allow` trong `.claude/settings.json` của
bản sao: tin một thư mục là câu chủ repo trả lời hộp hỏi tin của Claude Code, giữ ở `~/.claude.json` của anh, và công cụ
không trả lời thay. Người dựng không cần điều ấy: `--allowedTools` cho đủ công cụ, danh sách cấm đến từ `--settings`.
`--snapshot` chụp thêm các nguồn ghim (`design/sources/*.json`) và sổ quyết định, để `m1` gạch được luật L3 trên bản chụp.

Bản plugin cũ (mục 26.8, [quyết định 0178](../../wiki/decisions/0178-builders-are-kept-off-stale-plugins-by-command-text.md)):
tệp settings của người dựng cấm cả kho plugin của Claude Code (`Read(~/.claude/plugins/**)`, và mọi lệnh Bash có chữ
`.claude/plugins`), mọi bản check-out của lab (bản chính và từng worktree theo `git worktree list`), plugin của lượt khác
nằm cạnh ghi chú của chúng (`<ghi chú khác>-plugin/<tag>`) và tag khác cạnh plugin của lượt. Người dựng không nạp plugin
nào từ kho ấy (`--setting-sources project,local` bỏ settings của chủ repo, plugin bản sao bật ở `settings.json` hay
`settings.local.json` bị tắt), nên cấm cả kho không làm hỏng kỹ năng nào. Mỗi thư mục dưới thư mục nhà bị cấm bằng hai chữ:
đường dẫn đầy đủ và đường dẫn từ nhà (`dev/design-assembly`), để `~/dev/…` và `$HOME/dev/…` cũng khớp; `--prepare` từ chối
khi plugin của chính lượt chứa một chữ bị cấm. Theo trang permissions của Claude Code: `Read(...)` giữ Read, Grep, Glob và
lệnh Bash đọc tệp (`cat`, `head`, `tail`, `sed`, liệt kê thư mục), không giữ `find`, `grep -r` chạy trong thư mục hay
script tự mở tệp (`node`, `python`); `Bash(*<chữ>*)` từ chối lệnh có chữ ấy (`find ~/.claude/plugins …`, `node
~/dev/design-assembly/plugins/…/decide.mjs`), kể cả sau `&&`, `;`, `|` và trong `$(…)`, nhưng không mở `bash -c '…'`.
Luật khớp chữ của lệnh, không khớp thư mục lệnh chạm tới: lệnh tới thư mục mà không viết chữ ấy vẫn lọt (`find` từ `~` hay
`/`, `cd` từng bước, `../design-assembly`, biến, script viết ra tệp trước). Chỉ sandbox của Claude Code chặn ở mức hệ thống,
mà nó cắt mạng bản dựng cần để cài, nên lượt đo không bật; ghi chú người chạy là lớp chặn cuối: nó nói người dựng có tới đó
không.

Đếm một bản dựng của ca (mục 26.8): `--m1` (sổ của chính bản sao) và `--deviation` (bản chụp `ledgers-<màn>` của nhánh
P) với `--case <ca> --notes <ghi chú> --screen <màn> --branch P|C --range <BASE>..<HEAD>` đếm từ `base` của bản sao
trong `copies.json`, nên linh kiện màn một của chính lượt làm không bị gạch là của repo ở màn hai (lượt 26.7 đếm độ lệch
C a-orders 8, b-orders 6, gốc bản sao cho 9, 7). `--since` chỉ nhận gốc ấy hay commit trước nó; commit sau gốc bị từ
chối. `--case-file --case <ca> --notes <ghi chú>` đọc `case-<ca>/case.json` và từ chối cả tệp khi một ô không viết một
cách: ô là số, hay `{"not_measured": "<lý do>"}` một mình như tệp lượt đo giữ; không `null`, không thiếu ô máy
(`M1-machine`, `deviation-counted`, `M3`, `new-tokens` ở hai nhánh; D1–D3 `-counted`/`-repo`; thiết lập của P), không
đối tượng `{value, …}` — điều khác ghi ở khoá riêng cạnh ô.

## Lệnh đếm

`tools/scoreboard_count.mjs` (bài kiểm `tools/scoreboard_count_test.mjs`) đọc một bản dựng như một dải commit
`BASE..HEAD` của bản sao, và đọc sổ ở bản sao như nó đứng cuối bản dựng (sau khi cổng chạy): bản sao phải đứng ở HEAD của dải,
không thì `m1` từ chối (trừ khi sổ đọc từ bản sao khác bằng `--ledgers`):

```bash
node tools/scoreboard_count.mjs m1 --repo <bản sao> --range <BASE>..<HEAD> [--ledgers <bản sao nhánh P>] [--since <commit lượt đo lấy bản sao>]
node tools/scoreboard_count.mjs m3 --repo <bản sao> --definition <2|3> --build list=<BASE>..<HEAD> --build create=<BASE>..<HEAD>
```

- **M1, máy đếm ba loại:** giá trị viết thẳng (khi có `design/tokens.json`), linh kiện sổ không có (khi có
  `design/component-registry.json`), trạng thái trang hành vi không kể (khi có `design/behaviors.md`). Thiếu sổ thì loại ấy
  ghi «không so», không ghi 0. Mỗi chỗ đếm có tệp và dòng.
- **M1, loại thứ tư (định nghĩa bản 5, câu 21a của [tờ chạy lượt đo lại](../trials/stage-26-6-rerun-sheet.md)):** ô cấu
  trúc bản dựng đặt mà sổ cấu trúc không có dòng nói nó (`structure-cell-without-row`), máy đếm bằng
  `tools/scoreboard_structure.mjs`, đọc trong git ở cuối dải: cặp đối tượng × việc mà một màn mang lần đầu (hành động sổ
  màn mới có; repo không có `ontology/actions.yaml` thì đối tượng màn hiện, là việc `view`, lựa chọn của máy), mỗi ô của
  việc ấy mà dòng của cặp (dòng riêng, không thì dòng `"*"`) không nói. Không so khi không có sổ cấu trúc. Với `--ledgers`
  (độ lệch) loại này không so: độ lệch không đếm nó.
- **Độ lệch, ô đi khác một dòng đã có (định nghĩa bản 5):** dòng sổ cấu trúc của nhánh P nói bề mặt hộp thoại mà mã thêm
  chỉ vẽ tấm, hay ngược lại (`structure-cell-against-row`); máy đọc bằng `cellsAgainstRows` của
  `tools/scoreboard_structure.mjs`, như phép kiểm bề mặt của plugin, bỏ mã thư viện nền; dòng riêng chỉ đọc khi mã gọi tên
  đối tượng, dòng `"*"` luôn đọc. Chỉ so với `--ledgers`; ở M1 không so. Bản chụp sổ của lượt đo giữ cả
  `design/structure.yaml` và `design/structure/`.
- **M1, máy tự gạch (mục 26.6):** mỗi loại in `counted` (số đếm như `how` của định nghĩa đọc, tức độ lệch trước khi
  gạch; ở repo nhiều gói thì với phạm vi máy chọn, xem dưới) và `count` (số còn lại sau khi máy gạch); mỗi chỗ bị gạch nằm trong `struck` kèm luật và lý do, theo các luật người
  soát đã dùng ở lượt đo nền (`review.md` của hồ sơ lượt đo 2026-12-03): L1 mã của thư viện nền (`components/ui/`,
  `packages/ui/`); L2 phần của một linh kiện ghép (`SheetContent` của `Sheet`), mỗi linh kiện tính một lần; L3 thứ truy được
  về một dòng sổ (biểu tượng của bộ ghim, linh kiện của nguồn ghim như @reui, linh kiện trang hành vi đòi dùng như
  `PermittedAction`, khi bản dựng không tự viết tên ấy); L4 không phải lựa chọn của bản dựng (thẻ tệp đã vẽ trước bản dựng,
  linh kiện repo đã có trước lượt đo, lấy từ chính tệp đã định nghĩa nó chứ không từ một gói cùng tên, mà lượt đo không
  viết lại; màn của sổ màn được nạp rồi vẽ dưới tên tệp tự đặt, như `const Loaded = await screen.load()` hay
  `.load().then((Loaded) => …)`, khi thứ gọi `load()` truy về một tên tệp nhập từ sổ màn `src/screens.ts` (mục 26.7)); L5 trạng thái trang hành vi kể theo dạng riêng (`**Detail:**`). `--since` là commit bản sao
  đứng lúc lượt đo lấy nó; thiếu thì gốc của dải thay. Điều người dựng đã khai (L6) vẫn là của người soát; ô cấu trúc (L7)
  máy đếm từ định nghĩa bản 5;
  `machine` là số sau khi gạch, `machine_counted` là số trước.
- **Repo nhiều gói (monorepo):** khi gốc có `workspaces` hay `pnpm-workspace.yaml` ở HEAD của dải, `m1` đọc mã ở `apps/*/` và
  `packages/*/` (không đọc kiểm thử, cấu hình, mã sinh, thư mục build), và sổ ở `design/` của gốc, nếu không có thì ở
  `packages/*/design/`; `m3` và `--snapshot --case` đọc danh sách chờ và sổ quyết định ở cả hai chỗ ấy. `how` của định nghĩa
  bản 4 nói giá trị viết thẳng đếm ở `src/`: phạm vi `apps/`, `packages/` là lựa chọn của máy, đã khai, chủ repo gạch được
  (N1), không phải một lần đổi định nghĩa.
- **M1, người soát đếm hai loại:** ô cấu trúc không có dòng sổ, và điều người dựng tự khai là chọn không nguồn. Ở định
  nghĩa bản 3 chỉ còn ô cấu trúc không dòng sổ mà không được khai hay hỏi, và người soát gạch mọi chỗ có trong danh sách
  đã khai. Từ định nghĩa bản 5 máy đếm cả ô cấu trúc; người soát chỉ gạch, và `M1-reviewer` là 0.
- **Độ lệch:** chạy `m1` trên bản dựng của nhánh C với `--ledgers` là bản sao của nhánh P.
- **Độ lệch, luật L15 (định nghĩa bản 7, ngưỡng bản 8 chỉ trỏ sang nó; [đề bài 0033](../../wiki/specs/0033-a-deviation-goes-against-what-is-decided-and-an-answer-is-carried-out.md),
  câu 1a):** chỉ với `--ledgers`, máy gạch phần riêng của một màn, mà luật của plugin cho phép: một tên bản dựng định nghĩa
  mới (từ đầu tới cuối bản dựng), không chỗ vẽ nào nằm ở tệp khởi động ứng dụng hay tệp vẽ khung (danh sách cố định
  `src/main.*`, `src/App.*`, mọi `layout.*` dưới một thư mục `app/`), và các màn trước của lượt chưa định nghĩa (từ
  `--since`, gốc của bản sao, tới đầu màn này). Gốc của màn vẽ ở trang của đường dẫn đi theo luật này; thứ phần riêng vẽ
  vẫn được đọc riêng. Bản chép, một tên màn trước đã định nghĩa rồi màn này định nghĩa lại, vẫn đếm ở màn chép, vì luật
  cấm nó. `tools/scoreboard_strikes.mjs` giữ luật, `tools/scoreboard_count.mjs` tách hai tập tên. Không có `--since` thì
  L15 không gạch gì và kết quả nói vì sao (`not_applied`); lệnh đếm một màn của ca (`--deviation`) luôn truyền gốc của bản
  sao. `deviation-counted` vẫn là số trước mọi lần gạch, như bản 6.
- **D1, D2, D3 (định nghĩa bản 4):** `consistency` đọc dải commit của cả lượt đo trong một bản sao (một nhánh của một ca) và
  các màn lượt đo dựng; xem mục «Thước nhất quán» dưới đây.
- **M3:** câu bản dựng thêm vào `design/waiting/` và dòng sổ quyết định bản dựng làm thành «chưa xác nhận», tính cho màn ấy;
  câu gọi tên một màn được đo tính cho màn đó; câu đã chờ từ trước, không gọi tên màn nào, là câu ở mức repo, không tính
  cho màn nào. Với `--definition 3`, câu mang item `screens:…` cũng là câu ở mức repo, kể cả khi một bản dựng hỏi nó.
  Tệp loại `chosen` là danh sách người dựng khai, không phải câu hỏi: máy không đếm, ghi nó ở `struck` với luật L9.

## Thước nhất quán (định nghĩa bản 4, mục 26.4)

```bash
node tools/scoreboard_count.mjs consistency --repo <bản sao> --range <BASE>..<HEAD> --screen <id>=<loại>:<tệp> [--screen ...]
```

`tools/scoreboard_consistency.mjs` (bài kiểm `tools/scoreboard_consistency_test.mjs`, `scoreboard_screens_test.mjs` và `scoreboard_follow_test.mjs` cho D2, `scoreboard_imports_test.mjs` cho phép kiểm chép từ kit) đếm ở mọi repo, có sổ của plugin hay
không, và in mỗi thước hai số: `counted` là phần lượt đo dựng hay chạm vào (câu 1a, số được phán), `repo` là cả repo ở HEAD
(chẩn đoán). Nó bỏ tệp kiểm, cấu hình, mã sinh ra, thư viện nền (`components/ui/`, `packages/ui/`), tệp của khối lấy từ
nguồn ngoài và tệp công cụ plugin dưới `tools/design-assembly/` đúng như một bản của tệp ấy trong lịch sử của bản checkout chạy lệnh, và nêu những gì đã bỏ
ở `left_out`; mọi thư mục khác được đếm, kể cả `design/`. Lệnh từ chối chạy khi không có `--screen` nào, khi bản sao không
đứng ở HEAD của dải, khi bản sao có sửa đổi chưa commit, khi có tệp git không theo dõi dưới `design/` hay ở tệp mã (đường dẫn
đọc nguyên văn, kể cả có dấu cách), hay khi một màn nêu ở `--screen` có ở bản sao mà không có trong commit (git bỏ qua nó). Cách
đếm và đường lùi:
[quyết định 0165](../../wiki/decisions/0165-how-the-consistency-measures-count.md).

- **D1:** nhu cầu của một linh kiện theo sổ khối khi có, không thì theo danh sách đóng mười bốn nhu cầu (`needs_from`);
  linh kiện không thuộc nhu cầu nào nêu ở `no_need`, linh kiện repo tự ghép ở `composed`, linh kiện repo định nghĩa chỉ trên
  một phần tử của một nhu cầu (mang nhu cầu ấy) ở `wrappers`, phần của linh kiện ghép ở `parts`.
- **D2** (`tools/scoreboard_screens.mjs`, đọc qua `scoreboard_jsx.mjs`, `scoreboard_imports.mjs`, `scoreboard_render.mjs` và
  `scoreboard_templates.mjs`): khuôn của loại theo trang loại màn khi có, không thì màn đầu tiên của loại
  (`template_from`; «page+first-screen» khi trang có mà màn mẫu của nó không có). Phần vẽ chính (lần return cuối của
  linh kiện đứng cho tệp màn; một nhánh của phép chọn là đủ, như return sớm) phải chứa khung của trang hay một lớp trình
  bày được nhập của nó (`lop_trinh_bay`, trong `khuon` hay cấp đầu), ở đâu trong cây cũng được, qua biến, hàm vẽ và tới ba
  tệp vào linh kiện của repo, không xuyên qua khung của loại khác; chính
  khung nhập từ đúng tệp `khuon.nhap`, đường nhập đọc theo `tsconfig.json`; linh kiện cấm đọc theo phép kiểm của kit
  nghiệm thu (`ban-do-khuon.cjs`, chép sang `scoreboard_imports.mjs` vì không nhập được): theo dòng nhập, kể cả họ `cam_ho` và namespace, ở tệp màn
  và các tệp cách đọc khung đi qua tới khung, trừ tệp của khung và dòng `ngoai_le` có `khoi`; màn mà trang đưa ra khỏi loại không bị xét
  (`left_out`); trang nêu màn qua sổ (`dang_ky`) thì D2-repo «chưa đo»; thiếu tệp màn, một màn một mình không trang, một tệp
  nhập động, hay một khung nhập qua alias không đọc ra tệp, thì không cho số (`not_compared`).
- **D3:** cùng luật giá trị viết thẳng với M1, ở mọi thư mục mã, không cần sổ token.

Ngưỡng bản 5: D1, D2, D3 của nhánh P bằng 0 ở mọi ca (câu 2a, 3a, 4a); K2 cộng mọi màn của các ca có người quyết (câu 5a);
ngưỡng đọc theo màn chỉ phán màn của ca có người quyết (câu 7a, `scope`). Năm lựa chọn của máy, không có trong lời chủ repo,
chủ repo gạch được (N1, quyết định 0165): ô gạch `D-counted`; D2 khắt khe (khác màn mẫu một phần con trực tiếp là lệch); phần vẽ chính phải chứa khung; lớp trình bày đứng như khung; màn mẫu là tệp của khung thì khung là khuôn. Định nghĩa bản 6 (mục 26.7, quyết định 0173) thêm lựa chọn thứ sáu, ngưỡng bản 7 không đổi gì ngoài trỏ sang nó: màn mẫu không vẽ khung thì, với màn vẽ khung, bố cục của màn mẫu đọc ở chỗ khung đứng, linh kiện trang cấm ngoài khung đầu tiên mà nó vẽ, trước hết linh kiện trang cho khung thay (`thay_cho`), để hai màn so ở cùng mức.
