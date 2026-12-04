---
type: decision
title: "D2 đọc màn mẫu không vẽ khung ở chỗ khung đứng (định nghĩa bản 6)"
links:
  - wiki/specs/0022-the-scoreboard-does-the-plugin-stop-the-guessing.md
  - wiki/decisions/0172-a-structure-cell-without-a-row-is-a-silent-decision.md
  - docs/scoreboard/definition.json
  - docs/trials/item-26-7-counters-recount.md
sources:
  - docs/trials/item-26-7-counters-tests-red-run.txt
  - docs/trials/item-26-7-counters-recount.md
---

# 0173 D2 đọc màn mẫu không vẽ khung ở chỗ khung đứng

## Status

Đã quyết, 2026-12-04, mục 26.7, theo lời người điều phối sau người soát độc lập của nhánh `claude/stage-26-7-counters`:
khai cách đọc mới ở chỗ chủ repo gạch được. Đây là lựa chọn của máy, không phải lời chủ repo; chủ repo gạch được.

## Context

Ở lượt đo lại 26.6, màn mẫu `/example` của thiết lập vẽ `Table` mà trang `list` cấm ngoài khung, không vẽ khung
`TypedTable`. D2 đọc màn mới ở khung (`TypedTable > TableHeader, TableBody`) mà đọc màn mẫu ở phần tử ngoài cùng
(`main > h1, div`), nên đếm hai màn P ở ca a, b, e là lệch; người soát gạch tay cả sáu (luật L8: cùng phần, so ở hai mức).

## Decision

- **Định nghĩa bản 6 bằng bản 5 trừ một cách đọc của máy ở D2:** màn mẫu không vẽ khung thì, với màn vẽ khung, bố cục của
  màn mẫu đọc ở chỗ khung đứng: linh kiện trang cấm ngoài khung đầu tiên mà phần vẽ chính của nó vẽ, tìm như tìm khung
  (qua biến, linh kiện của chính tệp, tới ba tệp dưới), trước hết linh kiện trang cho khung thay (`thay_cho`), rồi phần
  còn lại của `cam_ngoai_khuon`. Không thấy thì như cũ, phần tử ngoài cùng (`tools/scoreboard_screens.mjs`).
- **Ngưỡng lên bản 7 chỉ để trỏ định nghĩa bản 6;** không ngưỡng nào đổi. Định nghĩa bản 5 và ngưỡng bản 6 giữ dấu cũ: lượt đo lại 26.6 vẫn đọc được theo chúng.
- Cùng thay đổi, L4 của M1 gạch màn của sổ màn được nạp rồi vẽ dưới tên tệp tự đặt (`Loaded`), khi thứ gọi `load()` truy
  về một tên nhập từ sổ màn (`tools/scoreboard_strikes.mjs`). Đó là sửa một chỗ đếm nhầm theo luật có sẵn, không đổi định
  nghĩa.

## Consequences

- Đếm lại lượt đo lại 26.6: mọi ô sau khi gạch không đổi; `D2-counted` P ca a, b, e 2 → 0, D2-repo 3 → 1, M1 và độ lệch máy
  in ở a-customers P 6 → 5 ([trang đếm lại](../../docs/trials/item-26-7-counters-recount.md)).
- Màn mẫu vẫn tính lệch trang ở số của cả repo: máy không giấu lỗi của thiết lập.
- Lượt đo lại của mục 26.7 đo theo định nghĩa bản 6, ngưỡng bản 7.
