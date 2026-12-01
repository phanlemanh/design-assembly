# Đề xuất: khoá tiếng Anh cho trang họ màn

Máy viết ngày 2026-12-01 cho mục gác lại «Các khoá của trang họ màn trong hợp đồng của plugin là tiếng Việt không dấu»,
giai đoạn 19. Chưa dựng gì. Chủ repo chọn «Đổi tên, gác khoá» ngày 2026-12-01; trang này chỉ hỏi **lúc nào** làm.

## Hôm nay đứng ở đâu

- `contract.md`, mục `screen-kinds`, liệt kê tám khoá bắt buộc (`nhom`, `doi_tuong`, `khuon` với `ten`, `nhan_dien`,
  `mau_dang_chay`, `khe_bat_buoc`, `cam_ngoai_khuon`, `ngoai_le`) và chín khoá đọc khi có (`don_vi` với giá trị `man` hay
  `phan-tu`, `cam_ho`, `thay_cho`, `khe_tuy_chon`, `luat`, `nhan_viec`, `lop_trinh_bay`, `thanh_phan_tang_ngan`). Hợp đồng
  ghi rõ: các khoá ấy là **định dạng của kit nghiệm thu**, plugin đọc và không đổi tên.
- Kit nghiệm thu (delivery-loop) định nghĩa và đọc chính các khoá này trong mã của nó (lệnh khuôn và bộ đọc bản đồ khuôn).
- Trên máy này có trang họ màn ở khoảng tám repo, một repo chừng ba mươi trang.

## Tên tiếng Anh đề xuất

`family`, `subject`, `template` (với `name`), `recognised_by`, `running_example`, `required_slots`, `forbidden_outside`,
`exceptions`; khi có: `unit` (`screen` hay `element`), `forbidden_families`, `replaces`, `optional_slots`, `rules`,
`takes_work`, `layout_layer`, `deferred_parts`. Tên cuối do người duyệt chọn; lượt quét các định danh tiếng Việt khác đi cùng.

## Trang cũ vẫn chạy thế nào

Plugin đọc **cả hai bộ**, một trang chỉ được dùng một bộ (dùng lẫn thì báo). Plugin **vẫn ghi bộ tiếng Việt** cho tới khi
kit nhận bộ tiếng Anh, vì trang mang khoá tiếng Anh sẽ làm kit đỏ. Không repo nào đỏ khi nâng plugin: trang cũ đọc như cũ.
Khi kit đã nhận cả hai bộ, một lệnh của plugin đổi khoá của mọi trang trong một repo (có `--dry-run`), mỗi repo tự chạy.

## Ai phải làm gì

- **Kho này:** đổi dòng của `contract.md` (cần chủ repo duyệt), bộ đọc hai bộ khoá, bài kiểm, rồi về sau lệnh đổi khoá.
- **Kit nghiệm thu (kho khác):** nhận bộ tiếng Anh song song bộ cũ, ở một PR của kho ấy, theo lời chủ repo ở kho ấy.
- **Mỗi repo có trang họ màn:** không phải làm gì cho tới khi muốn đổi; khi ấy chạy lệnh đổi khoá rồi để cổng chạy lại.

## Chi phí ước

Phía plugin: bộ đọc hai bộ và bài kiểm khoảng 150 nghìn token mới; lệnh đổi khoá thêm khoảng 100 nghìn. Phía kit: một phiên
riêng, khoảng 150 tới 200 nghìn. Mỗi repo: một lần chạy lệnh.

## Hai lối

- **Làm ngay thành một PR có cờ đổi hợp đồng:** plugin đọc được bộ tiếng Anh, nhưng không ai ghi bộ ấy cho tới khi kit đổi,
  nên chưa đổi được điều chủ repo thấy (chữ tiếng Việt lọt ra đầu ra tiếng Anh).
- **Chờ, kèm điều kiện mở lại (khuyến nghị):** mở lại khi kit nghiệm thu nhận bộ khoá tiếng Anh, hay chủ repo mở một giai
  đoạn có việc này cho cả hai kho. Lý do: đổi một mình phía plugin không bớt được chữ tiếng Việt nào ở đầu ra; thứ tự đúng
  là kit trước, plugin sau, mỗi bên một PR.

## Lời đáp

Ngày 2026-12-01, chủ repo gõ «Theo khuyến nghị» ở phiên điều phối, đáp câu «Duyệt cả bảng soát 277 dòng và để việc đổi khoá tiếng Việt chờ kit nghiệm thu?» Lời ấy chọn lối chờ: không dựng gì;
mở lại khi kit nghiệm thu nhận bộ khoá tiếng Anh, hay chủ repo mở một giai đoạn có việc này cho cả hai kho.
