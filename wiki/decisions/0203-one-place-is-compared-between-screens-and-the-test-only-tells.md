---
type: decision
title: "Cùng một chỗ được so giữa các màn trong trình duyệt; bài đo kể ra chỗ lệch, chưa đỏ"
links:
  - wiki/charter.md
  - wiki/specs/0039-one-place-measures-the-same-on-every-screen.md
  - wiki/specs/0038-places-that-share-a-template-share-its-decisions.md
  - wiki/decisions/0202-a-rule-lists-its-places-and-the-gate-only-tells.md
sources:
  - plugins/design-assembly/templates/tools/design-assembly/measured-places.mjs
  - plugins/design-assembly/templates/tools/design-assembly/adapters/playwright-read-places.mjs
  - plugins/design-assembly/templates/tools/design-assembly/adapters/playwright-places.mjs
  - plugins/design-assembly/templates/tools/design-assembly/rule-places.mjs
  - plugins/design-assembly/templates/owned/measured-places.spec.ts.template
  - plugins/design-assembly/references/contract.md
  - plugins/design-assembly/references/checks.md
  - plugins/design-assembly/references/limits.json
  - plugins/design-assembly/tests/test-measured-places.mjs
  - plugins/design-assembly/tests/test-measured-places-browser.mjs
  - "chủ repo, 2027-01-01: «Duyệt đề bài 0039 theo cả ba khuyến nghị»"
---

# 0203 Cùng một chỗ được so giữa các màn, và bài đo chỉ kể ra

## Status

Accepted, 2027-01-01. Plugin 0.147.0. Lát 1 của đề bài 0039 (M1 tới M6, M9), ngoài kế hoạch, làm mục 30.1 chậm một PR.

## Context

Nút ở đầu màn cao 28 px ở màn này và 32 px ở màn kia, mà mọi cổng xanh: cổng nào cũng chấm từng màn một, và xét riêng thì không
màn nào sai. Lát 3 của đề bài 0038 ([0202](0202-a-rule-lists-its-places-and-the-gate-only-tells.md)) cũng chờ một phép nhìn thấy chỗ
khác nhau thật, thay cho chỗ chưa ai thử.

## Decision

- **Một bài kiểm trình duyệt mới, giao cho repo:** `tests/e2e/measured-places.spec.ts`. Repo nói cách mở từng trạng thái, plugin đo
  và so. Nó chạy trong một bài duy nhất, vì phải có đủ các màn mới so được.
- **Chỗ do máy nhận ra:** loại bề mặt, khối có tên gần nhất, loại phần tử. Hai điều chốt lúc dựng, đề bài chưa nói:
  - **Vỏ được xét trên cả lượt đo, không theo từng màn.** Một khối đặt tên cho chỗ khi ở ít nhất một màn nó là khối gần nhất bọc từ
    hai thứ trở lên; còn lại là vỏ. Lượt thử xét theo kích thước từng chỗ, nên cùng nút đầu màn mang hai tên ở hai bề rộng. Bản dựng
    đầu đòi vỏ không bao giờ bọc hơn một phần tử; lượt chạy lại cho thấy thế là sai: một vỏ có lúc bọc cả nhóm nút, và hai nguyên
    nhân đã biết biến mất.
  - **Khối bọc cả trang là khung,** không đặt tên cho chỗ nào bên trong.
- **Chiều cao của chữ xuống dòng và của ô tự giãn không được so:** số ấy nói nội dung dài ngắn.
- **Kể ra, không đỏ.** Một chỗ lệch là một dòng, dù lệch ở mấy bề rộng, mấy giá trị. Cổng không đòi bài đo này.
- **Chỗ cố ý khác và chỗ nợ** nằm ở phần `measured` của `design/rule-places.json`. Thiếu lý do hay thiếu việc sẽ trả thì đỏ; lệnh
  `rule-places --base` kê dòng nhánh vừa thêm để lên thẻ chủ repo vốn phải ký.
- **Màn có nhiều địa chỉ khai `addresses` trong sổ màn.** Địa chỉ nào danh sách trạng thái của repo bỏ quên thì bài đo tự mở. Chỗ
  không mở được thì nêu tên kèm lý do.
- **Lên bản chỉ viết bài đo ở repo có danh sách trạng thái** (`tests/e2e/routes.ts`); ở repo khác thì nói cách nối.

## Consequences

- Câu trả lời của lệnh `rule-places` lên bản 2, vì thêm phần đo.
- Mỗi lượt kiểm của repo dài thêm: ở chính repo này 32 giây cho 18 trạng thái, hai bề rộng. Ở đây nó so được 7 chỗ, không chỗ nào
  lệch, 4 chỗ chỉ có ở một màn.
- Lát 2 (đỏ ở nơi sổ đã ghi con số) dựng trên bài đo này.
- Chênh đúng 1 px không báo, kể cả cỡ chữ 13 và 14 px. Các chỗ không thấy khác nằm ở `limits.json` (`measured-places-*`).
