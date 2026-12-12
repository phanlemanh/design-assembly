---
type: decision
title: "Câu hỏi tham khảo mang ảnh nguồn, ảnh màn của repo và trang thử; lời đáp mang ảnh vào design/shots"
links:
  - wiki/charter.md
  - wiki/specs/0036-a-reference-question-is-chosen-by-sight.md
  - wiki/specs/0035-references-from-many-sources.md
  - wiki/specs/0034-taste-travels-as-a-picture.md
  - wiki/specs/0029-the-system-that-evolves.md
  - wiki/decisions/0195-the-reference-socket-gets-the-plugins-own-plug.md
sources:
  - plugins/design-assembly/scripts/reference-record.mjs
  - plugins/design-assembly/scripts/references.mjs
  - plugins/design-assembly/scripts/reference-pictures.mjs
  - plugins/design-assembly/scripts/decide.mjs
  - plugins/design-assembly/templates/tools/design-assembly/waiting.mjs
  - plugins/design-assembly/references/contract.md
  - plugins/design-assembly/references/limits.json
  - plugins/design-assembly/skills/references/SKILL.md
  - plugins/design-assembly/skills/decide/SKILL.md
  - plugins/design-assembly/tests/test-references.mjs
  - "chủ repo, 2026-12-12: «Theo khuyến nghị», đáp câu «Duyệt đề bài 0036 với ba câu theo khuyến nghị (1, 2a, 3a)?»"
---

# 0196 Câu hỏi tham khảo mang ảnh nguồn, ảnh màn của repo và trang thử; lời đáp mang ảnh vào design/shots

## Status

Accepted, 2026-12-12. Anh duyệt [đề bài 0036](../specs/0036-a-reference-question-is-chosen-by-sight.md) cùng ngày: «Theo
khuyến nghị», gồm M1–M10, ảnh màn của repo chỉ vào git khi lời đáp dùng (2a), và bản bấm được chỉ cho điểm về hành vi (3a).
Máy dựng trong PR của đề bài.

## Context

Câu hỏi mà lệnh `references` đưa lên hàng chờ chỉ có chữ. Anh phải mở tờ tham khảo mới thấy ảnh nguồn, và không thấy màn của
chính repo khi đổi. Như vậy là trái N9: chủ repo chọn bằng mắt, trên hình hay bản bấm được của chính repo. Bản thử thẻ câu hỏi
(ảnh Twenty, Midday cạnh tấm hồ sơ căn của onehub-inventory) cho anh thấy điều thiếu, và anh chọn thêm bản bấm được.

## Decision

1. **Điểm thành câu hỏi khai thêm bốn thứ** trong bản ghi `design/references/<loại>.json`:
   - `about` (`look` hay `behaviour`);
   - `recommends` (`keep` hay `change`);
   - `shots` (`keep`, `change`: tên ảnh);
   - `trial` (đường và tệp của trang thử) hay `no_trial`.

   `reference-record.mjs` từ chối bản ghi trong các trường hợp sau, không ghi gì:
   - mục cho thấy một màn ai cũng mở được (sản phẩm công khai, màn thư viện, khối của bộ linh kiện) mà thiếu ảnh;
   - thiếu ảnh màn như hôm nay, hay ảnh ấy không có ở thư mục chung;
   - có cả ảnh đổi lẫn `no_trial`, hay không có cả hai;
   - điểm về hành vi không có trang thử mà cũng không có lý do;
   - trang thử không là tệp của repo.

2. **Câu hỏi trên hàng chờ có ba khoá tuỳ chọn:** `pictures` (`sources`, `keep`, `change`, `recommends`), `trial` và
   `no_trial`. `waiting.mjs` đọc chúng qua `picturesProblem`. Dấu `filed` chỉ tính ba khoá ấy khi câu hỏi có chúng, nên dấu của mọi câu hỏi đã có giữ nguyên. Câu hỏi không có các khoá ấy vẫn đọc như trước. Repo có công cụ
   cũ hơn bị từ chối khi hỏi, kèm lời bảo nâng công cụ trước, vì cổng của nó sẽ đọc câu hỏi là hỏng.
3. **Ảnh màn của repo chờ ở thư mục chung của bản sao,** như ảnh của lời chấm (0034): `<git-common-dir>/design-assembly/shots/<mã
câu hỏi>/`. Khi anh đáp, `decide` chép nhóm ảnh mà lời đáp chọn vào `design/shots/<mã câu hỏi>/`, rồi bỏ thư mục chung:
   - «giữ» lấy nhóm được khuyến nghị;
   - «bác» lấy nhóm kia;
   - lời của anh lấy cả hai nhóm.

   Ảnh nguồn công khai vào git ở `design/references/<loại>/` như 0035.

4. **Trang thử bị gỡ** khi lời đáp giữ màn như hôm nay và không câu hỏi nào khác còn dùng nó. Lời đáp lấy phương án đổi thì
   trang thử ở lại làm nền cho việc sửa màn.
5. **Vẽ và dựng là việc của tác tử, theo skill `references`.** Hai nhóm ảnh vẽ như lệnh soát màn vẽ, trên màn của repo; trang
   thử dựng bằng linh kiện của repo dưới đường `proto` của nó. Script không vẽ, không dựng trang, không chạy máy chủ, không gửi
   gì ra ngoài.
6. **Giới hạn:** `reference-question-has-no-picture` đóng; mở dòng `reference-pictures-not-drawn-by-the-command` (lệnh chỉ
   kiểm ảnh có tên và có trên đĩa, không kiểm ảnh cho thấy đúng màn và đúng thay đổi, chưa đo).

## Consequences

- Plugin 0.142.0. Hợp đồng của hàng chờ đổi bậc nhỏ: thêm khoá tuỳ chọn. Mọi repo dùng plugin phải nâng công cụ trước khi hỏi
  câu hỏi tham khảo.
- Tờ quyết in ảnh và trang thử dưới câu hỏi. Skill `decide` mở ảnh cạnh nhau, khuyến nghị đứng trước, và nói cách mở trang
  thử.
- Lượt thử đầu là tấm hồ sơ căn của onehub-inventory (tiêu chí 8 của đề bài), với phiên của repo ấy, sau khi PR 343 và PR này
  được gộp và công cụ ở đó được nâng.
