# Điều khoản công khai của Figma, đọc cho bộ đọc tệp đã lưu

Một lượt chỉ đọc, ngày 2026-11-30, cho mục 15.4 của kế hoạch (đề bài
[0020](../../wiki/specs/0020-the-plugin-reads-a-saved-design-file-itself.md), tiêu chí 17, câu hỏi mở 2). Chủ repo cho đọc
bằng lời «Đọc điều khoản Figma». Trang này đặt các điều khoản công khai liên quan trước mắt chủ repo; **nó không trả lời
câu hỏi**, không đưa lời khuyên pháp lý, không đoán kết quả. Không mã nào đổi, không nhánh nào được đẩy, dòng
`design-file-reader-terms-unread` của sổ giới hạn vẫn mở.

## Câu hỏi chủ repo cần quyết

Kho này công khai, giấy phép MIT. Plugin có được mang một bộ đọc tự viết, giải định dạng tệp đã lưu của Figma (`.fig`, từ
«Save local copy») của một tệp mà người dùng sở hữu, để đọc biến của tệp ấy ngay trên máy, rồi đẩy và phát hành bộ đọc ấy
không?

## Đã đọc gì

Mọi trang đọc ở trang gốc trên figma.com, ngày 2026-11-30, bằng trình duyệt của phiên. Không đọc mã của bên thứ ba nào.

| Trang                                   | Địa chỉ                                                                           | Phiên bản trang ghi              | Áp cho ai                               |
| --------------------------------------- | --------------------------------------------------------------------------------- | -------------------------------- | --------------------------------------- |
| Terms of Service                        | https://www.figma.com/legal/tos/                                                  | «Effective Date: March 11, 2026» | gói Starter và Professional             |
| Figma Software Services Agreement (SSA) | https://www.figma.com/ssa/                                                        | «Effective Date: May 26, 2026»   | gói Organization và Enterprise          |
| Product-Specific Terms                  | https://www.figma.com/product-specific-terms/                                     | «Last Updated: March 11, 2026»   | phần bổ sung của ToS (ứng dụng, API, …) |
| Acceptable Use Policy (AUP)             | https://www.figma.com/legal/aup/                                                  | «Last Updated: October 7, 2026»  | mọi thứ Figma đưa ra                    |
| Figma Developer Terms                   | https://www.figma.com/legal/developer-terms/                                      | «Effective Date: May 5, 2026»    | API, SDK, máy chủ MCP của Figma         |
| Trợ giúp «Save a local copy of files»   | https://help.figma.com/hc/en-us/articles/8403626871063-Save-a-local-copy-of-files | trang không ghi ngày             | mọi gói                                 |

Trang này không biết tài khoản Figma của chủ repo thuộc gói nào, nên ghi cả ToS lẫn SSA.

## Các điều liên quan

Trích nguyên văn tiếng Anh, ngắn; phần tiếng Việt chỉ nói điều ấy bàn về gì.

### Terms of Service (ToS)

- **Mở đầu — «Services» gồm gì.** «Websites, the Figma Platform, and Figma’s published documentation […] are collectively
  referred to as the “Services”». Định nghĩa phạm vi của từ «Services» mà các điều dưới dùng: website, nền tảng Figma
  theo gói, và tài liệu trợ giúp.
- **2.2 Use Restrictions, mục (i).** «reverse engineer, decompile, disassemble, or otherwise attempt to discover the source
  code, object code, or underlying structure […] relevant to the Services». Khách hàng cam kết không dịch ngược, không tìm
  cấu trúc bên dưới liên quan tới «Services», và không khuyến khích hay giúp bên thứ ba làm vậy.
- **2.2, ngoại lệ trong cùng mục (i).** «except to the extent that such a restriction is impermissible under applicable
  law». Lệnh cấm ở mục (i) lùi lại ở chỗ luật áp dụng không cho phép cấm như vậy.
- **2.2, mục (iii).** «copy, modify, create derivative works of, or remove proprietary notices from the Services». Không
  chép, sửa, làm tác phẩm phái sinh từ «Services».
- **1.2 Data Protection — định nghĩa Customer Content.** «materials that Customer (or Customer’s Authorized Users) develop
  on or upload to the Services (“Customer Content”)». Thứ người dùng làm ra hay tải lên được gọi là «Customer Content».
- **2.8 Reservation of Rights.** «As between Customer and Figma, Customer retains all right, title, and interest in
  Customer Content, and Figma owns all right, title, and interest in the Services.» Phân chia quyền: nội dung là của khách hàng, «Services» là của Figma.
- **9.3 Product-Specific Terms.** «Certain Figma offerings are subject to Product-Specific Terms (such as downloadable
  applications […] APIs […])». Một số phần (ứng dụng tải về, API, …) có điều khoản riêng, gộp vào ToS.

### Software Services Agreement (SSA, gói Organization và Enterprise)

- **2.1 Use Restrictions, mục (i).** Cùng lời với ToS 2.2 (i), nhưng phạm vi là «the Figma Platform» và có cùng ngoại lệ
  «except to the extent such a restriction is impermissible under applicable law».
- **2.7 Reservation of Rights.** «Figma owns all right, title, and interest in the Figma Platform, and Customer owns all
  right, title, and interest in the Customer Content». Cùng cách chia quyền như ToS 2.8.

### Product-Specific Terms

- **5 Desktop and Mobile Apps.** «Figma’s desktop and mobile applications (“Figma Apps”) are licensed (not sold) to end
  users.» Ứng dụng máy tính và di động được cấp phép dùng, kèm điều kiện; lượt này chỉ đọc câu mở của mục ấy.
- **4 Community & APIs.** «The Figma Developer Terms […] apply to use of Figma’s Application Programming Interfaces, Software
  Development Kits, and related documentation.» Chỉ sang Developer Terms cho phần API và SDK.

### Acceptable Use Policy (AUP)

- **Phạm vi.** «This Acceptable Use Policy applies to your use of anything that Figma makes available». Áp cho mọi thứ
  Figma đưa ra, gồm nền tảng, website và API.
- **Mục e.** «use the Services to compete with Figma, or copy any ideas, features, functions, or graphics of the
  Services». Không dùng «Services» để cạnh tranh với Figma hay chép tính năng của nó.
- **Mục j.** «systematically extract […] substantial quantities of Figma or Figma content […] or otherwise access Figma or
  Figma content programmatically». Không trích xuất hàng loạt hay truy cập nội dung Figma bằng chương trình, trừ khi Figma
  cho phép hoặc luật không cho cấm (mục ấy có cùng kiểu ngoại lệ).
- **Mục a.** «damage, disable, override, interfere with, or circumvent any aspect of the Services». Không vượt qua các cơ
  chế của «Services», kể cả các cơ chế bảo vệ.
- **Mục n.** «modify, or use anything that modifies, Figma’s code or code execution». Không sửa mã của Figma hay cách nó
  chạy.

### Figma Developer Terms

- **Phạm vi.** «These Figma Developer Terms […] apply to any use of Figma, Inc.’s […] Application Programming Interfaces,
  Software Development Kits, Model Context Protocol servers, and related resources». Áp cho việc dùng API, SDK, máy chủ
  MCP và tài liệu đi kèm của Figma.
- **1 Other Applicable Terms.** «All Developer Resources must be used in accordance with Figma’s Acceptable Use Policy».
  Developer Terms dẫn lại AUP.

### Trợ giúp «Save a local copy of files»

- **Định dạng.** «The .fig, .jam, .deck, .buzz, .site, and .make file formats are proprietary and may change in the
  future.» Figma gọi các định dạng này là độc quyền và có thể đổi.
- **Khuyến nghị về công cụ bên thứ ba.** «We recommend against using any third-party tools that ask for these file types».
  Figma khuyến nghị không dùng công cụ bên thứ ba đòi các tệp ấy, vì có thể đọc sai.
- **Khuyến nghị cho người làm công cụ.** «If you're building a third-party tool, we recommend accessing files and their
  contents through one of Figma’s officially supported APIs.» Figma khuyến nghị người làm công cụ đi qua API chính thức.
- **Mục đích của tính năng.** «This is useful if you want to duplicate files between Figma accounts or teams, or if you
  want to manually back up your files.» Trang nêu hai mục đích: chép tệp giữa tài khoản hay nhóm, và tự sao lưu.
- **Quyền của chủ tệp.** «If you don’t see the Save local copy setting, the file owner may have restricted viewers».
  Chủ tệp có thể chặn người xem lưu bản sao.

## Chỗ điều khoản im lặng hay chưa rõ cho trường hợp này

Đây là câu hỏi cho chủ repo, hoặc cho người hiểu luật mà anh hỏi. Trang này không trả lời chúng.

1. **Tệp `.fig` có nằm trong «Services» không?** ToS định nghĩa «Services» là website, nền tảng và tài liệu; SSA nói «the
   Figma Platform». Không trang nào đã đọc nói thẳng định dạng tệp đã lưu có thuộc phạm vi ấy hay không. Giải định dạng
   một tệp đã lưu có phải là «discover the […] underlying structure […] relevant to the Services» không?
2. **Nội dung là của người dùng, định dạng chứa nó là của ai?** ToS 2.8 và SSA 2.7 nói nội dung là của khách hàng; trang
   trợ giúp gọi định dạng là «proprietary». Hai điều ấy gặp nhau thế nào khi người dùng đọc chính tệp của mình?
3. **Ai là bên ký?** Các lệnh cấm ràng buộc «Customer» và cấm «encourage or assist third parties». Người viết bộ đọc,
   người phát hành plugin MIT, và người dùng chạy nó trên tệp của họ: mỗi người đứng ở đâu so với các điều ấy?
4. **Ngoại lệ «impermissible under applicable law» áp ở đâu?** Ngoại lệ ấy phụ thuộc luật nơi nào (nơi chủ repo ở, nơi
   người dùng ở, luật Hoa Kỳ), và luật ấy nói gì về đọc một định dạng để dùng dữ liệu của chính mình?
5. **AUP mục e (cạnh tranh, chép tính năng) có chạm tới một bộ đọc biến không?** Bộ đọc không làm lại trình sửa thiết kế;
   nó chỉ đọc biến để đưa vào mã. Điều khoản không nói việc ấy có tính là «compete» hay «copy any […] functions» không.
6. **AUP mục j («access Figma or Figma content programmatically») có áp cho một tệp đã nằm trên máy không?** Bộ đọc không
   gọi mạng, không chạm máy chủ Figma; nó đọc tệp người dùng đã lưu. Mục ấy không nói rõ tệp đã lưu có là «Figma content»
   theo nghĩa đó không.
7. **Developer Terms có liên quan không?** Phạm vi của chúng là API, SDK, máy chủ MCP của Figma; bộ đọc không dùng thứ nào
   trong số ấy. Không trang nào đã đọc nói gì về công cụ đọc tệp không qua API.
8. **Khuyến nghị trên trang trợ giúp nặng tới đâu?** Trang trợ giúp dùng lời «recommend against» và «recommend», không
   dùng lời cấm; ToS gộp «published documentation» vào «Services». Lời khuyến nghị ấy là thông tin, hay là điều kiện?
9. **Những gì chưa đọc.** Lượt này chỉ đọc câu mở của mục 5 Product-Specific Terms (ứng dụng máy tính), chưa đọc phần
   còn lại của mục ấy; chưa đọc Community Terms hay Figma AI Terms (có vẻ không liên quan); chưa đọc các bản cũ của từng
   trang. Nếu cần, một lượt đọc sau có thể làm.

## Lời chủ repo

Nguyên văn, ngày 2026-11-30, theo thứ tự gõ.

1. Gõ ở phiên đọc điều khoản, đáp lời khuyến nghị «chưa phát hành, hỏi người hiểu luật trước» của phiên ấy:

   > «Đây là những tính năng rất bình thường sao bạn làm phức tạp hóa nó lên vậy. Các practices này bình thường của ngành
   > và có rất nhiều repo trên github?»

2. Gõ ở phiên đọc điều khoản, ngay sau đó, đáp lời đề nghị ghi một câu quyết định:

   > «Okie tôi làm đơn giản lại bỏ để nahnh chónh hoàn tất.»

3. Gõ ở phiên điều phối (khoảng 09:41 UTC, theo phiên điều phối chuyển lại), đáp câu «Anh quyết gì về việc phát hành bộ
   đọc: «Hỏi luật trước» (giữ mã ở máy cho tới khi anh hỏi người hiểu luật), «Cho phát hành» (ghi lời anh rồi đẩy và gộp
   cả bốn nhánh), hay anh gõ lời của mình?»:

   > «Cho phát hành»

4. Gõ ở phiên đọc điều khoản, đáp câu «Cho tôi làm hết 15.4 ở phiên này, đẩy và mở một PR chứ?»:

   > «Làm hết và đẩy»

## Giới hạn của trang này

Trang này không phải lời khuyên pháp lý. Nó chỉ ghi những gì các trang công khai của Figma nói, vào ngày đọc. Việc có
đẩy và phát hành bộ đọc hay không là quyết định của chủ repo, được ghi riêng ở mục «Lời chủ repo» trên và trong sổ giới
hạn; nếu điều khoản không rõ, chủ repo hỏi người hiểu luật.
