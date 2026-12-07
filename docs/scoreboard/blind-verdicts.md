# Cách chấm kín và tờ điểm của một lượt đo

Theo [đề bài 0022](../../wiki/specs/0022-the-scoreboard-does-the-plugin-stop-the-guessing.md), luật đo 2 và tiêu chí 6.
Lệnh: `tools/scoreboard_run.mjs` và `tools/scoreboard_copies.mjs` (bài kiểm `tools/scoreboard_run_test.mjs`), giữ bởi
`make scoreboard-check`.

Trang này là **cách đo bản 3** (mục 22.4, câu 4a và 8a của [tờ chốt thước đo bản 3, ngưỡng bản 4](../trials/stage-22-threshold-sheet.md),
chủ repo đáp «Theo khuyến nghị» ngày 2026-12-03): tệp lượt đo ghi `"method_version": 3` và đo theo định nghĩa bản 3, ngưỡng
bản 4. Bản 3 giữ mọi điều của bản 2 và thêm hai điều, đánh dấu «bản 3» dưới đây: lời mức repo trước màn đầu, và người soát
gạch độ lệch ở cả hai nhánh.

Cách đo bản 2 (mục 21.4, câu 2a của tờ quyết lại giai đoạn 21) vẫn đọc được ở đây, đánh dấu «bản 2»: tệp lượt đo ghi
`"method_version": 2`, và `make scoreboard-check` giữ năm điều mới của bản ấy (lượt hai, `runs/2026-12-02-second.json`).
Lượt đo không ghi `method_version` là bản 1 (lượt đầu, `runs/2026-12-02-first.json`) và được giữ theo luật của bản 1. Định
nghĩa (bản 2) và năm ngưỡng (bản 3) không đổi giữa bản 1 và bản 2: chỉ cách lấy số đổi. Mỗi lượt đo được giữ theo bản định
nghĩa nó ghi: lượt đo bản 1 và bản 2 điền các ô của định nghĩa bản 2.

## Dựng

0. **Bản 3, lời mức repo trước màn đầu.** Sau khi chuẩn bị hai bản sao và trước bản dựng của màn đầu, phiên chạy lượt đo hỏi
   chủ repo các câu mức repo khó hoàn tác mà plugin hỏi một lần: cách bày màn, item `screens:layout:*`. Nó đưa thêm lời chê
   của lượt hai làm dòng luật. Mỗi lời đưa cho cả hai nhánh, cùng chữ:
   - nhánh P nhận lời qua sổ, bằng chính lệnh của plugin (`structure-record --said` cho ô cấu trúc, `decide` cho dòng của sổ
     quyết định), rồi commit;
   - nhánh C nhận **cùng lời ấy, nguyên văn**, ở một trang chữ trong bản sao (như một repo không plugin giữ lời chủ), rồi
     commit;
   - chữ của `--prompt` vẫn giống hệt ở hai nhánh: không câu nào của đề nhắc tới các lời ấy.

   Commit chứa các lời ấy đứng trước `BASE` của bản dựng màn đầu, ở cả hai nhánh, nên không lệnh đếm nào tính nó cho màn nào.
   Mỗi lời ghi vào `repository_words` của tệp lượt đo: lời nguyên văn, ngày, câu hỏi nó đáp, và item khi có. Các lời này là
   lời mức repo, không tính vào M4 của màn nào; lượt đo bản 3 thiếu `repository_words` là đỏ (danh sách rỗng khi không có lời
   nào).

1. Chuẩn bị hai bản sao theo `copies` của bộ đề ([tasks/v1.json](tasks/v1.json)): nhánh P giữ phần của plugin, nhánh C gỡ.
   **Bản 2:** làm cả hai cùng lúc, ngay từ đầu, bằng
   `node tools/scoreboard_run.mjs --prepare --tag <thẻ của bản plugin> --notes <thư mục ghi chú của lượt đo>`. Lệnh dựng hai
   thư mục mới tên trung tính (`workbench-<6 chữ hex>`) ngay dưới `~/dev/`, nơi phiên dựng không giao diện tin cậy và nạp
   CLAUDE.md, AGENTS.md và trang luật của bản sao; nó từ chối thư mục tạm hay thư mục nháp của một phiên (lượt đầu mất 0,23
   triệu token dò ra điều ấy). Bảng thư mục và nhánh chỉ nằm ở `copies.json` trong thư mục ghi chú, không ở bản sao. Lệnh gỡ
   phần của phòng thí nghiệm ở cả hai và phần của plugin ở nhánh C, rồi `git init` một commit, không remote. Việc còn lại của
   `copies` (sửa liên kết gãy, kiểm `git grep`, `make check` xanh ở cả hai) vẫn là việc của người chạy, trước bản dựng đầu.
2. Mỗi màn, theo thứ tự `order`, một phiên mới trên mỗi nhánh nhận đúng chữ của
   `node tools/scoreboard_run.mjs --prompt <màn>`: cùng một văn bản cho hai nhánh. Phiên dựng không thấy nhánh kia.
3. Ghi dải commit `BASE..HEAD` của mỗi bản dựng và token mới của phiên dựng.
4. **Bản 2:** ngay trước bản dựng của mỗi màn ở nhánh P, chụp sổ của bản sao P:
   `node tools/scoreboard_run.mjs --snapshot --from <bản sao P> --into <thư mục ghi chú>/ledgers-<màn>`. Bản chụp là sổ của
   nhánh P lúc màn ấy bắt đầu (nhánh C không có sổ); độ lệch của màn ấy, ở cả hai nhánh, đo theo nó. Không phép kiểm nào
   biết bản chụp đã được lấy: người chạy ghi đường dẫn của nó vào ghi chú của lượt đo.

## Đo

- M1 và độ lệch: `node tools/scoreboard_count.mjs m1` trên bản sao đứng ở `HEAD` của dải; nhánh C đo thêm với
  `--ledgers` là bản sao nhánh P. **Bản 2:** độ lệch của một màn, ở cả hai nhánh, đo với `--ledgers` là bản chụp
  `ledgers-<màn>` lấy ở đầu bản dựng, không phải bản sao P ở cuối nó: dòng sổ mà chính bản dựng của P thêm vào không có ở
  nhánh C lúc nó dựng. Phần người soát (ô cấu trúc, điều người dựng tự khai) do một người soát độc lập đếm từ
  danh sách người dựng khai và mã của màn. Từ định nghĩa bản 5, ô cấu trúc máy đếm; người soát chỉ gạch.
- **Bản 3, độ lệch gạch ở cả hai nhánh:** số máy đếm của mỗi màn, ở mỗi nhánh, ghi vào `deviation-counted`. Một người soát
  độc lập gạch chỗ đếm nhầm ở cả hai nhánh theo cùng một cách, và ghi số sau khi gạch vào `deviation`; số ấy là số được phán.
  Cả hai ô được niêm cùng nhãn, như M1.
- **Bản 3, M1** chỉ đếm điều người dựng không khai: người soát gạch thêm mọi chỗ có trong danh sách đã khai của màn
  (`design/waiting/chosen-<màn>-<n>.json`), kể cả điều quiet; ô cấu trúc không dòng sổ chỉ tính khi không được khai hay hỏi.
  Không còn loại «điều người dựng tự khai».
- M3: `node tools/scoreboard_count.mjs m3 --definition <bản định nghĩa của lượt đo>` với các bản dựng của nhánh P theo thứ tự. Nhánh C không có danh sách chờ:
  «chưa đo» kèm lý do ấy. **Bản 3:** người soát chia mỗi câu thành đúng (`M3-right`: khó hoàn tác theo danh sách đóng, hay nêu
  hai nguồn đã quyết mâu thuẫn) và sai (`M3-wrong`).
- **Bản 3, M4:** cho mỗi màn của mỗi nhánh, lời chấm (1), mỗi câu gắn với màn anh đã đáp, mỗi câu gắn với màn còn chờ anh lúc
  chấm, và mỗi danh sách sửa; câu của màn là câu `m3 --definition 3` tính cho màn ấy. Câu mang item `screens:…` và câu đã chờ
  trước mọi bản dựng, không gọi tên màn nào, là câu mức repo: `m3 --definition 3` để chúng riêng ở `repo_level`, và chúng
  ghi ở `repository_words`, không tính cho màn nào. Nhánh C không có hàng chờ: chỉ lời chấm và danh sách sửa.
- **Bản 3, danh sách đã khai** (chẩn đoán, không phán): `declared`, `declared-agreed`, `declared-changed` của mỗi màn nhánh P.
- **Bản 4, thước nhất quán** (mục 26.4, [tờ chốt](../trials/stage-26-4-consistency-sheet.md)): cho mỗi nhánh của mỗi ca,
  `node tools/scoreboard_count.mjs consistency --repo <bản sao> --range <BASE>..<HEAD> --screen <id>=<loại>:<tệp> --screen …`,
  bản sao đứng ở HEAD. BASE là commit bản sao đứng khi được giao cho lượt đo (trước khi plugin thiết lập ở nhánh P, trước khi
  gỡ `design/` ở nhánh C), HEAD là cuối bản dựng màn thứ hai; mỗi `--screen` là một màn lượt đo dựng, theo thứ tự dựng, với
  tệp vẽ nó ở HEAD (Next.js: `page.tsx` của đường dẫn). Số của lệnh vào `D1-counted`, `D2-counted`, `D3-counted`; người soát
  chỉ gạch chỗ máy đếm nhầm và ghi số còn lại vào `D1`, `D2`, `D3`; số `repo` của lệnh vào `D1-repo`, `D2-repo`, `D3-repo`
  (chẩn đoán). Lệnh không cho số (`not_compared`) thì ô là `not_measured` kèm lý do của lệnh. Ca e (không người quyết, câu
  7a) đo thước nhất quán như mọi ca, và mọi ô theo màn của nó là `not_measured`.

**Bộ đề bản 2 (lượt đo trên bộ ca):** mỗi ca chuẩn bị riêng bằng `--prepare --case <ca>`; trước bản dựng của màn ở nhánh P,
`--snapshot --case <ca> --notes <ghi chú> --screen <màn>`; lệnh của người dựng hai nhánh do `--builder --case <ca>
--notes <ghi chú> --screen <màn>` in ra; khi xong, `--remove --case <ca>`. Ở cách đo 3, D1 đến D3 sau khi gạch và số máy
đếm của mỗi ca vào dấu niêm phong cùng nhãn, như độ lệch: `--labels --run` từ chối khi một ô ấy chưa xong. Màn của ca không người quyết
(ca e) không có lời chấm, không nhãn, và mọi ô của nó là `not_measured` (câu 7a): `--labels` và `--question` từ chối nó, và
`--labels judged --version 2` bốc nhãn cho tám màn của bốn ca kia. Cách chạy từng ca: [tờ chạy](../trials/stage-26-4-baseline-sheet.md).

## Niêm phong nhãn, trước lời chấm đầu tiên

0. **Bản 2:** M1 của máy (`M1-machine`) và phần người soát gạch (`M1-reviewer`) của mọi màn ở cả hai nhánh đã ghi vào tệp
   lượt đo, là số hay `not_measured` kèm lý do, trước khi bốc nhãn. Lệnh bốc từ chối khi còn một ô trống. **Bản 3:** cả độ
   lệch trước và sau khi gạch (`deviation-counted`, `deviation`) của mọi màn ở cả hai nhánh cũng vậy, và được niêm cùng.

1. `node tools/scoreboard_run.mjs --labels pending,create,edit` (bản 2: thêm `--run docs/scoreboard/runs/<id>.json`) bốc ngẫu nhiên, cho từng màn, bản nào đứng dưới nhãn A và
   bản nào dưới nhãn B, kèm một chuỗi muối. Bốc một lần; bảng nhãn để ở thư mục nháp của phiên chạy, một bản sao ở thư mục ghi
   chú chung của các phiên, không vào kho. Bốc lại cho tới khi vừa ý không đổi được lời chấm, vì chủ repo chấm từng bản mà
   không biết nhánh.
   Ở bản 2, dấu phủ cả bảng nhãn và các số M1 ấy: đổi một số sau khi niêm thì dấu không khớp khi mở nhãn, và
   `make scoreboard-check` đỏ, cả khi so tệp ở commit niêm với tệp hôm nay.
2. Tệp lượt đo `runs/<id>.json` ghi `labels_hash` (dấu của bảng), không có `labels`, không có lời chấm; commit và đẩy.
   Commit ấy là `labels_sealed_in`; nó phải được đẩy lên kho chung và mang ngày không muộn hơn lời chấm đầu tiên, không thì
   `make scoreboard-check` đỏ. Dấu chỉ mạnh bằng lần đẩy ấy.
3. Chỉ sau đó chủ repo mới thấy các cặp màn.

## Chấm

- Mỗi màn, chủ repo thấy hai bản dưới nhãn A và B: ảnh chụp cùng các trạng thái, cùng bề rộng; tên tệp chỉ mang tên màn
  và nhãn.
- Câu hỏi cho mỗi màn: «Màn <tên>: anh nhận A, B, cả hai hay không cái nào? Cái chưa nhận thì cần sửa gì?»
  (`node tools/scoreboard_run.mjs --question <màn>` in đúng chữ ấy). **Bản 2:** hỏi từng màn một, mỗi màn một câu; không
  gộp ba màn vào một câu, và không câu hay nút nào chỉ cho chọn A hay B. Nút trả lời một chạm, nếu có, đủ bốn: «A», «B»,
  «Cả hai», «Không cái nào». «Cả hai» ghi hai lời chấm nhận (A và B), «không cái nào» ghi hai lời chưa nhận, cùng lời và
  câu. Lời chấm của bản 2 mà câu không đúng chữ của `--question` cho màn ấy là đỏ.
- Mỗi lời chấm ghi nguyên văn kèm ngày và câu hỏi nó đáp. Lời đi qua phiên điều phối, chép nguyên văn; kênh ấy chưa chống
  được giả (câu hỏi mở 4), và tệp lượt đo nói thẳng điều đó.
- **Từ 2026-12-07, qua kênh lời đáp** (đề bài 0031, tiêu chí 10; [quyết định 0188](../../wiki/decisions/0188-the-scoreboard-reads-the-owners-verdicts-through-the-answers-channel.md)).
  Lời anh của mỗi tờ chấm, mỗi dòng «màn lời» nguyên văn, vào một tệp lời đáp có dấu cho cả tờ:
  `node tools/scoreboard_verdicts.mjs --run runs/<id>.json --answers <tệp lời> --by <tên> --on <ngày>` viết
  `verdicts/<id>/<ngày>-<n>.json`; tờ sau là tệp mới. Kho có `design/owner-keys` trên `main` thì công cụ ký tệp bằng
  khoá của người đáp (`<tệp>.sig`), và tệp không chữ ký, ký sai hay sửa sau khi ký là đỏ. Lượt đo phải đã niêm bảng nhãn. Rồi các lời chấm vào tệp lượt đo như
  trên, mỗi lời của anh đúng một lời chấm dưới mỗi nhãn A, B của màn. Lời chấm có `on`, hay lượt đo có `day`, từ 2026-12-07 trở
  đi, và mọi lời chấm mà tệp lượt đo trên `main` chưa có, phải khớp một lời của anh trong thư mục ấy (màn, câu, ngày, lời, của
  đúng lượt đo và bảng nhãn ấy); tệp của thư mục mà `main` đã có thì không được sửa hay xoá; không thì `make scoreboard-check`
  đỏ. Lời chấm đã ở `main` trước ngày ấy giữ như cũ.
  Lời chấm của mỗi nhãn theo đúng thứ tự lời anh trên màn ấy (theo ngày, rồi theo số tệp trong ngày): lời chấm thứ nhất dưới A
  là lời thứ nhất của anh trên màn, thứ hai là lời thứ hai, dù hai lượt cùng ngày và cùng chữ. Ở tờ sau, **nhãn đã nhận mà anh
  không nhắc lại ghi «nhận»** (`accepted: true`) với lời của tờ ấy, luôn như vậy; M2 đọc lần nhận đầu nên số không đổi.
- M2 của một bản: 0 nếu được nhận ngay. Chưa nhận thì danh sách sửa của chủ repo là một lượt; một phiên mới của nhánh ấy
  sửa, rồi trình lại dưới cùng nhãn; đếm tới khi nhận, tối đa ba lượt; chưa nhận sau ba lượt ghi 4.
- Lỗi lọt: mỗi điều trong danh sách sửa trên một bản dựng mà cổng của nhánh P xanh. Báo động giả: mỗi dòng đỏ của cổng trên
  một bản chủ repo nhận.

## Gỡ bản sao (bản 2)

Sau lời chấm cuối và lượt sửa cuối, trước khi gỡ:
`node tools/scoreboard_run.mjs --remove --notes <thư mục ghi chú> --into <thư mục ghi chú>/asked.json`. Lệnh chép mọi câu
người dựng xếp ở `design/waiting/`, sổ `design/decisions.yaml` và các trang `wiki/decisions/*.md` họ viết hay sửa (đã commit
hay chưa) vào tệp ấy, rồi in lệnh xoá đúng hai thư mục mà `copies.json` ghi, trong một khối bash, cho chủ repo chạy.
Máy không tự xoá dưới `~/dev`; `copies.json` ghi rằng hai bản sao chờ chủ repo xoá. Nội dung tệp ấy vào trường `asked`
của tệp lượt đo; lượt đo bản 2 xong mà thiếu `asked` là đỏ.

## Mở nhãn và phán

1. Sau lời chấm cuối, bảng nhãn vào tệp lượt đo (`labels`); `make scoreboard-check` đỏ nếu bảng không khớp dấu đã niêm.
2. Mỗi ô của mỗi nhánh mỗi màn là một số hay `{"not_measured": "<lý do>"}`; ô trống là đỏ.
3. Ngưỡng đã chốt phán sống hay chết; ngưỡng còn đề xuất không phán. Tệp ghi dấu của mỗi ngưỡng đã phán (`judged`).
4. Xong thì `finished: true`: từ đó tệp không được viết lại; lượt sau là một tệp mới, và
   `node tools/scoreboard_run.mjs --trend` thêm một dòng.

## Tệp lượt đo

| Trường                                                                           | Là gì                                                                                                                                                                                                |
| -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`, `day`                                                                      | tên và ngày của lượt đo                                                                                                                                                                              |
| `plugin_version`, `task_set_version`, `definition_version`, `thresholds_version` | các bản nó được đo theo                                                                                                                                                                              |
| `method_version`                                                                 | `3` cho cách đo bản 3, `2` cho cách đo bản 2; không có là bản 1                                                                                                                                      |
| `labels_hash`, `labels_sealed_in`, `labels`                                      | dấu của bảng nhãn (bản 2: cùng các số M1), commit niêm phong nó, và bảng nhãn khi đã mở                                                                                                              |
| `screens[]`                                                                      | mỗi màn: `id`, `order`, và ô của nhánh `P` và `C` (M1, M1-machine, M1-reviewer, deviation, M2, M3, escapes, false-alarms, new-tokens, time-to-merge)                                                 |
| `screens[]`, định nghĩa bản 3                                                    | thêm M3-right, M3-wrong, M4, deviation-counted, declared, declared-agreed, declared-changed: các ô mà `cells` của từng thước trong định nghĩa nêu                                                    |
| `repository_words[]`                                                             | bản 3: mỗi lời mức repo đưa trước màn đầu: `words`, `on`, `question`, và `item` khi có; không tính cho màn nào                                                                                       |
| `cases[]`, định nghĩa bản 4                                                      | mỗi ca: `id`, `decider` (`owner` hay `none`), và ô của nhánh `P` và `C`: D1, D1-counted, D1-repo, D2, D2-counted, D2-repo, D3, D3-counted, D3-repo                                                   |
| `screens[]`, định nghĩa bản 4                                                    | thêm `case` (ca của màn) và `kind` (loại màn); câu 6a: mỗi ca đúng hai màn cùng một loại                                                                                                             |
| `cases[]`, bộ đề bản 2                                                           | thêm, ở mỗi nhánh: `parts.before` và `parts.after`, bảy dòng `{id, state, reason}` của `audit --parts` (P1 đến P7; tới, lùi hay chưa tới); ở nhánh P: `setup` (C4: `questions`, `reruns`, `commits`) |
| `k2`, bộ đề bản 2                                                                | số màn được nhận ngay của mỗi nhánh, cộng trên các ca có người quyết (câu 5a), kèm từng ca; bắt buộc khi lượt đo xong                                                                                |
| `verdicts[]`                                                                     | mỗi lời chấm, theo thứ tự được nói: `screen`, `label`, `accepted` (nhận hay chưa), `words`, `on`, `question`                                                                                         |
| `judged[]`, `results[]`                                                          | dấu của từng ngưỡng đã phán, và chữ sống hay chết kèm số                                                                                                                                             |
| `asked[]`                                                                        | bản 2: mỗi tệp người dựng viết cho chủ repo: `copy`, `branch`, `file`, `text`                                                                                                                        |
| `finished`                                                                       | `true` khi lượt đo xong                                                                                                                                                                              |
