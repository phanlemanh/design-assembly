---
type: decision
title: "Giao kèo của người dựng đứng được trên mọi repo, và chỉ với plugin repo đã nhận"
links:
  - docs/trials/stage-26-6-rerun-sheet.md
  - wiki/decisions/0169-every-choice-reaches-every-builder.md
  - wiki/decisions/0120-a-repository-with-no-makefile-and-a-package-with-no-src-folder.md
sources:
  - docs/trials/item-26-7-contract-tests-red-run.txt
  - plugins/design-assembly/tests/test-builder-on-any-repo.mjs
---

# 0174 Giao kèo của người dựng đứng được trên mọi repo, và chỉ với plugin repo đã nhận

## Status

Máy quyết, 2026-12-04, mục 26.7 (phần giao kèo của người dựng). Chưa ai duyệt; người soát độc lập của PR đọc nó.

## Context

Lượt đo lại 26.6 ở ca c (CRM, repo nhiều gói, tuyến adopt, không Makefile, chưa có `design/screens.yaml`) cho thấy ba
chỗ giao kèo của người dựng gãy:

1. `decide --chosen` từ chối vì repo chưa có sổ màn, nên không có danh sách đã khai nào (`declared` không đo được), và
   người dựng màn một ghi câu chờ vào thân commit.
2. Hai người dựng thêm `CampaignSheet`, `ActivitySheet` mà không ghi lại sổ linh kiện; `bun run design:check` đỏ sau
   hai màn. Trang luật của repo bảo chạy `make design-components`, `make design-assembly`, mà repo không có Makefile;
   dòng cổng cũng bảo `make design-components`.
3. Người dựng màn hai tìm thấy plugin 0.82.0 trong bộ nhớ đệm plugin của máy, gọi `decide` ở đó thay cho plugin của
   phiên (0.122.0), rồi viết câu chờ bằng tay.

## Decision

- **Khai không cần sổ màn.** Ở repo chưa có sổ màn, `decide --chosen --screen ID` nhận id người dựng đặt cho màn và
  nói rằng danh sách gọi màn bằng id ấy; ở repo có sổ màn, màn phải có trong sổ như trước. Khai không phải câu hỏi và
  không chặn gì, nên không bao giờ bị từ chối vì một sổ repo chưa có. Câu dễ đổi của `--ask` vẫn bị trả về `--chosen`
  (đề bài 0024), và nay lệnh nó chỉ tới chạy được; câu trong danh sách đóng và câu `--conflict` vẫn vào hàng chờ.
- **Lệnh nói đúng lệnh repo có.** Công cụ giữ một bảng các dòng của bước cổng (`WRITERS` trong
  `templates/tools/design-assembly/host-make.mjs`); một bài kiểm giữ bảng ấy bằng đúng công thức của
  `templates/mk/design-assembly.mk`. Repo có Makefile đọc `mk/*.mk` chạy `make <đích>`; repo không có chạy chính dòng
  ấy (`node tools/design-assembly/components.mjs --write`). Dòng cổng của sổ linh kiện, mã thông báo, cột và linh kiện viết
  ngoài thư viện nói lệnh ấy; trang luật của tuyến adopt nói cổng của repo (`bun run design:check`), các lệnh ghi lại,
  bảo chạy cổng trước mỗi commit, và bảo commit tệp sổ linh kiện cùng linh kiện.
- **Chỉ plugin repo đã nhận.** Mọi lệnh của plugin đọc dấu `design/tool-stamp.json` trong khế ước chung
  (`scripts/command.mjs`; cả `specimen.mjs` và `saved-design-file.mjs`, hai lệnh không đi qua khế ước ấy). Dấu là
  dấu gần nhất ở thư mục đích hay phía trên, tới gốc của bản checkout, nên lệnh nhắm vào một gói của workspace vẫn
  thấy dấu ở gốc. Plugin cũ hơn phiên bản dấu ghi thì nói hai phiên bản, nói chạy qua kỹ năng của plugin phiên
  đã nạp, rồi dừng với mã 2, không đọc không ghi gì; `--help` vẫn chạy. Plugin mới hơn dấu vẫn chạy như trước: từng phần
  repo chưa biết đã có lời từ chối riêng (`toolPredates`) và bảo nâng cấp. Trang luật nói cùng điều ấy bằng lời.

## Consequences

- Bản sao plugin cũ hơn 0.123.0 không biết lời chặn này; nó vẫn chạy nếu người dựng gọi nó. Lời của trang luật là chỗ
  duy nhất giữ đường ấy cho tới khi bản sao cũ rời máy (giới hạn `older-plugin-copies-do-not-stop`).
- Lời của chính các tệp xuất (DESIGN.md, gói hệ thống) và nguồn của các dòng sổ quyết định vẫn nói `make design-*`:
  chúng phải giống nhau ở mọi repo; chỉ dòng cổng nói lệnh của repo.
- Ở repo không có sổ màn, id màn trong danh sách khai không được đối chiếu với gì; gõ sai là hai danh sách
  (giới hạn `chosen-screen-unchecked-without-ledger`).
- Repo không có Makefile vẫn không tự chạy `design:check` trong lệnh kiểm của nó (giới hạn
  `gate-script-not-joined-to-the-repository-check` còn mở): trang luật bảo người dựng chạy trước mỗi commit, không gì
  bắt nó chạy.
