---
type: decision
title: "Thiết lập có kết quả định sẵn: đầu vào in ra, lệnh kiểm của repo chạy hai lần, dấu trên commit, rào và đường ra"
links:
  - wiki/specs/0030-setup-has-a-fixed-result.md
  - wiki/decisions/0170-setup-in-one-sitting.md
  - wiki/decisions/0175-the-setup-lays-one-component-per-need-and-a-green-check.md
  - wiki/decisions/0176-every-value-the-setup-lays-is-a-token-and-the-setup-ends-green.md
  - docs/trials/stage-27-1-spec-sheet.md
sources:
  - plugins/design-assembly/scripts/init.mjs
  - plugins/design-assembly/scripts/setup-inputs.mjs
  - plugins/design-assembly/scripts/setup-check.mjs
  - plugins/design-assembly/scripts/setup-finish.mjs
  - plugins/design-assembly/scripts/setup-writes.mjs
  - plugins/design-assembly/scripts/setup-marks.mjs
  - plugins/design-assembly/scripts/setup-guard.mjs
  - plugins/design-assembly/scripts/setup-abandon.mjs
  - plugins/design-assembly/scripts/decide.mjs
  - plugins/design-assembly/references/contract.md
  - plugins/design-assembly/tests/test-setup-review-27-1.mjs
  - docs/trials/item-27-1-tests-red-run.txt
---

# 0181 Thiết lập có kết quả định sẵn: đầu vào in ra, lệnh kiểm của repo chạy hai lần, dấu trên commit, rào và đường ra

## Status

Đã quyết, 2026-12-06, mục 27.1, plugin 0.127.0. Đề bài 0030 và tám điều máy chọn M1–M8 được chủ repo duyệt ngày
2026-12-06 («Duyệt», tờ `docs/trials/stage-27-1-spec-sheet.md`). Những điều dưới đây ngoài đề bài là lựa chọn của máy khi
dựng; chủ repo gạch được.

## Context

Ở các lượt đo 26.6 đến 26.8, cùng một bản plugin cho kết quả thiết lập khác nhau giữa các ca: phiên tự viết bản thiết kế,
amend commit của `init --finish`, gỡ khối độ dài, để `components.json` ngoài commit, để `make check` đỏ, và người chạy commit
hộ. Đề bài 0030 đòi thiết lập là một lệnh có kết quả là hàm của đầu vào, và phiên chỉ trả lời câu hỏi.

## Decision

- **Đầu vào in ra và vào commit.** `init` in mười hai dòng dưới `inputs:` (`scripts/setup-inputs.mjs`); lời commit mang
  chúng, cùng ba dòng đuôi `Design-Assembly-Inputs:`, `Design-Assembly-Start:`, `Design-Assembly-Tree:`. Giờ trong ngày,
  thư mục của bản sao, biến môi trường lạ và skill không phải phích không đổi cây.
- **Mọi tệp do lệnh viết.** Bản thiết kế được đặt cùng nền trên tuyến `new` dù có người hay không, ở trạng thái chưa ai
  duyệt; registry vào `components.json` qua `--registry` và `--registry-key` (khoá chỉ là tên biến); tệp bỏ qua của lint và
  định dạng để `tools/design-assembly/` ra ngoài (`scripts/setup-writes.mjs`). Skill `new` và `init` không còn bước sửa
  tay.
- **Lệnh kiểm của repo chạy hai lần** (`scripts/setup-check.mjs`): ở BASE trước khi ghi gì, và trong `--finish` trước khi
  commit. Phần đỏ từ BASE và phần đỏ rồi xanh được nêu, không chặn; phần thiết lập làm đỏ thì không commit; tệp lệnh kiểm tự
  viết ra không vào commit. Repo không khai lệnh kiểm và không có `--check` thì dừng ở bản nháp.
- **Màu chính giải trên kênh 8 bit** (`solvePrimary` ở `templates/tools/design-assembly/theme.mjs`), để tương phản khi rê
  còn đạt sau khi viết thành hex.
- **Dấu và trạng thái.** `status` in `setup: kept`, `changed after the setup` kèm tệp, hay `abandoned`
  (`scripts/setup-marks.mjs`).
- **Rào và đường ra.** Hook `scripts/setup-guard.mjs` chặn sửa tay, commit, reset, rebase, nhánh mới và ghi vào `design/`
  bằng chuyển hướng khi nhật ký thiết lập mở; chặn amend và reset dời HEAD khi HEAD là commit thiết lập. Lời từ chối nêu lệnh
  của plugin và `init --abandon` (`scripts/setup-abandon.mjs`), lệnh đưa mọi tệp về như BASE hay làm một commit đảo.
- **Tuyến nâng cấp chạy `upgrade` trong `init`**; bản thử đỏ thì không ghi gì. `decide --chosen --screen setup` trên bản
  công cụ cũ hơn thì từ chối và bảo nâng trước.
- **M8:** chiều cao hàng của danh sách là 2.75rem, đặt cùng nền và khai ở danh sách điều thiết lập tự chọn; màn repo đã có
  giữ chiều cao hàng của nó. **M7:** `font-source --loader` ghi dòng sổ nguồn cho phông bộ nạp tải lúc dựng, ghim theo gói
  và bản, licence ghi «không nêu».
- **Hai sửa ở `decide` để tuyến có người chạy hết** (ngoài chữ của đề bài, cần cho tiêu chí 1): lời đáp «giữ» cho một thẻ
  vai màu mang ngày trả lời (`--on`, mặc định hôm nay) làm ngày hỏi (`asked_on`), nên không bị coi là cũ; «giữ» một câu có
  nguồn công thức ghi giá trị khuyến nghị của câu vào lựa chọn (`neutral_family: grey`, `status_tones: [error]`), nên
  `apply` có họ màu trung tính và các tông trạng thái. Sửa này có hiệu lực ở mọi lần gọi `decide`, không chỉ trong thiết
  lập: trước đó «giữ» cho `color-roles-neutral` và `color-roles-status` luôn bị từ chối; nay được nhận khi ngày trả lời từ
  `recommended_since` (2026-11-22) trở đi, và vẫn bị từ chối khi `--on` nêu một ngày trước đó, vì ngày ấy khuyến nghị là
  chờ.
- **Sau lượt soát độc lập của PR 300**, máy chọn thêm:
  - `--finish` và `--abandon` chạy trên gốc mà nhật ký ghi; gọi từ một thư mục bên trong repo thì từ chối, không đổi gì,
    và nêu `--target <gốc>`. Lời từ chối của rào cũng nêu `--abandon --target <gốc>`.
  - Hook của repo từ chối commit thiết lập: không có commit, HEAD về lại nhánh lúc bắt đầu, nhánh `design-assembly/setup`
    vừa tạo (chưa mang gì) được gỡ, nhật ký vẫn mở. Nhánh thiết lập trên đúng commit nhật ký mở không làm nhật ký thành cũ
    (phiên chết giữa lúc tạo nhánh và lúc commit); `--abandon` đưa HEAD về nhánh lúc bắt đầu.
  - Hook của repo đổi tệp của thiết lập lúc commit (bộ định dạng chạy trước commit): chọn **gỡ commit lại**, không ghi dấu
    theo cây thật. Ghi dấu theo cây thật cần amend, mà amend chạy lại hook và hook có thể đổi tiếp; gỡ lại thì tiêu chí 5
    («lời commit có `Design-Assembly-Tree:` bằng cây của nó») luôn đúng với mọi commit thiết lập còn lại. Tệp ở lại trong
    vùng chờ đúng như hook để, nhật ký vẫn mở, `--finish` chạy lại thì commit được khi hook không đổi gì nữa (bộ định dạng
    đổi một lần là xong). Chỉ gỡ đúng commit lượt này vừa làm (`HEAD^`, khi HEAD là nó và cha của nó là HEAD ngay trước);
    HEAD là commit khác thì không dời gì. `--finish` trên nhật ký cũ (HEAD đã đi tiếp từ lúc mở) từ chối trước khi commit,
    nên commit người làm tay không rời nhánh.
  - Mọi dòng của lời commit dài tối đa 100 ký tự, mức `body-max-line-length` của commitlint bản quy ước; dòng đầu vào dài
    hơn xuống dòng, thụt bốn dấu cách. Băm đầu vào vẫn tính trên dòng chưa ngắt.
  - Tệp lệnh kiểm viết ra ở mọi lượt `--finish` vào nhật ký trước khi báo đỏ, nên lượt sau không bị chính chúng chặn.
  - Rào sau commit thiết lập chỉ chặn `git reset` nêu một commit khác HEAD mà không nêu đường dẫn; `git reset`,
    `git reset --hard` và reset đường dẫn đi qua.
  - `--check` từ chối phần bắt đầu bằng `cd` (mỗi phần chạy riêng từ gốc); `--registry` từ chối địa chỉ có tên và mật
    khẩu hay chuỗi truy vấn, và không lặp lại địa chỉ ấy.

## Consequences

- Hợp đồng của plugin đổi ở năm chỗ đề bài nêu (mục «Not a ledger: the setup's commit» của
  `references/contract.md`, và câu về hook), cộng các điều của lượt soát ở trên.
- `make -pnq check` không chạy công thức của các đích của lệnh kiểm, nhưng như mọi lần make chạy, nó vẫn chạy dòng công
  thức đánh dấu `+` hay gọi `$(MAKE)`, và làm lại makefile được include khi nó cũ.
- Thiết lập chạy mã của repo: lệnh in ở khoá `check` và không gì khác; vẫn không cài, không đăng nhập, không đẩy.
- Mười ba dòng gác lại rời `docs/plan/plan.json`: sáu dòng đã sửa từ giai đoạn 26 và bảy dòng tiêu chí 1 đến 11 chứng.
  Các dòng cần tiêu chí 12, mục 27.2 hay 27.3 ở lại.
- Rào khớp chữ của lệnh Bash nên chỉ làm chậm việc lệch, không chặn hết; điều giữ là cây mà commit thiết lập mang, `status`
  đọc nó.
