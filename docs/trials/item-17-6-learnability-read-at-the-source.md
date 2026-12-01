# Mục 17.6: dễ học, đọc ở trang gốc

Ngày 2026-12-01. Ứng viên 8 của [đề bài 0021](../../wiki/specs/0021-the-structure-tier-of-a-screen.md) (trợ giúp, gợi ý,
lần đầu dùng) đã bị gác vì nguồn duy nhất là bản tóm thứ cấp của ISO 9241-110. Mục này đọc chuẩn ở trang gốc, chỉ bằng
trình duyệt của phiên, với từ tìm chung chung; một trang không đọc được thì không tính. Mỗi trang được mở trong khung
trình duyệt của ứng dụng ngày 2026-12-01 và chữ được lấy từ vùng nội dung chính của trang (mọi dòng có «hint», «helper
text» hay «placeholder»); hai câu dẫn dưới đây chép đúng từ chữ ấy.

## Những gì đã đọc

| Nguồn                                    | Trang                                                             | Đọc được                                                                                                                                                                |
| ---------------------------------------- | ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ISO 9241-110:2020                        | <https://www.iso.org/obp/ui/en/#iso:std:iso:9241:-110:ed-2:v1:en> | **Không.** Trang xem trước đòi đồng ý điều khoản sử dụng trước khi hiện nội dung; đồng ý điều khoản là việc chủ repo phải cho phép, nên lượt đọc dừng ở đó. Không tính. |
| GOV.UK Design System, ô nhập chữ         | <https://design-system.service.gov.uk/components/text-input/>     | Có: phần «Hint text» và «Avoid placeholder text».                                                                                                                       |
| Carbon Design System, ô nhập chữ (usage) | <https://carbondesignsystem.com/components/text-input/usage/>     | Có: phần «Helper text» và «Placeholder text».                                                                                                                           |

Hai trang đọc được nói cùng một điều về gợi ý của một ô:

- GOV.UK: dùng chữ gợi ý cho điều phần đông người dùng cần, một câu ngắn, không có liên kết; không dùng chữ giữ chỗ
  (placeholder) thay nhãn, thay gợi ý hay ví dụ — trang ấy viết «Do not use placeholder text in place of a label».
- Carbon: chữ trợ giúp nằm dưới ô và luôn hiện, trừ khi lời báo lỗi thay nó; chữ giữ chỗ biến mất khi người dùng gõ nên
  không được thay nhãn hay mang điều quan trọng; trang ấy viết «by default not shown in text input fields».

Không trang nào đã đọc nói về trợ giúp chung của sản phẩm hay lần đầu dùng (hướng dẫn mở đầu, gợi ý theo ngữ cảnh) ở dạng
kiểm được.

## Kết luận: gạt «dễ học» như một quyết định riêng

1. **«Dễ học» không thành một quyết định của plugin.** Nguồn duy nhất nói về nó như một nguyên tắc là ISO 9241-110, và
   trang gốc không đọc được nếu không đồng ý điều khoản. Một nguyên tắc chung không cho một luật kiểm được.
2. **Phần gợi ý của ô nhập đi vào mục 17.2.** Hai nguồn đã đọc ở trang gốc cho một luật kiểm được: gợi ý luôn hiện, nằm dưới
   nhãn, không phải chữ giữ chỗ. Đó là một phần của cách xếp ô nhập (nhãn, đánh dấu bắt buộc, thứ tự), nên mục 17.2 cân
   nó cùng khoá ấy và gắn hai trang trên làm nguồn, thay vì một quyết định thứ hai cho cùng một ô.
3. **Lần đầu dùng và trợ giúp chung để chờ**, ở giới hạn `learnability-first-use-unheld`: không nguồn nào đã đọc cho một luật,
   và chưa repo nào có ca. Mở lại khi một repo cần màn mở đầu hay trợ giúp theo ngữ cảnh, hoặc khi chủ repo cho phép đồng ý
   điều khoản của trang xem trước của ISO.

Không tệp nào của plugin đổi ngoài một dòng giới hạn; không quyết định nào thêm, số lõi không đổi.
