---
type: spec
title: Khung nền quyết một lần ở mức repo — khung ứng dụng, loại màn và khuôn, danh mục theo nhu cầu, và lớp «nguồn khuôn»
status: approved
tier: 1
links:
  - wiki/charter.md
  - wiki/specs/0025-the-design-system-release-in-seven-parts.md
  - wiki/specs/0023-decide-the-layout-once-per-repository.md
  - wiki/specs/0024-decide-and-declare-and-learn-from-verdicts.md
  - docs/trials/stage-26-capability-review.md
  - docs/trials/stage-26-4-baseline-sheet.md
  - docs/plan/plan.json
sources:
  - docs/scoreboard/runs/2026-12-03-baseline.json
  - "người soát độc lập của lượt đo mốc 26.4: ~/dev/scoreboard-notes/2026-12-03-baseline/review.md (ngoài repo)"
  - plugins/design-assembly/references/contract.md
  - plugins/design-assembly/references/capabilities.json
  - plugins/design-assembly/references/layers.json
  - plugins/design-assembly/references/starter.json
  - plugins/design-assembly/references/limits.json
  - plugins/design-assembly/scripts/apply.mjs
  - plugins/design-assembly/scripts/adopt.mjs
  - plugins/design-assembly/scripts/workspace.mjs
  - plugins/design-assembly/scripts/intake.mjs
  - plugins/design-assembly/scripts/release-parts.mjs
  - plugins/design-assembly/templates/tools/design-assembly/structure-record.mjs
  - "chủ repo, 2026-12-04: đáp tờ docs/trials/stage-26-5-spec-sheet.md bằng hai tờ bấm: «Phủ từ phải (Recommended)», «Có, vào sổ hết (Recommended)», «Bốn thứ gu (Recommended)», «Một chỗ ở gốc repo (Recommended)», «Bỏ cả câu ấy (Recommended)», «Giữ cả năm (Recommended)» — tức 1a đến 5a và năm điều máy chọn"
---

# 0026 Khung nền quyết một lần

Máy viết ngày 2026-12-04 cho mục 26.5 (đề bài thứ nhất trong bốn). Chờ chủ repo duyệt.

## Intent

Hợp đồng «Bản design system» (đề bài 0025) gọi phần thứ ba là **khung** và phần thứ tư là **danh mục**: khung ứng dụng
bao mọi màn, mỗi loại màn có một khuôn và một trang nói cách dựng, mỗi nhu cầu có đúng một khối. Đề bài này làm cho hai
phần ấy **có trước màn đầu tiên và được quyết một lần cho cả repo**, để người dựng không phải tự nghĩ ra khung, ngăn hay
bảng ở từng màn. Nó nhận dòng 12 «loại màn» của bảng rà năng lực 26.3 và hai mục gác lại của kế hoạch: số 26 (monorepo) và
số 29 (tuyến `new` để repo không có nền), phần «nền gồm gì».

Lượt đo mốc 26.4 cho thấy chỗ hở này đắt nhất:

- **Không màn nào có khuôn để theo.** Ở hai ca dựng từ sàn (ca a, ca b), cuối bản dựng repo không có trang loại màn nào,
  không có khung ứng dụng hay ngăn bản ghi của plugin; tầng khuôn chưa được dựng trong plugin (`references/layers.json`,
  tầng `templates` có `built: false`). Người dựng tự viết khung, tự viết ngăn chi tiết, và phần lớn độ lệch đếm được (5 đến
  7 chỗ mỗi màn, đích là 0) là những linh kiện tự viết ấy.
- **Lời chủ repo về ngăn chi tiết không thành khuôn.** Anh nói «detail sheet xuống hiện bên phải»; dòng sổ cách bày ghi
  «panel» nhưng không trỏ tới khuôn nào, và mọi bản dựng ở ca a, b mở một ngăn phủ lên danh sách.
- **Hai câu hỏi sai đều về khung và danh mục:** hỏi lấy khối nào cho khung ứng dụng, và hỏi lấy khối nào của @reui cho
  ngăn bản ghi, khi tờ chạy của lượt đo đã đọc lời anh là «linh kiện và khuôn lấy từ @reui». Cả hai đều dễ hoàn tác.
- **Ca b:** plugin không có cách nào lấy khung và khuôn từ khối của registry (lớp «nguồn khuôn» chưa có), nên lệnh đo bảy
  phần báo phần khung «chưa tới» kèm chữ «gap S1».
- **Ca c (CRM, một monorepo):** tuyến nhận đặt sổ ở `packages/ui/design/`, trong khi trang khuôn của chính CRM nằm ở
  `design/patterns/` gốc và màn nằm ở `apps/`. Sổ linh kiện của gói không phủ `apps/`, và plugin không thấy trang khuôn
  đang chạy của repo (mục gác lại 26).

## Bốn cơ chế

### 1. Một nền cho cả repo

Repo có đúng một thư mục `design/`, ở gốc repo, và mọi người đọc (đề bài dựng màn, trang luật, cổng, lệnh đo bảy phần,
danh sách lựa chọn đã khai) đọc ở đó. Ở một monorepo, `design/theme.json` kê các thành viên: gói nào giữ thư viện linh
kiện, app nào giữ màn; sổ linh kiện phủ mọi thành viên ấy. Hôm nay tuyến nhận từ chối chạy ở gốc một workspace
(`scripts/adopt.mjs`, đoạn gọi `workspaceOf`) và bảo trỏ vào một gói; đề bài này đổi điều ấy (câu hỏi 1; mục gác lại 26).

### 2. Lớp «nguồn khuôn»

Khung ứng dụng và mỗi loại màn lấy khuôn theo một thứ tự cố định, nguồn đầu tiên có mặt thắng (dòng 12 của bảng rà):

1. **Nguồn chủ repo đã gọi tên** (ví dụ «khuôn lấy từ @reui»): khối của registry ấy, đi qua đúng nấc thang đã có của lệnh
   lấy khối (`intake`) và hồ sơ chỉnh (`conform`), có ghim bản.
2. **Màn đang chạy của repo:** trang khuôn repo đã có được giữ nguyên từng byte và đọc là nguồn «đang chạy»; khung đang vẽ
   quanh mọi màn được ghi là khung của repo; màn mẫu của mỗi loại là một màn thật.
3. **Registry repo khai trong thiết lập thư viện mà chủ repo chưa gọi tên:** máy chọn khối gần nhất rồi khai.
4. **Khuôn sở hữu của plugin** (đường lùi của đề bài 0025): khung ứng dụng, danh sách, bảng theo loại cột, ngăn bản ghi.

Mỗi trang khuôn ghi nguồn của nó trong phần máy đọc của khoá `khuon` (khoá `source`: loại nguồn, khối hay tệp, ghim). Khung
ứng dụng có trang riêng dưới `design/patterns/` như một khuôn đơn vị phần tử, để mọi người đọc khuôn đọc nó cùng một cách.
Thứ tự này là nhận trước, sinh sau rồi ghép trước, tự làm sau của đường hướng; máy không hỏi ai để xếp nó.

### 3. Nền có trước màn đầu

Trước khi đề bài dựng màn đầu tiên được phát, repo có: khung ứng dụng, một trang cho mỗi loại màn mà sổ màn dùng (ít nhất
danh sách và ngăn bản ghi), dòng cách bày mức repo trỏ tới khuôn của nó (khoá `pattern` của dòng cho mọi thực thể, đề bài
0023), và một dòng danh mục cho mỗi khối mà khung và khuôn dùng. Khuôn ngăn bản ghi theo lời đáp của đề bài 0027 (giao kèo
với người dựng) về ngăn chi tiết; đề bài này chỉ bảo đảm khuôn ấy có trang và dòng sổ trỏ tới nó. Tuyến không người cũng
đặt đủ bằng đường lùi và khai mọi lần lùi. Đề bài này nói **nền gồm gì và kiểm thế nào** (mục gác lại 29); đề bài 0028
(thiết lập một ngồi) lo việc tuyến `new` không dừng ở bản nháp khi không ai duyệt. Đề bài dựng màn đọc nền: ô «loại màn»
nêu trang khuôn, tệp khuôn và màn mẫu; trên repo chưa có nền, dòng đầu của đề bài nói thế và nêu một lệnh đặt nền.

### 4. Danh mục theo nhu cầu, ghi lúc thiết lập

Sổ lấy khối (`design/intake.yaml`) là danh mục theo nhu cầu: mỗi nhu cầu một khối. Lúc thiết lập, máy ghi một dòng cho
mỗi nhu cầu của khung và khuôn (khung ứng dụng, mở một bản ghi, bảng theo loại cột, tải và lọc danh sách...) từ nguồn khuôn
ở cơ chế 2; ở CRM, linh kiện repo đã có (như `RecordSheetFrame`) là câu trả lời của nhu cầu của nó. Việc lệnh lấy khối tự
chọn thay vì xếp câu hỏi lúc dựng là của đề bài 0027.

## Charter fit

- **Màn được nhận ngay (mục tiêu 1, G1):** màn dựng trên khuôn có sẵn ít phải đoán; bốn bản của plugin chủ repo không nhận ở
  lượt đo mốc đều nằm ở hai ca mà nền không tới (ca b: khung và khuôn @reui không vào; ca c: sổ đặt sai chỗ).
- **Chủ repo chỉ xuất hiện ở quyết định thật của mình (mục tiêu 2, G2):** khung, khuôn và dòng danh mục đã có trước khi dựng,
  nên lúc dựng không còn chỗ để hỏi chúng. Chủ repo chỉ đáp một câu khó hoàn tác ở cuối trang.
- **Điều đã quyết được tuân thủ tuyệt đối (mục tiêu 3, nguyên tắc «điều đã quyết thì tuân thủ»; G3, N2):** lời về ngăn chi tiết
  thành một khuôn mà dòng sổ trỏ tới, không chỉ một chữ «panel». Việc người dựng có làm theo hay không là của đề bài 0027
  (giao kèo với người dựng).
- **Nhận trước, sinh sau (N5):** trang khuôn và khung đang chạy của repo đứng trước khuôn của plugin, và được giữ nguyên từng
  byte.
- **Ghép trước, tự làm sau (N6):** khối của registry vào qua nấc thang, sổ và cổng sẵn có. Đề bài thêm một phích của chính
  plugin vào ổ «loại màn», và đường hướng chỉ cho plugin tự làm khi đo được là tốt hơn. Lý lẽ: ổ ấy trống từ đầu, không
  phích ngoài nào để so (bảng rà, dòng 12); phích của plugin đứng cuối nấc thang, chỉ chạy khi ba nguồn trên đều vắng, và
  mỗi lần chạy là một lần lùi được khai; nó là đúng đường lùi mà chủ repo đã duyệt ở đề bài 0025. Lượt đo lại của 26.6 đo
  nó: ở ca a và e, độ lệch và màn đúng khuôn so với mốc 26.4. Đo không tốt hơn thì gỡ phích, ổ về trống; một phích ngoài
  đo tốt hơn thì đứng trước nó trên nấc thang.
- **Người quyết, máy kiểm; tự chọn rồi khai (N1):** đường lùi và lựa chọn khối lúc thiết lập không hỏi ai; mỗi lần là một dòng
  khai chủ repo gạch được.
- **Không thêm skill hay lệnh nào:** mọi việc đi qua `adopt`, `apply`, `intake`, `conform`, `brief` và lệnh đo bảy phần đã
  có. Giới hạn `capability-screen-kinds-has-no-plug`, giữ theo quyết định 0157 «tới khi chủ repo mở một đề bài cho nó»,
  đóng khi đề bài này được duyệt và dựng.
- **Phạm vi đóng băng không chạm:** không đụng logo, biểu tượng hay họ sản phẩm nhiều repo.

## Acceptance criteria

Mỗi tiêu chí kiểm bằng lệnh, hay bằng lượt đo lại của 26.6 trên năm ca.

1. Trên bản sao ca b sau thiết lập, `node plugins/design-assembly/scripts/audit.mjs --parts --target <bản sao>` báo phần
   khung **tới**, lý do nêu @reui là nguồn của khung và của ngăn bản ghi; không còn chữ «gap S1» ở đâu trong lệnh.
2. Trên bản sao ca c, repo có một `design/` ở gốc; phần khung **tới** với nguồn «đang chạy»;
   `git diff` trên `design/patterns/ngan-ban-ghi.md` rỗng; sổ linh kiện kê các linh kiện dưới `apps/` có từ trước.
3. Trên bản sao ca d (Inventory), cùng lệnh báo phần khung **tới** với nguồn «đang chạy»: @reui mà `components.json` nêu,
   cùng khung riêng `src/components/templates/app-shell.tsx`; hôm nay lệnh báo «chưa tới» kèm «gap S1».
4. Trên bản sao ca a và ca e, phần khung **lùi** (khung và trang khuôn của plugin, đã khai), không bao giờ **chưa tới**;
   đường lùi không sinh câu hỏi nào trong `design/waiting/`.
5. Mỗi loại màn mà sổ màn dùng có trang, mỗi trang nêu một trong bốn loại nguồn; `make check` của bản sao đỏ khi một trang
   thiếu nguồn hay nêu một khối không có dòng ở danh mục.
6. Sau thiết lập, danh mục có một dòng cho mỗi nhu cầu của khung và khuôn, ở ca a, b, c, d và e.
7. Các bài kiểm ở mục Test plan đỏ trên plugin 0.118.0 trước khi có mã, xanh sau; `make check` xanh.

## Domain impact

Không đổi `ontology/`: khung, khuôn và danh mục là khái niệm của plugin, giữ ở `references/contract.md`. Duyệt đề bài này
là cho phép đổi các đoạn sau của contract.md ở 26.6:

- `### screen-kinds`: thêm khoá `source` vào phần máy đọc của `khuon`; khoá của kit nghiệm thu giữ nguyên (máy chọn, cuối
  trang).
- Bảng sổ và mục «From birth»: sổ `screen-kinds` có từ khi đặt sàn (trang của khuôn sở hữu), không còn «first entry».
- `design/theme.json`: khoá kê thành viên của workspace (nếu câu 1a).

Kit nghiệm thu (delivery-loop) đọc trang khuôn; vì khoá giữ nguyên, nó không phải đổi gì.

## Plan

Bốn đề bài dựng ở 26.6 theo thứ tự 0026 → 0027 → 0028 → 0029, mỗi đề bài một PR. PR của đề bài này, theo thứ tự:

1. Viết tám bài kiểm ở Test plan, chạy thấy đỏ, ghi lượt đỏ vào PR. Ước 70 nghìn token.
2. Khoá `source` trong trang khuôn, người đọc trang và phần khung của lệnh đo bảy phần (`patterns.mjs`,
   `release-parts.mjs`, contract.md). Ước 120 nghìn.
3. Phích của ổ loại màn: thiết lập viết trang cho khung và mỗi khuôn sở hữu, đặt khung và ngăn bản ghi
   (`apply.mjs`, `capabilities.json`, đóng giới hạn). Ước 120 nghìn.
4. Tuyến nhận đọc khung và trang khuôn đang chạy, và chạy ở gốc workspace theo câu 1. Ước 150 nghìn.
5. Nguồn chủ repo gọi tên qua `intake` và `conform`; dòng danh mục ghi lúc thiết lập. Ước 100 nghìn.
6. Dòng cách bày trỏ khuôn; đề bài dựng màn đọc nền. Ước 80 nghìn.

Tổng ước khoảng 640 nghìn token, chưa kể lượt đo lại của 26.6.

## Test plan

Mỗi bài kiểm nằm trong `plugins/design-assembly/tests/`, đỏ trên plugin 0.118.0:

1. `test-release-parts.mjs`, mới: registry chủ repo đã gọi tên, với trang khung và trang khuôn nêu khối từ nó, cho phần
   khung **tới**. Đỏ vì `framePart` trả «chưa tới» kèm «gap S1» khi thiết lập thư viện nêu một registry, và không bao giờ
   trả «tới». Hai bài hôm nay khẳng định «gap S1» được viết lại: registry hay khung riêng chưa có trang nêu nó vẫn
   «chưa tới», nhưng lý do nói thiếu trang, không nói «S1».
2. `test-release-parts.mjs`, mới: khung riêng của repo, ghi ở trang khung với nguồn «đang chạy», cho phần khung **tới**.
   Đỏ cùng lý do.
3. `test-starter.mjs`, mới: repo vừa đặt sàn, sau `adopt --starter`, có khung ứng dụng, một trang cho mỗi khuôn sở hữu
   (mỗi trang nêu nguồn «plugin») và một dòng danh mục cho mỗi nhu cầu của chúng, không câu hỏi nào. Đỏ vì không gì viết
   `design/patterns/`; `apply.mjs` chỉ in gợi ý «Write one page per kind … with the person».
4. `test-capabilities.mjs`, mới: ổ `screen-kinds` có ít nhất một phích, và giới hạn `capability-screen-kinds-has-no-plug`
   đã đóng. Đỏ vì `plugs` rỗng và giới hạn còn mở trong `references/limits.json`.
5. `test-adopt.mjs`, mới: tuyến nhận ở gốc một workspace (màn ở `apps/web`, thư viện ở `packages/ui`, trang khuôn ở
   `design/patterns/` gốc) viết một `design/` ở gốc, sổ linh kiện phủ cả `apps/` và `packages/`, trang khuôn của repo
   giữ nguyên từng byte. Đỏ vì `adopt.mjs` từ chối ở gốc workspace và không viết gì (theo câu 1a).
6. `test-layout-once-per-repository.mjs`, mới: khi khuôn ngăn bản ghi đã đặt, câu hỏi cách bày mức repo
   (`screens:layout:*`, do `scripts/brief-slots.mjs` đề xuất) và `tools/design-assembly/structure-record.mjs --waiting`
   khi ghi lời đáp đều đặt `pattern` nêu khuôn ấy trên dòng «xem» cho mọi thực thể. Đỏ vì dòng được viết không có
   `pattern` (như sổ cấu trúc của ca b).
7. `test-patterns.mjs`, mới: cổng đỏ khi một trang khuôn thiếu `source`, hay nêu một khối không có dòng ở danh mục. Đỏ vì
   cổng hôm nay không đọc nguồn của trang.
8. `test-brief.mjs`, mới: trên sàn đặt không người, đề bài của một màn danh sách điền ô «loại màn» bằng trang khuôn, tệp
   khuôn và màn mẫu; trên repo chưa có nền, dòng đầu nói thế và nêu lệnh đặt nền. Đỏ vì không có trang nên ô còn mở.

## Autonomy tier

Tier 1 cho đề bài này: máy viết, chủ repo duyệt. Sau lời duyệt, máy tự dựng ở 26.6. Luôn là lời chủ repo: câu dưới đây,
mọi lời chấm, và việc gộp theo sáu điều của quyết định 0158.

## Open questions

1. **Ở monorepo, hệ thiết kế nằm ở đâu?**
   - 1a. **Khuyến nghị.** Một `design/` ở gốc repo, kê các gói và app nó phủ. Vì: «quyết một lần ở mức repo» đúng nghĩa,
     và CRM vốn giữ trang khuôn ở `design/` gốc. Sai khi một monorepo giữ hai sản phẩm có hai giao diện khác nhau.
   - 1b. Giữ `design/` trong gói thư viện như hôm nay, thêm một dòng ở gốc trỏ tới nó và kê các app. Ít đổi hơn, nhưng
     vẫn hai nơi để đọc.

**Máy chọn và khai (anh gạch được):**

- Trang khuôn plugin tự viết giữ khoá tiếng Việt không dấu của kit nghiệm thu (mục gác lại 8), mọi chữ trong giá trị là
  tiếng Anh. Vì: khoá là định dạng của kit ở kho khác, đổi một phía thì kit không đọc được trang, và điều kiện mở lại của
  mục gác lại chưa tới.
