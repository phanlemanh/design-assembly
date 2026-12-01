---
type: decision
title: "Nút theo trạng thái bản ghi được giữ ở bài kiểm trình duyệt theo vai, cùng một dòng cổng record-states"
links:
  - wiki/specs/0021-the-structure-tier-of-a-screen.md
  - plugins/design-assembly/references/checks.md
  - docs/plan/plan.json
sources:
  - docs/trials/item-17-4-tests-red-run.txt
  - "kho chuẩn repo, docs/seam-contracts.md mục 9: khối states của đối tượng và của hành động, có từ ngày 2026-12-01 (PR 101 của kho ấy)"
---

# 0144 Nút theo trạng thái bản ghi được giữ ở bài kiểm trình duyệt theo vai

## Status

Máy chọn, 2026-12-01 (plugin 0.97.0, mục 17.4). Không đổi dòng nào của `contract.md`, không đổi số lõi.

## Context

Quyết định chuẩn `actions-follow-record-state` hỏi nút mà một màn đưa ra có theo trạng thái của bản ghi không, và nút không
chạy được ở trạng thái ấy thì ẩn, khoá kèm lý do hay khoá trơn. Tới hôm nay không gì nói trạng thái của bản ghi ở dạng plugin
đọc được (giới hạn `record-state-waits-on-floor`). Ngày 2026-12-01 kho chuẩn repo gộp trạng thái của bản ghi: một đối tượng
khai `states` (`property`, `initial`, `draft`, `moves`), một hành động khai `states` là những trạng thái nó chạy được (không
khai: mọi trạng thái). Cổng của plugin không đọc được trạng thái một bản ghi đang ở trên màn; chỉ trình duyệt thấy.

## Decision

1. **Bài kiểm trình duyệt theo vai đọc trạng thái của bản ghi.** Kế hoạch đi màn (`walkPlan`) cho mỗi màn những hành động nó
   đưa ra mà chỉ chạy ở vài trạng thái (`runsIn`). Mỗi điều khiển mang dấu `data-model-action` của một hành động như thế phải
   nằm trong một phần tử mang `data-record-state="<trạng thái>"`, và không được bấm được (hiện, không `disabled`, không trong
   `aria-disabled`) trên bản ghi ở trạng thái hành động không chạy. Phần thuần ở `recordStateProblems`
   (`record-states.mjs`); khuôn bài kiểm của người dẫn gọi nó.
2. **Dòng cổng `record-states`** giữ phần đọc được không cần trình duyệt: mô hình có khai trạng thái; mỗi dòng sổ cấu trúc ở chế
   độ `draft` nêu một đối tượng có trạng thái nháp (`states.draft`); và nơi một màn đã dựng đưa ra hành động theo trạng thái,
   bài kiểm trình duyệt có mặt và gọi `recordStateProblems`.
3. **Người dẫn và `adopt` chỉ đặt dòng nơi mô hình khai trạng thái và dòng giữ hôm nay**; không giữ thì nói dưới `failing`. Mô
   hình không khai trạng thái thì không đặt, không nói gì. Nâng bản không đặt gì.
4. Mô hình đặt tên khối khác thì sổ màn ghi `keys: {states: <tên>}`, như các khoá khác của sổ.

### Các cách đã cân

- **Chỉ một dòng cổng tĩnh** (mô hình và sổ màn): rẻ, nhưng sổ màn không nói màn đang hiện bản ghi ở trạng thái nào, nên
  phép kiểm phải đoán; gạt.
- **Đọc mã màn tìm lời gọi hàm trạng thái do bộ sinh mã của kho chuẩn repo viết**: gắn plugin vào tên hàm của một kho khác và
  đọc chữ chứ không đọc hành vi; gạt.
- **Thêm `states` vào khoá `--keys` của `structure-facts`**: đổi mối nối đã ghim, tức đổi hợp đồng; không cần cho việc này, nên
  khoá được đặt tên qua `keys` của sổ màn.
- **Bài kiểm trình duyệt cộng dòng cổng** (chọn): hành vi thật được thấy ở trình duyệt; cổng giữ rằng bài kiểm ấy có đọc.

## Consequences

- Giới hạn `record-state-waits-on-floor` đóng. `child-save-waits-on-floor` vẫn mở: kho chuẩn repo chưa có gì về lưu con cùng
  cha.
- Năm dòng giới hạn mới nói phần không giữ: ẩn hay khoá không được kiểm (`record-state-unavailable-way-unchecked`); trạng thái
  không bản ghi mẫu nào ở thì không được thấy (`record-state-seen-only-in-sample-data`); bài kiểm trình duyệt viết trước 0.97.0
  không được nâng bản viết lại (`record-state-old-walker-not-rewritten`); trạng thái không tới được do kho chuẩn repo giữ
  (`record-state-unknown-state-unread`); hai người cùng sửa và khoá khi đang sửa chưa có ca (`two-editors-and-lock-wait`).
- Kho này không khai trạng thái bản ghi, nên dòng `record-states` không được đặt ở đây; cổng của kho không đổi.
