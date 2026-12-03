---
type: spec
title: Hợp đồng «Bản design system» — bảy phần mà mọi tuyến và mọi ca phải tới, mỗi phần có vật, người đọc, phép kiểm và đường lùi
status: approved
tier: 1
links:
  - wiki/charter.md
  - wiki/decisions/0163-stage-26-review-against-the-charter.md
  - docs/trials/stage-26-case-sheet.md
  - docs/scoreboard/cases/v1.json
  - wiki/specs/0023-decide-the-layout-once-per-repository.md
  - wiki/specs/0024-decide-and-declare-and-learn-from-verdicts.md
  - docs/plan/plan.json
sources:
  - plugins/design-assembly/references/contract.md
  - plugins/design-assembly/references/checks.md
  - plugins/design-assembly/references/principles.json
  - plugins/design-assembly/references/standard-decisions.json
  - plugins/design-assembly/templates/tools/design-assembly/contract.mjs
  - plugins/design-assembly/skills/brief/SKILL.md
  - plugins/design-assembly/skills/upgrade/SKILL.md
  - plugins/design-assembly/skills/intake/SKILL.md
  - plugins/design-assembly/skills/status/SKILL.md
  - docs/trials/setup-journey-simulated.md
  - "chủ repo, 2026-12-03: «Theo khuyến nghị», ngày 2026-12-03, đáp câu «Năm câu của đề bài 0025: theo khuyến nghị?»"
---

# 0025 Hợp đồng «Bản design system»

Máy viết ngày 2026-12-03 cho mục 26.2. **Chủ repo duyệt cùng ngày: «Theo khuyến nghị», ngày 2026-12-03, đáp câu «Năm câu của đề bài 0025: theo khuyến nghị?»**: câu 1a, 2a, 3a, 4a, 5a.

## Intent

Bộ năm ca của mục 26.1 đi bốn tuyến (new, starter, adopt, upgrade) từ năm điểm xuất phát rất khác nhau: một repo trống,
một tệp .fig với một registry, một repo lớn đang chạy, một repo có sổ cũ, và một lượt không người. Để đo được «plugin
đúng ở mọi ca», mọi ca phải tới cùng một đích. Hôm nay đích ấy chỉ được nói dưới dạng hình của từng sổ: mười lăm sổ ở
[contract.md](../../plugins/design-assembly/references/contract.md), mỗi sổ một câu hỏi. Đó là hình của từng mảnh, chưa
là một bản hoàn chỉnh mà một người hay một người dựng có thể đếm và nói «đủ chưa».

Chủ repo nói điều anh mong khi thiết lập: một bản design system hoàn chỉnh, dùng được với Claude Code, có sổ quyết định
và nguyên tắc (khung, khuôn, linh kiện) như các đội hàng đầu. Đường hướng nói hệ thiết kế là những quyết định đưa ra một
lần để khỏi đưa ra lại ở từng màn, và nó sống.

Đề bài này định nghĩa đích ấy là **«Bản design system»**, gồm bảy phần. Mỗi phần nói bốn điều:

- **vật nào** giữ nó trong repo;
- **ai đọc** nó;
- **phép kiểm nào** cho biết nó có mặt và đúng;
- **đường lùi** khi repo không có nguồn nào cho phần ấy.

Từ đó có một thước chung cho mọi ca: một ca **tới** một phần, **lùi** về đường lùi của phần ấy, hay **chưa tới**.

Đề bài này không dựng gì và không thêm sổ mới. Những chỗ hôm nay chưa có vật được nêu ở mục «Chỗ hở hôm nay», mỗi chỗ
giao cho một đề bài của mục 26.5.

## Bảy phần

| Phần | Tên                         | Vật hôm nay                                                                                                                                                                                                                                                       | Ai đọc                                                                      |
| ---- | --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| P1   | Sổ quyết định và nguyên tắc | `design/decisions.yaml`, `design/blueprint.json` (lời đáp từng lớp; ba tới năm nguyên tắc ở `layers.context.principles`)                                                                                                                                          | Claude Code qua trang luật; delivery-loop; chủ repo qua `status`, `handoff` |
| P2   | Nền                         | `design/tokens.json`, `design/theme.json`; phông ghim ở `design/sources/` (sổ ấy thuộc P4, P2 đọc nó)                                                                                                                                                             | Claude Code; cổng token và tương phản                                       |
| P3   | Khung                       | khung ứng dụng (khuôn `app-frame` của plugin hay của repo), `design/patterns/<loại>.md`, `design/structure.yaml`, `design/screens.yaml`, `design/states.json`, `design/screen-sizes.json`, `design/column-types.json`, `design/columns.json`, `design/parts.json` | Claude Code qua đề bài dựng màn; delivery-loop đọc sổ màn và loại màn       |
| P4   | Danh mục                    | `design/component-registry.json`, `design/intake.yaml` (mỗi nhu cầu một khối), `design/sources/` (nguồn ghim: thư viện và phông), `design/conform/`                                                                                                               | Claude Code; lệnh `intake` và `conform`                                     |
| P5   | Giao kèo với người dựng     | `.claude/rules/design-assembly.md` (trang luật), tờ đề bài dựng màn (`brief`, mười ba ô), danh sách lựa chọn đã khai (đề bài 0024)                                                                                                                                | Mọi người dựng: Claude Code, delivery-loop, người                           |
| P6   | Cổng kiểm                   | `tools/design-assembly/`, `mk/design-assembly.mk`, các đích `make design-*` trong `make check`                                                                                                                                                                    | CI; người dựng trước khi nói xong                                           |
| P7   | Phiên bản                   | `design/tool-stamp.json` (số bản công cụ), ghi chú phát hành của `upgrade`, danh sách chờ (`design/waiting/`)                                                                                                                                                     | chủ repo; delivery-loop; lần lên đời sau                                    |

Mỗi sổ trong mười lăm sổ của contract.md thuộc đúng một phần. Thêm một sổ mà không gán phần thì phép kiểm đỏ.

### Phép kiểm và đường lùi của từng phần

| Phần | Tới khi                                                                                                     | Đường lùi khi repo không có nguồn nào                                                                                 |
| ---- | ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| P1   | Sổ quyết định đúng hình; mỗi dòng có lệnh kiểm hay được khai là chưa kiểm; có ít nhất ba nguyên tắc         | Các quyết định chuẩn của plugin (`standard-decisions.json`) và ba nguyên tắc máy tự chọn theo loại sản phẩm, khai lại |
| P2   | Token đúng hình; mọi cặp chữ trên nền qua tương phản; phông và thư viện ngoài có ghim                       | Token của sàn                                                                                                         |
| P3   | Có khung ứng dụng; mỗi màn trong sổ màn có loại, và mỗi loại có trang; cách bày đã quyết một lần ở mức repo | Khuôn sở hữu của plugin (khung ứng dụng, danh sách, bảng có kiểu, tấm hồ sơ) và một trang loại màn cho mỗi khuôn      |
| P4   | Sổ linh kiện đúng hình; mỗi nhu cầu một khối; mỗi khối ngoài có nguồn ghim và hồ sơ chỉnh                   | Bộ khởi đầu của plugin                                                                                                |
| P5   | Mọi điều đã quyết ở P1 đến P4 tới được trang luật hay tờ đề bài; người dựng đọc trang luật trước khi dựng   | Không cần: plugin luôn viết trang luật                                                                                |
| P6   | Các đích `make design-*` nằm trong `make check` và xanh; mỗi lệnh kiểm từng đỏ                              | Không cần: cổng là của plugin                                                                                         |
| P7   | Dấu bản công cụ khớp bản plugin đã cài; lần lên đời để lại ghi chú phát hành; danh sách chờ đọc được        | Không cần: dấu bản luôn được ghi                                                                                      |

Ba trạng thái của một ca ở một phần:

- **Tới:** vật có, phép kiểm xanh, và nội dung tới tay người dựng.
- **Lùi:** phần ấy đang dùng đường lùi, và repo khai điều đó ở danh sách lựa chọn đã khai. Lùi không phải lỗi: ca a và
  ca e phải chạy được hoàn toàn bằng đường lùi.
- **Chưa tới:** vật thiếu, phép kiểm đỏ, hay có nội dung mà không tới tay người dựng.

### Mỗi lớp nguồn đổ vào phần nào

| Lớp nguồn          | P1                   | P2                      | P3                               | P4                                  |
| ------------------ | -------------------- | ----------------------- | -------------------------------- | ----------------------------------- |
| Sàn của plugin     | quyết định chuẩn     | token của sàn           | khuôn sở hữu                     | bộ khởi đầu                         |
| Tệp thiết kế       | —                    | `bring-in` đọc màu, chữ | —                                | —                                   |
| Registry           | —                    | theme của registry      | khuôn của registry (chưa có lớp) | `intake` qua nấc thang và `conform` |
| Mã sẵn có của repo | `adopt` đọc ra       | `adopt` đọc ra          | màn đang chạy, khung đang có     | thư viện linh kiện trong repo       |
| Sổ của bản cũ      | `upgrade` giữ nguyên | `upgrade` giữ nguyên    | `upgrade` giữ nguyên             | `upgrade` giữ nguyên                |

P5, P6 và P7 không có nguồn ngoài: plugin luôn viết chúng, ở mọi tuyến.

## Chỗ hở hôm nay

Mỗi chỗ hở dưới đây làm một ca «chưa tới» một phần ngay cả khi mọi việc khác đúng. Mỗi chỗ giao cho một đề bài của mục
26.5; đề bài này không sửa chỗ nào.

| Chỗ hở                                                                            | Phần   | Ca chạm    | Đề bài |
| --------------------------------------------------------------------------------- | ------ | ---------- | ------ |
| Lớp «nguồn khuôn» chưa có: khung và loại màn không lấy được từ khuôn của registry | P3     | b          | S1     |
| Ổ loại màn không có phích nào                                                     | P3     | b, c       | S1     |
| Phích đã chọn nằm trong sổ mà trang luật không đọc                                | P5     | b, c, d, e | S2     |
| Dòng quyết định không nói nó phục vụ điều gì                                      | P1     | mọi ca     | S4     |
| Chưa có làn cho người dựng nêu đề xuất đổi luật                                   | P1, P7 | mọi ca     | S4     |
| Ghi chú phát hành chỉ là tài liệu đưa tay, chưa ở lại trong repo                  | P7     | d          | S4     |
| Thiết lập tách thành nhiều commit, mỗi commit một vòng nghiệm thu                 | P5, P7 | a, b, c    | S3     |

## Charter fit

- **G1, G2, G3, G4:** cả bốn mục tiêu đo trên cùng một đích. Màn dựng từ một bản đủ bảy phần thì ít phải đoán (G1, G2);
  điều đã quyết chỉ được tuân thủ khi nó tới tay người dựng, nên P5 là một phần riêng (G3); P7 giữ làn đổi luật và ghi
  chú phát hành (G4).
- **N2:** một quyết định chỉ coi là giữ khi tới tay người dựng. Vì thế trạng thái «tới» đòi nội dung tới trang luật hay
  tờ đề bài, không chỉ có mặt trong sổ.
- **N5:** mọi lớp nguồn đổ vào phần đã có; tuyến adopt và upgrade giữ nguyên thứ repo đã có.
- **N6:** registry và tệp thiết kế là nguồn đổ vào phần, không thi với plugin; plugin giữ bằng sổ và cổng.
- **N7:** bảy phần cho người dùng mới biết đích trước khi bắt đầu.
- **N8:** P1 và P7 mang làn đề xuất đổi luật.
- **N1:** đường lùi không hỏi ai; máy chọn rồi khai.

## Acceptance criteria

Các tiêu chí sau là của phần dựng (mục 26.6, theo các đề bài S1 đến S4). Đề bài này chỉ định nghĩa chúng.

1. contract.md có một mục «Bản design system» nêu bảy phần như bảng trên, và `contract.mjs` gán mỗi sổ cho đúng một
   phần. Một bài kiểm đỏ khi một sổ không có phần, hay khi trang và dữ liệu nói khác nhau.
2. Một lệnh chỉ đọc in, cho một repo, bảy dòng: mỗi phần **tới**, **lùi** hay **chưa tới**, kèm lý do. Lệnh không ghi
   gì vào repo.
3. Trên bản sao của ca a (không nguồn nào) và ca e (không người), lệnh báo bảy phần đều tới hay lùi, không phần nào chưa
   tới.
4. Không đường lùi nào hỏi chủ repo; mỗi lần lùi có một dòng ở danh sách lựa chọn đã khai.
5. Trang luật nêu, cho mỗi phần P1 đến P4, người dựng đọc phần ấy ở đâu.
6. Lượt đo ở mục 26.4 và lượt đo lại ở mục 26.6 in bảy dòng ấy cho cả năm ca, bằng cùng một lệnh.

## Domain impact

Không đổi `ontology/`: bảng từ vựng của kho này giữ khái niệm của ứng dụng mẫu (`Item`, vai `user`), còn «Bản design
system» là khái niệm của plugin, giữ ở contract.md. Không đổi sổ nào của repo dùng plugin; không thêm sổ.

## Plan

1. Chủ repo duyệt đề bài này (mục 26.2).
2. Mục 26.3 dùng bảy phần làm một cột khi rà hai mươi năng lực: năng lực nào đổ vào phần nào.
3. Mục 26.4 dùng lệnh ở tiêu chí 2 để đo mốc trên năm ca (xem câu hỏi 3).
4. Mục 26.5 viết S1 đến S4, mỗi đề bài nhận các chỗ hở của mình ở bảng trên.
5. Mục 26.6 dựng tiêu chí 1, 4 và 5 cùng phần dựng của S1 đến S4, rồi đo lại.

## Test plan

- Tiêu chí 1: bài kiểm của plugin đọc contract.md và `contract.mjs`, đỏ trên một bản sao có một sổ không phần.
- Tiêu chí 2 và 3: bài kiểm chạy lệnh trên một repo dựng từ sàn (phải báo tới hay lùi ở cả bảy) và trên một repo thiếu
  trang luật (phải báo P5 chưa tới).
- Tiêu chí 4: bài kiểm chạy tuyến starter không người và đếm câu hỏi chờ chủ repo sinh ra từ đường lùi: phải là 0.
- Mỗi bài kiểm chạy đỏ trước khi có mã.

## Autonomy tier

Tier 1 cho đề bài này: chỉ viết, chủ repo duyệt. Phần dựng theo tier của từng đề bài S1 đến S4.

## Open questions

Chủ repo đáp «Theo khuyến nghị» ngày 2026-12-03: 1a, 2a, 3a, 4a, 5a.

1. **Bảy phần như bảng trên?** Khuyến nghị **1a**.
   - 1a. Giữ bảy phần: P1 sổ quyết định và nguyên tắc, P2 nền, P3 khung, P4 danh mục, P5 giao kèo với người dựng, P6
     cổng kiểm, P7 phiên bản.
   - 1b. Gộp P6 vào P5 (cổng là một phần của giao kèo), còn sáu phần.
2. **Nguyên tắc nằm ở đâu?** Khuyến nghị **2a**: nguyên tắc đã có chỗ, thêm sổ là dựng trước nhu cầu.
   - 2a. Ở `design/blueprint.json` như hôm nay; P1 đọc cả hai tệp.
   - 2b. Một sổ nguyên tắc riêng `design/principles.json`.
3. **Lệnh đo «tới» dựng khi nào?** Khuyến nghị **3a**: mốc và lượt đo lại phải dùng cùng một thước.
   - 3a. Dựng lệnh chỉ đọc ở đầu mục 26.4, trước lượt đo mốc; ước khoảng 100 nghìn token, tính vào 26.4.
   - 3b. Mục 26.4 cho người soát đọc bằng tay; lệnh dựng ở 26.6.
4. **Repo đi đường lùi ở mọi phần có được coi là xong thiết lập?** Khuyến nghị **4a**: plugin phải chạy được một mình
   (điều kiện đi kèm bốn mục tiêu của đường hướng).
   - 4a. Có. «Lùi» là trạng thái hợp lệ, miễn là đã khai.
   - 4b. Không. Ít nhất P2 phải lấy từ nguồn của repo hay của chủ repo.
5. **Ca b chạy ra sao khi chưa có lớp «nguồn khuôn»?** Khuyến nghị **5a**: không dựng trước đề bài S1.
   - 5a. Ở lượt đo mốc, ca b báo P3 «chưa tới» kèm lý do; S1 lấp chỗ ấy, và lượt đo lại phải báo «tới».
   - 5b. Hoãn ca b tới sau S1.
