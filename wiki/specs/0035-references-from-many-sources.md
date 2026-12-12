---
type: spec
title: "Tham khảo từ nhiều nguồn — ổ tham khảo có phích của chính plugin, gom và tổng hợp, không dựa một phích"
status: approved
tier: 1
links:
  - wiki/charter.md
  - wiki/specs/0008-capabilities-sockets-and-plugs.md
  - wiki/specs/0014-outside-plugs-set-up-in-one-sitting.md
  - wiki/specs/0015-choose-before-make-conform-before-intake.md
  - wiki/specs/0024-decide-and-declare-and-learn-from-verdicts.md
  - wiki/decisions/0109-mobbin-measured-at-the-reference-socket.md
  - wiki/decisions/0157-the-limits-triage-of-stage-19.md
  - wiki/decisions/0195-the-reference-socket-gets-the-plugins-own-plug.md
sources:
  - plugins/design-assembly/references/capabilities.json
  - plugins/design-assembly/references/plugs/mobbin.json
  - plugins/design-assembly/references/limits.json
  - plugins/design-assembly/scripts/plugs.mjs
  - plugins/design-assembly/scripts/queue.mjs
  - plugins/design-assembly/skills/plugs/SKILL.md
  - plugins/design-assembly/skills/decide/SKILL.md
  - docs/trials/mobbin-reference-measured.md
  - "onehub-inventory, design/decisions.yaml, dòng plug-reference: «plug:none», chủ repo xác nhận ngày 2026-12-02 (chỉ đọc)"
  - "phiên của onehub-inventory, 2026-12-12: lượt thử tay cho tấm hồ sơ một mục — khối ＠reui (solution-inventory-8, solution-crm-9) dựng được và đúng kit nhưng là bản mẫu của nhà bán (giày, giao dịch SaaS), không nói gì về cách môi giới bất động sản ở Việt Nam làm việc; Mobbin yếu; chạy bằng tay, không skill nào phủ cả luồng"
  - "chủ repo, 2026-12-12: «Theo khuyến nghị», đáp bốn câu của PR 343 (1 duyệt với M1–M11; 2a; 3a; 4a)"
  - "chủ repo, 2026-12-12: «Sửa trong PR 343», đáp câu «Sửa bốn lỗi nhỏ này trong PR 343?» sau lượt chạy thử trên tấm hồ sơ căn"
  - "chủ repo, 2026-12-12, ở phiên của onehub-inventory (tóm tắt): Mobbin quá ít mẫu, nhất là B2B, và tìm ra kết quả không khớp loại màn đang nghiên cứu; tham khảo cho một màn phải từ nhiều nguồn và được tổng hợp, không lấy từ một nguồn"
---

# 0035 Tham khảo từ nhiều nguồn — ổ tham khảo có phích của chính plugin, gom và tổng hợp, không dựa một phích

Máy viết ngày 2026-12-12, theo lời chủ repo cùng ngày ở phiên của onehub-inventory, và dựng luôn trong cùng PR để anh duyệt
trên bản chạy được. **Chủ repo duyệt ngày 2026-12-12: «Theo khuyến nghị»**, đáp bốn câu của PR 343: đề bài với mười một
điều máy chọn M1–M11 như đã dựng, 2a, 3a, 4a (mục Open questions). Cùng ngày, sau lượt chạy thử trên tấm hồ sơ căn, anh đáp
«Sửa trong PR 343»; bốn lỗi nhỏ được sửa, và M12 (bản ghi khai ngôn ngữ) là cách máy chọn để sửa lỗi câu nửa Anh nửa Việt:
khai ở đây, dễ đổi lại, anh gạch được. Việc này ngoài kế hoạch: nó gần giai đoạn 31 (đo trên ca thật) và mục tiêu G1, G4, và nó
làm mục 30.1 chậm lại một PR.

## Intent

### Điều đã thấy

- **Ổ tham khảo hôm nay trống.** Bảng năng lực khai ổ `reference` («gom sản phẩm thật để nhìn trước khi chọn»), nhưng không
  có phích nào của plugin (`plugs: []`, giới hạn `capability-reference-has-no-plug`, giữ theo lời anh ở quyết định 0157 «cho
  tới khi một repo cần ổ ấy hay anh mở đề bài cho nó»). Repo onehub-inventory nay cần nó.
- **Phích ngoài duy nhất là Mobbin, và một nguồn thì không đủ.** Mobbin được đo ở quyết định 0109, không thắng. Hôm nay anh
  nói thêm: ít mẫu, nhất là B2B, và tìm ra màn không đúng loại đang nghiên cứu. Ở onehub-inventory anh đã chọn «none» cho ổ
  này ngày 2026-12-02.
- **Lượt thử tay hôm nay ở onehub-inventory** (tấm hồ sơ một mục) gom thêm khối ＠reui của kit: dựng được, đúng kit, nhưng là
  bản mẫu của nhà bán, không nói gì về cách môi giới làm việc. Không có skill nào phủ cả luồng.
- **Không gì hỏi anh giữ tham khảo nào** (`reference-kept-without-the-owners-pick`, từ quyết định 0109): người gom tự giữ
  cái nó chọn.

### Muốn gì

Tham khảo cho một loại màn đến từ nhiều loại nguồn, mỗi loại trả lời câu hỏi của riêng nó; một điểm chỉ được gọi là mẫu
chung khi hai nguồn độc lập cùng cho thấy; mỗi điểm chung được đặt cạnh trang loại màn của repo
(`design/patterns/<loại>.md`); chỗ khác và chỗ thiếu thành câu hỏi trên tờ quyết của anh, không bao giờ thành câu trả lời.

### Cách dựng

Plugin không gọi mô hình và không tải gì, nên **việc gom là của tác tử, theo một skill**; **script giữ bản ghi, hình dạng
của tờ tham khảo và các phép kiểm.**

1. **Câu hỏi tham khảo.** Bản ghi `design/references/<loại>.json` mở bằng câu hỏi chính của loại màn (với tấm hồ sơ: người
   dùng phải thấy gì khi mở một mục, và sửa nó thế nào), rồi câu hỏi riêng của mỗi loại nguồn được dùng (`asked`).
2. **Năm loại nguồn**, mỗi mục ghi nguồn (`source`), ai làm ra nó (`origin`), ở đâu (`where`), ngày (`on`) và nó cho thấy gì
   (`shows`):
   - `product`: sản phẩm thật cùng lĩnh vực, chụp bằng trình duyệt; phần sau đăng nhập chỉ qua tài khoản của chính người
     dùng (`access: own-account`), người ấy tự đăng nhập;
   - `research`: nghiên cứu khả dụng và hướng dẫn hệ thiết kế đã công bố, tìm trên web;
   - `kit`: bản mẫu của bộ linh kiện của repo, qua các registry trong `components.json` (ví dụ khối ＠reui);
   - `library`: thư viện màn như Mobbin, chỉ để bổ sung;
   - `users`: quan sát người dùng của chính sản phẩm, do anh đưa.
3. **Mẫu chung và ý.** Một điểm (`points`) nêu các mục cho thấy nó. Điểm có từ hai `origin` khác nhau trở lên là **mẫu
   chung**; điểm chỉ một `origin` là **ý**, để riêng, không thành câu hỏi.
4. **Đặt cạnh trang loại màn.** Mỗi mẫu chung được xếp vào `matches` (trang đã nói vậy), `contradicts` (trang nói khác) hay
   `missing` (trang không nói). Hai nhóm đầu nêu dòng của trang và câu trích; script kiểm câu ấy còn ở dòng ấy.
   `contradicts` và `missing` thành câu hỏi trên hàng chờ (`--write`), mỗi câu kèm khuyến nghị của tác tử, nguồn và dòng
   trang. Script không sửa trang loại màn, không ghi sổ nguồn: anh đáp rồi tác tử mới sửa trang theo lời đáp.

Lệnh mới: `node scripts/references.mjs --target <repo> --kind <loại> [--write] [--dry-run] [--json]`; skill mới:
`/design-assembly:references`.

### Gắn vào mô hình một ổ, một phích thế nào

Ba cách đã cân:

| Cách                                                       | Được                                                                                                                                    | Mất                                                                                                                                                         |
| ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **a. Phích của chính plugin ở ổ `reference`** (chọn)       | Một ổ vẫn một phích làm việc; ổ hết trống; bảng phích, `status` và luật chọn của 0008 giữ nguyên; Mobbin vẫn được bày và đo như hôm nay | Phích ngoài ở ổ này vẫn là «đối thủ» trên bảng, trong khi skill dùng nó làm một nguồn `library`: một phích đóng hai vai cho tới khi câu 3 dưới đây được đáp |
| b. Một loại phích mới, «phích ghép», gộp nhiều phích ngoài | Nói thẳng rằng ổ này cần nhiều nguồn                                                                                                    | Đổi hình dạng của tệp phích và của bảng phích cho mọi ổ, vì một ổ; mỗi nguồn vẫn phải là một phích mới có đo                                                |
| c. Một skill riêng, ngoài bảng năng lực                    | Nhỏ nhất                                                                                                                                | Ổ vẫn trống và vẫn bày Mobbin như lối duy nhất; điều đã gom không tới bảng phích và `status` (trái N2)                                                      |

Khuyến nghị (a): đó là chỗ ổ linh kiện đã đi ở đề bài 0015 — plugin có phích của mình và phích ngoài thành một bậc của nó
— nhưng ở đây chưa đổi luật hỏi của `plugs` (câu 3). Cách (a) sai khi đo cho thấy gom nhiều nguồn không làm anh đoán ít hơn
một nguồn; khi ấy ổ trở về trống, như trước.

### Điều máy tự chọn và khai

- **M1.** Ổ `reference` có phích `references` (lệnh, mặc định) của plugin; ổ vẫn ghi sổ nguồn qua các phích khác ghi thay ổ
  này (`font-source`, `logo-source`, `icon-source`, `variables-source`), như hôm nay.
- **M2.** Năm loại nguồn như trên. Mỗi loại được dùng phải có câu hỏi riêng trong `asked`.
- **M3.** Lượt gom **rộng** khi có ít nhất ba loại trong `product`, `research`, `kit`, `users`; `library` không tính vào ba
  (anh nói nó chỉ bổ sung). Lượt hẹp hơn ra mã 1, nói thiếu loại nào.
- **M4.** «Độc lập» là khác `origin` (so không phân biệt hoa thường): hai khối ＠reui là một nguồn (`origin` là registry),
  hai màn của hai ứng dụng trên Mobbin là hai nguồn (`origin` là ứng dụng, không phải Mobbin). Một màn của ứng dụng X trên
  Mobbin và bản chụp chính X là một nguồn.
- **M5.** Mẫu chung cần hai `origin` khác nhau, loại nguồn nào cũng được (câu 2).
- **M6.** Câu trích của `matches` và `contradicts` phải còn ở dòng đã nêu của trang loại màn; trang đổi sau khi xếp thì bản
  ghi không đọc được (mã 2) cho tới khi tác tử xếp lại.
- **M7.** Câu hỏi đi qua mã của tờ quyết (`queue.mjs`, như `review --queue`): dễ đảo, mã `reference-<loại>-<điểm>`, khuyến
  nghị và lý do của tác tử, cộng nguồn và dòng trang do script ghép. Hỏi lại cùng điểm thì không thành tệp mới. Ý và
  `matches` không thành câu hỏi.
- **M8.** Repo chưa có trang cho loại màn thì không hỏi gì từng điểm: lệnh nói trang mới là quyết định của anh
  (`decide --ask --item pattern:<loại>`), và các mẫu chung là chất liệu cho trang ấy.
- **M9.** Ảnh tùy chọn, nằm trong `design/references/<loại>/`. Mục `own-account` không được có ảnh: dữ liệu sau đăng nhập
  không vào git; tả bằng lời.
- **M10.** Script chỉ ghi tờ `design/references/<loại>.md` và tệp mới của hàng chờ, và chỉ với `--write`; không gì gửi ra
  ngoài từ script. Skill chỉ gửi ra ngoài chữ tìm và địa chỉ trang, như lượt đo Mobbin (0109).
- **M11.** Plugin lên 0.141.0 (thêm một lệnh). Không đổi hợp đồng, không đổi công cụ của repo, không đổi `plugs.mjs`.
- **M12.** Bản ghi khai ngôn ngữ của nó (`language`: `en`, mặc định, hay `vi`); câu hỏi, căn cứ và tờ tham khảo viết bằng
  ngôn ngữ ấy, để anh không đọc câu nửa Anh nửa Việt. Máy không đoán ngôn ngữ từ chữ. Báo cáo của lệnh vẫn bằng tiếng Anh như
  mọi lệnh của plugin.

## Charter fit

- **G1, K2 (màn được nhận ngay):** người dựng có mẫu chung đã đặt cạnh trang loại màn, thay vì bản mẫu của nhà bán hay một
  thư viện ít mẫu. Chưa đo (giới hạn `references-not-measured`).
- **G2, K1, N1 (người quyết, máy kiểm):** anh chỉ gặp chỗ trang của repo nói khác hay không nói; điểm trùng với trang và ý
  một nguồn không thành câu hỏi. Máy gom, xếp và khai; mỗi câu có khuyến nghị.
- **G4, N8 (đổi luật hơn lách luật):** tham khảo không bao giờ thay trang loại màn một cách lặng lẽ; chỗ khác thành đề xuất
  đổi trang, anh quyết một lần.
- **N2:** tờ tham khảo nằm cạnh trang loại màn trong `design/`, và ổ có phích nên bảng phích và `status` nói nó.
- **N3:** điều kiểm được bằng lệnh thì script giữ (đủ loại nguồn, mẫu chung có hai nguồn, câu trích còn ở dòng). Điều không
  kiểm được (nguồn có thật nói vậy không, hai `origin` có thật độc lập không) thì khai ở giới hạn, không đẩy cho anh.
- **N5:** script không ghi trang loại màn hay sổ của repo; ở onehub-inventory dòng `plug-reference` «none» của anh giữ nguyên.
- **N6 (ghép trước, tự làm sau):** đồ ngoài (trình duyệt, tìm web, MCP của kit, Mobbin) làm mắt; plugin chỉ giữ bản ghi và
  phép kiểm. Mobbin không bị bỏ: nó thành một nguồn trong nhiều nguồn.
- **N9:** câu hỏi có khuyến nghị và lý do; tờ tham khảo bày ảnh của nguồn công khai để anh chọn bằng mắt. Ảnh chưa đi vào
  chính câu hỏi trên tờ quyết (giới hạn `reference-question-has-no-picture`).
- **Căng, nói thẳng:** (1) gom nhiều nguồn tốn token hơn một nguồn (C3); chưa đo. (2) «Độc lập» dựa vào tên `origin` tác tử
  ghi; hai tên có thể là một nhà. (3) Lượt rộng cần ba loại, nên một repo không có kit hay người dùng để quan sát phải có cả
  sản phẩm và nghiên cứu.

## Acceptance criteria

1. Bảng năng lực: ổ `reference` có phích `references`, lệnh, mặc định; dòng giới hạn `capability-reference-has-no-plug` đóng,
   có lý do; bảng phích vẫn bày Mobbin, «đã đo», không khuyến nghị.
2. `references.mjs --kind K` đọc `design/references/K.json` và trả lại, bằng chữ và bằng `--json`: số mục mỗi loại nguồn,
   rộng hay hẹp và thiếu loại nào, mỗi điểm là mẫu chung hay ý cùng các `origin` của nó, chỗ của nó so với trang loại màn, và
   câu hỏi của nó đang ở đâu.
3. Mã 2, không ghi gì, khi: thiếu `--kind`; không có bản ghi; bản ghi không phải JSON; thiếu trường; loại nguồn lạ; mã mục
   trùng; điểm nêu mục không có; loại nguồn được dùng mà không có câu hỏi riêng; `matches`/`contradicts` không có dòng hay câu
   trích không còn ở dòng ấy; `missing` có dòng; mẫu chung `contradicts`/`missing` thiếu khuyến nghị hay lý do; ảnh nằm ngoài
   `design/references/K/`, không có trên đĩa, hay thuộc mục `own-account`.
4. Lượt có ít hơn ba loại trong `product`, `research`, `kit`, `users` ra mã 1 và nói thiếu loại nào; `library` không được
   tính.
5. Điểm có hai mục cùng `origin` (khác hoa thường) là ý; hai `origin` khác nhau là mẫu chung.
6. `--write` ghi tờ `design/references/K.md` và mỗi câu hỏi `contradicts`/`missing` chưa có thành một tệp mới của hàng chờ,
   qua mã của tờ quyết; ý và `matches` không thành câu; chạy lại không thêm tệp. `--dry-run` nêu đúng các tệp lần chạy thật ghi.
7. Lệnh không bao giờ ghi trang loại màn hay sổ nguồn.
8. Repo không có trang loại màn K: không câu nào được hỏi, và lệnh nói câu hỏi trang mới là `--item pattern:K`.
9. Câu hỏi đã được anh đáp thì lệnh nêu đúng điều anh chọn (theo khuyến nghị, bác khuyến nghị, hay lời của anh), để tác tử
   sửa trang khi lời đáp đòi; còn chờ thì nói đang chờ.
10. Mã 0 khi lượt rộng và không câu nào chưa hỏi hay đang chờ; mã 1 khi còn việc.
11. Skill `references` nói đủ luồng: câu hỏi, năm loại nguồn và câu riêng của chúng, đăng nhập chỉ qua tài khoản của người
    dùng do người ấy tự làm, không ảnh sau đăng nhập, không gửi gì của repo ra ngoài ngoài chữ tìm, không áp gì trước lời đáp.
12. Bản ghi `language: "vi"` cho câu hỏi, căn cứ và tờ bằng tiếng Việt; ngôn ngữ khác `en`, `vi` là bản ghi hỏng (mã 2).
    Câu trích đã có dấu chấm thì không thêm dấu chấm thứ hai; mỗi nguồn chỉ in một lần trên tờ.

## Domain impact

Không đổi `ontology/`. Không đổi hợp đồng (`references/contract.md`), không đổi công cụ repo nhận (`templates/`). Thêm một
thư mục mà chỉ lệnh này đọc và viết: `design/references/` (bản ghi, tờ, ảnh); nó không là sổ của hợp đồng, nên cổng của repo
không giữ nó (giới hạn `references-record-not-held-by-the-gate`).

## Plan

Một PR, plugin 0.141.0:

1. Bài kiểm đỏ `tests/test-references.mjs`.
2. `scripts/reference-record.mjs` (đọc và kiểm bản ghi, xếp điểm) và `scripts/references.mjs` (lệnh, tờ, hàng chờ).
3. Skill `skills/references/SKILL.md`; `README.md` của plugin; `references/checks.md`.
4. `capabilities.json`, `limits.json` (đóng một dòng, mở ba dòng), `releases.json`.
5. Quyết định 0195, `wiki/log.md`, `wiki/index.md`.

## Test plan

`tests/test-references.mjs` dựng repo tạm có trang loại màn và bản ghi, rồi kiểm từng tiêu chí 2–10 bằng cách gọi lệnh thật
(mã ra, `--json`, tệp đã ghi). Tiêu chí 1 do bài của bảng năng lực và của `plugs` đang có giữ. Tiêu chí 11 là chữ của skill,
người duyệt đọc. `make check` xanh.

## Autonomy tier

Tier 1: máy viết và dựng, anh duyệt trên PR. Luôn là lời anh: bốn câu dưới; mọi câu hỏi mà lệnh này đưa lên tờ quyết; việc
đổi chọn «none» ở onehub-inventory.

## Open questions

Đã đáp ngày 2026-12-12: «Theo khuyến nghị» nhận câu 1 (duyệt, M1–M11), 2a, 3a và 4a. Câu 4 làm ở onehub-inventory, sau khi
PR này vào và công cụ ở đó được nâng.

1. **Duyệt đề bài 0035 với M1–M11 như đã dựng?** Khuyến nghị: duyệt. Lý do: ổ đã có lối trong bảng mà không có phích, và
   cách (a) không đổi hợp đồng, công cụ của repo hay luật chọn phích. Sai khi: anh muốn ổ này đi kiểu khác hẳn (b hay c).
2. **Mẫu chung cần gì?** (a, khuyến nghị) hai `origin` khác nhau, loại nào cũng được; (b) hai `origin` của hai loại nguồn
   khác nhau. Lý do của (a): hai sản phẩm môi giới thật cùng làm một cách là bằng chứng mạnh nhất; độ rộng đã được giữ ở mức
   cả lượt (M3). Sai khi: lượt đo thấy mẫu chung chỉ do hai màn thư viện cùng loại lệch.
3. **Phích ngoài ở ổ `reference` (Mobbin) có thôi là «đối thủ» không?** (a, khuyến nghị) để như hôm nay cho tới khi đo
   phích `references` một lần trên ca thật; (b) ngay bây giờ đổi `plugs` để ổ này như ổ linh kiện: không hỏi gì ở ổ, phích
   ngoài được bày như một nguồn của `references`. Lý do của (a): đổi luật hỏi trước khi đo là đổi hai thứ một lúc. Sai khi:
   bảng phích ở repo nào đó hỏi anh «references hay mobbin» trước lượt đo — khi ấy làm (b).
4. **Ở onehub-inventory, anh đã chọn «none» cho ổ này ngày 2026-12-02.** (a, khuyến nghị) sau khi PR này vào và công cụ ở
   đó được nâng, phiên của repo ấy chạy `plugs --reask reference` để anh chọn lại trên tờ quyết, rồi chạy `references` cho tấm
   hồ sơ một mục như lượt đo đầu; (b) giữ «none», chỉ chạy `references` khi anh bảo. Sai khi: anh không muốn ổ này có phích
   nào ở repo ấy.
