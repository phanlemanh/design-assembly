---
type: decision
title: "Sau khi phiên của kit đọc trang đề nghị: mắt nhìn trước commit được chấm, lời đáp cho vòng nói thêm, kit dựng sau plugin"
links:
  - wiki/charter.md
  - wiki/specs/0032-a-chosen-plug-runs-in-the-loop.md
  - wiki/specs/0027-every-choice-reaches-every-builder.md
  - wiki/decisions/0141-the-kit-only-reads-the-ledgers-here.md
  - wiki/decisions/0188-the-owner-names-ux-copy-at-the-content-socket.md
  - docs/proposal-delivery-loop-runs-chosen-plugs.md
sources:
  - plugins/design-assembly/scripts/builder-plugs.mjs
  - plugins/design-assembly/templates/tools/design-assembly/screen-facts.mjs
  - plugins/design-assembly/templates/tools/design-assembly/affected.mjs
  - plugins/design-assembly/templates/tools/design-assembly/owner-calls.mjs
  - plugins/design-assembly/references/plugs/ux-copy.json
  - "phiên chỉ đọc ở kho delivery-loop, 2026-12-08, kit 3.6.0 ở commit 52356fb7e: ghi chú kit-doc-trang-de-nghi-phich-2026-12-08.md của phiên ấy, nằm ngoài kho"
  - "kho này kiểm lại ngày 2026-12-08 các chỗ phiên của kit trích ở kit: thuoc-vat.mjs dòng 408 đến 414, acceptance-verify.js dòng 224 đến 227, SKILL.md của feature-loop dòng 341, 447 và 475, gate-card.js dòng 924, tests/scripts/fixtures/so-man/nguon.json"
  - "chủ repo, 2026-12-08: «Viết trang đề nghị cho kit ngay bây giờ», «Mở phiên ở kit», «Sửa cả hai» (đáp câu «Sửa trang đề nghị và soạn bản sửa đề bài 0032 theo lời kit?»), «Duyệt, gộp khi xanh» (đáp câu «Duyệt bản sửa đề bài 0032 theo quyết định 0193?»)"
---

# 0193 Sau khi phiên của kit đọc trang đề nghị, đề bài 0032 được sửa

## Status

Accepted, 2026-12-08. Máy đề xuất theo lời anh «Sửa cả hai»; anh duyệt cùng ngày: «Duyệt, gộp khi xanh», đáp câu
«Duyệt bản sửa đề bài 0032 theo quyết định 0193?». Trang này đổi lời của một đề bài anh đã duyệt
([0032](../specs/0032-a-chosen-plug-runs-in-the-loop.md)); từ lời duyệt ấy, mục 29.5 dựng theo đề bài đã sửa, kể cả các
chỗ mang dấu «sửa 0193».

Việc ở kho của kit (nhận hay không nhận, lúc nào) không nằm ở trang này: đó là lời anh ở phiên của kho ấy.

## Context

Trang đề nghị gửi delivery-loop được viết sớm (PR 319) để kit góp ý trước khi mục 29.5 dựng. Theo lời anh, một phiên chỉ
đọc ở kho của kit đã đối chiếu trang ấy với mã của kit bản 3.6.0. Nó không sửa gì ở cả hai kho. Kho này đã kiểm lại các chỗ
nó trích ở kit và thấy đúng; hai điều về plugin cũng đúng: trang luật nằm ở `.claude/rules/design-assembly.md`, và plugin
đã soạn sẵn một câu cho mỗi phích (`builder-plugs.mjs`, hàm `plugSentence`).

Phiên ấy khuyến nghị, và anh chưa quyết ở kho ấy: chưa nhận việc 1 (trao dòng phích cho người dựng), nhận có sửa việc 2
(tác tử mới chạy mắt) và việc 3 (nói thẳng khi thiếu plugin hay skill).

Năm điều nó thấy làm đề bài 0032 phải đổi:

1. **Không ai được ghi vào cây trong lượt chấm.** Ở kit, tệp đổi giữa lượt chấm thì lượt ấy bị bỏ và chấm lại. Lời khai của
   mắt ghi vào sổ của plugin, nên nó phải có trước commit được chấm. Đề bài viết «một tác tử chấm mới chạy lệnh soát màn»,
   và trang đề nghị đặt việc ấy ở bước chấm: sai chỗ.
2. **Cổng của plugin chạy ngay trong lượt chấm**, khi repo khai lệnh kiểm của nó với kit. Lời khai sinh ra trong hay sau
   lượt chấm làm lượt ấy đỏ.
3. **Kit không viết bài kiểm trên mẫu viết tay.** Mẫu thử của kit là bản chép lời đáp của lệnh thật. Vậy kit dựng sau
   plugin, không song song.
4. **Trang luật đã tới người dựng là tác tử con.** Đo ở onehub-inventory: 14 trên 14 tác tử con có chạm tệp giao diện đều
   được trao trang luật trước lần ghi đầu. Việc 1 vì thế trùng phần lớn. Còn một chỗ hở: người dựng chỉ sửa chữ ở tệp
   trang luật không khớp (như một tệp nhãn) thì không nhận, và đó đúng là ổ «chữ».
5. **Kit không nên diễn giải.** Đề bài cho kit năm điều về mỗi phích rồi để kit tự đổi vai thành «lúc gọi». Thêm một vai là
   phải sửa kit, trái với nguyên tắc «vòng không cần biết tên phích nào».

## Decision

Bốn nguyên tắc P1 đến P4 và ba câu 1a, 2a, 3a của đề bài 0032 giữ nguyên. Đổi sáu điều:

**D1. Mắt nhìn sau khi dựng xong và trước commit được chấm.** Một tác tử mới, không phải người dựng, chạy lệnh soát màn
với từng mắt. Lời khai được ghi và commit trên nhánh của vòng trước khi vòng chấm. Bước chấm chỉ đọc. Plugin không đổi gì
vì điều này: cổng vốn đòi lời khai ở commit nó đọc.

**D2. Lời đáp cho vòng mang câu soạn sẵn.** Mỗi phích trong phần `plugs` của lệnh đọc màn có, ngoài năm điều cũ: loại
(skill, server hay gói), một tên gọi nguyên văn kèm gói mang nó, và câu soạn sẵn mà trang luật cũng in, từ một nguồn. Kit
chép câu ấy. Phần `plugs` còn mang dấu phiên bản của hình, xếp theo ổ rồi phích, và nêu lệnh soát màn nằm ở plugin nào.
Khoá của vai trong lời đáp không dùng chữ `roles`, vì lời đáp đã dùng chữ ấy cho vai người dùng của màn.

**D3. Phần phích hỏng không kéo phần màn.** Dòng phích đọc không được thì lời đáp nói vì sao ở một khoá riêng; phần màn và
mã thoát của lệnh giữ nghĩa cũ.

**D4. Plugin tính cặp màn và phích mà cổng sẽ đòi.** Kit và cổng tính «màn vừa đổi» theo hai cách; lệch thì cổng đỏ ở một
màn chưa ai nhìn. Công cụ đã cài có sẵn lệnh nói nhánh chạm màn nào (`affected.mjs`, có `--base` và `--json`), dùng đúng
hàm cổng dùng. Lời đáp máy đọc của nó nêu thêm từng cặp màn và phích cổng sẽ đòi, và cặp nào đã khai.

**D5. Lệnh soát màn nói đủ cho máy đọc.** `eyes` liệt kê mọi mắt đã chọn, nhìn hay không; mắt không nhìn có một mã lý do
cố định và một câu soạn sẵn. Lời gọi khai là mảng đối số, có cả lời gọi cho mắt không nhìn; chạy hai lần không sinh hai
dòng. Lời đáp nêu bản đã được nhìn: commit, và cây sạch hay bẩn. Thoát 2 có mã lý do cố định.

**D6. Kit dựng sau plugin, và việc 1 chờ lượt đo.** Trang đề nghị được sửa theo: việc 1 chờ lượt đo của tiêu chí 12; việc
2 và 3 theo D1 và D5; bài kiểm phía kit viết trên lời đáp chép từ lệnh thật.

### Điều máy chọn không nhận ở đề bài này

Dễ đổi lại; anh gạch được khi duyệt.

- **Một lối vào đã cài ở repo cho lệnh soát màn.** Đó là một tệp công cụ mới ở mọi repo, tức một dòng hợp đồng. Thay bằng
  điều rẻ hơn mà phiên của kit cũng nêu: phần `plugs` nói lệnh soát màn nằm ở plugin nào, lệnh nào (D2), và kit đã tự phát
  hiện được phiên thiếu plugin.
- **Nhiều màn trong một lời gọi soát màn**, và cờ giới hạn khổ hay trạng thái. Chưa có số đo nào về giá của một lượt soát.
  Mở lại khi lượt đo của tiêu chí 12 có số.
- **Một cờ mới cho khuôn tệp phát hiện.** Lúc dựng kiểm gói mà lệnh soát màn đã ghi cho mắt đọc có nêu hình của tệp phát
  hiện không; thiếu thì thêm vào gói ấy, không thêm cờ.
- **Đổi `paths` của trang luật** để nó tới người dựng chỉ sửa chữ. Tệp nào giữ chữ thì mỗi repo một khác. Chỗ hở ấy được ghi
  thành một dòng giới hạn lúc dựng, và lượt đo của tiêu chí 12 đo nó.

### Điều đã có sẵn, chỉ cần một bài kiểm giữ

- Mỗi phát hiện đã mang chỗ dựa (`rests_on`) và được xếp vào một trong ba kênh máy đọc được (lỗi lọt, câu hỏi, mắt người).
- Không có `--queue` thì lệnh soát màn không ghi gì ngoài thư mục `--out`.

## Consequences

- Đề bài 0032 đổi ở: P3, P4, hàng «Cửa của vòng», các điều máy chọn (thêm M8 đến M12), tiêu chí 5, 7, 10, 11, 12, thêm tiêu
  chí 14, kế hoạch và bảng bài kiểm. Mỗi chỗ đổi mang dấu «sửa 0193».
- **Câu của trang luật đổi ở repo đã chọn phích.** Hôm nay nó bảo gọi skill `ux-copy`; tên một phiên gọi được là
  `design:ux-copy`. Khi tên gọi nguyên văn có trong câu (D2), repo đã chọn một skill do plugin khác mang sẽ thấy câu ấy
  đổi lúc nâng bản. Đây là đổi lời ở tệp plugin ghi, không đổi luật nào.
- Mọi dòng đổi của `references/contract.md` vẫn là lời anh lúc dựng, như đề bài đã nói: hình của `plugs`, lời đáp của
  `affected.mjs`, lời đáp của lệnh soát màn.
- Thứ tự giữa hai kho nay rõ: plugin dựng mục 29.5 trước, kit chép lời đáp thật rồi mới dựng.
- Chưa kiểm, ghi ở đây để lúc dựng kiểm: tệp phích ghi tên `ux-copy`, phiên liệt kê skill ấy là `design:ux-copy`; lệnh
  soát màn so tên phiên đưa với tên trong tệp phích, nên có thể nó không nhận ra skill dù phiên có.
- Phiên của kit chưa kiểm ba điều: lệnh kiểm của onehub-inventory có chạy cổng của plugin không, tác tử của bước chấm có
  gọi được skill không, và giá token của một lượt soát. Lượt đo của tiêu chí 12 ghi cả ba.
