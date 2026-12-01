---
type: decision
title: "Mỗi mục gác lại mang kết cục và điều kiện mở lại; sáu mục của giai đoạn 17 rời phần gác lại"
links:
  - docs/plan/plan.json
  - tools/plan.mjs
  - docs/trials/stage-17-decision-sheet.md
  - docs/trials/stage-19-contract-keys-proposal.md
  - wiki/decisions/0154-six-high-rows-kept-by-the-owner.md
sources:
  - docs/trials/item-19-3-tests-red-run.txt
  - "chủ repo, 2026-12-01, gõ ở phiên điều phối: «Chạy giai đoạn 19»"
  - "chủ repo, 2026-12-01: «Theo khuyến nghị», đáp câu «Hai mươi câu có chữ cái của tờ quyết: đáp theo khuyến nghị?»"
  - "chủ repo, 2026-12-01: «Bàn giao», đáp câu «Dòng 7: bàn giao việc gắn nhãn cho kho chuẩn repo, hay nới luật của cổng?»"
---

# 0156 Mục gác lại kết thúc bằng một kết cục

## Status

Máy chọn, 2026-12-01 (mục 19.3). Không đổi dòng nào của hợp đồng plugin, không đổi số lõi. Mọi kết cục lấy từ lời chủ repo
đã ghi; không lời nào được suy ra.

## Context

Dòng «xong khi» thứ ba của giai đoạn 19: phần gác lại không còn mục nào không có giai đoạn, không có kết cục và không có điều
kiện mở lại. Sổ kế hoạch chỉ có `stage` và `why_not_now`; kết cục nằm lẫn trong câu chữ, và `make plan` không đếm được.

## Decision

1. **Ba trường mới của một mục gác lại:** `outcome` là `handed-off` (giao đi) hay `waits-on-owner` (chờ chủ repo);
   `outcome_note` nói giao cho ai và họ phải làm gì, hay chủ repo phải làm hay cho phép gì, kèm lời của chủ repo; và
   `reopen_when`. `make plan` in kết cục ở mỗi mục và đếm mục chưa có; khi không còn mục nào thiếu, nó in «each with a
   stage, an outcome and what reopens it». Kết cục ngoài hai từ ấy, kết cục không có lời giải thích, hay kết cục không có điều kiện mở lại, là lỗi của
   `make plan-check`. Mục chưa có kết cục không làm cổng đỏ: nó được đếm.
2. **Kết cục của mười mục**, theo tờ quyết giai đoạn 17 (lời «Theo khuyến nghị») và lời «Bàn giao»:

| Mục                                      | Kết cục      | Căn cứ                                  |
| ---------------------------------------- | ------------ | --------------------------------------- |
| Bảy điều của lần chạy thử 11             | chờ chủ repo | sáu dòng vào bảng soát 19.2             |
| Phép đo 30 PR ở repo kiểm chứng          | giao đi      | 22a, trang bàn giao của repo kiểm chứng |
| Repo kiểm chứng tụt bản                  | giao đi      | 21a, cùng trang bàn giao                |
| Sàn chuyển từ kho chuẩn repo sang plugin | chờ chủ repo | 23a                                     |
| Bằng chứng của sàn mà adopt không giữ    | giao đi      | «Bàn giao», cho kho chuẩn repo          |
| Đo phích Stitch                          | chờ chủ repo | 17a; cần lượt ngồi và tài khoản         |
| Đo phích Open Design                     | chờ chủ repo | 18a; chưa có tệp phích                  |
| Khung dựng ở bản cũ                      | chờ chủ repo | 24a; điều về `screens.yaml` giao đi     |
| Mục measured của phích logo-design       | chờ chủ repo | 20a; câu 19 đã có lời                   |
| Khoá tiếng Việt của trang họ màn         | chờ chủ repo | chưa có lời về lúc làm: câu hỏi gộp     |

Không lượt đo nào cần tài khoản hay lượt ngồi của chủ repo được chạy. 3. **Sáu mục của nhóm «Tầng cấu trúc, phần của giai đoạn 17» rời phần gác lại**, vì mỗi mục đã có kết cục ở một mục của giai
đoạn 17 mà chưa ai gỡ nó ra:

- dễ học: mục 17.6 gạt, phần còn lại ở giới hạn `learnability-first-use-unheld`;
- hai người cùng sửa và khoá: mục 17.4, giới hạn `two-editors-and-lock-wait`;
- luồng qua nhiều trang: mục 17.5, quyết định chuẩn `multi-page-flow` và giới hạn `multi-page-flow-unchecked`;
- lối vào của việc tạo: mục 17.3, cột `entry` của sổ cấu trúc (quyết định 0146);
- bốn quyết định nền: mục 17.1, lõi từ 67 lên 71 (quyết định 0147);
- lỗi của bộ đọc sổ cấu trúc: mục 17.3, `faults` ra ngoài ở `structure-facts` bản 2 (quyết định 0146).

Điều kiện mở lại của mỗi phần còn lại nằm ở dòng giới hạn của nó.

## Consequences

- `make plan` cho thấy dòng «xong khi» thứ ba bằng lệnh: sau khi mục Figma rời phần gác lại ở mục 19.1, nó in «set aside,
  not lost: 10 (each with a stage, an outcome and what reopens it)».
- Mỗi mục «chờ chủ repo» chỉ đổi khi chủ repo nói; mỗi mục «giao đi» mở lại ở kho này theo `reopen_when` của nó.
