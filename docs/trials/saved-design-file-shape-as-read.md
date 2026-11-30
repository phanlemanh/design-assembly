# Hình dạng tệp thiết kế đã lưu, như đọc được trên tệp của chủ repo (lát 15.1, tiêu chí 1)

Một lượt chỉ đọc, ngày 2026-11-30, trên nhánh tại máy `claude/slice-15-1-saved-design-file-reader-ce28c5` (từ `main` ở
`6f0279f`). Trang này viết **trước khi có mã của bộ đọc**, theo tiêu chí 1 của đề bài
[0020](../../wiki/specs/0020-the-plugin-reads-a-saved-design-file-itself.md). Nó ghi hình dạng tệp `.fig` như đọc được:
phần đầu, cách đóng gói, cách nén, lược đồ đi kèm, và các trường của nút biến. Mỗi điều kèm nguồn công khai đã đọc (địa
chỉ, ngày) hoặc ghi «thấy trên tệp». **Trang không chép giá trị nào của hệ thiết kế**: chỉ số đếm, hình dạng và tên trường.

## Chạy trên gì

- **Lời chủ repo.** Chủ repo mở lát ngày 2026-11-30 («Mở lát 15.1»). Lời cho đọc đúng một tệp: tệp hệ thiết kế OneHub
  trong thư mục Tải về, 219 256 009 byte, chỉ đọc. Lời ấy phủ phần đầu, đóng gói, nén, lược đồ đi kèm, và tên trường, kiểu
  nút của các nút biến.
- **Cách đọc.** Ba script dò viết tại chỗ, nằm trong thư mục nháp của phiên (không vào repo), chỉ mở tệp để đọc và chỉ in
  số đếm, hình dạng, tên trường. Không bản chép nào của tệp được ghi ra đĩa; mọi thứ giải ra nằm trong bộ nhớ.
- **Viết sạch.** Phiên này không mở, không tìm, không chép mã của công cụ đọc cũ hay bất kỳ bộ đọc nào của bên thứ ba cho
  định dạng này, và không đọc mục «Lối thứ ba» của [`figma-variables-hands-on.md`](figma-variables-hands-on.md). Nguồn
  dùng là các trang chữ kê ở mục cuối, đọc tại trang gốc, và chính các byte của tệp.

## Vỏ ngoài: một tệp ZIP

| Điều                 | Thấy                                                                                                                        | Nguồn                                                      |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Vỏ là ZIP            | bốn byte đầu `50 4b 03 04` (chữ ký phần đầu tệp cục bộ); bản ghi cuối thư mục trung tâm ở 22 byte cuối, không lời chú thích | [N3], [N1]; thấy trên tệp                                  |
| Số mục               | 361: một tệp dữ liệu thiết kế, một ảnh thu nhỏ, một `meta.json`, và 358 ảnh trong `images/` đặt tên bằng mã băm, không đuôi | [N1] nói bốn loại mục; số đếm thấy trên tệp                |
| Cách nén từng mục    | tệp dữ liệu, ảnh thu nhỏ và mọi ảnh: lưu thẳng (phương thức 0); riêng `meta.json`: deflate (phương thức 8)                  | [N3] cho số phương thức; [N1] nói lưu thẳng; thấy trên tệp |
| Cờ của mục           | mọi mục có cờ bit 3 (cỡ và CRC nằm sau dữ liệu, bản đúng ở thư mục trung tâm) và bit 11 (tên UTF-8); không mục nào mã hoá   | [N3]; thấy trên tệp                                        |
| ZIP64                | không: không trường cỡ hay vị trí nào bằng `0xFFFFFFFF`                                                                     | [N3]; thấy trên tệp                                        |
| Tệp dữ liệu thiết kế | mục đầu tiên, phần đầu cục bộ ở vị trí 0, 46 791 377 byte                                                                   | thấy trên tệp                                              |

Bộ đọc sẽ không tìm mục dữ liệu theo tên: nó nhận ra mục bằng tám byte đầu (phần dưới). Như vậy tên mục không cần nằm
trong mã của plugin (tiêu chí 7), và một tệp không có vỏ ZIP, chỉ có phần dữ liệu, cũng đọc được.

## Phần đầu của tệp dữ liệu

| Điều                 | Thấy                                                                               | Nguồn                        |
| -------------------- | ---------------------------------------------------------------------------------- | ---------------------------- |
| Tám byte đầu         | chữ ASCII `fig-kiwi`                                                               | [N1], [N2]; thấy trên tệp    |
| Bản định dạng        | số nguyên 4 byte, little-endian, ngay sau tám byte đầu: **106**                    | [N1], [N2]; số thấy trên tệp |
| Phần đầu khác đã nêu | `fig-jam.` (bảng trắng) và `fig-deck` (trình chiếu); bộ đọc không nhận hai loại ấy | [N2]                         |

[N1] nói 106 là bản của các tệp lưu gần đây; [N2] không nêu số nào. Không nguồn nào nói các bản khác nhau ở đâu, nên bộ
đọc chỉ nhận bản 106 và từ chối bản khác bằng một câu nói định dạng có thể đã đổi (tiêu chí 6).

## Các khúc sau phần đầu

| Điều       | Thấy                                                                       | Nguồn                                    |
| ---------- | -------------------------------------------------------------------------- | ---------------------------------------- |
| Khung khúc | mỗi khúc: độ dài 4 byte little-endian, rồi chừng ấy byte                   | [N1]; thấy trên tệp                      |
| Số khúc    | 2; khúc cuối kết thúc đúng ở byte cuối của mục                             | [N1] nói hai, [N2] nói «2 trở lên»; thấy |
| Khúc 1     | 31 110 byte nén → **77 799 byte**: lược đồ                                 | [N1], [N2]; số thấy trên tệp             |
| Khúc 2     | 46 760 247 byte nén → **295 100 510 byte**: thông điệp mã hoá theo lược đồ | [N1], [N2]; số thấy trên tệp             |

### Cách nén của hai khúc

| Khúc | Byte đầu      | Thử giải zstd           | Thử giải zlib (RFC 1950) | Thử giải deflate thô | Kết luận                         |
| ---- | ------------- | ----------------------- | ------------------------ | -------------------- | -------------------------------- |
| 1    | `b5 bd 09 9c` | lỗi: tiền tố không biết | lỗi dữ liệu              | được                 | deflate thô (RFC 1951), không vỏ |
| 2    | `28 b5 2f fd` | được                    | lỗi dữ liệu              | lỗi dữ liệu          | zstd (số ma thuật của RFC 8878)  |

- [N1] nói khúc 1 mở đầu bằng `0x78` (vỏ zlib); **trên tệp này thì không**: khúc 1 là deflate thô. [N1] cũng đề xuất cách
  nhận: số ma thuật zstd trước, rồi vỏ zlib, còn lại là deflate thô. Bộ đọc làm đúng thứ tự ấy, với vỏ zlib được nhận bằng
  quy tắc FCHECK của [N4] (`0x78` rồi `CMF*256+FLG` chia hết cho 31), không chỉ bằng một byte.
- Số ma thuật zstd `0xFD2FB528`, ghi little-endian nên trên đĩa là `28 b5 2f fd`: [N5].
- Node 26 có sẵn `zlib.inflateRawSync`, `zlib.inflateSync`, `zlib.zstdDecompressSync` (zstd từ v23.8.0 và v22.15.0, còn
  «thử nghiệm») và tuỳ chọn `maxOutputLength` để chặn cỡ sau giải nén: [N6]. Trang ấy không nói lỗi ra sao khi vượt chặn,
  nên bài kiểm của bộ đọc tự dựng một khúc phình để thấy.
- Giới hạn cỡ: khúc lớn nhất của tệp thật giải ra khoảng 295 MB, gấp 6,3 lần cỡ nén. Bộ đọc đặt trần 1 GiB cho mỗi khúc
  sau giải nén.

## Lược đồ đi kèm

[N7] (README của định dạng kiwi) và [N8] (README của một thư viện kiwi cho Rust) chỉ tả bằng chữ các kiểu gốc: `bool` và
`byte` một byte; `int`, `uint` độ dài thay đổi, tối đa 5 byte; `int64`, `uint64` tối đa 9 byte; `float` 32 bit, thường 4
byte, riêng số 0 chỉ 1 byte; `string` UTF-8 kết thúc bằng byte 0; mọi kiểu có dạng mảng `T[]`; ba loại định nghĩa:
enum, struct (trường bắt buộc, ghi theo thứ tự) và message (trường tuỳ chọn, mang số). [N9] (README thư viện kiwi cho
Elixir) gọi `int` là «zigzag int». **Không trang công khai nào đã đọc tả byte cụ thể của các kiểu ấy, cũng không tả cách
một lược đồ được ghi ở dạng nhị phân.** Các điều dưới đây vì thế là giả thuyết được kiểm trên tệp: giả thuyết đúng khi
giải hết từng byte của khúc mà không thừa không thiếu, và mọi số tham chiếu nằm trong khoảng.

| Điều             | Giả thuyết                                                                                                                                                                                                                                            | Kiểm trên tệp                                              |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `uint`           | nhóm 7 bit, nhóm thấp trước, bit cao báo còn byte (như varint của [N10])                                                                                                                                                                              | khớp: hai khúc giải hết                                    |
| `int`            | `uint` rồi ánh xạ zigzag ([N10])                                                                                                                                                                                                                      | khớp: mọi số kiểu trong lược đồ nằm trong khoảng           |
| `float`          | byte đầu 0 nghĩa là số 0 (1 byte); khác 0 thì 4 byte, đọc little-endian rồi xoay 23 bit sang trái để có bit IEEE 754                                                                                                                                  | khớp: 491 màu, mọi kênh trong [0, 1]; khúc 2 giải hết      |
| mảng             | độ dài `uint`, rồi từng phần tử                                                                                                                                                                                                                       | khớp                                                       |
| enum             | một `uint`                                                                                                                                                                                                                                            | khớp: mọi giá trị enum gặp đều có tên                      |
| struct           | các trường theo thứ tự khai, không số, không dấu kết                                                                                                                                                                                                  | khớp                                                       |
| message          | lặp: số trường (`uint`), rồi giá trị; số 0 kết thúc                                                                                                                                                                                                   | khớp: không số trường lạ nào                               |
| lược đồ nhị phân | số định nghĩa (`uint`); mỗi định nghĩa: tên, một byte loại (0 enum, 1 struct, 2 message), số trường; mỗi trường: tên, kiểu (`int`: âm là kiểu gốc, không âm là chỉ số định nghĩa), một byte cờ mảng, một `uint` (số của trường, hay giá trị của enum) | khớp: 675 định nghĩa, tiêu đúng 77 799 byte                |
| số của kiểu gốc  | −1 `bool`, −2 `byte`, −3 `int`, −4 `uint`, −5 `float`, −6 `string`, −7 `int64`, −8 `uint64`                                                                                                                                                           | khớp: cả chín loại kiểu đều gặp, không số nào ngoài khoảng |

Lược đồ của tệp: **675 định nghĩa** (219 enum, 30 struct, 426 message). Không struct nào rỗng. Message gốc tên `Message`
(49 trường); thông điệp của tệp có `type` = `NODE_CHANGES` và một mảng `nodeChanges` gồm **559 661 nút** kiểu
`NodeChange` (633 trường khai). Giải cả thông điệp, bỏ qua mọi trường không cần, mất khoảng 8 giây trên máy này.

## Nút biến: kiểu nút và tên trường

Enum `NodeType` có `VARIABLE_SET` (collection), `VARIABLE` (biến) và `VARIABLE_OVERRIDE` (trên tệp: 0 nút). Mọi nút biến
và collection đều có `phase` = `CREATED` và có cha là một nút `CANVAS`. Mọi điều trong mục này: thấy trên tệp.

| Đếm                                    | Collection (`VARIABLE_SET`) | Biến (`VARIABLE`) |
| -------------------------------------- | --------------------------- | ----------------- |
| Nút                                    | 44                          | 1 747             |
| Có `key` và `sourceLibraryKey`         | 33 (bản sao của thư viện)   | 807               |
| Không có hai trường ấy                 | 11 (của tệp)                | 940               |
| `isSoftDeleted` = true                 | 5 (3 của tệp, 2 bản sao)    | 104               |
| Biến còn sống trong collection xoá mềm | —                           | 94                |

Tên trường của nút `VARIABLE_SET` dùng tới: `guid` (struct `GUID`: `sessionID`, `localID`), `name`, `key`,
`sourceLibraryKey`, `isPublishable`, `isSoftDeleted`, `version`, `phase`, và `variableSetModes`: mảng `VariableSetMode` có
`id` (GUID), `name`, `sortPosition` (chuỗi; trên tệp chỉ ba trường này có mặt; khai thêm `parentVariableSetId`,
`parentModeId`). Không trường nào nói mode mặc định. 42 trên 44 collection có mảng mode đã xếp theo `sortPosition`; 2 thì
không; trong mỗi collection, `sortPosition` không trùng.

Tên trường của nút `VARIABLE` dùng tới: `guid`, `name`, `key`, `sourceLibraryKey`, `isPublishable`, `isSoftDeleted`,
`version`, `variableResolvedType` (enum `VariableResolvedDataType`), `variableSetID` và `variableDataValues`.

- `variableSetID` là message `VariableSetID`: hoặc `guid` (940 biến: trỏ thẳng tới một nút collection của tệp), hoặc
  `assetRef` (807 biến: message `AssetRef` gồm `key` và `version`). Nối bằng `key` thôi thì 469 biến không rõ thuộc
  collection nào, vì 6 key collection lặp giữa các bản sao; nối bằng cặp `key` và `version` thì cả 807 đều trỏ đúng một
  collection.
- `variableDataValues.entries` là mảng `VariableDataValuesEntry`: `modeID` (GUID) và `variableData` (message
  `VariableData`: `value`, `dataType`, `resolvedDataType`). 3 381 giá trị; mọi `modeID` là một mode của chính collection
  của biến; không biến nào không có giá trị.
- `value` là message `VariableAnyValue`. Trên tệp gặp: `boolValue` (51), `floatValue` (686), `textValue` (72),
  `colorValue` (491; struct `Color`: `r`, `g`, `b`, `a`, 30 giá trị có alpha dưới 1), `alias` (2 007) và
  `expressionValue` (74, đều có `resolvedDataType` = `COLOR`).
- `alias` là message `VariableID`: `guid` (1 230, đều trỏ tới một nút biến của tệp) hoặc `assetRef` (777; nối bằng cặp
  `key` và `version` thì cả 777 trỏ đúng một biến; nối bằng `key` thôi thì 270 không rõ).
- Không alias nào từ một biến còn sống trỏ vào biến xoá mềm.
- Kiểu đã giải (`variableResolvedType`): `COLOR` 803, `FLOAT` 803, `STRING` 77, `BOOLEAN` 50, `TIMING` 14. Bốn kiểu đầu là
  bốn kiểu của bản xuất REST ([N11]); `TIMING` thì không.

Các trường khác có mặt trên nút biến mà bộ đọc không đọc: `description`, `variableScopes`, `codeSyntax`, `publishID`,
`userFacingVersion`, `sortPosition`, `visible`, `locked`, `pluginData` và vài trường nét vẽ.

## Hình dạng bộ đọc trả về, và các chọn lựa

Cầu `bring-in` đọc `meta.variableCollections` và `meta.variables`
([`outside-variables.mjs`](../../plugins/design-assembly/scripts/outside-variables.mjs)), theo hình của bản xuất REST
([N11]). Bộ đọc trả về đúng hình ấy:

- collection: `id`, `name`, `key` (khi có), `modes` (`modeId`, `name`), `defaultModeId`, `remote`, `hiddenFromPublishing`,
  `variableIds`;
- biến: `id`, `name`, `key` (khi có), `variableCollectionId`, `resolvedType`, `valuesByMode`, `remote`,
  `hiddenFromPublishing`; giá trị là đúng/sai, số, chuỗi, màu `{r, g, b, a}` hay alias `{type: "VARIABLE_ALIAS", id}`.

Các chọn lựa, mỗi cái sẽ có một dòng giới hạn khi chưa được kiểm ở lượt đối chiếu 15.3:

1. **`remote`** khi nút có `sourceLibraryKey`; **`hiddenFromPublishing`** khi `isPublishable` không phải true. Trên tệp,
   hai luật cho 33 collection vừa remote vừa ẩn, 11 collection của tệp không ẩn, khớp hình dạng bản xuất cũ của
   [`figma-fig-real-sample.md`](figma-fig-real-sample.md) (bản xuất cũ có 32 collection bản sao; tệp có 33, trong đó 2 xoá
   mềm).
2. **Mode mặc định** là mode đầu tiên theo `sortPosition` (so theo byte), vì tệp không có trường nào nói mặc định.
3. **Nút xoá mềm bị bỏ**, cùng các biến của một collection xoá mềm; số bỏ được đếm. [N11] có cờ `deletedButReferenced`
   cho thứ đã xoá mà tệp còn dùng; bộ đọc không đọc các lớp vẽ nên không biết thứ gì còn được dùng. Vì vậy số biến của bộ
   đọc sẽ ít hơn bản xuất cũ (1 713); lượt 15.3 đối chiếu.
4. **Biến kiểu `TIMING` và giá trị `expressionValue` không được đọc**: bỏ và đếm.
5. **Số thực 32 bit** được viết bằng chuỗi thập phân ngắn nhất cho lại đúng số ấy, để 1,2 không thành 1,2000000476837158.
6. **Id** theo GUID của nút: `VariableCollectionId:s:l`, `VariableID:s:l`, mode `s:l`; alias qua `assetRef` được đổi về id
   của biến mà cặp `key`, `version` chỉ tới.

## Nguồn đã đọc

Mọi trang đọc ngày 2026-11-30, tại trang gốc, chỉ phần chữ; không trang mã nguồn nào được mở.

- [N1] Bài «How Figma stores your design files and how to read them offline», dev.to:
  <https://dev.to/jihyunsama/article-1-how-figma-stores-your-design-files-and-how-to-read-them-offline-1j2f>
- [N2] Grida, trang «.fig Format»: <https://grida.co/docs/wg/feat-fig/>
- [N3] PKWARE, APPNOTE.TXT (đặc tả ZIP, bản 6.3.10), mục 4.3 và 4.4:
  <https://pkware.cachefly.net/webdocs/casestudies/APPNOTE.TXT>
- [N4] RFC 1950 (định dạng zlib), mục 2.2: <https://www.rfc-editor.org/rfc/rfc1950>
- [N5] RFC 8878 (Zstandard), mục 3.1.1: <https://www.rfc-editor.org/rfc/rfc8878>
- [N6] Tài liệu Node.js, mô-đun `zlib`: <https://nodejs.org/api/zlib.html>
- [N7] README của định dạng kiwi: <https://github.com/evanw/kiwi/blob/master/README.md>
- [N8] README của thư viện `kiwi-schema` cho Rust: <https://docs.rs/crate/kiwi-schema/0.2.0>
- [N9] README của thư viện `kiwi_codec` cho Elixir: <https://readme.hex.pm/kiwi_codec/0.3.0>
- [N10] Protocol Buffers, «Encoding», mục varint và ZigZag: <https://protobuf.dev/programming-guides/encoding/>
- [N11] Tài liệu REST API của Figma về biến: <https://developers.figma.com/docs/rest-api/variables/>,
  <https://developers.figma.com/docs/rest-api/variables-types/>,
  <https://developers.figma.com/docs/rest-api/variables-endpoints/>

Không đọc: mã của công cụ đọc cũ hay bản sao nào của nó; mã của bất kỳ bộ đọc định dạng này của bên thứ ba (gói npm, kho
GitHub, gist); mục «Lối thứ ba» của trang thử tháng 11; các trang ví dụ và trang thử lược đồ trực tuyến mà README của kiwi
dẫn tới.

## Sau khi có mã: một lượt chạy bộ đọc trên tệp

Ghi sau khi bộ đọc xong và bài kiểm xanh, cùng ngày, trên cùng tệp, chỉ đọc; đầu ra JSON đổ vào `/dev/null`, chỉ dòng đếm
được giữ. Đây không phải lượt đối chiếu của 15.3.

| Đo                      | Kết quả                                                                                                          |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Thoát                   | 0                                                                                                                |
| Đọc được                | 39 collection, 1 535 biến                                                                                        |
| Bỏ, có đếm              | 5 collection xoá mềm; 198 biến xoá mềm hay thuộc collection xoá mềm; 14 biến kiểu `TIMING`; 74 giá trị biểu thức |
| Alias không tìm ra đích | 0                                                                                                                |
| Thời gian               | 4,3 giây thực                                                                                                    |
| Bộ nhớ lớn nhất         | khoảng 895 MB                                                                                                    |

1 535 + 198 + 14 = 1 747, đúng số nút biến của tệp. Bản xuất cũ có 1 713 biến và 43 collection: khác biệt chủ yếu ở các
nút xoá mềm (chọn lựa 3); lượt 15.3 sẽ đối chiếu từng bộ.
