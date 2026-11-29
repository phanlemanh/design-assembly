---
type: decision
title: "Công cụ kế hoạch nhận một kế hoạch đã xong hết"
links:
  - wiki/decisions/0040-the-plan-of-record-and-how-it-is-kept.md
  - wiki/specs/0017-brand-assets-the-logo-and-the-icon-set.md
sources:
  - tools/plan.mjs
  - tools/plan_test.mjs
  - docs/plan/plan.json
  - docs/trials/item-12-3-sample-app-brand-assets.md
  - docs/trials/item-12-3-one-sitting-on-a-fresh-copy.md
  - "chủ repo, 2026-11-29, gõ ở phiên điều phối: «Đóng giai đoạn 12», đáp câu «Anh cho đóng giai đoạn 12 và chuyển phần đo còn lại của phích logo-design sang gác lại chứ?»"
  - "chủ repo, 2026-11-29, gõ ở phiên điều phối: «Sửa công cụ», đáp câu «Anh cho sửa công cụ kế hoạch để nó nhận một kế hoạch đã xong hết chứ?»"
  - "chủ repo, 2026-11-29, gõ ở phiên điều phối: «Nhận cả 14», đáp câu «Anh nhận cả 14 bản theo khuyến nghị, hay muốn đáp từng nhóm?», về phiếu docs/owner-decision-sheet-2026-11-29.md"
---

# 0136 Công cụ kế hoạch nhận một kế hoạch đã xong hết

## Status

Accepted, 2026-11-29: chủ repo nhận bốn điểm máy chọn (điểm 2 đến 5) bằng một lời cho cả mười bốn bản quyết định của [phiếu gom](../../docs/owner-decision-sheet-2026-11-29.md) («Nhận cả 14», đáp câu «Anh nhận cả 14 bản theo khuyến nghị, hay muốn đáp từng nhóm?»; câu 5.1 của phiếu). Lời ấy theo khuyến nghị của phiếu và không xét riêng từng điểm.

Lúc viết: Accepted, 2026-11-29, cho luật ở điểm 1 của mục Decision: chủ repo cho sửa («Sửa công cụ»). Bổ sung điểm 3 của
[0040](0040-the-plan-of-record-and-how-it-is-kept.md) («đúng một giai đoạn đang mở»), không thay nó. Các điểm 2 đến 5
là máy chọn trong lúc dựng.

## Context

Giai đoạn 12 là giai đoạn cuối của kế hoạch duyệt ngày 2026-11-15. Ngày 2026-11-29 cả hai dòng «xong khi» của nó đã
được cho thấy bằng lệnh (PR 175, PR 176), và chủ repo cho đóng («Đóng giai đoạn 12»).

Công cụ kế hoạch không ghi được điều ấy. Luật của 0040 đòi lúc nào cũng có đúng một giai đoạn đang mở; với mọi giai
đoạn ở trạng thái `done`, `plan-check` báo «no stage is current» và `make check` đỏ. Giai đoạn 13 đóng được hôm trước
chỉ vì giai đoạn 12 khi ấy còn mở.

Ba cách được nêu cho chủ repo: sửa công cụ để nhận một kế hoạch đã xong; mở một giai đoạn 14; hoặc để giai đoạn 12 mở.
Mở giai đoạn 14 là một lần duyệt kế hoạch mới, việc của chủ repo; dựng sẵn một giai đoạn chỉ để công cụ nhận thì sổ nói
sai. Chủ repo chọn sửa công cụ.

## Decision

1. **Kế hoạch mà mọi giai đoạn đã đóng là kế hoạch đã xong, và đúng thứ tự.** Khi ấy không giai đoạn nào đang mở, và
   công cụ không coi đó là lỗi. Khi còn một giai đoạn chưa đóng, luật «đúng một giai đoạn đang mở» giữ nguyên.
2. **Một kế hoạch không có giai đoạn nào thì chưa xong gì:** nó vẫn bị báo «no stage is current».
3. **Giai đoạn đã đóng vẫn phải đủ điều kiện đóng** (mọi mục xong, có ngày và chứng cứ), kế hoạch xong hay chưa.
4. **Lệnh nói rõ kế hoạch đã xong.** `make plan` in «every stage is closed: the plan of record is finished» kèm số giai
   đoạn và một dòng nhắc cách khai nhánh; `plan-check` in «plan: in order, every stage is closed». Chữ của hai dòng này
   là máy chọn.
5. **Luật của nhánh không đổi.** Sau khi kế hoạch xong, một nhánh vẫn phải nêu nó phục vụ gì: khai `off-plan` kèm lý
   do, hoặc nêu mã một mục đã đóng (như nhánh đóng giai đoạn cuối). Luật này công cụ đã có; quyết định này chỉ thêm
   bài kiểm cho nó.

Mã ở [`tools/plan.mjs`](../../tools/plan.mjs) (`finished`, `standing`, `report`), bài kiểm ở
[`tools/plan_test.mjs`](../../tools/plan_test.mjs). Bài kiểm của kế hoạch đã xong được thấy đỏ với đúng câu «no stage is
current» trước khi luật đổi.

## Consequences

- Giai đoạn 12 đóng trong cùng thay đổi; [sổ kế hoạch](../../docs/plan/plan.json) ghi 14 trên 14 giai đoạn đã đóng.
- Cho tới khi chủ repo duyệt một kế hoạch mới, mọi việc là ngoài kế hoạch và mỗi nhánh phải nêu lý do. `make plan` vẫn
  đếm số commit tự khai ngoài kế hoạch trên nhánh chính.
- Kế hoạch mới vào bằng cách thêm giai đoạn vào tệp, một giai đoạn ở trạng thái `current`; không cần đổi công cụ.
- 18 mục gác lại vẫn nằm trong tệp, mỗi mục gắn với giai đoạn nó chờ. Không mục nào tự thành việc khi kế hoạch xong.
- Giới hạn biết trước: công cụ không phân biệt «kế hoạch xong» với «ai đó đặt nhầm mọi giai đoạn thành `done`», ngoài
  việc mỗi giai đoạn đóng phải có đủ mục xong, ngày và chứng cứ.
