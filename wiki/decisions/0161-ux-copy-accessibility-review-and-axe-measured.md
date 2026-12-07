---
type: decision
title: "ux-copy, accessibility-review và axe được đo ở ba ổ, trên một bản sao có cài chỗ phạm"
links:
  - wiki/specs/0008-capabilities-sockets-and-plugs.md
  - wiki/decisions/0073-the-review-socket-plugs-an-outside-eye.md
  - wiki/decisions/0109-mobbin-measured-at-the-reference-socket.md
  - wiki/decisions/0149-contrast-in-both-schemes-and-under-the-pointer.md
  - docs/trials/ux-copy-accessibility-review-and-axe-measured.md
sources:
  - docs/trials/ux-copy-accessibility-review-and-axe-measured.md
  - plugins/design-assembly/references/plugs/ux-copy.json
  - plugins/design-assembly/references/plugs/accessibility-review.json
  - plugins/design-assembly/references/plugs/axe.json
  - plugins/design-assembly/references/limits.json
  - "chủ repo, 2026-12-02, gõ ở phiên: «đo thử ba phích cắm đó»"
---

# 0161 ux-copy, accessibility-review và axe được đo ở ba ổ, trên một bản sao có cài chỗ phạm

## Status

Accepted, 2026-12-02. Việc ngoài kế hoạch, theo lời chủ repo «đo thử ba phích cắm đó». Phiên đo tự chọn `beats_plugin`
cho từng ổ theo luật của 0109, khai ở đây, và chủ repo đổi được ở câu hỏi mà bước chọn phích sẽ đưa.

Vào main ngày 2026-12-07, ngoài kế hoạch, như bước 1 của đề bài 0032 (phích đã chọn chạy trong vòng, PR 311): lượt
đo nằm ở một nhánh chưa gộp từ ngày đo. Số đo giữ nguyên.
Cùng ngày, chủ repo gọi tên `ux-copy` ở ổ chữ: [0188](0188-the-owner-names-ux-copy-at-the-content-socket.md).

## Context

Ba phích ngoài có tệp trong `references/plugs/` từ ngày 2026-11-29 nhưng chưa đo:

- `ux-copy` ở ổ `content`;
- `accessibility-review` ở ổ `accessibility-report`;
- `axe` ở ổ `design-review` và ổ `accessibility-report`.

Hai ổ `content` và `accessibility-report` không có phích của plugin. Theo 0109, phích ngoài ở đó thắng khi nó giữ quyết
định tốt hơn plugin như hiện có, hoặc làm người dùng đoán ít hơn.

Lượt đo cài mười chỗ phạm vào màn mẫu trên một bản sao bỏ đi: năm về trợ năng, năm về chữ. Rồi máy đo (`review`, `axe`),
và hai tác tử mới không biết chỗ phạm đọc ảnh qua hai skill. Số đo:
[docs/trials/ux-copy-accessibility-review-and-axe-measured.md](../../docs/trials/ux-copy-accessibility-review-and-axe-measured.md).

## Decision

1. **`ux-copy` ở ổ `content`: `beats_plugin: false`, như `design-critique` ở 0073.**
   - Nó thấy cả năm chỗ phạm về chữ, mà mọi lệnh khác đều để lọt.
   - Khi được đòi, nó viết được bảng thuật ngữ, thứ ổ cần.
   - Nó không giữ được gì: skill không tự cho bảng thuật ngữ trong dạng đầu ra của nó, và không phép kiểm nào đọc bảng
     ấy, nên luật máy của ổ vẫn không ai giữ (`capability-content-has-no-plug` vẫn mở).
   - Nó cũng không làm người dùng đoán ít hơn: 14 chỗ nó tự quyết là 14 câu cho chủ repo khi kết quả vào sổ.
   - Ghi `true` còn kéo theo một việc lớn hơn lượt đo: lệnh `init` sẽ khai plugin `design` bên ngoài như khuyến nghị cho
     mọi repo (`recommendedPlugs`). Phiên đo không tự quyết điều ấy.
2. **`accessibility-review` ở ổ `accessibility-report`: `beats_plugin: false`.**
   - Nó thấy nhiều nhất, 7 trên 10 chỗ phạm, và ba lỗi thật của ứng dụng mẫu.
   - Ổ cần một bản báo cáo tuân thủ, và bảng tiêu chí của nó không dùng làm báo cáo được:
     - tiêu chí không áp dụng bị ghi «đạt»;
     - chỗ phạm 3.3.2 bị ghi «đạt»;
     - 2.5.5 (mức AAA) bị liệt vào AA;
     - thang nặng nhẹ do mắt tự đặt.
   - Mỗi lượt tốn khoảng 195 nghìn token, và để mắt tự quyết 21 chỗ.
3. **`axe` ở ổ `accessibility-report`: `beats_plugin: true`.**
   - Mỗi luật của nó mang thẻ tiêu chí; 69 luật phủ 23 trên 50 tiêu chí WCAG 2.1 A và AA.
   - Lời báo lặp lại được, không tốn token. Nó thấy 3 trên 5 chỗ phạm trợ năng.
   - Một bản báo cáo dựng từ nó nêu được, cho mỗi tiêu chí, luật nào đo nó hay «máy không đo»: đúng luật của ổ.
   - Bản báo cáo ấy chưa được dựng (`audit-document-without-accessibility-chapter` vẫn mở).
4. **`axe` ở ổ `design-review`: `beats_plugin: false`.**
   - Trên màn có chỗ phạm, nó thấy 3, còn `review` thấy 1.
   - Nhưng ở kho có sàn, phép kiểm sàn đã chạy chính `axe` ở cổng. Ba điều ấy vì vậy đỏ trước khi tới bước soát.
   - Lời báo của nó không có ảnh, vị trí hay điều nó dựa vào, thứ ổ soát cần.
   - Ở một repo không có sàn, kết quả có thể khác; lượt này không đo.
5. **Theo luật chọn của 0008, không ổ nào đổi phích mặc định.** Mỗi ổ có phích đã đo và sẵn có sẽ được hỏi ở bước chọn
   phích, với khuyến nghị theo dòng `beats_plugin` trên.

## Consequences

- Ba tệp phích có trường `measured` trỏ về 0161. Một bài kiểm của `plugs` đổi theo số ổ có phích ngoài đã đo.
- Hai dòng giới hạn mới:
  - `review-merges-a-place-across-states`: `review` gộp hai chữ khác nhau ở cùng một chỗ của hai trạng thái thành một
    phát hiện, và chỉ nêu chữ đầu;
  - `review-text-under-another-box-unseen`: chữ bị một hộp khác đè lên, như cột dính ở 320 điểm ảnh, không được đo.
- Bốn lỗi thật của ứng dụng mẫu chưa vào `design/escapes.md`: cột «Tình trạng» bị che ở 320, tiêu đề trang
  «design-assembly», nhãn tiếng Anh của vùng thông báo, kết quả «không tìm thấy» ngoài vùng đọc to. Sổ ấy chỉ nhận dòng đã
  đóng bằng phép kiểm, dòng sổ quyết định hay lời chủ repo, nên đó là câu cho chủ repo.
- Không đổi script hay mẫu của plugin, nên không lên bản.
- Kế hoạch không đổi. Mục 22.2 lùi đúng một lượt đo.
