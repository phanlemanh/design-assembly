---
type: decision
title: "Dựng đề bài 0032: bảng phích ngoài là tệp suy ra, một chỗ nói màn nào nợ phích nào, và lượt đo trong vòng thấy lệnh soát màn vẽ trang đăng nhập"
links:
  - wiki/charter.md
  - wiki/specs/0032-a-chosen-plug-runs-in-the-loop.md
  - wiki/decisions/0193-after-the-kit-read-the-proposal-spec-0032-is-amended.md
  - wiki/decisions/0141-the-kit-only-reads-the-ledgers-here.md
  - docs/trials/item-29-5-a-chosen-plug-in-the-loop.md
  - docs/proposal-delivery-loop-runs-chosen-plugs.md
sources:
  - plugins/design-assembly/templates/tools/design-assembly/plugs/outside-plugs.mjs
  - plugins/design-assembly/scripts/outside-table.mjs
  - plugins/design-assembly/templates/tools/design-assembly/plug-pairs.mjs
  - plugins/design-assembly/tests/test-builder-reach.mjs
  - plugins/design-assembly/references/limits.json
  - plugins/design-assembly/references/checks.md
  - "PR 323, 324, 326, 327 và 329: bước 2 đến 6 của đề bài 0032, plugin 0.134.0 tới 0.137.0"
  - "bản sao ~/dev/inventory-plug-run của onehub-inventory (gốc 4682a2be, nhánh trial/plug-run, commit được chấm b6c9042f, báo cáo chấm ở fb92956b), hồ sơ _acceptance/lich-su-nhap-tep/ của nó, bản ghi của phiên đo ngày 2026-12-09 và của phiên chấm ngày 2026-12-10; tất cả nằm ngoài kho này"
  - "chủ repo, 2026-12-10: «Để như hiện nay», đáp câu «Thêm vào references/contract.md các dòng tả hình của plugs, lời đáp plug_pairs của affected.mjs và lời đáp của lệnh soát màn, hay để hợp đồng như hiện nay?»"
  - "chủ repo, 2026-12-10: «Khi S4 xong thì đóng mục 29.5»"
  - "chủ repo, 2026-12-09: «Dựng mục 29.5»; «Đồng ý», đáp câu về lượt đo trên bản sao của onehub-inventory với cặp màn «Lịch sử nhập tệp» và «Chi tiết một lần nhập»"
---

# 0194 Dựng đề bài 0032 đã chọn gì, và lượt đo trong vòng thấy gì

## Status

Đã dựng bước 2 đến 6, 2026-12-09 (PR 323, 324, 326, 327, 329; plugin 0.134.0 tới 0.137.0). Bước 7, lượt đo của tiêu chí
12, chạy ngày 2026-12-09; bước chấm của vòng trên bản sao chạy ngày 2026-12-10 và cho điều cuối cùng. Tám điều đều đã
ghi: bảy có số, một (người dựng chỉ sửa chữ) không đo được ở lượt này và vẫn là một dòng giới hạn đang mở. **Mục 29.5
đóng ngày 2026-12-10.**

Máy chọn lúc dựng rồi khai ở đây, chủ repo gạch được từng điều:

- bảng phích ngoài là một tệp suy ra đi theo công cụ đã cài, khác lời bảng của đề bài (điều 1 ở dưới);
- luật «màn nào nợ phích nào» nằm một chỗ (điều 2);
- danh sách chủ repo đã phán thì không bao giờ được giữ làm «đã khai» (điều 3);
- dòng giới hạn mới về trang đăng nhập mang hướng «sửa», ở lát «báo cáo nói đúng sự thật» (điều 4).

**Hợp đồng giữ nguyên, theo lời chủ repo.** Ngày 2026-12-10 chủ repo đáp «Để như hiện nay» cho câu «Thêm vào
`references/contract.md` các dòng tả hình của `plugs`, lời đáp `plug_pairs` của `affected.mjs` và lời đáp của lệnh soát
màn, hay để hợp đồng như hiện nay?» (điều 5 ở dưới).

## Context

[Đề bài 0032](../specs/0032-a-chosen-plug-runs-in-the-loop.md), sửa theo
[quyết định 0193](0193-after-the-kit-read-the-proposal-spec-0032-is-amended.md), để lại ba chỗ cho lúc dựng:

- **M5** nói vai và tên gọi của phích tới công cụ đã cài «bằng cách ít đổi hợp đồng nhất tìm được lúc dựng»: trước hết
  là dòng phích của sổ quyết định, chỉ khi dòng ấy không mang được thì mới là một tệp dẫn xuất.
- Quyết định 0193 nói mọi dòng đổi của `references/contract.md` là lời chủ repo lúc dựng.
- Tiêu chí 12 là một lượt đo, không phán ngưỡng.

Năm PR của bước 2 đến 6 đều qua soát độc lập và không đổi dòng nào của hợp đồng. Ba lựa chọn ở dưới nằm trong lời tả của
các PR ấy mà chưa có trang nào của wiki ghi.

## Decision

**1. Bảng phích ngoài là một tệp suy ra, không ghi lúc chủ repo chọn phích.** Dòng phích của sổ quyết định chỉ nói ổ và
phích; nó không mang được vai, loại, tên gọi và gói mang skill. Theo M5, phần ấy đi bằng một tệp dẫn xuất:
`templates/tools/design-assembly/plugs/outside-plugs.mjs`, suy ra từ các tệp phích của plugin bằng
`scripts/outside-table.mjs --write`. Một bài kiểm giữ tệp ấy khớp với các tệp phích
(`tests/test-builder-reach.mjs`). Tệp tới repo cùng công cụ đã cài, lúc cài hay nâng bản.

Điều này khác lời hàng «Cửa của vòng» trong bảng của đề bài, nơi nói vai, loại, tên gọi và câu soạn sẵn «được ghi vào
repo lúc anh chọn phích». Điều giữ nguyên là mục đích của câu ấy: công cụ đã cài đọc được khi phiên không có plugin. Hình
sổ quyết định không đổi, nên không có đổi nào cần lời chủ repo theo M5.

Hệ quả phải biết: một phích mới hay một vai mới tới repo khi repo nâng bản plugin, không phải lúc chủ repo chọn.

**2. Luật «màn nào nợ phích nào» nằm một chỗ.** `templates/tools/design-assembly/plug-pairs.mjs` tính từng cặp màn và
phích mà nhánh nợ một lời khai. Cổng và lệnh nói nhánh chạm màn nào (`affected.mjs --json`, khoá `plug_pairs`) cùng đọc
tệp ấy, nên cặp lệnh nêu là cặp cổng sẽ đòi.

**3. Danh sách chủ repo đã phán không bao giờ được giữ làm «đã khai».** Khai lại một danh sách giống hệt chỉ được coi
là «đã khai rồi» khi chính nhánh này đã thêm danh sách ấy và chủ repo chưa phán nó. Danh sách có ở gốc nhánh, hay đã mang
lời phán, thì lời khai lại là một danh sách mới (PR 326). Trước đó một nhánh sau khai lại danh sách rỗng như nhánh đã gộp
thì nhận «đã khai rồi», không ghi gì, và cổng đỏ mãi.

**4. Lượt đo thấy một chỗ hở mới, ghi thành một dòng giới hạn.** Ở bản sao của onehub-inventory, lệnh soát màn mở đường
của màn khi chưa ai đăng nhập và vẽ trang đăng nhập dưới tên màn; lời đáp không nói điều ấy. Dòng mới:
`review-draws-the-sign-in-page-under-the-screens-name`, loại báo sai, mức vừa, hướng «sửa», lát «báo cáo nói đúng sự
thật». Số đo đầy đủ ở [trang lượt đo](../../docs/trials/item-29-5-a-chosen-plug-in-the-loop.md).

**5. Hợp đồng không thêm dòng nào cho đề bài 0032.** Quyết định 0193 để mọi dòng đổi của `references/contract.md` cho
lời chủ repo lúc dựng. Lời ấy là «Để như hiện nay». Hình của `plugs`, lời đáp `plug_pairs` và lời đáp của lệnh soát màn
tiếp tục được tả ở `references/checks.md`, nơi lời đáp của lệnh đọc màn xưa nay vẫn nằm. Mở lại khi kit dựng trên các lời
đáp ấy và cần chúng đứng yên như một hợp đồng, hay khi chủ repo nói khác.

Lượt đo cũng cho thấy: không cần việc nào phía kit, người dựng của vòng vẫn nhận câu của phích từ trang luật và tờ đề
bài, gọi `design:ux-copy` ở cả hai vai, và khai ở danh sách của cả hai màn; cổng của repo đỏ cho tới khi có lời khai.

Ở bước chấm thì khác: tác tử chấm giao diện của kit gọi được skill khi được bảo (một tác tử thử đã nạp
`design:ux-copy`), nhưng 44 tác tử của lượt chấm không tự gọi lần nào, và `make check` của lượt chấm dừng ở một bài kiểm
khác của kho trước khi tới bước của plugin.

## Consequences

- **Mục 29.5 xong.** Mỗi tiêu chí của đề bài 0032 có một bài kiểm, hay với tiêu chí 12 là lượt đo đã ghi. Kế hoạch ghi
  mục xong ngày 2026-12-10.
- **Phích không chạy ở bước chấm của kit nếu kit không trao dòng phích.** Đó là việc 2 của trang đề nghị, và là việc
  của kho kit. Công cụ thì đã đủ ở tác tử chấm giao diện.
- **Vòng của kit trên bản sao ra REJECT ở vòng chấm 1** (năm eval đỏ) và chờ chủ repo ở Cổng 2. Đó là chuyện của vòng ấy,
  không phải của mục này; trang lượt đo ghi lại.
- **Việc 2 của trang đề nghị cho kit chưa chạy được ở onehub-inventory** cho tới khi dòng giới hạn mới đóng: một tác tử
  mới chạy lệnh soát màn sẽ trao ảnh trang đăng nhập cho mắt.
  [Trang đề nghị](../../docs/proposal-delivery-loop-runs-chosen-plugs.md) đã nói điều này, và nói việc 1 có số đo.
- **Ba điều chưa có số:** người dựng chỉ sửa chữ có nhận trang luật không (dòng giới hạn
  `rules-page-misses-words-only-builder` nói rõ lượt đo không cho số); tác tử chấm có tự gọi skill khi đề của nó mang
  dòng phích không; và giá của một tác tử mới chạy cả lệnh soát màn lẫn mắt.
- Dòng giới hạn `review-run-on-no-real-product` giữ nguyên chữ: lượt này chạy trên một bản sao, không trên kho thật, và
  hướng của dòng ấy là lời chủ repo (quyết định 0157).
- Tiêu chí 13 đã xong ở bước 5: `capability-design-review-eye-unheld` đã viết lại. Lượt đo khớp với lời ấy: cổng thấy có
  lời khai, không thấy mắt đã nhìn ảnh nào.
- **Để lại, không sửa ở đây:** `scripts/plugs.mjs` gọi `builderPlugs(now, caps)` trong khi hàm chỉ nhận một đối số. Đối
  số thừa không đổi kết quả. Sửa nó là đổi một tệp của `scripts/`, tức một lần nâng bản; để một PR có nâng bản mang theo.
- Một bài kiểm của công cụ bảng điểm mở cổng cố định 41730 và có thể đỏ khi cổng bận; ghi vào mục gác của kế hoạch, giai
  đoạn 30.
- Bản sao `~/dev/inventory-plug-run` và gói cài theo phạm vi kho của thư mục ấy chờ chủ repo xoá. Máy không tự xoá.
