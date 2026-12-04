---
type: decision
title: "Bộ đếm tự gạch điều người soát gạch theo luật, so D2 theo vai trò, và đọc repo nhiều gói"
links:
  - wiki/specs/0022-the-scoreboard-does-the-plugin-stop-the-guessing.md
  - wiki/decisions/0165-how-the-consistency-measures-count.md
  - wiki/decisions/0166-how-the-baseline-runs-on-the-case-set.md
  - docs/trials/stage-26-6-baseline-recount.md
  - docs/scoreboard/README.md
sources:
  - docs/trials/stage-26-6-baseline-recount.md
  - docs/trials/item-26-6-counters-tests-red-run.txt
---

# 0167 Bộ đếm tự gạch điều người soát gạch theo luật

## Status

Đề xuất của máy, 2026-12-04, mục 26.6 (N1: chủ repo gạch được). Định nghĩa bản 4 và ngưỡng bản 5 không lên bản.

## Context

Ở lượt đo nền 2026-12-03, người soát độc lập gạch tay phần lớn số máy in: mã thư viện nền, phần của linh kiện ghép, thứ
truy được về dòng sổ, thứ không phải lựa chọn của bản dựng, trạng thái kể theo dạng riêng (L1–L5), tệp `chosen` đếm như
câu hỏi (L9), D2 so tên thẻ thay phần (L8). Ở ca c (repo nhiều gói) máy mù, người soát đếm bằng đọc (L10). Lượt đo lại
26.6 phải được đếm bằng cùng một bộ đếm với lượt nền, nên bộ đếm phải tự làm những việc ấy trước, và lượt nền được đếm lại.

## Decision

- **Giữ nghĩa của định nghĩa bằng hai số.** `m1` in `counted` (số đếm như `how` đọc, tức `deviation-counted`) và
  `count` (sau khi máy gạch); mỗi chỗ gạch nằm ở `struck` với luật và lý do. Các luật nằm ở một chỗ:
  `tools/scoreboard_strikes.mjs`. L6 (đã khai) và L7 (ô cấu trúc) vẫn là của người soát; L7 là mục parked 21, chủ repo quyết.
- **Không gạch theo tên trần:** linh kiện lượt đo tự định nghĩa không bị gạch vì trang hành vi nhắc tên ấy hay vì một tệp cũ
  có tên ấy (đếm lại và đợt soát độc lập tìm ra: `Notice` của màn mẫu và `Notice` bản dựng tự viết là hai linh kiện; một
  `Dialog` tự viết không phải `Dialog` trang hành vi đòi). L4 «repo có trước» còn đòi chỗ dùng lấy từ chính tệp đã định
  nghĩa nó, không từ một gói; trang hành vi chỉ «đòi» khi tên đứng sau một chữ đòi (with, through, use, dùng, qua…) hay
  trong một hàng bảng. `--since` nói commit lượt đo lấy bản sao.
- **M3:** tệp loại `chosen` không đếm, ghi ở `struck` với L9.
- **D2 so vai trò của phần** (`roleOf` ở `tools/scoreboard_render.mjs`): tiêu đề; hàng lọc (ô nhập, hay linh kiện tên
  Filter/Search, kể cả khi nằm trong một hàng bọc); chi tiết; bảng; còn lại giữ tên. Tên thẻ vẫn in ở `layout`. Đây là lựa
  chọn của máy như N1 của 0165.
- **Repo nhiều gói:** gốc có `workspaces` hay `pnpm-workspace.yaml` thì đọc mã ở `apps/*/`, `packages/*/`, sổ ở `design/`
  của gốc hay `packages/*/design/`; `m3` và `--snapshot --case` đọc cả hai chỗ. `how` của định nghĩa bản 4 nói `src/` cho
  giá trị viết thẳng: phạm vi này là lựa chọn của máy, đã khai, chủ repo gạch được (N1), không phải đổi định nghĩa. Phần lỗi
  của plugin (từ chối danh sách đã khai khi chưa có `screens.yaml`) vẫn ở mục gác lại.
- **Vệ sinh lượt chạy:** mỗi bản sao sàn một cổng riêng (từ 41730, bỏ qua cổng đang có máy chủ khác nghe, ghi ở `copies.json`); người dựng bị cấm `pkill`,
  `killall` (luật Bash chỉ khớp đầu lệnh: hẹp cửa, không đóng hẳn). Công cụ không tin thư mục bản sao thay chủ repo: đó là câu anh trả lời hộp hỏi tin của Claude Code; người dựng
  không cần, vì `--allowedTools` và `--settings` đủ.
- **Xu hướng** (`--trend`) xếp theo ca rồi thứ tự dựng.

## Consequences

- Đếm lại mười bản sao của lượt nền: số máy để lại sau khi gạch bằng số người soát để lại ở mọi màn, mọi nhánh, độ lệch,
  M3 và D1–D3; ca c bằng số đọc. Không phán nào của chín ngưỡng đổi
  ([trang đếm lại](../../docs/trials/stage-26-6-baseline-recount.md)).
- Người soát của lượt đo lại bắt đầu từ `count`, chỉ còn gạch L6, thêm L7, và soát các chỗ máy gạch.
- Bản chụp sổ của lượt nền thiếu nguồn ghim và sổ quyết định; `--snapshot` nay chụp cả hai.
