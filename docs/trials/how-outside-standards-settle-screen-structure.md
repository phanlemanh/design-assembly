# Các chuẩn bên ngoài quyết cấu trúc của màn thế nào: các trang đã đọc

Một lượt đọc, ngày 2026-11-30, theo lời chủ repo («Kiểm lại những tiêu chuẩn ux tương tự họ làm thế nào? Còn điều gì
thiếu sót tương tự không?», rồi «Tim lại các trang để có cái nhìn toàn cảnh»). Lượt này đi sau bốn mục gác lại của nhóm
«Bố cục trong màn và lỗi lọt» trong `docs/plan/plan.json` và là nguồn của mục thứ năm của nhóm ấy. Chủ repo cho ghi ngày
2026-11-30 («Ghi và gác lại»).

Phiên điều phối tìm bằng công cụ tìm kiếm, cho tác tử phụ đọc từng trang, và mở bằng trình duyệt những trang chặn công cụ
đọc tự động. Câu tìm và địa chỉ đọc chỉ nêu tên chuẩn công khai, không nêu gì về kho này hay chủ repo. Trang này tóm bằng
lời của kho, không chép nguyên văn. Không gì được cài, tải hay chạy; không dòng mã nào đổi.

## Điều thấy ở chính kho này trước khi đọc ra ngoài

- `plugins/design-assembly/references/standard-decisions.json` rút 80 quyết định từ bốn nguồn, cả bốn là nguồn nội bộ:
  sổ của một kho sản phẩm của chủ repo, bảng soát linh kiện của một kho khác, sàn của Repo Standards, và chính plugin.
  Một quyết định là «lõi» khi thấy ở từ hai nguồn trở lên. Không chuẩn bên ngoài nào là nguồn, nên điều các kho ấy chưa
  từng quyết không thể có mặt trong 80, và audit vẫn chấm đủ lõi.
- Hai quyết định gần kiến trúc thông tin nhất, `primary-task` và `information-order`, là loại phán đoán, không có phép
  kiểm; ở một repo đang dùng plugin, cả hai chỉ ghi nguồn «user research».
- Không tệp nào của kho dùng chữ «kiến trúc thông tin».

## Bức tranh theo năm tầng

Khung năm tầng của Garrett (đọc qua một giáo trình mở, không phải sách gốc) phủ từ mục đích sản phẩm tới điểm ảnh, nên
dùng làm trục.

| Tầng           | Quyết điều gì                                                                          | Chuẩn đã đọc có nói                             | Plugin hôm nay                                                                                |
| -------------- | -------------------------------------------------------------------------------------- | ----------------------------------------------- | --------------------------------------------------------------------------------------------- |
| 1. Chiến lược  | sản phẩm cho ai, để làm gì                                                             | Garrett                                         | vài câu phán đoán, không kiểm                                                                 |
| 2. Phạm vi     | có gì, không có gì                                                                     | Garrett                                         | ngoài plugin: `ontology/` và lộ trình                                                         |
| 3. Cấu trúc    | kiến trúc thông tin (đối tượng, nhóm, quan hệ, lối đi) và tương tác (bấm xong thì sao) | SAP Fiori, OOUX, NN/g, GOV.UK, Carbon           | gần trống: vài luật nhỏ (hoàn tác hay hỏi lại, việc thất bại, việc được hỏi thì đóng)         |
| 4. Khung xương | bố cục màn, điều hướng, biểu mẫu, cách trình số liệu                                   | Carbon, Atlassian, Shopify, Material, SAP Fiori | một nửa: loại trang, điều hướng, số và ngày; thiếu chỗ trống của khuôn, chế độ, luật biểu mẫu |
| 5. Bề mặt      | màu, chữ, khoảng cách, linh kiện                                                       | mọi hệ thiết kế                                 | dày: phần lớn 80 quyết định                                                                   |

Atomic Design có năm mức, cả năm là cách ghép các phần giao diện (tầng 4 và 5); không mức nào cho kiến trúc thông tin,
đối tượng hay luồng. Các tầng của plugin đi theo dòng ấy.

## Các chuẩn giải bài «tạo mới» thế nào

1. **Một bảng luật «việc gì thì dùng chỗ chứa nào», có ngưỡng bằng số.** SAP Fiori: quản một đối tượng thì dùng trang đối
   tượng; chỉ vài ô (từ 8 trở xuống) thì được dùng hộp thoại; việc dài hay lạ thì dùng trình tự từng bước, 3 đến 8 bước.
   Carbon (trang cộng đồng bản 10): tạo tại chỗ cho việc nhanh; hộp thoại cho một hai ô, không quá bốn ô, không cuộn; ngăn
   bên khi cần nhìn trang phía sau; tấm rộng cho việc nhiều bước; trang riêng khi phải làm xong mới dùng được dịch vụ.
2. **Xem, tạo và sửa chung một nhà.** SAP Fiori: trang đối tượng là khuôn chuẩn để hiện, tạo và sửa một đối tượng.
   Shopify: mẫu «details» dùng một bố cục hai cột cho tạo, xem và sửa, kèm luồng lưu hay bỏ và lối quay lại trang trước.
3. **«Tạo», «thêm» và «sửa» là ba việc, mỗi việc có tên nút cố định.** SAP Fiori có bảng tên nút mở, nút chốt và tiêu đề
   cho từng việc; «tạo» là đối tượng chưa có, «thêm» là gắn cái đã có. Carbon cũng tách tạo khỏi thêm và sửa.
4. **Cách lưu được nói rõ.** SAP Fiori: đối tượng một trang hay nhiều trang lồng; ba kiểu lưu (từng phần, từng trang, cả
   đối tượng), mỗi đối tượng chỉ theo một kiểu; bản nháp là bản tạm tự lưu theo nhịp, có nhãn trạng thái (bản nháp, đang
   bị người khác khoá, có thay đổi chưa lưu của người khác), và tên tạm cho đối tượng chưa có tên.
5. **Quan hệ danh sách và chi tiết là một bố cục có tên.** SAP Fiori: bố cục cột linh hoạt; Material: list-detail, cùng
   feed và supporting pane. Phần này kho đã có (quyết định `record-panel`).
6. **Luật biểu mẫu.** Carbon: nhãn ở trên, một cột là chính, bề rộng ô theo độ dài nội dung, đánh dấu ô bắt buộc hay
   không bắt buộc theo số ít, báo lỗi khi rời ô, chỗ và lề của nút theo chỗ chứa; trạng thái chỉ đọc giữ nguyên cấu trúc
   và khoảng cách của trạng thái sửa. Atlassian: một cột, nhãn ở trên, không khoá nút gửi. GOV.UK: mỗi trang một câu hỏi.
7. **Luồng qua nhiều trang.** GOV.UK có khuôn cho danh sách việc kèm trạng thái, trang soát lại trước khi gửi, trang xác
   nhận nói bước kế.
8. **Kiến trúc thông tin không phải giao diện.** NN/g: kiến trúc thông tin là kiểm kê nội dung, gom nhóm, đặt tên, dữ
   liệu mô tả; điều hướng mới là phần trên màn. OOUX: định đối tượng trước, hành động sau; bảng CTA nối đối tượng với vai
   (nguồn thứ cấp).
9. **Bảy nguyên tắc tương tác của ISO 9241-110** (qua Wikipedia): hợp với việc của người dùng, tự mô tả, hợp với điều
   người dùng chờ đợi, dễ học, điều khiển được, chịu được lỗi dùng, gắn kết người dùng.

## Chỗ thiếu ở kho này, đặt cạnh các chuẩn

Ứng viên để chủ repo nhận hay gạt, không phải việc đã quyết. Không điều nào có trong 80 quyết định chuẩn.

| #   | Chỗ thiếu                                                                                                   | Tầng | Chuẩn nêu                 |
| --- | ----------------------------------------------------------------------------------------------------------- | ---- | ------------------------- |
| 1   | Kiến trúc thông tin: mỗi đối tượng, mỗi việc (xem, thêm, sửa, gỡ) diễn ra ở bề mặt nào, chế độ nào          | 3    | SAP Fiori, OOUX, NN/g     |
| 2   | Cách lưu và bản nháp: lưu từng phần hay cả đối tượng, tự lưu hay bấm lưu, rời trang khi chưa lưu, hai người | 3    | SAP Fiori, Shopify        |
| 3   | Ngữ pháp tên nút theo việc: nút mở và nút chốt của tạo, thêm, sửa                                           | 3    | SAP Fiori, Carbon         |
| 4   | Luồng qua nhiều màn và điểm đến sau khi xong                                                                | 3    | GOV.UK                    |
| 5   | Đối tượng lồng nhau: phần con trong một hồ sơ sửa ở đâu, lưu cùng hay riêng                                 | 3    | SAP Fiori                 |
| 6   | Luật biểu mẫu ngoài chuyện xếp ô: lúc báo lỗi, chỗ đặt nút theo chỗ chứa, có khoá nút gửi không             | 4    | Carbon, Atlassian, GOV.UK |
| 7   | Đường về: lối quay lại trang trước không cần nút lùi của trình duyệt                                        | 4    | Shopify                   |
| 8   | Dễ học: trợ giúp, gợi ý, lần đầu dùng                                                                       | 3    | ISO 9241-110              |

Chỗ trống của khuôn, chế độ của khuôn và luật xếp ô nhập đã nằm ở mục gác lại thứ nhất của nhóm; trang này không lặp lại.

## Phạm vi từng kho, nếu chữa tận gốc

Phần này là lập luận của phiên điều phối ngày 2026-11-30, chủ repo cho ghi («Thêm rồi gộp»). Nó là đề xuất để các đề
bài sau xét, không phải việc đã quyết và không mở việc nào.

**Thế nào là tận gốc.** Trên bất kỳ kho nào dùng bộ công cụ, một tác tử nhận việc «tạo mới một đối tượng» chỉ có hai kết
cục: đã có quyết định thì dựng mà không phải đoán màn nằm ở đâu, chế độ nào, xếp ô thế nào; chưa có quyết định thì bị
chặn ở cổng trước khi dựng, và câu hỏi tới chủ repo một lần. Kết cục thứ ba, tự đoán rồi dựng mà mọi cổng vẫn xanh,
không còn xảy ra được.

| Nguyên nhân                     | Cơ chế chữa                                                             | Kho giữ                                 |
| ------------------------------- | ----------------------------------------------------------------------- | --------------------------------------- |
| Quyết định không có chỗ ghi     | một sổ cho tầng cấu trúc: đối tượng × việc → bề mặt, chế độ, khuôn      | plugin                                  |
| Không gì buộc đọc tầng cấu trúc | vòng thi công hỏi sổ ấy lúc cắt hàng việc và ở cổng phạm vi             | vòng thi công                           |
| Chỗ trống vẫn xanh              | phép kiểm «đã phủ chưa»; audit tính cả tầng này                         | plugin cấp phép kiểm, vòng thi công gọi |
| Thước đo khép kín               | chuẩn bên ngoài thành nguồn của quyết định chuẩn; đề thử có màn tạo mới | plugin                                  |

Vai ba kho đã chốt ở đề bài [0002](../../wiki/specs/0002-meta-layer-for-many-repositories.md) và
[0013](../../wiki/specs/0013-the-two-neighbours-call-and-read.md): plugin là bên duy nhất ghi bộ sổ thiết kế; Repo
Standards đặt repo rồi gọi plugin; vòng thi công chỉ đọc sổ.

- **Plugin (kho này), giữ chỗ ghi và phép kiểm.** Sổ tầng cấu trúc và luật chung cho mọi đối tượng; trang khuôn có phần
  máy đọc cho chỗ trống và chế độ; luật biểu mẫu, cách lưu, tên nút thành quyết định chuẩn; một lệnh đọc cho vòng thi
  công («hàng việc này chạm đối tượng và việc nào; đã có bề mặt và khuôn chưa»); tờ giao việc thêm ô bố cục và tới được
  mọi kho; audit thôi báo đủ lõi; lỗi lọt đóng bằng một trong ba cách. Không chạy cổng, không quyết thay chủ repo.
- **Vòng thi công, giữ thời điểm.** _Sửa ngày 2026-11-30, sau lượt soát của chính kho ấy (xem mục «Sửa sau lượt soát của
  vòng thi công» ở dưới): bản trước của dòng này sai ở bốn chỗ._ Vòng thi công đã buộc đọc sổ màn và bảng trạng thái
  trước cổng phạm vi; phần của nó ở đây là nối thêm một lệnh đọc của plugin vào khe đã có, cho tầng «đối tượng × việc →
  bề mặt, chế độ». Bề mặt chưa có quyết định thì thành **một câu hỏi trên thẻ cổng đã có**, không thành một lượt gọi
  mới. Câu trả lời được **lệnh của plugin ghi vào sổ thiết kế** ngay trong vòng; không kho nào đọc sổ của vòng thi công.
  Chỗ cần hỏi có hai thời điểm: lúc cắt hàng việc, và cổng phạm vi. Khi cần khuôn mới, bày ứng viên ngay trước cổng.
  Không ghi sổ thiết kế.
- **Repo Standards, giữ nguồn «đối tượng × việc».** _Sửa ngày 2026-11-30, sau lượt soát của chính kho ấy (xem mục «Sửa
  sau lượt soát của Repo Standards» ở dưới): câu trước của trang này, «Repo Standards không có hình ấy», là sai._ Kho ấy
  có hình này từ bản 0.6.0: bảng thao tác khai thao tác nào thuộc đối tượng nào và là loại việc gì, và một phép kiểm buộc
  mỗi đối tượng đủ tạo, xem, sửa, gỡ hay nêu lý do. Điều còn thiếu là: repo mặc định, kể cả repo có màn, không có bảng
  thao tác; các khoá plugin đọc ở mô hình chưa có hợp đồng mối nối; và trạng thái của bản ghi, nền cho bản nháp, chưa
  làm. Luật trường và chế độ bản nháp không vào sàn của kho ấy. Không quyết thiết kế.
- **Repo sản phẩm, là dữ liệu và ca mẫu.** Gộp lát mẫu (luật trường và chế độ bản nháp); điền sổ cấu trúc cho từng đối
  tượng, là phần chủ repo quyết; sửa dữ liệu lệch, nâng bản công cụ, đóng các dòng lỗi lọt. Không tự vá công cụ tại chỗ:
  bộ kiểm repo ấy đã phải tự viết (vòng đời của đối tượng, cổng chứng minh màn) nên được nâng lên công cụ chung.

**Vì sao không kho nào làm thay kho nào.** Chỉ sửa plugin: có sổ và phép kiểm nhưng không ai gọi đúng lúc, như tờ giao
việc đã có sẵn mà không phiên nào chạy. Chỉ sửa vòng thi công: cổng muốn hỏi nhưng không có sổ để hỏi. Chỉ sửa repo sản
phẩm: chữa được một repo, repo sau lặp lại, và thước đo khép kín vẫn nguyên.

**Thứ tự.** (1) Repo sản phẩm gộp lát mẫu. (2) Plugin viết đề bài cho tầng cấu trúc; Repo Standards đưa bảng thao tác
tới repo có màn và ghi hợp đồng mối nối cho mô hình. (3) Plugin dựng sổ, phép kiểm và lệnh đọc. (4) Vòng thi công nối cổng vào lệnh đọc. (5) Repo sản phẩm
nâng bản công cụ và điền sổ, rồi một lượt thử có màn tạo mới đo đúng định nghĩa «tận gốc» ở trên.

**Chỗ chưa chắc.** Phiên điều phối chưa đọc mã của vòng thi công và Repo Standards cho việc này; phạm vi của hai kho ấy
suy từ vai đã chốt và từ sổ lỗi lọt của repo sản phẩm, mỗi kho cần đề bài riêng để xác nhận. Cả hai phần sau đó đã được
chính kho ấy soát lại (hai mục dưới), và bản trên đã sửa theo.

### Sửa sau lượt soát của Repo Standards

Ngày 2026-11-30 phiên của Repo Standards soát lại phần của nó và ghi vào trang ranh giới ba kho của kho ấy, mục «Nguồn
đối tượng × việc: soát ngày 2026-11-30» (gộp vào nhánh chính của kho ấy ở PR 95, commit `79c0dcc`, cùng ngày). Chủ repo bảo phiên điều phối đọc lại trước khi duyệt kế hoạch («Đọc lại từ phiên Repo Standards trước khi tôi duyệt
kế hoạch»). Phiên điều phối tự kiểm lại hai điều chính ở hai kho rồi mới sửa.

- **Sai, đã sửa ở trên:** «Repo Standards không có hình ấy». Lượt tìm khi ấy dùng tên khoá riêng của repo sản phẩm
  (`vong_doi`), không dùng tên khoá của Repo Standards (`lifecycle`), nên ra «không tệp nào». Kho ấy có bảng thao tác
  (`entity`, `kind`, `roles`), phép kiểm bốn việc, và tách «tạo» (trên đối tượng) khỏi «thêm» cái đã có (trên quan hệ).
- **Đã có câu trả lời:** «chưa kiểm plugin đã có dữ liệu hành động thuộc đối tượng nào». Plugin đã có: công cụ đọc
  `entity`, `kind` và `lifecycle` của mô hình (`templates/tools/design-assembly/screen-actions.mjs`, đề bài 0003), và
  phép `screen-actions` nối thao tác với màn mang nó. Phần chưa có là bề mặt, chế độ và khuôn của từng việc.
- **Điều trang ấy thêm vào bức tranh:**
  - trang ranh giới đã xếp từ ngày 2026-11-15 rằng phần «đối tượng hiện ở màn nào, có giống nhau không» của OOUX thuộc
    kho này, và đã đề xuất «một thực thể hiện giống nhau ở mọi màn»; việc này vì thế không mới, nó là đề xuất chưa ai
    nhận;
  - repo mặc định của Repo Standards không có bảng thao tác (chỉ có khi bật lớp và bậc riêng), nên ở repo có màn plugin
    báo «nothing is joined» và phép kiểm bốn việc im lặng;
  - plugin đọc ba thứ kho ấy không định nghĩa hay chỉ định nghĩa một nửa (`scope` theo vai, `status: planned`, `display`
    trên thuộc tính), và không hợp đồng mối nối nào ghim các khoá ấy;
  - repo sản phẩm dùng hình riêng và một bản rẽ nhánh của bộ kiểm;
  - năm việc kho ấy đề xuất nhận, ba việc chờ chủ repo quyết: bảng thao tác có mặt ở repo có màn; hợp đồng mối nối cho
    mô hình; nhận hay gạt ba khoá của repo sản phẩm, trong đó trạng thái của bản ghi là nền cho bản nháp; phần con lưu
    cùng cha và việc ngoài bốn việc; một bộ kiểm cho repo sản phẩm.
- **Bài học về cách đọc:** một lượt tìm «không thấy» ở kho khác chỉ đáng tin khi đã tìm bằng chữ của chính kho ấy.

### Sửa sau lượt soát của vòng thi công

Ngày 2026-11-30 phiên của vòng thi công đối chiếu phần của nó với mã của kit ở thẻ `v3.3.0` và nêu bốn chỗ trang này
cần sửa. Lượt soát ấy lúc trang này sửa mới nằm trong phiên của kho đó, chưa ghi vào tệp nào của kho ấy. Chủ repo cho
sửa («Sửa trang trước», đáp câu «Anh cho tôi sửa trang ghi theo hai lượt soát của Repo Standards và delivery-loop trước
chứ?»). Phiên điều phối tự kiểm một điều ở thẻ ấy: kit có hồ sơ «đặc tả UX đọc sổ màn»
(`_acceptance/dac-ta-ux-doc-so-man/`), tức đã đọc sổ màn của plugin; ba điều còn lại ghi theo lời phiên của kho ấy.

- **«Không gì buộc đọc trước khi dựng» chỉ đúng một nửa.** Từ bản 3.2.0, ở bước soạn trước cổng phạm vi, kit gọi lệnh
  đọc màn của plugin, điền sẵn bảng trạng thái rồi so lại với sổ màn; repo không có lệnh đọc thì kit im, lệnh đọc lỗi
  thì ghi một dòng lên thẻ và không dừng vòng. Chỗ trống thật là tầng «đối tượng × việc → bề mặt, chế độ», vì plugin
  chưa có sổ và lệnh đọc cho tầng ấy.
- **«Cổng đỏ» phải là một câu hỏi trên thẻ cổng phạm vi, không phải một lượt gọi mới.** Chọn bề mặt và chế độ là đánh
  đổi chỉ chủ repo quyết được; kit có trần số lượt gọi mỗi vòng, nên câu ấy nằm trong lượt đã có.
- **«Lời duyệt ghi theo cách plugin đọc được» đảo chiều đọc.** Chiều đọc đi một hướng: vòng thi công đọc hai kho kia,
  không ai đọc vòng thi công. Lối giữ đúng luật «mỗi sổ một bên ghi» là lệnh của plugin tự ghi câu trả lời vào sổ thiết
  kế ngay trong vòng. Mục 16.5 của kế hoạch («câu họ màn mới đọc lời duyệt ở cổng phạm vi») vì thế phải đọc theo chiều
  này khi đề bài 16.0 viết lại nó.
- **Thời điểm có hai, không phải một.** Ca ở repo sản phẩm (bốn hàng cùng thêm giao diện vào một màn chưa có khuôn) lộ
  từ lúc cắt hàng việc, sớm hơn cổng phạm vi một tầng; kit đã có một ghi chú về «bảng bề mặt lúc cắt lượt».
- **Điều lượt soát ấy thêm:** phần của kit ở giai đoạn 16 là nối thêm một lệnh đọc vào khe đã có, không dựng cơ chế mới,
  và đứng sau khi plugin có sổ và lệnh đọc; kit hôm nay chỉ đọc sổ màn của plugin, không đọc mô hình nghiệp vụ, khác câu
  «đọc cả hai sổ» của trang ranh giới ba kho; bộ đọc sổ màn của kit ghi cứng đường dẫn lệnh của plugin, nên lệnh đọc mới
  cần một hợp đồng mối nối, như lượt soát của Repo Standards đã thấy giữa plugin và mô hình.
- **Chưa kiểm ở phía ấy:** khuôn đầu ra của lệnh đọc (plugin chưa có); hai repo sản phẩm khác có dùng plugin không; và
  «ba luật của vòng» của trang ranh giới đã có phép kiểm nào buộc chưa.

## Trang đã đọc

| Chuẩn         | Trang                                                                                                                                                                              | Đọc bằng                    |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| SAP Fiori     | <https://www.sap.com/design-system/fiori-design-web/v1-154/foundations/best-practices/global-patterns/object-handling/manage-objects>                                              | trình duyệt                 |
| SAP Fiori     | <https://www.sap.com/design-system/fiori-design-web/v1-154/page-types/floorplans/when-to-use-which-floorplan>                                                                      | trình duyệt                 |
| SAP Fiori     | <https://www.sap.com/design-system/fiori-design-web/v1-154/foundations/best-practices/global-patterns/object-handling/draft-handling>                                              | trình duyệt, đọc phần đầu   |
| SAP Fiori     | <https://www.sap.com/design-system/fiori-design-web/v1-154/page-types/floorplan-overview>                                                                                          | trình duyệt                 |
| Carbon        | <https://v10.carbondesignsystem.com/community/patterns/create-flows/>                                                                                                              | trình duyệt, đọc phần đầu   |
| Carbon        | <https://carbondesignsystem.com/patterns/overview/>, <https://carbondesignsystem.com/patterns/forms-pattern/>, <https://carbondesignsystem.com/patterns/read-only-states-pattern/> | tác tử phụ                  |
| Shopify       | <https://shopify.dev/docs/api/app-home/latest/patterns/templates/details>                                                                                                          | trình duyệt, đọc phần đầu   |
| Material 3    | <https://m3.material.io/foundations/layout/canonical-examples/overview>                                                                                                            | trình duyệt                 |
| GOV.UK        | <https://design-system.service.gov.uk/patterns/> và bốn trang khuôn luồng của nó                                                                                                   | tác tử phụ                  |
| Atlassian     | <https://atlassian.design/components/form/usage>                                                                                                                                   | tác tử phụ, một phần là tóm |
| NN/g          | <https://www.nngroup.com/articles/ia-vs-navigation/>                                                                                                                               | tác tử phụ                  |
| Atomic Design | <https://atomicdesign.bradfrost.com/chapter-2/>                                                                                                                                    | tác tử phụ                  |
| Garrett       | <https://pressbooks.bccampus.ca/technicalwriting2ed/chapter/6-3/>                                                                                                                  | trình duyệt; giáo trình tóm |
| ISO 9241-110  | <https://en.wikipedia.org/wiki/ISO_9241>                                                                                                                                           | trình duyệt; nguồn thứ cấp  |
| OOUX          | <https://alistapart.com/article/object-oriented-ux/>, <https://www.infoq.com/podcasts/object-oriented-ux-sophia-prater/>                                                           | tác tử phụ và kết quả tìm   |

## Chưa kiểm được

- **ISO 9241-110 và 9241-143 ở trang gốc:** trang của ISO có lớp chặn máy; lượt đọc không vượt qua. Bảy nguyên tắc của
  phần 110 lấy từ Wikipedia; phần 143 (biểu mẫu) chưa đọc.
- **Garrett:** đọc qua một giáo trình mở, không phải sách gốc; hai cột «phần mềm» và «thông tin» của từng tầng chỉ có ở
  tầng cấu trúc và khung xương trong trang đã đọc.
- **Carbon «create flows»:** trang cộng đồng của bản 10; kết quả tìm kiếm nói trang ấy không còn được duy trì. Các ngưỡng
  của Carbon ở trang biểu mẫu hiện hành (dưới năm ô cho hộp thoại, trên năm ô cho ngăn bên) lệch với trang này.
- **OOUX:** trang của phương pháp không còn nêu các bảng chi tiết; điều về bảng CTA lấy từ nguồn thứ cấp.
- **Polaris bản cũ:** địa chỉ cũ chuyển hướng; chỉ đọc mẫu «details» ở trang mới của Shopify.
- **Salesforce Lightning, Microsoft Fluent:** chưa đọc.
- **Trang «kiến trúc thông tin» của SAP Fiori** mà trang tổng quan dẫn tới: địa chỉ trả 404.
