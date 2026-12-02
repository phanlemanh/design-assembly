---
type: decision
title: "Sau lượt đo hai: giai đoạn 22 mới «Học gu, tuân thủ tuyệt đối», ba giai đoạn cũ dời sau lượt đo ba"
links:
  - docs/plan/plan.json
  - docs/trials/stage-22-direction-sheet.md
  - docs/scoreboard/runs/2026-12-02-second.json
  - wiki/decisions/0159-after-the-first-run-the-plugin-stops-guessing-first.md
  - wiki/specs/0022-the-scoreboard-does-the-plugin-stop-the-guessing.md
sources:
  - docs/scoreboard/runs/2026-12-02-second.json
  - docs/trials/stage-22-direction-sheet.md
  - "chủ repo, 2026-12-02, gõ ở phiên điều phối: «Đúng ý tôi», đáp câu «Hướng «tuân thủ tuyệt đối điều đã quyết, học gu từ lời chấm» có đúng ý anh?»"
  - "chủ repo, 2026-12-02, gõ ở phiên điều phối: «Viết tờ quyết», đáp câu «Viết ba điều học được thành tờ quyết hướng, để anh chốt khi đóng giai đoạn 21?»"
  - "chủ repo, 2026-12-02, gõ ở phiên điều phối: «Theo khuyến nghị», đáp câu «Bốn câu của tờ quyết hướng: theo khuyến nghị (1a, 2a, 3a, 4a)?»"
  - "chủ repo, 2026-12-02, gõ ở phiên điều phối: «Duyệt kế hoạch», đáp câu «Duyệt kế hoạch mới, giai đoạn 22 «Học gu, tuân thủ tuyệt đối»?»"
---

# 0160 Sau lượt đo hai: tuân thủ tuyệt đối điều đã quyết, học gu từ lời chấm

## Status

Accepted, 2026-12-02. Chủ repo chọn theo khuyến nghị cả bốn câu của tờ quyết hướng (1a, 2a, 3a, 4a) bằng lời «Theo khuyến nghị», đáp câu «Bốn câu của tờ quyết hướng: theo khuyến nghị (1a, 2a, 3a, 4a)?»; máy viết kế hoạch theo đó, và chủ repo duyệt cùng ngày bằng lời «Duyệt kế hoạch», đáp câu «Duyệt kế hoạch mới, giai đoạn 22 «Học gu, tuân thủ tuyệt đối»?». Lời duyệt nhận giai đoạn 22 mới, trần và việc dời ba giai đoạn cũ như trang này tả. Nó không duyệt trước đề bài của mục 22.1, không chốt ngưỡng nào, không chấm lượt đo ba và không đóng giai đoạn nào: mỗi điều ấy vẫn là một lời riêng của chủ repo.

## Context

Quyết định [0159](0159-after-the-first-run-the-plugin-stops-guessing-first.md) nói: lượt đo hai vẫn «chết» thì chủ repo
quyết hướng của kho. Lượt đo hai
([docs/scoreboard/runs/2026-12-02-second.json](../../docs/scoreboard/runs/2026-12-02-second.json), plugin 0.114.0, cách đo
bản 2) cho bốn ngưỡng chết và ngưỡng token sống, như lượt đầu. Chủ repo nhận bản có plugin ở một trên ba màn, bản không
plugin ở hai.

Hồ sơ lượt đo cho thấy bốn điều. Chủ repo chê đúng ở chỗ plugin đã hỏi mà không ai đáp: ba câu khó hoàn tác đều hỏi về
cách hiện của việc thêm, sửa và bày màn. Mười trong mười ba câu plugin hỏi là điều dễ đổi lại. Hơn nửa «quyết định lặng
lẽ» là điều người dựng đã tự khai. Và câu bày màn cho cả repo của giai đoạn 21 không được ai đáp trong lượt đo, nên phần
sửa ấy chưa được thử thật.

Cùng ngày, chủ repo nói về mục tiêu: giảm sự xuất hiện của người, người đứng biên và trao quyền cho Claude Code nhiều
nhất; điều ấy không đồng nghĩa với giảm tỷ lệ đoán; Claude Code cần gu giống người ra quyết định, và quyết định trong
design system cần tuân thủ tuyệt đối. Giai đoạn 21 tốn khoảng 5,77 triệu token mới trên trần 2,0 triệu, trong đó 2,62
triệu là điều phối.

## Decision

- **Giai đoạn 22 mới «Học gu, tuân thủ tuyệt đối»**, năm mục: đề bài cho ba cơ chế và thước đo mới (chủ repo duyệt đề
  bài); dựng cho người dựng tự chọn điều dễ đổi lại rồi khai, chỉ hỏi trước điều khó hoàn tác hay hai nguồn đã quyết mâu
  thuẫn; dựng cho lời chê thành dòng sổ ở mức repo và lựa chọn đã khai được ghi cạnh lời chấm; thước đo mới; lượt đo ba
  trên cùng bộ đề bản 1, trên một bản đã gắn thẻ, chủ repo chấm kín.
- **Ba cơ chế đặt trong kỹ năng và lệnh đã có.** Không thêm kỹ năng, phích hay lệnh mới: đóng băng tính năng của quyết
  định 0158 kéo tới khi giai đoạn 22 mới đóng.
- **Thước đo mới** là định nghĩa bản 3 và ngưỡng bản 4. Đề bài đề xuất, chủ repo chốt từng ngưỡng trước khi có số nào.
  Số chính là màn chủ repo nhận ngay và số lời chủ repo phải nói cho một màn; độ lệch với điều đã quyết đếm sau khi người
  soát gạch ở cả hai nhánh, đích là 0; «quyết định lặng lẽ» chỉ còn là lựa chọn máy không khai; câu hỏi trước khi dựng
  chỉ tính là đúng khi điều được hỏi khó hoàn tác. Lượt đo ba đưa cho người dựng các lời chủ repo đã đáp ở mức repo.
- **Trần** 3,5 triệu token mới cho cả giai đoạn 22, tính mọi phiên kể cả điều phối; lượt đo ba tối đa 1,0 triệu. Để giữ
  được: một phiên điều phối duy nhất, mỗi mục một phiên chạy mới, phiên chạy lượt đo hỏi chủ repo chấm trực tiếp, không
  đổi mô hình giữa phiên, và máy báo chủ repo khi tới 70% trần.
- **Ba giai đoạn cũ dời sau**: repo thật đi cùng thành giai đoạn 23, kênh lời đáp không giả được thành 24, ngừng báo sai
  thành 25. Cả ba được quyết lại theo số của lượt đo ba trước khi làm mục nào. Các mục gác lại trỏ tới giai đoạn cũ dời
  theo số mới; hai lỗi của công cụ đo thấy ở lượt đo hai nằm trong mục 22.4.
- Quy tắc gộp sáu điều của quyết định 0158 và thẻ nhẹ ở mỗi lần đóng giai đoạn giữ nguyên.
- Câu mục tiêu của kế hoạch còn chữ «không phải đoán». Trang này không đổi câu ấy: đổi nó là một lời riêng của chủ repo.

## Consequences

- `docs/plan/plan.json` có giai đoạn 22 mới đang mở; `make plan` in nó.
- Mọi nhánh của giai đoạn 22 ghi `Plan: 22.<n>`.
- Kho học ý từ một bộ công cụ thiết kế của tác giả khác mà chủ repo cho đọc, không chép chữ hay mã của nó.
- Nếu lượt đo ba vẫn chết theo thước chủ repo đã chốt, chủ repo quyết hướng của kho lần nữa.
