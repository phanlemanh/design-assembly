---
type: decision
title: "Lệnh change: --to đổi một quyết định đã chốt qua câu hỏi của chủ repo; --migrate đưa khoảng cách viết vòng về thang"
links:
  - wiki/specs/0004-the-command-set.md
  - plugins/design-assembly/scripts/change-decision.mjs
  - plugins/design-assembly/scripts/change.mjs
sources:
  - docs/trials/item-18-5-tests-red-run.txt
  - "chủ repo, 2026-12-01, gõ ở phiên điều phối: «Chạy giai đoạn 18»"
---

# 0153 change --to và --migrate

## Status

Máy chọn, 2026-12-01 (plugin 0.108.0, mục 18.5). Không đổi dòng nào của hợp đồng, không đổi số lõi.

## Context

Đề bài 0004 giao cho lệnh `change` bốn thay đổi: `--to`, `--retire`, `--merge-into`, `--migrate`. Đề bài 0006 chỉ dựng
hai thay đổi của khối trong kho; `--to` và `--migrate` để lại, có dòng giới hạn `change-to-and-migrate-not-built`.

## Decision

1. **`--to GIÁ-TRỊ --why CÂU` cho một lựa chọn bản thiết kế đã chốt** (`design/blueprint.json`, lớp ở trạng thái
   decided). Trước hết nói tác động: các phép kiểm của dữ liệu công cụ mang tên quyết định, và mọi màn của sổ màn. Rồi đặt
   một câu hỏi vào hàng chờ (item `decision:<mã>`), thoát 1. Khi chủ repo giữ, lần gọi kế ghi giá trị vào bản thiết kế
   kèm tên và ngày của câu trả lời, và bảo chạy người dẫn để viết những gì theo sau; khi chủ repo bác, quyết định đứng
   yên. Giá trị lựa chọn không có trong danh sách của nó bị từ chối.
2. **`--migrate` cho thang khoảng cách**: mỗi giá trị khoảng cách viết vòng bằng px hay rem trong mã màn được đổi về bậc
   nguyên gần nhất của đơn vị mà bản thiết kế chốt (`p-[13px]` thành `p-3` với đơn vị 4px); giá trị không đọc được là độ
   dài thì liệt kê và giữ. Không hỏi: thang đã là câu trả lời của chủ repo.
3. **Cỡ chữ, bo góc và màu không được dời bằng máy**: chọn bậc nào, vai màu nào là việc của người; `--migrate` từ chối và
   nói vậy.

### Các lối đã cân

- `--to` ghi thẳng giá trị mới: một quyết định đã chốt là của chủ repo. Không chọn.
- `--to` tự chạy người dẫn sau khi ghi: người dẫn viết nhiều tệp và có thể hỏi thêm; để người chạy. Không chọn.
- Dời về nửa bậc: một giá trị đúng giữa hai bậc phải chọn bên nào. Chọn bậc nguyên.

## Consequences

- `change record-panel --to beside --why …` hỏi, rồi ghi khi được giữ; `change spacing --migrate --dry-run` cho xem trước
  từng chỗ đổi.
- Còn mở, có dòng giới hạn: `change-migrate-spacing-only`.
