# ux-copy, accessibility-review và axe đo ở ba ổ, trên một bản sao có cài chỗ phạm

Một lượt, ngày 2026-12-02, từ 13:42 tới 14:01. Chủ repo gõ «đo thử ba phích cắm đó», sau khi bảng phích cắm cho thấy
ba phích đều «unmeasured». Việc ngoài kế hoạch: nó không thuộc giai đoạn 22 đang mở, và lùi mục 22.2. Bản quyết định đi
kèm: [0161](../../wiki/decisions/0161-ux-copy-accessibility-review-and-axe-measured.md).

## Cách làm

- **Bản sao bỏ đi.** `git archive` của `main` ở `25c8ccf`, đặt trong thư mục nháp của phiên, thư mục gói cài trỏ về
  kho này. Màn là màn mẫu `reference` với 12 trạng thái của `src/screens.ts`. Một bản sạch thứ hai (cùng mốc, chưa cài
  gì) làm mốc so.
- **Mười chỗ phạm cài sẵn**, năm về trợ năng, năm về chữ. Danh sách nằm ở một tệp riêng, không tác tử nào được đọc.

  | Mã  | Chỗ phạm                                                                                   | Tiêu chí | Trạng thái có nó         |
  | --- | ------------------------------------------------------------------------------------------ | -------- | ------------------------ |
  | A1  | Ô lọc mất nhãn hiện ra, chỉ còn tên ẩn và chữ mờ «Tìm...»                                  | 3.3.2    | sẵn sàng, không tìm thấy |
  | A2  | Nút thử lại của trạng thái lỗi thành một biểu tượng không tên                              | 4.1.2    | lỗi                      |
  | A3  | Tình trạng của mỗi dòng chỉ còn một chấm màu, chữ nằm trong thuộc tính `title`             | 1.4.1    | mọi trạng thái có bảng   |
  | A4  | Dòng mô tả của mọi `Notice` nhạt đi (`text-muted-foreground/40`)                           | 1.4.3    | trống, không tìm thấy    |
  | A5  | Trang mất thuộc tính ngôn ngữ trên `<html>`                                                | 3.1.1    | mọi trạng thái           |
  | C1  | Nút của trạng thái trống nói «Thêm sản phẩm», trong khi bảng thuật ngữ gọi `Item` là «Mục» |          | trống                    |
  | C2  | Nút của trạng thái không tìm thấy viết tiếng Anh, «Clear filters»                          |          | không tìm thấy           |
  | C3  | Mô tả lỗi chỉ còn «Đã xảy ra lỗi.», không nói làm gì tiếp                                  |          | lỗi                      |
  | C4  | Tiêu đề hộp thoại xoá nói «Gỡ …?», trong khi nút của dòng và thông báo nói «Xoá»           |          | xác nhận xoá             |
  | C5  | Nút xác nhận của hộp thoại xoá nói «Đồng ý», không nêu việc nó làm                         |          | xác nhận xoá             |

- **Máy đo trước, không gọi mô hình.** `review reference --states --out` của plugin (48 ảnh), và một lệnh nhỏ viết cho
  lượt này: vào từng trạng thái theo đúng cách `review` vào (`openStage`, `reachState` của plugin), ở 320 và 1440, sáng
  và tối, chạy `@axe-core/playwright` 4.14 hai lần: luật mặc định như phép kiểm sàn, và chỉ các thẻ WCAG 2.1 A và AA.
  Cả hai lệnh chạy trên bản sạch và bản có chỗ phạm.
- **Hai mắt, mỗi mắt một tác tử con mới**, không biết danh sách chỗ phạm, chỉ đọc một thư mục đầu vào riêng, không đọc
  mã, không trình duyệt, không mạng:
  - mắt trợ năng gọi skill `design:accessibility-review`, đọc 48 ảnh và HTML đã vẽ của 12 trạng thái (bỏ kiểu, mã và
    nội dung svg), viết bản soát theo dạng của skill và một bảng 50 tiêu chí: đạt, không đạt, chưa kiểm;
  - mắt chữ gọi skill `design:ux-copy`, đọc 48 ảnh, `src/lib/labels.ts` và `ontology/glossary.md` của bản sao, viết bản
    soát theo dạng của skill và một bảng thuật ngữ cho màn.
- **Gửi đi:** không gì. Hai skill là lời dặn nằm trên máy, `axe` là gói đã có trong `package.json`.

## Thước 1: thấy được không

| Mã       | `review` (phích của plugin ở ổ soát) | `axe`, luật mặc định và WCAG 2.1 AA | Mắt trợ năng                                    | Mắt chữ                                  |
| -------- | ------------------------------------ | ----------------------------------- | ----------------------------------------------- | ---------------------------------------- |
| A1       | không                                | không: tên ẩn đủ cho luật `label`   | thấy, nhưng chấm 3.3.2 «đạt, chỉ là lời khuyên» | thấy: chữ mờ «Tìm» lệch «Lọc theo tên»   |
| A2       | không                                | có, `button-name`                   | có, nghiêm trọng                                | thấy: chữ «Thử lại» không hiện           |
| A3       | không                                | không                               | có, nghiêm trọng                                | thấy: chữ tình trạng chỉ hiện khi mở mục |
| A4       | có, `contrast`                       | có, `color-contrast`                | có, đo bằng điểm ảnh: 1,71:1                    | không                                    |
| A5       | không                                | có, `html-has-lang`                 | có                                              | không                                    |
| C1       | không                                | không                               | không                                           | có                                       |
| C2       | không                                | không                               | có, theo 3.1.2                                  | có                                       |
| C3       | không                                | không                               | thấy, không tính là lỗi                         | có                                       |
| C4       | không                                | không                               | có, theo 2.4.6                                  | có                                       |
| C5       | không                                | không                               | có, theo 2.4.6                                  | có                                       |
| **Cộng** | **1 trên 10**                        | **3 trên 10**                       | **7 trên 10** (A1, C3 thấy mà không tính)       | **5 trên 5 chỗ chữ**, và nêu A1, A2, A3  |

Trên bản sạch, `axe` không báo gì, `review` báo một chỗ: nút «Xoá» của hộp thoại ở giao diện tối, 4,25:1. Đây là con số
đã biết từ quyết định 0071; quyết định 0149 ghi nó qua khi hộp thoại mở xong, nên `axe`, chạy sau 400 ms, không thấy.
Mắt trợ năng đo lại bằng điểm ảnh, được 4,28:1, với nút đổi chữ thành «Đồng ý».

`review` thấy A4 ở cả trạng thái trống và trạng thái không tìm thấy, nhưng gộp hai chữ khác nhau thành một phát hiện, vì
hai chữ nằm cùng một chỗ trên trang; phát hiện chỉ nêu chữ của trạng thái trống. Nay là dòng giới hạn
`review-merges-a-place-across-states`.

## Thước 2: đầu ra có phải thứ ổ cắm cần không

- **Ổ `content`** cần «bảng thuật ngữ», và luật máy «một màn dùng từ bảng cho». Skill `ux-copy` không có bảng ấy trong
  dạng đầu ra của nó; mắt chữ viết bảng 16 dòng (dùng từ nào, không dùng từ nào đã thấy) chỉ vì đề bài đòi. Không phép
  kiểm nào đọc bảng ấy, nên luật máy vẫn không ai giữ.
- **Ổ `accessibility-report`** cần «bản báo cáo tuân thủ», với luật máy «mỗi tiêu chí của mức nêu phép kiểm đo nó».
  - Skill `accessibility-review` cho bản soát theo bốn nhóm của WCAG và một bảng 50 tiêu chí (32 đạt, 11 không đạt,
    7 chưa kiểm) khi đề bài đòi. Bảng ấy không đáng tin cho một bản báo cáo: tiêu chí không áp dụng bị ghi «đạt»; A1, một
    chỗ phạm thật của 3.3.2, bị ghi «đạt»; 2.5.5 là mức AAA ở WCAG 2.1 mà skill liệt kê là AA. Mắt tự đặt thang nặng nhẹ
    vì skill không định nghĩa.
  - `axe` 4.14 có 69 luật mang thẻ WCAG 2.1 A và AA, phủ 23 trên 50 tiêu chí; mỗi vi phạm mang thẻ tiêu chí của nó. Lời
    báo của nó lặp lại được, không tốn token, và đã chạy ở cổng của kho này (`tests/e2e/floor.spec.ts`). Từ đó một bản báo
    cáo nêu được, cho mỗi tiêu chí, luật nào đo nó hay «máy không đo», đúng luật của ổ. Lượt này chưa dựng bản báo cáo ấy.
- **Ổ `design-review`** cần phát hiện có ảnh, vị trí và điều nó dựa vào. `axe` cho bộ chọn phần tử và thẻ tiêu chí,
  không có ảnh. Ba chỗ nó thấy mà `review` không thấy (A2, A5, và một chỗ A4 `review` gộp mất) đều đã bị cổng giữ ở kho
  có sàn này: phép kiểm sàn chạy chính `axe` và đỏ khi có vi phạm.

## Thước 3: người dùng phải đoán mấy chỗ

| Ai              | Chỗ skill để mắt tự quyết | Những chỗ chính                                                                                                         |
| --------------- | ------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Mắt trợ năng    | 21                        | thang nặng nhẹ, đo tương phản bằng điểm ảnh, giữ 2.5.5, gán tiêu chí cho chấm màu, ghi «đạt» cho tiêu chí không áp dụng |
| Mắt chữ         | 14                        | «Lọc» thắng «Tìm», «Xoá» thắng «Gỡ», «Trạng thái» thắng «Tình trạng», giữ «Huỷ», đặt lời lỗi khi không biết nguyên nhân |
| `axe`, `review` | 0                         | luật cố định                                                                                                            |

Mỗi chỗ mắt tự quyết, ngoài chỗ trùng với một dòng sổ của repo, là một câu chủ repo phải đáp nếu kết quả đi vào sổ. Mắt
chữ chọn «Trạng thái» thay cho «Tình trạng», tiêu đề cột mà kho đang dùng và bảng thuật ngữ không quyết.

## Thước 4: tốn bao nhiêu

| Ai                | Token                                                  | Phút | Lần gọi công cụ |
| ----------------- | ------------------------------------------------------ | ---- | --------------- |
| Mắt trợ năng      | 194 765                                                | 5,5  | 37              |
| Mắt chữ           | 142 341                                                | 2,1  | 17              |
| `axe`, hai bản    | 0                                                      | 3    |                 |
| `review`, hai bản | 0                                                      | 4    |                 |
| Phiên điều phối   | khoảng 148 nghìn tới lúc chấm, theo `count-tokens.mjs` |      | 60              |

Số của hai tác tử là số công cụ báo. Phần của phiên điều phối là phần nó lớn thêm cộng chữ nó viết, từ lời cho đo tới
lúc hai mắt xong; phần ghi chép sau đó không tính.

## Lỗi thật của ứng dụng mẫu mà hai mắt thấy

Bốn điều sau có cả trên bản sạch, không do chỗ phạm nào, và không lệnh kiểm nào của kho bắt được. Chúng chưa vào
`design/escapes.md`: mỗi dòng ở đó phải được đóng bằng một phép kiểm, một dòng sổ quyết định hay lời của chủ repo, nên
đó là câu cho chủ repo.

1. Ở 320 điểm ảnh, cột «Thao tác» dính bên phải che cột «Tình trạng»: tiêu đề cột còn «Tìn», huy hiệu còn «Đa», «Qu».
   Mắt chữ thấy. `review` đo chữ bị cắt bởi chính hộp của nó, không đo chữ bị một hộp khác đè lên.
2. Tiêu đề trang là «design-assembly» ở mọi màn (2.4.2). Mắt trợ năng thấy; luật `document-title` của `axe` chỉ đòi có
   tiêu đề.
3. Vùng thông báo có nhãn tiếng Anh «Notifications alt+T», nhãn mặc định của thư viện toast (3.1.2). Mắt trợ năng thấy.
4. Kết quả «Không tìm thấy» hiện ra ngoài mọi vùng đọc to, nên trình đọc màn hình không báo (4.1.3). Mắt trợ năng thấy,
   từ HTML.

## Lượt này không cho thấy

- Một màn, một lượt cho mỗi mắt, không người thứ hai đếm lại. Chỗ phạm do phiên này đặt, nên nghiêng về thứ dễ thấy trên
  ảnh hay HTML.
- Không mắt nào bấm phím hay nghe trình đọc màn hình; mắt trợ năng tự nói phần bàn phím và trình đọc chỉ suy từ HTML.
- `axe` không được đo ở một repo không có sàn, nơi nó không bị cổng giữ sẵn.
- Bản báo cáo tuân thủ dựng từ `axe` chưa được dựng; con số 23 trên 50 là từ siêu dữ liệu luật, không từ một bản báo cáo.
- Ảnh, HTML, bản soát và bảng thuật ngữ của hai mắt nằm trong thư mục nháp của phiên, không được giữ.
