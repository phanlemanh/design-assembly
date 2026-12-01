---
type: decision
title: "Kế hoạch tiếp: giai đoạn 17 (tầng cấu trúc cho trọn), 18 (nợ dựng màn) và 19 (phích ngoài và soát sổ giới hạn); mỗi giai đoạn một phiên chạy"
links:
  - wiki/decisions/0040-the-plan-of-record-and-how-it-is-kept.md
  - wiki/decisions/0140-the-next-plan-stages-14-15-and-16.md
  - wiki/decisions/0142-structure-first-is-a-branch-check.md
  - wiki/specs/0021-the-structure-tier-of-a-screen.md
sources:
  - docs/plan/plan.json
  - docs/trials/screen-trial-17-create-flow-with-the-structure-tier.md
  - docs/trials/item-16-7-structure-asked-before-build.md
  - docs/trials/item-16-5-escapes-waiting-for-the-owner.md
  - "chủ repo, 2026-12-01, gõ ở phiên điều phối: «Lập kế hoạch để hoàn tất và đóng giai đoạn»"
  - "chủ repo, 2026-12-01, gõ ở phiên điều phối: «Gom lại các hạng mục đang gác thành một kế hoạch hoàn chỉnh để đóng. Và lập kế hoạch theo từng phiên mà ở đó tôi ít xuất hiện nhất cho tôi đến khi hoàn tất.»"
  - "chủ repo, 2026-12-01, gõ ở phiên điều phối: «Duyệt kế hoạch», đáp câu «Duyệt kế hoạch này, gồm cả quy tắc tự gộp?»"
  - "chủ repo, 2026-12-01, gõ ở phiên điều phối: «Gộp và đóng», đáp câu «Gộp PR 210 khi CI xanh rồi đóng giai đoạn 16?»"
---

# 0143 Kế hoạch tiếp: giai đoạn 17, 18 và 19

## Status

Accepted, 2026-12-01. Chủ repo duyệt bằng câu «Duyệt kế hoạch», đáp câu «Duyệt kế hoạch này, gồm cả quy tắc tự gộp?», và
cho đóng giai đoạn 16 bằng câu «Gộp và đóng». Lời duyệt nhận ba giai đoạn và quy tắc tự gộp như trang này tả; nó không
mở việc nào ở kho khác và không đáp thay tờ quyết của mục 17.0.

## Context

Giai đoạn 16 dựng xong tám mục. Lượt thử 17 cho thấy dòng «xong khi» một và ba; dòng hai mới được một phần, và mục 16.7
(quyết định [0142](0142-structure-first-is-a-branch-check.md)) bù phần thiếu. Chủ repo nhận dòng hai với ba điều còn hở,
mỗi điều có dòng giới hạn, và cho đóng giai đoạn.

Lúc ấy phần gác lại của kế hoạch có 28 mục, năm mục trong đó giai đoạn 16 đã làm xong; sổ giới hạn có 562 dòng đang mở,
275 dòng ghi «sẽ sửa», 16 dòng trong số ấy ở mức nặng. Chủ repo bảo gom tất cả thành một kế hoạch để đóng, chạy theo từng
phiên, và để chủ repo phải có mặt ít nhất.

Trong ngày, hai nhánh cùng nhận bản 0.94.0 và nhánh gộp sau phải dời bản; ba phiên vượt trần token vì bị đổi mô hình giữa
chừng; và mỗi lượt soát độc lập đều tìm ra điểm phải sửa dù bài kiểm đã xanh. Cách chạy ở dưới lấy từ ba điều ấy.

## Decision

1. **Giai đoạn 16 đóng ngày 2026-12-01**, bằng chứng ghi ở `closed` của nó trong `docs/plan/plan.json`. Năm mục gác lại
   của nhóm «Bố cục trong màn và lỗi lọt» rời phần gác lại: chúng đã thành mục 16.1 đến 16.5.
2. **Giai đoạn 17, «Tầng cấu trúc cho trọn», là giai đoạn đang mở.** Bảy mục: tờ quyết một lượt (17.0); hướng dẫn hỏi
   chuyển động và chế độ chủ đề rồi gắn bốn quyết định bậc nền; khoá và phép kiểm cho cách xếp ô nhập; câu hỏi của mỗi
   cặp gom đủ điều cần quyết và lối vào của việc tạo; phép kiểm theo trạng thái bản ghi khi kho chuẩn repo đã có; luồng
   nhiều trang; dễ học.
3. **Giai đoạn 18, «Nợ dựng màn», đứng kế.** Bảy mục: mười sáu dòng giới hạn mức nặng ghi «sẽ sửa», chia theo phép kiểm;
   lệnh `change --to` và `--migrate`; lượt đo độ rộng; việc nhỏ lẻ.
4. **Giai đoạn 19, «Phích ngoài và soát sổ giới hạn», đứng sau.** Ba mục: cầu đọc thư mục bản xuất của Figma; một lượt
   soát 259 dòng «sẽ sửa» mức vừa và nhẹ để gộp, bỏ, giữ hay xếp lát, chủ repo duyệt một lần; và sáu mục không đóng được
   bằng máy ở kho này, ghi «giao đi» hay «chờ chủ repo» kèm điều kiện mở lại.
5. **Không hứa sửa từng dòng của sổ giới hạn.** Kế hoạch đóng trọn phần gác lại và mười sáu dòng mức nặng; phần còn lại
   được xếp hạng, không được sửa hết.
6. **Mỗi giai đoạn một phiên chạy.** Phiên làm lần lượt từng mục trên một dòng phiên bản: dựng, gọi một tác tử soát độc
   lập chỉ được xem phần thay đổi, sửa, chạy `make check`, mở PR, chờ CI, gộp, rồi sang mục kế. Phiên điều phối kiểm lại
   ở cuối mỗi giai đoạn và gửi chủ repo một bản tóm tắt. Mỗi giai đoạn bắt đầu ở một phiên điều phối mới, có tệp bàn
   giao. Mô hình của phiên được chọn trước khi phiên chạy và không đổi giữa chừng.
7. **Quy tắc tự gộp.** Một phiên được commit, đẩy và gộp mà không hỏi chủ repo khi đủ cả sáu điều: lượt soát độc lập
   không có lỗi chặn và mọi điểm nên sửa đã được sửa và thử lại; `make check` và CI xanh; mục nằm trong trần token của
   nó, vượt không quá 10%; không dòng nào của `contract.md` đổi và số lõi không đổi; không cần lời chủ repo ngoài tờ
   quyết; không chạm kho khác và không chạm `.github/workflows/`. Thiếu một điều, CI đỏ hai lần liền, hay lượt soát còn
   lỗi chặn sau một vòng sửa, thì phiên dừng và hỏi.
8. **Chủ repo có mặt ba lần:** duyệt kế hoạch này; một lần ngồi đáp tờ quyết của mục 17.0; và lời đóng cuối. Ngoài ra
   chỉ khi một cờ dừng bật.

## Consequences

- Sau khi gộp, một nhánh ghi `Plan: <mục>` của giai đoạn đang mở; việc chủ repo bảo làm mà kế hoạch không có vẫn ghi
  `Plan: off-plan — <vì sao>`.
- Quy tắc tự gộp chỉ dùng cho các mục của ba giai đoạn này. Gộp vẫn ở đúng commit đã soát; không bật tự gộp của dịch vụ
  chứa mã. Đóng một giai đoạn, đổi hợp đồng, đổi số lõi, ngồi cùng công cụ ngoài và mọi việc ở kho khác vẫn là lời chủ
  repo.
- Lượt soát do chính phiên dựng gọi thì kém độc lập hơn lượt soát do phiên điều phối giao. Bù lại có lần kiểm của phiên
  điều phối ở cuối giai đoạn và các cờ dừng. Nếu mức ấy không đủ cho giai đoạn 18, nơi sửa các phép kiểm mức nặng, giai
  đoạn ấy giữ cách soát cũ.
- Mục 17.1 và mọi lần gắn nguồn làm số lõi đổi, nên luôn là một cờ dừng: audit của repo đang dùng plugin hiện thêm câu
  chưa trả lời, và bậc nó báo có thể tụt.
- Mục 17.4 dựa vào kho chuẩn repo; chưa có trạng thái của bản ghi ở đó thì mục ghi điều chờ, không dựng phép kiểm đoán.
- Sáu mục của 19.3 có thể còn mở sau khi kế hoạch xong: chúng cần chủ repo ngồi cùng, tài khoản của chủ repo, hay việc ở
  kho khác. Kế hoạch coi «ghi rõ đã giao hay đang chờ, kèm điều kiện mở lại» là kết cục của chúng.
- Ước tính lúc duyệt: năm đến sáu triệu token mới cho cả ba giai đoạn, sai số khoảng ba mươi phần trăm.

### Điểm máy chọn khi soạn

1. Giai đoạn 17 là giai đoạn đang mở; 18 đứng kế, 19 đứng sau; không giai đoạn nào chạy cạnh giai đoạn nào.
2. Tên, số mục và dòng «xong khi» của ba giai đoạn.
3. Mục gác lại «dễ học» vào giai đoạn 17; khung dựng của kho đứng ở bản cũ của repo-setup vào tờ quyết 17.0, vì nâng nó
   có thể chạm tệp chạy CI.
4. Một mục gác lại mới về lỗi của sổ cấu trúc bị tầng gọi bỏ rơi, đi cùng mục 17.3.
5. Không đổi khối `approved` của kế hoạch: số commit ngoài kế hoạch vẫn đếm từ ngày 2026-11-15.
