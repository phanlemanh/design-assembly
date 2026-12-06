---
type: decision
title: "Nâng từ bản cũ: bản thử đọc stylesheet như cổng đọc, kỹ năng mới hơn cổng thì không ghi hàng chờ"
links:
  - wiki/specs/0030-setup-has-a-fixed-result.md
  - wiki/decisions/0181-the-setup-has-a-fixed-result.md
  - wiki/decisions/0176-every-value-the-setup-lays-is-a-token-and-the-setup-ends-green.md
  - wiki/decisions/0174-the-builder-contract-holds-on-any-repository.md
  - docs/trials/stage-26-report.md
  - docs/plan/plan.json
sources:
  - plugins/design-assembly/scripts/upgrade.mjs
  - plugins/design-assembly/scripts/tool-knows.mjs
  - plugins/design-assembly/scripts/decide.mjs
  - plugins/design-assembly/scripts/stamp.mjs
  - plugins/design-assembly/tests/test-upgrade-from-released.mjs
  - plugins/design-assembly/tests/helpers/released-repo.mjs
  - plugins/design-assembly/tests/helpers/released-repos.json
  - docs/trials/item-27-2-tests-red-run.txt
---

# 0182 Nâng từ bản cũ: bản thử đọc stylesheet như cổng đọc, kỹ năng mới hơn cổng thì không ghi hàng chờ

## Status

Đã quyết, 2026-12-06, mục 27.2, plugin 0.128.0. Đề bài 0030 (đã duyệt) nói việc phải làm ở mục «Nâng từ bản cũ và repo
khác kiểu»; những điều dưới đây là cách máy chọn khi dựng, chủ repo gạch được.

## Context

Ở lượt đo lại 26.8, ca d (Inventory, mốc ở plugin 0.76.0): plugin 0.126.0 chạy bản thử của `upgrade` và báo cổng sẽ đỏ
(`design-tokens` đọc khác các giá trị tối, `color-contrast` không đọc được `--primary`, `--background` qua `var()`), nên
repo ở lại 0.76.0; plugin 0.124.0 nâng sạch cùng mốc ấy. Cũng ở ca d, `decide --chosen` của 0.126.0 ghi một tệp mà cổng
0.76.0 không đọc được, và phiên xoá tệp rồi viết tay câu hỏi.

Hôm nay Inventory có hai bản đứng: 0.76.0 ở mốc của ca d (commit `6038c5d`, `docs/trials/stage-26-case-sheet.md`) và
0.112.0 ở nhánh main (`design/tool-stamp.json`, đọc ngày 2026-12-06, chỉ đọc). CRM không có dấu bản: nó được thiết lập
từ đầu, không nâng.

Chạy cùng một repo mẫu ở 0.76.0 với plugin 0.124.0, 0.125.0 và 0.126.0 cho thấy chỗ hỏng bắt đầu ở 0.125.0. Từ bản ấy
`upgrade` ghi khối độ dài vào stylesheet (quyết định 0176), và bản thử dựng lại chữ stylesheet mà cổng sẽ đọc bằng cách
tìm nguyên chữ tệp gốc trong chữ đã ghép các import rồi thay. Ở repo mà tệp gốc import tệp khác (vai màu là
`var(--onehub-…)` của một tệp import, chế độ tối ở một tệp import tiếp), chữ đã ghép không còn chứa nguyên chữ tệp gốc,
nên bản thử chỉ lấy tệp gốc và mất mọi giá trị của các tệp import. Cổng thật sau khi nâng vẫn đọc đủ; chỉ bản thử sai,
nhưng bản thử đỏ thì `init` dừng và không ghi gì.

## Decision

1. **Bản thử đọc stylesheet như cổng đọc.** Sau khi nâng, chữ cổng đọc là tệp gốc như `upgrade` sẽ ghi, với các import
   tương đối đặt vào chỗ (`loadStyles` nhận chữ sắp ghi), không còn thay chữ trong chữ đã ghép.
2. **Kỹ năng mới hơn cổng thì không ghi hàng chờ.** `decide --ask` và `decide --chosen` (mọi màn, cả `setup`) không ghi gì
   khi bản công cụ của repo là một bản đã phát hành cũ hơn plugin. Bản ấy đọc từ dấu bản; không có dấu thì từ cây của bản
   sao, khi cây ấy đúng là công cụ của một bản. Lệnh nói bản của repo, bản của plugin, «bring the tool up first with
   init» và «Nothing was written». Lỗi của chính lời gọi và các phần đã biết là bản sao không đọc được (dò theo chữ,
   `toolPredates`) vẫn được nói trước, vì lời ấy cụ thể hơn; rào theo bản đứng sau. Bản sao trùng công cụ của plugin (dù
   dấu cũ) và bản sao không biết là bản nào thì rào này không chặn.

   Máy chọn rào theo bản thay vì thêm chữ dò: dò theo chữ chỉ bắt được phần đã biết là mới, nên ca d vẫn lọt; theo bản
   thì câu hỏi và danh sách điều tự chọn mà `decide --ask`, `decide --chosen` ghi đợi đến khi công cụ lên cùng bản, và
   lối lên là một lệnh, `init`, chạy bản thử rồi `upgrade`. Rào này chỉ ở hai lời gọi ấy. Các lệnh khác ghi vào
   `design/waiting/` (`decide --propose`, `brief --queue`, `icon-source`, `logo-source`) vẫn chỉ có rào dò theo chữ: chúng
   từ chối phần đã biết là bản sao không đọc được, còn phần khác thì vẫn ghi trên công cụ cũ.

3. **Kỹ năng cũ hơn cổng** đã có từ mục 26.7, plugin 0.123.0 (`olderThanStamp`, quyết định 0174): mọi lệnh của plugin nói nó cũ hơn bản
   repo đã nhận, không đọc, không ghi. Mục này thêm bài kiểm giữ điều ấy cho `decide`, `init` và `upgrade`.
4. **Bộ thử dựng repo ở mỗi bản từ lịch sử của chính kho này.** `tests/helpers/released-repos.json` kê mỗi bản một repo
   thật đang đứng, với commit của kho này có cây `scripts` và `templates` đúng như `references/releases.json` ghi cho bản
   ấy. Bộ thử lấy cả thư mục plugin ở commit ấy, lấy stylesheet và Makefile của sàn ở cùng commit, bỏ khối mà hướng dẫn
   ghi (repo nhận plugin bằng `adopt` không có khối ấy), xếp stylesheet theo hình của Inventory, rồi chạy `adopt` của
   chính bản ấy. Hình ấy: vai màu của `:root` gọi biến của tệp thương hiệu được import; tệp gốc vẫn giữ một khối `.dark`
   cũ (ở đây nói màu sáng); chế độ tối có hiệu lực là khối `:root.dark` của một tệp import tiếp, vai màu gọi biến tối
   của tệp thương hiệu bằng `var()`. `:root.dark` thắng `.dark` qua hai tệp, nên một cách đọc làm mất điều ấy sẽ đọc màu
   sáng ở chế độ tối, và bài kiểm đỏ (đã thử bằng cách đảo thứ tự chọn chế độ tối). Không tệp nào chép từ repo thật.

## Consequences

- Từ 0.76.0 và từ 0.112.0, `init` trên tuyến nâng cấp kết thúc với cổng xanh, đúng một commit, `setup: kept`, mọi giá trị
  của repo đọc như trước và các tệp import giữ nguyên từng byte (`tests/test-upgrade-from-released.mjs`).
- Phiên dựng trên repo còn ở bản cũ không hỏi, không khai được qua `decide --ask` và `decide --chosen` cho tới khi nâng;
  lời từ chối chỉ lối lên. Kỹ năng `decide` và `brief` nói điều ấy.
- Hai chỗ còn hở, đã gác lại trong `docs/plan/plan.json`: khi không có người và bản thử của `init` bị chặn, `decide`
  chỉ về chính lệnh vừa từ chối, nên lượt chạy không người không gửi được câu hỏi cho chủ repo (để lượt thử 27.4 định);
  và rào đọc dấu bản ở gốc repo, nên ở workspace mà `--target` là một gói thì rào không làm gì, như `toolPredates` (để
  mục 27.3).
- Hợp đồng (`references/contract.md`) chưa nói rào theo bản bằng chữ; đề bài 0030 không kể nó trong năm chỗ đổi hợp đồng,
  nên mục này không sửa hợp đồng. Muốn hợp đồng nói, cần một thay đổi có chủ repo duyệt.
- Khi một repo thật đứng ở một bản khác, thêm một dòng vào `released-repos.json`; bộ thử phủ nó không cần mã mới.
- Bộ thử đọc lịch sử git của kho (`git archive`, `git show`), nên cần bản sao đủ lịch sử, như CI đã có (`fetch-depth: 0`).
