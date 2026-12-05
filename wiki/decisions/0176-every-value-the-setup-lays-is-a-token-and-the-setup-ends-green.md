---
type: decision
title: "Mọi giá trị thiết lập đặt là token, thiết lập kết thúc xanh, và điều đọc từ tệp không đứng tên chủ repo"
links:
  - wiki/specs/0026-the-foundation-decided-once.md
  - wiki/specs/0028-setup-in-one-sitting.md
  - wiki/decisions/0170-setup-in-one-sitting.md
  - wiki/decisions/0175-the-setup-lays-one-component-per-need-and-a-green-check.md
  - docs/trials/stage-26-7-rerun-sheet.md
sources:
  - docs/trials/stage-26-7-rerun-sheet.md
  - docs/trials/item-26-8-setup-tests-red-run.txt
  - docs/trials/item-26-8-setup-review-tests-red-run.txt
---

# 0176 Mọi giá trị thiết lập đặt là token, thiết lập kết thúc xanh, và điều đọc từ tệp không đứng tên chủ repo

## Status

Đã quyết, 2026-12-05, mục 26.8 (phần thiết lập: các lỗi thiết lập lộ ra ở lượt đo lại 26.7). Plugin 0.125.0.

## Context

Lượt đo lại 26.7 cho thấy bảy chỗ thiết lập của plugin làm sai, không do người dựng:

1. Chiều cao hàng 44px viết thẳng `height: 2.75rem` vào `src/index.css` (D3 của thiết lập là 1 ở ca a, e).
2. Không có token cho độ dày vòng tiêu điểm, nên người dựng CRM viết `ring-[3px]` (ca c).
3. Thiết lập để `make check` đỏ: `AppFrame` thiếu dòng intake ở sàn không toast (ca e); nút chính khi rê chuột chỉ 3.74:1
   trên `/example` (ca a, b); bảy trạng thái của màn mẫu `/example` đỏ dưới bài kiểm của plugin (ca e).
4. Thiết lập để tệp ngoài commit: phiên sửa màn mẫu và viết một dòng wiki, `--finish` bỏ ra ngoài (ca a).
5. `structure-record` ghi lời chủ repo rồi bảo chạy lại guide, không tự áp; trang `record-sheet` vẫn nói «beside».
6. Ca b: tệp `.fig` ở ngoài repo, phiên tự viết bản thiết kế và ghi giá trị đọc từ tệp là chủ repo đáp (`answered`).
7. Mặc định từ lời chấm của chủ repo (`owner-verdicts-2026-12-04`) không tới `design/` và mã ở mọi tuyến (thiếu ở ca b).

## Decision

- **Khối độ dài của plugin** (`scripts/lengths.mjs`): stylesheet có một khối riêng, tách khỏi khối màu sinh ra, giữ
  `--focus-ring-width: 3px` và `--list-row` (giá trị `list_row` của bản thiết kế, không có thì `2.75rem`); hàng thân bảng
  của thư viện lấy `height: var(--list-row)`. Khối màu sinh ra không còn viết chiều cao hàng. Định nghĩa biến không bị D3
  đếm, nên D3 của thiết lập trên sàn mẫu là 0.
- **`design/defaults.json`** nói từng mặc định: token, giá trị, cách viết (`h-(--list-row)`,
  `ring-(length:--focus-ring-width)`, `text-foreground`), nguồn và lời nguyên văn. Hai mặc định đứng nguồn
  `owner-verdicts-2026-12-04`; độ dày vòng là của thư viện (`ring-3`).
- **Trang luật có mục «Lengths and defaults»** nói ba token và cấm `ring-[3px]`; giữ nguyên phần còn lại của trang.
- **Mọi tuyến đều mang chúng, có người hay không**: guide (`apply`) viết chúng; `init` viết chúng ở mọi tuyến trừ upgrade hễ có
  stylesheet (`scripts/setup-lengths.mjs`), dù có `--starter` hay không; `init --finish` viết nốt chỗ còn thiếu trước khi
  commit (tuyến adopt có người: `adopt.mjs` viết trang luật sau `init`); `upgrade` thêm khối, tệp mặc định và mục trang
  luật ở repo dựng trước 0.125.0, phần còn lại của stylesheet vẫn không đụng. Bản thân `adopt.mjs` vẫn không đổi
  stylesheet (hợp đồng nhiều bài kiểm giữ từng byte).
- **Nâng từ 0.124.0 vẫn xanh, giữ chiều cao hàng**: `upgrade` gỡ quy tắc chiều cao hàng 0.124.0 để trong khối màu sinh
  ra, đưa chiều cao ấy vào khối độ dài; chiều cao lấy theo `listRow` của `design/theme.json` (bản thiết kế đã áp), rồi
  khối độ dài đang có, rồi quy tắc cũ, không bao giờ đặt lại `2.75rem`. Cổng sau nâng cấp đọc stylesheet upgrade viết.
  Mỗi tệp đọc theo bản upgrade đã viết tới lúc ấy (`written`), để bước sau xây tiếp lên.
- **Khung không toast có dòng intake**: `starterIntakePlan` so tệp với mẫu như nó được đặt (đã cắt toast).
- **Màu chính đọc được khi rê chuột**: guide đọc phần trăm nút mặc định của thư viện tô lúc rê
  (`hover:bg-primary/80`, cả `dark:`) thành đầu vào `primaryHover`; `solvePrimary` dời độ sáng tới khi chữ trên màu ấy pha
  với nền (pha trong sRGB như trình duyệt) vẫn đạt ngưỡng. Repo không có đầu vào này giữ khối như cũ; cổng không so nó
  với bản thiết kế.
- **Màn mẫu của sàn đặt lại**: khi `src/example/ReferenceScreen.tsx` đúng là bản repo-setup 0.10.4 đặt (blob
  `37683fac…`) và `TableActions`, `HeldLabel` đã có hoặc cùng lượt đặt, thiết lập và guide (tuyến mới có người) thay bằng
  bản của plugin
  (`templates/floor/reference-screen.tsx.template`): hộp thoại đóng ngay khi đáp, cột xoá trong tầm ở 320px, nút hàng
  giữ bề rộng khi chờ, lỗi nói trên danh sách, tiêu đề nhận focus bằng token vòng. Bản ai đã sửa thì giữ.
- **`--finish` commit mọi tệp đổi từ lúc thiết lập mở** (trừ tệp đã đổi trước đó), và nêu tên tệp không lệnh nào của
  plugin viết (`also committed:`). Skill `init` bảo viết hết (cả dòng wiki) trước `--finish`. Tệp trông như bí mật
  (`.env*` trừ `.env.example`, khoá, `credentials`) hay đầu ra công cụ (`playwright-report/`, `test-results/`,
  `.playwright-mcp/`, `coverage/`) thì `--finish` nêu tên, dừng và không commit gì.
- **Báo cáo nói stylesheet nào đã đổi**: khi thiết lập đổi stylesheet, bản nháp, lượt chạy của `init` và `--finish`
  đều có dòng `stylesheet changed:` nêu tệp và hai độ dài khối đặt (`--focus-ring-width`, `--list-row`). Ở monorepo
  như CRM, tệp đó có thể là stylesheet chung của `packages/ui`, nên mọi hàng bảng của thư viện trên màn sẵn có cao
  lên theo; lượt 26.7 im lặng điều này. Skill `init` bảo đọc dòng đó cho người (`scripts/setup-lengths.mjs`).
- **Cửa `structure-record` của plugin** (`scripts/structure-record.mjs`): cùng cờ với công cụ của repo; ghi dòng, rồi khi
  lời đổi cách mở bản ghi và repo có bản thiết kế thì chạy guide ngay. Guide giờ viết lại dòng «trông thế nào» của trang
  `record-sheet` do plugin đặt theo `record_panel`. Trang luật, skill `brief` và lời của công cụ repo chỉ sang cửa này.
- **Giá trị đọc từ tệp thiết kế**: `init --starter --design-file <đường dẫn>` lấy nền từ `.fig` ngoài repo; nền ghi
  `read_from` (chỉ tên tệp, không đường dẫn máy) và `read` (các khoá tệp trả lời), với tệp trong repo cũng vậy. Dòng sổ
  nói «read from the design file …; nobody chose it here», nên tờ decide không hỏi lại, và không bao giờ là `answered`.
  Có người thì một cách duy nhất: chủ repo chọn tệp đã mang vào (bring-in) thì
  `decide.mjs --read-from <tệp>` (`scripts/read-from.mjs`) ghi các khoá ấy vào nền của bản thiết kế rồi chạy guide.
  Skill `bring-in`, `new`, `init` cùng nói cách này, cấm viết tay và cấm ghi `answered`, `confirmed` hay `source: user`.

## Consequences

- Người soát độc lập chặn bản đầu (lỗi 3, 6, 7 chỉ sửa trên tuyến `init --starter`); các điểm trên là phần sửa, lượt đỏ ở
  `docs/trials/item-26-8-setup-review-tests-red-run.txt`, `docs/trials/item-26-8-setup-report-tests-red-run.txt`.
- Màn mẫu chỉ được nhận theo blob đã biết; một phiên bản repo-setup khác của màn mẫu cần thêm blob của nó vào
  `scripts/floor-sample.mjs`.
- Màu chính có thể tối hơn nguồn một chút ở sàn có nút tô 80% khi rê; dòng «adjusted» của guide nói điều đó như trước.
- `--finish` giờ lấy cả tệp người khác đổi trong lúc thiết lập: thiết lập là một lần ngồi, không có người khác.
- Người chạy `adopt.mjs` riêng, ngoài `init`, chưa có khối độ dài tới khi chạy `init`, `init --finish` hoặc `upgrade`.
- `init` ở tuyến «nothing» giờ cũng viết khối độ dài nếu repo thiếu: đó là bước nâng cấp nhỏ, như `upgrade` làm. Ở tuyến
  upgrade thì `init` không viết gì vào repo; `upgrade`, do người chạy, viết khối.
- Mục trang luật và khối độ dài chưa có phép kiểm cổng riêng: cổng không đỏ khi một màn viết `ring-[3px]`; D3 và M1 vẫn
  đếm nó (mở ở `references/limits.json`, `lengths-not-held-by-the-gate`).
