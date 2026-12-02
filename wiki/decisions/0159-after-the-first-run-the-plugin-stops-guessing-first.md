---
type: decision
title: "Sau lượt đo đầu: giai đoạn 21 mới «Bớt đoán thật», ba giai đoạn cũ dời sau lượt đo hai"
links:
  - docs/plan/plan.json
  - docs/trials/stage-21-redecision-sheet.md
  - docs/scoreboard/runs/2026-12-02-first.json
  - wiki/decisions/0158-the-next-plan-prove-and-trim.md
  - wiki/specs/0022-the-scoreboard-does-the-plugin-stop-the-guessing.md
sources:
  - docs/scoreboard/runs/2026-12-02-first.json
  - docs/trials/stage-21-redecision-sheet.md
  - "chủ repo, 2026-12-02, gõ ở phiên điều phối: «Đóng giai đoạn 20», đáp câu «Đóng giai đoạn 20, kèm thẻ v0.111.0?»"
  - "chủ repo, 2026-12-02, gõ ở phiên điều phối: «Soạn tờ quyết», đáp câu «Soạn tờ để anh quyết lại giai đoạn 21–23?»"
  - "chủ repo, 2026-12-02, gõ ở phiên điều phối: «Theo khuyến nghị», đáp câu «Ba câu của tờ quyết lại 21–23: theo khuyến nghị?»"
  - "chủ repo, 2026-12-02, gõ ở phiên điều phối: «Duyệt kế hoạch», đáp câu «Duyệt kế hoạch mới, giai đoạn 21 «Bớt đoán thật»?»"
---

# 0159 Sau lượt đo đầu: plugin bớt đoán trước đã

## Status

Accepted, 2026-12-02. Chủ repo chọn theo khuyến nghị cả ba câu của tờ quyết lại (1a, 2a, 3a) bằng lời «Theo khuyến nghị», đáp câu «Ba câu của tờ quyết lại 21–23: theo khuyến nghị?»; máy viết kế hoạch theo đó, và chủ repo duyệt cùng ngày bằng lời «Duyệt kế hoạch», đáp câu «Duyệt kế hoạch mới, giai đoạn 21 «Bớt đoán thật»?». Lời duyệt nhận giai đoạn 21 mới, trần và việc dời ba giai đoạn cũ như trang này tả. Nó không duyệt trước đề bài của mục 21.1, không chấm lượt đo hai và không đóng giai đoạn nào: mỗi điều ấy vẫn là một lời riêng của chủ repo.

## Context

Quyết định [0158](0158-the-next-plan-prove-and-trim.md) nói: lượt đo đầu cho «chết» thì chủ repo quyết lại giai đoạn 21 đến
23 trước khi mở giai đoạn 21. Lượt đo đầu ([docs/scoreboard/runs/2026-12-02-first.json](../../docs/scoreboard/runs/2026-12-02-first.json),
plugin 0.110.0) cho bốn ngưỡng chết và ngưỡng token sống. Theo số, plugin hụt ở ba chỗ: phần lớn quyết định lặng lẽ là ô
cấu trúc không có dòng sổ; câu hỏi tăng từ màn đầu tới màn cuối thay vì giảm; cổng structure-first đỏ ở cả ba bản dựng có
plugin mà chủ repo nhận cả ba. Thước «nhận ngay» không phân biệt được hai nhánh trên ba màn này. Giai đoạn 20 tốn khoảng
3,74 triệu token mới, ước 1,6 triệu.

## Decision

- **Giai đoạn 21 mới «Bớt đoán thật»**, năm mục: đề bài cho ba chỗ hụt (chủ repo duyệt đề bài); dựng cho ô cấu trúc và câu
  hỏi được quyết một lần ở mức repo rồi dùng lại; dựng cho cổng structure-first không báo sai; cách đo bản 2; lượt đo hai
  trên cùng bộ đề bản 1 và cùng năm ngưỡng (bản 3), trên một bản đã gắn thẻ, chủ repo chấm kín.
- **Cách đo bản 2** sửa bốn chỗ lỏng của lượt đầu: chấm từng màn có lựa chọn «cả hai»; độ lệch theo sổ ở đầu từng bản dựng;
  đếm và gạch xong trước khi niêm nhãn; dựng ở thư mục được tin cậy từ đầu; giữ câu người dựng hỏi. Năm ngưỡng không đổi.
- **Trần** 2,0 triệu token mới cho cả giai đoạn 21, lượt đo hai tối đa 1,3 triệu; mỗi mục một phiên chạy mới.
- **Ba giai đoạn cũ dời sau**: repo thật đi cùng thành giai đoạn 22, kênh lời đáp không giả được thành 23, ngừng báo sai thành
  24 (bỏ mục lượt đo hai cũ, nay ở 21.5). Cả ba được quyết lại theo số của lượt đo hai trước khi làm mục nào. Các mục gác lại
  trỏ tới giai đoạn cũ dời theo số mới.
- Đóng băng tính năng và quy tắc gộp sáu điều của quyết định 0158 giữ nguyên; đóng băng kéo tới khi giai đoạn 21 mới đóng.

## Consequences

- `docs/plan/plan.json` có giai đoạn 21 mới đang mở; `make plan` in nó.
- Mọi nhánh của giai đoạn 21 ghi `Plan: 21.<n>`.
- Nếu lượt đo hai vẫn chết, câu hỏi «plugin có giúp bớt đoán không» có câu trả lời thứ hai, và chủ repo quyết hướng của kho.
