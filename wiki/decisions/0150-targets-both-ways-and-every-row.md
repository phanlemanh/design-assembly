---
type: decision
title: "Vùng bấm đo theo hai chiều trên trang, nút của mọi dòng của mọi bảng, và hai dòng sổ của bảng nói phần nào ai chứng"
links:
  - wiki/decisions/0012-column-types.md
  - wiki/decisions/0149-contrast-in-both-schemes-and-under-the-pointer.md
  - plugins/design-assembly/templates/tools/design-assembly/adapters/playwright-targets.mjs
  - plugins/design-assembly/templates/owned/templates.spec.ts.template
sources:
  - docs/trials/item-18-2-tests-red-run.txt
  - docs/owner-decision-sheet-2026-11-23.md
  - "chủ repo, 2026-11-24: «Có, đặt chữ ẩn (Recommended)» (câu 4.4 của tờ quyết ngày 2026-11-23)"
  - "chủ repo, 2026-12-01, gõ ở phiên điều phối: «Chạy giai đoạn 18»"
---

# 0150 Vùng bấm đo hai chiều, nút của mọi dòng

## Status

Máy chọn, 2026-12-01 (plugin 0.103.0, mục 18.2). Không đổi dòng nào của hợp đồng, không đổi số lõi. Chữ chờ của
`RowActions` làm theo lời chủ repo ngày 2026-11-24.

## Context

Ba giới hạn mức nặng còn mở ở bảng và dòng: cỡ vùng bấm chỉ đọc chiều cao từ lớp trong mã nguồn
(`target-size-height-only`); bài kiểm trình duyệt chỉ đọc nút của dòng đầu của bảng đầu (`row-actions-first-row-only`);
hai dòng `column-width` và `table-density` của sổ quyết định được tính là giữ trong khi công cụ chỉ giữ rằng không màn
nào ghi đè (`table-rows-partially-held`). Và mục gác lại ngày 2026-11-24: `RowActions` đặt tên đang chờ lên trang.

## Decision

1. **Đo vùng bấm trên trang, theo hai chiều.** `tools/design-assembly/adapters/playwright-targets.mjs` đo hộp của từng nút
   người bấm được, so với cỡ vùng bấm mà cổng giữ cho mức tuân thủ (`design/theme.json`, phép kiểm `target-size`). Theo
   WCAG 2.5.8: liên kết trong câu không phải vùng bấm riêng; nút nhỏ qua khi vòng tròn bằng cỡ ấy quanh tâm nó không chạm
   nút khác. Phần tử chỉ vẽ cho trình đọc màn hình không phải vùng bấm; ô chọn bấm qua nhãn thì đo nhãn. Repo chưa quyết
   cỡ vùng bấm thì không đo.
2. **Nút của mọi dòng của mọi bảng** (nút, không phải liên kết của một cột cuộn theo dữ liệu) phải nằm trong cửa sổ ở
   mọi bề rộng, và trong mọi bảng các cột ghim chừa đủ chỗ cho cột cuộn.
3. **Hai dòng sổ của bảng nói phần nào ai chứng.** Cổng đòi hàng có phép kiểm của công cụ phải trỏ vào công cụ, nên `check`
   giữ nguyên. Khi bài kiểm của bảng có kiểu (`tests/typed-table.test.tsx`) nêu quyết định, người dẫn thêm phép kiểm
   `test-names`: đỏ khi bài kiểm mất hay thôi nêu quyết định; lời ghi của dòng nói tổng chiều rộng và mật độ thuộc bài
   kiểm ấy, công cụ giữ rằng không màn nào ghi đè. Cổng chỉ đọc rằng bài kiểm còn đó và nêu quyết định; bài kiểm có
   còn chứng hay không là việc của chính nó, chạy cùng các bài kiểm của repo. Không bài kiểm nào nêu thì lời ghi nói
   dòng chỉ giữ phần mã nguồn.
4. **`RowActions` đặt chữ chờ lên trang** dưới dạng chữ chỉ trình đọc màn hình đọc, từ giây thứ nhất của chờ.
5. **Nâng cấp không đặt gì.** Bài kiểm của các trang là của repo; nâng cấp chỉ mang tệp đo vào bản sao công cụ. Phép kiểm
   `test-names` vào theme.json khi người dẫn chạy lại, không phải khi nâng cấp.

### Các lối đã cân

- Đọc chiều rộng từ lớp trong mã nguồn, như chiều cao: chiều rộng của nút có chữ đến từ chữ và lề, không đọc được từ lớp.
  Không chọn.
- Đổi `check` của hai dòng thành `test:` của bài kiểm bảng: cổng đỏ vì hàng có phép kiểm của công cụ mà không trỏ vào
  công cụ, và repo nâng cấp có thể đỏ. Không chọn.

## Consequences

- Repo mới đỏ khi một nút nhỏ hơn cỡ vùng bấm mà không đủ khoảng trống, hay khi nút của một dòng bất kỳ ra ngoài cửa sổ.
- Còn mở, có dòng giới hạn: `targets-and-rows-new-repositories-only` và `table-rows-held-by-source-without-test`.
