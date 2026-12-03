---
type: decision
title: "Lượt đo mốc chạy trên bộ ca thế nào: bộ đề bản 2, bản sao theo ca, và đường lùi của delivery-loop"
links:
  - wiki/specs/0022-the-scoreboard-does-the-plugin-stop-the-guessing.md
  - wiki/specs/0025-the-design-system-release-in-seven-parts.md
  - wiki/decisions/0165-how-the-consistency-measures-count.md
  - docs/trials/stage-26-4-baseline-sheet.md
  - docs/scoreboard/tasks/v2.json
sources:
  - docs/trials/stage-26-4-consistency-sheet.md
  - docs/trials/stage-26-case-sheet.md
---

# 0166 Lượt đo mốc chạy trên bộ ca thế nào

## Status

Accepted, 2026-12-03, cho tám chỗ máy tự chọn của [tờ chạy](../../docs/trials/stage-26-4-baseline-sheet.md). Chủ repo
đáp trên phiếu chọn: chỗ 4 giữ 0.76.0, chỗ 5 Claude Code với vòng tắt, sáu chỗ còn lại theo khuyến nghị. Lời anh nằm
nguyên văn ở mục «Lời chủ repo» của tờ.

Năm mục 9 đến 13 máy khai sau lời anh, sau đợt soát PR 277: lệnh kiểm không cần dịch vụ, K2 tính cả ca d, plugin khác
tắt ở hai nhánh, cách gỡ bản sao, ghim commit và mô hình. Các mục ấy chờ anh gạch (N1); trang này ghi chúng là đề xuất.

## Context

Công cụ của tờ điểm chỉ biết ba màn của ứng dụng mẫu (bộ đề bản 1) và hai bản sao lấy từ kho này. Lượt đo mốc của 26.4
đo năm ca. Mỗi ca có hai nhánh và hai màn cùng loại (câu 6a). Bản sao của ca được làm theo ba cách: sàn mới, sàn cùng tệp
.fig, hay clone của một repo thật chỉ được đọc. Ca e không người quyết (câu 7a), và K2 cộng trên các ca có người quyết
(câu 5a). Hai repo thật dựng bằng delivery-loop, mà vòng ấy có cổng người.

## Decision

- **Bộ đề bản 2** ([tasks/v2.json](../../docs/scoreboard/tasks/v2.json)): mỗi ca hai màn cùng loại, cùng chữ cho hai nhánh,
  và mục `copies` nói cách dựng hai bản sao của mỗi ca. Luật của bộ đề, tên màn của ca, nhãn, câu hỏi, phạm vi của ca e và
  tổng K2 ở một chỗ: `tools/scoreboard_case_run.mjs`. Công cụ chạy lượt đo (`tools/scoreboard_run.mjs`) đọc qua đó.
- **Bản sao theo ca** (`tools/scoreboard_case_copies.mjs`), dùng lại cách gỡ và cách chụp sổ của
  `tools/scoreboard_copies.mjs`:
  - ca sàn lát một sàn rồi chép sang bản kia, nên hai bản giống nhau ở BASE;
  - ca repo thật `git clone --local` rồi gỡ remote, và repo thật chỉ được đọc;
  - dòng giấy phép vào `.env` của bản sao chỉ khi git bỏ qua tệp ấy; giá trị không in, không vào hồ sơ;
  - lệnh gỡ nhận bản sao clone, vì gốc của nó không là commit BASE; vì một clone khác của cùng nguồn có cùng gốc, mỗi
    bản sao mang một dấu ngẫu nhiên của lượt trong `.git/config`, và lệnh gỡ đòi đúng dấu ấy, không xoá một liên kết;
  - lệnh gỡ không ghi câu hỏi nào mang giá trị của `.env` của bản sao, và lời báo không nói giá trị;
  - máy chép câu ra hồ sơ rồi đưa anh lệnh xoá; máy không tự xoá dưới ~/dev. Ứng dụng chặn `rm -rf` dưới `~/dev` có chủ
    ý, và một lệnh node lách qua chặn ấy không phải là được phép xoá. Ghi chú ghi rằng bản sao chờ chủ repo xoá; chỉ
    bài kiểm trong thư mục tạm xoá, qua một tuỳ chọn riêng. Cách này giữ cho cả bản sao của ứng dụng mẫu;
  - clone đứng ở commit ghim trong bộ đề (commit bảng ca đã đọc);
  - plugin của nhánh P, tệp settings của người dựng và danh sách lõi rỗng nằm ở `<notes>-plugin`, ngoài bản sao và ngoài
    ghi chú.
- **Người dựng** (`--builder`): hai nhánh cùng mô hình, cờ và tệp settings. Tệp cấm đọc `.env` ở mọi ca và tắt mọi
  plugin mà bản sao bật; nhánh P thêm `--plugin-dir`.
- **Hình tệp lượt đo của bộ đề bản 2:**
  - mỗi nhánh của mỗi ca giữ bảy dòng `audit --parts` trước và sau;
  - nhánh P giữ thiết lập (C4);
  - ca không người quyết không có ô màn được đo, lời chấm hay nhãn;
  - `k2` cộng trên các ca có người quyết;
  - các trường ấy là hồ sơ, không là ô của định nghĩa, nên định nghĩa và ngưỡng không lên bản;
  - ở cách đo 3, D1 đến D3 sau khi gạch và số máy đếm được niêm phong cùng nhãn, như độ lệch. Lượt không có ô ca giữ
    dấu niêm phong cũ.
- **delivery-loop:** ở ca c và d, bản dựng chạy `claude -p` với vòng tắt. Lý do: vòng dừng ở bước thiết kế và ở Cổng 1, và
  Cổng 2 cần bộ kiểm mà bản sao không chạy được. Trục người dựng «delivery-loop» ghi là chưa phủ.
- **Nhánh C của ca d** giữ plugin 0.76.0. Ca ấy so «lên đời hay đứng yên»; `drop_in_C` để gỡ khi chủ repo gạch.

## Consequences

- `make scoreboard-check` giữ bộ đề bản 2 và hình tệp lượt đo trên bộ ca. Bài kiểm chạy trong thư mục tạm; không bản sao nào
  được dựng trước lời chủ repo.
- Lượt đo mốc không đo delivery-loop. Lượt đo lại ở 26.6 phải đo, hay lại ghi là chưa phủ.
- Ca d không nói plugin hơn «không plugin» bao nhiêu; bốn ca kia nói.
