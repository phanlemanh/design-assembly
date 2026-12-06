---
type: decision
title: "Thiết lập trên repo khác kiểu: repo nhiều gói, nhánh gốc không tên main, repo chưa có sổ màn, bản sao nông hay thiếu phần"
links:
  - wiki/specs/0030-setup-has-a-fixed-result.md
  - wiki/decisions/0181-the-setup-has-a-fixed-result.md
  - wiki/decisions/0182-upgrade-from-a-released-version.md
  - docs/trials/item-27-3-tests-red-run.txt
sources:
  - plugins/design-assembly/scripts/init.mjs
  - plugins/design-assembly/scripts/setup-inputs.mjs
  - plugins/design-assembly/scripts/setup-writes.mjs
  - plugins/design-assembly/scripts/decide.mjs
  - plugins/design-assembly/scripts/brief-branch.mjs
  - plugins/design-assembly/scripts/release-parts.mjs
  - plugins/design-assembly/scripts/tool-knows.mjs
  - plugins/design-assembly/templates/tools/design-assembly/owner-calls.mjs
  - plugins/design-assembly/templates/tools/design-assembly/choose-first.mjs
  - plugins/design-assembly/templates/tools/design-assembly/release-notes.mjs
  - plugins/design-assembly/tests/test-setup-other-shapes.mjs
---

# 0183 Thiết lập trên repo khác kiểu

## Status

Đã quyết, 2026-12-06, mục 27.3, PR 302, plugin 0.129.0. Phạm vi là gạch 27.3 của đề bài 0030, chủ repo đã duyệt ngày 2026-12-06.
Những điều dưới đây ngoài chữ của đề bài là lựa chọn của máy khi dựng; chủ repo gạch được. **Chủ repo, cùng ngày: «Giữ như máy chọn»**, đáp câu «Ở bản sao nông, anh giữ «chưa tới» kèm lời «không biết được» như máy chọn, hay theo đúng đề bài?».

## Context

Đề bài 0030 đòi tiêu chí 1 đến 5 (cùng đầu vào thì cùng commit, đầu vào khép kín, mọi tệp do lệnh viết, kết thúc xanh hay
không commit, commit giữ nguyên) đứng cả trên ba hình repo mà lượt đo của giai đoạn 26 gặp ở CRM: gốc workspace nhiều gói,
nhánh gốc tên `onehub`, và chưa có `design/screens.yaml`. Thêm bản sao nông hay thiếu phần, và hai rào theo bản mà lượt
soát của PR 301 (mục 27.2) để lại cho mục này. Bài kiểm đỏ trước khi có mã: bảy trên chín bài đỏ ở 0.127.0
([lượt đỏ](../../docs/trials/item-27-3-tests-red-run.txt)).

Bài kiểm cho thấy bốn chỗ hỏng thật:

- Ở gốc workspace, `init --registry` từ chối vì không thấy `components.json` của gói thư viện: khi tuyến adopt đã khai
  workspace vào `design/theme.json`, gốc không còn được đọc như workspace, và lời khai ấy không được đọc. Lời từ chối lại
  đến sau khi tuyến adopt đã ghi tệp, mà vẫn nói «Nothing was written».
- Ở repo mà remote không nêu nhánh gốc và nhánh gốc là `onehub`, `init --finish` đỏ ở cổng: bốn phép kiểm so nhánh không
  tìm được nhánh nào để so (chúng chỉ tìm `origin/HEAD`, `main`, `master`). `decide --convention` cũng từ chối như vậy.
- Ở bản sao nông, P6 của `audit --parts` báo «chưa tới — 4 check(s) fail» chỉ vì thiếu lịch sử.
- Ở bản sao thiếu phần, sổ khối và ghi chú phát hành ở gốc nhánh được đọc như tệp không có, nên phép kiểm qua mà không
  thấy gì, và P6 báo «tới».

## Decision

- **Repo nhiều gói.** `--registry` tìm tệp cài đặt thư viện ở gốc, rồi ở gói thư viện mà dữ liệu công cụ khai
  (`workspace.library` của `design/theme.json`), rồi ở gói thư viện mà các gói của workspace cho thấy. Lệnh hỏi điều ấy
  trước khi ghi tệp nào, ở mọi tuyến (`registriesProblem` ở `scripts/setup-writes.mjs`). Commit của thiết lập mang `components.json` của
  gói thư viện và `.oxlintrc.json` ở gốc, như bản nháp kê.
- **Nhánh gốc không tên main.** Thiết lập đọc nhánh gốc từ `origin/HEAD`, không có thì từ `--default-branch`. Khi remote
  không nêu và git không biết `main` hay `master`, bản nháp dừng, kết 2, xin `--default-branch`; một nhánh nêu mà git không
  biết, ở máy hay ở remote `origin`, cũng bị từ chối. Cả hai trước khi ghi tệp nào.
- **Máy chọn: bản nháp nói nhánh nó đoán.** Khi remote không nêu, không có `--default-branch`, mà git biết `main` hay
  `master` và repo không đứng trên nhánh ấy, bản nháp in dòng `compares with:` nêu nhánh cổng sẽ so và cách nêu nhánh khác.
  Không từ chối: repo không có remote mà đứng cạnh `main` là chuyện thường, và lời từ chối sẽ chặn cả những repo ấy. Một
  `master` cũ cạnh `onehub` nay được nói ra, không còn bị so trong im lặng.
- **Máy chọn: ghi tên nhánh gốc lên phép kiểm.** Khi nhánh gốc không tên `main` hay `master`, thiết lập ghi
  `"main": "<nhánh>"` lên mọi phép kiểm so nhánh (`decision-sheet`, `owner-calls`, `choose-first`, `release-notes`,
  `structure-first`) trong `design/theme.json`, và khai một dòng trên danh sách điều thiết lập tự chọn (`chosen:setup`).
  Ghi cả khi `origin/HEAD` có, vì bản sao của CI thường không có `origin/HEAD`. Khoá `main` đã có trong
  `references/checks.md`; thiết lập chỉ dùng nó. Phép kiểm lấy cả nhánh ở remote `origin` và nhánh ở máy cùng tên, nơi git
  biết, và gốc là chỗ rẽ mới hơn, như với `main` và `master`.
- **`decide --convention` so với nhánh ấy**: nó đọc nhánh mà dữ liệu công cụ nêu, như cổng.
- **Repo chưa có sổ màn**: `decide --ask` với một mục của danh sách đóng và `decide --chosen --screen <id>` đã ghi được vào
  hàng chờ trước mục này; bài kiểm giữ điều ấy, và cổng đọc được hai tệp đó. `decide` nhắm vào một gói của workspace thì
  làm ở thư mục có dấu bản (gốc workspace), nên danh sách vào đúng hàng chờ cổng đọc; trước đây nó ghi vào
  `packages/ui/design/waiting/`, nơi không cổng nào đọc.
- **Tệp ở gốc nhánh mà git không đọc được thì báo, không coi là không có.** Một hàm chung `fileAtBase` (ở
  `templates/tools/design-assembly/owner-calls.mjs`) đọc tệp ở gốc nhánh; đọc không được thì hỏi cây (`ls-tree`): cây
  không có tệp ấy mới là không có, còn cây có mà không đọc được thì báo lỗi kèm lời git. Ba chỗ dùng nó: `atBase` của
  `branchFacts`, `intakeAtBase` của `choose-first.mjs`, và hàm sinh đôi ở `release-notes.mjs` (ghi chú phát hành và các
  luật ở gốc nhánh).
- **Máy chọn, chủ repo giữ: P6 giữ ba trạng thái.** Ở bản sao nông hay thiếu phần, phép kiểm hỏng vì thiếu lịch sử không bị đếm là hỏng.
  P6 nói «whether the gate passes cannot be told», nêu số phép kiểm và lời git, và vẫn là «chưa tới» (không nhận là tới),
  đúng như P7 đã làm cho dấu bản bản sao không giữ. Chữ đề bài «nói nó không biết được thay vì "chưa tới"» được đọc là thay
  lời «N check(s) fail» bằng lời «không biết được», nêu phép kiểm đầu tiên cùng lý do của chính nó; thêm một trạng thái thứ tư sẽ đổi bộ ba trạng thái của đề bài 0025 và
  công cụ đo của bảng điểm. Gạch điều này thì P6 có trạng thái riêng, và `tools/scoreboard_case_run.mjs` phải nhận nó.
- **Hai rào theo bản đọc công cụ ở nơi dấu bản ở.** `toolPredates` và `olderRelease` (`scripts/tool-knows.mjs`) đọc bản sao
  công cụ và dấu bản ở thư mục mà `stampHome` chỉ, nên lệnh nhắm vào một gói của workspace được rào theo công cụ ở gốc.

## Consequences

- Không đổi `references/contract.md`. `references/checks.md` nói phép kiểm lấy cả nhánh ở `origin` và ở máy, khoá `main`
  có ở `release-notes` và `structure-first`, thiết lập ghi nó khi nhánh gốc tên khác, và tệp ở gốc nhánh không đọc được thì
  đỏ; skill `init` nói bản nháp xin `--default-branch` và dòng `compares with:`; skill `decide` nói lệnh nhắm vào một gói
  làm ở gốc workspace; skill `audit` nói P6 ở bản sao nông hay thiếu phần.
- Ở bản sao thiếu phần, `choose-first` và `release-notes` nay đỏ, kèm lời git, khi sổ ở gốc nhánh không có trong bản sao;
  trước đây chúng qua mà không so gì.
- Bài kiểm `tests/test-setup-other-shapes.mjs`, mười bốn bài, xanh. Các dòng gác lại mà bài kiểm chứng rời kế hoạch trong
  cùng thay đổi.
- Lượt soát độc lập PR 302 (2026-12-06), đã sửa trong cùng nhánh, mỗi điều một bài kiểm: tên nhánh trên các phép kiểm và
  cổng xanh khi bỏ `origin/HEAD`, cả ở ca thật của CRM (gốc workspace trên `onehub`); `--registry` từ chối trước khi ghi ở
  mọi tuyến (bài kiểm bắt được lỗi thật: ở tuyến «nothing» lệnh đã ghi `.claude/settings.json` và `design/decisions.yaml`
  rồi mới từ chối); nhánh `--default-branch` lạ bị từ chối; dòng `compares with:`; P6 nêu đúng lý do của phép kiểm đầu tiên;
  `decide` nhắm vào một gói ghi ở gốc. Gác lại: `waitingIdsAt` coi danh sách chờ dùng chung không đọc được ở gốc nhánh là
  không có. Điều P6 «chưa tới» kèm lời «không biết được» so với chữ đề bài 0030: chủ repo đáp «Giữ như máy chọn», 2026-12-06.
