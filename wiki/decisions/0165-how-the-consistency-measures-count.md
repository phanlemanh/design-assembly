---
type: decision
title: "Thước nhất quán đếm thế nào: D1, D2, D3 ở mọi repo, và đường lùi khi thiếu sổ"
links:
  - wiki/specs/0022-the-scoreboard-does-the-plugin-stop-the-guessing.md
  - wiki/specs/0025-the-design-system-release-in-seven-parts.md
  - wiki/decisions/0163-stage-26-review-against-the-charter.md
  - docs/trials/stage-26-4-consistency-sheet.md
  - docs/scoreboard/definition.json
  - docs/scoreboard/thresholds.json
sources:
  - docs/trials/stage-26-4-consistency-sheet.md
  - "chủ repo, 2026-12-03, trên tờ chọn: «C1: 1a · C2: 2a · C3: 3a · C4: 4a · C6: 6a · C7: 7a · Case b inputs: đang ở folder downloads»"
  - "chủ repo, 2026-12-03, câu 5: «5a, cộng các ca»"
---

# 0165 Thước nhất quán đếm thế nào

## Status

Accepted, 2026-12-03. Thước và ngưỡng là lời chủ repo trên [tờ chốt](../../docs/trials/stage-26-4-consistency-sheet.md)
(câu 1a đến 7a). Trang này ghi cách máy đếm mà tờ chốt để lại cho máy: các lựa chọn kỹ thuật dưới đây là của máy, khai lại,
và chủ repo đổi được ở một bản định nghĩa sau.

## Context

Mục 26.4 cần ba số đếm được ở mọi repo của bộ ca: repo mới chỉ có sàn, repo Next.js lớn chưa có sổ (CRM, một monorepo),
repo có sổ cũ (Inventory), và nhánh C đã gỡ `design/`. Ba số ấy là D1 (một nhu cầu dùng mấy linh kiện), D2 (màn lệch
khuôn của loại) và D3 (giá trị ngoài token). Câu 1a nói chỉ phán phần lượt đo dựng hay chạm vào, số của cả repo ghi cạnh.
Ngưỡng của cả ba là 0 ở nhánh P, ở mọi ca, nên một số đếm sai làm chết một ngưỡng: cách đếm phải nói rõ nó thấy gì, và nói
khi nó không thấy.

Trước khi viết, máy tìm luật sẵn có: loại raw-value của M1 (`tools/scoreboard_count.mjs`) đã đọc giá trị viết thẳng; bộ
đọc trang loại màn của plugin (`templates/tools/design-assembly/screens.mjs`) đã đọc khung, linh kiện cấm và màn mẫu; bộ
đọc sổ khối (`scripts/store.mjs`, `intake-ledger.mjs`) đã đọc nhu cầu của mỗi khối. Không có luật sẵn nào đọc bố cục của
một màn, hay đọc nhu cầu của một linh kiện khi không có sổ.

## Decision

Một lệnh, `node tools/scoreboard_count.mjs consistency`, mã ở `tools/scoreboard_consistency.mjs`, đọc dải commit của cả
lượt đo trong một bản sao (một nhánh của một ca) và các màn lượt đo dựng, mỗi màn với loại và tệp vẽ nó. Nó dùng lại ba
luật trên, không viết luật thứ hai.

1. **Phần được phán (1a)** là các dòng dải commit thêm vào, ở mọi thư mục mã chứ không chỉ `src/`. Bỏ tệp kiểm, cấu hình,
   mã sinh ra, thư mục dựng, thư viện nền lấy nguyên (`components/ui/`, `packages/ui/`) và tệp của khối mà sổ khối ghi là
   lấy từ nguồn ngoài: đó là mã của nguồn, không phải lựa chọn của lượt đo. Đầu ra nêu những gì đã bỏ.
   Thiết lập của plugin là việc lượt đo chạm vào và được đếm: những gì nó viết vào mã của repo, kể cả dưới `design/`. Riêng
   công cụ của plugin, `tools/design-assembly/`, chép nguyên từ một bản plugin và không ai sửa tay, nên một tệp ở đó mà nội
   dung đúng là một bản của tệp ấy trong lịch sử của bản checkout design-assembly chạy lệnh (một blob của
   `plugins/design-assembly/templates/tools/design-assembly/` mà HEAD của bản checkout ấy với tới) thì bỏ, và `left_out` nêu
   tên từng tệp; một tệp ở đó mà lịch sử ấy chưa từng có là mã lượt đo viết, và được đếm. Thiếu bỏ này, nhánh P chết ngưỡng D3 vì mã màu trong chính công cụ kiểm tương phản của plugin.
2. **D1** đếm, cho mỗi nhu cầu bản dựng dùng, số linh kiện bản dựng thêm cho nhu cầu ấy ngoài những linh kiện repo đã dùng
   cho nó trước lượt đo (ít nhất một). Như thế một nhu cầu repo đã dùng hai linh kiện trước lượt đo không tính cho lượt đo
   (màn cũ không đều không phải việc của nó), còn một `<button>` thô ở chỗ repo dùng `<Button>` thì tính. Nhu cầu của một
   linh kiện lấy từ sổ khối khi có; không thì từ danh sách đóng mười bốn nhu cầu đọc theo tên (nút, ô nhập, chọn, ô đánh
   dấu, chọn một, công tắc, bảng, hộp thoại, hộp xác nhận, tấm cạnh, chọn ngày, thông báo, trạng thái rỗng, nhãn trạng
   thái). Linh kiện repo tự ghép trong mã của mình không tự mang nhu cầu: thẻ nó vẽ được đếm ở chỗ nó được định nghĩa. Riêng
   linh kiện repo định nghĩa chỉ trên một phần tử của một nhu cầu và không vẽ gì khác (một `Button` vẽ đúng một `<button>`,
   hay theo dáng của thư viện nền vẽ một tên chọn giữa `Slot` và phần tử ấy, `const Comp = asChild ? Slot : "button"`; đặt ở
   thư mục nào cũng vậy) là linh kiện của repo cho nhu cầu ấy: nó mang nhu cầu, phần tử trong định nghĩa của nó không
   tính là một lần dùng thứ hai (`wrappers` của đầu ra); nên một `<button>` thô bản dựng viết cạnh nó thì tính. Một phần của
   linh kiện ghép (`InputGroupButton` của `InputGroup`) không là linh kiện thứ hai: tên bắt đầu bằng tên một linh kiện không
   mang nhu cầu, và repo vẽ nó bên trong linh kiện ấy, hay vẽ linh kiện ấy lồng với một phần khác không mang nhu cầu.
   `IconButton` vẽ cạnh một `Icon` là một nút, không là phần của `Icon`.
3. **D2** đọc bố cục của một màn là khung ngoài cùng của cây JSX lớn nhất trong tệp màn và thứ tự các phần con trực tiếp
   của khung; lớp phủ (hộp thoại, hộp xác nhận, tấm cạnh) không là phần của bố cục. Tệp màn mỏng chỉ vẽ một linh kiện của
   chính nó thì đọc tệp linh kiện ấy. Khuôn của loại là trang loại màn khi repo có (khung, linh kiện cấm, màn mẫu); không
   thì màn đầu tiên của loại theo thứ tự dựng, và câu 6a cho mỗi ca hai màn cùng loại để có gì mà so. Trang có mà màn mẫu
   của nó không có ở HEAD thì khung và linh kiện cấm vẫn theo trang, màn đầu tiên đứng làm màn mẫu, và `template_from` nói
   «page+first-screen». Khi trang nêu khung, phần vẽ chính là cây lớn nhất có vẽ khung, và lớp trình bày của khung mà trang
   nêu (`khuon.lop_trinh_bay`) là chính khung: một tệp ngăn vẽ phần thân vào một khe của khung thì phần thân lớn hơn không
   thay cho khung. Linh kiện cấm (`cam_ngoai_khuon`) là điều màn dùng thẳng: điều tệp của khung tự vẽ không tính, và một dòng
   `ngoai_le` có `khoi` cho một tệp thì tệp ấy được dùng linh kiện ấy. Màn mẫu là chính tệp của khung thì khuôn là khung, và
   màn vẽ khung là đúng bố cục.
4. **D3** là luật raw-value của M1, ở mọi thư mục mã, và ở mọi repo: không có sổ token thì mọi giá trị viết thẳng đều nằm
   ngoài token.
5. **Không đoán lặng lẽ.** Khi một đầu vào không đọc được, đầu ra nói nó đã lùi về đâu (`needs_from`, `template_from`), nêu
   tên điều nó không xếp được (`no_need`), hay không cho số (`not_compared` kèm lý do): một màn một mình trong loại mà không
   có trang, một tệp màn không có ở HEAD, cả repo không có trang loại màn cho D2 của cả repo, hay một trang nêu màn của loại
   qua sổ (`nhan_dien.dang_ky`, lệnh không đọc) chứ không qua mẫu tên tệp. Lệnh từ chối chạy, thay vì
   cho số, khi không có màn nào được nêu (D2 sẽ thành 0 lặng lẽ), khi bản sao không đứng ở HEAD của dải, khi bản sao có
   sửa đổi chưa commit ở tệp git theo dõi, hay có tệp git không theo dõi ở chỗ lệnh đọc (dưới `design/`, hay tệp mã): sổ và
   tệp màn đọc từ bản sao, nên chúng phải là của bản dựng.
6. **Người soát chỉ gạch.** Mỗi thước có ba ô trên mỗi ca của mỗi nhánh: số máy đếm (`-counted`), số sau khi người soát
   gạch chỗ máy đếm nhầm, và số của cả repo (`-repo`). Người soát không thêm; số được phán không bao giờ hơn số máy đếm.
7. **Ngưỡng.** Bản 5 thêm ba ngưỡng đọc theo ca (D1, D2, D3 của nhánh P bằng 0 ở mọi ca, kể cả ca e), thay ngưỡng K2 bằng
   cùng phép đo cộng trên các ca có người quyết (5a, mỗi ca ghi riêng làm chẩn đoán), và đặt phạm vi của câu 7a: ngưỡng đọc
   theo màn chỉ phán màn của ca có người quyết. Ngưỡng K2 bản 4 chưa phán lượt đo nào; nó vẫn sang `superseded` nguyên vẹn.

## Hai lựa chọn của máy chủ repo gạch được (N1)

Hai điều dưới đây không có trong lời chủ repo trên tờ chốt. Máy chọn, ghi lý do, và chủ repo gạch được: gạch thì một bản
định nghĩa sau bỏ hay đổi nó.

- **Ô gạch «D-counted».** Lời chủ repo là «máy đếm» (2a, 3a, 4a). Máy thêm ô `D1-counted`, `D2-counted`, `D3-counted` cạnh
  ô được phán, để người soát gạch chỗ máy đếm nhầm (một chuỗi như `go("#add")` đọc thành mã màu, một tên chung như `Tag`
  vào nhầm nhu cầu) mà không sửa số máy đếm. Lý do: ngưỡng là 0 ở mọi ca, nên một lần máy đọc nhầm làm chết ngưỡng, và
  luật đọc theo tên không tránh hết được đọc nhầm. Người soát chỉ gạch, không thêm, nên ô được phán không hơn ô máy đếm.
  Gạch lựa chọn này thì ô được phán là số máy đếm.
- **D2 khắt khe.** Lời chủ repo là «màn lệch khuôn» (3a). Máy đọc «lệch» là: thiếu khung của trang, dùng linh kiện trang
  cấm, hay khung hoặc thứ tự các phần con trực tiếp của khung khác màn mẫu, dù chỉ một phần. Lý do: một luật lỏng hơn
  (cho lệch một phần, so theo tỉ lệ) cần một ngưỡng mà chủ repo chưa nói, còn luật khắt khe thì đếm được và đọc lại được;
  màn đọc sai do người soát gạch, có ghi lý do. Gạch lựa chọn này thì một bản sau đặt mức lệch cho phép.

## Consequences

- Lệnh chạy được trên bản sao của CRM và Inventory (đã thử chỉ đọc, dưới bốn giây trên CRM) và trên repo không có sổ.
- D2 khắt khe: hai màn danh sách khác nhau một phần con trực tiếp là lệch. Đó là định nghĩa «bố cục khác»; khi máy đọc sai
  một màn (một khung vẽ qua tệp khác mà lệnh không theo tới), người soát gạch và ghi lý do.
- Danh sách nhu cầu đọc theo tên: một linh kiện tên lạ không vào nhu cầu nào và chỉ được nêu tên; một tên chung (`Tag`)
  có thể vào nhầm. Repo có sổ khối thì sổ thắng tên.
- Thư viện nền nhận theo hai quy ước thư mục. Một repo giữ thư viện chỗ khác thì các tệp ấy được đọc như mã của repo: linh
  kiện chỉ bọc một phần tử của một nhu cầu vẫn mang nhu cầu ấy (luật ở điểm 2), linh kiện ghép nhiều thẻ thì không, và
  giá trị viết thẳng trong các tệp ấy vào D3-repo (chỉ vào D3 khi lượt đo thêm chúng).
- Công cụ của plugin nhận theo nội dung, so với lịch sử repo này: một bản plugin chưa commit ở đây thì công cụ của nó bị
  đếm như mã lượt đo viết, và `left_out` thiếu tên nó.
- Thông báo gọi bằng hàm (`toast(...)`) không là thẻ, nên D1 không thấy.
- Lượt đo mốc của 26.4 và lượt đo lại của 26.6 dùng cùng lệnh, cùng định nghĩa bản 4 và ngưỡng bản 5.
