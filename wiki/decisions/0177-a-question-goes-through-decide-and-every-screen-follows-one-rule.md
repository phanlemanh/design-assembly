---
type: decision
title: "Câu hỏi đi qua decide, và mọi màn theo một luật cho nút chính và việc không được làm"
links:
  - docs/trials/stage-26-7-rerun-sheet.md
  - wiki/decisions/0174-the-builder-contract-holds-on-any-repository.md
  - wiki/decisions/0175-the-setup-lays-one-component-per-need-and-a-green-check.md
sources:
  - docs/trials/item-26-8-contract-tests-red-run.txt
  - docs/trials/item-26-8-contract-review-tests-red-run.txt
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

- **Dấu của những gì plugin ghi.** Mọi tệp plugin ghi vào hàng chờ (câu hỏi, câu xin phép, danh sách đã khai, đề
  xuất) mang khoá `filed`: 16 chữ hex đầu của SHA-256 trên mọi chữ đã ghi (với câu hỏi: cả `where`, `if_refused`,
  `candidates`, `conflict`…), không gồm ngày ghi và những gì thêm sau: lời đáp của chủ repo, lời phán trên danh sách và
  trên từng điều, dấu «quiet» (`templates/tools/design-assembly/waiting.mjs`, `filedMark`). Mọi lệnh ghi đều đóng dấu
  (`scripts/filed.mjs`: decide `--ask`, `--chosen`, `--propose`, danh sách của thiết lập, các lệnh hỏi qua `asking.mjs`,
  `bring-in`, `plugs`, `send-out`); `--split` chép nguyên từng dòng, không đóng dấu dòng nào; repo có bản công cụ chưa
  biết dấu thì tệp ghi như cũ.
- **Cổng đỏ với những gì plugin không ghi.** Phép kiểm `decision-sheet` đỏ với mỗi câu hỏi, câu xin phép, danh sách
  đã khai hay đề xuất nhánh thêm vào hàng chờ, ở thư mục `design/waiting/` hay ở tệp chung cũ `design/waiting-list.json`,
  mà không có dấu, hay dấu không khớp chữ; và với mỗi danh sách nhánh thêm có một điều hỏi chủ repo. Những gì gốc nhánh
  đã có không bị xét lại. Nhánh mở từ trước khi lên bản biết dấu: những gì plugin cũ đã ghi trên nhánh tới commit đưa
  công cụ mới vào cũng không bị xét. Ngoài git, hay nhánh nơi repo mới gặp plugin, không so gì.
- **Giao kèo nói rõ.** Lời từ chối câu dễ hoàn tác của `decide --ask`, trang luật và kỹ năng decide cùng nói: câu bị từ
  chối vì dễ hoàn tác là lựa chọn của người dựng; không bao giờ viết nó bằng tay vào `design/waiting/`, cũng không viết
  thành câu hỏi trong danh sách đã khai.
- **`--chosen` từ chối điều hỏi chủ repo.** Một điều có `what` kết bằng dấu hỏi, hay chữ hỏi chủ repo («cần chủ kho xác
  nhận», «chờ chủ dự án quyết», «needs the repository owner to confirm», «to be confirmed»…; so sau khi bỏ dấu; chữ
  «owner» chỉ tính khi đi với repo, dự án hay sản phẩm, vì «deal owner» là trường dữ liệu của CRM), bị từ chối, không
  ghi gì, và lời từ chối chỉ `--ask … --hard-to-undo --item` hay `--ask … --conflict` hai lần. Điều chỉ dẫn lời chủ repo
  đã quyết («chủ kho chốt 20/10») không bị chặn.
- **Hai luật mỗi repo giữ một lần.** `primary-action` (nút hành động chính của màn, ngăn, hộp thoại nằm đâu, nút hay
  liên kết) và `action-not-allowed` (việc người dùng không được làm, do quyền hay trạng thái bản ghi: ẩn, hay hiện khoá
  kèm lý do) thành hai quyết định chuẩn (nguồn `owner-verdicts-2026-12-05`). Giá trị không bao giờ là gu của plugin:
  - repo đã viết luật của mình: `decide --convention ID --where FILE:LINE` ghi một dòng sổ quyết định, nguồn là dòng ấy,
    ghi chú `the repository's own rule at FILE:LINE`; cổng nhận dòng ấy không cần ai đáp (không hỏi chủ repo điều repo đã
    viết). Dòng phải là của repo: nhánh chính có nó như nó đọc bây giờ, trong tệp plugin không ghi (không dưới `design/`,
    không phải trang luật). Dòng nhánh thêm hay sửa, dòng trống, luật đã có dòng, hay đã hỏi, bị từ chối; cổng đọc lại
    mọi dòng như thế nhánh thêm vào sổ;
  - repo không viết: hỏi chủ repo một lần, `decide --ask … --hard-to-undo --item decision:ID` (thêm vào danh sách đóng);
    người dựng đi tiếp theo khuyến nghị và khai; câu thứ hai bị từ chối; một dòng sổ đã có thì không hỏi nữa.
- **Trang luật nói nó.** Trang luật có mục mới «The same on every screen», ngay trước «After a change»: lời chủ repo về
  lọc và tìm, rồi mỗi luật đứng đâu (dòng của repo được trích nguyên văn, lời chủ repo kèm tên và ngày, câu đang chờ,
  hay chưa quyết kèm cách quyết). `decide --convention`, `--ask` về hai luật ấy, và lời đáp của chủ repo viết lại riêng
  mục ấy của trang luật ngay lúc đó; phần còn lại giữ nguyên, không bảo chạy lại hướng dẫn (`scripts/action-rules.mjs`).
  `upgrade` viết mục ấy vào trang luật của repo lên bản mới. Một dòng sổ về hai luật mà chưa ai xác nhận: trang luật,
  `--ask` và `--convention` nói cùng một câu (phiếu quyết định hỏi chủ repo; dựng theo dòng ấy tới khi chủ repo đáp).
- **Gu chủ repo 2026-12-05.** Nguồn `owner-verdicts-2026-12-05` trong `references/standard-decisions.json` giữ nguyên văn
  hai lời; `search-filter-pagination` nhận nguồn ấy; trang luật mọi repo nói ô tìm và nhóm lọc tách rõ, kèm «(the owner's
  words, 2026-12-05)».
- **Một chỗ cho mặc định của chủ repo (gặp 0176).** Lời ấy cũng là một dòng `search-and-filters` trong
  `design/defaults.json`, cạnh hai mặc định 2026-12-04 của bước thiết lập, cùng một câu với trang luật
  (`scripts/lengths.mjs`); nó không có độ dài nên không có token. Mục «The same on every screen» có ở mọi repo, kể cả repo
  mà cổng không giữ phiếu quyết định: ở đó mục chỉ có lời lọc và tìm, hai luật thì không (chúng quyết qua phiếu ấy).
  `upgrade` viết mục ấy lên trang luật như chính lần nâng cấp đã viết tới đó, nên mục «Lengths and defaults» của 0176 còn
  nguyên; trang luật không do plugin viết thì để yên.

## Consequences

- Dấu là băm ai cũng tính được: nó bắt tệp viết tay, không chặn người cố làm giả (giới hạn `filed-mark-is-no-signature`).
- Bộ nhận câu hỏi là một danh sách cách nói đóng; câu hỏi nói cách khác vẫn lọt (giới hạn
  `chosen-question-words-closed-list`). `--chosen --screen setup` không đọc nó trước khi ghi: tuyến thiết lập do người
  dựng khác giữ; cổng vẫn đọc mọi danh sách nhánh thêm.
- Không phép kiểm nào xem màn có theo hai luật hay không; cổng đọc lại dòng luật của repo chỉ trên nhánh ghi dòng sổ, và
  nhận dòng theo chữ ở bất cứ đâu trong tệp ở nhánh chính (giới hạn `same-on-every-screen-not-checked`).
- Upgrade chưa commit: câu plugin cũ ghi mà chưa commit trước khi lên bản bị xét như câu viết tay (giới hạn
  `filed-before-an-uncommitted-upgrade`).
- Bài soát độc lập của nhánh (duyệt kèm sửa) tìm ra chín điểm trên; phép thử ở
  `plugins/design-assembly/tests/test-builder-contract-26-8-review.mjs`, lượt đỏ ở
  `docs/trials/item-26-8-contract-review-tests-red-run.txt`.
- Hợp nhất với 0176: phép thử một lần nâng cấp viết cả hai mục và mặc định có ở tuyến mới, adopt và upgrade ở
  `plugins/design-assembly/tests/test-builder-contract-26-8-merge.mjs` và `test-setup-faults-26-8.mjs`, lượt đỏ ở
  `docs/trials/item-26-8-contract-merge-tests-red-run.txt`.
- Thiết lập chưa tự tìm luật của repo: người dựng đầu tiên gặp nút chính hay việc bị cấm tìm và ghi. Đo lại 26.8 nên
  xem bản P ở ca c có ghi `--convention` từ `docs/design.md` không.
