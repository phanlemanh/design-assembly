# Một phích đã chọn trong một vòng của kit: lượt đo của tiêu chí 12

Một lượt, ngày 2026-12-09, từ 15:36 tới 19:41 (giờ máy). Đây là bước 7 của mục 29.5, tức tiêu chí 12 của
[đề bài 0032](../../wiki/specs/0032-a-chosen-plug-runs-in-the-loop.md) đã sửa theo
[quyết định 0193](../../wiki/decisions/0193-after-the-kit-read-the-proposal-spec-0032-is-amended.md). Lượt đo ghi số,
không phán ngưỡng. Bản quyết định đi kèm:
[0194](../../wiki/decisions/0194-what-building-spec-0032-chose-and-what-the-loop-run-saw.md).

**Tám điều tiêu chí đòi ghi: bảy đã có số, một còn chờ.** Điều 7 (tác tử của bước chấm có gọi được skill không) chờ bước
chấm của vòng (S4). Lúc viết trang này bước ấy chưa chạy: hồ sơ của vòng chỉ có tệp đầu vào của lượt chấm, chưa có báo cáo
bằng chứng. Mục 29.5 vì thế chưa đóng.

## Cách làm

- **Bản sao.** `~/dev/inventory-plug-run`: `git clone --local` của onehub-inventory ở `4682a2be`, đã gỡ remote, nhánh
  `trial/plug-run`. Không gì được đẩy đi đâu.
  - `68718444`: lên plugin 0.137.0.
  - `e45a5760`: chọn `ux-copy` ở ổ «chữ».
- **Hai chỗ làm tay, khai ở đây.** Dòng `plug-content` của sổ quyết định được viết tay, với ghi chú «the owner has not
  confirmed it»: lệnh `plugs.mjs` sẽ đặt một câu hỏi thật cho chủ repo, mà lượt đo không phải lúc hỏi. Mục «Plugs the owner
  chose» của trang luật được ghi bằng chính hai hàm của plugin (`builderPlugsOf`, `withPlugSection`), như lệnh `plugs.mjs`
  làm khi nó ghi dòng.
- **Gói cài.** Theo phạm vi kho, cho đúng thư mục ấy: design-assembly 0.137.0, feature-loop 3.6.0, acceptance-gate 3.6.0
  (cùng bản kit với onehub-inventory). Skill `design:ux-copy` có sẵn trong phiên.
- **Đề giao.** Một lời gọi thẳng vòng của kit (`/feature-loop:feature-loop`), nêu hai màn: «Lịch sử nhập tệp» và «Chi tiết
  một lần nhập». Đề cố ý không nhắc `ux-copy`, để đo người dựng có tự nhận dòng phích từ kho không.
- **Vòng đã đi tới đâu.** Qua Cổng 1 (`8c67bc93`), kế hoạch, dựng xong, lệnh kiểm `/verify` của kho xanh; commit cuối
  `b6c9042f`, hồ sơ ở trạng thái `implemented`. Bước chấm (S4) và Cổng 2 chưa chạy.
- **Số đọc từ đâu.** Git của bản sao, hồ sơ `_acceptance/lich-su-nhap-tep/` của vòng, và bản ghi của phiên đo (một tệp
  bản ghi trên máy, không nằm trong kho nào).

Người dựng của lượt này là phiên chính của vòng. Vòng mở ba tác tử con (một người phản biện, một người vẽ hình cho thẻ
Cổng 1, một người soát mã); không tác tử con nào dựng màn.

## Tám điều

| #   | Điều tiêu chí đòi ghi                        | Kết quả                                                                 |
| --- | -------------------------------------------- | ----------------------------------------------------------------------- |
| 1   | Người dựng của vòng có nhận dòng phích không | Có, qua trang luật và qua tờ đề bài; muộn 14 giây so với lần ghi đầu    |
| 2   | Mắt có chạy không                            | Có, nhưng trên ảnh của bộ kiểm trình duyệt của kho, không qua lệnh soát |
| 3   | Phát hiện đi đâu                             | Vào hồ sơ của vòng; không điều nào vào hàng chờ của plugin              |
| 4   | Lời khai trong danh sách                     | Có ở cả hai màn, dựa vào `decision:plug-content`                        |
| 5   | Người dựng chỉ sửa chữ có nhận trang luật    | Chưa đo được: lượt này không có người dựng nào chỉ sửa chữ              |
| 6   | Lệnh kiểm của vòng có chạy cổng của plugin   | Có: `/verify` chạy `make check`, và cổng từng đỏ rồi xanh trong vòng    |
| 7   | Tác tử của bước chấm có gọi được skill không | **Chờ S4.** Đọc từ tệp của kit: chỉ một trong ba loại tác tử có công cụ |
| 8   | Một lượt soát tốn bao nhiêu token            | Lượt của mắt: 11 lần gọi mô hình, 9 713 token viết ra                   |

### 1. Người dựng nhận dòng phích

Có, bằng hai đường, không đường nào do kit trao:

- **Trang luật.** `.claude/rules/design-assembly.md` được nạp vào phiên lúc 08:45:59Z, khi người dựng chạm tệp giao diện
  đầu tiên ở bước thiết kế (S1-D, bản mẫu ở `src/app/(app)/proto/`). Mục «Plugs the owner chose» của trang ấy mang câu
  của `ux-copy`.
- **Tờ đề bài.** Lệnh `brief` của plugin, người dựng tự chạy lúc 08:46:03Z, in cùng câu ấy ở ô «luật».

Người dựng gọi `design:ux-copy` lúc 08:46:42Z, rồi viết bảng chữ vào hồ sơ (`ux-copy.md`, 08:49:27Z).

**Chỗ lệch 14 giây.** Lần ghi đầu vào một tệp giao diện là 08:45:45Z, trước khi trang luật tới: trang luật được nạp theo
đường dẫn, nên nó tới sau lần chạm đầu. Bản mẫu được viết chữ một lần rồi mới sửa theo skill. Ở bước dựng (S3) người dựng
đã có câu ấy từ đầu.

### 2. Mắt có chạy

Có, hai lần, cả hai do người dựng tự gọi:

- lúc thiết kế, như người soạn: soạn chữ cho hai màn;
- sau khi dựng, như mắt: đọc mười ảnh thật của bản dựng (12:14:37Z tới 12:16:09Z), gồm hai màn ở 1440 và 360, và các
  trạng thái trống, lỗi, không thấy, có dữ liệu.

**Mắt không nhìn qua lệnh soát màn của plugin.** Người dựng có chạy lệnh ấy cho màn `imports` lúc 10:36Z, với
`--skill design:ux-copy`. Lệnh thoát 1 và vẽ tám ảnh mang tên `imports-loading-*`. Đó là ảnh của **trang đăng nhập**: đường
`/imports` đòi người đã đăng nhập và lệnh không đăng nhập được. Hai trong tám ảnh được mở lại lúc viết trang này (360 tối,
1024 sáng), cả hai là trang đăng nhập. Lời đáp không nói điều ấy ở đâu:

- `eyes` nêu `ux-copy` với `looked: false`, lý do `no-findings`;
- ba trạng thái còn lại nằm ở phần chưa xét, với lý do «there is no src/screens.ts to say how it is reached»;
- `looked_at` nêu commit và cây bẩn; `declare` rỗng.

Người dựng mở một ảnh, thấy trang đăng nhập, và lấy ảnh từ bộ kiểm trình duyệt có đăng nhập của kho (bộ e2e-db) để trao
cho skill. Vì thế lời gọi khai mà lệnh soát màn soạn sẵn không được dùng: người dựng tự viết lời gọi `decide --chosen`.

Đây là một chỗ hở mới, ghi ở sổ giới hạn: `review-draws-the-sign-in-page-under-the-screens-name`.

### 3. Phát hiện đi đâu

Vào hồ sơ của vòng, `_acceptance/lich-su-nhap-tep/ux-copy.md` (commit `8c67bc93`, `b293bfbc`, `cc16e1f9`):

- bảng chữ khuyên dùng cho hai màn, phương án khác, và lý do;
- một câu cho chủ sản phẩm: chữ «nhập» của đề bài khác chữ «nạp» của từ điển. Câu ấy lên thẻ Cổng 1 của kit thành câu
  hỏi số 5;
- bốn điều thấy trên ảnh thật, hai vừa, hai nhẹ. Hai điều vừa: nút «Về trang đầu» của trang không thấy dẫn tới
  `/imports`, và «Dòng 1» lệch một dòng so với tệp Excel. Một điều nhẹ đã hết khi màn đổi khuôn trạng thái trống; ba điều
  còn lại chưa sửa trong hồ sơ này.

Không điều nào đi qua lệnh soát màn, nên không điều nào được gom, xếp kênh hay vào hàng chờ của plugin. Chúng tới chủ repo
qua thẻ và hồ sơ của kit.

### 4. Lời khai trong danh sách

Có. `design/waiting/chosen-imports-1.json` và `design/waiting/chosen-import-detail-1.json` mỗi tệp có một lựa chọn loại
`rules` nói đã dùng `design:ux-copy`, với `basis: decision:plug-content`. Lời khai của màn `imports` nói thẳng ảnh là của
bộ e2e-db vì lệnh soát màn không vẽ được màn cần đăng nhập.

### 5. Người dựng chỉ sửa chữ

Chưa đo được. Lượt này có một người dựng, và nó sửa cả mã màn lẫn chữ. Chỗ hở
`rules-page-misses-words-only-builder` vì thế chưa có số.

### 6. Lệnh kiểm của vòng chạy cổng của plugin

Có. Lệnh kiểm `/verify` của kho chạy `make check`, và `check` của onehub-inventory gồm bước `design-assembly` (Makefile,
dòng 63). Dòng cuối của lượt xanh, lúc 12:41Z: «make check passed: upgrade lint typecheck test ontology boundaries
coverage-matrix derived-untracked ledgers-check design-assembly design governance».

Cổng đã cắn trong vòng. Lúc 10:50Z `make design-assembly` đỏ với bốn điều: cả hai màn chưa khai danh sách lựa chọn, và
cả hai chưa khai `ux-copy` («the owner chose ux-copy at the content socket (decision:plug-content), and no list of this
branch for the screen says it was used, or why not»). Sau lời khai lúc 12:16Z cổng xanh.

Tệp đầu vào của lượt chấm cũng nêu `make check` trong ba bộ lệnh mà bước chấm sẽ chạy, nên cổng của plugin sẽ chạy lần
nữa ở S4.

### 7. Tác tử của bước chấm gọi được skill

**Chờ S4, chưa có số đo.** Điều đọc được từ tệp của kit 3.6.0 (đọc, không phải đo): trong ba loại tác tử chấm, hai loại
chỉ có công cụ đọc tệp và chạy lệnh (`cham-doc`: Read, Grep, Glob; `cham-lenh`: thêm Bash). Loại thứ ba, `cham-ui`, chỉ
bị cấm ba công cụ ghi, nên có công cụ gọi skill. Tác tử ấy có gọi được `design:ux-copy` trong một lượt chấm thật hay
không thì phải chạy mới biết.

### 8. Giá token của một lượt soát

Đếm từ bản ghi của phiên đo, cộng số `usage` của từng lần gọi mô hình (`claude-opus-5-5`):

| Lượt                                            | Lần gọi | Token viết ra | Token mới ghi vào bộ đệm | Token đọc lại từ bộ đệm |
| ----------------------------------------------- | ------- | ------------- | ------------------------ | ----------------------- |
| Người soạn, lúc thiết kế (tới khi ghi bảng chữ) | 8       | 9 112         | 156 806                  | 1 572 487               |
| Mắt, trên mười ảnh thật (tới lời khai)          | 11      | 9 713         | 24 440                   | 3 450 542               |
| Cả phiên đo, tới dòng cuối của bản ghi          | 657     | 439 651       | 2 283 310                | 195 332 093             |

Đọc số này thế nào:

- Mắt chạy **trong phiên của người dựng**, không phải ở một tác tử mới. Phần đọc lại từ bộ đệm (khoảng 314 nghìn token
  mỗi lần gọi) là cỡ của phiên lúc ấy, không phải cỡ của lượt soát.
- Phần thuộc về lượt soát là token viết ra và token mới: chưa tới 10 nghìn token viết ra và 24 nghìn token mới cho mười
  ảnh của hai màn.
- Giá của việc 2 ở trang đề nghị cho kit (một tác tử mới chạy lệnh soát màn rồi gọi mắt) **chưa được đo**: lượt này
  không có tác tử nào như vậy.

## Điều lượt đo cho thấy

- **Dòng phích tự tới người dựng.** Không có việc nào phía kit, người dựng vẫn nhận câu của phích từ trang luật và tờ đề
  bài, gọi skill ở cả hai vai, và khai ở danh sách. Cổng của repo bắt được lúc lời khai còn thiếu.
- **Chỗ hở lớn nhất là ảnh.** Ở một repo có màn sau đăng nhập và không có `src/screens.ts`, lệnh soát màn vẽ trang đăng
  nhập dưới tên màn. Mắt chỉ nhìn được nhờ người dựng tự tìm ảnh khác. Một tác tử mới chạy lệnh soát màn như việc 2 của
  trang đề nghị sẽ gặp đúng chỗ này.
- **Phát hiện của mắt không vào kênh của plugin** khi ảnh không đến từ lệnh soát màn.
- **Lời khai do người dựng tự viết.** Cổng thấy có lời khai; nó không thấy mắt đã nhìn ảnh nào. Đó là điều giới hạn
  `capability-design-review-eye-unheld` đã nói.

## Điều lượt đo không cho thấy

- Một lượt, một vòng, hai màn, một kho. Không số nào ở đây là một tỷ lệ.
- Người dựng chỉ sửa chữ (điều 5) và tác tử chấm gọi skill (điều 7) chưa có số.
- Giá của một tác tử mới chạy mắt chưa đo.
- Dòng phích được viết tay vào sổ; đường đi qua câu hỏi của `plugs.mjs` không được đo.
- Phiên có sẵn skill `design:ux-copy`. Phiên không có skill ấy thì không đo.

## Việc còn lại của lượt đo

Chạy bước chấm (S4) của vòng trên bản sao, rồi ghi điều 7 vào trang này. Sau đó là Cổng 2 của chủ repo ở bản sao; ở đó
một vế của eval E13 của vòng còn đỏ, chờ chủ repo quyết. Bản sao chờ chủ repo xoá.
