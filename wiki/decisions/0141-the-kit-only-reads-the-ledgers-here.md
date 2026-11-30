---
type: decision
title: "Kit nghiệm thu ở kho này chỉ để đọc sổ; việc của kho không chạy qua vòng của kit"
links:
  - docs/trials/kit-on-this-repository.md
  - wiki/specs/0002-meta-layer-for-many-repositories.md
  - wiki/specs/0013-the-two-neighbours-call-and-read.md
  - wiki/decisions/0040-the-plan-of-record-and-how-it-is-kept.md
  - wiki/decisions/0140-the-next-plan-stages-14-15-and-16.md
sources:
  - _acceptance/config.yaml
  - .claude/settings.json
  - AGENTS.md
  - docs/owner-decision-sheet-2026-11-23.md
  - "chủ repo, 2026-11-30, gõ ở phiên điều phối: «design assembly có đang dùng kit không? Và có nên dùng kit không?»"
  - "chủ repo, 2026-11-30, gõ ở phiên điều phối: «Giữ để đọc sổ», đáp câu «Anh muốn giữ kit chỉ để đọc sổ, hay gỡ hẳn?»"
---

# 0141 Kit nghiệm thu ở kho này chỉ để đọc sổ

## Status

Accepted, 2026-11-30. Chủ repo hỏi kho này có đang dùng kit nghiệm thu không và có nên dùng không; phiên điều phối trình
hai lối, «giữ để đọc sổ» và «gỡ hẳn», khuyên lối thứ nhất; chủ repo chọn «Giữ để đọc sổ».

## Context

Ngày 2026-11-20 kho này cài ba gói của kit nghiệm thu (delivery-loop) ở phạm vi repo, `acceptance-gate`, `feature-loop`
và `roadmap`, và chạy đúng một vòng cho mục 5.0
([trang ghi lượt thử](../../docs/trials/kit-on-this-repository.md)). Lượt ấy ghi 20 va chạm giữa kit và luật của kho,
bốn lượt chấm (ba lượt đầu đỏ, không lượt nào vì sản phẩm), khoảng 2,2 triệu token cho các tác tử chấm, và hai kế hoạch
song song (`docs/plan/plan.json` và lộ trình của kit). Ngày 2026-11-24 chủ repo nhận khai sổ token, sổ linh kiện và tệp
màn của kho với kit, để kit đọc bậc của sàn thiết kế (câu 3.3 của phiếu ngày 2026-11-23).

Từ ngày 2026-11-21 tới ngày ghi trang này, 344 commit vào kho không việc nào chạy qua vòng của kit; `_acceptance/` chỉ
giữ hồ sơ của mục 5.0. Cấu hình của kit trỏ tới script của kit bản 3.0.0 bằng đường dẫn tuyệt đối trên một máy, trong
khi máy đã có bản 3.3.0.

Vai ba kho đã chốt ở đề bài [0002](../specs/0002-meta-layer-for-many-repositories.md) và
[0013](../specs/0013-the-two-neighbours-call-and-read.md): plugin là bên duy nhất ghi bộ sổ thiết kế, kit chỉ đọc sổ ấy.
Giai đoạn 16 của kế hoạch ([0140](0140-the-next-plan-stages-14-15-and-16.md)) sẽ nối thêm một lệnh đọc của plugin vào
khe kit đã có, nên kho viết plugin cần một chỗ thử việc kit đọc sổ.

## Decision

1. **Kit ở lại kho này để đọc sổ.** `acceptance-gate` ở lại; khối `design` và `design_floor` của
   `_acceptance/config.yaml` (khai ngày 2026-11-24) ở lại.
2. **Việc của kho không chạy qua vòng, cổng hay lộ trình của kit.** Kế hoạch chính thức và `make check` là cổng của kho;
   `AGENTS.md` nói vậy.
3. **Gói `roadmap` gỡ khỏi `.claude/settings.json`, và khoá `lo_trinh` gỡ khỏi `_acceptance/config.yaml`.** Kế hoạch
   duy nhất là `docs/plan/plan.json`, như trang ghi lượt thử đã khuyên ở mục «Nếu không giữ».
4. **Ba lệnh trỏ tới script của kit 3.0.0 bằng đường dẫn tuyệt đối gỡ khỏi `executors`:** bản đồ sản phẩm, cổng thiết
   kế, quét trình duyệt. Chúng chỉ dùng khi chạy vòng, và không chạy được ở máy khác hay ở CI.
5. **`docs/plan/lo-trinh.json`, `LO-TRINH.html` và `PRODUCT-MAP.md` ở lại làm lịch sử của mục 5.0**; không gì vẽ lại
   chúng nữa.

### Điểm máy chọn

- Gói `feature-loop` vẫn bật, vì chủ repo chỉ chọn giữa hai lối đã trình và lối được chọn chỉ gỡ `roadmap`. Gỡ nó là một
  lời riêng.
- Ba tệp lịch sử ở điểm 5 không bị xoá.

## Consequences

- Một phiên mở kho này không được gọi `/feature-loop:feature-loop` hay các cổng của kit cho việc của kho; việc đi theo
  kế hoạch và `make check`.
- Ghi chú ở `t1_skip_globs` của cấu hình về việc miễn `PRODUCT-MAP.md` khi CI chạy lệnh bản đồ sản phẩm không còn áp
  dụng: không vòng nào ký cổng nữa nên bản đồ không được vẽ lại.
- Khi giai đoạn 16 nối lệnh đọc mới của plugin vào kit, kho này là chỗ thử hợp đồng đọc sổ ấy.
