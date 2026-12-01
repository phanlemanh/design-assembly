---
type: decision
title: "Soát 277 dòng giới hạn mức vừa và nhẹ ghi «sẽ sửa»: lát có tên, gộp, giữ, bỏ"
links:
  - docs/trials/stage-19-limits-triage.md
  - plugins/design-assembly/references/limits.json
  - plugins/design-assembly/tests/test-limits.mjs
sources:
  - docs/trials/item-19-2-tests-red-run.txt
  - "chủ repo, 2026-12-01, gõ ở phiên điều phối: «Chạy giai đoạn 19»"
  - "chủ repo, 2026-12-01, gõ ở phiên điều phối: «Theo khuyến nghị», đáp câu «Duyệt cả bảng soát 277 dòng và để việc đổi khoá tiếng Việt chờ kit nghiệm thu?»"
---

# 0157 Soát sổ giới hạn của giai đoạn 19

## Status

Máy đề xuất, 2026-12-01 (mục 19.2). **Chủ repo duyệt cả bảng ngày 2026-12-01: «Theo khuyến nghị»**, gõ ở phiên điều phối, đáp câu «Duyệt cả bảng soát 277 dòng và để việc đổi khoá tiếng Việt chờ kit nghiệm thu?»
Hai lựa chọn đưa ra là «Theo khuyến nghị» (duyệt cả bảng, việc đổi khoá chờ kit nghiệm thu) và «Duyệt trừ phần giữ» (40 dòng ở lại
`fix`). Trước câu hỏi chủ repo được cho xem số đếm (230 dòng vào 13 lát, 40 giữ, 6 gộp, 1 bỏ), rằng lượt soát không sửa dòng
nào, ba loại lý do của 40 dòng giữ, rằng bảy dòng chưa chắc ghi theo khuyến nghị của mỗi dòng (5 vào lát, 2 giữ), và ý của
đề xuất khoá: khoá là định dạng của kit nghiệm thu, nên kit đổi trước, plugin sau. Lời «on the owner's word (d0157)» ở các
dòng giữ của sổ giới hạn trỏ về lời này. Không đổi dòng nào của hợp đồng, không đổi số lõi.

## Context

Sau giai đoạn 18, mọi dòng giới hạn mức nặng đã đóng hay ghi «giữ». Còn 277 dòng mức vừa và nhẹ ghi `fix` (sau mục 19.1),
không dòng nào nói sẽ được sửa ở đâu. Dòng «xong khi» thứ hai của giai đoạn 19 đòi mỗi dòng được xếp: gộp, bỏ, giữ, hay vào
một lát có tên.

## Decision

1. **Lát là một khoá của sổ.** Sổ khai `slices` (mã tiếng Anh và một câu nói lát làm gì); một dòng vào lát mang `slice`.
   Phép kiểm của sổ (`tests/test-limits.mjs`) đỏ khi một dòng nêu lát sổ không khai, khi một lát không nói nó là gì, và khi
   một dòng đã giữ, đã giao hay đã đóng vẫn nêu lát.
2. **Mười ba lát**, mỗi lát một việc sau này, một PR: bảng ở
   [`docs/trials/stage-19-limits-triage.md`](../../docs/trials/stage-19-limits-triage.md).
3. **Gộp** chỉ khi hai dòng nói cùng một lỗi; dòng gộp đóng, nêu dòng nó gộp vào.
4. **Giữ** ở ba loại chính: dòng gắn với một nền chưa repo thật nào dùng; dòng chỉ một lượt chạy trên repo thật, một lượt
   ngồi hay tài khoản của chủ repo cho thấy được; và ổ chưa có phích; cùng vài dòng mang lý do riêng (ngoài đề bài, việc
   của kho khác, lựa chọn của người). Mỗi dòng giữ ghi lý do và điều mở lại trong lời ghi.
5. **Bỏ** chỉ khi đã đối chiếu với mã: một dòng trùng với dòng đã đóng ở mục 18.6.
6. **Chưa chắc**: bảy dòng, mỗi dòng một kết cục khuyến nghị, đã ghi sẵn trong PR (năm vào lát, hai giữ); chủ repo có thể
   chọn khác.
7. **Dòng nhận gộp nói thêm** điều của dòng gộp vào nó, để không lỗi nào mất khi dòng gộp đóng (sau lượt soát độc lập).

## Consequences

- Khi duyệt: 230 dòng mang lát, 6 dòng gộp, 40 dòng thành `keep`, 1 dòng đóng.
- Mục gác lại của lần chạy thử 11 rời phần gác lại: sáu dòng của nó đều vào lát.
- Dòng 26 của `design/escapes.md` ghi rằng nó chờ lát `held-controls-and-row-changes`, không mở lại; dấu `accepted` vẫn đứng cuối
  ô nên cổng `escapes-closed` vẫn xanh. Nó mở lại khi lát bắt đầu.
- Khoá tiếng Việt của trang họ màn không đổi: mục gác lại của nó chờ, theo cùng lời.
