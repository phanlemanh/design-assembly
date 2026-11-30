---
type: decision
title: "Kế hoạch tiếp: giai đoạn 14 (vào trong một lượt), 15 (đọc tệp thiết kế đã lưu) và 16 (tầng cấu trúc của màn)"
links:
  - wiki/decisions/0040-the-plan-of-record-and-how-it-is-kept.md
  - wiki/decisions/0048-a-ninth-stage-ledgers-stop-riding-pull-requests.md
  - wiki/decisions/0136-the-plan-tool-takes-a-finished-plan.md
  - wiki/specs/0019-set-up-in-one-sitting-init-and-where-a-plug-comes-from.md
  - wiki/specs/0020-the-plugin-reads-a-saved-design-file-itself.md
  - wiki/decisions/0138-each-plug-file-says-where-to-get-its-plug.md
  - wiki/decisions/0139-init-detects-drafts-asks-once-and-declares-at-repo-level.md
sources:
  - docs/plan/plan.json
  - docs/trials/init-on-a-clean-profile.md
  - docs/trials/how-outside-standards-settle-screen-structure.md
  - "chủ repo, 2026-11-30, gõ ở phiên điều phối: «Tổng hợp lại và đưa vào lập kế hoạch tiếp tục cho repo»"
  - "chủ repo, 2026-11-30, gõ ở phiên điều phối: «Đọc lại từ phiên Repo Standards trước khi tôi duyệt kế hoạch»"
  - "chủ repo, 2026-11-30, gõ ở phiên điều phối: «Duyệt kế hoạch», đáp câu «Anh duyệt kế hoạch tiếp với ba giai đoạn 14, 15 và 16 chứ?»"
---

# 0140 Kế hoạch tiếp: giai đoạn 14, 15 và 16

## Status

Accepted, 2026-11-30. Chủ repo duyệt bằng câu «Duyệt kế hoạch», đáp câu «Anh duyệt kế hoạch tiếp với ba giai đoạn 14, 15
và 16 chứ?», sau khi bảo phiên điều phối đọc lại lượt soát của Repo Standards và bản nháp được sửa theo lượt ấy. Lời
duyệt nhận ba giai đoạn như trang này tả; nó không mở lát nào và không mở việc nào ở kho khác. Năm điểm máy chọn kê ở
cuối trang đi cùng lời duyệt ấy; chủ repo không xét riêng từng điểm.

Lúc viết: Proposed, 2026-11-30. Chủ repo bảo soạn («Tổng hợp lại và đưa vào lập kế hoạch tiếp tục cho repo»); lời ấy là
lời bảo soạn, chưa phải lời duyệt kế hoạch.

## Context

Kế hoạch chủ repo duyệt ngày 2026-11-15 đã đóng đủ 14 giai đoạn (quyết định
[0136](0136-the-plan-tool-takes-a-finished-plan.md)). Từ đó việc vẫn chạy, mỗi nhánh ghi `Plan: off-plan`: hai đề bài
đã duyệt ([0019](../specs/0019-set-up-in-one-sitting-init-and-where-a-plug-comes-from.md) và
[0020](../specs/0020-the-plugin-reads-a-saved-design-file-itself.md)), ba lát của 0019 đã gộp, và năm mục gác lại về tầng
cấu trúc của màn. `make plan` vì thế nói «xong» trong khi lát 14.3 còn dang dở và đề bài 0020 chưa mở lát nào: kế hoạch
không còn cho thấy việc đang đứng ở đâu.

## Decision

1. **Thêm ba giai đoạn vào kế hoạch; lời duyệt ngày 2026-11-15 và 14 giai đoạn đã đóng giữ nguyên.** Như quyết định
   [0048](0048-a-ninth-stage-ledgers-stop-riding-pull-requests.md) đã làm khi thêm một giai đoạn vào kế hoạch đã duyệt.
2. **Giai đoạn 14, «Vào trong một lượt», là giai đoạn đang mở.** Năm mục. 14.0 đến 14.2 ghi là xong, kèm PR và quyết
   định của chúng; chúng được làm khi kế hoạch chưa có giai đoạn này nên commit của chúng ghi `off-plan`. 14.3 đang làm:
   tiêu chí 18 của đề bài chưa đạt trọn. 14.4 là mục mới, không có trong đề bài: sửa ba điều lượt thử 14.3 chỉ ra ở lệnh
   `init`. Dòng «xong khi» lấy nguyên từ đề bài.
3. **Giai đoạn 15, «Plugin tự đọc tệp thiết kế đã lưu», chạy cạnh giai đoạn 14.** Năm mục và dòng «xong khi» lấy nguyên
   từ đề bài 0020; đề bài 0019 đã nói hai giai đoạn chạy song song được, và mục 15.2 đi sau 14.1 thì 14.1 đã xong.
4. **Giai đoạn 16, «Tầng cấu trúc của màn», đứng sau, chưa mở.** Bảy mục, mục đầu là đề bài chi tiết. Nó nhận năm mục
   gác lại của nhóm «Bố cục trong màn và lỗi lọt», nay trỏ về giai đoạn 16 thay cho giai đoạn 5. Điều kiện mở giữ nguyên
   lời chủ repo: sau khi một repo đang dùng plugin gộp lát mẫu («Sau lát Tạo mới»). Chỉ gồm phần của kho này; phần của
   vòng thi công, Repo Standards và repo sản phẩm nằm ở trang ghi lượt đọc, là đề xuất cho đề bài của từng kho.
5. **Dòng «xong khi» của giai đoạn 16 là định nghĩa «tận gốc»:** đã có quyết định thì tác tử dựng luồng tạo mới mà không
   phải đoán; chưa có thì cổng đỏ trước khi dựng và chủ repo được hỏi đúng một lần; audit không chấm đủ lõi khi một đối
   tượng có việc mà chưa bề mặt nào được quyết.
6. **Việc không vào giai đoạn nào** vẫn ở chỗ cũ: 18 mục gác lại còn lại, phiếu thứ hai cho các trang quyết định có
   điểm máy chọn chưa hỏi, và nguồn gốc bộ máy dựng hình của phích logo.

## Consequences

- Sau khi gộp, một nhánh ghi `Plan: <mục>` của giai đoạn 14 hoặc 15; việc chủ repo bảo làm mà kế hoạch không có vẫn ghi
  `Plan: off-plan — <vì sao>`.
- Công cụ plan chỉ cho một giai đoạn «đang mở» cùng các giai đoạn khai chạy cạnh nó; giai đoạn 16 không nhận mục nào ở
  trạng thái khác «chưa làm» cho tới khi được mở.
- Các mục của giai đoạn 16 là khung; đề bài 16.0 mới định tiêu chí, và có thể đổi các mục ấy.
- **Giai đoạn 16 dựa vào Repo Standards ở ba chỗ**, theo lượt soát của chính kho ấy ngày 2026-11-30 (trang ranh giới ba
  kho của nó; chủ repo bảo đọc lại trước khi duyệt: «Đọc lại từ phiên Repo Standards trước khi tôi duyệt kế hoạch»):
  bảng thao tác phải có mặt ở repo có màn, nếu không sổ tầng cấu trúc không có gì để suy; các khoá plugin đọc ở mô hình
  nghiệp vụ cần một hợp đồng mối nối; và trạng thái của bản ghi, nền cho bản nháp, kho ấy chưa làm. Cả ba là việc của
  kho ấy, chờ chủ repo quyết ở đó; kế hoạch này không mở chúng.
- Lượt soát của vòng thi công cùng ngày sửa thêm bốn chỗ ở phần của kho ấy trong trang ghi lượt đọc (câu hỏi trên thẻ cổng
  đã có thay vì cổng đỏ; câu trả lời do lệnh của plugin ghi vào sổ thiết kế, không ai đọc sổ của vòng thi công; hai thời
  điểm, lúc cắt hàng việc và ở cổng phạm vi). Mục 16.0 và 16.5 của kế hoạch nêu điều ấy; bản sửa trang đi sau lời duyệt.
- Lượt soát ấy cũng sửa hai điều trang ghi lượt đọc của kho này viết sai hay bỏ ngỏ (Repo Standards đã có hình «đối
  tượng × việc»; plugin đã đọc thao tác nào thuộc đối tượng nào). Bản sửa đi cùng thay đổi này, ở mục «Sửa sau lượt soát
  của Repo Standards» của trang ấy.
- Giai đoạn 14 chỉ đóng được khi chủ repo tự làm bước tin thư mục và đăng nhập hồ sơ bỏ đi, hoặc chấp nhận dòng «xong
  khi» theo cách khác bằng lời.

### Điểm máy chọn khi soạn

1. Giai đoạn 14 là giai đoạn đang mở, 15 chạy cạnh; không phải ngược lại.
2. Mục 14.4 (sửa ba điều của lượt thử) thêm vào giai đoạn 14 thay vì thành việc ngoài kế hoạch.
3. Năm mục gác lại về màn trỏ về giai đoạn 16, và vẫn nằm ở phần gác lại cho tới khi giai đoạn mở.
4. Bảy mục của giai đoạn 16 và ba dòng «xong khi» của nó.
5. Không đổi khối `approved` của kế hoạch: số commit ngoài kế hoạch vẫn đếm từ ngày 2026-11-15.
