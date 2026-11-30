# Lát 15.3: bộ đọc của plugin trên tệp thật, đối chiếu với bản xuất cũ

Ngày 2026-11-30. Chủ repo mở lát bằng lời «Mở lát 15.3», cho đọc cả tệp thiết kế của anh để so. Spec
[0020](../../wiki/specs/0020-the-plugin-reads-a-saved-design-file-itself.md), tiêu chí 14 đến 16. Không đẩy gì.

Trang này chỉ ghi số đếm, hình dạng và loại. Không màu, số hay chữ nào của hệ thiết kế; tệp, bản xuất, đầu ra và các
bộ đếm nằm trong thư mục nháp của phiên, không được giữ.

## Chạy gì, trên gì

- **Tệp.** Tệp thiết kế đã lưu của chủ repo, 219 256 009 byte, chép một lần vào thư mục nháp. `sha256` của tệp gốc
  trước và sau lượt thử: trùng; bản chép cũng không đổi.
- **Thước.** Bản xuất của công cụ cũ ngày 2026-11-26 (1 516 734 byte, `sha256` bắt đầu `9f46b438`, đúng bản của lượt
  đo [0135](figma-plug-measured-at-foundations.md)). Chỉ dùng làm thước; không đọc mã nào của công cụ cũ.
- **Bộ đọc.** `plugins/design-assembly/scripts/saved-design-file.mjs` tại `d6968d6` (lát 15.2), không sửa.
- **Máy.** macOS 26.3, Node 26.7.0, mạng bị chặn bằng `sandbox-exec`, mọi đầu ra chuyển vào tệp.

## Tiêu chí 15: thời gian và bộ nhớ

Ba lần `/usr/bin/time -l node saved-design-file.mjs <bản chép>`: thoát 0, ba đầu ra trùng từng byte (570 254 byte).

| Lần | Thời gian thực | Bộ nhớ lớn nhất (peak footprint) | RSS lớn nhất |
| --- | -------------- | -------------------------------- | ------------ |
| 1   | 4,85 giây      | 858 MB                           | 894 MB       |
| 2   | 4,87 giây      | 858 MB                           | 894 MB       |
| 3   | 4,75 giây      | 866 MB                           | 901 MB       |

Công cụ cũ đọc cùng tệp trong 32,7 giây (lượt 0135). Cầu `bring-in --dry-run` trên tệp: 5,3 giây, 864 MB.

## Tiêu chí 14: so từng bộ

**Cách ghép.** Theo id: id collection và id biến của hai bên cùng một dạng, và mọi id của bộ đọc có trong bản xuất
cũ (39/39 collection, 1 535/1 535 biến). Ghép theo tên không dùng được: 39 collection chỉ có 24 tên khác nhau (các
bản sao thư viện trùng tên). Mode ghép theo id mode; giá trị ghép theo (biến, mode); alias so theo id đích. Sau khi
ghép, tên, `key`, `remote`, `hiddenFromPublishing`, kiểu, mode mặc định và danh sách mode (id, tên, thứ tự) được so
lại: trùng hết trên 39 collection và 1 535 biến.

| Đếm gì                               | Bộ đọc | Bản xuất cũ |
| ------------------------------------ | ------ | ----------- |
| Collection                           | 39     | 43          |
| Biến                                 | 1 535  | 1 713       |
| Giá trị                              | 2 814  | 3 254       |
| Mode (trên các collection ghép được) | 96     | 96          |

**Giá trị ghép được: 2 814.** Khớp 2 615, khác 199, không giá trị nào chỉ có ở một bên trong các biến ghép được.

- Khớp: 1 608 alias cùng đích, 442 màu (19 trùng hẳn, 423 lệch dưới 1e-6, do làm tròn số thực), 444 số (5 lệch dưới
  1e-6), 71 chữ, 50 đúng/sai.
- **199 alias khác đích**, tất cả ở bản sao thư viện (biến nguồn và cả hai đích đều `remote`): hai đích cùng `key`,
  tức là hai bản sao của cùng một biến thư viện; 195 cùng tên collection và tên biến, 4 khác tên biến.
- **264 biến khác `variableCollectionId`**, cũng chỉ ở bản sao thư viện: bộ đọc đặt biến vào collection có liệt kê
  nó; 255 trường hợp hai collection cùng tên. Mode của biến khớp collection bộ đọc chọn ở cả 264; với collection công
  cụ cũ chọn thì 84 không khớp.

Trong 8 collection của tệp (không `remote`), 1 326 giá trị khớp hết.

**Chỉ ở bản xuất cũ: 4 collection, 178 biến, 440 giá trị**, theo loại:

- 4 collection đã xoá (3 của tệp, 1 bản sao thư viện), 85 biến, 255 giá trị: bộ đọc bỏ phần đã xoá.
- 84 biến đã xoá mà còn được trỏ tới, 158 giá trị: bộ đọc bỏ, như dòng `saved-design-file-deleted-left-out`.
- 9 biến kiểu TIMING mà công cụ cũ ghi là số, 27 giá trị, ở bản sao thư viện: bộ đọc bỏ kiểu này.

Bộ đọc tự báo: «left out: 5 deleted collections, 198 deleted variables, 14 variables of type TIMING, 74 values of kind
EXPRESSION». Năm biến TIMING và 74 giá trị biểu thức không có ở bên nào. Trường chỉ bản xuất cũ có: `description`,
`scopes`, `codeSyntax` của biến; `isExtendable`, `sourceLibraryKey` của collection; cầu không dùng chúng.

## Cầu trên đầu ra mới

Một bản sao bỏ đi của repo tại `d6968d6` (`git archive`, bỏ `plugins/`, `docs/`, `wiki/decisions/`, `wiki/specs/`,
`tests/plugin-*`, `mk/plugin.mk`), plugin chép ra ngoài, `DESIGN_ASSEMBLY_CORES` riêng. Tệp `.fig` đọc từ ngoài bản
sao: cầu từ chối tệp thiết kế nằm trong repo. Chạy `bring-in --dry-run --json` hai lần trong cùng bản sao.

| Đếm gì                    | Bản xuất cũ (đối chứng)             | Tệp, qua bộ đọc                    |
| ------------------------- | ----------------------------------- | ---------------------------------- |
| Cầu đọc được              | **1 633** (839 biến, 11 collection) | **1 263** (683 biến, 8 collection) |
| Giá trị của tệp không vào | 82 (2 + 80 alias)                   | 63 (2 + 61 alias)                  |
| Bản sao thư viện, gạt ra  | 1 539 (32 collection, 805 biến)     | 1 488 (31 collection, 788 biến)    |
| Thoát                     | 1 (câu hỏi chờ chủ repo)            | 1                                  |

Đối chứng cho lại đúng số của 0135. Vì sao khác, đếm đủ:

- 1 715 → 1 326 giá trị của tệp: bớt 389 = 234 của 3 collection đã xoá + 155 của biến đã xoá. Trong 389 ấy, cầu cũ
  đọc được 370 (1 633 − 1 263) và 19 là alias không vào (82 − 63).
- 1 539 → 1 488 gạt ra: bớt 51 = 24 của collection thư viện đã xoá + 27 của 9 biến TIMING.
- 4 cặp tên trùng trong một collection (0135) còn 0: mỗi cặp có một biến đã xoá.

Vậy 370 giá trị cầu đọc ở lượt 0135 đến từ phần tệp đã xoá; các giá trị còn lại khớp từng cái.

## Tiêu chí 16: thước 3, trước và sau

|                  | Trước (lượt 0135)                                                                      | Nay                               |
| ---------------- | -------------------------------------------------------------------------------------- | --------------------------------- |
| Phải có trên máy | Rust và cargo, mã nguồn của công cụ đọc bên ngoài (giấy phép PolyForm Shield), Node    | Node 22.15 trở lên, plugin        |
| Bước             | 4: tải mã, cài Rust, build, chạy công cụ ra bản xuất; rồi mới `bring-in` trên bản xuất | 1: `bring-in --from <tệp đã lưu>` |

## Không kiểm

- Một tệp, một máy, một phiên bản định dạng. Không đo bốn thước mới; không chạy `bring-in` thật.
- Không biết bản sao thư viện nào là «đúng» khi hai bản cùng `key`; hai bên chọn khác nhau ở 264 biến và 199 alias,
  tất cả trong phần cầu gạt ra.
- Giá trị biểu thức và kiểu TIMING không bên nào đọc.
