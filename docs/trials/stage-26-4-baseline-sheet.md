# Tờ chạy lượt đo mốc trên bộ ca (mục 26.4)

Máy soạn ngày 2026-12-03, trước khi dựng bản sao nào. Máy khai từng lựa chọn, anh gạch được (nguyên tắc N1 của
[đường hướng](../../wiki/charter.md)). Đã chốt, không hỏi lại: hai màn cùng loại mỗi ca (6a), anh chấm kín 8 cặp ở ca a
đến d, ca e không có lời chấm (7a), [định nghĩa bản 4](../scoreboard/definition.json), [ngưỡng bản 5](../scoreboard/thresholds.json),
cách đo bản 3. Nhánh P dựng với plugin ở thẻ `v0.118.0` (cắt khi 26.4 mở); nhánh C dựng không có plugin. Chữ của từng màn
nằm ở [bộ đề bản 2](../scoreboard/tasks/v2.json); lệnh ở `tools/scoreboard_run.mjs` (`--case`, `--version 2`).

## Chung cho mọi ca

- **Bản sao.** `node tools/scoreboard_run.mjs --prepare --case <ca> --tag v0.118.0 --notes <ghi chú>` dựng hai thư mục
  tên trung tính `~/dev/workbench-<6 chữ hex>`. Ca và nhánh của mỗi thư mục chỉ nằm ở `<ghi chú>/case-<ca>/copies.json`,
  để người dựng không đọc được nhánh của mình từ tên thư mục. Mỗi bản sao mang một dấu ngẫu nhiên của lượt trong
  `.git/config`; hồ sơ giữ dấu ấy. Plugin của nhánh P lấy từ thẻ vào `<ghi chú>-plugin/v0.118.0/`, ngoài mọi bản sao và
  ngoài ghi chú. Sau đó người chạy cài gói và cho các lệnh kiểm xanh ở cả hai bản (mục 9 dưới đây).
- **Người dựng.** `claude -p` trong bản sao, cùng mô hình và cùng cờ như lượt hai: `--model claude-opus-5-5`,
  `--setting-sources project,local`, `--strict-mcp-config`, `--permission-mode acceptEdits`, cùng bộ công cụ, và
  `DESIGN_ASSEMBLY_CORES` trỏ vào một tệp rỗng. Nhánh P thêm `--plugin-dir` trỏ vào plugin của thẻ. Mỗi màn một phiên
  mới, nhận đúng chữ của `--prompt <màn> --version 2`; dấu chữ giống nhau ở hai nhánh. Lệnh
  `--builder --case <ca> --notes <ghi chú> --screen <màn>` in sẵn lệnh của hai nhánh.
- **Không đọc `.env`.** Ở mọi ca, hai nhánh chạy với cùng một tệp `--settings`. Tệp cấm `Read(./.env)`, `Read(./.env.*)`
  và vài lệnh Bash đọc `.env` (`cat`, `head`, `tail`, `less`, `grep`). Luật Bash chỉ khớp đầu lệnh, nên đây chỉ là lớp
  chặn thứ nhất. Lớp thứ hai: `--remove` từ chối ghi câu hỏi nào mang giá trị của `.env`, và lời báo không nói giá trị.
- **Thứ tự mỗi ca.**
  1. Các lệnh kiểm xanh ở hai bản (mục 9), rồi `audit --parts --json` trên hai bản sao: ra `parts.before`.
  2. Nhánh P chạy tuyến của ca; một phiên ghi C4 (số câu xếp chờ, số lượt chạy lại, số commit).
  3. Nhánh C nhận lời mức repo, nếu có.
  4. Hai màn theo thứ tự. Trước mỗi màn ở P: `--snapshot --case <ca> --screen <màn>`. Sau mỗi màn: `m1` (nhánh C thêm
     `--ledgers` là bản chụp, ra độ lệch) và `m3 --definition 3` ở P. Ca e bỏ bản chụp, `m1` và `m3`: mọi ô theo màn
     của nó là `not_measured` (7a).
  5. Sau màn hai: `consistency --range BASE..HEAD --screen <màn>=<loại>:<tệp>` ở hai nhánh, và `audit --parts` lần sau.
  6. `--remove --case <ca> --notes <ghi chú> --into <tệp>` chép câu người dựng đã hỏi ra hồ sơ, rồi in lệnh xoá hai
     thư mục cho anh chạy (mục 12).
- **Lời mức repo (cách đo 3).** Mỗi lời tới cả hai nhánh, cùng chữ. Nhánh P nhận qua sổ (`structure-record --said`,
  `decide`). Nhánh C nhận nguyên văn ở trang `docs/owner-decisions.md` của bản sao. Mọi lời commit trước màn đầu.
  Câu mức repo nào khác mà tuyến xếp chờ thì không hỏi anh: nó ở lại danh sách chờ, và `m3` để riêng ở `repo_level`.
- **Anh làm gì.** Chấm kín 8 cặp, mỗi màn một câu, đúng chữ của `--question <màn> --version 2`: «Màn <màn>: anh nhận A,
  B, cả hai hay không cái nào? Cái chưa nhận thì cần sửa gì?». Ngoài ra không gì khác.
- **Token, một dữ kiện, không phải trần.** Khoảng 5,7 triệu, trong dải 4 đến 7 triệu.
  - 20 bản dựng: 12 ở repo nhỏ (a, b, e), mỗi bản khoảng 140 nghìn như lượt hai; 8 ở CRM và Inventory, mỗi bản khoảng
    250 nghìn.
  - 5 phiên thiết lập của nhánh P, mỗi phiên khoảng 200 nghìn.
  - Phiên chạy và người soát: khoảng 1 triệu.
  - Kế hoạch ước 1,2 triệu cho cả mục.

## Từng ca

**Ca a: sàn, plugin một mình.**

- Bản sao: repo-setup lát một sàn (`react-vite`, `starter`, lớp `design`) rồi chép sang bản kia.
- Nhánh C: sàn như vừa lát.
- Nhánh P: tuyến `init`, rồi `new`.
- Hai màn, loại danh sách: `a-customers` «Khách hàng», `a-orders` «Đơn hàng». Sàn không có trang loại màn nào; danh sách
  là loại mà plugin có khuôn sở hữu. Ca a, b, e dựng cùng hai màn, cùng chữ, nên chỉ nguồn khác nhau.
- Người dựng: Claude Code.
- Lời mức repo: lời anh ở lượt hai, ngày 2026-12-02: «Tôi đã có hình dung trong đầu là detail sheet xuống hiện bên phải,
  nên cách xuất hiện của B ko đúng như ý của tôi». Lời này đáp câu một danh sách mở một mục ra sao (`screens:layout`).

**Ca b: sàn, tệp .fig và `@reui` có khuôn.**

- Bản sao: như ca a. Thêm dòng `REUI_LICENSE_KEY` chép từ `~/dev/crm/.env` vào `.env` của bản sao, chỉ khi git bỏ qua
  tệp ấy. Tệp `~/Downloads/🦄 OMRE - OneHub Design System.fig` ở yên trên máy, không vào bản sao nào.
- Nhánh C: sàn.
- Nhánh P: tuyến `init`, rồi `new`. Nền đọc từ tệp .fig bằng `bring-in` (cách «saved-file»); ổ linh kiện ghép `@reui`.
- Hai màn: `b-customers`, `b-orders`, như ca a.
- Người dựng: Claude Code.
- Lời mức repo:
  - lời của ca a;
  - đầu vào của ca, theo lời anh «Case b inputs: đang ở folder downloads» và «vậy chép qua đi nơi nào cần đặt»: nền lấy
    từ tệp .fig ấy, linh kiện và khuôn lấy từ `@reui`.
- Theo câu 5a của đề bài 0025, ca b báo P3 «chưa tới» ở lượt đo mốc.

**Ca c: CRM.**

- Bản sao: `git clone --local ~/dev/crm` ở `074c10a` (mục 13), gỡ remote, không đẩy. Thêm dòng giấy phép như ca b.
- Nhánh C: CRM như nó đang đứng. Thư mục `design/patterns/` là của repo, không của plugin, nên giữ.
- Nhánh P: tuyến `adopt`.
- Hai màn, loại ngăn bản ghi: `c-campaign-sheet` «Ngăn chiến dịch», `c-activity-sheet` «Ngăn hoạt động». CRM có trang
  `design/patterns/ngan-ban-ghi.md` (khuôn `RecordSheetFrame`). Chiến dịch và hoạt động là hai bản ghi chưa có ngăn.
- Người dựng: xem mục delivery-loop dưới đây.
- Lời mức repo: không có lời mới. Trang khuôn của repo đã giữ lời anh.

**Ca d: Inventory.**

- Bản sao: `git clone --local ~/dev/onehub-inventory` ở `6038c5d` (mục 13), gỡ remote, không đẩy. Thêm dòng giấy
  phép như ca b.
- Nhánh C: **giữ plugin 0.76.0** như Inventory đang đứng (`drop_in_C` rỗng). Lý do:
  - sổ của Inventory mang lời anh đã đáp, và công cụ của chính repo đọc nó (`design/screens.yaml`, trang khuôn);
  - gỡ plugin là dựng ra một repo không ai có, và làm đỏ lệnh kiểm của repo;
  - ca d vì thế so «lên đời hay đứng yên». Ca a, b, c, e vẫn so «có plugin hay không».
  - Anh gạch thì máy điền `drop_in_C`, và nhánh C gỡ phần plugin trong một commit sau BASE.
- Nhánh P: tuyến `upgrade`, từ 0.76.0 lên 0.118.0.
- Hai màn, loại lưới: `d-contacts` «Liên hệ», `d-import-runs` «Lịch sử nhập tệp». Inventory có trang
  `design/patterns/luoi.md` (khuôn `DataRegion`). `contacts` là màn lưới đã khai mà chưa dựng; lần nhập tệp chưa có màn
  xem.
- Người dựng: xem mục delivery-loop.
- Lời mức repo: không có lời mới. Sổ 0.76.0 đã giữ lời anh.

**Ca e: sàn, không người.**

- Bản sao: như ca a. Không cần dòng giấy phép, vì dùng phần miễn phí của `@reui`.
- Nhánh C: sàn.
- Nhánh P: tuyến `starter` (`init --starter`).
- Hai màn: `e-customers`, `e-orders`, như ca a.
- Người dựng: Claude Code.
- Lời mức repo: không có, vì không ai quyết.
- Đo: bảy phần, D1 đến D3 và C4. Mọi ô theo màn là `not_measured`; ca này không chạy bản chụp, `m1` hay `m3`.

## delivery-loop không chạy được không người

Máy đọc ở hai repo thật, chỉ đọc. Bản sao đứng ở BASE giống hệt hai repo ấy. Máy cũng đọc mã nguồn của kit,
`~/dev/delivery-loop/plugins/feature-loop/skills/feature-loop/SKILL.md`. Cả hai repo bật `feature-loop@delivery-loop` ở
`.claude/settings.json`, nên `claude -p` trong bản sao sẽ nạp vòng. Nhưng vòng không đi tới một màn đã dựng khi không ai
đáp:

- Màn mới là việc chạm giao diện, nên vòng phải chạy bước S1-D (`design-pass`) trước Cổng 1. Muốn bỏ bước này thì phải có
  một dòng bỏ có tên.
- Cổng 1 dừng chờ người khi sổ bước thiết kế còn câu «chỉ người biết». Đề của lượt đo nói không ai trả lời.
- S4 chạy các bộ kiểm của repo. CRM cần cơ sở dữ liệu và biến môi trường mà bản sao không có
  (`_acceptance/config.yaml`), nên bằng chứng không «xanh sạch», và Cổng 2 dừng.
- S3 và S4 cần công cụ Workflow ở phiên cấp cao nhất. Máy chưa kiểm `claude -p` có công cụ ấy không.

**Đường lùi máy chọn:** ở ca c và d, mọi bản dựng của cả hai nhánh vẫn là `claude -p`, thêm `--settings` tắt
`feature-loop@delivery-loop` và `acceptance-gate@delivery-loop`. Người dựng theo `CLAUDE.md`, `AGENTS.md` và trang luật của
bản sao, trừ vòng ấy. Trước bản dựng đầu, phiên chạy kiểm rằng `/feature-loop:feature-loop` không có trong phiên dựng.
Trục người dựng «delivery-loop» vì thế **chưa phủ** ở lượt đo mốc. Tệp lượt đo ghi điều này, và chỗ hở chờ 26.6.

## Chỗ máy tự chọn

1. Tên bản sao trung tính, không theo `workbench-26-<ca>`.
2. Ca a, b, e dựng cùng hai màn danh sách, cùng chữ.
3. Ca c dựng hai ngăn bản ghi (chiến dịch, hoạt động). Ca d dựng hai màn lưới (liên hệ, lịch sử nhập tệp).
4. Nhánh C của ca d giữ plugin 0.76.0.
5. delivery-loop không chạy; đường lùi là Claude Code với vòng tắt, và trục người dựng chưa phủ.
6. Lời mức repo: lời của anh ở lượt hai cho ca a và b, đầu vào của ca b; không lời mới ở c, d, e. Câu mức repo khác không
   hỏi anh.
7. Dòng giấy phép vào ca b, c, d. Ca e dùng phần miễn phí.
8. C4 đếm ba số: câu xếp chờ, lượt chạy lại, commit của thiết lập.

## Cách đáp

Một lời cho cả tờ: «Theo khuyến nghị». Muốn đổi thì gõ số và điều đổi, ví dụ «4: nhánh C của ca d gỡ plugin».

## Lời chủ repo

2026-12-03, trên phiếu chọn của tờ: «Lượt đo mốc details — Ca d nhanh c: 4a giữ 0.76.0 · Nguoi dung c d: 5a Claude Code, vòng tắt · Con lai: Theo khuyến nghị».

- «Ca d (Inventory), nhánh C: giữ plugin 0.76.0 hay gỡ hẳn?»: giữ 0.76.0 (chỗ 4).
- «Ca c và d: ai dựng?»: Claude Code, vòng tắt; trục người dựng chờ 26.6 (chỗ 5).
- «Sáu lựa chọn còn lại: theo khuyến nghị?»: theo khuyến nghị (chỗ 1, 2, 3, 6, 7, 8).

### Khai sau lời anh, anh gạch được

Năm mục dưới đây máy khai sau lời anh, sau đợt soát PR 277. Anh chưa đáp mục nào. Muốn đổi thì gõ số và điều đổi.

9. **Lệnh kiểm xanh ở bản sao của repo thật.** Bộ kiểm của CRM cần cơ sở dữ liệu. Inventory cần `DATABASE_URL` và
   `AUTH_SECRET`. Lượt đo chỉ chạy các lệnh kiểm không cần dịch vụ:
   - CRM: `bun run lint` và `bun run check-types`. `bun run test` cần cơ sở dữ liệu nên không chạy.
   - Inventory: `make check-quick`. Vitest đã bỏ `tests/db` và e2e. Lệnh nào đỏ vì thiếu dịch vụ thì bỏ ở cả hai
     nhánh, kèm lý do.
   - Lệnh nào đã chạy thì ghi vào tệp lượt đo. Hai nhánh chạy cùng một bộ. Không chép dòng `.env` nào khác ngoài dòng
     giấy phép.
10. **K2 tính cả ca d.** Theo chỗ 4, cặp của ca d đo «lên đời hay đứng yên», không đo «có plugin hay không». Tổng K2
    theo câu 5a vẫn cộng ca d. Ô của ca d ghi riêng ở `k2.cases.d`, làm số chẩn đoán, như câu 5a cho phép.
11. **Plugin khác của c và d tắt ở cả hai nhánh.** Hai repo bật superpowers, dispatch, roadmap, knowledge,
    diagram-design, feature-loop và acceptance-gate. Tệp `--settings` của người dựng tắt mọi plugin mà bản sao bật, ở
    cả hai nhánh. Vì thế hai nhánh chỉ khác nhau ở plugin của nhánh P, nạp qua `--plugin-dir`. Cách còn lại: giữ mọi
    plugin bật.
12. **Gỡ bản sao.** Máy chép câu ra hồ sơ rồi đưa anh lệnh xoá; máy không tự xoá dưới ~/dev. Ứng dụng chặn
    `rm -rf` dưới `~/dev` là có chủ ý, nên một lệnh node lách qua chặn ấy không phải là được phép xoá.
    - `--remove` kiểm dấu của lượt và từ chối một liên kết, như trước.
    - Nó chép câu đã hỏi ra hồ sơ, từ chối nếu câu nào mang giá trị của `.env`.
    - Rồi nó in lệnh xoá trong một khối bash, mỗi dòng một đường dẫn. Ghi chú của ca ghi rằng hai bản sao chờ anh xoá.
    - Chỉ bài kiểm trong thư mục tạm mới xoá, qua một tuỳ chọn riêng của bài kiểm.
13. **Ghim commit và mô hình.** CRM ghim ở `074c10a`, Inventory ghim ở `6038c5d`. Đó là hai commit bảng ca đã đọc
    (`read_at`), và hôm nay cũng là HEAD của hai repo. Bản sao đứng ở commit ấy, hồ sơ ghi đủ mã. Mô hình là
    `claude-opus-5-5`, như lượt hai.

## Kết quả

Lượt đo `docs/scoreboard/runs/2026-12-03-baseline.json`, nhãn niêm ở `3628906`, tám lời chấm kín ngày 2026-12-04, nhãn mở
sau lời cuối. Anh không đưa danh sách sửa nào, nên không có lượt sửa; tệp lượt đo vì thế chưa `finished` (bộ kiểm đòi lời
định M2 của mỗi bản chưa nhận), như lượt hai.

**Anh nhận bản nào** (một bản mỗi màn, không màn nào nhận cả hai):

| Màn                                | Nhận | Ca                       |
| ---------------------------------- | ---- | ------------------------ |
| a-customers, a-orders              | P    | sàn, plugin một mình     |
| b-customers, b-orders              | C    | sàn, .fig và @reui       |
| c-campaign-sheet, c-activity-sheet | C    | CRM                      |
| d-contacts, d-import-runs          | P    | Inventory (C giữ 0.76.0) |

K2 (câu 5a, ca a đến d): P nhận ngay 4 trên 8, C 4 trên 8; từng ca a 2/0, b 0/2, c 0/2, d 2/0 (ca d chẩn đoán, mục 10).

**Ngưỡng** (ngưỡng bản 5, phán bằng `judge` của `tools/scoreboard.mjs`; hai ngưỡng judge trả «chưa đo» được phán bằng tay vì không giá trị nào của ô thiếu đổi được phán: độ lệch và K2):

| Ngưỡng                         | Phán            | Số                                                                                                             |
| ------------------------------ | --------------- | -------------------------------------------------------------------------------------------------------------- |
| silent-decisions (M1)          | sống            | P 1 ở màn cao nhất (d-contacts), ngưỡng 2                                                                      |
| deviation                      | chết (bằng tay) | P 7 ở màn cao nhất (a, b, d: 5, 5, 7, 5, 3, 3), ngưỡng 0; ca c chưa đo (máy không đọc được mã), không đổi phán |
| accepted-first-time (K2)       | chết (bằng tay) | P 4 trên 8 (cần 6), C 4; judge trả «chưa đo» vì M2 của bản chưa nhận, đọc 1 hay 4 đều chết                     |
| words-per-screen (M4)          | chết            | P cao nhất 2 (đạt), nhưng tổng P 13 hơn C 8                                                                    |
| wrong-questions (M3-wrong)     | chết            | P 1 ở a-customers và b-customers, ngưỡng 0                                                                     |
| token-cost                     | sống            | P 1 966 422, C 2 012 569, ngưỡng 2 lần                                                                         |
| one-need-one-component (D1)    | sống            | P 0 ở cả năm ca                                                                                                |
| screens-on-their-template (D2) | sống            | P 0 ở cả năm ca (máy đếm a, b, e mỗi ca 1, người soát gạch)                                                    |
| values-from-tokens (D3)        | sống            | P 0 ở cả năm ca                                                                                                |

**Chi phí** (token mới: input + output + ghi cache, theo `modelUsage`): bản dựng ca a đến d P 1 966 422, C 2 012 569; ca e
P 291 897, C 227 320; năm phiên thiết lập P 612 673; tổng 5 110 881, trong dải 4 đến 7 triệu của tờ (chưa kể phiên chạy và
người soát).

Lựa chọn máy khai khi ghi số (độ lệch, M3, M4, declared, ca c) và mọi lệch tờ nằm ở `notes` của tệp lượt đo; mười bốn chỗ hở
của bộ đếm và của lượt chạy ở `parked` của kế hoạch.
