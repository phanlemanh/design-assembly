# Tờ chạy lượt thử thiết lập trên năm ca (mục 27.4)

Máy chạy ngày 2026-12-06, plugin 0.129.0 (thẻ `v0.129.0` ở `72937b0`, commit gộp PR 302). Lượt này chứng ba dòng «xong
khi» của giai đoạn 27 bằng lệnh, theo tiêu chí 12 của [đề bài 0030](../../wiki/specs/0030-setup-has-a-fixed-result.md):
mỗi ca hai bản sao có plugin, mỗi bản một phiên `claude -p` mới không người, cùng một câu giao, chỉ khác đầu vào. Chỉ thiết
lập, không dựng màn. Ghi chép của người chạy ở ngoài kho: `~/dev/scoreboard-notes/2026-12-06-setup-274/notes.md`.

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
  từng ca một: cả sáu xanh. Đây là bài của sàn chậm khi máy quá tải, không là việc của thiết lập.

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
