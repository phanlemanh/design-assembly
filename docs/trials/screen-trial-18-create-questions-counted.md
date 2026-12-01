# Chạy thử lần 18: đếm câu hỏi của một màn tạo mới ở tầng cấu trúc (dòng «xong khi» thứ ba của giai đoạn 17)

Ngày 2026-12-01, plugin 0.100.0, `main` ở `2684083`. Chủ repo cho lượt thử này bằng lời «Cho lượt thử, 150k», đáp câu 25
của [tờ quyết](stage-17-decision-sheet.md). Dòng «xong khi» thứ ba: một màn tạo mới được quyết ở tầng cấu trúc bằng ít câu
hỏi hơn mười câu của [lượt thử 17](screen-trial-17-create-flow-with-the-structure-tier.md), và người dựng vẫn không phải
đoán.

**Kết luận: cho thấy một phần.** Với cùng màn tạo mới của lượt thử 17, chủ repo nay được hỏi 9 câu thay vì 10, nhưng bốn ô của câu tạo mới (bề mặt, chế độ, điểm đến, cách lưu) vẫn để ngỏ: ít câu hơn, chưa ít quyết định hơn. Ba câu do
plugin tự đặt, mỗi cặp một câu. Bốn câu là khoá cả repo chưa trả lời, người dẫn hay phiên điều phối hỏi một lần cho mọi màn. Hai câu về trang khuôn vẫn phải
soạn tay. Một màn tạo mới thứ hai trong cùng repo chỉ còn một câu cho cặp của nó, thêm câu về chỗ trống nếu khuôn chưa có.
Nhưng trên một repo chưa có dòng sổ cấu trúc nào, đề xuất để ngỏ bề mặt, chế độ, điểm đến và cách lưu: chủ repo vẫn phải tự
điền chúng, chỉ là trong một câu. Vế «người dựng vẫn không phải đoán» không được cho thấy lại bằng một lượt dựng mới. Nó chỉ
đứng ở mức lượt thử 17 (không chạy lại) và các phép kiểm của mục 17.2 cho thấy: có dòng sổ thì tác tử dựng không đoán bề mặt, chế độ hay cách
xếp ô nhập, và cách xếp ô nhập nay có khoá và phép kiểm đỏ được.

## Lượt thử là gì, và vì sao không có tác tử dựng

Một tác tử dựng như lượt thử 17 tốn khoảng 330 nghìn token mới (theo phần chi phí của lượt ấy), không vừa trần 150 nghìn của câu 25. Lượt này chỉ làm phần
vừa: trên một bản sao bỏ đi của kho ở `2684083`, chạy lệnh của plugin và đọc chính đầu ra của chúng, đếm điều chủ repo nay
được hỏi cho cùng ba cặp của lượt thử 17 (Item × view, × create, × remove), rồi đặt cạnh mười câu của lượt ấy. Không lời nào
của chủ repo được viết vào bản sao, và không câu nào được trả lời.

## Bản sao

- **Nguồn:** `git archive` của `main` ở `2684083` vào thư mục nháp của phiên. Không có sổ cấu trúc (`design/structure.yaml`
  hay `design/structure/`), như lúc lượt thử 17 bắt đầu.
- **Lệnh:** `node tools/design-assembly/structure-facts.mjs --json --target <bản sao>`, công cụ của chính bản sao; và một lần
  đọc tầng patterns của `design/blueprint.json` đặt cạnh các khoá của `references/layers.json` của plugin.

## Điều lệnh trả lời

`structure-facts` trả `version: 2`, không sổ, `faults` rỗng, và ba cặp chưa quyết. Mỗi cặp có một câu «keep this row, or
change any cell of it?» với một dòng đề xuất:

| Cặp           | Màn                | Đề xuất                                                                        |
| ------------- | ------------------ | ------------------------------------------------------------------------------ |
| Item × view   | overdue, reference | bề mặt, chế độ, điểm đến, cách lưu để ngỏ; khuôn `danh-sach`                   |
| Item × create | reference          | bề mặt, chế độ, điểm đến, cách lưu để ngỏ; khuôn `danh-sach`; lối vào `screen` |
| Item × remove | reference          | bề mặt, chế độ, điểm đến, cách lưu để ngỏ; khuôn `danh-sach`                   |

Mỗi câu nói vì sao bề mặt để ngỏ: chưa đối tượng nào khác có dòng cho việc ấy. Khuôn `danh-sach` được đề xuất vì đó là trang
khuôn duy nhất của kho; chỗ trống không được đề xuất. Phần máy đọc của `design/patterns/danh-sach.md` không khai chế độ hay
chỗ trống nào.

Tầng patterns của bản thiết kế: `record_panel` đã trả lời (`over`). Sáu khoá chưa trả lời: `commit_on_page`,
`commit_in_dialog`, `commit_in_panel`, `form_columns`, `form_labels`, `field_hints`. Bốn khoá chạm màn tạo trong hộp thoại
này: `commit_in_dialog` và ba khoá cách xếp ô nhập.

## Đặt cạnh mười câu của lượt thử 17

| Câu lượt 17                    | Nay                                                                       | Ai hỏi                        |
| ------------------------------ | ------------------------------------------------------------------------- | ----------------------------- |
| 1 bề mặt của việc tạo          | ô của câu Item × create, để ngỏ                                           | plugin, câu của cặp           |
| 2 chế độ                       | ô của câu Item × create, để ngỏ                                           | plugin, câu của cặp           |
| 3 khuôn và chỗ trống           | khuôn được đề xuất trong câu của cặp; chỗ trống vẫn soạn tay              | một phần plugin, một phần tay |
| 4 phần máy đọc của trang khuôn | vẫn soạn tay: không lệnh nào hỏi                                          | tay                           |
| 5 sau khi lưu                  | ô của câu Item × create, để ngỏ                                           | plugin, câu của cặp           |
| 6 cách lưu                     | ô của câu Item × create, để ngỏ                                           | plugin, câu của cặp           |
| 7 chỗ nút gửi trong hộp thoại  | khoá `commit_in_dialog`, một lần cho cả repo                              | khoá cả repo, chưa hỏi        |
| 8 cách xếp ô nhập              | ba khoá `form_columns`, `form_labels`, `field_hints`, một lần cho cả repo | khoá cả repo, chưa hỏi        |
| 9 Item × view                  | câu của cặp Item × view                                                   | plugin, câu của cặp           |
| 10 Item × remove               | câu của cặp Item × remove                                                 | plugin, câu của cặp           |
| (mới) lối vào của việc tạo     | ô của câu Item × create, đề xuất `screen`                                 | plugin, câu của cặp           |

**Đếm:** 3 câu của cặp, 4 khoá cả repo chưa trả lời (lượt này không chạy người dẫn để thấy nó hỏi chúng), 2 câu về trang khuôn soạn tay (chỗ trống, phần máy đọc), tổng 9 câu, so với 10. Nếu
gom ba khoá cách xếp ô nhập thành một câu như lượt 17 đã hỏi, tổng là 7. Bốn khoá cả repo được hỏi một lần: với màn tạo mới
thứ hai của cùng repo, chỉ còn câu của cặp mới, thêm câu về chỗ trống nếu khuôn chưa có.

## Chỗ hở lượt này tìm ra

- **Đề xuất rỗng trên repo mới.** Đề xuất lấy từ dòng đã có, từ cha và từ đối tượng khác làm cùng việc. Repo chưa có dòng
  nào thì bề mặt để ngỏ, và điểm đến, cách lưu cũng ngỏ theo. Câu vẫn là một, nhưng chủ repo phải tự điền bốn ô.
- **Chỗ trống của khuôn không được đề xuất** và phần máy đọc của trang khuôn không được hỏi. Hai câu này vẫn do người điều
  phối soạn.
- **Câu của việc xem và xoá vẫn liệt kê điểm đến và cách lưu** như ô để ngỏ, dù đề xuất để chúng ngỏ cho hai việc ấy.

Ba điều trên chưa có dòng giới hạn; lượt này chỉ ghi tài liệu. Chúng là việc của một mục sau, không của giai đoạn 17.

## Ba dòng «xong khi» của giai đoạn 17

1. Repo do người dẫn dựng tới bậc nền khi bốn quyết định đã là lõi: cho thấy ở mục 17.1 (PR 218, bài kiểm
   `tests/test-foundations-asked.mjs` và [bản ghi](item-17-1-foundations-asked.md)).
2. Cách xếp ô nhập có khoá máy đọc và phép kiểm đỏ được: cho thấy ở mục 17.2 (PR 215, `tests/test-form-layout.mjs`).
3. Một màn tạo mới quyết bằng ít câu hơn mười, người dựng không phải đoán: **cho thấy một phần**, như kết luận ở đầu trang.

## Chi phí

Lượt thử dùng các lệnh trên và việc viết trang này, không có tác tử con; con số token ghi ở báo cáo của phiên chạy.

## Đếm lại sau mục 17.7, ngày 2026-12-01 (plugin 0.101.0)

Chủ repo đọc kết luận trên và gõ «Sửa thêm, mục 17.7». Sau mục 17.7, đề xuất của `structure-facts` điền mỗi ô còn ngỏ bằng
một giá trị và lý do, dựa theo dòng của repo, rồi loại việc và mô hình, rồi nguồn ngoài đã ghi. Đếm lại bằng cùng lệnh, trên
một bản sao bỏ đi lấy bằng `git archive` của commit cuối của nhánh mục 17.7, sau lượt soát độc lập, hai lần.

**Lần một, bản sao như kho đang có.** Hành động `createItem` không liệt kê ô nhập nào. Câu Item × create đề xuất chế độ
`edit`, khuôn duy nhất của kho (tên hôm nay là `danh-sach`), lối vào `screen`; bề mặt để ngỏ, kèm lý do «nothing says how many inputs it has», nên điểm đến
và cách lưu cũng ngỏ. Item × view được đề xuất `page`, `read`; Item × remove được đề xuất `inline`, `read`. Câu của xem và
xoá không còn liệt kê điểm đến và cách lưu.

**Lần hai, `createItem` có bốn ô nhập mà đề của lượt thử 17 đòi** (tên, trạng thái, ngày, tổng; đó là đổi mô hình mà màn ấy
cần, ghi vào bản sao để đếm). Câu Item × create đề xuất `dialog` (bốn ô: `carbon` không cho hộp thoại quá bốn ô, `sap-fiori` cho tới tám; câu
nói đó là gợi ý, không phải luật), `edit`, khuôn ấy, `back`, `whole`, `screen`, mỗi giá trị kèm lý do. Đó chính là các khuyến nghị lượt thử
17 đã soạn tay cho câu 1, 2, 5 và 6, và chủ repo đã nhận bằng «Theo khuyến nghị».

| Đếm                                    | Lượt 17 | Lượt 18 | Sau 17.7 (có ô nhập)                          |
| -------------------------------------- | ------- | ------- | --------------------------------------------- |
| Câu chủ repo được hỏi cho màn này      | 10      | 9       | 9                                             |
| Trong đó câu của cặp, do plugin đặt    | 0       | 3       | 3                                             |
| Ô của câu cặp chủ repo phải tự điền    | —       | 4       | 0: cả ba câu đáp được bằng «theo khuyến nghị» |
| Khoá cả repo chưa trả lời, hỏi một lần | (2 câu) | 4       | 4                                             |
| Câu về trang khuôn soạn tay            | (2 câu) | 2       | 2 (chỗ trống, phần máy đọc; giới hạn mới)     |

**Kết luận sau mục 17.7: vẫn cho thấy một phần, nhưng phần được cho thấy lớn hơn.** Màn tạo mới được hỏi 9 câu thay vì 10.
Ba câu của cặp nay có đủ khuyến nghị và lý do, chủ repo đáp được một lời mà không tự điền ô nào, miễn là hành động liệt kê
ô nhập của nó. Hai câu về trang khuôn (chỗ trống, phần máy đọc) vẫn soạn tay. Bốn khoá cả repo vẫn chưa có giá trị khuyến
nghị. Vế «người dựng không phải đoán» vẫn chỉ đứng ở mức lượt thử 17 (không chạy lại) và các phép kiểm của mục 17.2; lần đếm
này không dựng lại màn.
