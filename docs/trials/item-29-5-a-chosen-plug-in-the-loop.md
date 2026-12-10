# Một phích đã chọn trong một vòng của kit: lượt đo của tiêu chí 12

Một lượt: vòng chạy ngày 2026-12-09, từ 15:36 tới 19:41 (giờ máy); bước chấm của vòng chạy ngày 2026-12-10, từ 04:50 tới
07:45. Đây là bước 7 của mục 29.5, tức tiêu chí 12 của
[đề bài 0032](../../wiki/specs/0032-a-chosen-plug-runs-in-the-loop.md) đã sửa theo
[quyết định 0193](../../wiki/decisions/0193-after-the-kit-read-the-proposal-spec-0032-is-amended.md). Lượt đo ghi số,
không phán ngưỡng. Bản quyết định đi kèm:
[0194](../../wiki/decisions/0194-what-building-spec-0032-chose-and-what-the-loop-run-saw.md).

**Tám điều đều đã ghi: bảy có số, một không đo được ở lượt này.** Điều 5 (người dựng chỉ sửa chữ) không có số vì lượt
này không có người dựng nào như vậy; chỗ hở ấy vẫn mở ở sổ giới hạn. Điều 7 (tác tử của bước chấm có gọi được skill không)
được ghi sau khi bước chấm của vòng (S4) chạy xong ngày 2026-12-10.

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
  `b6c9042f`, hồ sơ ở trạng thái `implemented`. Bước chấm (S4) chạy một vòng trên commit ấy, ở một phiên khác, và ra
  REJECT (báo cáo ở commit `fb92956b` của bản sao). Thẻ của Cổng 2 đã dựng (`1536d5cc`); chủ repo chưa quyết ở đó.
- **Số đọc từ đâu.** Git của bản sao, hồ sơ `_acceptance/lich-su-nhap-tep/` của vòng, bản ghi của phiên đo, và bản ghi
  của phiên chấm cùng 44 tác tử của nó (các tệp bản ghi trên máy, không nằm trong kho nào).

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
| 7   | Tác tử của bước chấm có gọi được skill không | Gọi được (một tác tử thử); trong lượt chấm, 0 trên 44 tác tử tự gọi     |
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

**Ở bước chấm, cổng của plugin không chạy tới.** Tệp đầu vào của lượt chấm nêu `make check` trong ba bộ lệnh, và bước
chấm có chạy nó trên `b6c9042f`. Lệnh đỏ và dừng ở bước `test` («make: \*\*\* [test] Error 1»: 4 tệp kiểm, 8 ca đỏ), nên
bước `design-assembly` đứng sau không chạy. Các ca đỏ đọc được ở đuôi lời đáp là bài kiểm cổng chứng minh của chính kho
(`tools/proof_gate/proof-gate.test.ts`): khối `PageState` của màn chi tiết thiếu một dòng nhập kho ở `design/intake.yaml`.

Dòng xanh lúc 12:41Z và lần đỏ này không cùng một cây: sau dòng xanh, vòng còn bốn commit, và commit cuối (`b6c9042f`,
13:38Z) đổi hồ sơ từ `approved` sang `implemented`. Trang này không chạy lại để chỉ ra commit nào làm bài kiểm ấy đỏ.

### 7. Tác tử của bước chấm gọi được skill

Gọi được, với loại tác tử chấm giao diện. Trong lượt chấm thì không tác tử nào tự gọi.

- **Lượt chấm.** Vòng 1 của S4 chạy từ 21:50Z ngày 09 tới 00:45Z ngày 10, có dừng giữa chừng để nhường máy cho một việc
  khác. Nó mở 44 tác tử: 37 `cham-lenh`, 5 `cham-ui`, 2 `cham-doc`. Con số ấy gồm cả các tác tử chạy trước lúc dừng và
  các tác tử chạy lại sau khi nối, nên một lượt chấm không bị dừng sẽ ít hơn. Đếm trên bản ghi của từng tác tử: **không
  tác tử nào gọi công cụ gọi skill.** Năm tác tử `cham-ui` chấm ba eval giao diện (E2, E6, E10); `design:ux-copy` có trong danh sách
  skill của chúng, và chúng chỉ dùng Bash, Read cùng công cụ trả kết quả. Đề kit giao cho chúng không nhắc skill nào.
- **Một tác tử thử.** Phiên chấm mở thêm một tác tử loại `cham-ui`, ngoài lượt chấm, lúc 00:18:31Z, chỉ để thử điều này.
  Nó gọi `design:ux-copy` trên một câu của màn («Chưa có lần nạp tệp nào.»), và skill thật được nạp (đầu trang
  «# /ux-copy»).
- **Công cụ của ba loại, đọc từ bản ghi của chính các tác tử.** Mỗi tác tử của lượt chấm ghi danh sách công cụ phiên
  trao cho nó. 5 tác tử `cham-ui` có 49 công cụ, trong đó có công cụ gọi skill. 37 tác tử `cham-lenh` có Bash, Read và
  công cụ trả kết quả. 2 tác tử `cham-doc` (phân loại phạm vi, tổng hợp báo cáo) có Read, Grep, Glob và công cụ trả kết
  quả. Hai loại sau không có công cụ gọi skill, nên không gọi được `design:ux-copy` dù đề có bảo; điều đó không được
  thử bằng một lần gọi.

Tác tử chấm và tác tử thử đều mở ở thư mục của phiên chấm (bản checkout của design-assembly) và vào bản sao khi chạy
lệnh. Lượt này không đo một tác tử mở thẳng trong bản sao.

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
  không có tác tử nào như vậy. Bảng dưới cho hai số ở gần nó nhất.

Số của bước chấm. Ba dòng đầu chép từ tờ dùng token của kit (`usage-report.md` trong hồ sơ của vòng); hai dòng cuối
đếm từ bản ghi của tác tử thử và của phiên chấm:

| Lượt                                             | Lần gọi | Token viết ra | Token mới ghi vào bộ đệm | Token đọc lại từ bộ đệm |
| ------------------------------------------------ | ------- | ------------- | ------------------------ | ----------------------- |
| Cả lượt chấm, 44 tác tử, gồm phần chạy lại       | 291     | 260 597       | 2 551 022                | 25 932 496              |
| Năm tác tử chấm giao diện (E2, E6, E10)          | 26      | 13 317        | tờ của kit không tách    | 2 143 152               |
| Một tác tử chấm giao diện (E2)                   | 4       | 2 598         | tờ của kit không tách    | 288 431                 |
| Tác tử thử: mở mới, gọi `design:ux-copy` một câu | 2       | 615           | 100 235                  | 82 416                  |
| Phiên chấm, không kể tác tử, tới lúc gửi thẻ     | 85      | 62 407        | 649 843                  | 18 874 744              |

Tác tử thử không chạy lệnh soát màn và không nhìn ảnh nào. Số của nó là cỡ của việc mở một tác tử mới rồi nạp skill:
khoảng 100 nghìn token mới ghi, trước khi có việc soát nào.

Dòng của phiên chấm tính từ lúc người gọi lại vòng (21:26Z ngày 09) tới lúc phiên gửi thẻ Cổng 2 (00:48Z ngày 10), qua
hai mô hình (`claude-opus-5-5` rồi `claude-fable-5-2`). Hai điều làm nó khác một lượt bình thường:

- Lượt chấm dừng một lần để nhường máy rồi nối lại, nên phiên chờ hơn hai giờ giữa chừng và chạy thêm các lượt đọc
  trạng thái máy.
- Phiên không gõ lại tệp tham số chấm (116 KB) vào lệnh gọi như cách của kit: máy chép nó vào một bản sao của kịch
  bản chấm. Cách của kit sẽ tốn thêm cỡ 80–100 nghìn token; đó là ước, không đo.

## Điều lượt đo cho thấy

- **Dòng phích tự tới người dựng.** Không có việc nào phía kit, người dựng vẫn nhận câu của phích từ trang luật và tờ đề
  bài, gọi skill ở cả hai vai, và khai ở danh sách. Cổng của repo bắt được lúc lời khai còn thiếu.
- **Chỗ hở lớn nhất là ảnh.** Ở một repo có màn sau đăng nhập và không có `src/screens.ts`, lệnh soát màn vẽ trang đăng
  nhập dưới tên màn. Mắt chỉ nhìn được nhờ người dựng tự tìm ảnh khác. Một tác tử mới chạy lệnh soát màn như việc 2 của
  trang đề nghị sẽ gặp đúng chỗ này.
- **Phát hiện của mắt không vào kênh của plugin** khi ảnh không đến từ lệnh soát màn.
- **Lời khai do người dựng tự viết.** Cổng thấy có lời khai; nó không thấy mắt đã nhìn ảnh nào. Đó là điều giới hạn
  `capability-design-review-eye-unheld` đã nói.
- **Bước chấm của kit không tự gọi phích.** Tác tử chấm giao diện có công cụ và gọi được skill khi được bảo; không ai
  bảo thì 44 tác tử của lượt chấm không gọi lần nào. Phích chỉ chạy ở bước chấm nếu kit trao dòng phích cho tác tử ấy.
- **Bước chấm không phải chỗ cổng của plugin chắc chắn chạy.** `make check` của lượt chấm dừng ở một bài kiểm khác của
  kho, trước bước của plugin.

## Điều lượt đo không cho thấy

- Một lượt, một vòng, hai màn, một kho. Không số nào ở đây là một tỷ lệ.
- Người dựng chỉ sửa chữ (điều 5) chưa có số.
- Tác tử chấm tự gọi skill khi đề của nó có dòng phích: chưa đo. Lượt thử chỉ cho thấy nó gọi được khi được bảo thẳng.
- Giá của một tác tử mới chạy mắt chưa đo.
- Dòng phích được viết tay vào sổ; đường đi qua câu hỏi của `plugs.mjs` không được đo.
- Phiên có sẵn skill `design:ux-copy`. Phiên không có skill ấy thì không đo.

## Vòng trên bản sao dừng ở đâu

Lượt đo không còn việc gì. Vòng của kit trên bản sao thì chưa xong, và đó là việc của chủ repo ở bản sao:

- Vòng 1 của bước chấm ra **REJECT**, năm eval đỏ: E4, E5, E9, E12 và E13.
- E13 đỏ vì cổng chứng minh của kho (cùng điều làm `make check` đỏ ở trên).
- E4, E5, E9, E12 là các nhóm ca trình duyệt có đăng nhập. Theo báo cáo, các ca đã chạy đều đạt, rồi bước dọn cuối báo
  «the signed-in suite wrote into \_acceptance/» nên lệnh thoát khác 0 và các khổ còn lại bị bỏ qua. Phiên chấm đọc đó là
  do các nhóm chạy cùng lúc với tác tử chụp ảnh; trang này không kiểm lại điều ấy.
- Phiên chấm đã dựng thẻ của Cổng 2 (commit `1536d5cc` của bản sao). Chủ repo chưa quyết ở cổng ấy.

Bản sao chờ chủ repo xoá.
