---
type: spec
title: Plugin tự đọc tệp thiết kế đã lưu — một bộ đọc biến viết sạch, nằm sẵn trong plugin, thay cho công cụ ngoài phải tải và build
status: approved
tier: 1
links:
  - wiki/specs/0014-outside-plugs-set-up-in-one-sitting.md
  - wiki/specs/0018-figma-at-the-foundations-socket.md
  - wiki/decisions/0130-bring-in-reads-a-real-export-of-variables.md
  - wiki/decisions/0133-the-figma-plug-file-and-the-pinned-export-of-variables.md
  - wiki/decisions/0135-the-figma-plug-measured-at-the-foundations-socket.md
sources:
  - plugins/design-assembly/references/plugs/figma.json
  - plugins/design-assembly/references/limits.json
  - plugins/design-assembly/scripts/bring-in.mjs
  - plugins/design-assembly/scripts/outside-variables.mjs
  - plugins/design-assembly/skills/bring-in/SKILL.md
  - docs/trials/figma-variables-hands-on.md
  - docs/trials/figma-fig-real-sample.md
  - docs/trials/figma-plug-measured-at-foundations.md
  - "đo trên máy này ngày 2026-11-29, chỉ đọc kích thước tệp, không chạy công cụ: bản đã build của công cụ đọc cũ 5,4 MB; kho mã phải tải để build nó khoảng 1,0 GB, trong đó thư mục build 513 MB và lịch sử git 146 MB; mã nguồn của riêng phần đọc `.fig` 5,1 MB"
  - "kiểm trên máy này ngày 2026-11-29: Node v26.7.0 có sẵn `zlib.inflateRawSync` và `zlib.zstdDecompressSync`; thư mục plugin không có `package.json`, tức plugin không phụ thuộc gói chạy nào"
  - "chủ repo, 2026-11-29: «Tôi muốn xây dựng một công cụ đọc .fig để tránh cho ngừoi dùng tải về cả gb, sau đó đính kèm trong design assmbly»"
  - "chủ repo, 2026-11-29: «Soạn đề bài 0020», đáp câu «Anh cho soạn đề bài 0020 cho công cụ đọc .fig tự viết chứ?»"
  - "chủ repo, 2026-11-29: «Duyệt cả bảy», đáp câu «Anh duyệt đề bài 0020 theo khuyến nghị cả bảy câu chứ?»"
---

# 0020 Plugin tự đọc tệp thiết kế đã lưu

Máy viết ngày 2026-11-29 theo lời chủ repo («Soạn đề bài 0020»). **Chủ repo duyệt cùng ngày («Duyệt cả bảy»):** cả bảy câu hỏi mở nhận theo khuyến nghị; lời đáp ghi dưới từng câu. Lời duyệt không thêm giai đoạn 15 vào `docs/plan/plan.json` và không mở lát nào: thêm giai đoạn là một lần chủ repo duyệt kế hoạch mới, mở từng lát là một lời riêng. Chưa gì được dựng.

Đề bài này **đổi một lời chủ repo đã chốt**: câu hỏi 2 của đề bài
[0018](0018-figma-at-the-foundations-socket.md) nhận «plugin không đóng gói, không tải, không gọi công cụ đọc `.fig`».
Lời ấy nói về công cụ của bên thứ ba. Đề bài này đề xuất một bộ đọc **của chính plugin**, viết sạch; công cụ của bên thứ
ba vẫn không được đóng gói, tải hay gọi.

## Intent

Hôm nay, để mang biến của một tệp Figma vào bằng lối tệp đã lưu, người dùng phải tải khoảng 1 GB mã nguồn của một công cụ
bên thứ ba, cài bộ biên dịch Rust, build, rồi tự chạy nó. Thứ họ thật sự cần chỉ là một tệp 5,4 MB, và trong tệp ấy, chỉ
phần đọc biến. Đề bài này đưa đúng phần ấy vào plugin: một bộ đọc nhỏ, không phụ thuộc gì, chạy bằng Node mà plugin vốn
cần. Người dùng còn hai việc: lưu tệp từ Figma, và chạy một lệnh của plugin.

### Hôm nay đứng ở đâu

- **Lối tệp đã lưu là lối đầu** của phích Figma (0018, câu hỏi 1; khoá `ways` của
  [`references/plugs/figma.json`](../../plugins/design-assembly/references/plugs/figma.json)). Cầu `bring-in` đọc bản xuất
  biến dạng JSON mà công cụ ngoài để lại ([0130](../decisions/0130-bring-in-reads-a-real-export-of-variables.md)).
- **Lối ấy đã được đo ở ổ nền** trên tệp thật của chủ repo
  ([0135](../decisions/0135-the-figma-plug-measured-at-the-foundations-socket.md)): tệp có 3 254 giá trị của 1 713 biến
  trong 43 collection; cầu đọc 1 633 giá trị của 839 biến.
- **Thước 3 («chạy được ở đâu») của lượt đo ấy là chỗ yếu nhất:** cần quyền lưu tệp, một công cụ đọc người dùng tự build,
  và hai câu pháp lý chưa ai kiểm.
- **Thứ để đối chiếu đang có trên máy, cả hai là dữ liệu riêng của chủ repo:** bản chép tệp `.fig` (209 MB) và bản xuất mà
  công cụ cũ làm từ chính tệp ấy (1,4 MB). Cả hai nằm trong thư mục tạm của một phiên đã xong, máy khởi động lại là mất;
  tệp gốc của chủ repo vẫn còn ở thư mục Downloads.

### Cách làm: năm điều

**1. Viết sạch, có chứng cứ.** Công cụ cũ dùng giấy phép PolyForm Shield 1.0.0, cấm dùng để làm sản phẩm cạnh tranh. Bộ
đọc mới được viết mà không đọc mã nguồn của công cụ ấy:

- phiên dựng là một phiên mới; nó không mở, không tìm, không chép thư mục mã của công cụ cũ hay bản sao nào của nó;
- nguồn được dùng: mô tả công khai về định dạng, đọc ở trang gốc và ghi kèm địa chỉ và ngày; và chính các byte của tệp
  `.fig` mà chủ repo cho đọc;
- bản ghi lượt dựng kê mọi nguồn đã đọc; một lệnh dò trên bản ghi công cụ của phiên dựng cho thấy không lượt đọc nào chạm
  thư mục mã của công cụ cũ;
- đầu ra của công cụ cũ chỉ được dùng làm thước so trong lượt thử (điều 4), không làm đầu vào của mã.

Bản ghi lượt thử ngày 2026-11-26 có nêu tên hai hàm công khai của công cụ cũ; đó là tên, không phải mã, và phiên dựng
không cần chúng.

**2. Chỉ đọc biến.** Collection, mode, biến, giá trị và alias: đúng những gì cầu `bring-in` đang đọc từ bản xuất JSON.
Không vẽ trang, không đọc nút, ảnh, kiểu chữ hay hiệu ứng. Bộ đọc trả về đúng hình dạng mà cầu đã đọc, nên phần còn lại
của plugin gần như không đổi.

**3. Nằm sẵn trong plugin, không phụ thuộc gì.** Mã ở thư mục `scripts/` của plugin, không chép vào repo của người dùng.
Chỉ dùng mô-đun có sẵn của Node; không gói ngoài, không tiến trình con, không mạng. Theo bản ghi lượt thử, bên trong tệp là
định dạng mã hoá có lược đồ đi kèm; bộ đọc giải lược đồ từ chính tệp thay vì giữ một lược đồ viết sẵn. Điều ấy, và cách
nén, phiên dựng xác nhận trên tệp trước khi viết mã.

**4. Đối chiếu trên tệp thật, tại máy.** Cùng một tệp, bộ đọc mới phải cho cùng các giá trị như bản xuất của công cụ cũ.
Hai điều cần nhớ: bản xuất ấy không phải sự thật tuyệt đối (ở lượt thử, công cụ cũ lệch bản xuất của chính Figma một giá
trị trên 392); và thước đúng nhất là bản xuất do chính Figma làm, thứ đang ở phần gác lại.

**5. Kho công khai: đẩy lên là phát hành.** Kho ở trên GitHub, công khai, giấy phép MIT. Đẩy một nhánh lên đã là đưa mã ra
ngoài. Vì vậy bộ đọc được dựng và thử **trên nhánh tại máy, không đẩy**, cho tới khi chủ repo ghi lời về điều khoản của
Figma (câu hỏi 2).

### Không làm trong đề bài này

- Không đóng gói, tải, build hay gọi công cụ đọc của bên thứ ba; không phát lại bản build của nó.
- Không đọc gì ngoài biến.
- Không ghi tệp `.fig` vào repo; không ghim tệp `.fig` (luật của `variables-source` giữ nguyên).
- Không đọc thư mục bản xuất của chính Figma: việc ấy là mục gác lại riêng.
- Không dựng một lượt đo bốn thước mới; lượt thử của điều 4 chỉ ghi lại thước 3 thay đổi thế nào.

## Acceptance criteria

Mỗi dòng chứng bằng một lệnh hay một bản ghi lượt thử.

Bộ đọc (lát 1):

1. Trước khi viết mã, một trang ở `docs/trials/` ghi hình dạng tệp như đọc được trên tệp chủ repo cho đọc: phần đầu, cách
   đóng gói, cách nén, lược đồ đi kèm. Mỗi điều kèm nguồn công khai đã đọc (địa chỉ, ngày) hay ghi «thấy trên tệp». Trang
   không chép giá trị nào của hệ thiết kế.
2. Bộ đọc nhận một đường dẫn tệp và trả về đúng hình dạng bản xuất biến mà cầu đang đọc (`meta.variables`,
   `meta.variableCollections`). Có bài kiểm bằng tệp mẫu tự dựng.
3. Tệp mẫu của bài kiểm do chính bài kiểm dựng bằng một bộ ghi nhỏ, phủ: nhiều collection, nhiều mode, alias trong và
   ngoài collection, bốn kiểu biến, collection bản sao của thư viện và collection ẩn. Không tệp nào của chủ repo hay của
   bên thứ ba vào kho.
4. Bộ đọc chỉ nhập mô-đun có sẵn của Node, không mở tiến trình con, không gọi mạng. Một bài kiểm đọc các câu nhập của mã
   và đỏ khi có thứ ngoài danh sách ấy. Tổng mã của bộ đọc dưới 100 KB; con số ghi ở bản ghi.
5. Tệp hỏng, cụt, sai phần đầu hay phình quá khi giải nén thì bộ đọc từ chối bằng một câu nêu điều sai, thoát 2, không in
   dấu vết ngăn xếp. Có một giới hạn cỡ sau giải nén. Có bài kiểm làm hỏng: cắt cụt, đổi byte ở nhiều chỗ, phần đầu lạ; mỗi
   lần phải từ chối trong giới hạn thời gian, không treo.
6. Phần đầu báo một bản định dạng bộ đọc chưa biết thì bộ đọc từ chối bằng một câu nói định dạng có thể đã đổi, và mở một
   dòng giới hạn, không đoán.
7. Phép «lõi sạch» vẫn xanh: ngoài `references/plugs/`, không tệp nào của plugin nêu tên Figma hay tên công cụ cũ; tên
   tệp và chữ người dùng thấy theo câu hỏi 1.
8. Một lượt soát độc lập riêng phần an toàn của bộ đọc (đọc dữ liệu nhị phân không tin được) trước khi lát gộp; mỗi điều
   tìm thấy được sửa hay thành một dòng giới hạn.

Nối vào plugin (lát 2):

9. `bring-in` nhận đường dẫn tới một tệp thiết kế đã lưu, nhận ra nó bằng phần đầu chứ không bằng đuôi tệp, đọc trong bộ
   nhớ, rồi đi đúng đường của bản xuất biến. Không tệp tạm nào được ghi vào repo.
10. Tệp thiết kế đã lưu nằm trong repo thì `bring-in` từ chối và nói tệp ấy không nên vào repo. Có bài kiểm.
11. Khi người dùng giữ bản xuất, thứ được ghim vẫn là bản xuất JSON, theo luật của `variables-source`; dòng ghi bộ đọc của
    plugin ở bản nào đã đọc nó.
12. Tệp phích Figma: lối đầu nói plugin tự đọc tệp; khoá `machine` thôi nói tới công cụ người dùng tự build; skill
    `bring-in` nói lối ấy như đã in. Có bài kiểm của chữ skill.
13. Trên ba mẫu dữ liệu của cầu (tệp token, `DESIGN.md`, bản xuất biến), đầu ra của `bring-in` không đổi byte nào so với
    bản ghi của 0.80.0.

Thử trên tệp thật (lát 3):

14. Với lời chủ repo cho đọc tệp của anh, tại máy, không đẩy gì: bộ đọc đọc tệp; bộ đếm so đầu ra với bản xuất của công
    cụ cũ theo từng bộ (collection, biến, mode, giá trị hay đích alias). Bản ghi nêu số khớp, số khác, và giải thích từng
    điều khác. Cầu chạy trên đầu ra mới cho cùng các số của lượt đo (1 633 / 82 / 1 539), hay bản ghi nói vì sao khác.
15. Bản ghi nêu thời gian đọc và bộ nhớ lớn nhất trên tệp 209 MB, trên máy này.
16. Bản ghi nêu thước 3 trước và sau: thứ người dùng phải có trên máy, và số bước. Trang 0135 thêm một dòng trỏ tới bản
    ghi; không mục `measured` nào đổi.

Phát hành (lát 4):

17. Trước khi nhánh nào của bộ đọc được đẩy lên: một trang ghi các điều khoản công khai của Figma liên quan (trích ngắn,
    kèm địa chỉ và ngày đọc), và lời chủ repo về việc phát hành. Trang không đưa lời khuyên pháp lý.
18. Sổ giới hạn: `design-file-reader-terms-unread` đóng chỉ khi có lời ấy; các dòng mới cho rủi ro định dạng đổi và những
    gì bộ đọc chưa đọc.

## Domain impact

Không đổi mô hình nghiệp vụ; `ontology/` không đổi. Hợp đồng sổ không đổi. Đổi tệp phích Figma (khoá `ways` và
`machine`), là khoá của tệp phích, không phải của hợp đồng. Plugin có thêm một loại đầu vào: tệp nhị phân không tin được,
nên lát 1 cần lượt soát an toàn riêng (tiêu chí 8).

## Plan

Đề xuất một giai đoạn của kế hoạch mới, **15 — Plugin tự đọc tệp thiết kế đã lưu**, năm mục. Mỗi lát một PR, nhưng lát 1
đến 3 ở trên nhánh tại máy cho tới khi lát 4 có lời chủ repo.

| Mục  | Việc                                            | Tiêu chí  | Cần chủ repo                                          |
| ---- | ----------------------------------------------- | --------- | ----------------------------------------------------- |
| 15.0 | Đề bài này, chủ repo duyệt                      | —         | duyệt, đáp các câu hỏi mở                             |
| 15.1 | Bộ đọc viết sạch, tệp mẫu tự dựng, soát an toàn | 1 đến 8   | cho đọc phần đầu và cấu trúc tệp của anh (tiêu chí 1) |
| 15.2 | `bring-in` đọc tệp đã lưu, tệp phích, skill     | 9 đến 13  | không                                                 |
| 15.3 | Thử trên tệp thật, đối chiếu với bản xuất cũ    | 14 đến 16 | cho đọc tệp của anh; trần token                       |
| 15.4 | Điều khoản của Figma, lời phát hành, đẩy và gộp | 17, 18    | đọc điều khoản và quyết; cho đẩy                      |

- **Xong khi:** từ một tệp `.fig` thật, một người mang biến vào bằng một lệnh của plugin, không tải, cài hay build gì
  ngoài plugin; giá trị đọc được khớp bản xuất cũ, hay mỗi chỗ khác có lời giải thích; và lời chủ repo về điều khoản của
  Figma đã ghi trước khi mã rời máy.
- **Thứ tự với giai đoạn 14 (đề bài 0019):** câu hỏi 6.

## Test plan

- Mỗi tiêu chí của lát 1 và 2 có bài kiểm của plugin, chạy bằng tệp mẫu do bài kiểm dựng, không mạng. Mỗi bài được thấy đỏ
  trước khi có mã.
- Phép kiểm làm hỏng cho tiêu chí 4, 5, 6 và 10: một câu nhập ngoài danh sách; tệp cụt, byte đổi, phình khi giải nén;
  phần đầu lạ; tệp nằm trong repo.
- Bản ghi đầu ra của 0.80.0 cho ba mẫu dữ liệu của cầu được làm trước khi đổi mã.
- Lượt thử của 15.3 chạy tại máy trên bản chép của tệp, trong thư mục tạm; không giá trị nào của hệ thiết kế vào kho, bản
  ghi chỉ có số đếm, hình dạng và vài tên.

## Autonomy tier

Máy tự dựng 15.1 và 15.2 sau lời duyệt đề bài và lời mở từng lát, trên nhánh tại máy. Luôn là lời chủ repo: mỗi lần đọc
tệp của anh, mỗi lượt tốn token, việc đẩy bất cứ nhánh nào của bộ đọc lên GitHub, phát hành, và lời về điều khoản của
Figma.

## Open questions

Mỗi câu có một khuyến nghị. Chủ repo đáp ngày 2026-11-29 («Duyệt cả bảy»): cả bảy câu nhận theo khuyến nghị.

1. **Gọi bộ đọc là gì, khi tên công cụ ngoài chỉ được nằm trong thư mục phích?** Khuyến nghị: gọi bằng việc nó làm, «bộ
   đọc tệp thiết kế đã lưu» (tên tệp kiểu `saved-design-file.mjs`), và để đuôi `.fig` cùng tên Figma chỉ trong tệp phích.
   Căn cứ: luật «lõi sạch» của 0018, tiêu chí 16.
   Đã nhận, ngày 2026-11-29 («Duyệt cả bảy»).

2. **Ai đọc điều khoản của Figma, và khi nào là đủ?** Khuyến nghị: một phiên đọc các điều khoản công khai của Figma, trích
   ngắn những điều nói về giải mã định dạng và dùng tệp của người dùng, kèm địa chỉ và ngày; anh đọc và quyết. Máy không
   đưa lời khuyên pháp lý; nếu điều khoản không rõ, anh hỏi người hiểu luật. Việc này làm được song song với lát 1, vì lát
   1 không rời máy.
   Đã nhận, ngày 2026-11-29 («Duyệt cả bảy»).

3. **`bring-in` đọc tệp đã lưu trực tiếp, hay qua một lệnh riêng xuất ra JSON?** Khuyến nghị: đọc trực tiếp, vì người dùng
   bớt một bước và tệp không bao giờ được ghi ra dạng trung gian; bản xuất JSON chỉ được ghi khi người dùng giữ nó.
   Đã nhận, ngày 2026-11-29 («Duyệt cả bảy»).

4. **Chỉ đọc biến, hay cả kiểu chữ và hiệu ứng?** Khuyến nghị: chỉ biến. Cầu hôm nay chỉ dùng biến; đọc thêm là mở rộng
   phần định dạng phải giải mã, tức thêm rủi ro gãy khi Figma đổi.
   Đã nhận, ngày 2026-11-29 («Duyệt cả bảy»).

5. **Khi Figma đổi định dạng?** Khuyến nghị: bộ đọc từ chối bằng một câu, không đoán; lối thứ hai (bản xuất của chính
   Figma) là chỗ lùi khi nó được dựng. Không cam kết theo kịp mọi bản định dạng.
   Đã nhận, ngày 2026-11-29 («Duyệt cả bảy»).

6. **Giai đoạn 15 đứng trước hay sau giai đoạn 14 (đề bài 0019)?** Khuyến nghị: lát 15.1 và việc đọc điều khoản chạy song
   song với giai đoạn 14, vì chúng không đụng cùng tệp. Lát 15.2 đi sau 14.1, vì cả hai đổi tệp phích Figma.
   Đã nhận, ngày 2026-11-29 («Duyệt cả bảy»).

7. **Có giữ bản chép tệp và bản xuất cũ trên máy để đối chiếu không?** Khuyến nghị: không chép thêm; lúc làm lát 15.3, chép
   lại từ tệp gốc trong Downloads. Bản xuất cũ chỉ tạo lại được bằng cách chạy lại công cụ cũ, việc cần lời anh; nếu nó
   đã mất, lát 15.3 so với số đếm của trang 0135 thay vì từng giá trị.
   Đã nhận, ngày 2026-11-29 («Duyệt cả bảy»).
