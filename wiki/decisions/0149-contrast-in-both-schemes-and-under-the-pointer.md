---
type: decision
title: "Tương phản đo ở cả hai chế độ màu và khi rê chuột, trên những gì màn thật sự vẽ"
links:
  - wiki/decisions/0082-the-table-of-colour-roles-and-contrast-on-every-pair.md
  - wiki/decisions/0143-the-next-plan-stages-17-18-and-19.md
  - plugins/design-assembly/templates/tools/design-assembly/adapters/playwright-contrast-states.mjs
  - plugins/design-assembly/templates/owned/templates.spec.ts.template
sources:
  - docs/trials/item-18-1-tests-red-run.txt
  - "chủ repo, 2026-12-01, gõ ở phiên điều phối: «Chạy giai đoạn 18»"
---

# 0149 Tương phản đo ở cả hai chế độ màu và khi rê chuột

## Status

Máy chọn, 2026-12-01 (plugin 0.102.0, mục 18.1). Không đổi dòng nào của hợp đồng, không đổi số lõi.

## Context

Bảng vai màu đo mọi cặp nó khai, ở sáng và tối. Nhưng màn vẽ cả những cặp bảng không khai: nền nhuộm trong suốt, màu
riêng của một linh kiện, màu khi rê chuột. Bài kiểm trình duyệt của các trang chạy kiểm tra trợ năng ở chế độ sáng, lúc
nghỉ. Hai giới hạn mức nặng còn mở vì thế: `contrast-two-pairs-only` và `hover-contrast-unchecked`; và mục gác lại ngày
2026-11-20 ghi hai lỗi thật ở giao diện tối mà không phép kiểm nào thấy.

## Decision

1. **Đo trên những gì màn vẽ, bằng chính kiểm tra trợ năng của repo, giữ ở luật tương phản.** Tệp mới
   `tools/design-assembly/adapters/playwright-contrast-states.mjs` chuyển chế độ màu của trang (sáng rồi tối), chờ màu chuyển xong, đo cả trang;
   ở bề rộng lớn nhất của `design/screen-sizes.json`, nó đưa chuột lên từng nút người bấm được (đang vẽ, không bị tắt,
   trong cửa sổ, nằm trên cùng ở tâm của nó) và đo riêng nút ấy. Xong thì trả trang về chế độ màu cũ.
2. **Bài kiểm trình duyệt của các trang gọi nó ở mọi trạng thái, mọi bề rộng**, dưới dấu `decision:wcag-aa` sẵn có;
   không thêm quyết định mới.
3. **Nâng cấp không đặt gì.** Bài kiểm của các trang là của repo sau khi được đặt; nâng cấp mang tệp đo mới vào bản sao
   công cụ và không đổi bài kiểm nào. Giới hạn `contrast-states-new-repositories-only` ghi điều này.
4. **Ứng dụng mẫu sửa hai lỗi thật phép đo tìm ra:** nút chính ở giao diện tối khi rê chuột sáng lên thay vì ngả về nền
   tối (3,8:1 trước khi sửa); mô tả của toast lấy màu chữ phụ của theme thay cho màu xám riêng của Sonner (1,7:1 trước
   khi sửa; mẫu `sonner.tsx` của plugin đổi theo). Nút xoá của hộp thoại, mà mục gác lại ngày 2026-11-20 đo được 4,25:1,
   qua khi đo sau lúc hộp thoại mở xong, nên giữ nguyên.
5. **Đo cả dòng bảng chứa nút, mỗi kiểu nút một lần.** Rê lên nút của một dòng thì cả dòng đổi màu, nên chữ của dòng được
   đo cùng nút. Các nút giống nhau (cùng phần tử, cùng lớp, cùng tên) chỉ được chỉ một lần, để một bảng nhiều dòng không
   làm bài kiểm quá giờ; ở bề rộng lớn nhất bài kiểm được cho thêm thời gian. Trang có nút mà không nút nào chỉ được thì
   là một lỗi, không phải một lần qua.

### Các lối đã cân

- Tự tính tương phản bằng công thức của plugin trên màu tính được của từng phần tử: phải tự xử lý độ trong suốt chồng lớp
  và chữ lớn; kiểm tra trợ năng đã làm việc ấy và repo đã dùng nó. Không chọn.
- Đặt phép đo vào một bài kiểm riêng do công cụ làm mới mỗi lần nâng cấp: repo đang dùng có thể đỏ chỉ vì nâng cấp. Không
  chọn.
- Đo khi rê chuột ở mọi bề rộng: con trỏ là chuyện của màn rộng, và mỗi lần đo thêm một lượt kiểm. Chỉ đo ở bề rộng lớn
  nhất.

## Consequences

- Repo mới, và repo này, đỏ khi một màu ở giao diện tối hay khi rê chuột không đạt ngưỡng; dòng lỗi nói chế độ màu và nút.
- Còn mở, có dòng giới hạn: `contrast-states-new-repositories-only` (repo nâng cấp không có phép đo cho tới khi người
  thêm), `contrast-states-what-is-passed-over` (nút ngoài cửa sổ, nút giống nút đã chỉ, điều kiểm tra trợ năng không
  phân giải được, giao diện tối bật bằng lớp riêng thay vì theo thiết bị) và `contrast-non-text-roles-unmeasured` (viền, mép ô nhập, năm vai biểu đồ, vai chính của thanh bên như một dấu,
  và cặp chờ do bản cũ ghi).
- Công thức màu chính của hướng dẫn cho chữ trên nền chính đúng 4,5:1 lúc nghỉ ở giao diện tối; lớp `hover:bg-primary/90`
  mặc định của shadcn làm nó tụt. Phép đo nay bắt điều này ở repo mới; sửa ở công thức thuộc việc khác.
