---
type: decision
title: "Lệnh soát màn tới màn qua design/reach.json và tệp phiên của bài kiểm repo; trang đăng nhập bị từ chối, không vẽ"
links:
  - wiki/charter.md
  - wiki/specs/0037-review-reaches-a-screen-the-way-a-person-does.md
  - wiki/specs/0036-a-reference-question-is-chosen-by-sight.md
  - wiki/decisions/0196-a-reference-question-carries-its-pictures.md
sources:
  - plugins/design-assembly/scripts/reach.mjs
  - plugins/design-assembly/scripts/review-shots.mjs
  - plugins/design-assembly/scripts/stage.mjs
  - plugins/design-assembly/references/contract.md
  - plugins/design-assembly/references/limits.json
  - plugins/design-assembly/skills/review/SKILL.md
  - plugins/design-assembly/skills/references/SKILL.md
  - plugins/design-assembly/tests/test-review-reach.mjs
  - "chủ repo, 2026-12-12: «Theo khuyến nghị», đáp câu «Duyệt đề bài 0037 với ba câu theo khuyến nghị (1, 2a, 3a)?»"
---

# 0197 Lệnh soát màn tới màn qua design/reach.json và tệp phiên của bài kiểm repo; trang đăng nhập bị từ chối, không vẽ

## Status

Accepted, 2026-12-12. Dựng đề bài [0037](../specs/0037-review-reaches-a-screen-the-way-a-person-does.md) sau lời duyệt
«Theo khuyến nghị» (1, 2a, 3a). Plugin 0.143.0, PR 345. Còn lượt thử thật ở onehub-inventory (tiêu chí 6); hai dòng giới
hạn của `review` đóng sau lượt ấy.

## Context

Lượt thử thật đầu của `references` ở onehub-inventory không vẽ được tấm hồ sơ căn bằng `review`: tấm ấy là một ngăn mở
bằng `?record=` trên `/inventory`, sau đăng nhập, và repo không có `src/screens.ts`. `review` chỉ biết tới trạng thái qua
danh sách màn của bộ khung, và mở màn khi chưa ai đăng nhập, nên ở repo như vậy nó vẽ trang đăng nhập dưới tên màn
(giới hạn `review-draws-the-sign-in-page-under-the-screens-name`).

## Decision

- **Tệp của repo, `design/reach.json`** (3a): mỗi màn của sổ màn, theo `id`, liệt kê trạng thái với `path` (đường có tham
  số), `scenario`, `steps`, `shows`, cùng từ vựng với `src/screens.ts`. `src/screens.ts` nói thì nó đi trước; `reach.json`
  chỉ lấp chỗ nó không nói. Tệp nói sai thì `review` từ chối với mã `reach-refused` và nói sai ở đâu. Đọc ở
  `scripts/reach.mjs`; gộp ở `statesOf` của `scripts/review-shots.mjs`.
- **Đăng nhập bằng tệp phiên** (2a): `session` là tệp trạng thái phiên mà bài kiểm trình duyệt của repo ghi ra sau khi
  đăng nhập. `review` nạp nó vào trình duyệt, không đọc, không hỏi mật khẩu, không ghi phiên. Git giữ tệp ấy thì từ chối
  với `session-tracked`. Cookie và giá trị lưu cho máy này (`localhost`, `127.0.0.1`) được đổi sang tên và cổng mà sân
  khấu mở, chỉ trong bộ nhớ: bài kiểm của repo chạy ở cổng khác, có khi ở tên máy khác.
- **Trang đăng nhập không bao giờ thành ảnh của màn:** trang mở ra ở đường khác đường đã hỏi và có ô mật khẩu là trang
  đăng nhập (`reachState` của `scripts/stage.mjs`). Ảnh đầu gặp nó thì `review` từ chối với `signed-out`, nói phiên thiếu,
  chưa khai hay hết hạn; trạng thái sau gặp nó thì được ghi là không vẽ, kèm lý do. Một màn có ô mật khẩu mà ở đúng
  đường của nó không bị coi là trang đăng nhập.
- Skill `references` vẽ ảnh «giữ» và «đổi» bằng `review --states --out` qua `reach.json`; cách vẽ bằng bài kiểm của repo
  (0.142.1) chỉ còn cho repo chưa ghi được phiên.

## Consequences

- Repo nào không viết `reach.json` thì `review` chạy như trước (tiêu chí 4).
- Tệp phiên là bí mật cục bộ: ảnh màn sau đăng nhập chỉ vẽ được ở máy có tệp ấy, và repo phải có một bước ghi phiên trong
  bài kiểm của mình.
- Nhận ra trang đăng nhập dựa vào hai dấu hiệu, đổi đường và ô mật khẩu. Đăng nhập không có ô mật khẩu (chỉ nút đăng nhập
  qua nhà cung cấp ngoài) không bị nhận ra; khi ấy chữ `shows` của trạng thái không hiện, và trạng thái vẫn không vẽ.
- Bài kiểm ở `plugins/design-assembly/tests/test-review-reach.mjs`, trên ứng dụng mẫu có ngăn mở bằng `?record=` và chốt
  đăng nhập bằng cookie.
