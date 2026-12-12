---
type: spec
title: "Lệnh soát màn tới màn như người tới: ngăn mở trên màn khác, và màn sau đăng nhập"
status: approved
tier: 1
links:
  - wiki/charter.md
  - wiki/specs/0036-a-reference-question-is-chosen-by-sight.md
  - wiki/decisions/0196-a-reference-question-carries-its-pictures.md
sources:
  - plugins/design-assembly/scripts/review-shots.mjs
  - plugins/design-assembly/scripts/stage.mjs
  - plugins/design-assembly/templates/tools/design-assembly/patterns.mjs
  - plugins/design-assembly/references/limits.json
  - "lượt thử thật đầu của references ở onehub-inventory, 2026-12-12: tấm hồ sơ căn mở bằng `?record=` trên `/inventory` không vẽ được bằng review"
  - "chủ repo, 2026-12-12: «Sửa ngay», đáp câu sửa bốn chỗ hở ngay hay để sau; chỗ hở 1 «viết đề bài ngắn trước»"
  - "chủ repo, 2026-12-12: «Theo khuyến nghị», đáp câu «Duyệt đề bài 0037 với ba câu theo khuyến nghị (1, 2a, 3a)?»"
---

# 0037 Lệnh soát màn tới màn như người tới: ngăn mở trên màn khác, và màn sau đăng nhập

Máy viết ngày 2026-12-12, theo lời chủ repo cùng ngày («Sửa ngay»; chỗ hở 1 viết đề bài ngắn trước). **Chủ repo duyệt cùng ngày: «Theo khuyến nghị»**, đáp câu «Duyệt đề bài 0037 với ba câu theo khuyến nghị (1, 2a, 3a)?»: M1–M6, đăng nhập bằng tệp phiên do bài kiểm của repo tạo (2a), cách tới ở `design/reach.json` (3a). Dựng trong cùng PR 345: plugin 0.143.0, [quyết định 0197](../decisions/0197-review-reaches-a-screen-through-reach-json-and-a-session.md); còn lượt thử ở onehub-inventory (tiêu chí 6).
Ngoài kế hoạch, như 0035 và 0036; làm mục 30.1 chậm thêm một PR.

## Intent

### Điều đã thấy

- **`review` chỉ tới được trạng thái khi repo có danh sách màn của bộ khung** (`src/screens.ts`): ở đó mỗi trạng thái nói cách
  tới (`scenario`, bấm nút, điền ô). Repo không có tệp ấy thì `review` chỉ vẽ màn lúc mới mở ở đường của nó. Giới hạn
  `review-states-need-the-screen-list`.
- **`review` mở màn khi chưa ai đăng nhập.** Màn cần đăng nhập thì nó vẽ trang đăng nhập dưới tên màn. Giới hạn
  `review-draws-the-sign-in-page-under-the-screens-name`.
- **Lượt thử đầu của `references` ở onehub-inventory vấp cả hai:** tấm hồ sơ căn là các trạng thái `ho-so-*` của màn
  `inventory`, mở bằng `?record=` trên `/inventory`, sau đăng nhập; repo không có `src/screens.ts`. Tác tử phải vẽ bằng
  Playwright của repo. Đề bài 0036 muốn ảnh vẽ «như lệnh soát màn vẽ», để anh duyệt đúng màn sẽ dựng.
- **Repo đã biết cách tới:** bài kiểm trình duyệt của onehub đăng nhập bằng tài khoản thử của bộ dữ liệu mẫu và có hàm giúp
  mở một căn (`tests/e2e/support/mo-can.ts`).

### Muốn gì

`review` vẽ được mọi trạng thái mà một người tới được: ngăn mở bằng một đường có tham số trên màn khác, và màn sau đăng nhập.
Không cần repo dùng bộ khung, và plugin không bao giờ cầm mật khẩu.

## Điều máy chọn

Anh gạch được mỗi điều khi duyệt. M2 và M3 có câu hỏi riêng ở cuối.

- **M1. Một tệp nói cách tới, của repo:** `design/reach.json`. Mỗi màn (theo `id` của sổ màn), mỗi trạng thái có:
  - `path`: đường có tham số, như `/inventory?record=<mã căn của bộ dữ liệu mẫu>`;
  - `steps`: bấm nút theo tên, điền ô theo nhãn, đúng từ vựng `stage.mjs` đã có;
  - `shows`: chữ cho biết trạng thái đã hiện.

  Repo có `src/screens.ts` thì tệp ấy vẫn đi trước; `reach.json` chỉ lấp chỗ nó không nói.

- **M2. Đăng nhập bằng phiên mà bài kiểm của repo tạo, không bằng mật khẩu.** `reach.json` khai `session`: đường tới một tệp
  trạng thái phiên (storage state của Playwright) do bước chuẩn bị trong bài kiểm của repo ghi ra. `review` nạp tệp ấy vào
  trình duyệt trước khi mở màn. `review` từ chối tệp mà git theo dõi, và không tự tạo, không đọc mật khẩu.
- **M3. Vẽ sai chỗ thì nói, không đặt tên sai.** Trạng thái có `shows` mà chữ không hiện thì không vẽ, và câu trả lời nói lý
  do. Trang mở ra là trang đăng nhập thì `review` nói «phiên hết hạn hay thiếu», không đặt ảnh dưới tên màn.
- **M4. Skill `references` dùng lại đường này:** khi màn có cách tới, ảnh «giữ» và «đổi» vẽ bằng `review --states --out`.
  Cách đi vòng bằng bài kiểm của repo (0.142.1) chỉ còn cho chỗ `reach.json` chưa nói.
- **M5. Giới hạn:** hai dòng `review-states-need-the-screen-list` và `review-draws-the-sign-in-page-under-the-screens-name`
  đóng khi lượt thử ở onehub vẽ được tấm hồ sơ căn bằng `review`.
- **M6.** Plugin lên bậc nhỏ: thêm một tệp tuỳ chọn, không đổi sổ nào.

## Charter fit

- **N9 (chủ repo chọn bằng mắt):** ảnh câu hỏi tham khảo và lời chấm vẽ đúng màn của repo, kể cả màn sau đăng nhập.
- **G1, K2:** màn được soát đúng trạng thái người dùng thấy, nên điều anh duyệt là điều sẽ dựng.
- **N5 (nhận trước):** dùng lại cách tới mà bài kiểm của repo đã có (phiên, dữ liệu mẫu), không bắt repo dùng bộ khung.
- **N6 (ghép trước):** trình duyệt, máy chủ và phiên đều của repo; plugin chỉ đọc.
- **Căng, nói thẳng:** (1) `reach.json` là một tệp nữa người phải viết; repo không viết thì mọi thứ như hôm nay. (2) Tệp
  phiên là bí mật cục bộ: nó không bao giờ vào git, và ảnh chỉ vẽ được ở máy có nó.

## Acceptance criteria

1. Một repo không có `src/screens.ts`, có `reach.json` khai một trạng thái mở bằng `?record=`: `review --states` vẽ trạng thái
   ấy, ở mọi bề rộng khai, sáng và tối.
2. `session` khai một tệp phiên có trên đĩa và git không theo dõi: màn sau đăng nhập được vẽ. Tệp git theo dõi: từ chối, mã 2,
   không vẽ gì.
3. Phiên thiếu hay hết hạn mà trang mở ra là trang đăng nhập: câu trả lời nói vậy, không có ảnh dưới tên màn.
4. Repo có `src/screens.ts`: kết quả như hôm nay.
5. Lệnh không đọc mật khẩu, không ghi tệp phiên, không gửi gì ra ngoài.
6. Lượt thử ở onehub-inventory: tấm hồ sơ căn (`ho-so-dang-tai`, `ho-so-khe-da-dien`) vẽ được bằng `review`.

## Domain impact

Không đổi `ontology/`. Thêm một tệp tuỳ chọn của repo (`design/reach.json`), mô tả ở `contract.md`; không đổi sổ nào.

## Plan

1. Bài kiểm đỏ: một ứng dụng mẫu có ngăn mở bằng tham số và một trang cần phiên.
2. `review-shots.mjs`, `stage.mjs`: đọc `reach.json`, nạp phiên, nhận ra trang đăng nhập.
3. Skill `review`, skill `references`, `contract.md`, `limits.json`, quyết định mới, plugin.
4. Lượt thử ở onehub-inventory với phiên của repo ấy (bước chuẩn bị phiên là việc của repo ấy).

## Test plan

- Đơn vị: `reach.json` hỏng, đường không bắt đầu bằng `/`, tệp phiên git theo dõi, tệp phiên không có.
- Tích hợp: ứng dụng mẫu của bài kiểm `review`, có và không có `src/screens.ts`.
- Lượt thử thật ở onehub-inventory.

## Autonomy tier

Tier 1: máy viết và dựng sau lời duyệt, anh duyệt trên PR.

## Open questions

Đã đáp ngày 2026-12-12: «Theo khuyến nghị» nhận câu 1 (duyệt, M1–M6), 2a và 3a.

1. **Duyệt đề bài 0037 với M1–M6?** Khuyến nghị: duyệt. Lý do: sửa đúng chỗ lượt thử vấp, và dùng lại cách tới của chính repo.
   Sai khi: anh muốn repo chuyển sang danh sách màn của bộ khung thay vì một tệp mới.
2. **Đăng nhập bằng gì?**
   - (a, khuyến nghị) Tệp phiên mà bài kiểm của repo tạo. Plugin không cầm mật khẩu; repo thêm một bước chuẩn bị phiên.
   - (b) `review` tự đăng nhập bằng tài khoản thử mà repo khai (tên biến môi trường), ở máy chủ dev cục bộ.
   - (c) Không đăng nhập: màn sau đăng nhập vẫn vẽ bằng bài kiểm của repo như 0.142.1.

   Lý do của (a): không chỗ nào của plugin chạm mật khẩu. Sai khi: repo không muốn thêm bước chuẩn bị phiên.

3. **Cách tới nằm ở đâu?**
   - (a, khuyến nghị) Một tệp riêng `design/reach.json`.
   - (b) Trong sổ màn (`design/screens.yaml`), cạnh tên trạng thái.

   Lý do của (a): không đổi hợp đồng của sổ màn. Sai khi: anh muốn mọi điều về một màn nằm một chỗ.
