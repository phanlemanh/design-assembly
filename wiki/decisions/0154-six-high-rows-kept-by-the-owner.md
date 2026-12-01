---
type: decision
title: "Sáu dòng giới hạn mức nặng chuyển thành «giữ», theo lời chủ repo"
links:
  - wiki/decisions/0143-the-next-plan-stages-17-18-and-19.md
  - wiki/decisions/0151-focus-named-when-a-row-leaves-and-failure-states-held.md
  - wiki/decisions/0152-the-brief-before-a-screen-is-built-held-by-a-hook.md
  - plugins/design-assembly/references/limits.json
sources:
  - "chủ repo, 2026-12-01, gõ ở phiên điều phối: «Giữ cả sáu và dòng 2», đáp câu «Chuyển sáu dòng mức nặng thành «giữ», còn dòng 2 thì sao?»"
  - "chủ repo, 2026-12-01, gõ ở phiên điều phối: «Bàn giao», đáp câu «Dòng 7: bàn giao việc gắn nhãn cho kho chuẩn repo, hay nới luật của cổng?»"
  - "chủ repo, 2026-12-01, gõ ở phiên điều phối: «Chạy giai đoạn 18»"
---

# 0154 Sáu dòng mức nặng chuyển thành «giữ»

## Status

Accepted, 2026-12-01. Chủ repo đáp «Giữ cả sáu và dòng 2» ở phiên điều phối, cho câu «Chuyển sáu dòng mức nặng thành
«giữ», còn dòng 2 thì sao?». Phiên điều phối chuyển lời đáp nguyên văn cho phiên chạy giai đoạn 18. Không đổi dòng nào của
hợp đồng, không đổi số lõi.

## Context

Mục 18.4 (và dòng của mục 18.3) để lại sáu dòng giới hạn mức nặng ghi «sẽ sửa» mà không thay đổi nào của plugin ở kho
này đóng được: mỗi dòng cần một người, một lượt thử chủ repo cho phép, hay một repo khác. Phiên chạy gom chúng, cùng mục
gác lại về bằng chứng của sàn mà `adopt --starter` không giữ, thành một câu hỏi, mỗi mục một lý do và một điều kiện mở
lại. Dòng 2 của câu hỏi là `brief-not-tried-by-a-builder`; chủ repo được hỏi riêng có cho chạy lượt thử người dựng độc
lập trong giai đoạn này không.

## Decision

1. **Sáu dòng chuyển từ «sẽ sửa» sang «giữ»**, mỗi dòng ghi lý do và điều kiện mở lại trong lời ghi của nó, và nêu
   quyết định này: `decide-cannot-tell-who-wrote-the-answers`, `brief-not-tried-by-a-builder` (không chạy lượt thử người
   dựng trong giai đoạn 18), `trials-on-this-repository-only`, `logo-package-drawing-checked-by-the-plug-only`,
   `lint-tool-the-adapter-does-not-know`, `redness-inferred-not-tested`.
2. **Lời ghi của `trials-on-this-repository-only` được viết lại cho đúng hôm nay**: lệnh chỉ đọc đã chạy trên bản sao
   của một repo ngoài họ và một repo cùng họ thứ hai; `adopt` và `core --join` đã chạy trên bản sao của hai sản phẩm trong
   họ; điều chưa chứng là một phiên độc lập với phiên dựng plugin chạy thật các lệnh ghi trên bản sao của một repo ngoài
   họ.
3. **Mục bằng chứng của sàn (mục 7 của câu hỏi) được bàn giao.** Ba dòng của `known-proofs.json` cho
   `tests/e2e/floor.spec.ts` đã có từ trước; `adopt --starter` không nhận chúng vì quy tắc con trỏ của cổng đòi tệp `e2e:`
   nêu `decision:<id>`, mà tệp của sàn không nêu. Hỏi lại, chủ repo đáp «Bàn giao» ngày 2026-12-01, cho câu «Dòng 7: bàn
   giao việc gắn nhãn cho kho chuẩn repo, hay nới luật của cổng?»: kho chuẩn repo thêm ba nhãn vào tệp kiểm trình duyệt
   của sàn; plugin không nới quy tắc con trỏ, không đổi `known-proofs.json`. Mục gác lại dời sang giai đoạn 19, cạnh việc
   chuyển sàn. Repo đã ra đời từ sàn cũ có ba dòng khi chính nó thêm ba nhãn rồi chạy lại `adopt`.

## Consequences

- Không còn dòng giới hạn mức nặng nào ghi «sẽ sửa» mà đang mở: dòng «xong khi» thứ nhất của giai đoạn 18 có bằng chứng
  trong `references/limits.json`.
- Mỗi dòng «giữ» mở lại khi điều kiện ghi trong nó xảy ra.
