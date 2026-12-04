---
type: spec
title: Giao kèo với người dựng — mọi điều đã chọn tới tay mọi loại người dựng, và người dựng làm theo
status: approved
tier: 1
links:
  - wiki/charter.md
  - wiki/specs/0025-the-design-system-release-in-seven-parts.md
  - wiki/specs/0024-decide-and-declare-and-learn-from-verdicts.md
  - docs/trials/stage-26-capability-review.md
  - docs/trials/stage-26-4-baseline-sheet.md
  - docs/plan/plan.json
sources:
  - docs/scoreboard/runs/2026-12-03-baseline.json
  - docs/trials/setup-journey-simulated.md
  - "người soát độc lập của lượt đo mốc: ~/dev/scoreboard-notes/2026-12-03-baseline/review.md (ngoài kho, chỉ đọc)"
  - plugins/design-assembly/scripts/apply.mjs
  - plugins/design-assembly/scripts/brief-readers.mjs
  - plugins/design-assembly/scripts/intake.mjs
  - plugins/design-assembly/scripts/adopt.mjs
  - plugins/design-assembly/templates/tools/design-assembly/owner-calls.mjs
  - plugins/design-assembly/templates/tools/design-assembly/structure-rules.mjs
  - plugins/design-assembly/references/checks.md
  - plugins/design-assembly/references/capabilities.json
  - plugins/design-assembly/references/limits.json
  - "chủ repo, 2026-12-04: đáp tờ docs/trials/stage-26-5-spec-sheet.md bằng hai tờ bấm: «Phủ từ phải (Recommended)», «Có, vào sổ hết (Recommended)», «Bốn thứ gu (Recommended)», «Một chỗ ở gốc repo (Recommended)», «Bỏ cả câu ấy (Recommended)», «Giữ cả năm (Recommended)» — tức 1a đến 5a và năm điều máy chọn"
---

# 0027 Giao kèo với người dựng

Máy viết ngày 2026-12-04 cho mục 26.5 (đề bài thứ hai trong bốn). Chờ chủ repo duyệt.

## Intent

Đường hướng nói một quyết định chỉ được coi là giữ khi nó tới tay người dựng (nguyên tắc «điều đã quyết thì tuân thủ
tuyệt đối», N2). Lượt đo mốc ngày 2026-12-03 cho thấy chỗ hở nằm đúng ở đó: sổ có, người dựng không nhận được hay không
làm theo, và cổng vẫn xanh. Năm chỗ, mỗi chỗ có bằng chứng:

1. **Phích đã chọn không tới người dựng.** Trang luật (`.claude/rules/design-assembly.md`) và tờ đề bài dựng màn
   (`brief`) không đọc dòng phích của sổ quyết định (`plug-<ổ>`). Người dựng không được nhắc bằng lời thì không gọi skill
   anh đã chọn (đề xuất D7 của hành trình thiết lập mô phỏng, đề bài 0028 trao sang; mục gác lại 15, giới hạn `screen-build-plug-reached-only-when-told`; năng lực 11, 13, 14, 16 của bảng rà).
2. **Trang luật tự nói hai cách về việc hỏi.** Đoạn đầu bảo người dựng hỏi trước mọi ô còn mở và «mọi lựa chọn khác … vẫn
   là của chủ repo, hỏi từng câu» (`apply.mjs`, dòng 1808 và 1827); đoạn sau bảo điều dễ đổi lại thì tự chọn rồi khai.
   Lệnh nhận khối (`intake`) thì luôn xếp câu cho chủ repo, ghi «không khó hoàn tác» ngay trong câu. Hai câu sai của lượt
   đo mốc đến từ đây: hỏi khối nào cho khung ứng dụng, và hỏi khối nào của @reui cho tấm hồ sơ khi anh đã nói @reui.
3. **Lời của anh vào sổ mà không thành bản dựng.** Lời «detail sheet xuống hiện bên phải» được ghi thành dòng sổ cấu
   trúc «xem bất kỳ bản ghi nào: tấm» (`*`/`view`, `surface: panel`). Tờ đề bài chỉ in ba chữ «surface panel», không nói
   tấm dựng ra sao và repo có linh kiện nào cho nó. Phép kiểm trình duyệt chỉ bấm nút của việc có hành động (tạo, sửa,
   gắn), không bấm một dòng để mở hồ sơ. Cả tám bản dựng của ca a và b mở hộp phủ lên danh sách; ở bốn bản có plugin,
   cổng vẫn xanh.
4. **Linh kiện bản dựng tự viết không vào sổ.** Cổng chỉ đếm linh kiện của thư viện mà sổ linh kiện thiếu; linh kiện viết
   trong thư mục của màn «là phần riêng của màn» và không bị đếm (`owner-calls.mjs`, hàm `unregistered`). Đây là phần
   lớn của độ lệch 3 đến 7 mỗi màn; hai màn cùng một nhu cầu có hai linh kiện khác nhau (`CustomerSheet`, `OrderSheet`).
5. **Người dựng mở phiên ở chỗ trang luật không có.** Trên CRM, `adopt` từ chối gốc của monorepo và đặt sổ cùng trang
   luật dưới `packages/ui/` (bản sao có plugin của ca c: `packages/ui/.claude/rules/design-assembly.md`, gốc không có trang
   nào). Claude Code mở ở gốc để dựng màn trong `apps/` không tự nạp trang ấy. Trục «người dựng có vòng delivery-loop» chưa
   được phủ ở lượt đo mốc (ca c và d chạy với vòng tắt).

Đề bài này dựng **một cơ chế chung cho mọi người dựng**, không theo từng công cụ: một nguồn, một lối, một phép kiểm.

- **Một nguồn:** điều đã chọn chỉ sống trong sổ (sổ quyết định cả dòng phích, sổ cấu trúc, sổ linh kiện và sổ nhận khối).
- **Một lối:** trang luật ở nơi người dựng mở phiên, và tờ đề bài dựng màn (`brief --json`) mang đủ những gì sổ nói cho
  màn ấy. Claude Code một mình và lượt không người (`claude -p`) nạp trang luật; một vòng như delivery-loop gọi tờ đề bài
  và trao nó cho người dựng của vòng. Không lối riêng cho công cụ nào.
- **Một phép kiểm:** chỗ nào người dựng có thể không làm theo mà đo được, cổng đỏ: bề mặt dòng sổ nói, linh kiện chưa vào
  sổ, phích đã chọn mà màn không khai là đã dùng hay vì sao không.

## Năm chỗ sửa

| Chỗ                       | Đổi gì                                                                                                                                                                                                                                                                                                                                 | Chạm                                                            |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| Phích tới người dựng      | Trang luật ghi «ở ổ X dùng skill Y» cho mỗi phích ngoài đã chọn ở một ổ người dựng gặp (dựng màn, lời, soát thiết kế, báo cáo trợ năng). Ô «luật» của tờ đề bài liệt kê các dòng phích ấy. Màn khai đã dùng phích (một điều ở danh sách đã khai, chỗ dựa là dòng phích) hay vì sao không; thiếu thì cổng đỏ. Không thêm ô thứ mười bốn | `apply.mjs`, `brief-readers.mjs`, `owner-calls.mjs`             |
| Một luật hỏi              | Trang luật nói luật hỏi một lần: chỉ hỏi trước điều khó hoàn tác theo danh sách đóng đã duyệt ở đề bài 0024, hay khi hai nguồn đã quyết nói hai cách; mọi điều khác tự chọn rồi khai. Bỏ hai đoạn trái luật. `intake` chọn ứng viên đứng đầu của nấc thang (nguồn anh đã nêu tên đứng trước mọi nguồn khác) rồi khai, không xếp câu    | `apply.mjs`, `intake.mjs`, `skills/intake`, `capabilities.json` |
| Bề mặt thành bản dựng     | Ô «cách bày» của tờ đề bài nói bề mặt bằng lời dựng (tấm: đứng cạnh danh sách, danh sách vẫn bấm được, không phủ mờ, không chặn; hộp: phủ và chặn) và nêu linh kiện repo giữ cho nó khi có. Phép kiểm trình duyệt bấm dòng đầu của danh sách cho việc «xem» và đọc cái mở ra                                                           | `brief-readers.mjs`, `structure-rules.mjs`, `checks.md`         |
| Linh kiện tự viết vào sổ  | Linh kiện bản dựng viết cho một nhu cầu vào thư viện và sổ (bậc ba của nấc thang, làm tay, có lý do), nên màn sau cùng nhu cầu dùng lại nó. Cổng đếm linh kiện mà nhánh viết, một màn dùng, sổ không có, và nói tên linh kiện sẵn có cho cùng nhu cầu khi có                                                                           | `owner-calls.mjs`, `apply.mjs`, `skills/brief`                  |
| Trang luật ở nơi mở phiên | Trang luật nằm ở gốc git, nơi người dựng mở phiên, cạnh sổ. Sổ nằm ở đâu là câu 1 của đề bài khung nền (0026): theo khuyến nghị một `design/` ở gốc thì trang luật đi cùng nó; nếu anh giữ sổ trong gói thì trang luật cũng được viết ở gốc, nêu đường tới sổ                                                                          | `adopt.mjs`, `apply.mjs`                                        |

### Điều máy tự chọn và khai

Dễ đổi lại, nên không hỏi; chủ repo gạch được trên tờ duyệt đề bài.

- Dòng phích đi vào ô «luật» đã có, không thêm ô: «mười ba ô» giữ nguyên ở mọi trang và mọi repo đã cài.
- Việc «đã dùng phích» khai bằng loại `rules` đã có của danh sách đã khai, chỗ dựa là `decision:plug-<ổ>`; không đổi hình
  tệp chờ.
- Phích của chính plugin hay ổ trống không sinh dòng nào ở trang luật và không đòi khai.
- Khối `intake` tự chọn ghi `approved_by` là người dựng kèm tên danh sách đã khai của màn; hình sổ nhận khối không đổi.
- Trang luật ở gốc là một tệp thêm, không dời sổ.

## Charter fit

- **Điều đã quyết thì tuân thủ tuyệt đối (N2), mục tiêu ba (G3):** cả năm chỗ là một câu thử của nguyên tắc này: «Claude
  Code lúc dựng có đọc được quyết định này không?». Dòng «đã vi phạm» của N2 (phích nằm trong sổ mà trang luật không đọc)
  là chỗ sửa đầu tiên.
- **Người quyết, máy kiểm (N1), mục tiêu hai (G2):** bỏ câu hỏi dễ đổi lại khỏi trang luật và khỏi `intake`; quyền hỏi
  trước chỉ ở hai chỗ mục Authority nêu.
- **Gu học được (N4):** dòng «đã vi phạm» của N4 là lời «detail sheet hiện bên phải»; lời ấy đã thành dòng sổ, đề bài
  này làm cho dòng sổ thành bản dựng và cổng giữ nó.
- **Ghép trước (N6):** phích ngoài là người soạn hay đôi mắt; plugin giữ bằng sổ (dòng phích) và cổng (khai đã dùng).
- **Nhận trước (N5):** trên monorepo không dời sổ của repo; chỉ thêm trang luật ở chỗ người dựng mở phiên.
- **Lệnh kiểm là phương tiện (N3):** chỉ thêm phép kiểm ở ba chỗ lượt đo mốc thấy lệch thật (bề mặt, linh kiện, phích).
- **Chọn bằng mắt (N9):** câu hỏi 1 được hỏi bằng ba hình vẽ trên màn của repo, không bằng chữ.
- **Bảy phần của «Bản design system» (đề bài 0025):** đề bài này lấp phần «giao kèo với người dựng» (P5) và chỗ hở
  «phích đã chọn mà trang luật không đọc»; phần «cổng kiểm» (P6) nhận ba phép kiểm mới.
- **Không thêm skill, phích hay lệnh nào:** mọi việc đổi trang luật, tờ đề bài, cổng và `intake` đã có.

## Acceptance criteria

Mỗi tiêu chí kiểm được bằng một lệnh (bài kiểm ở mục Test plan) hay bằng lượt đo lại của mục 26.6 trên năm ca.

1. Repo có dòng `plug-<ổ>` chọn một phích ngoài ở ổ dựng màn, lời, soát thiết kế hay báo cáo trợ năng: trang luật có
   đúng một dòng cho mỗi phích ấy, nêu ổ, skill và lúc gọi. Repo chỉ có phích của plugin hay ổ trống: không dòng nào.
2. `brief <màn> --json`: ô «luật» liệt kê các dòng phích ở tiêu chí 1, mỗi dòng một câu và chỗ của nó trong sổ.
3. Nhánh thêm hay đổi một màn, repo đã chọn một phích ngoài ở ổ dựng màn, mà danh sách đã khai của màn không có điều nào
   dựa vào dòng phích ấy: cổng đỏ, nêu màn và phích. Có điều ấy (đã dùng, hay vì sao không): xanh.
4. Trang luật không còn câu nào bảo hỏi một lựa chọn dễ đổi lại; luật hỏi được nói đúng một lần, kèm danh sách đóng.
5. `intake` cho một nhu cầu có ứng viên: ghi khối đứng đầu nấc thang vào sổ nhận khối, nguồn anh đã ghim đứng trước,
   không ghi tệp nào dưới `design/waiting/`, kết thúc với 0. Chỉ làm tay khi không có ứng viên, có lý do.
6. Ô «cách bày» của tờ đề bài, cho một cặp bản ghi và việc mà dòng sổ quyết là tấm hay hộp: nói bề mặt bằng lời dựng như
   bảng trên, và nêu linh kiện repo giữ cho nó (như `WithRecord`) khi có.
7. Phép kiểm trình duyệt, với dòng sổ của việc «xem» nói tấm hay hộp: mở màn danh sách, bấm dòng đầu, và đỏ khi cái mở
   ra là hộp mà dòng nói tấm, hay ngược lại. Màn không có dòng nào để bấm: nói bên cạnh, không đỏ.
8. Nhánh viết một tệp ngoài thư viện, xuất một linh kiện mà một màn dùng, sổ linh kiện không có: cổng đỏ, nêu tệp, tên,
   và linh kiện sẵn có cho cùng nhu cầu nếu có. Linh kiện đã vào thư viện và sổ: xanh.
9. Trên một monorepo, sau `adopt`: có trang luật ở gốc git. Theo khuyến nghị của đề bài 0026 (một `design/` ở gốc), trang
   ấy nằm cạnh sổ ở gốc; nếu anh giữ sổ trong gói, trang ở gốc nêu đường tới sổ của gói.
10. Lượt đo lại của 26.6, nhánh có plugin: câu sai là 0 ở mọi màn; độ lệch là 0 ở mọi màn đo được của ca a, b, d (ca c
    khi bộ đếm đọc được monorepo); mỗi màn của ca có phích ngoài đã chọn khai đã dùng nó; tổng lời chủ repo phải nói
    không hơn nhánh không plugin.

## Domain impact

Không đổi `ontology/`: «người dựng», «phích», «ổ» là khái niệm của plugin, giữ ở `references/contract.md` và
`references/capabilities.json`. Không thêm sổ, không đổi hình sổ nào. Đổi lời (cần chủ repo xem cùng lúc duyệt đề bài):

- `capabilities.json`, năng lực `components`: người quyết từ chủ repo sang máy, câu «khối nào repo nhận» thành điều khai;
  `skills/intake/SKILL.md` bỏ câu «mọi lựa chọn là của chủ repo».
- `references/checks.md`: thêm ba phép kiểm (khai đã dùng phích, linh kiện nhánh viết, bề mặt của việc «xem»).
- `references/limits.json`: đóng `screen-build-plug-reached-only-when-told` và `plugs-fallback-read-by-the-review-route-only`
  khi tiêu chí 1 đến 3 xanh.

## Plan

Mục 26.6 dựng bốn đề bài theo thứ tự 0026 (khung nền) → 0027 (đề bài này) → 0028 (một ngồi) → 0029 (hệ sống), mỗi đề
bài một PR; PR này đi sau PR của 0026 vì trang luật và ô «cách bày» đọc khuôn và chỗ đặt sổ mà 0026 dựng. Ước tổng khoảng
650 nghìn token.

1. Bài kiểm đỏ của mục Test plan, chạy đỏ trên 0.118.0, ghi lượt đỏ vào `docs/trials/` (khoảng 60 nghìn).
2. Trang luật: một luật hỏi, dòng phích, bước «linh kiện mới vào thư viện và sổ», trang ở gốc monorepo (khoảng 130 nghìn).
3. Tờ đề bài: dòng phích ở ô «luật», lời dựng của bề mặt và linh kiện ở ô «cách bày» (khoảng 110 nghìn).
4. Cổng: khai đã dùng phích, linh kiện nhánh viết, bấm dòng cho việc «xem» (khoảng 200 nghìn).
5. `intake` chọn rồi khai; sửa các bài kiểm cũ đòi nó xếp câu (khoảng 100 nghìn).
6. Lời của contract, checks, capabilities, limits; ghi chú phát hành; `make check` xanh (khoảng 50 nghìn).

Theo lời đáp câu 1: đổi dòng sổ cấu trúc của sàn mẫu (ca a, b) trước lượt đo lại, nếu anh chọn khác cách đọc hôm nay.

## Test plan

Mỗi bài kiểm dưới đây chạy đỏ trên plugin 0.118.0 trước khi có mã, rồi xanh ở cùng PR.

| Bài kiểm (dưới `plugins/design-assembly/tests/`) | Khẳng định                                                                                                                                                                                                                         | Vì sao đỏ hôm nay                                                                                                    |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `test-builder-reach.mjs` (mới)                   | `rulesPage` của repo có dòng `plug-screen-build` chọn một skill ngoài có một dòng nêu ổ và skill; repo không có dòng ấy thì không (tiêu chí 1)                                                                                     | `apply.mjs` không đọc dòng `plug-` nào                                                                               |
| `test-builder-reach.mjs`                         | `brief --json`, ô «luật», liệt kê dòng phích ấy (tiêu chí 2)                                                                                                                                                                       | `brief-readers.mjs` không đọc dòng `plug-` nào                                                                       |
| `test-builder-reach.mjs`                         | `rulesPage`, sau khi gộp mọi khoảng trắng và xuống dòng thành một dấu cách, không khớp `/is still the owner's, and is asked one question each/` hay `/ask it before you choose alone/`, và nêu danh sách đóng một lần (tiêu chí 4) | hai câu ấy ở `apply.mjs`, dòng 1808 và 1827–1828; câu sau bị chẻ qua hai dòng, nên phép «không chứa» thô sẽ xanh giả |
| `test-builder-reach.mjs`                         | `adopt` trên một monorepo mẫu viết `.claude/rules/design-assembly.md` ở gốc git, và trang ấy nêu đúng thư mục sổ mà đề bài 0026 chọn (gốc, hay gói nếu anh chọn thế) (tiêu chí 9)                                                  | `adopt` chỉ viết trong gói (thấy ở bản sao có plugin của ca c)                                                       |
| `test-choose-and-declare.mjs`                    | nhánh thêm một màn, sổ chọn skill ngoài ở ổ dựng màn, danh sách đã khai không dựa vào `decision:plug-screen-build`: dòng cổng đỏ (tiêu chí 3)                                                                                      | không phép kiểm nào đọc dòng phích                                                                                   |
| `test-choose-and-declare.mjs`                    | nhánh viết `src/customers/CustomerTable.tsx` xuất `CustomerTable`, màn dùng nó, sổ linh kiện không có: dòng cổng đỏ nêu tệp và tên (tiêu chí 8)                                                                                    | `unregistered` của `owner-calls.mjs` chỉ đếm linh kiện của thư viện                                                  |
| `test-structure-rules.mjs`                       | `opensOf` có mục cho việc «xem» khi dòng `*`/`view` nói tấm; một lần bấm dòng mở hộp thì `surfaceProblems` trả một câu (tiêu chí 7)                                                                                                | `opensOf` chỉ lấy việc theo hành động; việc «xem» không có hành động nên không được bấm                              |
| `test-brief-layout.mjs`                          | dòng của cặp có bề mặt tấm nói «đứng cạnh danh sách, danh sách vẫn bấm được, không phủ» và tên `WithRecord` khi repo có (tiêu chí 6)                                                                                               | `pairLine` của `brief-readers.mjs` chỉ in «surface panel, mode read»                                                 |
| `test-intake.mjs`                                | nhu cầu có ứng viên: không tệp dưới `design/waiting/`, kết thúc 0, khối của nguồn đã ghim được chọn trước, `approved_by` nêu người dựng (tiêu chí 5)                                                                               | `intake.mjs` xếp câu `intake-<nhu cầu>` với «không khó hoàn tác» và kết thúc với 1                                   |

Tiêu chí 10 là lượt đo lại của 26.6, không phải bài kiểm.

## Autonomy tier

Tier 1 cho đề bài: máy viết, chủ repo duyệt. Phần dựng: máy tự dựng sau lời duyệt, theo lời đáp hai câu dưới. Gộp PR theo
luật gộp mà kế hoạch đang cho phép; ngoài luật ấy thì chờ lời chủ repo. Luôn là lời chủ repo: cách đọc lời «detail sheet»
(câu 1), việc đổi định nghĩa thước (câu 2), và lời chấm của lượt đo lại.

## Open questions

1. **«Detail sheet xuống hiện bên phải» là kiểu nào?** Khó hoàn tác (tầng cấu trúc, mọi màn của repo). Cả tám bản dựng
   của hai ứng dụng mẫu (ca a và b, có và không plugin) đều mở hộp phủ lên danh sách, nên anh chưa từng thấy hai kiểu kia
   trên màn thật: vì thế anh chọn trên ba hình mà `specimen --section record` vẽ trên màn khách hàng của ca a, không
   trên chữ. Đề bài 0026 bỏ câu trùng của nó và dùng lời đáp ở đây. Khuyến nghị **1a**: anh đã nhận cả hai màn ca a, đều
   mở kiểu này và đã khai như thế; sai nếu anh muốn vừa xem hồ sơ vừa bấm dòng khác của danh sách.
   - 1a. Tấm phủ từ bên phải, danh sách mờ phía sau, như bốn bản dựng ca a. Hợp đồng không có giá trị bề mặt «từ bên
     phải»: dòng sổ đổi bề mặt từ «tấm» (`panel`) sang «hộp» (`dialog`), và «từ bên phải» nằm ở khoá `pattern` của
     dòng, trỏ tới khuôn ngăn bản ghi của đề bài 0026.
   - 1b. Tấm đứng cạnh danh sách, danh sách vẫn bấm được, như sổ ghi hôm nay; tám bản dựng ca a, b đều lệch.
   - 1c. Hồ sơ thay chỗ danh sách, có nút quay lại.
2. **Linh kiện bản dựng tự viết có phải vào sổ hết không?** Đổi cái thước độ lệch đếm. Khuyến nghị **2a**: hai màn cùng
   nhu cầu đã ra hai linh kiện khác nhau, đúng cái mà sự nhất quán chống; sai nếu sổ phình tới mức người dựng không đọc
   nổi (sổ của CRM đã có 534 tên).
   - 2a. Có: mọi linh kiện bản dựng viết đi vào thư viện và sổ; thước độ lệch giữ nguyên.
   - 2b. Không: phần chỉ một màn dùng được khai là phần riêng, không vào sổ, và thước độ lệch thôi đếm phần riêng đã khai.

Máy chọn và khai (anh gạch được):

- **Lượt đo lại ở ca c và d giữ vòng delivery-loop tắt như mốc** (theo lời anh «5a Claude Code, vòng tắt» ở lượt đo mốc),
  thêm một cặp màn chẩn đoán ở ca d với vòng bật, không phán ngưỡng. Vì: mốc và lượt đo lại phải cùng người dựng mới so
  được.
