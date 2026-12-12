---
type: spec
title: "Câu hỏi tham khảo được chọn bằng mắt — ảnh nguồn cạnh ảnh khuyến nghị trên màn của repo, bản bấm được cho điểm về hành vi"
status: approved
tier: 1
links:
  - wiki/charter.md
  - wiki/specs/0029-the-system-that-evolves.md
  - wiki/specs/0034-taste-travels-as-a-picture.md
  - wiki/specs/0035-references-from-many-sources.md
  - wiki/decisions/0195-the-reference-socket-gets-the-plugins-own-plug.md
sources:
  - plugins/design-assembly/scripts/references.mjs
  - plugins/design-assembly/scripts/reference-record.mjs
  - plugins/design-assembly/scripts/kept-shots.mjs
  - plugins/design-assembly/templates/tools/design-assembly/waiting.mjs
  - plugins/design-assembly/references/limits.json
  - "chủ repo, 2026-12-12: «Tôi nghĩ thiếu về ảnh mà thu thập được cùng ảnh khuyến nghị?», sau khi máy kể đầu ra của skill references"
  - "chủ repo, 2026-12-12: «Tôi nghĩ thử luôn đi rồi tôi quyết định», rồi «Thêm bản bấm được», sau khi xem bản thử thẻ câu hỏi có ảnh"
  - "chủ repo, 2026-12-12: «Theo khuyến nghị», đáp câu «Duyệt đề bài 0036 với ba câu theo khuyến nghị (1, 2a, 3a)?»"
---

# 0036 Câu hỏi tham khảo được chọn bằng mắt — ảnh nguồn cạnh ảnh khuyến nghị trên màn của repo, bản bấm được cho điểm về hành vi

Máy viết ngày 2026-12-12, theo lời chủ repo cùng ngày, sau đề bài [0035](0035-references-from-many-sources.md). **Chủ repo
duyệt cùng ngày: «Theo khuyến nghị»**, đáp câu «Duyệt đề bài 0036 với ba câu theo khuyến nghị (1, 2a, 3a)?»: M1–M10, ảnh màn
của repo chỉ vào git khi lời đáp dùng (2a), bản bấm được chỉ cho điểm về hành vi (3a). Dựng trong cùng PR. Đã dựng: plugin 0.142.0, [quyết định 0196](../decisions/0196-a-reference-question-carries-its-pictures.md); còn lượt thử đầu ở onehub-inventory (tiêu chí 8). Việc này ngoài kế
hoạch, như 0035: gần giai đoạn 31 và mục tiêu G1, G2; nó làm mục 30.1 chậm thêm một PR.

## Intent

### Điều đã thấy

- **Câu hỏi tham khảo tới anh bằng chữ.** Lệnh `references` (0035) đưa mỗi điểm «khác» hay «thiếu» lên tờ quyết thành câu
  hỏi có khuyến nghị và căn cứ, nhưng không ảnh. Ảnh nguồn chỉ là tuỳ chọn, và chỉ nằm ở tờ tham khảo. Máy đã ghi chỗ này
  thành giới hạn `reference-question-has-no-picture` với mức «thấp»; anh chỉ ra đó là chỗ thiếu, và nó đi ngược N9.
- **Không có ảnh của điều máy khuyến nghị.** Khuyến nghị «giữ trang» hay «thêm phần X» chỉ là chữ; không chỗ nào vẽ nó trên
  màn của chính repo.
- **Bản thử hôm nay** (thẻ câu hỏi về tấm hồ sơ căn của onehub-inventory, nguồn thật từ Mobbin): hai ảnh nguồn (Twenty,
  Midday) cạnh ảnh tấm hồ sơ căn của repo làm anh chọn được bằng mắt. Lượt gom thật cũng lật một điểm của bản thử bằng
  nguồn mẫu: bốn trên sáu màn có một «Sửa» cho cả bản ghi, tức trùng trang, không thành câu hỏi. Sau khi xem, anh chọn
  «Thêm bản bấm được».
- **Plugin đã có hai đường ảnh:** đề xuất đổi luật mang hai ảnh cạnh nhau, màn theo luật và bản thử (0029, `shots` hay
  `no_trial`); lời chấm giữ ảnh ở thư mục chung của bản sao rồi chép vào `design/shots/` những ảnh một dòng dùng (0034).
  Câu hỏi thường của hàng chờ chưa có chỗ cho ảnh (`ROW_KEYS` của `waiting.mjs`).

### Muốn gì

Mỗi câu hỏi tham khảo có ảnh để anh chọn bằng mắt: ảnh của các nguồn cho thấy điểm ấy, cạnh ảnh của điều máy khuyến nghị
vẽ trên màn của chính repo. Điểm về hành vi (sửa, luồng, trạng thái đổi khi bấm) có thêm một bản bấm được, cũng trong
chính repo. Lời anh đáp mang ảnh đi tiếp như lời chấm.

## Điều máy chọn

Anh gạch được mỗi điều khi duyệt. M4, M6 và M7 có câu hỏi riêng ở cuối, vì đổi hợp đồng hay tốn.

- **M1. Ảnh nguồn bắt buộc cho điểm được hỏi.** Mỗi mục công khai mà một điểm «khác» hay «thiếu» dựa vào phải có ảnh, cắt
  đúng phần cho thấy điểm, trong `design/references/<loại>/`. Mục `own-account` vẫn chỉ tả bằng lời (M9 của 0035); điểm
  được hỏi mà chỉ dựa vào mục ấy thì câu hỏi nói «không ảnh: sau đăng nhập». Điểm «trùng» và ý một nguồn: ảnh tuỳ chọn.
- **M2. Ảnh khuyến nghị vẽ trên màn của repo, bằng cách vẽ của plugin.** Khuyến nghị giữ trang thì vẽ màn như hôm nay;
  khuyến nghị đổi hay thêm thì vẽ bản thử. Vẽ bằng đúng cách lệnh soát màn vẽ (`stage.mjs`), ở bề rộng hẹp nhất và rộng
  nhất trang loại màn khai («Khổ so»), nền sáng. Không vẽ lại bằng HTML riêng hay artifact: anh duyệt đúng linh kiện, đúng
  token sẽ được dựng.
- **M3. Hai phương án cạnh nhau.** Câu hỏi có hai nhóm ảnh của repo: «giữ» (màn như hôm nay) và «đổi» (bản thử), khuyến
  nghị đứng trước; cùng dáng với đề xuất đổi luật (0029). Bản thử không dựng được thì câu hỏi nói vì sao (`no_trial`), không
  bao giờ lặng lẽ chỉ có chữ.
- **M4. Điểm khai nó về dáng hay về hành vi.** Mỗi điểm được hỏi khai `about`: `look` (thứ tự, chỗ, mật độ: ảnh là đủ) hay
  `behaviour` (sửa, luồng, trạng thái đổi khi bấm). Điểm `behaviour` có thêm bản bấm được: một trang thử trong chính repo
  (đường dẫn, như `/proto/<loại>?thu=<điểm>`), cùng ảnh các trạng thái chính của nó để lời đáp có ảnh mà giữ.
- **M5. Trang thử là việc của tác tử, theo skill.** Skill `references` dựng trang thử bằng linh kiện của repo, dưới đường
  `proto` repo đã có, hay khai không có. Script không dựng trang, không chạy máy chủ: nó chỉ kiểm câu hỏi có đủ ảnh, đường
  dẫn trang thử có tệp, và ảnh có trên đĩa.
- **M6. Hợp đồng của hàng chờ thêm hai khoá cho câu hỏi.** `pictures` (`sources`, `keep`, `change`: danh sách đường dẫn ảnh)
  và `trial` (đường dẫn trang thử và lệnh mở nó). `decide` in chúng dưới câu hỏi; skill `decide` mở ảnh cho anh xem cạnh
  nhau và nói cách mở trang thử. Công cụ của repo đổi (`waiting.mjs`), nên mọi repo phải nâng công cụ.
- **M7. Ảnh của repo đi theo lời đáp như lời chấm.** Ảnh màn của repo (giữ, đổi, trạng thái trang thử) chờ ở thư mục chung
  của bản sao (0034), không vào git lúc hỏi; khi anh đáp, `decide` chép vào `design/shots/<mã câu hỏi>/` những ảnh lời đáp
  dùng và bỏ phần còn lại. Ảnh nguồn công khai vào git ở `design/references/<loại>/` như 0035.
- **M8. Trang thử bị gỡ sau lời đáp,** trừ khi lời đáp nhận phương án đổi: khi ấy nó là nền của việc sửa màn, và trang loại
  màn được sửa theo lời anh.
- **M9.** Giới hạn `reference-question-has-no-picture` đóng; một dòng mới nếu bản bấm được không mở được ở máy anh xem.
- **M10.** Plugin lên 0.142.0; hợp đồng đổi bậc nhỏ (thêm khoá tuỳ chọn, câu hỏi cũ vẫn đọc được).

## Charter fit

- **N9 (cố vấn dẫn, chủ repo chọn bằng mắt):** đây là lý do của đề bài. Anh chọn trên ảnh và bản bấm được của chính repo,
  cạnh ảnh của nguồn, không trên đoạn chữ; mỗi câu vẫn có khuyến nghị, lý do và khi nào nó sai.
- **G1, K2 (màn được nhận ngay):** ảnh khuyến nghị vẽ bằng linh kiện thật của repo, nên điều anh duyệt là điều sẽ được dựng.
- **G2, K1:** anh đáp nhanh hơn và chắc hơn khi nhìn; không thêm câu hỏi nào, chỉ thêm ảnh cho câu đã có.
- **G4, N4 (gu học được):** lời đáp mang ảnh vào `design/shots/` như lời chấm (0034), nên người dựng sau thấy anh đã chọn gì.
- **N6 (ghép trước):** dùng lại cách vẽ của lệnh soát màn, hai ảnh cạnh nhau của 0029 và đường ảnh của 0034; không mở đường
  thứ ba.
- **Căng, nói thẳng:** (1) mỗi câu hỏi tốn thêm một lượt vẽ, và điểm hành vi thêm một trang thử (C3); M4 giữ trang thử chỉ
  cho điểm hành vi. (2) Đổi hợp đồng của hàng chờ là việc của mọi repo dùng plugin (nâng công cụ). (3) «Dáng hay hành vi» là
  tác tử khai; khai sai thì anh thiếu bản bấm được hay tốn một trang thử thừa.

## Acceptance criteria

1. `references --write`: điểm «khác» hay «thiếu» có mục công khai thiếu ảnh thì bản ghi hỏng (mã 2), lời nói mục nào.
2. Câu hỏi trên hàng chờ có `pictures.sources` (ảnh các nguồn của điểm), `pictures.keep` và `pictures.change` (ảnh của
   repo), hay `no_trial` với lý do; ảnh đều có trên đĩa.
3. Điểm `behaviour` có `trial` mà tệp của trang thử có trong repo; điểm `look` không bắt buộc `trial`.
4. `decide` in ảnh và trang thử dưới câu hỏi; câu hỏi cũ không có hai khoá ấy vẫn đọc được như hôm nay.
5. Khi anh đáp, ảnh của repo mà lời đáp dùng được chép vào `design/shots/<mã câu hỏi>/`, phần còn lại rời thư mục chung.
6. Lời đáp nhận «giữ» thì trang thử được gỡ; nhận «đổi» thì không.
7. Script không dựng trang, không chạy máy chủ, không gửi gì ra ngoài.
8. Lượt thử đầu trên tấm hồ sơ căn của onehub-inventory: ít nhất một điểm `look` và một điểm `behaviour`, anh đáp bằng mắt.

## Domain impact

Không đổi `ontology/`. Đổi hợp đồng của công cụ trong repo: hai khoá tuỳ chọn của câu hỏi ở `waiting.mjs`.

## Plan

1. Bài kiểm đỏ ở `tests/test-references.mjs` và bài kiểm của hàng chờ.
2. `reference-record.mjs` (ảnh bắt buộc, `about`, `trial`); `references.mjs` (ghi `pictures`, `trial`, `no_trial`).
3. `waiting.mjs` (hai khoá); `decide.mjs` (in, chép ảnh khi đáp); `kept-shots.mjs` (thư mục chung cho ảnh câu hỏi).
4. Skill `references` (vẽ giữ và đổi, dựng trang thử cho điểm hành vi), skill `decide` (mở ảnh cạnh nhau).
5. `limits.json`, `releases.json`, quyết định mới, `wiki/log.md`, `wiki/index.md`.
6. Lượt thử đầu ở onehub-inventory, với phiên của repo ấy.

## Test plan

- Đơn vị: bản ghi thiếu ảnh, ảnh không có trên đĩa, điểm `behaviour` không `trial`, `no_trial` không lý do: mã 2, không ghi gì.
- Hàng chờ: câu hỏi có và không có hai khoá mới đều đọc được; lời đáp chép đúng ảnh.
- Lượt thử thật: thẻ câu hỏi trên tấm hồ sơ căn, chụp ở 360 và 1440, anh xem và đáp.

## Autonomy tier

Tier 1: máy viết và dựng sau lời duyệt, anh duyệt trên PR. Đổi hợp đồng của hàng chờ là lời anh.

## Open questions

Đã đáp ngày 2026-12-12: «Theo khuyến nghị» nhận câu 1 (duyệt, M1–M10), 2a và 3a.

1. **Duyệt đề bài 0036 với M1–M10?** Khuyến nghị: duyệt. Lý do: đúng điều anh chỉ ra và đã chọn trên bản thử, và dùng lại
   hai đường ảnh đã có. Sai khi: anh muốn ảnh chỉ trên tờ tham khảo, không trên tờ quyết.
2. **Ảnh màn của repo vào git thế nào?** (a, khuyến nghị) như 0034: chờ ở thư mục chung, chỉ ảnh lời đáp dùng vào
   `design/shots/`; (b) mọi ảnh vào git lúc hỏi. Lý do của (a): màn có thể vẽ dữ liệu thật, và đã có lệ ấy. Sai khi: anh
   duyệt ở máy khác bản sao đã vẽ (khi ấy ảnh không tới được, và câu hỏi đi bằng lời).
3. **Bản bấm được cho điểm nào?** (a, khuyến nghị) chỉ điểm tác tử khai là về hành vi; (b) mọi điểm được hỏi. Lý do của (a):
   ảnh đủ cho điểm về dáng, và trang thử tốn. Sai khi: anh thấy nhiều điểm khai «dáng» mà cần bấm mới hiểu.
