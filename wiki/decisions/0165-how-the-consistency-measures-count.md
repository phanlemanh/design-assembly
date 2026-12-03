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
3. **D2** đọc phần vẽ chính của một màn là lần return cuối của linh kiện đứng cho tệp màn: linh kiện xuất mặc định, hay
   linh kiện xuất trùng tên tệp (`kr-sheet.tsx` là `KrSheet`). Lần return cuối là `return` cuối ở mức nông nhất của linh
   kiện: một return sớm (`if (loading) return <Khung/>`) ở trước không thay cho nó, một hàm khai sau nó hay một callback
   return ở sâu hơn. Return một phép chọn (`a ? <X/> : <Y/>`) cho hai cây, và một cây chứa khung là đủ, như khi một
   return sớm vẽ chờ tải rồi return cuối vẽ khung; một nhánh không là JSX (một tên biến, `null`) không là cây. Return một
   biến (`return page`) là các cây của biến ấy. Khi trang nêu khung, phần vẽ chính phải có một cây **chứa** khung
   (`khuon.ten`) hay một lớp trình bày của nó, ở đâu trong cây cũng được, kể cả trong một thuộc tính: dưới một đầu trang,
   một lớp kiểm quyền, `Suspense`, một provider hay một `<div className="contents">`. Cây chứa khung khi chữ của nó có thẻ
   của khung (theo tên nhập, tên đổi `{ X as F }`, hay thành viên của namespace `P.SheetFrame`), khi nó vẽ một tên của
   linh kiện giữ khung (một biến `{page}`, gán ngay hay gán sau ở từng nhánh của một `if`, `useMemo(() => <X/>)`, một hàm
   vẽ `{renderList()}` mà thân trả JSX ngay), một linh kiện của chính tệp vẽ khung, hay một linh kiện của mã repo vẽ
   khung, theo vào phần vẽ chính của tệp nó, tới ba tệp dưới tệp màn (`members/page.tsx` vẽ `MembersScreen`, vẽ
   `MembersList`, vẽ `FramedList`). Chỉ linh kiện mà phần vẽ chính vẽ được theo, không mọi dòng nhập; thư viện nền và tệp
   của khung không được theo, và tệp khung của một loại khác cũng không: lối đi không xuyên qua khung của loại khác để tới
   khung của loại này. Mỗi linh kiện được theo riêng, với số tầng còn lại lúc tới nó: hai linh kiện nhập từ một tệp là hai
   lần theo, một linh kiện đã tới ở tầng cuối được đọc lại khi tới từ cao hơn, và một vòng nhập tự dừng vì mỗi lần sang
   tệp bớt một tầng. Một linh kiện nhập đổi tên (`{ L3 as Again }`) được tìm qua tệp xuất lại bằng tên gốc của nó. Một
   tên mà cây vẽ (`{content}`) được đọc trong linh kiện vẽ nó, hay ở mức tệp, không trong một linh kiện khác của cùng
   tệp. Không cây nào chứa khung thì màn lệch: «the main render does not draw the frame», kèm câu
   nói đã theo ba tệp. Chính khung phải nhập từ đúng tệp
   `khuon.nhap` trỏ tới (qua tệp chỉ xuất lại): một khung cùng tên từ tệp khác, hay tự định nghĩa trong màn, không là khung
   của trang. Lớp trình bày thì xét theo tên, như kit, ở tệp nào cũng được, nhưng phải được nhập: một lớp cùng tên mà tệp
   vẽ nó tự định nghĩa không là lớp của trang («draws a KhungNgan of its own»), như kit gạch nó. Đường nhập đọc như TypeScript đọc: theo
   `compilerOptions.paths` (và `baseUrl`) của `tsconfig.json` gần nhất phía trên tệp, qua `extends` bằng đường dẫn trong
   repo; một đường nhập không đọc ra tệp nào (alias lạ) thì lệnh không biết nó có là khung của trang không, và không cho
   số (`not_compared`), không bao giờ gạch là lệch. Bố cục là khung ấy và thứ tự các phần con trực tiếp của nó trong cây;
   không có khung để tìm thì là phần tử ngoài cùng của phần vẽ chính (qua một fragment chỉ giữ một phần tử, qua một linh
   kiện của chính tệp hay một trang mỏng không nhận gì giữa hai thẻ). Lớp phủ (hộp thoại, hộp xác nhận, tấm cạnh) không
   là phần của bố cục. Khuôn của loại là trang loại màn khi repo có; không thì màn đầu tiên của loại theo thứ tự dựng, và
   câu 6a cho mỗi ca hai màn cùng loại để có gì mà so. Trang có mà màn mẫu của nó không có ở HEAD thì khung và linh kiện
   cấm vẫn theo trang, màn đầu tiên đứng làm màn mẫu, và `template_from` nói «page+first-screen». Màn mẫu là chính tệp của
   khung thì không có bố cục màn mẫu để so: điều kiện chứa khung và linh kiện cấm là cả khuôn. Một màn mà trang đưa ra
   khỏi loại (dòng `ngoai_le` không có `khoi`) không bị xét theo loại ấy, như kit, và đầu ra nêu ở `left_out`; ở D2-repo,
   tệp của khung không bị xét như một màn của loại.
4. **Trang loại màn đọc như kit đọc, một chỗ một luật.** Kit nghiệm thu (acceptance-gate, `scripts/ban-do-khuon.cjs`) đã
   có luật đọc trang loại màn (`docBanDo`) và phép kiểm linh kiện cấm (`phanTichNhap`, `lechTrongTep`). Lệnh không nhập được
   nó: kit là plugin CommonJS của một kho khác (delivery-loop), không nằm trong repo này, CI không cài, và không có gói nào
   để khai phụ thuộc. Nên `tools/scoreboard_imports.mjs` (phép kiểm linh kiện cấm) và `tools/scoreboard_templates.mjs` (cách đọc trang) chép đúng hành vi ấy và bài kiểm ghim cùng câu trả lời trên cùng
   các mẫu; khi kit có trên máy chạy, một bài kiểm gọi `lechTrongTep` của kit và so. Hành vi chép: lớp trình bày là
   `khuon.lop_trinh_bay` gộp với `lop_trinh_bay` cấp đầu, bỏ trùng và bỏ tên khung; linh kiện cấm là tên nhập (theo tên gốc,
   kể cả nhập đổi tên `{ X as Y }`, nhập mặc định và nhập kiểu) nằm trong `cam_ngoai_khuon`, hay thuộc một họ `cam_ho` (tên
   bắt đầu bằng tên họ rồi một chữ hoa), mỗi tên ít nhất một lần, và thành viên cấm của một namespace (`ns.Dialog`); một
   dòng `ngoai_le` có `khoi` và `ly_do` cho một tệp miễn đúng tên ấy ở tệp ấy, dòng không có khoá `khoi` cho tệp rời
   nhóm; tệp có nhập động (`import(`, `require(`) thì không đọc. Vì phép kiểm đọc dòng nhập, linh kiện cấm chỉ vẽ trong một
   thuộc tính hay một khe của khung (`actions={busy ? <Spinner/> : null}`) vẫn bị thấy. Lệnh kiểm đúng các tệp kit kiểm:
   tệp màn, và mọi tệp mà cách đọc khung đi qua để tới khung, ở mọi nhánh có khung (view của một trang mỏng, linh kiện
   của repo vẽ khung, tới ba tệp), trừ tệp của khung; không kiểm linh kiện dùng chung vẽ cạnh đường ấy. Bản trước kiểm thêm tệp linh kiện riêng của màn, một tầng; khi đường nhập được đọc
   theo `tsconfig.json`, tầng ấy với tới linh kiện dùng chung của CRM (`detail-sheet.tsx`, `timeline.tsx`) và làm mọi ngăn
   thật của CRM lệch, nên bỏ. Cách đọc trang cũng so với `docBanDo` của kit khi kit có trên máy chạy (khung, lớp trình bày,
   linh kiện cấm, họ cấm, `thay_cho`, ngoại lệ, mẫu tên tệp). Một khác biệt ở tầng YAML, không ở luật: trong một danh sách
   viết trên một dòng, bộ đọc YAML nhỏ của kit đọc `null` thành chữ «null», bộ đọc của plugin đọc thành rỗng.
5. **D3** là luật raw-value của M1, ở mọi thư mục mã, và ở mọi repo: không có sổ token thì mọi giá trị viết thẳng đều nằm
   ngoài token.
6. **Không đoán lặng lẽ.** Khi một đầu vào không đọc được, đầu ra nói nó đã lùi về đâu (`needs_from`, `template_from`), nêu
   tên điều nó không xếp được (`no_need`), hay không cho số (`not_compared` kèm lý do): một màn một mình trong loại mà không
   có trang, một tệp màn không có ở HEAD, cả repo không có trang loại màn cho D2 của cả repo, hay một trang nêu màn của loại
   qua sổ (`nhan_dien.dang_ky`, lệnh không đọc) chứ không qua mẫu tên tệp, một tệp màn đọc tới có nhập động, hay một
   khung nhập qua đường nhập không đọc ra tệp nào (ở D2-repo, các tệp ấy nêu tên ở `repo_not_read`, không tính). Lệnh từ chối chạy, thay vì
   cho số, khi không có màn nào được nêu (D2 sẽ thành 0 lặng lẽ), khi bản sao không đứng ở HEAD của dải, khi bản sao có
   sửa đổi chưa commit ở tệp git theo dõi, khi có tệp git không theo dõi ở chỗ lệnh đọc (dưới `design/`, hay tệp mã; đường
   dẫn đọc nguyên văn bằng `git status -z`, kể cả có dấu cách), hay khi một màn nêu ở `--screen` có ở bản sao mà không có
   trong commit ở HEAD (git bỏ qua nó): sổ và tệp màn đọc từ bản sao, nên chúng phải là của bản dựng.
7. **Người soát chỉ gạch.** Mỗi thước có ba ô trên mỗi ca của mỗi nhánh: số máy đếm (`-counted`), số sau khi người soát
   gạch chỗ máy đếm nhầm, và số của cả repo (`-repo`). Người soát không thêm; số được phán không bao giờ hơn số máy đếm.
8. **Ngưỡng.** Bản 5 thêm ba ngưỡng đọc theo ca (D1, D2, D3 của nhánh P bằng 0 ở mọi ca, kể cả ca e), thay ngưỡng K2 bằng
   cùng phép đo cộng trên các ca có người quyết (5a, mỗi ca ghi riêng làm chẩn đoán), và đặt phạm vi của câu 7a: ngưỡng đọc
   theo màn chỉ phán màn của ca có người quyết. Ngưỡng K2 bản 4 chưa phán lượt đo nào; nó vẫn sang `superseded` nguyên vẹn.

## Năm lựa chọn của máy chủ repo gạch được (N1)

Năm điều dưới đây không có trong lời chủ repo trên tờ chốt. Máy chọn, ghi lý do, và chủ repo gạch được: gạch thì một bản
định nghĩa sau bỏ hay đổi nó.

- **Ô gạch «D-counted».** Lời chủ repo là «máy đếm» (2a, 3a, 4a). Máy thêm ô `D1-counted`, `D2-counted`, `D3-counted` cạnh
  ô được phán, để người soát gạch chỗ máy đếm nhầm (một chuỗi như `go("#add")` đọc thành mã màu, một tên chung như `Tag`
  vào nhầm nhu cầu) mà không sửa số máy đếm. Lý do: ngưỡng là 0 ở mọi ca, nên một lần máy đọc nhầm làm chết ngưỡng, và
  luật đọc theo tên không tránh hết được đọc nhầm. Người soát chỉ gạch, không thêm, nên ô được phán không hơn ô máy đếm.
  Gạch lựa chọn này thì ô được phán là số máy đếm.
- **D2 khắt khe.** Lời chủ repo là «màn lệch khuôn» (3a). Máy đọc «lệch» là: phần vẽ chính không chứa khung của trang,
  dùng linh kiện trang cấm, hay (khi màn mẫu là một màn, không phải tệp của khung) bố cục khác màn mẫu: khung (hay phần
  tử ngoài cùng, khi không có khung để tìm) và thứ tự các phần con trực tiếp của nó, dù chỉ một phần. Ở loại mà màn mẫu là tệp của khung, không có bố cục
  màn mẫu để so, nên chỉ hai điều đầu. Lý do: một luật lỏng hơn (cho lệch một phần, so theo tỉ lệ) cần một ngưỡng mà chủ
  repo chưa nói, còn luật khắt khe thì đếm được và đọc lại được; màn đọc sai do người soát gạch, có ghi lý do. Gạch lựa
  chọn này thì một bản sau đặt mức lệch cho phép.
- **Phần vẽ chính chứa khung.** Kit chỉ đòi tệp màn nhập và vẽ khung ở đâu đó trong tệp. Máy đòi phần vẽ chính (lần
  return cuối của linh kiện đứng cho tệp) chứa khung, hay một lớp trình bày của nó, ở một cây (một nhánh của phép chọn là
  đủ, như return sớm), theo vào biến, hàm vẽ, linh kiện cùng tệp, và linh kiện của repo tới ba tệp. Lý do: một màn `if (loading) return <Khung/>`
  rồi vẽ cả màn bằng `<div>` có vẽ khung trong tệp mà không theo khuôn; kit cho qua, máy không. Lần soát thứ ba đòi khung ở
  ngoài cùng; luật ấy gạch nhầm màn thật dựng đúng (khung dưới đầu trang, lớp kiểm quyền, `Suspense`,
  `<div className="contents">`: `nhap-tep`, `sent`, `inventory` của Inventory, `objective-sheet` của CRM), nên lần soát
  thứ tư (người điều phối, 2026-12-03) chọn «chứa» thay cho «ngoài cùng». Lần soát thứ năm bỏ hai chỗ máy khắt khe hơn kit
  mà không có lý do: phép chọn từng phải chứa khung ở cả hai nhánh (một return sớm thì không), và linh kiện của repo chỉ
  được theo một tệp, nên `members/page.tsx` của Inventory, khung ở tệp thứ hai, bị gạch nhầm. Hệ quả: một màn bọc khung
  trong một `<div>` cạnh phần khác (màn thử `rv-wild` của Inventory) là đúng khuôn theo điều kiện này, vì nó cùng dáng
  với khung dưới một đầu trang. Phép so bố cục cũng không bắt nó: phép ấy so khung và thứ tự các phần con của khung,
  không so cái vẽ cạnh khung. Gạch lựa chọn này thì một bản sau trở về luật của kit: tệp vẽ khung ở đâu đó là đủ.
- **Lớp trình bày đứng như khung.** Trang nêu `lop_trinh_bay` (trong `khuon` hay cấp đầu); kit tính tệp vẽ thẳng lớp
  trình bày là theo khuôn. Máy làm như vậy cả ở bố cục: màn vẽ một lớp trình bày thay khung được ghi là vẽ khung
  (`RecordSheetFrame > ...` cho một màn vẽ `KhungNgan`), nên so được với màn mẫu vẽ khung. Gạch lựa chọn này thì lớp trình
  bày chỉ thỏa điều kiện khung, còn bố cục ghi tên lớp và khác màn mẫu.
- **Màn mẫu là tệp của khung thì khung là khuôn.** Trang có thể nêu chính tệp của khung làm màn mẫu
  (`mau_dang_chay.tep` trùng tệp `khuon.nhap`, như `danh-sach-khung` của Inventory). Tệp ấy không là một màn, nên không có
  bố cục màn để so; máy đọc khuôn là: phần vẽ chính chứa khung, và không dùng linh kiện cấm. Gạch lựa chọn này
  thì loại ấy không có màn mẫu, và màn đầu tiên của loại đứng làm màn mẫu («page+first-screen»).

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
- Phép kiểm linh kiện cấm theo dòng nhập, như kit: một linh kiện nhập mà không vẽ vẫn tính, và với `cam_ho: [Sheet]` mọi
  tên bắt đầu bằng `Sheet` rồi một chữ hoa đều cấm, kể cả một khung tên `SheetFrame`. Đó là luật của kit; trang sửa họ cấm
  thì cả kit và lệnh cùng đổi.
- Khi kit đổi luật, bản chép ở `tools/scoreboard_imports.mjs` và `tools/scoreboard_templates.mjs` không tự đổi theo: bài kiểm so với `lechTrongTep` của kit
  (khi kit có trên máy chạy) đỏ, và bản chép sửa theo.
- Khi khung nhận phần thân qua thuộc tính (`body={...}`, `actions={...}`), phép so bố cục không thấy gì: mọi ngăn của
  CRM đọc là `RecordSheetFrame > (no part)`, nên ở CRM D2 chỉ bắt màn không chứa khung, khung từ tệp khác, và linh kiện
  cấm, không bắt một ngăn sắp phần thân khác ngăn mẫu.
- Ngoại lệ miễn đúng tên, như kit: ở CRM, dòng `ngoai_le` cho `Dialog` không miễn `DialogContent` hay `DialogTitle` cùng
  họ. `objective-duyet.tsx` và `objective-hien-thi.tsx` dùng hai tên ấy; chúng là phần riêng của `objective-sheet.tsx`, mà
  lệnh chỉ kiểm tệp màn và tệp nó đi tới để tìm khung, nên `objective-sheet` đúng khuôn. Một lượt đo nêu một trong hai tệp
  ấy làm màn (hay sửa `objective-sheet.tsx` để nhập thẳng hai tên ấy) thì có D2 ít nhất 1, cho tới khi trang thêm ngoại
  lệ cho từng tên.
- Khung của loại này vẽ qua khung của loại khác: ở Inventory, `DataRegion` (khung của `luoi`) vẽ `RecordPanel` (khung
  của `ho-so-can`), nên một màn lưới đem chấm theo `ho-so-can` từng đọc ra là chứa khung, và chỉ bị bắt nhờ `DataGrid` bị
  cấm. Lần soát thứ sáu chọn cách chặn ở lối đi, không chỉ ghi lại: lối đi không xuyên qua tệp khung của loại khác, và lý
  do lệch nêu tệp ấy («not through the frame of another kind»). Cái giá: một màn của loại này mà thật sự chỉ vẽ khung của
  mình bên trong khung của loại khác thì ra lệch; người soát gạch được, và trang sửa được bằng `ngoai_le`. Trên bản sao
  Inventory, chỉ `nhap-tep/page.tsx` đổi khi đem chấm theo `luoi` và `ho-so-can` (từ «không so được» sang lệch, vì lối
  đi trước đây đi qua `ImportWizard`, khung của `luong-nhieu-buoc`); dưới loại của chính nó, nó vẫn đúng khuôn.
- Chỗ mù của cách theo, cho ra lệch chứ không cho ra đúng: một JSX nằm trong một biểu thức lớn hơn
  (`const body = a ? <X/> : null`, một hàm vẽ có đối số `{render(row)}`, một hàm vẽ mà thân không mở bằng `return`), một
  khung qua đối tượng ghép (`const List = { Frame: FramedList }` rồi `<List.Frame/>`), và một khung vẽ dưới hơn ba tệp.
  Ngược lại, khung trong một nhánh `{false && <X/>}` hay trong một hộp thoại vẫn tính là chứa, vì phép đọc theo chữ, không
  chạy mã.
- Thử trên bản sao, chỉ đọc, 2026-12-03, với luật «chứa khung». CRM: mọi ngăn thật đúng khuôn (`deal`, `contact`,
  `company`, `plan`, `objective`, `kr`, `so-kr`, và `apps/app/components/viec/khung-viec.tsx`, nơi
  `@/components/crm/record-sheet/record-parts` đọc theo `apps/app/tsconfig.json` ra đúng tệp của khung); bảy màn thử của
  người soát lệch (linh kiện cấm trong thuộc tính, trong khe, trong hàm phụ, phần con cấm, return sớm vẽ khung rồi vẽ
  `<div>`, khung cùng tên từ tệp khác, phần con khác ngăn mẫu). Inventory: `nhap-tep`, `sent`, `inventory`,
  `company-layer` và `members/page.tsx` đúng khuôn (khung ở tệp thứ hai: `members-screen.tsx` rồi
  `src/modules/identity/ui/members-list.tsx`); màn thử `rv-wild2` (return sớm) lệch, `rv-wild` (khung trong `<div>`) đúng,
  như điều N1 «Phần vẽ chính chứa khung» nói. Màn thử của lần soát thứ năm: phép chọn chờ tải, hàm vẽ, `useMemo`, biến
  gán sau, ba tệp xuống, namespace, lớp kiểm quyền với `Suspense` đúng khuôn; màn vẽ `<div>` mà để khung trong một hàm
  không dùng, alias của một `tsconfig.json` gần hơn trỏ sang tệp khác, đối tượng ghép, và lớp `KhungNgan` tự định nghĩa
  trong màn của CRM lệch. Cặp thử của ca d, dải `HEAD~40..HEAD` của Inventory (6038c5d4), hai màn
  `company-layer/page.tsx` và `inventory/page.tsx` (`src/app/(app)/`) nêu với loại `luoi` mà trang của nó phủ: D1 0, D1-repo
  6, D2 0, D2-repo 3, D3 50, D3-repo 171. Nêu với một loại không có trang (`list`), màn đầu đứng làm khuôn và D2 là 1
  (bố cục của `inventory` khác `company-layer`). D2-repo 3 là ba tệp không vẽ khung của loại mình ở đâu cả
  (`login-form.tsx`, `listing-record.tsx`, `listing-record-full.tsx`).
- Lượt đo mốc của 26.4 và lượt đo lại của 26.6 dùng cùng lệnh, cùng định nghĩa bản 4 và ngưỡng bản 5.
