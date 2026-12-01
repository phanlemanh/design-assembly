---
type: decision
title: "Tầng cấu trúc được giữ trước khi dựng bằng một phép kiểm theo nhánh, structure-first"
links:
  - wiki/specs/0021-the-structure-tier-of-a-screen.md
  - docs/trials/item-16-7-structure-asked-before-build.md
  - plugins/design-assembly/references/checks.md
sources:
  - "chủ repo, 2026-12-01: «Chưa đóng, sửa dòng hai», sau lượt thử 17 (mục 16.6)"
  - "chủ repo, 2026-12-01: chọn «Phép kiểm theo nhánh» trong ba cách đưa ra cho repo chưa có sổ cấu trúc"
  - docs/trials/item-16-7-tests-red-run.txt
---

# 0142 Tầng cấu trúc được giữ trước khi dựng bằng một phép kiểm theo nhánh

## Status

Đã chọn, 2026-12-01 (plugin 0.96.0, mục 16.7).

## Context

Lượt thử 17 cho thấy một repo có màn mà chưa có sổ cấu trúc (`design/structure.yaml`) thì cổng xanh: dòng
`structure-coverage` chỉ được đặt sau mục đầu tiên của sổ, nâng bản không đặt gì, nên chỉ phiếu giao việc hỏi, và một tác
tử không chạy phiếu không gặp câu hỏi nào. Đặt `structure-coverage` ở mọi repo có màn sẽ làm đỏ `main` của mọi repo đang
xanh khi nâng bản, trái luật «một dòng chỉ được đặt nơi nó giữ hôm nay». Chủ repo chọn cách thứ ba: một phép kiểm so nhánh
với `main`, như `owner-calls` và `decision-sheet` đã làm.

## Decision

Dòng cổng mới `structure-first` (tệp `structure-first.mjs` của công cụ) đọc những gì nhánh thêm so với chỗ nó rời `main`,
cả phần chưa commit: một màn mới trong sổ màn, một hành động mới trên dòng của một màn, một hành động của mô hình được thêm
hay đổi. Cặp đối tượng × việc mà màn hay hành động ấy mang, đọc như `structure-facts` đọc, phải có dòng sổ cấu trúc với bề
mặt và chế độ trong danh sách đã duyệt; thiếu sổ, thiếu dòng hay thiếu một trong hai thì đỏ, nêu cặp, màn, hành động, và
nói đưa câu hỏi của `structure-facts` cho chủ repo, ghi lời đáp bằng `structure-record`. `main` và nhánh không chạm gì thì
xanh. Không có `main` để so thì đỏ và nói cách đặt tên hay lấy về, như hai phép chị em.

Bên cạnh `structure-coverage`: dòng ấy vẫn giữ cả sổ khi sổ đã có. Nơi cổng có nó, `structure-first` để cho nó những cặp
một màn đang mang, nên một dòng thiếu chỉ được nói một lần; `structure-first` chỉ nói phần dòng kia không thấy (sổ chưa
có, hay hành động chưa màn nào mang).

Người dẫn và `adopt` đặt dòng ở mọi repo có sổ màn, chỉ nơi nó giữ lúc ấy; nâng bản không đặt gì.

## Consequences

- Repo có sổ màn mà chưa có sổ cấu trúc nay đỏ trên nhánh trước khi dựng, sau khi người dẫn hay `adopt` chạy lại.
- Repo chỉ nâng bản vẫn im như trước; chỗ hở ấy ghi ở giới hạn `structure-first-reads-three-changes`, cùng những thay đổi
  phép kiểm không đọc (trường của đối tượng, `shows`, màn dựng trong mã mà không có dòng sổ màn).
- Lời trong dòng sổ có phải của chủ repo không thì không phép kiểm nào biết; dòng viết tay có bề mặt và chế độ vẫn qua.
- Phiếu nay hỏi bố cục của một cặp một lần cho mọi màn mang nó, dưới `screens:layout:…`; repo có công cụ cũ hơn 0.96.0 vẫn
  được hỏi theo từng màn.
