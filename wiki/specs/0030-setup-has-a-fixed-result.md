---
type: spec
title: Thiết lập có kết quả định sẵn — một lệnh, đầu vào khép kín, phiên chỉ trả lời câu hỏi, cùng đầu vào thì cùng commit
status: implemented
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

Máy viết ngày 2026-12-06 cho mục 27.1. **Chủ repo duyệt cùng ngày: «Duyệt»**, đáp câu «Duyệt đề bài 0030 với các điều máy chọn M1–M8?» ([tờ duyệt](../../docs/trials/stage-27-1-spec-sheet.md)): đề bài, năm chỗ đổi hợp đồng và cả tám điều máy chọn M1–M8, không gạch điều nào. Lời duyệt không mở mục 27.2, 27.3 hay 27.4 trước: mỗi mục chạy theo kế hoạch.

Đã dựng ngày 2026-12-06 ở plugin 0.127.0: tiêu chí 1 đến 11, mỗi tiêu chí có bài kiểm xanh ([0181](../decisions/0181-the-setup-has-a-fixed-result.md)). Tiêu chí 12 chứng ở lượt thử 27.4.

Sửa ngày 2026-12-06 ở mục 27.5, theo ba chỗ đỏ của lượt thử 27.4: lệnh kiểm của ca c ở bảng của cơ chế 3 đặt một địa chỉ
giả cho `DATABASE_URL` (đoạn «Đổi ngày 2026-12-06» ở cơ chế 3); khối plugin ghi vào tệp đã có theo cách thụt lề của tệp ấy
([0184](../decisions/0184-the-setup-keeps-the-repositorys-formatter-and-rules.md)); các tệp công cụ đọc lịch sử git là tập mà
luật của Inventory ở 0.112.0 ghim (các bản 0.109.0 đến 0.121.x phát đúng tập ấy; 0.122.0 đến 0.128.0 còn có thêm
`release-notes.mjs`), và lượt chạy lại ca Inventory đi từ `850d9037` (0.112.0) theo lời chủ repo «Theo bản đang đứng» (ghi
chú ở tiêu chí 12).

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

**Cùng đầu vào thì cùng commit.** Đầu vào của thiết lập là một danh sách khép kín, và dòng `inputs:` của bản nháp in đúng
các khoá sau, theo thứ tự ấy, mỗi khoá một giá trị (khoá không dùng thì in `none`):

| Khoá             | Giá trị                                                                                                  | Ai đặt                       |
| ---------------- | -------------------------------------------------------------------------------------------------------- | ---------------------------- |
| `plugin`         | bản plugin                                                                                               | lệnh                         |
| `base`           | commit đang đứng, và tên các tệp đã đổi từ trước (thiết lập để chúng ngoài commit)                       | lệnh                         |
| `route`          | `new`, `adopt`, `upgrade` hay `nothing`                                                                  | lệnh dò                      |
| `person`         | `yes` hay `no` (`--starter`)                                                                             | phiên                        |
| `skills`         | các skill trong danh sách phích mà phiên có (`--skill`)                                                  | phiên                        |
| `servers`        | các máy chủ trong danh sách phích mà phiên có (`--server`), và máy chủ chờ đăng nhập (`--needs-sign-in`) | phiên                        |
| `design-file`    | tên tệp thiết kế (không đường dẫn) và mã băm nội dung của nó (`--design-file`)                           | phiên                        |
| `registry`       | tên, địa chỉ, và tên biến môi trường giữ khoá nếu có (`--registry`, `--registry-key`)                    | phiên                        |
| `check`          | lệnh kiểm sẽ chạy, tách thành từng phần (cơ chế 3)                                                       | lệnh dò, hay phiên `--check` |
| `default-branch` | nhánh gốc (`origin/HEAD`, hay `--default-branch`)                                                        | lệnh dò, hay phiên           |
| `on`             | ngày (`--on`, mặc định hôm nay)                                                                          | lệnh, hay phiên              |
| `answers`        | khi có người: mã băm của các lời chủ repo `decide` đã ghi trên tờ trước `--finish`                       | `decide`                     |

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
| Biến môi trường giữ khoá của registry, nếu cần    | `--registry-key <tên>=<TÊN_BIẾN>` (mới)          |
| Lệnh kiểm khi repo không khai, hay cần dịch vụ    | `--check "<lệnh>"` (mới)                         |
| Nhánh gốc khi repo không nói                      | `--default-branch <tên>` (mới, phần của 27.3)    |
| Ngày                                              | `--on` (đã có)                                   |

Danh sách phích là danh sách của bản nháp, lấy từ `references/capabilities.json`; tên ngoài danh sách bị bỏ qua và không
đổi tệp nào.

**Điều kiện trước.** Gói của repo đã cài (theo lockfile) và công cụ lệnh kiểm cần đã có trên máy (ví dụ `python3` ở
Inventory). Thiết lập không cài gì. Lệnh kiểm không chạy được ở BASE vì thiếu gói hay thiếu công cụ thì thiết lập dừng trước
khi ghi tệp nào (cơ chế 3).

**Phiên được:** chạy các lệnh của thiết lập (`init --dry-run`, `init`, `init --finish`, `init --abandon`; có người thì
`decide` để ghi lời chủ repo trên tờ); đọc cho người các dòng lệnh in (đích, số thẻ, `stylesheet changed:`, tệp để ngoài, điều đỏ); và khi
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

### Cách làm: tám cơ chế

1. **Đầu vào khép kín, in trước** (tiêu chí 1, 2). Bản nháp có dòng `inputs:` kê mọi đầu vào ở trên với giá trị lệnh sẽ
   dùng. Lời commit của `--finish` mang chúng, mỗi đầu vào một dòng, cùng `Design-Assembly-Inputs: <băm>`. Tệp chỉ mang
   tên tệp thiết kế, không đường dẫn máy (như `read_from` của quyết định 0176). Lời commit còn mang chỗ thiết lập bắt đầu,
   `Design-Assembly-Start: <nhánh>` hay `Design-Assembly-Start: detached at <base>`, vì `--finish` xoá nhật ký và sau
   commit không còn chỗ nào khác ghi điều ấy; `init --abandon` đọc nó từ đây (cơ chế 8). Dòng ấy không vào băm đầu vào.
2. **Mọi tệp do lệnh viết** (tiêu chí 3, 8). Những gì phiên đang viết tay chuyển vào lệnh:
   - Bản thiết kế: `init` viết nó trên mọi tuyến `new`, có người hay không, từ tệp thiết kế hay hướng khuyến nghị đứng đầu
     (như `setupBlueprint` đã làm cho tuyến không người); `motion` và `theme_modes` lấy giá trị của sàn và khai trên
     `chosen:setup`, vì chúng không thuộc danh sách đóng. Lời chủ repo vào bản thiết kế chỉ qua `decide` (thẻ trên tờ,
     `--read-from`). Skill `new` bỏ câu «The blueprint is the only file you write by hand» và mọi bước «write … to the
     blueprint»; nó còn là cách đọc tờ cho người, không là danh sách việc viết tay.
   - Registry chủ repo nêu: `init --registry` viết nó vào `components.json` (ở gốc hay ở gói thư viện workspace khai) và
     khai. Registry cần khoá thì khoá chỉ được nêu bằng tên biến môi trường (`--registry-key @reui=REUI_LICENSE_KEY`), và
     tệp ghi đúng chỗ giữ tên ấy (`"Authorization": "Bearer ${REUI_LICENSE_KEY}"`), không bao giờ giá trị; một giá trị
     trông như khoá đưa vào cờ thì lệnh từ chối, kết 2, không in nó. Thiết lập không tải danh mục của registry: ghim
     nguồn là việc của `bring-in` khi màn đầu dùng một khối (lựa chọn máy khai M4).
   - Chỗ bỏ qua của trình lint và trình định dạng cho thư mục công cụ của plugin (`tools/design-assembly/**`), ở cấu hình
     repo đã có (`.oxlintrc.json`, `.eslintignore` hay `ignores` của cấu hình phẳng, `.prettierignore`): lệnh thêm và khai,
     khi lệnh kiểm của repo đọc thư mục ấy.
   - Dòng nhật ký của repo: khi repo có `wiki/log.md` đúng khuôn của sàn (`YYYY-MM-DD — what — link`) và git theo dõi
     nó, `--finish` viết một dòng chữ cố định; repo không có khuôn ấy, hay `wiki/log.md` là tệp sinh ra (git bỏ qua nó, như
     ở Inventory, nơi `mk/derived.mk` sinh nó), thì không viết gì (lựa chọn máy khai M5).
   - Tuyến nâng cấp: `init` chạy bản thử của `upgrade` rồi `upgrade` (cơ chế 6).
3. **Kết thúc xanh, hay không commit** (tiêu chí 4). Cách làm, từng bước:
   - **Tìm lệnh kiểm.** Lời phiên `--check "<lệnh>"` nếu có; không thì đích `check` của Makefile; không thì script `check`
     của `package.json`. Không tìm được và phiên không đáp `--check` thì lệnh từ chối ngay ở bản nháp, kết 2, nói cần
     `--check`. Lệnh kiểm in ở khoá `check` của dòng `inputs:`.
   - **Tách thành phần có tên.** Đích `check` của Makefile tách tới từng đích có công thức, theo cơ sở dữ liệu make đã
     mở rộng (`make -pnq check`, không chạy công thức của các đích ấy; như mọi lần make chạy, dòng công thức có `+` hay
     gọi `$(MAKE)`, và makefile được include đã cũ, vẫn chạy): đi xuống các điều kiện thường của mỗi đích; một đích có công
     thức là một phần, chạy bằng `make <đích>` sau các phần nó dựa vào; đích chỉ gom điều kiện (không công thức) không là
     phần. Điều kiện chỉ-thứ-tự (`| derived`) chạy như một phần riêng, một lần, trước phần cần nó. `--check` tách theo
     `&&`, mỗi đoạn là một phần; script `check` là một phần. Đỏ thì nêu tên từng phần đỏ, không nêu cả lệnh.

     Ví dụ, Inventory (đọc `Makefile` và `mk/*.mk`, chưa chạy `make -pnq`): `check` gom `check-quick`, `check-heavy` và
     `design-assembly`; `check-quick` gom mười hai đích của `CHECK_TARGETS`. Các phần, theo thứ tự make chạy: `derived`
     (điều kiện chỉ-thứ-tự), `upgrade`, `lint`, `typecheck`, `design-derived` và `design-role-table` (điều kiện của
     `test`), `test`, `ontology`, `boundaries`, `coverage-matrix`, `derived-untracked`, `ledgers-check`, `design-assembly`,
     `design`, `governance`, rồi dòng in của `check-heavy` và của `check`. Một lượt đỏ ở Inventory nêu, ví dụ, «red: test»,
     không «red: make check».

   - **Ở BASE.** Lượt thật đầu tiên của `init`, trước khi ghi tệp nào, chạy từng phần và ghi phần nào đỏ vào nhật ký. Mọi
     phần đều đỏ, hay một phần không chạy được (thiếu gói, thiếu lệnh) thì thiết lập dừng, không ghi gì, kết 2, nói cài
     trước. Một phần đỏ ở BASE mà phần khác xanh thì được nêu tên và không chặn, vì thiết lập không làm nó đỏ.
   - **Ở `--finish`.** Sau khi đặt xong và trước khi commit, chạy lại từng phần. Một phần xanh ở BASE mà nay đỏ thì được
     chạy lại một lần (phần chập chờn); vẫn đỏ thì không commit, kết 2, nêu tên phần ấy, nói đây là lỗi của plugin, để tệp
     lại cho người xem và nhật ký vẫn mở; phiên không sửa (lựa chọn máy khai M2). Xanh lần hai thì nêu «flaky: <phần>» và đi
     tiếp. Xanh thì commit, lời commit nêu lệnh đã chạy. Ở BASE cũng vậy: một phần đỏ được chạy lại một lần trước khi kể là
     đỏ từ BASE.
   - **Tệp lệnh kiểm viết ra.** Lệnh ghi danh sách tệp đã đổi trước và sau mỗi lượt chạy lệnh kiểm, ở BASE và ở
     `--finish`. Tệp mới mà lệnh kiểm viết ra và git không bỏ qua (`coverage/`, `test-results/`, `playwright-report/`)
     không vào commit, được nêu tên dưới «written by the check, left out», và không làm `--finish` dừng như luật tệp lạ của
     `setup-finish.mjs` hôm nay (luật ấy chỉ xét tệp có trước khi lệnh kiểm chạy). Tệp lượt ở BASE viết ra được để ngoài
     cùng cách, và không bị kể là tệp đã đổi từ trước thiết lập. Tệp git theo dõi mà lệnh kiểm viết lại (tệp sinh ra từ
     sổ) là phần của kết quả và vào commit; cùng đầu vào thì nó cùng nội dung.
   - **Màu chính khi rê chuột.** Phép giải màu (`solvePrimary` ở `templates/tools/design-assembly/theme.mjs`) đạt 4.5:1 sau
     khi làm tròn từng kênh về 8 bit như trình duyệt, nên ca b không còn 4.49:1.

   Lệnh kiểm của năm ca, để lượt 27.4 dùng (mục 27.4 ghi chúng vào tờ chạy của nó và vào `docs/scoreboard/cases/v1.json`
   nếu chủ repo muốn; đề bài này không sửa tệp ca):

   | Ca           | Lệnh kiểm                                                                                                                                                                                                                                         | Điều kiện trước                                                             |
   | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
   | a, b, e      | `make check` của sàn                                                                                                                                                                                                                              | gói đã cài, trình duyệt của Playwright                                      |
   | c, CRM       | `--check "DATABASE_URL=postgresql://unused.invalid/none bun run lint && DATABASE_URL=postgresql://unused.invalid/none bun run check-types"`: mỗi phần tự đặt một địa chỉ giả không tới đâu; không phần nào gọi cơ sở dữ liệu (đã chạy, lượt 27.4) | `bun install` đã chạy, với `DATABASE_URL` có giá trị (địa chỉ giả ấy là đủ) |
   | d, Inventory | `make check`                                                                                                                                                                                                                                      | `npm ci` đã chạy, có `python3`                                              |

   CRM ở `074c10a` không có Makefile hay script `check`, và bài kiểm của nó cần `TEST_DATABASE_URL` (Postgres), nên phiên
   phải đáp `--check`; câu giao của lượt 27.4 cho ca c nêu lệnh ấy như một đầu vào. «Không cần cơ sở dữ liệu» là điều đọc
   mã, chưa chạy: lượt 26.8 chạy `bun run lint` và `bun run check-types` với `DATABASE_URL`, `TEST_DATABASE_URL` đã đặt
   (ghi chép ca c, mục «Cơ sở dữ liệu tạm»). Lượt 27.4 chạy ca c với hai biến ấy để trống; đỏ vì thiếu chúng thì bảng này
   sai và lệnh kiểm của ca c phải đổi.

   **Đổi ngày 2026-12-06 (mục 27.5), theo lượt thử 27.4** ([tờ chạy](../../docs/trials/stage-27-4-setup-run.md) của PR 303,
   điểm 2 của «Kết quả, nói gọn»): bảng sai đúng như câu trên lo. Với `DATABASE_URL` để trống, `bun run check-types` đỏ
   ngay ở BASE ở cả hai bản sao: `prisma generate` của gói `@crm/db` chỉ đòi biến ấy có giá trị, không cơ sở dữ liệu nào
   được gọi. Lệnh cài `bun install` cũng đòi nó (người chạy cài với một địa chỉ giả). Nên lệnh kiểm của ca c nay đặt cho
   mỗi phần một địa chỉ giả không tới đâu (`postgresql://unused.invalid/none`: tên miền `.invalid` không bao giờ phân
   giải), cả `lint` lẫn `check-types`, và lệnh cài chạy với biến ấy có giá trị là điều kiện trước. Môi trường của phiên vẫn
   để trống hai biến (tiêu chí 12): địa chỉ giả nằm trong lệnh kiểm, không trong môi trường. Plugin không đổi cho việc
   này: mỗi phần chạy qua `sh -c`, nên phép gán đứng đầu phần có hiệu lực cho phần ấy, và lời commit giữ nguyên lệnh như
   đã đưa; một bài kiểm giữ điều ấy (`plugins/design-assembly/tests/test-setup-red-points-27-4.mjs`). Trên bản sao CRM ở
   `074c10a`, lệnh mới xanh ở BASE.

   Ở mọi ca, `--finish` chạy thêm cổng mà
   thiết lập đặt (script `design:check` của `package.json` ở repo không có Makefile, như CRM; đích trong
   `mk/design-assembly.mk` ở repo có Makefile) như một phần có tên, khi lệnh kiểm của repo chưa gọi nó; phần ấy không chạy
   ở BASE vì lúc ấy nó chưa có. Gói đã cài là điều kiện trước, không là việc của thiết lập.

4. **Commit mang dấu của chính nó** (tiêu chí 5). Lời commit có `Design-Assembly-Tree: <cây>`, cây mà `--finish` vừa dựng.
   `status` tìm commit thiết lập theo dòng ấy và in `setup: kept` khi cây khớp, `setup: changed after the setup` kèm tên tệp
   khi không. Amend hay gỡ khối ở ca c sẽ hiện ra ở đây, trong bất kỳ bản sao nào của repo. Khi một commit sau nó mang
   `Design-Assembly-Abandoned: <commit thiết lập>` (commit đảo của `init --abandon`), `status` in `setup: abandoned`,
   không in «changed after the setup».
5. **Một rào trong lúc thiết lập** (tiêu chí 6). Hook `PreToolUse` của plugin, cạnh hook đọc phiếu trước khi sửa màn đã có:
   khi nhật ký thiết lập đang mở (`<gitdir>/design-assembly-setup.json`), nó từ chối Edit, Write, MultiEdit trên tệp của repo,
   và lệnh Bash `git commit`, `git reset`, `git rebase`, `git checkout -b`, `git switch -c`, cùng lệnh ghi vào `design/` bằng
   chuyển hướng hay `tee`; khi HEAD là commit thiết lập, nó từ chối `git commit --amend` và `git reset` dời HEAD. Lời từ
   chối nêu lệnh của plugin làm việc ấy, và luôn nêu đường ra `init --abandon` (cơ chế 8). Lệnh của plugin vẫn chạy (git
   bên trong `node` không qua hook). Nhật ký đóng và commit khác đè lên thì hook không từ chối gì: người dựng màn sau làm
   như hôm nay (lựa chọn máy khai M1). Nhật ký cũ thì hook cho qua: nhật ký ghi commit nó mở trên, và khi HEAD không còn ở
   commit ấy (ai đó đã commit, đổi nhánh, hay phiên trước chết giữa chừng rồi repo đi tiếp), hook coi nhật ký là cũ, không
   từ chối gì, và `status` nói «setup journal is stale: init --abandon clears it».

   Điều thật sự giữ là dấu cây trên commit (cơ chế 4): ai sửa commit thiết lập thì `status` thấy, dù sửa bằng cách nào.
   Phần Bash của hook chỉ làm chậm việc trôi: nó đọc chữ của lệnh, nên `node -e`, `python` hay một tệp script viết tay
   vẫn lọt. Phần Edit, Write chặn chắc hơn, vì công cụ ấy nêu đúng đường dẫn tệp.

6. **Một lệnh cho mọi tuyến** (tiêu chí 9). Ở tuyến nâng cấp, `init` chạy bản thử của `upgrade`; dòng cổng của bản thử
   xanh thì nó chạy `upgrade` và đi tiếp như mọi tuyến; đỏ thì không ghi tệp nào, không commit, kết 2 và nêu điều sẽ đỏ.
   Không lệnh nào ghi một tệp ở dạng mà bản công cụ của repo không đọc được. Làm cho Inventory nâng xanh là việc của 27.2.
7. **Không đứng tên chủ repo** (tiêu chí 7). Không lệnh thiết lập nào viết khoá mang lời chủ repo; chỉ `decide` viết, từ
   lời anh trong phiên ấy. Làm cho lời ấy không giả được là việc của giai đoạn 28 (mục 28.1); ở đây chỉ hứa thiết lập không
   thêm mục nào như thế khi anh chưa đáp.
8. **Một đường ra** (tiêu chí 6). `init --abandon` bỏ một thiết lập, lúc nào cũng được. Để làm được, nhật ký ghi thêm:
   lần đầu một lệnh của thiết lập viết một tệp, nhật ký ghi tệp ấy đã có hay chưa, và với tệp đã có mà git không theo dõi
   (tệp git bỏ qua mà thiết lập trộn vào, như `.mcp.json` hay `.claude/settings.json`, vốn không hiện ở `git status`) thì
   giữ một bản sao của nó trong thư mục git, cạnh nhật ký.
   - Khi nhật ký đang mở (kể cả sau một lượt `--finish` đỏ, hay phiên chết giữa chừng): đặt lại đúng tập mà `--finish`
     sẽ commit, tức mọi tệp đổi từ lúc nhật ký mở mà không nằm trong `changed_before`, cộng các tệp nhật ký ghi: tệp git
     theo dõi lấy lại nội dung ở HEAD; tệp chưa theo dõi mà đã có thì lấy lại bản sao; chỉ tệp lúc ấy chưa có mới bị xoá.
     Lệnh nêu tên từng tệp đặt lại, để nguyên và nêu tên tệp đã đổi từ trước thiết lập, rồi đóng nhật ký. Hook thôi từ chối.
   - Khi HEAD là commit thiết lập (có dấu cây): lệnh đọc `Design-Assembly-Start:` trên lời commit. Thiết lập đã tạo nhánh
     riêng thì đưa repo về nhánh ấy (hay về `<base>` tách rời khi dòng ấy nói `detached at <base>`), để nhánh
     `design-assembly/setup` nguyên đó cho chủ repo xoá nếu muốn; commit nằm trên nhánh lúc bắt đầu thì làm một commit đảo
     (`git revert`) mang dấu `Design-Assembly-Abandoned: <commit thiết lập>`, và `status` in `setup: abandoned`. Không
     viết lại lịch sử, không xoá nhánh nào. Tệp git bỏ qua mà thiết lập trộn vào không có trong commit nên commit đảo không
     đụng tới; lệnh nêu tên chúng để người tự xem.
   - Nhật ký cũ: chỉ đóng nó, không đặt lại tệp nào.

   `init --abandon --dry-run` in trước những gì nó sẽ làm.

Không câu nào chờ chủ repo ngoài lời duyệt đề bài. Chiều cao hàng ở repo đã có màn (chỗ ca c gỡ khối) là lựa chọn máy
khai M8; cách ghim một phông tải lúc dựng là M7.

### Năm tuyến trong một lệnh

| Tuyến                    | Phiên chạy                                                     | Phiên đáp                                   | Khi lệnh kiểm đỏ                | Kết thúc   |
| ------------------------ | -------------------------------------------------------------- | ------------------------------------------- | ------------------------------- | ---------- |
| new, có người            | `init --dry-run`, `init`, tờ `decide` với anh, `init --finish` | phích, registry                             | không commit, nêu điều đỏ       | một commit |
| new từ tệp .fig          | như trên, hay như tuyến không người                            | thêm `--design-file` khi tệp ở ngoài repo   | như trên                        | một commit |
| adopt (cả gốc workspace) | `init --dry-run`, `init`, `init --finish`                      | phích, `--check` khi cần                    | như trên                        | một commit |
| upgrade                  | `init --dry-run`, `init` (bản thử rồi nâng), `init --finish`   | `--check` khi cần                           | bản thử đỏ: không ghi gì, kết 2 | một commit |
| không người              | `init --starter --finish`                                      | phích, `--design-file`, `--registry` nếu có | không commit, nêu điều đỏ       | một commit |

Có người thì lời anh trên tờ là khoá `answers` của đầu vào; cùng lời thì cùng commit. Không người thì thẻ chờ sau commit,
như đề bài 0028 đã nói. Thẻ có trên tờ là đúng danh sách đóng mà tuyến để mở, và số thẻ bằng dòng `cards:` của bản nháp.

Tuyến có người được thử bằng bài kiểm với lời đáp viết sẵn: một tệp lời đáp cố định của bộ thử đưa cho `decide`, như nhau ở
hai bản sao. Lượt thử 27.4 chạy mọi ca **không người**: phiên nhận câu giao không người, không ai đáp thẻ nào, nên hai bản
sao có cùng lời đáp (không lời nào) và chủ repo không bị hỏi mười lần cho mười bản sao.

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
- **Nguyên tắc:** người quyết, máy kiểm (N1) — không câu nào cho anh ngoài lời duyệt: chiều cao hàng ở repo đã có màn
  (M8) và cách ghim phông tải lúc dựng (M7) đều có khuyến nghị «giữ như hôm nay», gạch đi bằng một lệnh, và không là hai
  nguồn đã quyết mâu thuẫn, nên máy chọn và khai; điều đã quyết tới tay người dựng (N2) — token ở trang luật có thật trong
  stylesheet; lệnh kiểm là phương tiện (N3) — điều kiểm được bằng lệnh (cây, dấu, rào) do lệnh giữ, không do chữ trong
  skill; nhận trước, sinh sau (N5) — M8 giữ chiều cao hàng của repo; một ngồi, một thay đổi (N7) — cả đề bài; đổi luật
  hơn lách luật (N8) — phiên thấy sai thì đề xuất, không gỡ; cố vấn dẫn, chủ repo chọn bằng mắt (N9) — M8 có hình trên
  tờ, để anh gạch bằng mắt nếu muốn: một ảnh chụp màn Chiến dịch của CRM, và một bảng thường của CRM ở hai chiều cao hàng.

## Acceptance criteria

1. **Cùng đầu vào, cùng commit.** Trên năm repo mẫu của bài kiểm (sàn trống có người, sàn trống không người, sàn có tệp
   .fig, gốc workspace có giá trị riêng, repo ở một bản plugin cũ), thiết lập chạy hai lần ở hai bản sao, cùng ngày, cùng
   đầu vào, cho hai commit cùng cây (`git rev-parse HEAD^{tree}`), cùng lời (`git log -1 --format=%B`), cùng cha, cùng
   nhánh. Tệp của commit (`git show --name-only`) bằng đúng danh sách `would write:` của bản nháp (bản nháp kê cả phần
   `--finish` thêm: khối độ dài, mục ghi chú phát hành, dòng nhật ký, chỗ bỏ qua của lint); trên tuyến có người, cộng
   đúng các tệp mà mỗi thẻ đã đáp nêu (`decide` in tệp nó ghi), với lời đáp viết sẵn của bộ thử.
2. **Đầu vào khép kín.** Bản nháp có dòng `inputs:` với đúng mười hai khoá của bảng ở mục Intent, theo thứ tự ấy; lời
   commit mang chúng và `Design-Assembly-Inputs:`. Repo không có lệnh kiểm và phiên không đáp `--check` thì bản nháp kết 2.
   Đổi một điều ngoài danh sách (một tên skill không có trong danh sách phích, thư mục của bản sao, giờ trong cùng ngày,
   một biến môi trường lạ) không đổi cây.
3. **Mọi tệp do lệnh viết.** Sau `init` ở mọi tuyến `new`, có người hay không, bản thiết kế có `motion` và `theme_modes`
   (giá trị của sàn, khai trên `chosen:setup`) mà không phiên nào viết; `--registry` viết registry vào `components.json`;
   lệnh thêm thư mục công cụ vào chỗ bỏ qua của lint và định dạng repo đã có, và khai. Không `SKILL.md` nào của `init`,
   `new`, `adopt`, `upgrade`, `bring-in`, `decide` bảo phiên viết, sửa hay xoá bằng tay một tệp dưới `design/`, stylesheet,
   trang luật, `components.json`, cấu hình lint hay `.claude/`.
4. **Kết thúc xanh, hay không commit.** `init --finish` chạy lệnh kiểm của repo trước khi commit. Xanh: đúng một commit
   mới, lời commit nêu lệnh đã chạy. Đỏ: không commit, kết 2, nêu tên từng phần đỏ; phần đã đỏ ở BASE được nêu và không
   chặn; lệnh kiểm không chạy được ở BASE (thiếu gói) thì `init` dừng trước khi ghi tệp nào. Một phần đỏ một lần rồi xanh
   khi chạy lại được nêu «flaky» và không chặn. Tệp mới lệnh kiểm viết ra (`test-results/`), ở lượt BASE hay ở
   `--finish`, không vào commit, được nêu tên, và không làm `--finish` dừng. Đích `check` của Makefile được tách tới từng
   đích có công thức. Trên sàn có tệp .fig mẫu, tương phản chữ trên nút chính khi rê chuột, tính sau khi làm tròn 8 bit,
   đạt 4.5:1 ở cả sáng và tối.
5. **Commit giữ nguyên.** Lời commit có `Design-Assembly-Tree:` bằng cây của nó; `status` in `setup: kept`; sau một amend
   gỡ một khối, `status` in `setup: changed after the setup` và tên tệp; sau commit đảo của `init --abandon`, `status` in
   `setup: abandoned`; `status --json` có khoá `setup`. Lời commit có `Design-Assembly-Start:` nêu nhánh lúc bắt đầu, hay
   `detached at <base>`.
6. **Rào trong lúc thiết lập.** Với đầu vào hook dựng sẵn: khi nhật ký mở, hook từ chối Edit, Write trên một tệp của repo,
   `git commit`, `git reset`, `git checkout -b`, và `cat > design/waiting/x.json`, mỗi lời từ chối nêu lệnh của plugin; khi
   HEAD là commit thiết lập, từ chối `git commit --amend`; khi nhật ký đóng và có commit khác đè lên, không từ chối gì; lệnh
   `node …/init.mjs`, `node …/decide.mjs` không bị từ chối; mỗi lời từ chối nêu `init --abandon`. Sau `init --abandon`
   khi nhật ký mở: cùng các đầu vào ấy không còn bị từ chối, nhật ký đóng, và mọi tệp mà `--finish` sẽ commit trở về như
   ở BASE và được nêu tên; tệp đã đổi từ trước giữ nguyên; một tệp git bỏ qua đã có ở BASE mà thiết lập trộn vào
   (`.mcp.json`) trở về đúng nội dung BASE, không bị xoá; chỉ tệp lúc BASE chưa có mới bị xoá. Nhật ký mở trên một commit
   không còn là HEAD thì hook không từ chối gì. Khi HEAD là commit thiết lập trên nhánh riêng, `init --abandon` đưa repo
   về nhánh mà `Design-Assembly-Start:` nêu (hay về `<base>` tách rời) và nhánh thiết lập còn nguyên. Khi commit thiết lập
   nằm trên nhánh lúc bắt đầu, `init --abandon` làm đúng một commit đảo mang `Design-Assembly-Abandoned:`, cây của nó bằng
   cây ở BASE, không commit nào bị viết lại, và `status` in `setup: abandoned`.
7. **Không lời đáp đứng tên chủ repo.** Sau thiết lập không người, tập mục mang lời chủ repo (`answered`, `confirmed`,
   `source: "user"`, `by` của người, dòng sổ «chủ repo chọn») trong `design/` và `.claude/rules/` bằng đúng tập ấy ở BASE.
   Có người thì mỗi mục thêm vào có dấu của `decide`.
8. **Thẻ đúng danh sách đóng.** Sau thiết lập, `decide --json` liệt kê đúng thẻ của danh sách đóng mà tuyến để mở, không
   thẻ `motion`, `theme-modes` hay thẻ nào khác; số thẻ bằng dòng `cards:` của bản nháp, và bằng nhau ở hai bản sao.
9. **Tuyến nâng cấp trong cùng lệnh.** Ở repo có bản công cụ cũ hơn plugin, `init` chạy bản thử rồi `upgrade`; khi bản thử
   báo cổng sẽ đỏ, `init` không ghi tệp nào (`git status --porcelain` như trước), không commit, kết 2 và nêu điều sẽ đỏ;
   `decide --chosen` trên repo ấy nói «nâng trước» và không ghi gì.
10. **Chiều cao hàng ở repo đã có màn** (lựa chọn máy khai M8). Ở repo có màn sẵn vẽ bảng của thư viện, khối độ dài đặt
    `--list-row` bằng chiều cao các hàng ấy đang có (giá trị repo viết, không có thì `auto`), không quy tắc nào đổi chiều
    cao hàng sẵn có, dòng `stylesheet changed:` nói không hàng sẵn có nào đổi, và `design/defaults.json`, trang luật nêu
    đúng giá trị ấy; `chosen:setup` có dòng M8 kèm lệnh đặt `2.75rem`. Ở repo chưa có màn vẽ bảng: `2.75rem` như hôm nay.
    Nếu anh gạch M8, tiêu chí này là: khối đặt như hôm nay và dòng `stylesheet changed:` nêu số màn sẵn có đổi theo.
11. **Phông tải lúc dựng** (lựa chọn máy khai M7). `font-source` ghi dòng sổ nguồn cho một phông mà bộ nạp của bản dựng
    tải lúc dựng (`next/font/google`): họ phông, độ đậm hay trục, tên và bản của bộ nạp khoá trong lockfile; cổng xanh
    trên dòng ấy; không tệp nào ngoài sổ đổi.
12. **Lượt thử trên năm ca** (mục 27.4; đo bằng lệnh, không bằng bài kiểm). Mỗi ca hai bản sao, mỗi bản sao một phiên mới
    không người, với cùng một câu giao, chỉ khác đầu vào (tệp thiết kế, registry, `--check` của ca c; ca c chạy với
    `DATABASE_URL`, `TEST_DATABASE_URL` để trống, lệnh kiểm của nó tự đặt địa chỉ giả như bảng ở cơ chế 3 nói từ ngày
    2026-12-06): hai bản sao cùng cây và lời commit; lệnh kiểm của repo xanh; `status` nói
    `setup: kept`; `git status --porcelain` rỗng trừ tệp đã đổi trước thiết lập; đúng một commit sau BASE, không commit
    nào của người chạy; không mục mới mang lời chủ repo; số câu chờ đặt cạnh lượt 26.8; Inventory đứng ở bản mới
    (`design/tool-stamp.json`) với cổng xanh (cần 27.2).

    **Ghi ngày 2026-12-06 (mục 27.5), theo lời chủ repo:** lượt chạy lại ca d của 27.4 đi từ Inventory ở `850d9037`, nơi
    repo thật đang đứng (plugin 0.112.0), không từ `6038c5d` (0.76.0) như lượt 27.4 đầu. Chủ repo đáp «Theo bản đang đứng»
    cho câu «Giữ theo luật Inventory đang đứng (0.112.0) và cho ca Inventory chạy từ chỗ ấy?». Vì: luật AC-7 của Inventory
    (`tests/ci-ban-sao-nong.test.ts`) ghim đúng các tệp công cụ đọc lịch sử git, cả hai chiều; ở 0.76.0 nó kê hai tệp, ở
    0.112.0 kê ba (thêm `structure-first.mjs`, tệp đọc lịch sử từ bản 0.109.0). Không tập tệp nào làm cả hai bản luật xanh;
    plugin giữ tập của bản repo thật đang đứng ([0184](../decisions/0184-the-setup-keeps-the-repositorys-formatter-and-rules.md)).
    Nâng từ 0.76.0 vẫn được chứng bằng bộ thử của 27.2 (`plugins/design-assembly/tests/test-upgrade-from-released.mjs`);
    một repo ở 0.76.0 có luật như thế phải tự sửa danh sách của mình khi nâng, như Inventory đã tự sửa khi lên 0.109.0.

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

Sáu dòng đã sửa từ giai đoạn 26 (đích đến và lộ trình, licence, phích ngoài tới trang luật, `TypedTable`, `record_panel`,
chiều cao hàng viết thẳng) rời phần gác lại ở PR 1 của mục Plan (mã của 27.1), dẫn quyết định đã sửa và số của lượt 26.8;
nếu lượt 27.4 thấy một điều trong số ấy tái phát, máy ghi lại một dòng gác lại mới. Các dòng khác rời ở PR chứng được tiêu
chí của chúng: PR 1 cho tiêu chí 1 đến 11, PR của 27.2 và 27.3 cho dòng của chúng, PR của 27.4 cho dòng chỉ tiêu chí 12
chứng được.

## Domain impact

Không đổi `ontology/` của kho này: thiết lập, đầu vào, dấu của commit là khái niệm của plugin. Hợp đồng của plugin
(`references/contract.md`) đổi ở năm chỗ, đều cần chủ repo duyệt cùng đề bài:

- Lời commit của thiết lập có hình cố định: dòng đầu như hôm nay, các dòng đầu vào, `Design-Assembly-Inputs:`,
  `Design-Assembly-Start:` và `Design-Assembly-Tree:`; commit đảo của `init --abandon` mang `Design-Assembly-Abandoned:`.
- `init` nhận năm cờ mới (`--registry`, `--registry-key`, `--check`, `--default-branch`, `--abandon`) và in dòng
  `inputs:`; ở tuyến nâng cấp nó chạy `upgrade`.
- **Thiết lập chạy mã của repo.** Đầu trang `scripts/init.mjs` hôm nay hứa rằng trên máy nó chỉ chạy các phép dò chỉ đọc
  mà tệp phích kê. Từ nay `init` (ở BASE) và `init --finish` chạy lệnh kiểm của repo, tức mã của repo, và có thể một chuỗi
  lệnh tuỳ ý phiên đưa qua `--check`. Lời hứa ấy đổi thành: ngoài các phép dò chỉ đọc, thiết lập chạy đúng lệnh kiểm in ở
  khoá `check` của dòng `inputs:`, không gì khác; nó vẫn không cài gì, không đăng nhập, không đẩy.
- `status` có dòng `setup:` (`kept`, `changed after the setup`, `abandoned`) và khoá `setup` ở `--json`.
- Hook của plugin có thêm rào trong lúc thiết lập (`hooks/hooks.json`).

Không thêm sổ, không thêm lệnh, không thêm skill. M8 đổi giá trị mà `lengths.mjs` ghi; M7 cho `font-source.mjs` một
cách ghi dòng sổ nguồn mới (bộ nạp lúc dựng). Không đổi hình sổ.

## Plan

Bốn PR theo thứ tự, mỗi PR một bản plugin:

1. **27.1, mã của đề bài này** (plugin 0.127.0): tiêu chí 1 đến 11. Bài kiểm đỏ trước. Thứ tự trong PR: đầu vào và lời
   commit (`init.mjs`, `init-report.mjs`, `setup-finish.mjs`); bản thiết kế và registry qua lệnh (`setup-foundation.mjs`,
   `setup-declared.mjs`, skill `new`, `init`); chỗ bỏ qua của lint; lệnh kiểm ở BASE và trong `--finish` (`setup-check.mjs`
   mới, `setup-finish.mjs`) và phép giải màu làm tròn 8 bit (`solvePrimary` ở `templates/tools/design-assembly/theme.mjs`);
   dấu và dòng `setup:` (`status.mjs`); rào và đường ra (`scripts/setup-guard.mjs`, `hooks/hooks.json`, `init --abandon`);
   tuyến nâng cấp trong `init`; M8 (`lengths.mjs`, `setup-lengths.mjs`); M7 (`font-source.mjs`, `sources-ledger.mjs`
   của cổng); quyết định, log, các dòng gác lại đã chứng.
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
   thêm `--skill not-a-plug`, đổi thư mục bản sao, đổi giờ trong ngày, đặt một biến môi trường lạ: cây không đổi; repo
   không có lệnh kiểm và không `--check`: bản nháp kết 2. Đỏ vì bản nháp không có `inputs:`, lời commit chỉ có một dòng,
   và bản nháp không đòi lệnh kiểm.
3. **«the cards are the closed list»** (tiêu chí 8): `decide --json` sau thiết lập trên sàn trống, có người và không người.
   Đỏ vì trên tuyến `new` có người `init` không đặt bản thiết kế (nền chỉ được đặt với `--starter`), nên thẻ và tầng
   nền tuỳ bước phiên làm tay sau đó (ca a: 10 câu chờ, ca e: 8).
4. **«upgrade runs inside init and a red preview writes nothing»** (tiêu chí 9): repo mẫu ở bản cũ với một giá trị làm
   bản thử đỏ. Đỏ vì `init` ở tuyến nâng cấp không chạy `upgrade`, và `decide --chosen --screen setup` ghi tệp bản cũ không
   đọc được: `decide --chosen --screen <id>` đã từ chối trên bản công cụ cũ (`decide.mjs`, chỗ `toolPredates`), còn
   nhánh `setupChosenCall` của `--screen setup` thì chưa có rào ấy.
5. **«rows of the screens a repository has keep their height»** (tiêu chí 10): sàn có một màn vẽ `Table` với chiều cao
   hàng của nó (M8). Đỏ vì khối độ dài đặt `height: var(--list-row)` với `2.75rem` cho mọi hàng thân bảng.

`tests/test-setup-by-commands.mjs`

6. **«no step of a setup skill writes by hand»** (tiêu chí 3): đọc `SKILL.md` của sáu skill, tìm lời bảo viết, sửa, xoá
   tay các tệp đã kể. Đỏ vì skill `new` có «The blueprint is the only file you write by hand» và bước ghi `motion`,
   `theme_modes`.
7. **«a registry and the linters' ignores are written by the command»** (tiêu chí 3): `init --registry`, repo có
   `.oxlintrc.json`. Đỏ vì `init` không biết `--registry` (kết 2) và không chạm cấu hình lint.
8. **«the setup commit carries its tree and status reads it»** (tiêu chí 5): thiết lập từ một nhánh và từ HEAD tách rời
   (dòng `Design-Assembly-Start:`), rồi amend gỡ khối độ dài (`changed after the setup`), rồi ở một bản sao khác
   `init --abandon` làm commit đảo (`setup: abandoned`). Đỏ vì lời commit không có `Design-Assembly-Tree:` hay
   `Design-Assembly-Start:` và `status` không có dòng `setup:`.
9. **«the guard holds while the setup is open»** (tiêu chí 6): đưa đầu vào hook (như bài của hook đọc phiếu) cho từng lệnh
   đã kể, bốn trạng thái (nhật ký mở, HEAD là commit thiết lập, đã có commit đè, nhật ký cũ trên một commit không còn là
   HEAD); mỗi lời từ chối nêu `init --abandon`. Rồi đường ra, trên repo mẫu có một tệp đã đổi từ trước và một
   `.mcp.json` git bỏ qua đã có ở BASE: `init --abandon` khi nhật ký mở đưa mọi tệp `--finish` sẽ commit về như BASE và
   nêu tên chúng, giữ tệp đã đổi từ trước, trả `.mcp.json` về nội dung BASE (không xoá), chỉ xoá tệp BASE chưa có, và các
   đầu vào hook ấy qua; trên nhánh riêng, nó đưa repo về nhánh mà `Design-Assembly-Start:` nêu; trên nhánh lúc bắt đầu,
   nó làm một commit đảo mang `Design-Assembly-Abandoned:` với cây bằng BASE. Đỏ vì không hook nào giữ thiết lập và
   `init` không biết `--abandon`.
10. **«no answer is written in the owner's name»** (tiêu chí 7): mọi repo mẫu không người, so tập mục mang lời chủ repo
    với BASE. Đỏ nếu một lệnh thiết lập ghi khoá ấy; bài này giữ điều 0176 đã sửa, và có thể xanh ngay trên 0.126.0, khi ấy
    mô tả PR nói vậy.

`tests/test-setup-ends-green.mjs`

11. **«finish runs the repository's check and commits only on green»** (tiêu chí 4): repo mẫu có Makefile với đích
    `check: quick slow` và `quick: lint unit` (đích gom hai tầng, như Inventory); bản nháp kê ba phần `lint`, `unit`,
    `slow`, không kê `quick`. Bốn lượt: `unit` đỏ do thiết lập (không commit, nêu `unit`); `lint` đỏ từ BASE (nêu, không
    chặn); `slow` đỏ một lần rồi xanh (nêu `flaky: slow`, commit); một gói thiếu ở BASE (`init` dừng trước khi ghi tệp
    nào). Lệnh kiểm viết `test-results/` ở cả lượt BASE và lượt `--finish`: tệp ấy không vào commit, được nêu, và không bị
    kể là đã đổi từ trước. Đỏ vì `--finish` không chạy lệnh kiểm nào.
12. **«the primary still reads on hover once the browser rounds»** (tiêu chí 4): màu chính `#0246ff` của ca b, viết thẳng
    trong bài kiểm, giải bằng `solvePrimary`, rồi đo tương phản sau khi làm tròn 8 bit ở sáng và tối. Đỏ vì phép giải
    dừng ở 4.5:1 trước khi làm tròn (ca b: 4.49:1).

`tests/test-font-at-build.mjs`

13. **«a font the loader fetches at build has a row of its own»** (tiêu chí 11, lựa chọn máy khai M7): repo mẫu gọi
    `next/font/google` với Inter, lockfile khoá `next`. Đỏ vì `font-source` chỉ nhận `--package` hay `--files`.

Bài đã có khẳng định cách cũ đổi cùng PR, mỗi chỗ nêu trong mô tả PR: `test-one-sitting.mjs` (một dòng lời commit),
`test-setup-faults-26-8.mjs` và `test-setup-review-26-8.mjs` (khối độ dài trên sàn có màn mẫu vẽ `Table`, theo M8),
`test-init.mjs` (tuyến nâng cấp), `test-font-source.mjs` (cờ mới). Tiêu chí 12 đo ở mục 27.4. `make check` xanh.

## Autonomy tier

Máy dựng cả tám cơ chế sau lời duyệt đề bài. Luôn là lời chủ repo: lời duyệt đề bài, lời gạch của anh với các lựa chọn
máy khai M1 đến M8, năm chỗ đổi hợp đồng ở mục Domain impact, và lời đóng giai đoạn. PR có đổi hợp đồng không gộp theo quy tắc sáu
điều; PR không đổi hợp đồng gộp theo quy tắc ấy (dùng lại cho kế hoạch bản 2, câu 4a).

## Open questions

Đã đáp: «Duyệt», chủ repo, 2026-12-06: đề bài cùng năm chỗ đổi hợp đồng, và **M1 đến M8** như máy chọn, không gạch điều nào.

### Máy chọn và khai (anh gạch được)

- **M1. Giữ phiên bằng rào, không chỉ bằng chữ, và luôn có đường ra.** Hook từ chối việc viết tay, commit, amend trong lúc
  thiết lập, và chỉ lúc ấy; mỗi lời từ chối nêu `init --abandon`, lệnh bỏ thiết lập lúc nào cũng được (cơ chế 8). Vì: ba
  lượt liền chữ trong skill không giữ được (ca c amend dù skill nói không commit gì khác; ca d viết tay câu chờ dù skill nói
  không). Sai khi: anh muốn tự bảo Claude sửa tay giữa lúc thiết lập; khi ấy lời từ chối nêu lệnh làm việc ấy, hay anh bỏ
  thiết lập bằng `init --abandon`, hay anh làm sau commit.
- **M2. Lệnh kiểm đỏ thì không commit.** Lệnh kiểm là lời phiên `--check`, không có thì đích `check` của Makefile, không
  có thì script `check`; nó được tách thành từng phần có tên (tới từng đích make có công thức, hay từng đoạn nối bằng
  `&&`) và chạy ở BASE trước khi ghi tệp nào. Phần đã đỏ ở BASE được nêu và không chặn; không phần nào chạy được ở BASE
  thì không ghi gì. Một phần đỏ được chạy lại một lần trước khi chặn. Đỏ ở `--finish`: tệp ở lại để xem, nhật ký vẫn mở,
  lời nói lỗi là của plugin và nêu tên phần đỏ. Tệp mới lệnh kiểm viết ra (`coverage/`, `test-results/`), ở lượt BASE hay
  `--finish`, không vào commit. Vì: «một commit xanh» là điều hứa; commit đỏ để người dựng màn đầu sửa hộ là chỗ ca b trả
  giá ở lượt 26.8.
- **M3. «Cùng commit» là cùng cây, lời, cha, nhánh.** Không giả giờ commit để mã băm trùng. Vì: giờ giả làm sai lịch sử của
  repo, còn cây đã nói đủ «cùng tệp».
- **M4. Thiết lập không mở mạng.** Registry chủ repo nêu được khai, chưa ghim; ghim là việc của `bring-in` khi màn đầu dùng
  khối. Khoá của registry chỉ ghi tên biến môi trường (`${REUI_LICENSE_KEY}`), không bao giờ giá trị. Vì: danh mục của
  registry đổi theo ngày, nên ghim trong thiết lập làm hai lần chạy khác nhau (ca b ghim tay 2038 mục).
- **M5. Dòng nhật ký của repo do lệnh viết, chữ cố định**, chỉ khi repo có `wiki/log.md` đúng khuôn của sàn và git theo
  dõi nó; không có, hay nó là tệp sinh ra (Inventory), thì không viết. Vì: ca b có dòng, ca e không; chữ do phiên viết thì
  hai bản sao khác nhau.
- **M6. Lượt thử 27.4 dùng phiên thật, không người**, mỗi bản sao một phiên mới, cùng một câu giao cho mọi ca, chỉ khác
  đầu vào (tệp thiết kế, registry, `--check` của ca c); câu giao không nêu tuyến và không bảo commit; không ai đáp thẻ nào;
  ca c chạy với `DATABASE_URL`, `TEST_DATABASE_URL` để trống, để thử điều «lệnh kiểm của CRM không cần cơ sở dữ liệu» mà
  đề bài mới đọc từ mã (lượt 27.4 thử: không cần cơ sở dữ liệu, nhưng cần biến có giá trị; lệnh kiểm của ca c nay tự đặt
  một địa chỉ giả, xem cơ chế 3). Vì: dòng «xong khi» thứ hai nói về việc người chạy không commit hộ, nên phải có phiên; câu giao
  của lượt 26.8 khác nhau từng ca và ở ca d còn bảo phiên commit và ghi câu chờ «theo cách kho này ghi»; không người thì
  hai bản sao cùng lời đáp.
- **M7. Phông tải lúc dựng ghim theo tên.** Với phông mà bộ nạp của bản dựng tải về (Inter ở Inventory, qua
  `next/font/google`), dòng sổ nguồn ghi họ phông, độ đậm hay trục, tên và bản của bộ nạp mà lockfile khoá; repo không đổi
  cách nạp phông. Vì: không đổi mã của repo (N5), cùng đầu vào thì cùng dòng, và đây chỉ là một dòng sổ, gạch đi dễ; không
  điều đã quyết nào nói khác. Dòng gác lại ngày 2026-12-02 ghi «cần lời chủ repo» là cách máy đọc lúc ấy, không là lời
  anh. Sai khi: anh muốn từng byte của tệp phông được ghim (Google có thể đổi tệp mà giữ tên), hay bản dựng phải chạy
  không mạng; khi ấy cách khác là chép tệp phông vào repo và đổi bộ nạp, tức đổi mã của repo.
- **M8. Ở repo đã có màn vẽ bảng, chiều cao hàng giữ như repo đang có.** Khối độ dài đặt `--list-row` bằng chiều cao
  hàng bảng repo đang có (không viết thì `auto`); màn sẵn có không đổi; màn mới dựng theo cùng token nên cũ mới khớp; 44px
  (`2.75rem`) chỉ là mặc định ở repo chưa có màn vẽ bảng. `chosen:setup` có dòng M8 kèm lệnh đặt `2.75rem`, nên gạch nó
  là một token, một lệnh.

  Vì sao máy chọn, không hỏi: khuyến nghị là «giữ như hôm nay» (phép thử của N1), gạch đi dễ, và đây không là hai nguồn
  đã quyết mâu thuẫn. Lời anh ngày 2026-12-04, nguyên văn «a-orders: nhận B, bổ sung chiều cao từng hàng rõ ràng hơn của
  A», nói về màn đơn hàng của ứng dụng mẫu; «mọi repo, kể cả màn đang có» là cách plugin tự mở rộng lời ấy ở quyết định
  0175, 0176. Nguyên tắc nhận trước, sinh sau (N5) đứng trên cách mở rộng ấy. Phiên ở CRM thấy chỗ ấy và tự gỡ khối; đề
  bài này không cho phiên gỡ, nên lệnh phải chọn đúng từ đầu.

  Chứng cứ, đọc từ mã CRM ở `074c10a` (`packages/ui/src/components/`): bảng thường (`table.tsx`) có chữ `text-xs`
  (12/16), ô `py-2.5`, viền dưới 1px, nên hàng chỉ có chữ cao 37px; bảng dữ liệu (`data-table.tsx`) có ô `py-3`, nên hàng
  chỉ có chữ cao 41px và hàng có nhãn trạng thái khoảng 45px. Màn Chiến dịch dùng bảng dữ liệu, nên 44px không đổi nó
  bao nhiêu; các màn bảng thường (như `dashboard-summary.tsx`) cao thêm 7px mỗi hàng. Đếm bằng grep: khoảng một trăm tệp
  dùng `TableRow`, 28 tệp dùng `DataTable`. Tờ duyệt có ảnh chụp màn Chiến dịch và một bảng thường vẽ lại ở 37px và 44px.

  Sai khi: anh muốn mọi bảng trong mọi repo của anh cao như nhau ngay, kể cả màn cũ; khi ấy gạch M8 và mọi hàng bảng của
  thư viện cao 44px như 0.126.0, dòng `stylesheet changed:` nêu số màn đổi.
