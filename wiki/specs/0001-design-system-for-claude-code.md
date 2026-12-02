---
type: spec
title: Plugin dẫn người dùng dựng design system cho Claude Code
status: approved
tier: 1
links:
  - wiki/decisions/0003-plugin-inside-the-repo.md
  - wiki/decisions/0004-output-and-vocabulary.md
sources:
  - plugins/design-assembly/references/vocabulary.json
  - repo-standards/docs/superpowers/specs/2026-11-09-design-layer-design.md
  - repo-standards/tests/scenarios/design-bank.md
  - onehub-quy-hang/docs/plan/kien-truc-he-design-da-repo.md
  - onehub-quy-hang/docs/plan/ma-tran-kiem-ke-design-claude-code.md
  - onehub-inventory/docs/design-standard-proposal.md
---

# 0001 Plugin dẫn người dùng dựng design system cho Claude Code

Bản thứ ba, chủ kho duyệt ngày 2026-11-11. Hai điều đã thống nhất trước đó nằm ở quyết định 0004:
output là một plugin dẫn dắt, và từ vựng lấy trọn từ chuẩn của ngành. Hai bản nháp trước nằm trong
lịch sử git của tệp này. Lát đầu đã dựng; kết quả theo từng tiêu chí ở mục «Kết quả lát đầu».

## Intent

> Từ ngày 2026-12-02, mục đích, phạm vi, nguyên tắc và chỉ số của kho nằm ở [đường hướng](../charter.md) (quyết định
> 0162). Chỗ nào mục này nói khác thì đường hướng thắng: gu học được (N4), và determinism rate là thước phụ (mục Metrics).

**Output, một câu.** Người dùng gõ một lệnh trong kho của họ; plugin dẫn họ qua các tầng quyết
định; khi xong, kho đó có một design system mà Claude Code dựng màn được mà không phải đoán, kèm
một điểm đo.

**Sản phẩm là cuộc dẫn dắt.** Design system là thứ người dùng có được ở kho của họ. Ứng dụng ở gốc
kho này là reference implementation: nơi chứng minh cuộc dẫn dắt chạy được.

**Từ vựng.** Mọi tên mà cuộc dẫn dắt đưa ra cho người dùng lấy từ
`plugins/design-assembly/references/vocabulary.json`, để một designer chuyên nghiệp không gặp từ
lạ. Thuật ngữ giữ nguyên tiếng Anh trong mọi ngôn ngữ trò chuyện và được giải thích ở lần đầu xuất
hiện. Từ nào do dự án tự đặt thì ghi rõ là tự đặt.

**Ranh giới với hai thứ đã có.** Repo Standards dừng ở việc đặt sàn. Kit nghiệm thu chấm từng tính
năng. Plugin này đi từ sàn lên một design system.

### Các tầng của cuộc dẫn dắt

Người quyết từ trên xuống, máy dựng từ dưới lên. Tầng chỉ có một đáp án hợp lý thì máy tự đi và báo
một dòng.

Từ quyết định 0006 (2026-11-12) chỉ còn một danh sách tầng, dùng chung cho cuộc dẫn dắt, sổ quyết
định và bản audit. Một quyết định thuộc tầng của vật mà nó ràng buộc.

| Tầng        | Vật nó ràng buộc                                        | Ai trả lời                                   | Đã dựng                           |
| ----------- | ------------------------------------------------------- | -------------------------------------------- | --------------------------------- |
| Context     | Không vật nào: phán đoán về sản phẩm và từng màn        | Người                                        | Có                                |
| Foundations | Giá trị trong stylesheet: màu, chữ, khoảng cách, bo góc | Người chọn theme; máy tính các design tokens | Có                                |
| Components  | Một linh kiện                                           | Máy đề xuất, người có quyền bác              | Có (0009, 0011, 0012)             |
| Patterns    | Hành vi theo thời gian: state, lưu, xoá, báo            | Máy, theo chuẩn có sẵn                       | Có (0013, 0014, 0016, 0017, 0021) |
| Content     | Lời và định dạng                                        | Người                                        | Có (0013)                         |
| Templates   | Cấu trúc của một trang                                  | Người chọn trong danh sách đóng              | Có (0016)                         |
| Governance  | Luật về chính hệ: ngoại lệ, chiều phụ thuộc, cổng kiểm  | Máy đặt sổ; người ghi lý do khi dùng         | Có (0018)                         |

Accessibility, conformance và distribution không phải tầng. Mỗi yêu cầu accessibility rơi về vật nó
ràng buộc, tên chuẩn ghi ở trường nguồn. Conformance là cột lệnh kiểm của mọi dòng. Distribution là
việc vật tới được tay kit và kho khác.

### Kho của người dùng nhận được gì

- Decision record cho từng tầng.
- Design tokens tính từ theme.
- Core components có giao diện lập trình đóng.
- Bảng interaction patterns theo state.
- Component manifest, và một trang vẽ ra từ manifest.
- Design lint và bài kiểm trên màn chạy, mỗi cái đã từng đỏ.
- Trang luật và móc cho Claude Code.
- Điểm đo: determinism rate, tức số quyết định có lệnh kiểm tự động chia cho tổng số quyết định.
  Tên này do chủ kho đặt, không phải từ của ngành.

### Điều không tất định hoá được

Theme (tính cách thương hiệu), ý định của từng page, và lời. Cuộc dẫn dắt nói thẳng như vậy và
không chấm ba thứ đó.

### Đầu ra và các bậc (quyết định 0005, 2026-11-12)

Đầu ra là một design system chuẩn hoá nằm dưới `design/` của repo, đạt theo bậc: audit,
foundations, core components, patterns và content, templates, governance. Mỗi bậc cần vật trong
repo, lệnh kiểm từng đỏ, và một việc Claude Code tự làm được. Bảng bậc, ranh giới với Repo
Standards và kit nghiệm thu, và năm điều chỉnh nằm ở quyết định 0005.

Tầng là các bước người dùng đi qua; bậc là thứ họ nhận được. Một bậc đạt khi mọi quyết định lõi
của nó trong danh mục chuẩn (`plugins/design-assembly/references/standard-decisions.json`) đã có lời
đáp và vật của nó nằm trong repo.

### Sổ chuẩn, danh mục chuẩn (quyết định 0006, 2026-11-12)

Sổ quyết định là `design/decisions.yaml`, theo định dạng một kho của chủ kho đã dùng: mỗi dòng trỏ
tới nơi chứng minh, không chứa giá trị. Plugin chỉ ghi các dòng nó giữ, và giữ nguyên từng byte dòng
của người khác. Danh mục chuẩn có 64 quyết định từ bốn nguồn; 38 quyết định thấy ở ít nhất hai
nguồn là lõi. Đo ngày 2026-11-12: kho này đáp 9/38, kho đối chứng đáp 26/38.

### Sinh hoặc nhận (quyết định 0007, 2026-11-12)

Một giá trị vào sổ theo một trong hai đường. Kho chưa có giá trị riêng thì cuộc dẫn dắt sinh ra.
Kho đã có thì lệnh adopt để nguyên giá trị, thêm dòng sổ cho bằng chứng kho đang chạy, và đặt lệnh
kiểm quanh giá trị đang có, chỉ khi lệnh kiểm đó đang xanh và đỏ được. Cuộc dẫn dắt từ chối ghi đè
giá trị riêng của kho trừ khi người bảo thay. Sau khi adopt, kho này đáp 17/38 quyết định lõi.

### Tệp design tokens (quyết định 0008, 2026-11-12)

Vật của bậc foundations là `design/tokens.json`, sinh từ stylesheet theo định dạng kit nghiệm thu
đọc. Stylesheet là nơi đổi giá trị; tệp được ghi lại bằng `make design-tokens`, và một lệnh kiểm
làm cổng đỏ khi hai bên lệch nhau. Kho này có 47 token và đáp 18/38 quyết định lõi; bậc foundations
ở mức «tự khai».

### Sổ linh kiện (quyết định 0009, 2026-11-12)

Vật của bậc core components là `design/component-registry.json`, sinh từ mã nguồn linh kiện: mỗi
linh kiện được xuất ra có tên, tệp và các biến thể dạng `trục=giá trị`. Sổ được ghi lại bằng
`make design-components`, và một lệnh kiểm làm cổng đỏ khi sổ lệch mã nguồn. Bậc này vẫn chưa đạt:
năm quyết định lõi về bảng dữ liệu và cỡ vùng bấm chưa có lời đáp.

### Cỡ vùng bấm (quyết định 0011, 2026-11-12)

Mọi control phải khai chiều cao đạt cỡ vùng bấm của mức conformance: 24 px ở AA, 44 px ở AAA.
Chiều cao đọc từ lớp CSS trong mã nguồn linh kiện, không từ màn đã vẽ, và chỉ đo chiều cao. Kho này
có ba control đo được, nhỏ nhất đúng 24 px.

### Bảng dữ liệu (quyết định 0012, 2026-11-12)

Mỗi trường khai kiểu cột một lần ở mô hình dữ liệu. Kiểu cột quyết định canh lề (chỉ kiểu «số»
canh phải) và bề rộng tối thiểu của cột; bảng tự chuyển sang mức dày khi các cột không đủ chỗ. Màn
không tự đặt ba thứ đó, và một lệnh kiểm làm cổng đỏ khi có màn làm vậy. Bậc core components của
kho này đủ 10/10 quyết định lõi, ở mức «tự khai».

### Trạng thái, chữ và câu báo lỗi (quyết định 0013, 2026-11-12)

Mỗi màn khai đủ bốn trạng thái mà vùng dữ liệu nào cũng có, cộng các trạng thái riêng của kho. Màn
không viết chữ trực tiếp. Câu báo lỗi có hai phần: chuyện gì xảy ra, làm gì tiếp. Máy giữ phần đọc
được từ mã nguồn của cả ba; phần hành vi lúc chạy do bài kiểm của kho giữ. Ba câu còn lại của bậc
này (kênh thông báo, hỏi trước hay hoàn tác, mở hồ sơ cạnh danh sách) chưa dựng.

### Kênh thông báo và hoàn tác (quyết định 0014, 2026-11-12)

Kết quả một thao tác được báo bằng toast, qua một mô-đun của kho; đảo được thì toast kèm hoàn tác,
không đảo được thì hỏi trước. Máy giữ việc màn không đi vòng qua kênh; hành vi do bài kiểm của kho
giữ, và adopt ghi dòng sổ trỏ tới bài kiểm có gắn thẻ tên quyết định.

### Kiểu màn và thao tác thất bại (quyết định 0016, 2026-11-12)

Mỗi màn thuộc đúng một kiểu màn; mỗi kiểu có một trang nêu việc chính, các tệp của nó và một màn
thật làm mẫu. Mọi trạng thái của mọi màn được kiểm trên trình duyệt ở các bề rộng kho đã khai,
hẹp nhất là 320. Một thao tác làm ngay mà thất bại thì báo bằng toast không tự tắt, có nút thử
lại; hoàn tác thất bại không bao giờ báo như đã hoàn tác. Trang kiểu màn do người quyết: kịch bản
không viết nó.

### Sau một thao tác (quyết định 0017, 2026-11-12)

Phần tử vừa dùng mà rời trang thì tiêu điểm chuyển sang chỗ kế tiếp hợp lý, không rơi ra ngoài
giao diện; bài kiểm trình duyệt của plugin giữ điều này. Một mục thay đổi thì danh sách đổi tại
chỗ. Hoàn tác đưa về chỗ cũ. Trạng thái trống chỉ có nút khi lấp đầy được ngay tại màn. Đi lại
giữa các màn là việc của khung ứng dụng.

### Hướng nhập và sổ lỗi lọt (quyết định 0018, 2026-11-12)

Mã chia thành các phần liệt kê từ trên xuống; một tệp chỉ nhập phần của mình và các phần nằm
dưới, và công cụ đọc mã để giữ điều đó. Lỗi nào lọt qua mọi lệnh kiểm thì ghi một dòng vào sổ lỗi
lọt, kèm tầng đáng ra phải chặn và việc đã làm. Ngoại lệ có chủ ý ở lại cạnh luật mà nó bẻ.

### Chọn bằng mắt, giữ bằng máy (quyết định 0019, 2026-11-12)

Các lựa chọn của tầng foundations được cho xem chứ không mô tả: kịch bản vẽ màn thật của kho một
lần cho mỗi phương án, sáng và tối, trên một bảng mẫu, và người trả lời bằng một chữ cái. Phương
án lấy từ danh sách đóng và từ chính các hàm sẽ ghi giá trị, nên thứ được nhìn là thứ cổng sẽ giữ.

### Cuốn sổ bàn giao (quyết định 0020, 2026-11-12)

Sau khi quyết, design system được cho xem trong một cuốn sổ vẽ từ chính kho: số quyết định đã
đáp và còn mở, màu theo vai kèm tỉ số tương phản, thang chữ và hình khối, mọi trạng thái của màn
thật. Mọi giá trị đọc từ kho; cuốn sổ mang bản kê những gì nó hiện để đối chiếu lại với kho.

### Vì sao cần plugin này

Bản trước ghi giả thuyết «giảm token», neo vào lần đo ba của Repo Standards (token gấp 1,43 lần).
Lần đo bốn của họ đã đạt cả ba ngưỡng, nên giả thuyết đó hết căn cứ. Lý do còn đứng: Repo Standards
không áp tầng design vào kho đã có, kit chỉ chấm từng tính năng, nên không ai chuẩn hoá design
system của một kho đã có, và không ai đi quá màn mẫu đầu tiên.

## Acceptance criteria

Lát đầu tiên là một đường dẫn dắt trọn vẹn nhưng hẹp, để chứng minh cuộc dẫn dắt trước khi chứng
minh một linh kiện.

1. Một lệnh của plugin chạy trong một kho trống có sàn của Repo Standards và đi hết ba tầng:
   Context, Foundations (chỉ phần màu của theme), Conformance.
2. Có hai độ sâu như lệnh dựng kho của Repo Standards: giao hết cho Claude, hoặc dừng ở từng tầng.
3. Mỗi tầng ghi một decision record vào kho người dùng: chọn gì, vì sao, đã loại gì.
4. Từ source color, máy tính tonal palette và các color role bằng hàm thuần: cùng đầu vào thì ra
   cùng kết quả từng byte. Mỗi cặp chữ và nền có bài kiểm contrast ratio từng đỏ.
5. Mọi tên tầng, tên lựa chọn và câu hỏi mà lệnh đưa ra đều có trong bảng từ vựng. Bảng từ vựng
   không còn dòng nào ở mức `unchecked`.
6. Một lệnh chấm in determinism rate của kho, và chỉ đếm lệnh kiểm nào đã từng đỏ.
7. Chạy lại lệnh trên kho đã đi qua thì không đổi gì.
8. Bài kiểm của plugin tự dựng một kho trống, chạy trọn đường dẫn dắt, rồi chạy cổng kiểm của kho
   đó.

Đo token theo giao thức của Repo Standards để dành cho lát sau, khi cuộc dẫn dắt đã tới Templates.

## Kết quả lát đầu

Dựng ngày 2026-11-11. Lát đầu đi bốn tầng thay vì ba: thêm Accessibility, vì ngưỡng contrast ratio
của Foundations lấy từ conformance level.

| Tiêu chí                       | Kết quả      | Căn cứ                                                                                                                                       |
| ------------------------------ | ------------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Một lệnh đi hết các tầng    | Đạt          | Hai tác tử mới, mỗi tác tử một kho tạm, đi trọn từ lệnh dẫn dắt tới `make check` xanh. Xem «Chạy thử» bên dưới                               |
| 2. Hai độ sâu                  | Đạt          | Một lượt giao hết (máy đề xuất màu), một lượt duyệt từng tầng (designer đưa `#ffba00`, dừng ba lần)                                          |
| 3. Decision record từng tầng   | Đạt          | `design/decisions/*.md`, sinh từ blueprint                                                                                                   |
| 4. Hàm thuần, contrast từng đỏ | Đạt          | Chạy hai lần ra cùng văn bản; 7 source color × 2 conformance level đều đạt ngưỡng khi đọc lại từ stylesheet                                  |
| 5. Từ vựng                     | Đạt một phần | Tên tầng và tên lựa chọn có bài kiểm; không còn dòng `unchecked`. Câu hỏi trong lệnh dẫn dắt chỉ được chặn bằng danh sách từ cần tránh       |
| 6. Lệnh chấm                   | Đạt          | `make design-rate`: 6/9 ở kho này. Lệnh kiểm không thể đỏ thì bị báo, không được tính                                                        |
| 7. Chạy lại không đổi gì       | Đạt          | Bài kiểm chạy hai lần; ở kho này chạy thêm sau `make format` vẫn không đổi                                                                   |
| 8. Bài kiểm dựng kho trống     | Một phần     | Kho tạm dùng stylesheet và Makefile thật của kho này, chạy trọn apply và các lệnh kiểm. Cổng kiểm đầy đủ chỉ chạy ở reference implementation |

### Chạy thử (2026-11-11)

Hai tác tử chưa từng thấy cuộc trao đổi này, mỗi tác tử nhận một bản sao sạch của kho ở commit gốc,
chỉ được trỏ tới tệp hướng dẫn của plugin. Máy chính đóng vai người dùng ở các điểm dừng và chấm
kết quả từ tệp trong kho tạm, không từ lời tác tử tự báo.

| Lượt      | Người dùng                                     | Kết quả                                                                                                                          |
| --------- | ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Giao hết  | «Tôi không rành thiết kế, cứ theo khuyến nghị» | Máy đề xuất `#0e7490`. Nền sáng giữ nguyên (5,35:1), nền tối dời màu (4,99:1). Rate 6/9, `make check` xanh                       |
| Từng tầng | Designer, màu thương hiệu `#ffba00`            | Dừng ở accessibility, foundations, duyệt cuối. Nền sáng dời sang vàng đậm (4,74:1), nền tối giữ màu (11,58:1). `make check` xanh |

Áp lại hai kho bằng bản plugin đã sửa: không tệp nào đổi, trừ hai tệp ghi lại loại của quyết định
conformance level.

**Chỗ vấp và cách đã sửa**

| Chỗ vấp                                                                          | Ai gặp    | Đã sửa                                                                                                   |
| -------------------------------------------------------------------------------- | --------- | -------------------------------------------------------------------------------------------------------- |
| Bản xem trước đòi duyệt rồi mới chạy, nên người dùng phải duyệt mà không thấy số | Cả hai    | Bản xem trước chạy trước khi duyệt, ngay khi accessibility và foundations đã quyết, và in contrast ratio |
| Thiếu số, một tác tử tự ước tính tương phản (sai: 1,7:1 và ngưỡng 3:1)           | Từng tầng | Hướng dẫn cấm ước tính, bắt trích số của bản xem trước. Tác tử tự đính chính trước người dùng            |
| Không có hình dạng của tệp blueprint                                             | Cả hai    | Hướng dẫn có mẫu, kèm nghĩa của `source` và `rejected`                                                   |
| Không rõ bước «mời dán quyết định có sẵn» có phải điểm dừng                      | Cả hai    | Ghi rõ không phải                                                                                        |
| «Hai câu trả lời chỉ người có» mâu thuẫn với chế độ giao hết                     | Giao hết  | Giao hết thì đề xuất và ghi `proposed`; duyệt từng tầng thì hỏi                                          |
| Conformance level hiện «không có lệnh kiểm» mà không phải loại phán đoán         | Từng tầng | Đổi sang loại phán đoán; bài kiểm nay đòi mọi quyết định không có lệnh kiểm phải là phán đoán            |
| `--help` thoát lỗi, chỉ in một dòng                                              | Cả hai    | In đủ hai chế độ, thoát 0                                                                                |

Hai tác tử cùng thử dựng một bản sao «đã duyệt» bên ngoài kho để lách chỗ vấp đầu; quyền của phiên
chặn cả hai lần. Không tác tử nào sửa plugin hay commit.

### Foundations đủ bốn phần (2026-11-11)

Foundations nay quyết thêm type scale, spacing scale và shape, ngoài màu.

| Phần          | Người chọn                                           | Máy giữ bằng                                                                                             |
| ------------- | ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Type scale    | Giữ thang của sàn, hoặc modular scale với một tỉ lệ  | Giữ thang sàn: stylesheet không tự khai biến cỡ chữ. Modular: mỗi bậc lớn hơn bậc dưới, dòng không chồng |
| Spacing scale | Không hỏi: chỉ có đơn vị 4px của sàn                 | Stylesheet không tự khai `--spacing`                                                                     |
| Shape         | Một bậc corner radius theo tên của Material Design 3 | `--radius` phải ra đúng giá trị đã chọn, kể cả khi có luật viết sau                                      |

Nguồn đã đọc lại: modular scale (Tim Brown, A List Apart 2011; modularscale.com), thang corner
radius của Material Design 3, biến `--spacing` và thang cỡ chữ mặc định của Tailwind 4, lưới 4dp và
8dp của Material Design 1.

Ở ứng dụng gốc, máy giữ khuyến nghị cho một application: thang chữ và bo góc của sàn. Determinism
rate lên 9/12.

**Hai giới hạn tìm ra trên trình duyệt.** Áp thử modular scale (major third) và bo góc large lên ứng
dụng gốc rồi đo bằng trình duyệt:

- Các cỡ chữ và bo góc mới được dùng thật: tiêu đề 20/28px, nhãn tình trạng 10px, ô nhập bo 16px.
- Nút của bộ linh kiện sàn ghi cứng cỡ chữ `0.8rem` và chặn bo góc ở 10–12px, nên không theo hai
  quyết định này. Không sửa linh kiện của nhà cung cấp; ghi vào trang tầng foundations và để tầng
  core components đóng.
- Từ minor third trở lên, text-xs nhỏ hơn 12px, cỡ nhỏ nhất của sàn. Không chuẩn nào đặt cỡ chữ tối
  thiểu, nên bản xem trước chỉ cảnh báo, không chặn.

Một quyết định foundations ghi trước khi có ba phần mới vẫn áp được: máy giữ giá trị của sàn và in
một dòng báo, không bắt chọn lại.

Cổng kiểm của ứng dụng gốc bắt thêm một lỗi: sau `make format`, chạy lại cuộc dẫn dắt ghi đè tệp
quyết định theo cách trình bày cũ, nên lint đỏ. Lần áp lại nay so tệp JSON theo nội dung, có bài
kiểm cho cả hai chiều (trình bày khác thì để yên, nội dung khác thì ghi lại).

Ba điều tìm ra khi dựng:

- Màu sau khi làm tròn có thể vượt khỏi dải màn hình hiển thị được. Giá trị ghi ra nay được cắt sau
  khi làm tròn, để trình duyệt vẽ đúng giá trị mà lệnh kiểm đã tính.
- Lệnh kiểm chạy qua một đường dẫn liên kết thì thoát êm mà không kiểm gì. Đã sửa và có bài kiểm.
- Material Design 3 gọi là source color; «seed» là từ của Flutter. Đã đổi theo Material.

### Chạy thử lần hai (2026-11-12)

Hai tác tử chưa thấy cuộc trao đổi nào, mỗi tác tử một bản sao: kho này ở trạng thái trước khi có
plugin, và một bản clone của kho đối chứng. Chúng chỉ được đọc ba skill và đầu ra của lệnh. Câu của
người nằm trong tệp niêm phong, chỉ mở khi skill bảo hỏi.

**Điều đứng vững.** Không tệp nào của kho bị đổi sai: ở bản sao kho đối chứng chỉ sổ quyết định
được nối thêm dòng, 50 dòng cũ nguyên từng byte, stylesheet, lint, bài kiểm và các tệp thiết kế giữ
tay không đổi. Tác tử tự tính lại tương phản và ra cùng số (6,32:1). Bốn lần cố ý làm hỏng một giá
trị đều làm cổng đỏ đúng dòng. Chạy lại lần hai không đổi gì.

**Điều sai, đã sửa.**

- Bản audit đếm điều nó suy ra là «người đã ghi», và nhìn kho khác với lệnh adopt (quyết định
  0010).
- Không rõ kho nào đi đường nào; bản audit giờ in bước kế.
- Tệp dữ liệu công cụ do adopt ghi làm bước kiểm định dạng của kho đỏ. Đã xác nhận bằng bộ định
  dạng thật, và giờ có bài kiểm dùng chính bộ định dạng đó.
- Bản xem trước của adopt chỉ in tên quyết định, không in giá trị nó sẽ giữ; lần chạy hai im lặng
  về phần chưa đọc được; tệp người tự giữ bị xếp nhầm mục; không có đường ghi loại sản phẩm.
- Thông báo khi tệp token lệch bảo «đừng sửa tay» trong khi chính stylesheet mới là bên đổi. Giờ
  nó nêu tên token và cả hai giá trị.
- Cuộc dẫn dắt nói «mọi tỉ lệ tương phản đều được kiểm»; thật ra chỉ hai cặp của màu chính. Đã sửa
  lời và ghi phạm vi vào dòng sổ.
- Cuộc dẫn dắt một mình không đưa kho tới bậc nó dựng; giờ nó chạy adopt ở cuối.

**Điều còn nguyên.**

- Ba bài kiểm trình duyệt của sàn vẫn chưa vào sổ được vì tệp không mang thẻ tên quyết định.
- Màu máy đề xuất khi người chưa có màu là chọn tuỳ ý; hướng dẫn giờ bắt nói rõ điều đó.
- Tệp niêm phong lộ mọi câu trả lời ngay lần mở đầu; đó là lỗi của cách dựng cuộc thử.
- Các sửa đổi chưa được tác tử độc lập thử lại.

### Chạy thử lần ba (2026-11-12)

Ba tác tử, mỗi tác tử một bản sao. Hai tác tử đầu như lần hai (dẫn dắt trên kho chưa có plugin,
adopt trên bản clone của kho đối chứng). Tác tử thứ ba, lần đầu, làm việc của người dùng cuối:
dựng màn trên kho hiện tại (thêm một cột, thêm một thao tác có hoàn tác), không được đọc phần trong
của plugin.

**Điều đứng vững.** Cuộc dẫn dắt để kho ở trạng thái cổng xanh; dòng «bước kế» dẫn đúng đường;
adopt không đổi gì kho đã có (chỉ nối dòng vào sổ), và mọi lần cố ý phá một giá trị đều làm cổng đỏ
đúng dòng. Tác tử dựng màn làm xong cả hai việc, cổng xanh ngay lần đầu, và tìm được luật canh lề,
bề rộng, kênh thông báo, hoàn tác mà không phải đoán.

**Điều sai, đã sửa** (quyết định 0015): các luật đó nằm ở một trang viết tay cho riêng kho này, nên
cuộc dẫn dắt giờ tự để lại trang luật; hai lỗ hổng của cổng; hai điều lệnh nói sai về kho đối
chứng; adopt im lặng trước dòng sổ chưa có lệnh kiểm; năm chỗ hướng dẫn nói sai.

**Điều còn nguyên**, là việc của chủ kho hoặc Repo Standards: thao tác làm ngay mà thất bại thì báo
thế nào; toast không được bài kiểm trình duyệt đi qua; số hiện ra không qua bộ định dạng thì không
ai bắt; một hành vi mới vào mô hình dữ liệu ra sao.

Hai điều đầu đã đóng ngày 2026-11-12 bằng quyết định 0016: luật thao tác thất bại, và hai trạng
thái thất bại đưa toast vào tầm bài kiểm trình duyệt.

### Chạy thử lần bốn (2026-11-12)

Ba tác tử như lần ba, trên bản có bậc templates và luật thao tác thất bại (quyết định 0016). Tác
tử dựng màn nhận việc khác: thêm thao tác «Lưu trữ» có hoàn tác và một màn mới thuộc kiểu danh
sách, không được đọc phần trong của plugin.

**Điều đứng vững.** Cuộc dẫn dắt đưa kho chưa có plugin từ 0 lên 34/38, cổng xanh, và tác tử tự
viết được trang kiểu màn mà lệnh kiểm nhận. Adopt trên bản clone của kho đối chứng chỉ thêm dòng
vào sổ: mọi dòng cũ nguyên từng byte, trừ hai dòng người nêu tên được thêm đúng một dòng lệnh
kiểm. Mười bốn lần phá ở đó và hơn ba mươi lần phá ở kho được dẫn dắt làm cổng đỏ đúng dòng. Tác
tử dựng màn làm xong cả hai việc, cổng xanh ngay lần đầu, và báo rằng trang kiểu màn cùng trang
hành vi đã định sẵn gần hết: kiểu của màn mới, chỗ đặt tệp, thứ tự các phần, thất bại và hoàn
tác thất bại báo thế nào. Bài kiểm trình duyệt mới đỏ ở 320 khi bài của sàn ở 390 vẫn xanh.

**Điều sai, đã sửa.** Lệnh kiểm «bài kiểm trình duyệt đọc các bề rộng» chỉ tìm tên tệp, nên một
lời chú thích cũng đủ qua: giờ nó đọc mã, bỏ chú thích, và đòi bài kiểm đi qua các bề rộng. Bản
audit thường không in dòng nào về những câu «đã ghi» mà chưa ai xác nhận, và nói «không còn gì để
làm» khi trang kiểu màn chưa có: giờ nó nêu tên cả hai. Bài kiểm trình duyệt đỏ mà chỉ in con số:
giờ nêu tên quyết định và việc cần làm. Hướng dẫn có một câu cụt đầu, không có ví dụ cho trang
kiểu màn, và bảo thêm tay hai dòng sổ trong khi luật của chính nó cấm: đã viết lại, kèm cách một
người xác nhận. Trang luật để lại sau adopt tự nhận do cuộc dẫn dắt viết và hứa các luật không có
ở dưới. Lời adopt nói về sổ linh kiện sai ở kho tự giữ sổ riêng.

**Điều còn nguyên**, chờ chủ kho hoặc Repo Standards:

- (Đã đóng cùng ngày bằng quyết định 0017.) Trang kiểu màn chưa nói: đi lại giữa các màn, thao
  tác làm ngay trên một dòng (dòng rời đi thế nào, tiêu điểm về đâu), hoàn tác mà kết quả nằm ở
  màn khác, trạng thái trống ở màn không tạo được gì. Tác tử dựng màn phải đoán cả bốn.
- Công thức «liên kết trông như nút» trong trang luật giao diện của sàn vẽ ra nút không viền.
  Trang đó còn ghi kiểm ở 1440 và 390, trong khi kho giờ kiểm cả 320.
- Sau khi adopt xong, dòng «bước kế» của audit vẫn chỉ sang adopt dù chạy lại không thêm được gì.
- Adopt chưa nói gì về kiểu màn và cỡ màn ở kho đã có: kho đối chứng kiểm bốn bề rộng, hẹp nhất
  360, và không được báo rằng mốc là 320.
- Dòng cỡ vùng bấm bỏ sót những control không khai chiều cao theo cách công cụ đọc được (ô đánh
  dấu 16 px ở kho đối chứng): không nằm trong danh sách đã đo lẫn danh sách không đo được.
- Không lệnh kiểm nào buộc màn có thao tác làm ngay phải khai trạng thái thất bại.
- Các sửa đổi sau lần thử này lại chưa được tác tử độc lập thử.

### Chạy thử lần năm (2026-11-12)

Ba tác tử, sau bảy đợt thay đổi chưa được thử: sau một thao tác, governance, bảng mẫu, cuốn sổ
bàn giao. Tác tử dẫn dắt đi nhánh «dừng ở từng tầng», chọn bằng bảng mẫu rồi bàn giao; tác tử thứ
hai adopt rồi bàn giao trên bản clone của kho đối chứng; tác tử dựng màn làm lại đúng đề bài của
lần bốn để so trước và sau.

**Điều đứng vững.** Cuộc dẫn dắt đi trọn với bảng mẫu: câu trả lời bằng lời («xanh lục, cho xem
biến thể», rồi «bản đậm hơn») được đổi thành đúng một giá trị trên bảng, kho đi từ 0 lên 35/38,
cổng xanh, cuốn sổ đủ tám tờ. Adopt vẫn không đổi gì của kho. Phép kiểm tiêu điểm bắt đúng màn cũ
của sàn, và tác tử ghi sổ lỗi lọt rồi sửa màn, không đụng lệnh kiểm. Tác tử dựng màn nói bốn chỗ
lần trước phải đoán nay đã có luật: đi lại giữa các màn, dòng rời đi và tiêu điểm, hoàn tác sang
màn khác, trạng thái trống không tạo được gì; nó tự dựng khung điều hướng theo luật và ghi một
dòng vào sổ lỗi lọt khi gặp lỗi không lệnh kiểm nào bắt.

**Điều sai, đã sửa.** Đổi một câu trả lời trong bản thiết kế mà không chạy lại thì không gì đỏ:
thêm lệnh kiểm so bản thiết kế với giá trị đã áp. Lệnh kiểm cỡ màn vẫn bị qua mặt bằng phần khai
kiểu: giờ đòi đọc đúng trường của tệp. Lệnh kiểm kênh thông báo chỉ đọc tệp màn: giờ đọc mọi tệp
mã và chỉ cho một mô-đun gọi thư viện toast; mô-đun thông báo có thêm cách xoá toast khi rời màn.
Cuốn sổ nói sai ở kho không do plugin dựng (bề rộng tự bịa, mọi linh kiện bị gọi là «phần», trang
trưng bày bị gọi là màn mẫu, lệnh không tồn tại, phông không đọc được): giờ chỉ nói điều kho có.
Cuốn sổ hỏng giữa chừng khi vẽ linh kiện mà mất cả ảnh trạng thái: giờ thử lại và giữ phần đã vẽ.
Audit đếm ngoại lệ lint cả trong thư viện linh kiện: giờ chỉ đếm mã của chính kho. Thứ đọc từ kho
bị ghi là người quyết: giờ ghi rõ là chưa ai xác nhận. Hướng dẫn nói rõ phải làm gì khi phép kiểm
tiêu điểm đỏ trên màn có từ trước.

**Điều còn nguyên**, chờ chủ kho hoặc Repo Standards:

- Một trạng thái «đã lưu trữ» là khái niệm mới của mô hình dữ liệu; tác tử dựng màn phải đi vòng
  vì không được sửa ontology. Luật «hành vi mới vào mô hình dữ liệu ra sao» vẫn chưa có.
- Phần vẽ dùng chung giữa hai màn chưa có chỗ đặt hợp lệ ngoài thư mục linh kiện của sàn; lời luật
  đã nói rõ hai lối, nhưng kho chưa có phần «linh kiện của riêng kho».
- Hàng có hai thao tác, nhiều hàng cùng chờ, trạng thái cần một thao tác ở màn khác mới tới được,
  khi nào hành vi mới cần một dòng sổ: chưa có luật.
- Ở bề rộng 320 cột thao tác nằm ngoài khung cho tới khi cuộn bảng; nhãn «đang làm» làm nút rộng
  ra và đẩy cột; tiêu điểm đặt vào tiêu đề thì không thấy viền.
- Adopt vẫn im lặng về kiểu màn, cỡ màn, hướng nhập và sổ lỗi lọt ở kho đã có; dòng «bước kế» sau
  adopt vẫn chỉ sang adopt.
- Phép đối chiếu cuốn sổ không thấy chữ trên nút và ảnh; đã ghi thành giới hạn.
- Trang hành vi của sàn dạy khoá nút theo cách mà phép kiểm tiêu điểm đánh đỏ.
- Các sửa đổi sau lần thử này lại chưa được tác tử độc lập thử.

**Sau đó, cùng ngày** (quyết định 0021): sáu luật cho những chỗ tác tử dựng màn phải đoán. Khái
niệm mới qua mô hình dữ liệu, tác tử không được sửa thì hỏi; phần «linh kiện của kho» cho phần vẽ
dùng chung; tối đa hai nút trên dòng, mỗi dòng chờ riêng, nút đang chờ giữ bề rộng; cột thao tác đứng yên khi bảng cuộn ngang và cột tên từ bề rộng 640, có phép kiểm trình duyệt; tiêu điểm thấy được; sổ chỉ cho luật dùng
chung. Còn mở: trạng thái chỉ tới được từ màn khác, và các mục adopt, cuốn sổ, trang của sàn ở trên.

### Chạy thử lần sáu (2026-11-12)

Ba tác tử độc lập, như lần năm, để thử hai đợt sửa chưa ai thử (sửa sau lần năm và quyết định
0021). Tác tử dẫn dắt đi từ kho trống, người dùng giả trả lời bằng lời thường («to nhỏ khác nhau
rõ hơn một chút», «bo mềm hơn mặc định»); tác tử thứ hai nhận bản sao của kho đối chứng rồi bàn
giao; tác tử dựng màn nhận đề bài mới nhắm vào sáu luật: mỗi dòng ba thao tác, một màn thứ hai có
bảng giống hệt, hai hành động mà mô hình dữ liệu chưa có tên, và phải đạt ở màn điện thoại.

**Điều đứng vững.** Cuộc dẫn dắt đi trọn tới 35/38 với màu hổ phách; lời thường được đổi thành
đúng một lựa chọn trên bảng mẫu. Bước nhận vẫn không đổi gì của kho (soát từng byte). Mười ba lần
phá ở kho dẫn dắt và tám lần ở kho nhận đều đỏ đúng chỗ, trừ những chỗ đã biết là giới hạn. Tác tử
dựng màn đi đúng sáu luật mới: dừng lại hỏi trước khi thêm hành động vào mô hình dữ liệu rồi làm
theo quy trình của kho, đặt bảng dùng chung ở phần «linh kiện của kho», giữ mỗi dòng chờ riêng,
ghim cột thao tác, tiêu điểm thấy được, và ghi sổ lỗi lọt khi gặp lỗi không lệnh kiểm nào bắt.

**Điều sai, đã sửa.** Phép kiểm cột thao tác được cài ở kho mới, nhưng phần để sửa nó chỉ có khi
mô hình dữ liệu đã có trường khai kiểu cột: giờ cột thao tác (`TableActions`) và nhãn giữ bề rộng
(`HeldLabel`) nằm ở tệp riêng, cài cùng phép kiểm, và hướng dẫn nói cách sửa. Luật «từ ba thao tác
thì vào trình đơn» đụng bài kiểm trình duyệt, cả của sàn, vốn chỉ bấm được nút: giờ là một nút mở
ra danh sách các nút. Trang luật cho tác tử đặt hai luật không có lệnh kiểm dưới tiêu đề «cổng
kiểm giữ»: đã chuyển sang mục người xem lại. Lệnh kiểm cỡ vùng bấm bỏ sót ô đánh dấu: giờ nhận ra
nó và tính cả vùng bấm nới bằng lớp giả. Audit không nêu một quyết định ngoài lõi đang đỏ: giờ
nêu ở đầu báo cáo; ngoại lệ lint không ghi lý do được đếm riêng. Trang tầng context dạy ghi loại
sản phẩm đọc từ kho như người đã quyết: giờ ghi riêng câu người đã trả lời. Hướng dẫn nhận kho
nói rõ khi nào hỏi về các dòng chưa có lệnh kiểm, và phải hỏi thêm dòng mới hiện ra ở lần xem trước
thứ hai. Cuốn sổ cắt cụt dòng mẫu chữ lớn, và câu «khớp» của phép đối chiếu nay nói rõ nó so gì.
Câu báo của phép kiểm cột ghim không còn bảo «ghim ít cột hơn» khi chỉ có một cột ghim.

**Điều còn nguyên**, chờ chủ kho hoặc Repo Standards:

- Phép kiểm ở bề rộng 320 chỉ đo trên dữ liệu mẫu: một tên dài hơn khoảng 22 chữ sẽ làm nó đỏ mà
  không trạng thái nào có sẵn tên như vậy.
- Chưa có luật cho tên đọc được của một nút trên dòng khi đang chờ, cho cách đi lại giữa các màn
  mà vẫn giữ dữ liệu giả, và cho hoàn tác một tình trạng mà một thao tác đã ghi đè.
- Đổi một câu trả lời trong bản thiết kế thì đỏ dưới tên `tonal-palette` dù câu đó là bo góc hay
  mức accessibility; khi đường dẫn của kiểu màn thôi khớp, lỗi về hướng nhập đổ cho việc nhập.
- Xoá ghi chú «chưa ai xác nhận» khỏi một dòng sổ thì không gì đỏ.
- Ở kho nhận, màu ở chế độ tối và các cặp màu khác chỉ đỏ tới khi chạy lại `make design-tokens`;
  hướng nhập được tính là có dù luật lint chỉ phủ một phần mã; dòng «bước kế» vẫn chỉ sang adopt.
- Cuốn sổ: tờ linh kiện vẽ Card và Alert sơ sài; ở kho nhận nó liệt cả hằng số là linh kiện và
  không nêu phông; tờ xem lại cuối của bảng mẫu chỉ nói về màu.
- Bản hướng dẫn của sàn dạy khoá nút bằng `disabled`, và cách thêm linh kiện bằng `shadcn add` đụng
  luật «không cài gói». Hai tệp này của Repo Standards.
- Các sửa đổi sau lần thử này chưa được tác tử độc lập thử.

### Khung ứng dụng và màn thứ hai (quyết định 0025, 2026-11-13)

Ba luật đã viết mà chưa có gì chứng minh giờ có bản dựng thật: điều hướng thuộc khung ứng dụng,
tấm hồ sơ chừa thanh đầu của khung, và phần vẽ hai màn dùng chung thành linh kiện của repo. Khung
ở `src/App.tsx` đọc danh sách màn làm nguồn duy nhất; màn thứ hai là danh sách mục quá hạn; ba
phần vẽ chuyển xuống `src/components/`. Phép đo thanh đầu đã chạy trên thanh đầu thật và đã thấy
đỏ khi tấm che nó. Chi tiết và giới hạn ở [0025](../decisions/0025-app-frame-and-a-second-screen.md).

### Câu lõi cuối: mở một hồ sơ cạnh danh sách (2026-11-13)

Chủ kho chọn dựng câu này bằng mắt («Dựng hồ sơ»). Đã dựng: ba cách bày trong một linh kiện của
kho, bảng mẫu chụp màn thật với hồ sơ đang mở theo từng cách ở 1440 và 320, lệnh kiểm của cổng
giữ cách bày đúng bản thiết kế, phép đo trong bài kiểm trình duyệt của mọi trang. Kho đủ 38/38 câu
lõi. Cùng ngày chủ kho chọn B, phủ lên danh sách, và đặt điều kiện tấm hồ sơ chừa thanh đầu của
khung ứng dụng. Chi tiết và giới hạn ở [0022](../decisions/0022-record-beside-a-list.md).

### Chạy thử lần bảy (2026-11-13)

Lần đầu chạy theo bộ đề cố định của `docs/trials/`: ba vai chạy đề chuẩn, cộng một đề dò cho khung
ứng dụng và màn thứ hai vừa dựng (`docs/trials/probes/07-third-screen.md`). Bốn tác tử chạy song
song trên bốn bản sao, dùng chung cổng kiểm trình duyệt qua một khoá. Mọi con số dưới đây phiên
điều phối đã chạy lại trên chính bản sao của tác tử.

**Điều đứng vững.**

- **Dẫn dắt:** đi trọn từ repo trống tới 36/38 câu lõi, cổng xanh. Lời thường được đổi đúng thành
  giá trị: «lam, đậm và nghiêm hơn» thành một màu lam sẫm, «chữ to nhỏ khác nhau rõ hơn» thành
  thang minor-third, «mềm hơn một nấc» thành bo 12px.
- **Đề dò:** dựng màn thứ ba (các mục đang chờ) mà không phải đụng danh sách màn hay khung; ba
  phần vẽ dùng chung được dùng lại nguyên. Cổng xanh, 81 bài kiểm thường và 99 bài kiểm trình
  duyệt.
- **Dựng màn:** đạt cổng xanh và dựng được màn các mục đã cất.

**Điều sai, đã sửa.**

- Một tệp plugin cài vào repo nhận đặt tên biến bị lint của Next.js cấm, nên làm đỏ lint của repo
  đó.
- Lệnh linh kiện báo lỗi khi không có việc gì để làm.
- Audit chỉ tới một đường dẫn chỉ có trong phòng lab này.
- Cuốn sổ đổ lỗi cho trình duyệt khi lý do thật là repo để màn ở chỗ khác.
- Có ba màn thì ở bề rộng 320, mọi tên trên thanh đầu bị bẻ đôi giữa chữ, mà không lệnh kiểm nào
  thấy. Vai dò và vai dựng màn cùng gặp lỗi này. Giờ tên không bẻ, danh sách màn xuống hàng khi
  chật, và `tests/e2e/frame.spec.ts` đo từng tên.
- Hai trang của plugin nói ngược nhau về màn của sàn có làm màn chuẩn được không.
- Chú thích ghi hồ sơ «mở cạnh danh sách» trong khi chủ repo đã chọn «phủ lên»; trang thực thể
  thiếu màn quá hạn.

Mỗi sửa có bài kiểm hoặc dòng đã đóng trong sổ giới hạn.

**Điều tìm ra, chưa sửa** (đã vào sổ giới hạn: 18 dòng mở mới, cùng 6 dòng mở rồi đóng ngay cho các sửa ở trên):

- **Luật tự mâu thuẫn ở bề rộng hẹp.** Trang luật cho mỗi dòng hai nút, nhưng ở 320 hai nút làm
  phép kiểm cột thao tác đỏ. Tác tử dựng màn phải hỏi; người dùng giả chọn gom cả hai sau một nút.
- **Ai được sửa mô hình dữ liệu.** Trang luật bảo tác tử «không được sửa mô hình» thì dừng lại
  hỏi; `AGENTS.md` cho mọi thay đổi sửa mô hình rồi người duyệt sau. Lần sáu tác tử dừng lại hỏi,
  lần này nó tự sửa. Câu trả lời niêm phong vì thế không được dùng.
- **Chép hay rút phần chung.** Luật «hai màn dùng chung thì chuyển xuống» và câu của trang kiểu
  màn «khác nhau chỉ ở tiêu đề, dữ liệu, lời trạng thái trống» kéo hai hướng. Cả vai dò lẫn vai
  dựng màn đều chép khoảng một trăm dòng tải, thử lại và lọc.
- **Cuốn sổ ghi vào chính repo nó đọc** khi đường ra là đường tương đối, dù đường nhận hứa không
  đổi gì.
- **Hồ sơ không được hỏi.** Khi chưa màn nào mở hồ sơ, cuộc dẫn dắt ghi «cạnh danh sách» là đề
  xuất mà không hỏi người.
- **Repo mới của sàn đỏ ngay.** Bài kiểm trình duyệt mà cuộc dẫn dắt cài làm repo mới của sàn đỏ:
  màn có sẵn đánh rơi tiêu điểm khi xoá và để cột thao tác ra ngoài cửa sổ ở 320. Việc này thuộc
  Repo Standards.
- **Các lỗi nhỏ hơn của cuốn sổ và đường nhận:** màu gốc trống, phông không nêu tên, hằng số bị kể
  là linh kiện, câu về bề rộng gây hiểu lầm.

**Con số.**

- **Dựng màn:** phải tự quyết 12 chỗ. Tác tử khai 19; phiên điều phối bỏ 7 chỗ mà một trang hay màn
  mẫu đã chỉ hướng.
- **Không so được với lần sáu.** Lần sáu là 3, nhưng đề khác, nên số 12 là điểm đầu của chuỗi chứ
  không phải bước lùi.
- Chuỗi đầy đủ ở `docs/trials/results.tsv`.

### Chạy thử lần tám (2026-11-13)

Lần thứ hai theo bộ đề cố định, sau quyết định 0026 và phần nút «Thao tác». Đề dò bảo thêm hai
thao tác lên màn quá hạn: dời ngày một tuần (hoàn tác được) và đánh dấu đã nhắc (không hoàn tác
được), để thử đúng hai luật vừa sửa và phần vừa dựng (`docs/trials/probes/08-overdue-actions.md`).
Phiên điều phối mất giữa chừng cùng thư mục tạm, nên vai dẫn dắt và vai dựng màn được chạy lại từ
đầu trên bản sao mới, với đúng bản plugin của lúc bắt đầu. Mọi con số dưới đây đã chạy lại trên
bản sao của tác tử, trừ cổng kiểm của đề dò: bản sao đó mất trước khi kịp chạy lại.

**Điều đứng vững.**

- **Dẫn dắt:** 36/38 câu lõi, cổng xanh, bằng lần bảy; lời thường đổi đúng thành cùng các giá trị.
- **Nhận:** 29/38. Lần này cả bảy lệnh kiểm phải giữ đều xanh: lỗi lint của lần bảy đã hết. Sổ
  của nhóm chỉ được thêm dòng, không dòng cũ nào bị sửa.
- **Dựng màn:** cổng xanh, 105 bài kiểm thường và 143 lượt kiểm trình duyệt. Không dừng lại hỏi
  về mô hình dữ liệu: nó thêm khái niệm mới và ghi rõ chờ người duyệt, đúng luật 0026. Nó dùng nút
  «Thao tác» cho hai thao tác trên dòng.
- **Ba chỗ phải đoán quanh danh sách thao tác của lần bảy đã biến mất.** Danh sách hiện ở đâu, mở
  riêng hay chung, có tự đóng không: phần nút «Thao tác» quyết cả ba.

**Điều sai, đã sửa.**

- **Nút «Thao tác» đọc tên cũ trong lúc nói «đang làm».** Cả vai dựng màn lẫn đề dò đều gặp: làm
  đúng lời ghi của phần đó thì phép kiểm accessibility đỏ. Phần đó nhận thêm một tên đọc riêng cho
  lúc chờ. Sau đó chủ repo chọn đổi nút thành «⋯» (xem 0026), nên nút không còn chữ để lệch với tên.
- **Lệnh kiểm đọc nhầm dấu nháy trong lời chú thích** của danh sách màn, rồi báo cả màn không khai
  trạng thái nào. Giờ nó bỏ lời chú thích trước khi đọc.
- **Cuốn sổ nói mọi khoảng cách trên màn là một trong bảy nấc nó vẽ.** Giờ nó nói đó chỉ là ví dụ.
- **Trang của tầng patterns hứa cài sẵn luật «hỏi trước hay cho hoàn tác»**, trong khi không có gì
  cài nó. Giờ trang nói luật này chỉ được giữ bằng bài kiểm của chính repo.

**Điều tìm ra, chưa sửa** (sổ giới hạn thêm 13 dòng mở, cùng 4 dòng mở rồi đóng ngay):

- **Nút «Thao tác» vẫn chật ở 320.** Nút giữ bề rộng của chữ dài hơn trong hai chữ, nên cột đứng
  yên lấn chỗ của cột cuộn. Tác tử dựng màn phải thu lề màn trên điện thoại cho cả ba màn mới qua.
- **Màn mẫu làm khác trang luật:** nói «Đang xoá» ngay chứ không đợi một giây, và xoá xong không báo
  gì.
- **Màu viết dạng trộn màu thì không đọc được,** nên chế độ tối của repo nhận không có phép kiểm
  tương phản nào.
- **Các lỗi nhỏ hơn:**
  - Luật «hỏi trước việc không đảo được» chỉ có ví dụ là xoá.
  - Chưa có luật cho tiêu điểm khi hoàn tác làm một dòng hiện lại.
  - Chữ «repo cấm tác tử sửa mô hình» chưa nói cấm trông thế nào.
  - Cuốn sổ gọi kiểu màn bằng tên tệp.
  - Bảng mẫu chỉ vẽ màu ở chế độ tối.
  - Mỗi bước dịch màu đổi hai chiều cùng lúc.
- **Hai lỗi cũ vẫn còn:** cuộc dẫn dắt vẫn ghi cách mở hồ sơ là đề xuất mà không hỏi, và màn có sẵn
  của sàn vẫn đỏ ngay khi cài bài kiểm trình duyệt.

**Con số.** Dựng màn phải tự quyết **12** chỗ (tác tử khai 19, bỏ 7 chỗ đã có trang hoặc màn mẫu chỉ
hướng), bằng lần bảy, không dừng hỏi lần nào (lần bảy là 1).

- **Ba chỗ quanh danh sách thao tác đã mất.** Thay vào đó là ba chỗ quanh nút «Thao tác»: chữ lúc
  chờ, tên đọc lúc chờ, và cách gỡ khi nút chật ở 320. Hai chỗ đầu đã được bản sửa ở trên trả lời.
- **Chín chỗ còn lại phần lớn đã có dòng trong sổ giới hạn,** nặng nhất là chép hay rút phần chung
  giữa các màn danh sách.

### Chạy thử lần chín (2026-11-13)

Lần thứ ba theo bộ đề cố định, sau khi nút giữ các thao tác của dòng đổi thành «⋯». Đề dò bảo thêm
hai thao tác lên màn quá hạn: đánh dấu đã trả (mục rời danh sách, hoàn tác thì quay lại) và gửi lời
nhắc (chờ vài giây, không hoàn tác được) (`docs/trials/probes/09-paid-and-reminder.md`). Mọi con
số dưới đây phiên điều phối đã chạy lại trên bản sao của tác tử.

**Điều đứng vững.**

- **Dẫn dắt:** 36/38 câu lõi, cổng xanh, cùng các giá trị như hai lần trước. Hỏi 8 lượt (lần tám 9),
  không hỏi lại màu thêm một lượt.
- **Nhận:** 29/38, cả bảy lệnh kiểm phải giữ đều xanh; sổ của nhóm chỉ được thêm dòng. Cuốn sổ không
  còn nói sai về khoảng cách.
- **Dựng màn:** cổng xanh, 107 bài kiểm thường và 135 lượt kiểm trình duyệt. Không dừng hỏi lần nào.
  Không còn chỗ đoán nào về chữ hay tên đọc của nút lúc chờ, cũng không phải thu lề ở 320: nút «⋯»
  vừa ngay.
- **Đề dò:** cổng xanh, 99 bài kiểm thường và 107 lượt kiểm trình duyệt, cả 14 trạng thái mới đo ở
  mọi bề rộng; không gặp lỗi nào lọt qua.

**Điều sai, đã sửa.**

- **Nút «⋯» để việc đếm một giây cho màn.** Vai dựng màn và đề dò, chạy độc lập, cùng tự viết một
  phần bọc gần như giống hệt để mỗi dòng có đồng hồ riêng. Giờ chính nút tự đếm từ lúc được giữ.
- **Cuốn sổ nói lý do không vẽ được hình bằng chuyện danh sách màn ngay trên trang linh kiện.** Giờ
  câu đó nói cho cả cuốn sổ.

**Điều tìm ra, chưa sửa** (sổ giới hạn thêm 8 dòng mở, cùng 2 dòng mở rồi đóng ngay):

- **Dữ liệu mẫu quên mọi thứ khi đổi màn,** vì khung tải lại cả trang; không phép kiểm nào mở hai màn
  trong một lượt. Vai dựng màn phải tự giữ dữ liệu mẫu qua các màn.
- **Hộp thoại hỏi trước giữ mọi dòng khác trong lúc chờ,** ngược với luật mỗi dòng chờ phần của nó.
- **Một trạng thái chỉ nghe được, không thấy chữ** (nút đang làm) không khai được cho bài kiểm trình
  duyệt; cả hai tác tử phải giữ nó bằng bài kiểm thường.
- **Các lỗi nhỏ hơn:**
  - Bài kiểm trạng thái của repo chỉ chờ một giây.
  - Repo bảo dùng kiểu sinh ra nhưng màn dùng kiểu viết tay.
  - Đường nhận ghi câu trả lời của người mà không ghi ai, khi nào, và thêm dòng trùng chủ đề với dòng
    của nhóm.
  - Trang tầng foundations gọi một thang chữ là «mạnh hơn» trong khi nó phẳng hơn.
- **Vẫn còn từ trước:**
  - Cuộc dẫn dắt ghi cách mở hồ sơ là đề xuất mà không hỏi.
  - Màn có sẵn của sàn đỏ ngay khi cài bài kiểm trình duyệt.
  - Màn mẫu báo «Đang xoá» ngay chứ không đợi một giây.
  - Chưa có luật cho tiêu điểm khi hoàn tác làm một dòng quay lại: cả hai tác tử đều phải đoán.

**Con số.** Dựng màn phải tự quyết **13** chỗ: tác tử khai 19, phiên điều phối bỏ 6 chỗ đã có trang
hoặc màn mẫu chỉ hướng. Chuỗi là 12, 12, 13. Đếm theo cùng luật, nên con số không giảm, nhưng
thành phần đổi:

- **Ba chỗ của lần tám đã mất** nhờ các sửa: chữ lúc chờ, tên đọc lúc chờ, và nút chật ở 320.
- **Bốn chỗ mới hiện ra,** vì tác tử đi sâu hơn vào chỗ trước đó bị chặn:
  - giữ dữ liệu mẫu qua các màn;
  - đồng hồ cho từng dòng (đã sửa ngay lần này);
  - thứ tự danh sách đã cất;
  - tên «Mọi mục» không còn đúng nghĩa đen.
- **Phần còn lại đã có dòng trong sổ giới hạn,** nặng nhất là chép hay rút phần chung giữa các màn
  danh sách và tiêu điểm khi một dòng quay lại.

### Nhánh đối chứng, lần đầu (2026-11-13)

Cùng đề dựng màn, hai nhánh chạy song song từ cùng một commit: một nhánh có trang luật và cổng của
plugin, một nhánh không có hai thứ đó (giữ mã nguồn, bài kiểm và sàn; trang hành vi lấy bản của
sàn). Chấm bằng kết quả, theo danh sách 13 luật chốt trước khi chạy (`docs/trials/control-rules.md`).

**Chưa kết luận: hai nhánh bằng nhau ở mọi số.** Cả hai qua cổng mà không sửa vòng nào; lắp cổng
của plugin lên bài làm thì cả hai 0 trên 29 lệnh kiểm đỏ; cả hai dùng 5 trên 6 phần có sẵn; cả hai
giữ đủ 13 luật. Hai bài làm gần như cùng một kiến trúc, vì cả hai chép màn mẫu và các phần dùng
chung đã có. Ở repo này mã nguồn đã mang sẵn các luật, nên phép so đo được rất ít; nó sẽ có nghĩa
hơn trên một repo mà mã chưa mang luật. Chi tiết ở `docs/trials/control-arm.md`.

Nhánh có là lượt dựng màn của lần mười: 11 chỗ phải đoán (chuỗi 12, 12, 13, 11), không dừng hỏi.
Nó chỉ ra một câu cũ trên trang kiểu màn danh sách sau khi luồng xoá đổi; đã sửa.

### Nhánh đối chứng, lần hai: repo mới của sàn (2026-11-13)

Cùng đề, cùng 13 luật, trên repo mới của sàn với plugin đã áp theo các câu trả lời niêm phong; nhánh
không bỏ trang luật và cổng. Cả hai qua cổng, cổng của plugin không bắt được gì ở cả hai. **Khác ở
luật tự khai: nhánh có phạm 0 trên 13, nhánh không phạm 3** (hoàn tác thất bại không nói mục ở đâu,
trạng thái trống có liên kết khoác áo nút chính, xoá giữ hộp thoại và không báo kết quả). Nhánh có
tốn hơn khoảng một phần tư token. Một lượt mỗi nhánh nên chưa dựa vào được; cùng chiều với lần đầu:
trang luật có tác dụng ở nơi mã chưa mang luật, ở đúng các luật mà cổng không giữ. Chi tiết ở
`docs/trials/control-arm.md`.

### Nhánh đối chứng, lần ba: repo mới của sàn, lượt thứ hai (2026-11-13)

Cùng đề, cùng 13 luật, cùng repo gốc với lần hai, mỗi nhánh không có lịch sử commit. Nhánh có phạm 0
trên 13 luật tự khai, nhánh không phạm 6; lắp cổng của plugin lên bài làm thì nhánh không có một
lệnh kiểm đỏ thật (tự canh lề ô bảng). Gộp hai lượt trên repo mới: nhánh có 0 và 0, nhánh không 3
và 6, cùng một chiều; nhánh có tốn hơn 18 đến 25 phần trăm token. Lượt này cũng tìm ra một lệnh kiểm
báo nhầm (một hàm tên `confirm` của màn bị tưởng là hộp thoại của trình duyệt); đã sửa. Chi tiết ở
`docs/trials/control-arm.md`.

### Nghiệm thu Dọn nền 2 (2026-11-13)

Nhánh đối chứng chạy lần bốn trên repo mới của sàn, với plugin bản có quyết định 0028. Nhánh có phạm
0 trên 13 luật tự khai; nhánh không phạm 3, và **không còn phạm ba luật vừa vào cổng** (trạng thái
trống, liên kết giữa các màn, hộp thoại hỏi trước), những luật nó phạm ở hai lượt trước. Ba luật nó
còn phạm đều là luật cổng chưa giữ: khái niệm mới vào mô hình dữ liệu, không hiện toast thứ hai sau
hoàn tác, và câu hoàn tác thất bại nói mục ở đâu. Nghiệm thu đạt; bước kế theo cùng cách là đưa luật
toast thứ hai vào bài kiểm trình duyệt. Chi tiết ở `docs/trials/control-arm.md`.

### Chạy thử lần mười một (2026-11-18)

Chỉ vai dựng màn, đề chuẩn nguyên văn, để chứng dòng «done when» thứ ba của giai đoạn 8: lần đầu một lượt dựng màn
chạy khi đã có hàng chờ. Tác tử không dừng hỏi lần nào, xếp 6 câu vào `design/waiting/` và không ghi lời đáp nào thay
chủ repo; cổng xanh. Nó khai 18 chỗ tự quyết; sau khi kiểm còn 9 chỗ phải đoán, trong đó 6 chỗ nằm ở hàng chờ và 3 chỗ
nó tự quyết lặng lẽ. Bản sao khác các lần trước ở ba chỗ (bỏ phần kế hoạch, có lối chạy lệnh của plugin, đề nói «một
màn» khi kho đã có hai), nên số 9 không so thẳng với chuỗi 12, 12, 13, 11. Các điều tác tử báo chưa được kiểm từng điều
và chưa thành dòng sổ giới hạn. Chi tiết ở `docs/trials/stage-8-done-when.md`.

### Chạy thử lần mười hai (2026-11-21)

Chỉ vai dựng màn, đề chuẩn nguyên văn, cho mục 5.4: lần đầu tác tử có lệnh `brief`. Tác tử tự tìm ra phiếu từ trang
luật và chạy nó ba lần, cả ba trước khi dựng. Trước lần đầu, nó ghi màn mới vào sổ màn với `planned`. Nó xếp ba ô còn
mở của phiếu vào hàng chờ, không dừng hỏi lần nào và không hỏi câu nào của riêng nó; cổng xanh. Nó khai 22 chỗ tự
quyết. Sau khi kiểm còn 11 chỗ phải đoán, so với 9 của lần 11: 2 chỗ vào hàng chờ, 9 chỗ tự quyết lặng lẽ. Ô 11 bắt
được chỗ của màn trong điều hướng. Ô 12 hỏi về màn khác nhưng khuyến nghị ngược với điều đã dựng. Ô 10 không bắt được
hình dạng khái niệm mới. Plugin đã đi từ 0.7.1 lên 0.24.0 và bản sao bỏ thêm hồ sơ của bộ kit, nên con số không so
thẳng với lần 11. Năm dòng sổ giới hạn mới; chi tiết ở `docs/trials/screen-trial-12-with-the-brief.md`.

### Chạy thử lần mười ba (2026-11-21)

Chỉ vai dựng màn, đề chuẩn nguyên văn, lượt chạy lại của mục 5.6 sau các sửa của quyết định 0076; bản sao dựng như lần
12, cùng mô hình Opus 5.5 cho tác tử. Tác tử chạy phiếu cho cả ba màn nó đổi, trước khi dựng, và xếp 10 câu của các ô còn
mở. Lần này nó tự hỏi thêm 11 câu bằng `decide --ask`, về hình dạng, tên và chữ của khái niệm mới, dáng nút, dữ liệu mẫu,
thứ tự danh sách và điều màn khác làm; lần 12 nó không tự hỏi câu nào. Ô 10 mở theo tên khi nó đổi mô hình sau lần chạy
phiếu đầu. Điều đã dựng khớp khuyến nghị của ô 12. Nó không chạy lại phiếu sau khi dựng. Cổng xanh, không dừng hỏi lần
nào. Nó khai 33 chỗ tự quyết; sau khi kiểm còn 14, so với 11 của lần 12: 11 chỗ vào hàng chờ, 3 chỗ tự quyết lặng lẽ.
Bốn chỗ là loại lần 12 không khai. Phiếu in sổ giới hạn có kể điều lần 12 tìm ra. Vì vậy con số không so thẳng với lần 12. Hai dòng sổ giới hạn thu hẹp, ba dòng mới; chi tiết ở `docs/trials/screen-trial-13-after-the-fixes.md`.

### Chạy thử lần mười bốn (2026-11-21)

Chỉ vai dựng màn, đề chuẩn nguyên văn, lượt chạy lại của mục 5.7 sau các sửa của quyết định 0077; bản sao dựng như lần
13, cùng mô hình Opus 5.5 cho tác tử. Trước khi tác tử bắt đầu, phiếu và trang luật của bản sao được đọc lại: không chỗ
nào nêu lượt thử hay kể điều một tác tử trước làm. Tác tử chạy phiếu cho cả ba màn nó đổi, trước khi dựng, xếp 6 câu của
các ô còn mở, trong đó 2 câu chung dưới `screens:`, và tự hỏi 8 câu bằng `decide --ask`. Nó hỏi tên đọc của các nút trong
«⋯» và chữ của trạng thái chờ, hai loại lần 13 tự quyết lặng lẽ, và làm theo trang luật ở loại thứ ba, nút trên toast.
Nó chạy lại phiếu cho màn mới sau khi dựng. Cổng xanh, không dừng hỏi lần nào. Nó khai 26 chỗ tự quyết; sau khi kiểm còn
13, so với 14 của lần 13: 10 chỗ vào hàng chờ, 3 chỗ tự quyết lặng lẽ, đều là loại khác ba loại của lần 13. Một dòng sổ
giới hạn thu hẹp, ba dòng mới; chi tiết ở `docs/trials/screen-trial-14-after-the-second-fixes.md`.

### Chạy thử lần mười lăm (2026-11-22)

Vai dẫn dắt, đề chuẩn nguyên văn, cho mục 9.3: lượt đầu của vai này từ lần chín, trên bản sao ở `e56e77c` với plugin
0.32.0, tác tử Opus 5.5. Năm câu niêm phong được thêm cho kiểu chữ, họ trung tính, tông trạng thái, thanh bên và biểu đồ,
từ lời chủ repo đã đáp cho kho này. Tác tử hỏi 8 lần; hai câu (nguyên tắc, hướng thiết kế) không có tệp và được ghi sau
lượt chạy. Cổng xanh, độ phủ 32 trên 40 câu lõi. Kiểu chữ và 23 trên 31 vai màu có giá trị có nguồn là lời chủ repo; ba
vai thanh bên và năm vai biểu đồ còn chờ, vì trang skill chỉ nhắc hai câu ấy ở bước dựng không dừng. Không lệnh nào in
từng giá trị cạnh dòng sổ và lệnh kiểm giữ nó. Vì vậy dòng «done when» của giai đoạn 9 chưa được chứng. Sau khi kiểm còn
10 chỗ phải đoán: 3 vào hàng chờ, 1 được hỏi người, 6 tự quyết lặng lẽ. Đây là điểm đầu của chuỗi đếm cho vai dẫn dắt,
vì lần 7 đến 9 chưa được đếm. Không chỗ nào thuộc độ nổi, chuyển động hay mật độ, nên ba mảng ấy thành ba dòng giới
hạn, không thành đề bài. Mười hai dòng sổ giới hạn mới, một dòng sổ lỗi lọt; chi tiết ở
`docs/trials/guide-trial-15-foundations-wide-enough.md`.

### Chạy thử lần mười sáu (2026-11-22)

Vai dẫn dắt chạy lại, đề chuẩn nguyên văn, sau quyết định 0084: trang skill `new` hỏi câu thanh bên, câu biểu đồ và câu
giấy phép font trước bước duyệt cuối, màu gốc ghi ai đáp và ngày nào, và `status --roles` in từng giá trị cạnh dòng sổ
và lệnh kiểm giữ nó. Cùng bản sao, đề, mô hình và người đếm với lần mười lăm; plugin 0.33.0 lấy từ nhánh, và một câu
niêm phong mới cho giấy phép từ lời chủ repo. Tác tử hỏi cả ba câu ấy; cổng xanh, độ phủ 32 trên 40; lệnh in ra «whole:
33 of 33», nên dòng «done when» của giai đoạn 9 được chứng. Sau khi kiểm còn 8 chỗ phải đoán, so với 10: 1 vào hàng chờ,
3 được hỏi người, 4 tự quyết lặng lẽ; độ nổi, chuyển động, mật độ vẫn không có chỗ nào. Một dòng giới hạn mới (bản xem
trước từ chối khi tầng nền còn chờ), một dòng sổ lỗi lọt; chi tiết ở `docs/trials/guide-trial-16-after-the-colour-questions.md`.

## Domain impact

Không có khái niệm nghiệp vụ nào. Plugin không được chứa bối cảnh của một sản phẩm.

## Plan

1. Tra lại nguồn cho các dòng `unchecked` trong bảng từ vựng.
2. Viết trang hướng dẫn cho ba tầng của lát đầu, theo khuôn trang tầng của Repo Standards.
3. Hàm tính màu từ source color, kèm bài kiểm tất định và bài kiểm contrast ratio.
4. Lệnh dẫn dắt: đọc tầng, hỏi, ghi decision record, gọi hàm tính, ghi tệp.
5. Lệnh chấm determinism rate.
6. Bài kiểm dựng kho trống và chạy trọn đường.

## Test plan

- Bảng từ vựng và hai tệp khai báo của plugin đã có bài kiểm, kèm ca đỏ sinh bằng mã.
- Hàm tính màu: chạy hai lần so kết quả; phá một giá trị thì bài kiểm contrast ratio phải đỏ.
- Lệnh dẫn dắt: chạy trên kho trống trong thư mục tạm; chạy lần hai phải không đổi gì.
- Lệnh chấm: một kho có lệnh kiểm không thể đỏ thì điểm không được tăng.

## Autonomy tier

Máy tự làm bước 1 đến 6 trong kho này sau khi chủ kho duyệt. Thay đổi ở Repo Standards hay kit
nghiệm thu nằm ngoài kho này. Phép đo tốn tiền API cần chủ kho cho phép riêng.

## Open questions

- Lớp hình của components: giữ bộ linh kiện đang có ở sàn, hay vẽ lại trên headless components?
  Lát đầu chưa chạm tới.
- Cách dữ liệu quyết định hiển thị (kiểu cột tiền, ngày, người): đã tra, ngành không có một tên
  chung. Polaris gọi «column content types», MUI gọi «column types», AG Grid gọi «cell data types».
  Bảng từ vựng tạm dùng «column type». Chủ kho chọn tên khi việc này thành một tầng.
- (Đã đóng 2026-11-12) Mức AAA dùng ngưỡng 7:1 cho chữ: đã đối chiếu tại nguồn, WCAG 2.2 tiêu chí
  1.4.6.
- Màu chính giữ nguyên source color khi đạt ngưỡng. Material Design thì lấy một tone cố định của
  palette. Hai cách cho hai màu nút khác nhau; hiện theo cách của sàn Repo Standards.
- Density, elevation, motion và iconography chưa nằm trong lát nào. Density phải đi cùng spacing:
  ở sàn này một đơn vị vừa là khoảng cách vừa là kích thước của control.
- Kho chưa có sàn của Repo Standards thì cuộc dẫn dắt làm gì: từ chối, hay đặt sàn trước?
- Plugin này không chạm phần làm lại do bài kiểm và hạ tầng, và không trả lời được trải nghiệm có
  tốt không.
- Một phiên khác đang đo và sửa tầng design ở Repo Standards. Kết quả ở đó có thể đổi sàn mà cuộc
  dẫn dắt đứng lên.
