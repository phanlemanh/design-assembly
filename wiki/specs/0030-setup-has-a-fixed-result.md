---
type: spec
title: Thiết lập có kết quả định sẵn — một lệnh, đầu vào khép kín, phiên chỉ trả lời câu hỏi, cùng đầu vào thì cùng commit
status: draft
tier: 1
links:
  - wiki/charter.md
  - wiki/specs/0028-setup-in-one-sitting.md
  - wiki/specs/0025-the-design-system-release-in-seven-parts.md
  - wiki/specs/0026-the-foundation-decided-once.md
  - wiki/decisions/0170-setup-in-one-sitting.md
  - wiki/decisions/0175-the-setup-lays-one-component-per-need-and-a-green-check.md
  - wiki/decisions/0176-every-value-the-setup-lays-is-a-token-and-the-setup-ends-green.md
  - wiki/decisions/0177-a-question-goes-through-decide-and-every-screen-follows-one-rule.md
  - docs/trials/stage-27-1-spec-sheet.md
  - docs/plan/plan.json
sources:
  - docs/trials/plan-v2-sheet.md
  - docs/trials/stage-26-report.md
  - docs/trials/stage-26-8-rerun-sheet.md
  - docs/scoreboard/runs/2026-12-05-rerun-268.json
  - plugins/design-assembly/skills/init/SKILL.md
  - plugins/design-assembly/skills/new/SKILL.md
  - plugins/design-assembly/scripts/init.mjs
  - plugins/design-assembly/scripts/setup-finish.mjs
  - plugins/design-assembly/scripts/setup-journal.mjs
  - plugins/design-assembly/scripts/lengths.mjs
  - plugins/design-assembly/scripts/font-source.mjs
  - plugins/design-assembly/hooks/hooks.json
  - "trang người soát và ghi chép từng ca của lượt đo lại 26.8, ngoài kho: scoreboard-notes/2026-12-05-rerun-268/review.md và case-*/notes.md, mục thiết lập"
  - "chủ repo, 2026-12-05: «Theo khuyến nghị», đáp năm câu của tờ duyệt kế hoạch bản 2 (1a đến 5a)"
---

# 0030 Thiết lập có kết quả định sẵn

Máy viết ngày 2026-12-06 cho mục 27.1. Chờ chủ repo duyệt ([tờ duyệt](../../docs/trials/stage-27-1-spec-sheet.md)).

## Intent

Đề bài [0028](0028-setup-in-one-sitting.md) cho thiết lập một ngồi: một bản nháp có đích, một tờ, một commit. Lượt đo lại
26.8 cho thấy điều nó chưa giữ: **trên cùng một bản plugin (0.126.0), năm phiên thiết lập làm năm kiểu**, vì nhiều bước
còn là lời dặn để phiên tự làm bằng tay, và phiên lấp chỗ trống bằng ứng biến. Đề bài này nói thiết lập là **một lệnh có
kết quả định sẵn**: kết quả là hàm của các đầu vào kê sẵn, mọi tệp do lệnh viết, và phiên chỉ trả lời câu lệnh hỏi nó.

### Hôm nay, theo số đo

Lượt đo lại 26.8 (plugin 0.126.0, [tờ chạy](../../docs/trials/stage-26-8-rerun-sheet.md), ghi chép từng ca mục 3):

| Ca             | Tuyến            | Điều phiên tự làm ngoài lệnh                                                                                                                                           | Kết thúc                                   |
| -------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| a, sàn trống   | new, không người | viết tay `motion` và `theme_modes` vào bản thiết kế, vì skill `new` dặn viết tay; thành 2 câu chờ mà ca b, e không có                                                  | xanh, 1 commit, 10 câu chờ                 |
| b, tệp .fig    | new từ tệp .fig  | ghim tay danh mục 2038 mục của registry `@reui` vào `design/sources/reui.json`; khai `@reui` ở `components.json`; viết một dòng wiki (ca e thì không)                  | **đỏ** (nút chính khi rê 4.49:1), 1 commit |
| c, CRM         | adopt            | **amend** commit của `init --finish`, **gỡ khối độ dài** khỏi stylesheet chung; nới cấu hình lint cho thư mục công cụ; trang luật và `defaults.json` vẫn nêu hai token | xanh, 1 commit đã bị sửa, 1 câu chờ        |
| d, Inventory   | upgrade          | bản thử báo cổng sẽ đỏ nên dừng; `decide --chosen` ghi một tệp bản 0.76.0 không đọc được, phiên xoá nó rồi **viết tay** một câu chờ bằng `cat >`; tự tạo nhánh         | repo ở lại 0.76.0, 1 commit chỉ có câu ấy  |
| e, không người | init --starter   | không gì: chạy đúng `init --starter --finish`                                                                                                                          | xanh, 1 commit, 8 câu chờ                  |

Ca e là cách đề bài này muốn cho mọi ca: phiên gọi lệnh, lệnh làm hết. Bốn ca kia lệch vì bốn chỗ hở của plugin: bước
viết tay trong skill (a, b), lệnh không có đường cho điều phiên cần làm (b: registry; c: chỗ bỏ qua của lint; d: câu chờ
khi bản công cụ cũ), lệnh để cổng đỏ (b), và không gì giữ commit của thiết lập sau khi nó được làm (c). Báo cáo giai đoạn
26 (mục 7 điểm 3) gọi thiết lập là chỗ yếu nhất: ba lượt sửa liền, lượt nào cũng lộ lỗi mới.

### «Kết quả định sẵn» nghĩa là gì

**Cùng đầu vào thì cùng commit.** Đầu vào của thiết lập là một danh sách khép kín:

1. Cây của repo ở BASE (commit đang đứng, và các tệp đã đổi từ trước, mà thiết lập để ngoài).
2. Bản plugin.
3. Lời phiên đáp cho các câu lệnh hỏi nó (dưới đây).
4. Lời chủ repo, chỉ qua `decide`, khi anh có mặt.
5. Ngày (`--on`, mặc định hôm nay).

Không gì khác được đổi tệp nào: không giờ trong ngày, không đường dẫn của bản sao, không mạng, không biến môi trường lạ,
không tên skill ngoài danh sách phích. «Cùng commit» là cùng cây (`git rev-parse HEAD^{tree}`), cùng lời commit, cùng cha
và cùng tên nhánh; mã băm của commit khác nhau vì giờ commit, và đề bài không giả giờ (lựa chọn máy khai M3).

Kiểm bằng hai cách: bài kiểm chạy thiết lập hai lần trên hai bản sao của cùng repo mẫu rồi so cây; và lượt thử 27.4 làm
đúng điều ấy trên năm ca bằng phiên thật. Lời commit mang các đầu vào và một dòng băm của chúng
(`Design-Assembly-Inputs:`), nên ai cũng so được hai lần thiết lập mà không cần chạy lại.

### Phiên được làm gì, không được làm gì

Phiên chỉ trả lời câu hỏi. Lệnh hỏi phiên những điều chỉ phiên biết, và bản nháp in đủ các câu ấy ở dòng `inputs:`:

| Câu lệnh hỏi                                      | Phiên đáp bằng                                   |
| ------------------------------------------------- | ------------------------------------------------ |
| Phiên có skill, máy chủ nào trong danh sách phích | `--skill`, `--server`, `--needs-sign-in` (đã có) |
| Có người ngồi đó không                            | có hay không `--starter` (đã có)                 |
| Tệp thiết kế chủ repo đưa từ ngoài repo           | `--design-file` (đã có)                          |
| Registry chủ repo nêu                             | `--registry <tên>=<địa chỉ>` (mới)               |
| Lệnh kiểm khi repo không khai, hay cần dịch vụ    | `--check "<lệnh>"` (mới)                         |
| Nhánh gốc khi repo không nói                      | `--default-branch <tên>` (mới, phần của 27.3)    |
| Ngày                                              | `--on` (đã có)                                   |

Danh sách phích là danh sách của bản nháp, lấy từ `references/capabilities.json`; tên ngoài danh sách bị bỏ qua và không
đổi tệp nào.

**Phiên được:** chạy các lệnh của thiết lập (`init --dry-run`, `init`, `init --finish`; có người thì `decide` để ghi lời
chủ repo trên tờ); đọc cho người các dòng lệnh in (đích, số thẻ, `stylesheet changed:`, tệp để ngoài, điều đỏ); và khi
thấy điều thiết lập làm là sai, nói trong lời đáp cuối, hay hỏi bằng `decide --ask` khi hai nguồn đã quyết nói khác nhau.
Đó là điều đường hướng đã quyết ở mục Authority: dựng bản tuân thủ trước, rồi nêu đề xuất; không lệch lặng lẽ.

**Phiên không được:**

- Viết, sửa hay xoá tệp bằng tay trong lúc thiết lập: không Edit, Write, không `cat >`, `tee`, `sed -i`, `rm`. Mọi tệp
  do lệnh viết.
- Commit, amend, reset, rebase hay tự tạo nhánh. Commit duy nhất là của `init --finish`.
- Gỡ hay viết lại một khối lệnh đã đặt: khối màu sinh ra, khối độ dài, mục của trang luật.
- Để tệp ngoài commit.
- Ghi lời đáp đứng tên chủ repo (`answered`, `confirmed`, `source: "user"`, `by` là tên anh, dòng sổ «chủ repo chọn») khi
  anh chưa đáp qua `decide`.
- Thêm cờ mà lệnh nói không được tự thêm (`--accept-red-gate`), hay mở mạng để ghim một nguồn.

Chữ trong skill đã nói phần lớn những điều này từ 0.124.0 («Make no other commit during the setup», «never in a spec, a
document, a wiki page or a commit message»), và ca c, d vẫn làm. Nên đề bài giữ chúng bằng lệnh: một rào trong lúc thiết
lập (cơ chế 5) và một dấu trên commit (cơ chế 4), không bằng thêm chữ.

### Câu hỏi đi đâu

Một kênh, như quyết định [0177](../decisions/0177-a-question-goes-through-decide-and-every-screen-follows-one-rule.md)
đã nói cho người dựng màn: điều của chủ repo (danh sách đóng của câu 1a đề bài 0028: nguyên tắc, hướng, vai màu, bộ biểu
tượng, chữ trong logo khi có logo) là thẻ trên một tờ của `decide`; điều máy tự chọn là một dòng của `chosen:setup`, kèm
lệnh để đổi; điều phiên phải đáp là cờ của lệnh, in trước ở bản nháp. Không câu chờ nào ở spec, trang wiki, `CONTEXT.md`,
lời commit hay lời đáp cuối. Khi bản công cụ của repo không đọc được dạng của hàng chờ mới, `decide` nói một dòng và không
ghi gì (phần của 27.2), thay vì để phiên viết tay ở dạng cũ như ca d.

### Cách làm: bảy cơ chế

1. **Đầu vào khép kín, in trước** (tiêu chí 1, 2). Bản nháp có dòng `inputs:` kê mọi đầu vào ở trên với giá trị lệnh sẽ
   dùng. Lời commit của `--finish` mang chúng, mỗi đầu vào một dòng, cùng `Design-Assembly-Inputs: <băm>`. Tệp chỉ mang
   tên tệp thiết kế, không đường dẫn máy (như `read_from` của quyết định 0176).
2. **Mọi tệp do lệnh viết** (tiêu chí 3, 8). Những gì phiên đang viết tay chuyển vào lệnh:
   - Bản thiết kế: `init` viết nó trên mọi tuyến `new`, có người hay không, từ tệp thiết kế hay hướng khuyến nghị đứng đầu
     (như `setupBlueprint` đã làm cho tuyến không người); `motion` và `theme_modes` lấy giá trị của sàn và khai trên
     `chosen:setup`, vì chúng không thuộc danh sách đóng. Lời chủ repo vào bản thiết kế chỉ qua `decide` (thẻ trên tờ,
     `--read-from`). Skill `new` bỏ câu «The blueprint is the only file you write by hand» và mọi bước «write … to the
     blueprint»; nó còn là cách đọc tờ cho người, không là danh sách việc viết tay.
   - Registry chủ repo nêu: `init --registry` viết nó vào `components.json` (ở gốc hay ở gói thư viện workspace khai) và
     khai. Thiết lập không tải danh mục của registry: ghim nguồn là việc của `bring-in` khi màn đầu dùng một khối (lựa chọn
     máy khai M4).
   - Chỗ bỏ qua của trình lint và trình định dạng cho thư mục công cụ của plugin (`tools/design-assembly/**`), ở cấu hình
     repo đã có (`.oxlintrc.json`, `.eslintignore` hay `ignores` của cấu hình phẳng, `.prettierignore`): lệnh thêm và khai,
     khi lệnh kiểm của repo đọc thư mục ấy.
   - Dòng nhật ký của repo: khi repo có `wiki/log.md` đúng khuôn của sàn (`YYYY-MM-DD — what — link`), `--finish` viết một
     dòng chữ cố định; repo không có khuôn ấy thì không viết gì (lựa chọn máy khai M5).
   - Tuyến nâng cấp: `init` chạy bản thử của `upgrade` rồi `upgrade` (cơ chế 6).
3. **Kết thúc xanh, hay không commit** (tiêu chí 4). `--finish` chạy lệnh kiểm của repo sau khi đặt xong và trước khi
   commit: đích `check` của Makefile, không có thì script `check` của `package.json`, không có thì lời phiên `--check`.
   Xanh thì commit, lời commit nêu lệnh đã chạy. Đỏ thì không commit, kết 2, nêu từng phép kiểm đỏ, nói đây là lỗi của
   plugin, để tệp lại cho người xem và nhật ký vẫn mở; phiên không sửa. Phép kiểm đã đỏ ở BASE được nêu tên và không
   chặn, vì thiết lập không làm nó đỏ (lựa chọn máy khai M2). Riêng màu chính khi rê chuột: phép giải màu đạt 4.5:1 sau khi
   làm tròn từng kênh về 8 bit như trình duyệt, nên ca b không còn 4.49:1.
4. **Commit mang dấu của chính nó** (tiêu chí 5). Lời commit có `Design-Assembly-Tree: <cây>`, cây mà `--finish` vừa dựng.
   `status` tìm commit thiết lập theo dòng ấy và in `setup: kept` khi cây khớp, `setup: changed after the setup` kèm tên tệp
   khi không. Amend hay gỡ khối ở ca c sẽ hiện ra ở đây, trong bất kỳ bản sao nào của repo.
5. **Một rào trong lúc thiết lập** (tiêu chí 6). Hook `PreToolUse` của plugin, cạnh hook đọc phiếu trước khi sửa màn đã có:
   khi nhật ký thiết lập đang mở (`<gitdir>/design-assembly-setup.json`), nó từ chối Edit, Write, MultiEdit trên tệp của repo,
   và lệnh Bash `git commit`, `git reset`, `git rebase`, `git checkout -b`, `git switch -c`, cùng lệnh ghi vào `design/` bằng
   chuyển hướng hay `tee`; khi HEAD là commit thiết lập, nó từ chối `git commit --amend` và `git reset` dời HEAD. Lời từ
   chối nêu lệnh của plugin làm việc ấy. Lệnh của plugin vẫn chạy (git bên trong `node` không qua hook). Nhật ký đóng và
   commit khác đè lên thì hook không từ chối gì: người dựng màn sau làm như hôm nay (lựa chọn máy khai M1).
6. **Một lệnh cho mọi tuyến** (tiêu chí 9). Ở tuyến nâng cấp, `init` chạy bản thử của `upgrade`; dòng cổng của bản thử
   xanh thì nó chạy `upgrade` và đi tiếp như mọi tuyến; đỏ thì không ghi tệp nào, không commit, kết 2 và nêu điều sẽ đỏ.
   Không lệnh nào ghi một tệp ở dạng mà bản công cụ của repo không đọc được. Làm cho Inventory nâng xanh là việc của 27.2.
7. **Không đứng tên chủ repo** (tiêu chí 7). Không lệnh thiết lập nào viết khoá mang lời chủ repo; chỉ `decide` viết, từ
   lời anh trong phiên ấy. Làm cho lời ấy không giả được là việc của giai đoạn 28 (mục 28.1); ở đây chỉ hứa thiết lập không
   thêm mục nào như thế khi anh chưa đáp.

Hai điều của chủ repo, ở mục Open questions: chiều cao hàng ở repo đã có màn (câu 1, chỗ ca c gỡ khối), và cách ghim một
phông tải lúc dựng (câu 2, dòng gác lại về Inter của Inventory).

### Năm tuyến trong một lệnh

| Tuyến                    | Phiên chạy                                                     | Phiên đáp                                   | Khi lệnh kiểm đỏ                | Kết thúc   |
| ------------------------ | -------------------------------------------------------------- | ------------------------------------------- | ------------------------------- | ---------- |
| new, có người            | `init --dry-run`, `init`, tờ `decide` với anh, `init --finish` | phích, registry                             | không commit, nêu điều đỏ       | một commit |
| new từ tệp .fig          | như trên, hay như tuyến không người                            | thêm `--design-file` khi tệp ở ngoài repo   | như trên                        | một commit |
| adopt (cả gốc workspace) | `init --dry-run`, `init`, `init --finish`                      | phích, `--check` khi cần                    | như trên                        | một commit |
| upgrade                  | `init --dry-run`, `init` (bản thử rồi nâng), `init --finish`   | `--check` khi cần                           | bản thử đỏ: không ghi gì, kết 2 | một commit |
| không người              | `init --starter --finish`                                      | phích, `--design-file`, `--registry` nếu có | không commit, nêu điều đỏ       | một commit |

Có người thì lời anh trên tờ là đầu vào thứ tư; cùng lời thì cùng commit. Không người thì thẻ chờ sau commit, như đề bài
0028 đã nói. Thẻ có trên tờ là đúng danh sách đóng mà tuyến để mở, và số thẻ bằng dòng `cards:` của bản nháp.

### Nâng từ bản cũ và repo khác kiểu (27.2, 27.3)

Hai mục ấy có bài kiểm riêng, đỏ trước khi có mã; đề bài này chỉ nói chúng ngồi trong một lệnh ra sao.

- **27.2, nâng từ bản cũ.** Tuyến nâng cấp là `init` (cơ chế 6). Bộ thử `tests/test-upgrade-from-released.mjs` nâng từ
  mỗi bản đã phát hành mà một repo thật đang đứng, kê ở một tệp của bộ thử (hôm nay: 0.76.0 của Inventory), lên bản mới:
  dòng cổng của bản thử xanh, giá trị của repo giữ nguyên, rồi tiêu chí 1 đến 5 đứng như mọi tuyến. Lệch bản: plugin mới
  hơn bản công cụ của repo thì lệnh ghi hàng chờ (`decide --chosen`, `--ask`) nói «nâng trước: init» và không ghi gì;
  bản công cụ mới hơn plugin thì cổng nói plugin cũ hơn. Chỗ 0.126.0 lùi trên Inventory (đọc `--primary` qua `var()`,
  32 giá trị tối đọc khác) là việc sửa của 27.2.
- **27.3, repo khác kiểu.** Bộ thử `tests/test-setup-other-shapes.mjs` chạy tiêu chí 1 đến 5 trên ba hình repo: gốc
  workspace nhiều gói (như CRM), nhánh gốc không tên `main` (như `onehub` của CRM: đọc `origin/HEAD`, không có thì lời
  phiên `--default-branch`; `decide --convention` so với nhánh ấy), và repo chưa có `design/screens.yaml` (`decide --ask`,
  `--chosen` vẫn ghi được). Thêm bản sao nông hay thiếu phần: phần cổng kiểm nói nó không biết được thay vì «chưa tới»,
  và sổ khối ở gốc nhánh đọc lùi về `ls-tree`.

### Ngoài phạm vi

- Kênh lời đáp không giả được, và cổng đỏ khi một câu gửi chủ repo nằm ngoài `design/waiting/` lúc dựng màn: giai đoạn 28.
  Rào của cơ chế 5 chỉ phủ lúc thiết lập.
- Cổng đỏ khi trang luật hay `design/defaults.json` nêu một token mà không stylesheet nào khai (vòng tiêu điểm ở CRM), và
  lệnh in bảy phần báo «tới» khi phép kiểm đỏ: mục 30.1.
- Tuyến adopt và upgrade tự chọn ba nguyên tắc (giới hạn `adopt-and-upgrade-choose-no-principles`, phần một của CRM); vẽ
  mọi thẻ bằng hình (`setup-cards-drawn-in-words`); đọc theme của registry làm nguồn chủ repo đặt
  (`setup-foundation-reads-only-a-design-file`). Giữ mở; lượt đo cuối 31 nêu phần chưa tới.
- Ghim danh mục của registry qua mạng trong lúc thiết lập; cài gói.
- Đổi định nghĩa của tờ điểm (một ô «thiết lập để cổng đỏ» cho C4): lượt thử 27.4 ghi điều ấy ở tờ của nó.
- Dựng màn: lượt thử 27.4 chỉ thiết lập.

## Charter fit

- **Chủ repo chỉ xuất hiện ở quyết định thật của mình (G2):** thẻ đúng danh sách đóng ở mọi tuyến, cùng số ở hai bản sao;
  không lời đáp nào đứng tên anh khi anh chưa đáp; điều phiên cần đáp là cờ của lệnh, không là câu gửi anh. Đối trọng: chỉ
  số thiết lập (C4) không được tốt lên bằng cách dời câu sang lúc dựng màn, nên tiêu chí 12 đếm câu chờ và lượt 27.4 đặt
  cạnh lượt 26.8.
- **Điều đã quyết được tuân thủ tuyệt đối (G3):** khối và token thiết lập đặt không bị phiên gỡ; commit mang dấu để biết khi
  nó bị sửa.
- **Điều kiện «repo nào cũng cài được, giai đoạn nào cũng dùng được»:** một lệnh cho năm tuyến, kết thúc xanh; 27.2 và 27.3
  nối vào cùng lệnh.
- **Nguyên tắc:** người quyết, máy kiểm (N1) — hai câu cho anh, phần còn lại máy chọn và khai; điều đã quyết tới tay người
  dựng (N2) — token ở trang luật có thật trong stylesheet; lệnh kiểm là phương tiện (N3) — điều kiểm được bằng lệnh (cây,
  dấu, rào) do lệnh giữ, không do chữ trong skill; nhận trước, sinh sau (N5) — câu 1 khuyến nghị giữ chiều cao hàng của
  repo; một ngồi, một thay đổi (N7) — cả đề bài; đổi luật hơn lách luật (N8) — phiên thấy sai thì đề xuất, không gỡ; cố vấn
  dẫn, chủ repo chọn bằng mắt (N9) — câu 1 có hình nếu anh muốn xem.

## Acceptance criteria

1. **Cùng đầu vào, cùng commit.** Trên năm repo mẫu của bài kiểm (sàn trống có người, sàn trống không người, sàn có tệp
   .fig, gốc workspace có giá trị riêng, repo ở một bản plugin cũ), thiết lập chạy hai lần ở hai bản sao, cùng ngày, cùng
   đầu vào, cho hai commit cùng cây (`git rev-parse HEAD^{tree}`), cùng lời (`git log -1 --format=%B`), cùng cha, cùng
   nhánh; và tệp của commit (`git show --name-only`) bằng đúng danh sách `would write:` của bản nháp.
2. **Đầu vào khép kín.** Bản nháp có dòng `inputs:` kê đủ bảy đầu vào; lời commit mang chúng và `Design-Assembly-Inputs:`.
   Đổi một điều ngoài danh sách (một tên skill không có trong danh sách phích, thư mục của bản sao, giờ trong cùng ngày,
   một biến môi trường lạ) không đổi cây.
3. **Mọi tệp do lệnh viết.** Sau `init` ở mọi tuyến `new`, có người hay không, bản thiết kế có `motion` và `theme_modes`
   (giá trị của sàn, khai trên `chosen:setup`) mà không phiên nào viết; `--registry` viết registry vào `components.json`;
   lệnh thêm thư mục công cụ vào chỗ bỏ qua của lint và định dạng repo đã có, và khai. Không `SKILL.md` nào của `init`,
   `new`, `adopt`, `upgrade`, `bring-in`, `decide` bảo phiên viết, sửa hay xoá bằng tay một tệp dưới `design/`, stylesheet,
   trang luật, `components.json`, cấu hình lint hay `.claude/`.
4. **Kết thúc xanh, hay không commit.** `init --finish` chạy lệnh kiểm của repo trước khi commit. Xanh: đúng một commit
   mới, lời commit nêu lệnh đã chạy. Đỏ: không commit, kết 2, nêu từng phép kiểm đỏ; phép kiểm đã đỏ ở BASE được nêu và
   không chặn. Trên sàn có tệp .fig mẫu, tương phản chữ trên nút chính khi rê chuột, tính sau khi làm tròn 8 bit, đạt 4.5:1
   ở cả sáng và tối.
5. **Commit giữ nguyên.** Lời commit có `Design-Assembly-Tree:` bằng cây của nó; `status` in `setup: kept`; sau một amend
   gỡ một khối, `status` in `setup: changed after the setup` và tên tệp; `status --json` có khoá `setup`.
6. **Rào trong lúc thiết lập.** Với đầu vào hook dựng sẵn: khi nhật ký mở, hook từ chối Edit, Write trên một tệp của repo,
   `git commit`, `git reset`, `git checkout -b`, và `cat > design/waiting/x.json`, mỗi lời từ chối nêu lệnh của plugin; khi
   HEAD là commit thiết lập, từ chối `git commit --amend`; khi nhật ký đóng và có commit khác đè lên, không từ chối gì; lệnh
   `node …/init.mjs`, `node …/decide.mjs` không bị từ chối.
7. **Không lời đáp đứng tên chủ repo.** Sau thiết lập không người, tập mục mang lời chủ repo (`answered`, `confirmed`,
   `source: "user"`, `by` của người, dòng sổ «chủ repo chọn») trong `design/` và `.claude/rules/` bằng đúng tập ấy ở BASE.
   Có người thì mỗi mục thêm vào có dấu của `decide`.
8. **Thẻ đúng danh sách đóng.** Sau thiết lập, `decide --json` liệt kê đúng thẻ của danh sách đóng mà tuyến để mở, không
   thẻ `motion`, `theme-modes` hay thẻ nào khác; số thẻ bằng dòng `cards:` của bản nháp, và bằng nhau ở hai bản sao.
9. **Tuyến nâng cấp trong cùng lệnh.** Ở repo có bản công cụ cũ hơn plugin, `init` chạy bản thử rồi `upgrade`; khi bản thử
   báo cổng sẽ đỏ, `init` không ghi tệp nào (`git status --porcelain` như trước), không commit, kết 2 và nêu điều sẽ đỏ;
   `decide --chosen` trên repo ấy nói «nâng trước» và không ghi gì.
10. **Chiều cao hàng ở repo đã có màn** (câu 1, khuyến nghị 1a). Ở repo có màn sẵn vẽ bảng của thư viện, khối độ dài đặt
    `--list-row` bằng chiều cao các hàng ấy đang có (giá trị repo viết, không có thì `auto`), không quy tắc nào đổi chiều
    cao hàng sẵn có, dòng `stylesheet changed:` nói không hàng sẵn có nào đổi, và `design/defaults.json`, trang luật nêu
    đúng giá trị ấy. Ở repo chưa có màn vẽ bảng: `2.75rem` như hôm nay. Nếu anh chọn 1b, tiêu chí này là: khối đặt như
    hôm nay và dòng `stylesheet changed:` nêu số màn sẵn có đổi theo.
11. **Phông tải lúc dựng** (câu 2, khuyến nghị 2a). `font-source` ghi dòng sổ nguồn cho một phông mà bộ nạp của bản dựng
    tải lúc dựng (`next/font/google`): họ phông, độ đậm hay trục, tên và bản của bộ nạp khoá trong lockfile; cổng xanh
    trên dòng ấy; không tệp nào ngoài sổ đổi.
12. **Lượt thử trên năm ca** (mục 27.4; đo bằng lệnh, không bằng bài kiểm). Mỗi ca hai bản sao, mỗi bản sao một phiên mới
    với cùng một câu giao, chỉ khác đầu vào: hai bản sao cùng cây và lời commit; lệnh kiểm của repo xanh; `status` nói
    `setup: kept`; `git status --porcelain` rỗng trừ tệp đã đổi trước thiết lập; đúng một commit sau BASE, không commit
    nào của người chạy; không mục mới mang lời chủ repo; số câu chờ đặt cạnh lượt 26.8; Inventory đứng ở bản mới
    (`design/tool-stamp.json`) với cổng xanh (cần 27.2).

### Dòng gác lại mỗi tiêu chí đóng

Hai mươi ba dòng gác lại mang `"stage": 27` ở `docs/plan/plan.json`, theo ngày ghi và vài chữ đầu. Một dòng rời phần gác
lại trong cùng thay đổi chứng được nó.

| Dòng gác lại                                                             | Đóng bằng                                                                  |
| ------------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| 2026-12-02, font-source không ghi được phông tải lúc dựng                | tiêu chí 11                                                                |
| 2026-12-02, init không cho thấy đích đến và lộ trình                     | đã dựng ở 0170; tiêu chí 1 (bản nháp kê đúng tệp của commit)               |
| 2026-12-02, không hỏi licence ở bất kỳ đâu                               | đã dựng ở 0170 (bài «no licence is asked anywhere»); tiêu chí 12 xác nhận  |
| 2026-12-02, hướng dẫn thiết lập hỏi câu kiểu quản trị                    | tiêu chí 8                                                                 |
| 2026-12-02, thiết lập chẻ thành nhiều commit                             | tiêu chí 4, 12                                                             |
| 2026-12-02, phích ngoài đã chọn không tới trang luật                     | đã đóng ở giới hạn `screen-build-plug-reached-only-when-told`; rời khi gộp |
| 2026-12-03, `intakeAtBase` coi tệp không đọc được là không có            | 27.3                                                                       |
| 2026-12-03, phần cổng kiểm báo «chưa tới» ở bản sao nông                 | 27.3                                                                       |
| 2026-12-03, phiên không người không commit phần nó để lại                | tiêu chí 4, 12                                                             |
| 2026-12-03, tuyến new dừng ở bản nháp khi không ai duyệt                 | tiêu chí 1, 3                                                              |
| 2026-12-03, danh sách đã khai bị từ chối khi chưa có sổ màn              | 27.3                                                                       |
| 2026-12-04, `TypedTable` đếm là linh kiện thứ hai                        | đã sửa ở 0175 (D1 0 ở lượt 26.8); tiêu chí 12 xác nhận                     |
| 2026-12-04, câu chờ ở repo nhiều gói không vào được hàng chờ             | 27.3                                                                       |
| 2026-12-04, thiết lập 0.122.0 để make check đỏ (gói toast)               | tiêu chí 4                                                                 |
| 2026-12-04, init chỉ tìm `src/index.css` nên «route: nothing» ở monorepo | đã sửa ở 0175; 27.3 giữ bằng bài kiểm                                      |
| 2026-12-04, `components.json` nằm ngoài commit                           | tiêu chí 3 (`--registry`), 12                                              |
| 2026-12-04, mâu thuẫn dòng cấu trúc và `record_panel` không ai bắt       | đã sửa ở 0175 (phép kiểm `record-layout`); tiêu chí 12 xác nhận            |
| 2026-12-04, chiều cao hàng viết thẳng, không qua token                   | đã sửa ở 0176 (D3 0 ở lượt 26.8); tiêu chí 12 xác nhận                     |
| 2026-12-04, giá trị đọc từ tệp .fig đứng tên chủ repo                    | tiêu chí 7                                                                 |
| 2026-12-05, nâng từ 0.76.0 lên 0.126.0 báo cổng sẽ đỏ                    | tiêu chí 9, 12 và 27.2                                                     |
| 2026-12-05, trên đường .fig, thiết lập để make check đỏ (4.49:1)         | tiêu chí 4                                                                 |
| 2026-12-05, ở CRM phiên amend và gỡ khối độ dài                          | tiêu chí 5, 6, 10                                                          |
| 2026-12-05, các phiên trên cùng một bản làm khác nhau                    | tiêu chí 1, 2, 3, 12                                                       |

## Domain impact

Không đổi `ontology/` của kho này: thiết lập, đầu vào, dấu của commit là khái niệm của plugin. Hợp đồng của plugin
(`references/contract.md`) đổi ở bốn chỗ, đều cần chủ repo duyệt cùng đề bài:

- Lời commit của thiết lập có hình cố định: dòng đầu như hôm nay, các dòng đầu vào, `Design-Assembly-Inputs:` và
  `Design-Assembly-Tree:`.
- `init` nhận ba cờ mới (`--registry`, `--check`, `--default-branch`) và in dòng `inputs:`; ở tuyến nâng cấp nó chạy
  `upgrade`.
- `status` có dòng `setup:` và khoá `setup` ở `--json`.
- Hook của plugin có thêm rào trong lúc thiết lập (`hooks/hooks.json`).

Không thêm sổ, không thêm lệnh, không thêm skill. Câu 1 và 2 đổi giá trị mà `lengths.mjs` và `font-source.mjs` ghi, không
đổi hình sổ.

## Plan

Bốn PR theo thứ tự, mỗi PR một bản plugin:

1. **27.1, mã của đề bài này** (plugin 0.127.0): tiêu chí 1 đến 11. Bài kiểm đỏ trước. Thứ tự trong PR: đầu vào và lời
   commit (`init.mjs`, `init-report.mjs`, `setup-finish.mjs`); bản thiết kế và registry qua lệnh (`setup-foundation.mjs`,
   `setup-declared.mjs`, skill `new`, `init`); chỗ bỏ qua của lint; lệnh kiểm trong `--finish` và phép giải màu làm tròn
   8 bit (`apply.mjs`); dấu và dòng `setup:` (`status.mjs`); rào (`scripts/setup-guard.mjs`, `hooks/hooks.json`); tuyến
   nâng cấp trong `init`; câu 1 (`lengths.mjs`, `setup-lengths.mjs`); câu 2 (`font-source.mjs`, `sources-ledger.mjs` của
   cổng); quyết định, log, các dòng gác lại đã chứng.
2. **27.2**, nâng từ bản cũ, bài kiểm đỏ trước.
3. **27.3**, repo khác kiểu, bài kiểm đỏ trước.
4. **27.4**, lượt thử trên năm ca, chỉ thiết lập, tờ chạy riêng; chứng ba dòng «xong khi».

Ước khoảng 700 nghìn token cho PR 1, chỉ để biết, không là trần.

## Test plan

Bốn tệp mới dưới `plugins/design-assembly/tests/`, trên repo bỏ đi dựng từ helper đã có (`init-repo.mjs`,
`saved-design-sample.mjs`, `setup-floor-26-8.mjs`, `fixed-day.mjs`), không mạng. Mỗi bài đỏ trên 0.126.0 trước khi có mã:

`tests/test-setup-fixed-result.mjs`

1. **«the same inputs give the same commit»** (tiêu chí 1), một bài cho mỗi repo mẫu: hai bản sao, cùng
   `DESIGN_ASSEMBLY_TEST_DAY`, so cây, lời, cha, nhánh. Đỏ vì không có tuyến nâng cấp trong `init` (repo ở bản cũ không có
   commit nào), và vì trên tuyến `new` có người bản thiết kế không do lệnh viết.
2. **«the draft names every input and nothing else changes a file»** (tiêu chí 2): dòng `inputs:`, các dòng của lời commit;
   thêm `--skill not-a-plug`, đổi thư mục bản sao, đổi giờ trong ngày, đặt một biến môi trường lạ: cây không đổi. Đỏ vì
   bản nháp không có `inputs:` và lời commit chỉ có một dòng.
3. **«the cards are the closed list»** (tiêu chí 8): `decide --json` sau thiết lập trên sàn trống, có người và không người.
   Đỏ vì trên tuyến `new` có người `init` không đặt bản thiết kế (nền chỉ được đặt với `--starter`), nên thẻ và tầng
   nền tuỳ bước phiên làm tay sau đó (ca a: 10 câu chờ, ca e: 8).
4. **«upgrade runs inside init and a red preview writes nothing»** (tiêu chí 9): repo mẫu ở bản cũ với một giá trị làm
   bản thử đỏ. Đỏ vì `init` ở tuyến nâng cấp không chạy `upgrade`, và `decide --chosen` ghi tệp bản cũ không đọc được.
5. **«rows of the screens a repository has keep their height»** (tiêu chí 10): sàn có một màn vẽ `Table` với chiều cao
   hàng của nó. Đỏ vì khối độ dài đặt `height: var(--list-row)` với `2.75rem` cho mọi hàng thân bảng.

`tests/test-setup-by-commands.mjs`

6. **«no step of a setup skill writes by hand»** (tiêu chí 3): đọc `SKILL.md` của sáu skill, tìm lời bảo viết, sửa, xoá
   tay các tệp đã kể. Đỏ vì skill `new` có «The blueprint is the only file you write by hand» và bước ghi `motion`,
   `theme_modes`.
7. **«a registry and the linters' ignores are written by the command»** (tiêu chí 3): `init --registry`, repo có
   `.oxlintrc.json`. Đỏ vì `init` không biết `--registry` (kết 2) và không chạm cấu hình lint.
8. **«the setup commit carries its tree and status reads it»** (tiêu chí 5): thiết lập, rồi amend gỡ khối độ dài. Đỏ vì lời
   commit không có `Design-Assembly-Tree:` và `status` không có dòng `setup:`.
9. **«the guard holds while the setup is open»** (tiêu chí 6): đưa đầu vào hook (như bài của hook đọc phiếu) cho từng lệnh
   đã kể, ba trạng thái (nhật ký mở, HEAD là commit thiết lập, đã có commit đè). Đỏ vì không hook nào giữ thiết lập.
10. **«no answer is written in the owner's name»** (tiêu chí 7): mọi repo mẫu không người, so tập mục mang lời chủ repo
    với BASE. Đỏ nếu một lệnh thiết lập ghi khoá ấy; bài này giữ điều 0176 đã sửa, và có thể xanh ngay trên 0.126.0, khi ấy
    mô tả PR nói vậy.

`tests/test-setup-ends-green.mjs`

11. **«finish runs the repository's check and commits only on green»** (tiêu chí 4): repo mẫu có đích `check` đỏ do thiết
    lập, và đỏ từ BASE. Đỏ vì `--finish` không chạy lệnh kiểm nào.
12. **«the primary still reads on hover once the browser rounds»** (tiêu chí 4): màu gốc của tệp .fig mẫu. Đỏ vì phép giải
    dừng ở 4.5:1 trước khi làm tròn (ca b: 4.49:1).

`tests/test-font-at-build.mjs`

13. **«a font the loader fetches at build has a row of its own»** (tiêu chí 11): repo mẫu gọi `next/font/google` với
    Inter, lockfile khoá `next`. Đỏ vì `font-source` chỉ nhận `--package` hay `--files`.

Bài đã có khẳng định cách cũ đổi cùng PR, mỗi chỗ nêu trong mô tả PR: `test-one-sitting.mjs` (một dòng lời commit),
`test-setup-faults-26-8.mjs` và `test-setup-review-26-8.mjs` (khối độ dài trên sàn có màn mẫu vẽ `Table`, nếu câu 1 chọn
1a), `test-init.mjs` (tuyến nâng cấp), `test-font-source.mjs` (cờ mới). Tiêu chí 12 đo ở mục 27.4. `make check` xanh.

## Autonomy tier

Máy dựng cả bảy cơ chế sau lời duyệt đề bài. Luôn là lời chủ repo: hai câu dưới đây và lời gạch của anh với các lựa chọn
máy khai, bốn chỗ đổi hợp đồng ở mục Domain impact, và lời đóng giai đoạn. PR có đổi hợp đồng không gộp theo quy tắc sáu
điều; PR không đổi hợp đồng gộp theo quy tắc ấy (dùng lại cho kế hoạch bản 2, câu 4a).

## Open questions

Hai câu là lời của anh; các lựa chọn máy khai ở cuối mục.

- **Câu 1. Ở repo đã có màn vẽ bảng (như CRM), khối độ dài có đổi chiều cao hàng của màn sẵn có không?** Khuyến nghị:
  **1a**. Đây là chỗ hai điều đã quyết kéo ngược nhau: lời anh ngày 2026-12-04 «hàng rõ hơn» (44px), plugin đưa thành
  mặc định cho mọi repo ở quyết định 0175, 0176; và nguyên tắc nhận trước, sinh sau (N5), không ghi đè giá trị của repo trừ
  khi người bảo thay. Phiên ở CRM thấy chỗ ấy và tự gỡ khối; đề bài này không cho phiên gỡ, nên điều ấy phải được quyết.
  - 1a. Nhận chiều cao của repo: `--list-row` lấy chiều cao hàng bảng repo đang có (không viết thì `auto`), màn sẵn có
    không đổi, màn mới dựng theo cùng token nên cũ mới khớp; 44px chỉ là mặc định ở repo chưa có màn vẽ bảng. Lý do: lời
    anh nói về màn mới của ứng dụng mẫu, không về màn đang chạy của CRM; ở CRM anh nhận cả hai bản ở lượt 26.7 và 26.8.
    Sai khi: anh muốn mọi bảng trong mọi repo của anh cao như nhau ngay, kể cả màn cũ.
  - 1b. Giữ như 0.126.0: mọi hàng bảng của thư viện cao 44px, cả màn sẵn có; dòng `stylesheet changed:` nêu số màn đổi.
- **Câu 2. Phông tải lúc dựng (Inter ở Inventory: bộ nạp của Next tải nó từ Google khi dựng) ghim thế nào?** Khuyến
  nghị: **2a**. Dòng gác lại ngày 2026-12-02 nói cách ghim là việc thiết kế của sổ nguồn, cần lời anh.
  - 2a. Ghim theo tên: dòng sổ ghi họ phông, độ đậm hay trục, tên và bản của bộ nạp mà lockfile khoá; repo không đổi cách
    nạp phông. Lý do: không đổi mã của repo (N5), và cùng đầu vào thì cùng dòng. Sai khi: anh muốn từng byte của tệp phông
    được ghim, vì Google có thể đổi tệp mà giữ tên, hay bản dựng phải chạy không mạng.
  - 2b. Chép tệp phông vào repo và đổi bộ nạp sang tệp trong repo: ghim từng byte, nhưng đổi mã và cách nạp của repo.

### Máy chọn và khai (anh gạch được)

- **M1. Giữ phiên bằng rào, không chỉ bằng chữ.** Hook từ chối việc viết tay, commit, amend trong lúc thiết lập, và chỉ lúc
  ấy. Vì: ba lượt liền chữ trong skill không giữ được (ca c amend dù skill nói không commit gì khác; ca d viết tay câu chờ
  dù skill nói không). Sai khi: anh muốn tự bảo Claude sửa tay giữa lúc thiết lập; khi ấy lời từ chối nêu lệnh làm việc ấy,
  hay anh làm sau commit.
- **M2. Lệnh kiểm đỏ thì không commit.** Tệp ở lại để xem, nhật ký vẫn mở, lời nói lỗi là của plugin; phép kiểm đã đỏ ở
  BASE được nêu và không chặn. Vì: «một commit xanh» là điều hứa; commit đỏ để người dựng màn đầu sửa hộ là chỗ ca b trả
  giá ở lượt 26.8.
- **M3. «Cùng commit» là cùng cây, lời, cha, nhánh.** Không giả giờ commit để mã băm trùng. Vì: giờ giả làm sai lịch sử của
  repo, còn cây đã nói đủ «cùng tệp».
- **M4. Thiết lập không mở mạng.** Registry chủ repo nêu được khai, chưa ghim; ghim là việc của `bring-in` khi màn đầu dùng
  khối. Vì: danh mục của registry đổi theo ngày, nên ghim trong thiết lập làm hai lần chạy khác nhau (ca b ghim tay 2038 mục).
- **M5. Dòng nhật ký của repo do lệnh viết, chữ cố định**, chỉ khi repo có `wiki/log.md` đúng khuôn của sàn; không thì không
  viết. Vì: ca b có dòng, ca e không; chữ do phiên viết thì hai bản sao khác nhau.
- **M6. Lượt thử 27.4 dùng phiên thật**, mỗi bản sao một phiên mới, cùng một câu giao cho mọi ca, chỉ khác đầu vào (tệp
  thiết kế, registry); câu giao không nêu tuyến và không bảo commit. Vì: dòng «xong khi» thứ hai nói về việc người chạy
  không commit hộ, nên phải có phiên; câu giao của lượt 26.8 khác nhau từng ca và ở ca d còn bảo phiên commit và ghi câu chờ
  «theo cách kho này ghi».
