---
type: decision
title: "Câu hỏi đi qua decide, và mọi màn theo một luật cho nút chính và việc không được làm"
links:
  - docs/trials/stage-26-7-rerun-sheet.md
  - wiki/decisions/0174-the-builder-contract-holds-on-any-repository.md
  - wiki/decisions/0175-the-setup-lays-one-component-per-need-and-a-green-check.md
sources:
  - docs/trials/item-26-8-contract-tests-red-run.txt
  - plugins/design-assembly/tests/test-builder-contract-26-8.mjs
---

# 0177 Câu hỏi đi qua decide, và mọi màn theo một luật cho nút chính và việc không được làm

## Status

Máy quyết, 2026-12-05, mục 26.8 (phần giao kèo của người dựng). Chưa ai duyệt; người soát độc lập của PR đọc nó.

## Context

Lượt đo lại 26.7 (ghi chép ca c, ca d và bài soát độc lập ở `~/dev/scoreboard-notes/2026-12-04-rerun-267/`) cho thấy:

1. Ở ca d (Inventory, tuyến upgrade), cả bốn câu chờ của bản P là tệp người dựng tự viết vào `design/waiting/`. Màn
   một đụng bản plugin 0.82.0 cũ; ở màn hai `decide --ask` của 0.124.0 từ chối câu dễ hoàn tác và người dựng viết tay
   luôn. Cổng không thấy gì khác giữa câu decide ghi và câu viết tay.
2. Ở ca c P, màn hai, một điều trong `design/waiting/chosen-activity-sheet-1.json` nói «CẦN CHỦ KHO XÁC NHẬN»: một câu
   thật nằm trong danh sách đã khai, nên không ai trả lời nó.
3. Lời chấm kín của chủ repo ở c-campaign-sheet: hai bản chỉ khác ở nút hành động chính (P là liên kết trong dòng mô
   tả, C là nút viền ở đầu ngăn) và cách xử lý quyền, «nên nằm trong luật để đảm bảo có plugin hay không plugin thì
   như nhau». Repo CRM có sẵn luật ấy (`docs/design.md`: một nút chính ở đầu trang; nút bị khoá có một dòng nói vì sao).
4. Lời chấm ở a-orders: «khó phân biệt giữa filer và search».

## Decision

- **Dấu của câu decide ghi.** Mỗi câu hỏi plugin ghi vào hàng chờ mang khoá `filed`: 16 chữ hex đầu của SHA-256 trên
  các chữ của câu (`id`, `question`, `recommendation`, `basis`, `hard_to_undo`, `item`), không gồm ngày hỏi (cùng một
  câu hỏi ngày khác mang cùng dấu) và lời đáp của chủ repo (`templates/tools/design-assembly/waiting.mjs`, `filedMark`). Mọi lệnh ghi câu hỏi đều đóng dấu
  (`scripts/filed.mjs`: decide `--ask` và `--split`, các lệnh hỏi qua `asking.mjs`, `bring-in`, `plugs`, `send-out`);
  repo có bản công cụ chưa biết dấu thì câu ghi như cũ.
- **Cổng đỏ với câu không do decide ghi.** Phép kiểm `decision-sheet` đỏ với mỗi câu hỏi nhánh thêm vào
  `design/waiting/` mà không có dấu, hay dấu không khớp chữ (sửa tay sau khi ghi, hay chép dấu của câu khác). Câu đã có
  ở gốc nhánh không bị xét lại; ngoài git, hay nhánh nơi repo mới gặp plugin, không so gì. Dòng đỏ nói tệp và nói: hỏi
  chỉ qua `decide --ask`, câu decide từ chối là lựa chọn của người dựng, khai bằng `decide --chosen`.
- **Giao kèo nói rõ.** Lời từ chối câu dễ hoàn tác của `decide --ask`, trang luật và kỹ năng decide cùng nói: câu bị từ
  chối vì dễ hoàn tác là lựa chọn của người dựng; không bao giờ viết nó bằng tay vào `design/waiting/`, cũng không viết
  thành câu hỏi trong danh sách đã khai.
- **`--chosen` từ chối điều hỏi chủ repo.** Một điều có `what` kết bằng dấu hỏi, hay chữ hỏi chủ repo («cần chủ kho xác
  nhận», «chờ chủ kho quyết», «needs the owner to confirm», «to be confirmed»…; so sau khi bỏ dấu), bị từ chối, không
  ghi gì, và lời từ chối chỉ `--ask … --hard-to-undo --item` hay `--ask … --conflict` hai lần. Điều chỉ dẫn lời chủ repo
  đã quyết («chủ kho chốt 20/10») không bị chặn.
- **Hai luật mỗi repo giữ một lần.** `primary-action` (nút hành động chính của màn, ngăn, hộp thoại nằm đâu, nút hay
  liên kết) và `action-not-allowed` (việc người dùng không được làm, do quyền hay trạng thái bản ghi: ẩn, hay hiện khoá
  kèm lý do) thành hai quyết định chuẩn (nguồn `owner-verdicts-2026-12-05`). Giá trị không bao giờ là gu của plugin:
  - repo đã viết luật của mình: `decide --convention ID --where FILE:LINE` ghi một dòng sổ quyết định, nguồn là dòng ấy,
    ghi chú `the repository's own rule at FILE:LINE`; cổng nhận dòng ấy không cần ai đáp (không hỏi chủ repo điều repo đã
    viết); dòng trống, luật đã có dòng, hay đã hỏi, bị từ chối;
  - repo không viết: hỏi chủ repo một lần, `decide --ask … --hard-to-undo --item decision:ID` (thêm vào danh sách đóng);
    người dựng đi tiếp theo khuyến nghị và khai; câu thứ hai bị từ chối; một dòng sổ đã có thì không hỏi nữa.
- **Trang luật nói nó.** Trang luật có mục mới «The same on every screen», ngay trước «After a change»: lời chủ repo về
  lọc và tìm, rồi mỗi luật đứng đâu (dòng của repo được trích nguyên văn, lời chủ repo kèm tên và ngày, câu đang chờ,
  hay chưa quyết kèm cách quyết). `decide --convention`, `--ask` về hai luật ấy, và lời đáp của chủ repo viết lại riêng
  mục ấy của trang luật ngay lúc đó; phần còn lại giữ nguyên, không bảo chạy lại hướng dẫn (`scripts/action-rules.mjs`).
- **Gu chủ repo 2026-12-05.** Nguồn `owner-verdicts-2026-12-05` trong `references/standard-decisions.json` giữ nguyên văn
  hai lời; `search-filter-pagination` nhận nguồn ấy; trang luật mọi repo nói ô tìm và nhóm lọc tách rõ, kèm «(the owner's
  words, 2026-12-05)».

## Consequences

- Dấu là băm ai cũng tính được: nó bắt câu viết tay, không chặn người cố làm giả (giới hạn `filed-mark-is-no-signature`).
- Bộ nhận câu hỏi trong `--chosen` là một danh sách cách nói đóng; câu hỏi nói cách khác vẫn lọt (giới hạn
  `chosen-question-words-closed-list`). Danh sách của thiết lập (`--screen setup`) chưa qua bộ nhận này: tuyến thiết lập
  do người dựng khác giữ trong mục này.
- Không phép kiểm nào xem màn có theo hai luật hay không; cổng chỉ nhận dòng luật của repo theo ghi chú và nguồn, không
  đọc lại dòng (giới hạn `same-on-every-screen-not-checked`).
- Thiết lập chưa tự tìm luật của repo: người dựng đầu tiên gặp nút chính hay việc bị cấm tìm và ghi. Đo lại 26.8 nên
  xem bản P ở ca c có ghi `--convention` từ `docs/design.md` không.
