---
type: decision
title: "Kế hoạch tiếp «Chứng và gọn»: giai đoạn 20 (tờ điểm), 21 (repo thật đi cùng), 22 (kênh lời đáp không giả được) và 23 (ngừng báo sai)"
links:
  - docs/plan/plan.json
  - wiki/specs/0022-the-scoreboard-does-the-plugin-stop-the-guessing.md
  - wiki/decisions/0143-the-next-plan-stages-17-18-and-19.md
  - wiki/decisions/0154-six-high-rows-kept-by-the-owner.md
  - wiki/decisions/0157-the-limits-triage-of-stage-19.md
sources:
  - docs/plan/plan.json
  - docs/trials/stage-19-limits-triage.md
  - plugins/design-assembly/references/limits.json
  - "chủ repo, 2026-12-02, gõ ở phiên điều phối: «Tôi nghĩ nên có hệ thống đo lường như cách delivery loop thực hiện từ đó mới có thể trả lời được câu hỏi design assembly có thật sự giúp claude code ko đoán hay không và giúp người dùng đáp ứng đúng design mà không cần thay đổi hãy không?»"
  - "chủ repo, 2026-12-02, gõ ở phiên điều phối: «Lập kế hoạch», đáp câu «Lập kế hoạch kế tiếp với tờ điểm làm giai đoạn đầu?»"
  - "chủ repo, 2026-12-02, gõ ở phiên điều phối: «Duyệt kế hoạch», đáp câu «Duyệt kế hoạch 20–23 và ba luật đi kèm, gộp PR 239 khi CI xanh?»"
---

# 0158 Kế hoạch tiếp «Chứng và gọn»

## Status

Accepted, 2026-12-02. Máy soạn theo lời chủ repo «Lập kế hoạch»; chủ repo duyệt cùng ngày bằng câu «Duyệt kế hoạch»,
đáp câu «Duyệt kế hoạch 20–23 và ba luật đi kèm, gộp PR 239 khi CI xanh?». Lời duyệt nhận bốn giai đoạn và ba luật đi kèm như trang này tả. Nó không chốt ngưỡng nào
của tờ điểm, không mở việc nào ở kho khác và không duyệt trước một thay đổi hợp đồng nào: mỗi điều ấy vẫn là một lời
riêng của chủ repo.

## Context

Kế hoạch 20 giai đoạn đóng ngày 2026-12-01. Phép soát cuối cho thấy phần dựng đi xa hơn phần chứng:

- Lời hứa trung tâm (Claude Code dựng màn mà không phải đoán) chưa được đo lần nào trên một màn, so với một bản dựng không
  có plugin. Đề bài 0022 dựng thước ấy, chủ repo duyệt ngày 2026-12-02.
- Plugin chạy thật ở một repo ngoài kho này, và repo ấy đứng ở bản 0.76.0 khi plugin là 0.109.0: 115 bản trong 21 ngày.
- Sổ giới hạn mở thêm khoảng 35 dòng mỗi ngày và chưa ngày nào giảm: 573 dòng mở trên 745. Trong đó 143 dòng báo sai,
  tức plugin nói một điều không đúng.
- Năm trong mười hai dòng mức nặng đang giữ có chung một gốc: cổng tin vào lời viết, và tác tử viết được lời ấy.

## Decision

Bốn giai đoạn, theo thứ tự, mỗi giai đoạn một phiên chạy:

| Giai đoạn | Việc                                                                                                                    | Ước tính (token mới)                                  | Chủ repo xuất hiện                           |
| --------- | ----------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | -------------------------------------------- |
| 20        | Tờ điểm: năm lát của đề bài 0022, lượt đo đầu ba màn nhân hai nhánh                                                     | 1,2 đến 1,6 triệu                                     | chốt ngưỡng; chấm kín ba cặp màn             |
| 21        | Repo thật đi cùng: nâng repo kiểm chứng lên bản hiện tại; một lượt thật ngoài họ; bộ đề bản 2                           | 0,6 đến 0,9 triệu (chưa tính phiên ở repo kiểm chứng) | lời ở repo kiểm chứng; nêu một repo ngoài họ |
| 22        | Kênh lời đáp không giả được: đề bài, dựng, và lát answers-kept-in-the-ledger                                            | 0,5 đến 0,8 triệu                                     | chọn kênh; duyệt thay đổi hợp đồng sổ        |
| 23        | Ngừng báo sai: 32 dòng báo sai của lát reports-say-what-is-true, một lát chọn theo tờ điểm, thử lại cho CI, lượt đo hai | 0,8 đến 1,2 triệu                                     | chấm kín lượt đo hai                         |

Tổng khoảng 3,1 đến 4,5 triệu token mới, đã cộng 30% dự phòng ở mỗi giai đoạn vì hai trong ba giai đoạn trước vượt ước
tính. Giai đoạn 20 đi trước vì nó rẻ, không cần kho khác, và trả lời câu hỏi lớn nhất: nếu plugin không giúp bớt đoán thì
phần lớn việc dọn phía sau phải nghĩ lại. Giai đoạn 23 chọn lát thứ hai theo số của tờ điểm, không theo đoán.

**Ba luật đi kèm, chủ repo duyệt cùng kế hoạch:**

1. **Đóng băng tính năng** cho tới khi giai đoạn 21 đóng: không thêm skill, phích hay lệnh mới cho repo, trừ điều một mục
   của kế hoạch cần. Lệnh đếm của tờ điểm ở `tools/` của kho này, không vào plugin.
2. **Gắn thẻ ở mỗi lần đóng giai đoạn**, thẻ thường như `v0.109.0`, để repo thật có một mốc theo; mỗi lượt đo của tờ điểm
   chạy trên một bản đã gắn thẻ.
3. **Quy tắc gộp sáu điều** của quyết định 0143 áp lại cho các mục của kế hoạch này, như đã áp cho giai đoạn 17 đến 19. Nó
   không bao giờ thay được lời chủ repo ở: chốt ngưỡng, mỗi lời chấm, mọi việc ở kho khác, mỗi thay đổi hợp đồng sổ, và lời
   đóng giai đoạn.

**Phần gác lại:** hai mục của nhóm «Repo kiểm chứng» dời sang giai đoạn 21, và mục «Bước cài trình duyệt của bài kiểm trên
CI» (chủ repo chọn «Để sau» ngày 2026-12-01) dời sang giai đoạn 23. Bảy mục còn lại giữ nguyên kết cục và điều kiện mở lại.

**Không làm trong kế hoạch này:** lên bản 1.0; đo các phích ngoài; đổi các khoá tiếng Việt của trang họ màn (chờ kit
nghiệm thu); mười một lát của bảng soát giai đoạn 19 không có tên ở trên.

## Consequences

- Mọi nhánh của giai đoạn 20 đến 23 ghi `Plan: <mục>`; `make plan` in giai đoạn đang mở.
- Một phiên điều phối mới cho kế hoạch này: phiên đã điều phối giai đoạn 16 đến 19 tốn khoảng 7,6 triệu token qua đời của nó.
- Nếu lượt đo đầu cho kết quả «chết», đó là câu trả lời mà kế hoạch này mua: chủ repo quyết lại giai đoạn 21 đến 23 trước
  khi mở giai đoạn 21.
