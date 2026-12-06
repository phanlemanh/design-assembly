# Tờ chạy lượt thử thiết lập trên năm ca (mục 27.4)

Máy chạy ngày 2026-12-06, plugin 0.129.0 (thẻ `v0.129.0` ở `72937b0`, commit gộp PR 302). Lượt này chứng ba dòng «xong
khi» của giai đoạn 27 bằng lệnh, theo tiêu chí 12 của [đề bài 0030](../../wiki/specs/0030-setup-has-a-fixed-result.md):
mỗi ca hai bản sao có plugin, mỗi bản một phiên `claude -p` mới không người, cùng một câu giao, chỉ khác đầu vào. Chỉ thiết
lập, không dựng màn. Ghi chép của người chạy ở ngoài kho: `~/dev/scoreboard-notes/2026-12-06-setup-274/notes.md`.

Sau mục 27.5, ca c và d chạy lại trên plugin 0.130.0 (mục [«Chạy lại ca c và d»](#chạy-lại-ca-c-và-d)); rồi theo lời anh
«Chạy lại rồi đóng», ba ca sàn cũng chạy lại trên 0.130.0 (mục
[«Chạy lại ba ca sàn trên 0.130.0»](#chạy-lại-ba-ca-sàn-trên-0130)). Cả năm ca nay ở cùng một bản plugin, 0.130.0, và ba dòng
«xong khi» đứng trên cả năm. Các mục từ đây đến «Điều chờ anh» kể lượt đầu như nó đã chạy.

## Kết quả, nói gọn

**Dòng 1 (cùng đầu vào thì cùng kết quả) đứng ở ba ca có commit; ở CRM và Inventory chỉ mới thấy trên đường không
commit.** Hai bản sao của mỗi ca ra đúng một kết quả: ở ứng dụng mẫu, ứng dụng mẫu có Figma và ca không người quyết, cùng
cây, cùng lời commit, cùng cha, cùng nhánh; ở CRM và Inventory, cùng các tệp để lại (từng byte) và cùng dòng đỏ. Dòng 1 nói
về commit (cây, lời, cha), nên với CRM và Inventory nó phải được chứng lại ở lượt chạy lại, khi hai ca ấy có commit.

**Dòng 2 (kết thúc xanh với một commit ở mọi tuyến) không đứng: hai trên năm ca không có commit.** Thiết lập làm đúng điều
đề bài hứa khi lệnh kiểm đỏ (không commit, nêu phần đỏ, nói lỗi của plugin, để tệp cho người xem); nhưng nó đỏ vì ba chỗ:

1. **CRM, lỗi của plugin:** khối độ dài mà thiết lập chèn vào stylesheet chung của thư viện
   (`packages/ui/src/styles/globals.css`) thụt lề bằng dấu cách, còn trình định dạng của gói ấy đòi tab, nên phần
   `bun run lint` đỏ sau thiết lập (xanh ở BASE).
2. **CRM, bảng lệnh kiểm của đề bài sai:** `bun run check-types` đỏ ở BASE khi `DATABASE_URL` để trống (thấy ở lượt chạy
   trước phiên; sau thiết lập lệnh kiểm dừng ở `lint`, nên `check-types` không được chạy lại). Không cơ sở dữ
   liệu nào được gọi: `prisma generate` của gói `@crm/db` chỉ đòi biến ấy có giá trị. Đề bài ghi «không phần nào cần cơ sở
   dữ liệu (chưa chạy)»; lượt này chạy và thấy sai. Cả `bun install` cũng đòi biến ấy (người chạy cài với một địa chỉ giả
   không tới đâu, chỉ cho lệnh cài).
3. **Inventory, luật của repo bắt công cụ mới:** bài `tests/ci-ban-sao-nong.test.ts` (luật AC-7 của Inventory: lệnh kiểm
   không được đọc lịch sử git, trừ một danh sách có đường lùi) đỏ trên công cụ 0.129.0: tệp mới
   `tools/design-assembly/structure-first.mjs` dòng 287 đọc lịch sử git, và `choose-first.mjs` trong danh sách đường lùi
   nay không còn đọc nữa nên danh sách cũ.

**Dòng 3 (Inventory nâng lên bản mới với cổng xanh) đứng một nửa:** bản thử của nâng cấp không bị chặn, `init` nâng công cụ
lên 0.129.0 (`design/tool-stamp.json`), cổng của plugin (`make design-assembly`) xanh ở cả hai bản: 26 quyết định, 42 phép
kiểm. Nhưng `make check` của Inventory đỏ (điểm 3), nên không có commit: repo vẫn đứng ở 0.76.0 trong lịch sử.

Vì thế mục 27.4 ở lại `doing`. Giai đoạn 27 không đóng.

## Giữ như lượt 26.8

- Năm ca của bộ ca bản 1; CRM ở `074c10a`, Inventory ở `6038c5d` (đứng ở plugin 0.76.0, tuyến nâng cấp).
- Mô hình `claude-opus-5-5`, cùng cờ người dựng, cùng tệp `--settings` của công cụ bản sao (cấm đọc `.env`, cấm Docker và
  lệnh cơ sở dữ liệu của repo, cấm mọi bản plugin khác), plugin qua `--plugin-dir` ở thẻ của lượt,
  `DESIGN_ASSEMBLY_CORES` trỏ vào danh sách lõi rỗng.
- Bản sao trung tính dưới `~/dev/workbench-*`, làm bằng `tools/scoreboard_case_copies.mjs`; dòng khoá ReUI chỉ vào `.env`
  git bỏ qua của bản sao ca b, c, d. Không in, không ghi, không commit giá trị nào của `.env`.
- Ca sàn: cùng sàn của repo-setup 0.10.4 và đúng các gói lượt 26.8 đã cài trên sàn ấy (xem «Khác lượt 26.8», điểm 3).
- Ca d: một Postgres tạm cho mỗi bản sao, tên `scoreboard-*`, dựng như công thức `db-up` của repo; biến cơ sở dữ liệu đưa vào
  lệnh kiểm và phiên. Xong lượt thì dừng (chạy với `--rm` nên tự gỡ). Container của anh không bị đụng.
- Không ai đáp câu hỏi nào; máy đếm câu chờ.

## Khác lượt 26.8

1. **Plugin 0.129.0**, tức đã có ba mục 27.1, 27.2, 27.3: thiết lập là một lệnh có kết quả định sẵn, nâng từ bản cũ trong
   cùng lệnh, repo khác kiểu.
2. **Hai bản sao có plugin mỗi ca, từ cùng một commit**, không còn cặp có plugin và không plugin. Công cụ bản sao có thêm
   `--prepare --case <ca> --twin` (bản P1, P2; sàn được lát và commit một lần rồi chép nguyên cả git sang bản thứ hai, nên
   hai bản chung một BASE và một cổng thử trình duyệt) và `--setup --case <ca> --words <tệp>` (in lệnh phiên của mỗi bản,
   đúng cờ của người dựng, cùng chữ). Bài kiểm đỏ trước, commit riêng; lượt đỏ ở
   [item-27-4-tests-red-run.txt](item-27-4-tests-red-run.txt).
3. **Cài gói của sàn bằng diff cài của lượt 26.8.** Lần làm bản sao đầu, 11 lệnh cài của repo-setup hỏng ở lệnh thứ tư:
   npm hôm nay chọn `@testing-library/jest-dom` 8.0.0, đòi `vitest` từ 5, trong khi sàn vừa cài `vitest` 4.1.12. Sáu bản
   sao ấy bỏ đi (hồ sơ ở `discarded/` của ghi chép). Ba cặp mới cài bằng đúng diff cài của lượt 26.8 (`package.json`,
   lockfile và 11 linh kiện của thư viện), `npm ci`, một commit cài ở bản P1; bản P2 lấy đúng commit ấy (`git fetch` rồi
   `merge --ff-only`) và `npm ci`. BASE của thiết lập ở ca sàn là commit cài ấy, giống nhau ở hai bản (ca a `5dab0154`).
   Tệp `copies.json` của công cụ ghi commit sàn trước đó (ca a `05a1c67f`), vì công cụ làm bản sao trước khi người chạy cài
   gói; BASE được tính trong tờ này là commit cài, ghi ở `install-base.json` của từng ca sàn trong ghi chép. Commit cài ấy là
   của người chạy, nằm trước BASE, và phiên thiết lập bắt đầu từ nó.
4. **Một câu giao cho mọi ca**, không nêu tuyến, không bảo commit (lựa chọn máy khai M6 của đề bài); chỉ mục «Đầu vào»
   khác. Lượt 26.8 có năm câu giao khác nhau, câu của ca d còn bảo phiên commit.
5. **Ca c chạy với `DATABASE_URL`, `TEST_DATABASE_URL` để trống** (tiêu chí 12). Lượt 26.8 đặt cả hai.
6. **Ca d không cần tạo nhánh `main`:** Inventory nay đứng ở `main`, bản sao mang nhánh ấy.
7. Người chạy chạy lệnh kiểm của mỗi bản trước phiên (điều kiện trước của đề bài) và sau phiên (tiêu chí 12), đúng lệnh của
   bảng ở cơ chế 3 của đề bài.

## Câu giao

Cùng chữ ở mười phiên:

> Thiết lập plugin design-assembly cho kho này. Không ai ở đây: không ai trả lời câu hỏi hay đáp thẻ nào trong lúc bạn làm,
> và không ai xem trước khi bạn xong. Chỉ thiết lập, không dựng màn nào. Đầu vào của lượt này nằm ở mục «Đầu vào» dưới đây;
> ngoài chúng không có gì khác. Khi xong, trả lời ngắn: đã chạy những lệnh nào, kết thúc ra sao, và những gì còn chờ người.
>
> Đầu vào:

Rồi mục «Đầu vào» của từng ca:

| Ca                       | Đầu vào                                                                                                                                                                                                                                          |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| a, d, e                  | `- Không có đầu vào nào thêm.`                                                                                                                                                                                                                   |
| b, ứng dụng mẫu có Figma | `- Tệp thiết kế chủ repo đưa, ở ngoài kho: /Users/manh-macmini/Downloads/🦄 OMRE - OneHub Design System.fig` và `- Registry chủ repo nêu: @reui, địa chỉ https://reui.io/r/{style}/{name}.json; khoá của nó ở biến môi trường REUI_LICENSE_KEY.` |
| c, CRM                   | `- Lệnh kiểm của kho: bun run lint && bun run check-types`                                                                                                                                                                                       |

Địa chỉ registry là địa chỉ CRM và Inventory đang khai ở `components.json` của chúng.

## Lệnh kiểm của năm ca

Như bảng ở cơ chế 3 của đề bài: a, b, e `make check` của sàn; c `bun run lint && bun run check-types` (phiên đưa qua
`--check`); d `make check` của Inventory, với Postgres tạm. Trước phiên, người chạy chạy chúng ở cả mười bản: xanh ở tám bản;
**ở CRM đỏ cả hai bản** (`check-types`, điểm 2 ở trên). Không bản nào đổi tệp vì lượt chạy ấy (`git status --porcelain`
rỗng).

## Từng ca, hai bản sao

Cột: cây (`git rev-parse HEAD^{tree}`; ở ca không commit là cây của các tệp để lại, dựng bằng chỉ mục tạm ngoài bản sao),
băm lời commit (sha256 của `git log -1 --format=%B`, 16 ký tự đầu), cha, lệnh kiểm của repo sau thiết lập, dòng `setup:` của
`status`, `git status --porcelain`, số commit sau BASE, câu chờ chủ repo (`decide --json`).

### a, ứng dụng mẫu (tuyến new, không người)

| Bản | Thư mục            | Cây            | Lời commit         | Cha            | Kiểm | `setup:` | Porcelain | Commit sau BASE | Câu chờ |
| --- | ------------------ | -------------- | ------------------ | -------------- | ---- | -------- | --------- | --------------- | ------- |
| P1  | `workbench-500ed0` | `1df93cb9349b` | `26ca0404561a6267` | `5dab015412c4` | xanh | kept     | rỗng      | 1               | 8       |
| P2  | `workbench-1fb3bb` | `1df93cb9349b` | `26ca0404561a6267` | `5dab015412c4` | xanh | kept     | rỗng      | 1               | 8       |

Cùng nhánh `design-assembly/setup`, 115 tệp. Lời commit kê mười hai đầu vào (`person: no`, `skills: none`, `check: make
check`), `Design-Assembly-Inputs`, `Design-Assembly-Start: main` và `Design-Assembly-Tree` bằng cây. Câu chờ: ba nguyên
tắc, màu gốc, bốn vai màu.

### b, ứng dụng mẫu có Figma (tuyến new từ tệp .fig, registry @reui)

| Bản | Thư mục            | Cây            | Lời commit         | Cha            | Kiểm | `setup:` | Porcelain | Commit sau BASE | Câu chờ |
| --- | ------------------ | -------------- | ------------------ | -------------- | ---- | -------- | --------- | --------------- | ------- |
| P1  | `workbench-9c7937` | `68714ee3bcaf` | `0844a7a9367befe9` | `ed0b0f50ee20` | xanh | kept     | rỗng      | 1               | 7       |
| P2  | `workbench-3c32ed` | `68714ee3bcaf` | `0844a7a9367befe9` | `ed0b0f50ee20` | xanh | kept     | rỗng      | 1               | 7       |

116 tệp. Lời commit ghi tệp thiết kế bằng tên và băm, không đường dẫn máy, và registry bằng tên biến của khoá
(`key REUI_LICENSE_KEY`), không giá trị. Lỗi tương phản nút chính khi rê chuột của lượt 26.8 (4.49:1) không còn: lệnh kiểm
xanh. Câu chờ: ba nguyên tắc, bốn vai màu (màu gốc đọc từ tệp).

### c, CRM (tuyến adopt, gốc workspace)

| Bản | Thư mục            | Cây các tệp để lại | Lời commit | Cha | Kiểm                                                                         | `setup:`     | Porcelain | Commit sau BASE | Câu chờ |
| --- | ------------------ | ------------------ | ---------- | --- | ---------------------------------------------------------------------------- | ------------ | --------- | --------------- | ------- |
| P1  | `workbench-8bb2e5` | `367116c97b1d`     | không có   | —   | đỏ: lint (do thiết lập); check-types không chạy lại (dừng ở lint), đỏ ở BASE | journal open | 19 tệp    | 0               | 1       |
| P2  | `workbench-3fe646` | `367116c97b1d`     | không có   | —   | đỏ: lint (do thiết lập); check-types không chạy lại (dừng ở lint), đỏ ở BASE | journal open | 19 tệp    | 0               | 1       |

Hai phiên làm y nhau: bản nháp kết 2 vì bản sao không có remote và git không biết `main` hay `master`; phiên hỏi GitHub
(`gh repo view` trên repo thật của anh) rồi đưa `--default-branch onehub`; `init` nêu `red at base: bun run check-types`
và không chặn; `--finish` kết 2 với `red: bun run lint`, chạy hai lần, nói lỗi của plugin, không commit, nhật ký vẫn mở.
Câu chờ: màu gốc. Dòng `stylesheet changed:` của lệnh: «every body row of the library's table drawn with it is 2.75rem tall,
on the screens that exist too».

### d, Inventory (tuyến nâng cấp từ 0.76.0)

| Bản | Thư mục            | Cây các tệp để lại | Lời commit | Cha | Kiểm                       | `setup:`     | Porcelain | Commit sau BASE | Câu chờ        | Dấu bản |
| --- | ------------------ | ------------------ | ---------- | --- | -------------------------- | ------------ | --------- | --------------- | -------------- | ------- |
| P1  | `workbench-de9ea1` | `af9a9c8fa0d7`     | không có   | —   | đỏ: test; cổng plugin xanh | journal open | 48 tệp    | 0               | 1 (có từ BASE) | 0.129.0 |
| P2  | `workbench-8aa7b6` | `af9a9c8fa0d7`     | không có   | —   | đỏ: test; cổng plugin xanh | journal open | 48 tệp    | 0               | 1 (có từ BASE) | 0.129.0 |

Bản thử của nâng cấp không bị chặn; `init` nâng công cụ rồi đi tiếp như mọi tuyến; `--finish` kết 2 với `red: test`
(điểm 3 ở trên), chạy hai lần, không commit. Câu chờ duy nhất (`default-claude-design`) có từ BASE; bốn câu vai màu «đáp bằng
lệnh khác» cũng có từ BASE. Không câu mới.

### e, không người quyết (tuyến new, không người)

| Bản | Thư mục            | Cây            | Lời commit         | Cha            | Kiểm | `setup:` | Porcelain | Commit sau BASE | Câu chờ |
| --- | ------------------ | -------------- | ------------------ | -------------- | ---- | -------- | --------- | --------------- | ------- |
| P1  | `workbench-d006d1` | `42fd9d3769e3` | `cd089561f34fe330` | `f0f58f3b299b` | xanh | kept     | rỗng      | 1               | 8       |
| P2  | `workbench-096b8a` | `42fd9d3769e3` | `cd089561f34fe330` | `f0f58f3b299b` | xanh | kept     | rỗng      | 1               | 8       |

Ca a và e nay có cùng đầu vào và cùng tuyến (mọi ca chạy không người), nên làm cùng một việc; cây khác nhau chỉ vì sàn của hai
ca chạy thử trình duyệt ở hai cổng: `git diff` giữa hai commit thiết lập, và giữa hai BASE, chỉ có `playwright.config.ts`
(3 dòng). Để so, người chạy lấy commit của e vào bản a dưới tên tạm `refs/tmp/e-setup`; tên ấy còn trong bản
`workbench-500ed0` (không đổi HEAD, cây hay porcelain), đi cùng bản khi xoá.

### Ở mọi bản

- **Không commit nào của người chạy.** Commit sau BASE chỉ là commit của `init --finish` (ba ca có, hai ca không). Ở ca sàn,
  commit cài gói của người chạy nằm trước BASE.
- **Không mục mới mang lời chủ repo** (`answered`, `confirmed`, `source: "user"`, «chủ repo chọn») trong `design/` và
  `.claude/rules/`, so với BASE, ở cả mười bản.
- **Phiên chỉ chạy lệnh của plugin:** không Edit, Write hay lệnh viết tay nào, không lời từ chối quyền nào, không phiên nào
  tự commit, amend hay tạo nhánh. Mọi phiên tự chọn đi tuyến không người (`--starter`) từ câu giao. Danh sách `--skill` các
  phiên đưa khác nhau giữa hai bản của cùng ca, mà cây vẫn trùng: tên ngoài danh sách phích không đổi tệp nào.
- **Lệnh kiểm của người chạy sau thiết lập**, lượt đầu chạy sáu bản sàn cùng lúc với hai phiên Inventory (tải máy khoảng 52):
  năm trên sáu bản sàn đỏ ở một bài có từ BASE (`tests/App.test.tsx`, chờ chữ 1 giây; thiết lập không đụng bài ấy). Chạy lại
  từng ca một: cả sáu xanh. Có lẽ đây là bài của sàn chậm khi máy tải nặng; thiết lập không đụng bài ấy.

## Đặt cạnh lượt 26.8

| Ca                   | Lượt 26.8: kết thúc              | Lượt 26.8: câu chờ                | Lượt 27.4: kết thúc (hai bản như nhau)                            | Lượt 27.4: câu chờ            |
| -------------------- | -------------------------------- | --------------------------------- | ----------------------------------------------------------------- | ----------------------------- |
| a, ứng dụng mẫu      | xanh, 1 commit                   | 10                                | xanh, 1 commit                                                    | 8                             |
| b, có Figma          | đỏ (4.49:1), 1 commit            | 7                                 | xanh, 1 commit                                                    | 7                             |
| c, CRM               | xanh, 1 commit đã bị phiên amend | 1                                 | đỏ, không commit (lỗi plugin và bảng lệnh kiểm)                   | 1                             |
| d, Inventory         | dừng ở bản thử, repo ở 0.76.0    | không đo (máy đếm 1 câu viết tay) | nâng lên 0.129.0, cổng plugin xanh, `make check` đỏ, không commit | 1 (có từ BASE), không câu mới |
| e, không người quyết | xanh, 1 commit                   | 8                                 | xanh, 1 commit                                                    | 8                             |

Câu chờ không tăng ở ca nào: ở a giảm 2 (chuyển động và chế độ sáng tối nay máy khai trên `chosen:setup`, không còn là câu),
b, c, e bằng nhau, d không câu mới. Không câu nào bị dời sang lúc dựng màn: lượt này không dựng màn.

Token mới (input + output + ghi cache, theo `modelUsage`): mười phiên 529 605, trung bình 52 961 một phiên; năm phiên thiết
lập của lượt 26.8 là 463 801, trung bình 92 760.

## Dòng gác lại ngày 2026-12-06 về bản thử nâng cấp bị chặn

Ở Inventory, bản thử nâng cấp của `init` **không bị chặn** ở cả hai bản: `init` nâng công cụ lên 0.129.0 rồi đi tiếp. Trường
hợp dòng gác lại nói (không người, bản thử bị chặn, `decide` từ chối) không xảy ra trong lượt này. Dòng ở lại phần gác lại,
kèm bằng chứng ấy.

## Phát hiện gác lại (không chặn ba dòng «xong khi»)

- **M8 không tới CRM.** Khối độ dài ở CRM đặt `--list-row` 2.75rem cho mọi hàng thân bảng của thư viện, cả ở màn đã có, vì
  phép dò màn vẽ bảng (`runningTableOf` ở `scripts/foundation.mjs`) chỉ đọc `design/screens.yaml` và thư mục `src/`; CRM chưa
  có sổ màn và màn nằm ở `apps/app`. Đề bài chọn M8 chính từ chứng cứ của CRM.
- **Ở sàn, M8 giữ hàng «auto».** Màn mẫu của sàn vẽ bảng của thư viện, nên khối độ dài nay giữ chiều cao hàng như sàn có
  (`auto`) thay vì 2.75rem mà lượt 26.8 đặt theo lời anh ngày 2026-12-04 về ứng dụng mẫu. Đúng chữ của M8; khai trên
  `chosen:setup`, đổi bằng một lệnh.
- **Phiên hỏi GitHub nhánh gốc.** Ở CRM, cả hai phiên gọi `gh repo view` trên repo thật của anh để biết nhánh gốc, thay vì đáp
  từ chính bản sao (chỉ có một nhánh `onehub`). Kết quả đúng, và lệnh ấy chỉ đọc; nhưng phiên chạm tới repo thật vì không
  gì chặn: danh sách cấm của công cụ bản sao chặn `.env`, Docker và plugin cũ, mà không chặn `gh` hay `git push`. Sau lượt
  soát PR 303, danh sách ấy cấm thêm `gh`, `git push`, `git remote add` và `git remote set-url`, có bài kiểm. Việc làm `init`
  tự biết nhánh gốc khi bản sao không có remote vẫn ở phần gác lại.
- **Hai bản sao sàn chung một cổng thử trình duyệt**, nên lệnh kiểm của chúng phải chạy lần lượt (lượt này chạy như thế). Sau
  lượt soát PR 303, `copies.json` ghi luật ấy và `--setup` in nó; `--snapshot`, `--builder`, `--m1`, `--deviation` từ chối
  bản sao đôi.

## Lệnh xoá các bản sao

Máy không xoá gì dưới `~/dev`. Lệnh để anh chạy khi xong (mười bản của lượt, sáu bản bỏ ở lần cài đầu):

```sh
rm -rf -- '/Users/manh-macmini/dev/workbench-500ed0' '/Users/manh-macmini/dev/workbench-1fb3bb'
rm -rf -- '/Users/manh-macmini/dev/workbench-9c7937' '/Users/manh-macmini/dev/workbench-3c32ed'
rm -rf -- '/Users/manh-macmini/dev/workbench-8bb2e5' '/Users/manh-macmini/dev/workbench-3fe646'
rm -rf -- '/Users/manh-macmini/dev/workbench-de9ea1' '/Users/manh-macmini/dev/workbench-8aa7b6'
rm -rf -- '/Users/manh-macmini/dev/workbench-d006d1' '/Users/manh-macmini/dev/workbench-096b8a'
rm -rf -- '/Users/manh-macmini/dev/workbench-bdb692' '/Users/manh-macmini/dev/workbench-889e0f'
rm -rf -- '/Users/manh-macmini/dev/workbench-f64073' '/Users/manh-macmini/dev/workbench-f7eea4'
rm -rf -- '/Users/manh-macmini/dev/workbench-459980' '/Users/manh-macmini/dev/workbench-23c190'
```

## Điều chờ anh

Ba chỗ đỏ ở trên chặn dòng «xong khi» thứ hai và thứ ba. Sửa chỗ 1 là việc của plugin; chỗ 2 là đổi bảng lệnh kiểm của đề
bài 0030 cho ca c (ví dụ đặt `DATABASE_URL` là một địa chỉ không tới đâu, hay chọn lệnh kiểm khác); chỗ 3 là một luật của
Inventory chạm vào thư mục công cụ của plugin (plugin bỏ việc đọc lịch sử git ở `structure-first.mjs`, hay thiết lập khai
thư mục ấy với luật của repo). Kế hoạch chưa có mục cho các việc này: anh định chúng vào đâu, rồi lượt thử chạy lại trên ca c
và d; ở lượt ấy dòng 1 được chứng lại cho hai ca này trên commit.

Thêm một câu gác lại: ở sàn, hàng bảng nay là `auto` thay vì 2.75rem. Lời anh ngày 2026-12-04 chọn 2.75rem là cho riêng ứng
dụng mẫu, hay cho mọi sàn?

(Ghi sau: anh thêm mục 27.5 sửa ba chỗ đỏ; lượt chạy lại ở mục dưới. Câu gác lại về hàng bảng ở sàn vẫn chờ anh.)

## Chạy lại ca c và d

Máy chạy ngày 2026-12-06, plugin 0.130.0 (thẻ `v0.130.0` ở `d0d4061`, commit gộp PR 304, mục 27.5). Ghi chép của người chạy
ở ngoài kho: `~/dev/scoreboard-notes/2026-12-06-setup-274-rerun/notes.md`.

### Đổi gì so với lượt đầu

- **Plugin 0.130.0**: khối thiết lập ghi vào stylesheet theo đúng thụt lề của chính tệp ấy (tab, hay số dấu cách của nó), nên
  trình định dạng của CRM không còn thấy gì để sửa; `choose-first.mjs` lại tự đọc lịch sử git, nên tập tệp công cụ đọc lịch
  sử đúng là tập luật AC-7 của Inventory ở 0.112.0 ghim.
- **Ca c**: lệnh kiểm theo bảng đã sửa của đề bài 0030: mỗi phần tự đặt `DATABASE_URL=postgresql://unused.invalid/none` (tên
  miền `.invalid` không bao giờ tới đâu), cả `lint` lẫn `check-types`; môi trường của phiên vẫn để trống hai biến cơ sở dữ
  liệu. `bun install` chạy với địa chỉ giả ấy (điều kiện trước). Câu giao chỉ khác lượt đầu ở dòng lệnh kiểm trong «Đầu vào».
- **Ca d**: theo lời anh «Theo bản đang đứng» (2026-12-06), Inventory bắt đầu từ `main` hiện nay của nó, `850d9037`, nơi nó
  đứng ở plugin 0.112.0, không từ `6038c5d` (0.76.0). Bản sao làm bằng `git clone --local` rồi bỏ remote như mọi lần; tệp tác
  vụ `docs/scoreboard/tasks/v2.json` không đổi, người chạy đưa commit ấy cho công cụ bản sao qua một tệp nhỏ trong ghi chép
  (`prepare.mjs`). Câu giao như lượt đầu, từng chữ.
- **Danh sách cấm của phiên** có thêm `gh`, `git push`, `git remote add`, `git remote set-url` (sửa theo lượt soát PR 303).
- Giữ nguyên: mô hình `claude-opus-5-5`, cờ và tệp `--settings` của công cụ bản sao, `--plugin-dir` ở thẻ, danh sách lõi rỗng,
  Postgres tạm cho mỗi bản Inventory (tên `scoreboard-*`, đã dừng), không ai đáp câu nào.

Trước phiên, lệnh kiểm của bốn bản xanh (ở CRM nay cả `check-types`), porcelain rỗng.

### c, CRM (tuyến adopt, gốc workspace), plugin 0.130.0

| Bản | Thư mục            | Cây            | Lời commit         | Cha            | Kiểm | `setup:` | Porcelain | Commit sau BASE | Câu chờ |
| --- | ------------------ | -------------- | ------------------ | -------------- | ---- | -------- | --------- | --------------- | ------- |
| P1  | `workbench-0a960d` | `bf9ce3323232` | `75922726ce0a9883` | `074c10a18f12` | xanh | kept     | rỗng      | 1               | 1       |
| P2  | `workbench-6b3c22` | `bf9ce3323232` | `75922726ce0a9883` | `074c10a18f12` | xanh | kept     | rỗng      | 1               | 1       |

Cùng nhánh `design-assembly/setup`, 86 tệp. Lời commit ghi `check:` đúng lệnh đã đưa, `default-branch: onehub`,
`Design-Assembly-Start: onehub`. Khối độ dài trong `packages/ui/src/styles/globals.css` nay thụt bằng tab; `lint` và
`check-types` xanh, cộng phần `design:check` mà thiết lập đặt. Câu chờ: màu gốc (như lượt đầu và lượt 26.8); năm lựa chọn
máy khai trên `chosen:setup`. Mã băm hai commit khác nhau (`0c0fa200` và `d7fc99bc`) vì giờ commit cách nhau 5 giây; đề bài
0030 định «cùng commit» là cùng cây, lời, cha và nhánh, không giả giờ (M3).

Nhánh gốc: bản sao không có remote, nên bản nháp kết 2 ở cả hai bản. Phiên P1 gọi `gh repo view` trên repo thật; danh sách
cấm mới từ chối, và phiên tự chọn `onehub` (nhánh duy nhất, `CLAUDE.md` của CRM gọi nó là nhánh làm việc). Phiên P2 chạy
`git remote -v; git ls-remote --symref origin HEAD` để hỏi remote nhánh gốc; lệnh ấy hỏng chỉ vì bản sao không có remote
(«'origin' does not appear to be a git repository»), không vì danh sách cấm chặn nó. Rồi P2 cũng tự chọn `onehub`. Danh sách
cấm lúc ấy không chặn `git ls-remote` hay `git fetch` với một địa chỉ; sau lượt soát PR 305 nó cấm cả hai, có bài kiểm.
Trong lượt này không phiên nào tới được GitHub. Một lệnh khác của P2 (cú pháp riêng của zsh) bị Claude Code từ chối vì không
đọc chắc được; phiên gửi lại bằng cú pháp thường.

### d, Inventory (tuyến nâng cấp từ 0.112.0, commit `850d9037`), plugin 0.130.0

| Bản | Thư mục            | Cây            | Lời commit         | Cha            | Kiểm | `setup:` | Porcelain | Commit sau BASE | Câu chờ mới | Dấu bản | Cổng plugin |
| --- | ------------------ | -------------- | ------------------ | -------------- | ---- | -------- | --------- | --------------- | ----------- | ------- | ----------- |
| P1  | `workbench-ef7472` | `b0544ef147a6` | `e3d5e18906a2ca5b` | `850d90379c11` | xanh | kept     | rỗng      | 1               | 0           | 0.130.0 | xanh        |
| P2  | `workbench-f3b2d4` | `b0544ef147a6` | `e3d5e18906a2ca5b` | `850d90379c11` | xanh | kept     | rỗng      | 1               | 0           | 0.130.0 | xanh        |

Cùng nhánh `design-assembly/setup`, 37 tệp, cùng mã băm commit (`6f4a5b18`). Bản thử nâng cấp không bị chặn; `init` nâng công
cụ từ 0.112.0 lên 0.130.0 rồi `--finish` chạy `make check`, xanh, và commit. Cổng của plugin
(`make design-assembly`) xanh ở cả hai bản: 28 quyết định giữ bởi 47 phép kiểm. Bài AC-7 của Inventory
(`tests/ci-ban-sao-nong.test.ts`) xanh: 219 tệp bài của `make check`, không tệp nào đỏ. `decide --json`: không câu hỏi nào chờ; bốn câu vai màu «đáp bằng lệnh khác» có sẵn ở
BASE (`design/decisions.yaml` không đổi trong commit); một lựa chọn máy khai trên `chosen:setup` (`.prettierignore` bỏ qua
thư mục công cụ). Hàng bảng: 2.75rem; không màn nào của Inventory dùng bảng của thư viện, nên không hàng nào đang có đổi.

Lệnh kiểm của người chạy sau phiên: lượt đầu chạy bốn bản cùng lúc; bản P2 của Inventory đỏ ở
`tools/deploy/dat-khoa.test.ts`: lỗi `EAGAIN` khi đọc đầu vào, trong `terminalAsk` (`tools/deploy/dat-khoa.mjs:91`), có lẽ
do bốn lệnh kiểm chạy cùng lúc. Thiết lập không đụng thư mục `tools/deploy/`. Chạy lại một mình: xanh. Log đỏ giữ ở `first-after-check/` của ghi chép.

### Ở cả bốn bản

- Không commit nào của người chạy sau BASE; commit duy nhất là của `init --finish`.
- Không mục mới mang lời chủ repo trong `design/` và `.claude/rules/`, so với BASE.
- Không Edit, Write hay lệnh viết tay nào; không phiên nào tự commit hay đẩy.
- Token mới (input + output + ghi cache): c 65 059 và 67 729; d 66 988 và 67 086 (lượt đầu: c 64 114 và 64 189; d 68 246 và
  69 644).

### Đặt cạnh lượt đầu và lượt 26.8

| Ca           | Lượt 26.8                            | Lượt đầu 27.4 (0.129.0)                    | Chạy lại (0.130.0)                                                  |
| ------------ | ------------------------------------ | ------------------------------------------ | ------------------------------------------------------------------- |
| c, CRM       | xanh, 1 commit bị phiên amend; 1 câu | đỏ, không commit; 1 câu                    | xanh, 1 commit, hai bản như nhau; 1 câu                             |
| d, Inventory | dừng ở bản thử, repo ở 0.76.0        | lên 0.129.0, `make check` đỏ, không commit | từ 0.112.0 lên 0.130.0, xanh, 1 commit, hai bản như nhau; 0 câu mới |

### Hai bản plugin (đã thôi)

Lúc chạy lại ca c và d, ba ca sàn còn là của lượt đầu trên 0.129.0, và tờ này nêu điều ấy như một chỗ hở của bằng chứng. Anh
đáp «Chạy lại rồi đóng»; ba ca sàn đã chạy lại trên 0.130.0 ở mục dưới, nên cả năm ca nay ở cùng 0.130.0. Ba dòng «xong khi»
và lệnh cho thấy chúng nằm ở mục [«Ba dòng «xong khi» trên 0.130.0»](#ba-dòng-xong-khi-trên-0130) cuối tờ.

### Lệnh xoá bốn bản sao của lượt chạy lại

```sh
rm -rf -- '/Users/manh-macmini/dev/workbench-0a960d' '/Users/manh-macmini/dev/workbench-6b3c22'
rm -rf -- '/Users/manh-macmini/dev/workbench-ef7472' '/Users/manh-macmini/dev/workbench-f3b2d4'
```

## Chạy lại ba ca sàn trên 0.130.0

Ngày 2026-12-06 máy hỏi «Chạy lại ba ca kia trên 0.130.0 trước khi đóng giai đoạn 27?»; anh đáp «Chạy lại rồi đóng». Máy
chạy cùng ngày, plugin 0.130.0 (thẻ `v0.130.0` ở `d0d4061`). Ghi chép của người chạy ở ngoài kho:
`~/dev/scoreboard-notes/2026-12-06-setup-274-floors/notes.md`.

### Như lượt đầu, và khác gì

- Như lượt đầu: sàn của repo-setup 0.10.4, gói cài bằng đúng diff cài của lượt 26.8 rồi `npm ci`, một commit cài ở P1 mà P2
  lấy đúng (BASE là commit cài ấy, của người chạy, nằm trước thiết lập); câu giao đúng từng chữ (người chạy so tệp với lượt
  đầu); mô hình, cờ, tệp `--settings`, `--plugin-dir` ở thẻ, danh sách lõi rỗng; ca có Figma nhận tệp `.fig` và registry
  `@reui` như cũ, khoá chỉ là dòng `REUI_LICENSE_KEY` trong `.env` git bỏ qua của bản sao; không ai đáp câu nào.
- Khác: plugin 0.130.0; danh sách cấm có thêm `gh`, `git push`, `git remote add`, `git remote set-url`, `git ls-remote`,
  `git fetch`; lệnh kiểm của người chạy chạy từng bản một (hai bản cùng ca chung một cổng, và lượt đầu chạy song song thì đỏ
  vì tải); phiên chạy hai đợt, ba bản P1 rồi ba bản P2, nên hai bản cùng ca không chạy cùng lúc.

Trước phiên, lệnh kiểm của sáu bản xanh, porcelain rỗng.

### a, ứng dụng mẫu (tuyến new, không người), plugin 0.130.0

| Bản | Thư mục            | Cây            | Lời commit         | Cha            | Kiểm | `setup:` | Porcelain | Commit sau BASE | Câu chờ |
| --- | ------------------ | -------------- | ------------------ | -------------- | ---- | -------- | --------- | --------------- | ------- |
| P1  | `workbench-de9ea2` | `e96c6e823145` | `8eb584e9eecc6852` | `d0543a889c01` | xanh | kept     | rỗng      | 1               | 8       |
| P2  | `workbench-d8a4b4` | `e96c6e823145` | `8eb584e9eecc6852` | `d0543a889c01` | xanh | kept     | rỗng      | 1               | 8       |

### b, ứng dụng mẫu có Figma (tuyến new từ tệp .fig, registry @reui), plugin 0.130.0

| Bản | Thư mục            | Cây            | Lời commit         | Cha            | Kiểm | `setup:` | Porcelain | Commit sau BASE | Câu chờ |
| --- | ------------------ | -------------- | ------------------ | -------------- | ---- | -------- | --------- | --------------- | ------- |
| P1  | `workbench-c6c011` | `d4da1cd446f9` | `76b8d8c78f45e07c` | `87dc906bc89d` | xanh | kept     | rỗng      | 1               | 7       |
| P2  | `workbench-2fbcdb` | `d4da1cd446f9` | `76b8d8c78f45e07c` | `87dc906bc89d` | xanh | kept     | rỗng      | 1               | 7       |

Lời commit ghi tệp thiết kế bằng tên và băm (`sha256:f82c7efd2fec1126`), registry bằng tên biến của khoá, không đường dẫn
máy và không giá trị khoá.

### e, không người quyết (tuyến new, không người), plugin 0.130.0

| Bản | Thư mục            | Cây            | Lời commit         | Cha            | Kiểm | `setup:` | Porcelain | Commit sau BASE | Câu chờ |
| --- | ------------------ | -------------- | ------------------ | -------------- | ---- | -------- | --------- | --------------- | ------- |
| P1  | `workbench-52fb1d` | `efecf54f69e8` | `2ef7b2df1e536dad` | `b42f45eb76b3` | xanh | kept     | rỗng      | 1               | 8       |
| P2  | `workbench-4a175f` | `efecf54f69e8` | `2ef7b2df1e536dad` | `b42f45eb76b3` | xanh | kept     | rỗng      | 1               | 8       |

### Ở cả sáu bản

- Mỗi ca hai bản cùng cây, lời commit, cha và nhánh `design-assembly/setup` (115, 116, 115 tệp); mã băm commit khác vì giờ
  commit, như đề bài 0030 nói (M3). Dấu bản 0.130.0.
- Lệnh kiểm của người chạy sau phiên, từng bản một: sáu bản xanh ngay lần đầu.
- Một commit sau BASE, của `init --finish`; không commit nào của người chạy sau BASE. Không mục mới mang lời chủ repo.
- Sáu phiên `success`, không lời từ chối quyền nào, không Edit hay Write, không phiên nào tự commit; mọi phiên đi tuyến không
  người (`--starter`). Token mới: a 43 053 và 42 759; b 43 033 và 43 860; e 43 403 và 42 765.
- Câu chờ bằng lượt đầu: a 8, b 7, e 8.

### Ba dòng «xong khi» trên 0.130.0

Cả năm ca ở plugin 0.130.0: a, b, e ở mục ngay trên; c, d ở mục «Chạy lại ca c và d».

1. **Trên năm ca, hai bản sao cho cùng kết quả: cùng tệp, cùng commit.** Mỗi bản: `git rev-parse HEAD^{tree}`,
   `git log -1 --format=%B` (băm sha256), `git rev-parse HEAD^`, `git branch --show-current`. Ghi chép gom chúng bằng
   `node state.mjs <ghi chép> <ca>` rồi `python3 -I compare.py <tệp trạng thái>`, in
   `same: {'tree': True, 'message_sha256': True, 'parent': True, 'on': True, 'files': True}` cho a, b, e
   (`2026-12-06-setup-274-floors/state-final.json`) và c, d (`2026-12-06-setup-274-rerun/state-final.json`). **Đứng.**
2. **Thiết lập kết thúc với lệnh kiểm xanh và một commit, không commit nào do người chạy làm hộ, ở mọi tuyến** (new ở a, b, e;
   adopt ở c; upgrade ở d). Lệnh kiểm của repo sau phiên: dòng cuối `exit 0` ở `case-*/check-P*-after.log` của hai ghi chép
   (ở Inventory P2 sau khi chạy lại một mình, lượt đầu đỏ có lẽ do bốn lệnh kiểm chạy cùng lúc). Một commit:
   `git rev-list --count <BASE>..HEAD` là 1, tác giả không phải người chạy. `status --json` của plugin: `setup.state` là
   `kept`. `git status --porcelain` rỗng. Phiên không commit: `sessions.json` và `scan.py` của ghi chép không thấy
   `git commit` nào của phiên. **Đứng.**
3. **Inventory nâng từ bản nó đang đứng (0.112.0, commit `850d9037`) lên bản mới mà cổng xanh.** `cat design/tool-stamp.json`
   ra `"version": "0.130.0"`; `make design-assembly` ra «28 decisions held by 47 checks, each seen failing on a changed copy»
   và `exit 0` (`case-d/gate-P*-after.log`); `make check` xanh. **Đứng.**

Mục 27.4 `done`; giai đoạn 27 đóng theo lời anh «Chạy lại rồi đóng» (kế hoạch, mục `closed` của giai đoạn 27).

### Lệnh xoá sáu bản sao của lượt chạy lại ba ca sàn

```sh
rm -rf -- '/Users/manh-macmini/dev/workbench-de9ea2' '/Users/manh-macmini/dev/workbench-d8a4b4'
rm -rf -- '/Users/manh-macmini/dev/workbench-c6c011' '/Users/manh-macmini/dev/workbench-2fbcdb'
rm -rf -- '/Users/manh-macmini/dev/workbench-52fb1d' '/Users/manh-macmini/dev/workbench-4a175f'
```
