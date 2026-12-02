---
type: spec
title: Cách bày màn được quyết một lần ở mức repo rồi dùng lại, và cổng structure-first không báo khi màn đã theo cách bày đã chốt
status: approved
tier: 1
links:
  - docs/plan/plan.json
  - wiki/specs/0021-the-structure-tier-of-a-screen.md
  - wiki/specs/0022-the-scoreboard-does-the-plugin-stop-the-guessing.md
  - wiki/decisions/0159-after-the-first-run-the-plugin-stops-guessing-first.md
sources:
  - docs/scoreboard/runs/2026-12-02-first.json
  - docs/scoreboard/definition.json
  - docs/trials/stage-21-redecision-sheet.md
  - plugins/design-assembly/references/contract.md
  - plugins/design-assembly/references/checks.md
  - plugins/design-assembly/templates/tools/design-assembly/structure-first.mjs
  - plugins/design-assembly/templates/tools/design-assembly/structure-facts.mjs
  - plugins/design-assembly/templates/tools/design-assembly/screen-ledger.mjs
  - plugins/design-assembly/templates/tools/design-assembly/waiting.mjs
---

# 0023 Cách bày màn quyết một lần ở mức repo

Máy viết ngày 2026-12-02 theo quyết định
[0159](../decisions/0159-after-the-first-run-the-plugin-stops-guessing-first.md) (mục 21.1 của kế hoạch). **Chủ repo duyệt
cùng ngày: «Theo khuyến nghị»**, đáp câu «Đề bài 0023, bốn câu: theo khuyến nghị?» (hai lựa chọn «Theo khuyến nghị» và «Đổi
vài câu»): cả bốn câu hỏi mở theo khuyến nghị, 1a, 2a, 3a, 4a. Câu 4a là lời cho phép đổi ba đoạn của `contract.md`
(structure, structure-facts, structure-record; sổ cấu trúc bản 2) ở mục 21.2. Trước lời ấy chủ repo được báo mục 21.1 vượt
trần 150 nghìn token mới và lời duyệt cho gộp PR dù vậy. Lời duyệt không mở mục 21.2 hay 21.3 trước: mỗi mục là một phiên
chạy theo kế hoạch.

## Intent

Lượt đo đầu ([docs/scoreboard/runs/2026-12-02-first.json](../../docs/scoreboard/runs/2026-12-02-first.json), plugin
0.110.0, ba màn danh sách → thêm → sửa trên cùng một đối tượng) cho thấy plugin còn để người dựng đoán ở đúng một tầng: cách
bày màn (tầng cấu trúc của đề bài [0021](0021-the-structure-tier-of-a-screen.md)). Ba chỗ hụt cùng một gốc: sổ cấu trúc chỉ
biết quyết định theo từng cặp `đối tượng × việc`, nên mỗi màn mới mang một cặp mới, một câu hỏi mới, một lần cổng đỏ mới và
một loạt ô người dựng tự chọn. Đề bài này cho repo một cách bày chung, quyết một lần, mà mọi cặp sau dùng lại; cổng thì
không báo khi màn đã theo cách bày ấy.

### Ba chỗ hụt, theo số

| Chỗ hụt                         | Số của lượt đầu (P, ba màn theo thứ tự)                                     | Nằm ở đâu trong plugin                                                                                                                                        |
| ------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Ô cấu trúc không có dòng sổ  | Quyết định lặng lẽ 6, 18, 11; người soát đếm 6, 17, 10; máy chỉ bắt 0, 1, 1 | `screen-ledger.mjs` (`STRUCTURE_LEDGER`, `readStructure`): một dòng cho một cặp, `entity` phải là tên một đối tượng; không có dòng nào cho cả repo            |
| 2. Câu hỏi không được dùng lại  | Câu hỏi 3, 4, 5 (tăng; ngưỡng muốn màn cuối ≤ ½ màn đầu)                    | `waiting.mjs` (`SHARED_SLOTS`, item `screens:layout:Entity.task`): câu bày màn gắn với từng cặp; `structure-facts.mjs` (`questionOf`) hỏi một câu cho một cặp |
| 3. Cổng structure-first báo sai | Đỏ ở cả ba bản P, chủ repo nhận cả ba (báo động giả 1, 1, 1)                | `structure-first.mjs` (`structureUndecided`): đỏ khi cặp chưa có dòng riêng trong sổ, dù cách bày đã chốt hay đang chờ một câu đã hỏi                         |

Ô cấu trúc là bảy ô của một dòng sổ cấu trúc: bề mặt, chế độ, khuôn, khe, sau khi lưu, cách lưu, lối vào
([docs/scoreboard/definition.json](../../docs/scoreboard/definition.json), loại `structure-cell-without-row`). Ở lượt đầu
không cặp nào có dòng, nên mọi ô người dựng làm đều là chọn không sổ.

Một điều phải nói thẳng: ở lượt đầu không câu nào được đáp giữa hai bản dựng (câu chờ không đưa chủ repo trước lời chấm,
để khỏi lộ nhãn), và nội dung các câu mất cùng bản sao, chỉ còn số đếm. Nên «không dùng lại» ở đây là: mỗi màn sau gặp một
cặp mới (xem, thêm, sửa) và cơ chế chỉ biết hỏi theo cặp; không phải một lời đáp đã có bị bỏ qua. Cách sửa dưới đây đúng
cho cả hai trường hợp.

### Đổi gì

1. **Cách bày chung của repo (chỗ hụt 1).** Sổ cấu trúc có thêm dòng mức repo: `entity: "*"`, một dòng cho mỗi việc (`view`,
   `create`, `edit`, `remove`, `attach`; việc theo lệnh vẫn theo cặp), cùng bảy ô như dòng thường; ở dạng thư mục, dòng `"*"`
   nằm trong `_shared.yaml`. Một cặp không có dòng riêng thì đọc ô từ dòng mức repo
   của việc ấy; `structure-facts.mjs` trả cặp ấy là đã quyết, kèm `decided` trỏ về dòng chung. Dòng riêng của một đối tượng
   vẫn thắng cả dòng (không trộn từng ô). Đây là sửa sổ và kỹ năng đã có, không thêm sổ mới.
2. **Một câu cho cả repo, hỏi một lần (chỗ hụt 2).** Lần đầu gặp một cặp mà repo chưa có cách bày chung, câu hỏi là một câu
   cho cả repo, đề xuất đủ các việc mà mô hình dữ liệu có (theo `proposalOf` hôm nay), không phải một câu cho cặp ấy. Câu ấy
   mang item `screens:layout:*` trong `design/waiting/`. Khi câu ấy đang chờ hay đã đáp, người dựng không xếp câu bày màn nào
   cho một cặp nó phủ; người dựng đi theo đề xuất của câu chung và nêu câu ấy, như mọi câu đang chờ. Dòng mức repo được ghi
   vào sổ ngay lúc hỏi, bằng `structure-record.mjs --waiting <id của câu>`, với `decided: "waiting:<id>"`; lời đáp của chủ repo (qua `structure-record.mjs`) thay chữ ấy
   bằng lời và ngày của chủ repo, như dòng «chưa xác nhận» của sổ quyết định hôm nay.
3. **Cổng không báo trên cách bày đã chốt (chỗ hụt 3).** `structure-first` coi một cặp là đã quyết khi có dòng riêng hay dòng
   mức repo của việc ấy. Với dòng mức repo còn chờ: đỏ một lần, ở nhánh đem câu chung vào; nhánh sau chỉ ghi một dòng «đang
   chờ» (câu hỏi mở 3). Cặp không dòng nào phủ và không câu nào chờ thì vẫn đỏ như hôm nay.

### Không làm trong đề bài này

- Đóng băng tính năng tới khi giai đoạn 21 đóng: không kỹ năng, phích hay lệnh mới. Chỉ sửa `structure-facts.mjs`,
  `structure-record.mjs`, `structure-first.mjs`, `screen-ledger.mjs`, `waiting.mjs`, các kỹ năng đã dùng chúng và bài kiểm.
- **Hợp đồng đổi, nói thẳng:** ba đoạn của `plugins/design-assembly/references/contract.md` đổi. Đoạn `### structure`:
  `entity` được là `"*"` (dòng mức repo), `decided` được là `waiting:<id>`, và ở dạng thư mục `_shared.yaml` giữ thêm các dòng
  `"*"`. Đoạn `structure-facts` (bản 2): một cặp được dòng `"*"` phủ là đã quyết, câu trả lời có thêm một khoá trỏ về dòng
  chung. Đoạn `structure-record` (bản 2): nhận `"*"` làm tên đối tượng, ghi nó vào `_shared.yaml` ở dạng thư mục, và nhận
  `--waiting <id>`. Sổ cấu trúc lên bản 2; người đọc nhận cả bản 1 và 2, nên
  repo đang có sổ không đỏ khi nâng. Việc đổi hợp đồng là lời riêng của chủ repo (câu hỏi mở 4). Số lõi không đổi.
- Không đổi năm ngưỡng (bản 3), không đổi bộ đề bản 1, không đổi cách đo: cách đo bản 2 là mục 21.4.
- Không đổi sáu ô ngoài cấu trúc (tên, trạng thái, linh kiện, chữ…) và không đổi các câu theo màn khác của tờ màn.

## Acceptance criteria

Mỗi tiêu chí là một bài kiểm của plugin, đỏ trên plugin hôm nay (0.112.0) trước khi có mã, trừ 10, 11 và vế đầu của 7: đó là bài hồi quy,
xanh trước và sau. Tiêu chí 3, 4 và 9 viết theo khuyến nghị 2a và 3a; chọn 2b thì số ở tiêu chí 4 là 1, 1, 1; chọn 3b thì
tiêu chí 9 là «không đỏ ở nhánh nào», chọn 3c thì «đỏ ở mọi nhánh tới khi đáp».

Mục 21.2 (ô cấu trúc và câu hỏi):

1. Một repo mẫu có dòng `entity: "*"`, `task: create` trong sổ cấu trúc và một đối tượng chưa có dòng riêng:
   `structure-facts.mjs` trả cặp `Đối tượng × create` là đã quyết, ô lấy từ dòng chung, `decided` trỏ về dòng chung.
2. Cùng repo, đối tượng có dòng riêng cho `create`: dòng riêng thắng cả dòng.
3. Repo mẫu chưa có dòng mức repo, mô hình có `view`, `create`, `edit`: câu hỏi của cặp đầu tiên là một câu mức repo nêu đề
   xuất cho cả ba việc, item `screens:layout:*`, không phải `screens:layout:Entity.view`.
4. Chuỗi ba nhánh trên một đối tượng (xem, rồi thêm, rồi sửa), không lời đáp nào ở giữa: số câu bày màn được xếp là 1, 0, 0;
   ở nhánh hai và ba, mọi cặp chạm tới có dòng phủ (dòng mức repo đang chờ), nên không ô cấu trúc nào thiếu dòng (cách chấm ô
   được dòng đang chờ phủ là việc của 21.4).
5. Xếp một câu `screens:layout:Entity.task` khi một câu `screens:layout:*` đang chờ hay đã đáp phủ việc ấy: lệnh xếp câu từ
   chối, nêu câu đã phủ.
6. `structure-record.mjs` ghi lời đáp cho câu mức repo: các dòng `"*"` có `decided` là lời và ngày của chủ repo; lệnh
   gọi không có `--said` (lời chủ repo) thì từ chối, và dòng giữ nguyên `waiting:<id>`. Cùng lệnh, `--waiting <id>` ghi các dòng `"*"` câu
   mức repo đề xuất, mỗi dòng `decided: "waiting:<id>"`; id không có trong `design/waiting/` thì từ chối.
7. Sổ cấu trúc bản 1 (không dòng `"*"`) đọc như hôm nay; bản 2 đọc được dòng `"*"`; hình sổ sai (`"*"` ở dạng thư mục nằm
   ngoài `_shared.yaml`, hay `decided: waiting:` trỏ tới câu không có) là lỗi hình.

Mục 21.3 (cổng):

8. Nhánh thêm một màn mà mọi cặp được dòng mức repo đã đáp phủ: `structure-first` xanh (hôm nay đỏ).
9. Theo câu hỏi mở 3, phương án được chọn: nhánh đem câu chung vào đỏ một dòng; nhánh sau, cặp chỉ được dòng chung đang chờ
   phủ: không đỏ, có một dòng «đang chờ» nêu id câu.
10. Cặp không dòng nào phủ và không câu nào chờ: vẫn đỏ, chữ như hôm nay (bài kiểm hồi quy).
11. Nâng một repo có sổ bản 1 không làm cổng đỏ thêm dòng nào.

## Domain impact

Không đổi `ontology/` của kho này: cách bày màn là khái niệm của plugin, không phải của ứng dụng mẫu. Đổi hợp đồng plugin ở
ba đoạn: structure, structure-facts, structure-record (sổ cấu trúc bản 2) như mục «Không làm» nói; không đổi số lõi.

## Plan

- 21.2: tiêu chí 1–7, bài kiểm đỏ trước, rồi sửa `screen-ledger.mjs`, `structure-facts.mjs`, `structure-record.mjs`,
  `waiting.mjs` và chữ của kỹ năng đã dùng chúng; `contract.md` chỉ sau lời ở câu hỏi mở 4.
- 21.3: tiêu chí 8–11, bài kiểm đỏ trước, rồi sửa `structure-first.mjs` và đoạn `structure-first` của `checks.md`.
- Mỗi mục một phiên chạy, một PR, một bản plugin.

## Test plan

Bài kiểm của plugin (`plugins/design-assembly/tests/`), mỗi tiêu chí một bài, chạy đỏ trên plugin hôm nay (0.112.0) và ghi lượt đỏ ấy trong
PR; `make check` xanh. Bằng chứng trên ba màn là lượt đo hai (21.5), không phải ở đây.

## Autonomy tier

Máy tự dựng 21.2 và 21.3 sau lời duyệt đề bài. Luôn là lời chủ repo: đổi `contract.md` (câu hỏi mở 4), mọi lời đáp cho câu
bày màn mức repo, và việc gộp theo quy tắc sáu điều của quyết định 0158.

## Open questions

Đã đáp: «Theo khuyến nghị», chủ repo, 2026-12-02, cho cả bốn câu: **1a, 2a, 3a, 4a**.

1. **Cách bày chung nằm ở đâu?** Khuyến nghị: **1a**.
   - 1a. Dòng `entity: "*"` trong sổ cấu trúc, một dòng cho mỗi việc (cần câu 4).
   - 1b. Không đổi sổ: lời đáp cặp đầu được chép thành dòng riêng cho mỗi cặp sau. Không đổi hợp đồng, nhưng mỗi đối tượng
     mới vẫn hỏi lại.
2. **Hỏi một câu cho mọi việc, hay một câu cho mỗi việc?** Khuyến nghị: **2a**.
   - 2a. Một câu cho cả repo, đủ các việc mô hình có, ở lần đầu (câu hỏi 1, 0, 0).
   - 2b. Một câu mức repo cho mỗi việc, lần đầu gặp việc ấy (câu hỏi 1, 1, 1 trên ba màn xem, thêm, sửa: không qua ngưỡng
     màn cuối ≤ ½ màn đầu).
3. **Cổng làm gì khi cách bày chung còn chờ anh đáp?** Khuyến nghị: **3a**.
   - 3a. Đỏ một lần ở nhánh đem câu chung vào; nhánh sau chỉ ghi «đang chờ».
   - 3b. Không đỏ ở nhánh nào, chỉ ghi «đang chờ»; lời anh lúc nhận màn là chặn cuối.
   - 3c. Đỏ ở mọi nhánh tới khi anh đáp (như hôm nay, chỉ bớt số câu).
4. **Cho đổi ba đoạn của `contract.md` (structure, structure-facts, structure-record; sổ cấu trúc lên bản 2)?** Khuyến nghị: **4a**.
   - 4a. Cho đổi, người đọc nhận cả bản 1 và 2.
   - 4b. Không đổi hợp đồng: khi ấy câu 1 thành 1b.
