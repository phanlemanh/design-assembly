# Bàn giao: đưa repo kiểm chứng lên bản plugin mới, rồi đo 30 PR

Ngày 2026-12-01. Trang này dành cho phiên làm việc của **repo kiểm chứng**, repo mà phần gác lại của kế hoạch gọi tên ấy. Nó thực hiện câu 21a và 22a của [tờ quyết giai đoạn 17](trials/stage-17-decision-sheet.md), chủ repo đáp «Theo
khuyến nghị» ngày 2026-12-01. Kho này không làm gì ở repo kiểm chứng; mọi bước dưới đây do phiên của repo ấy làm, mỗi bước
nêu trước khi làm, như chủ repo đã cho phép ngày 2026-11-21.

## Vì sao

Repo kiểm chứng còn ở một bản công cụ rất cũ của plugin. Tiêu chí 11 của đề bài 0005 (sổ linh kiện và bảng vai × màn × nút
không bị PR nào chạm qua 30 PR gộp kế tiếp) chưa đo được, và việc tách mảnh `design/behaviors.md` chờ phép đo ấy.

## Các bước, ở repo kiểm chứng

1. Cài plugin design-assembly ở bản mới nhất trên `main` của kho này (0.101.0 lúc viết).
2. Xem trước, không ghi gì: `node ${CLAUDE_PLUGIN_ROOT}/scripts/upgrade.mjs --target <repo kiểm chứng> --dry-run`, hay lệnh
   `/design-assembly:upgrade` của plugin. Đọc danh sách tệp công cụ đổi, các mục sổ máy ghi sẽ thêm, bỏ hay đổi, và các
   quyết định đổi trạng thái.
3. Nêu các thay đổi ấy cho chủ repo ở phiên của repo ấy trước khi chạy thật; chạy lệnh nâng không có `--dry-run` khi được
   đồng ý.
4. Chạy cổng của repo ấy (`make check`) và audit của plugin (`/design-assembly:audit`). Nâng bản không đặt dòng cổng mới nào,
   nên cổng phải xanh như trước; audit sẽ hiện thêm câu chưa trả lời (số lõi nay là 71), điều ấy là dự kiến.
5. Mở một PR ở repo ấy cho lần nâng; không gộp khi chủ repo chưa nói.

## Điều cần kiểm

- Cổng xanh sau khi nâng, không đổi gì khác. Nếu đỏ: ghi dòng đỏ nguyên văn và báo về kho này; đó là một lỗi của plugin
  (luật «không repo nào đỏ chỉ vì nâng bản»).
- Danh sách tệp mà lệnh nâng ghi khớp với bản xem trước.
- Các câu audit mới (bốn quyết định bậc nền, `form-field-layout`) được đưa cho chủ repo ở phiên ấy, không ai trả lời thay.

## Báo về

- Ngay sau lần nâng: bản plugin, cổng xanh hay đỏ, các câu audit mới.
- **Khi đã có 30 PR gộp trên bản mới:** đếm xem PR nào chạm sổ linh kiện và bảng vai × màn × nút, và báo về kho này. Khi ấy
  kho này chạy phép đo của tiêu chí 11 và quyết việc tách mảnh `design/behaviors.md`.

Điều kiện mở lại ở kho này: repo kiểm chứng báo lệnh nâng hỏng, một giới hạn mới lộ ra khi nâng, hay báo đủ 30 PR.
