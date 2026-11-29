---
type: decision
title: "Mỗi tệp phích nói lấy phích ở đâu, bằng khoá get; bảng phích in bước kế dưới mỗi phích ngoài vắng mặt"
links:
  - wiki/specs/0019-set-up-in-one-sitting-init-and-where-a-plug-comes-from.md
  - wiki/specs/0014-outside-plugs-set-up-in-one-sitting.md
  - wiki/specs/0020-the-plugin-reads-a-saved-design-file-itself.md
  - wiki/decisions/0069-the-capability-table-and-its-checks.md
  - wiki/decisions/0090-plugs-sees-the-session-falls-back-and-shows-the-board.md
  - wiki/decisions/0133-the-figma-plug-file-and-the-pinned-export-of-variables.md
sources:
  - plugins/design-assembly/references/plugs/
  - plugins/design-assembly/scripts/capabilities.mjs
  - plugins/design-assembly/scripts/plugs.mjs
  - plugins/design-assembly/README.md
  - plugins/design-assembly/tests/test-plug-get.mjs
  - plugins/design-assembly/tests/helpers/plug-board.mjs
  - plugins/design-assembly/tests/helpers/plug-board-on-0.80.0.json
  - docs/trials/where-each-plug-comes-from.md
  - "chủ repo, 2026-11-29: «Duyệt cả tám», đáp câu «Anh duyệt đề bài 0019 theo khuyến nghị cả tám câu chứ?»"
  - "chủ repo, 2026-11-29, gõ ở phiên điều phối: «Nhận cả tám», đáp câu «Anh nhận cả tám điểm của quyết định 0138 chứ?»"
---

# 0138 Mỗi tệp phích nói lấy phích ở đâu, bằng khoá get; bảng phích in bước kế dưới mỗi phích ngoài vắng mặt

## Status

Accepted, 2026-11-29: chủ repo nhận tám điểm máy chọn kê ở cuối trang («Nhận cả tám», đáp câu «Anh nhận cả tám điểm của quyết định 0138 chứ?»), sau khi phiên điều phối trình từng điểm và khuyên nhận cả tám. PR 183 đã gộp trước lời này.

Lúc viết: Proposed, 2026-11-29, plugin 0.81.0. Lát 14.1 của đề bài [0019](../specs/0019-set-up-in-one-sitting-init-and-where-a-plug-comes-from.md)
đã duyệt, tiêu chí 1 đến 7. Việc ngoài kế hoạch: giai đoạn 14 chưa vào `docs/plan/plan.json` vì chủ repo chưa duyệt
kế hoạch mới (câu hỏi 7 của đề bài); không làm chậm mục nào vì kế hoạch đã xong hết. Không đổi hợp đồng sổ, không đổi
`ontology/`. Khoá `get` là khoá của tệp phích, như khoá `ways` của [0133](0133-the-figma-plug-file-and-the-pinned-export-of-variables.md);
đề bài nêu nó là một trong hai thay đổi cần người duyệt. Các điểm dưới mục Decision không có trong đề bài là máy chọn
trong lúc dựng, kê ở cuối trang, chờ chủ repo bác.

## Context

Ngày 2026-11-29, bảng phích chạy trên kho này in «absent» cho mười trên mười một phích ngoài và không nói bước kế. Tệp
phích nói phích cần gì (`needs`), gửi gì đi đâu (`sends`) và cần gì trên máy (`machine`), nhưng không nói nguồn cài.
Lời «kèm lời mời cài» ở nhịp 5 của [0014](../specs/0014-outside-plugs-set-up-in-one-sitting.md) vì thế chưa có nội
dung, và lệnh `init` của lát 14.2 cần chính nguồn ấy để khai ở cấp repo. README thì bảo cài bằng một đường dẫn tuyệt
đối trên máy, dù kho đã công khai.

## Decision

1. **Khoá `get` trong mỗi tệp phích**: danh sách các lối, mỗi lối thuộc một trong năm loại, mỗi loại một bộ trường
   (`WAY_KINDS` của `capabilities.mjs`):
   - `plugin`: `plugin`, `marketplace`, `source` (kho GitHub viết `chủ/tên`), và tuỳ chọn `added_for_you` khi Claude
     Code tự thêm marketplace ấy;
   - `mcp`: `server`, `transport` (`http` hay `sse`), `url` (https), không gì khác;
   - `package`: `package`, `registry` (hôm nay chỉ `npm`);
   - `machine`: `thing`, `probe` (một lệnh chỉ đọc), `install`;
   - `service`: `url`, nơi người dùng lấy tài khoản.
     Lối nào cũng có `read_on` (ngày) và `read_from` (trang https đã đọc), và có thể có `unconfirmed`, tên một dòng mở
     của sổ giới hạn.
2. **Phép kiểm hình dạng của tệp phích đỏ, nêu tệp và số thứ tự của lối**, khi thiếu `get`, khi một lối thiếu trường
   của loại nó, mang trường lạ, thuộc loại không có, ghi ngày sai, đọc từ trang không phải https; khi lệnh dò có ký tự
   nối hay chuyển hướng của shell; và khi một lối `mcp` mang tiêu đề, biến môi trường, khoá có tên giống bí mật, hay
   một giá trị giống bí mật (chuỗi truy vấn, tên người và mật khẩu trong địa chỉ, «Bearer», «token»…). Lối `mcp` chỉ
   giữ tên, loại và địa chỉ, nên không tệp nào của plugin mang được bí mật vào repo qua đây.
3. **Bảng phích in một dòng `next:` dưới mỗi phích ngoài không có mặt** (vắng, hay đã chọn mà không thấy), và `--json`
   mang cùng dòng ấy ở khoá `next` của ứng viên. Dòng ấy gồm lối lấy đầu tiên thuộc loại `plugin`, `mcp` hay `package`
   (các lối sau là lối thay thế, chỉ nằm trong tệp phích), rồi mọi thứ trên máy và mọi tài khoản. Phích đang có mặt
   không in thêm gì và không mang khoá mới.
4. **Phích chờ đăng nhập in bước đăng nhập** («sign in: /mcp, choose …, then Authenticate») thay cho bước cài.
5. **Giá trị lấy từ trang chính thức đọc trong lượt dựng**; [trang ghi lượt](../../docs/trials/where-each-plug-comes-from.md)
   nêu từng trang và ngày. Hai lối không xác nhận được ở trang của bên làm mang `unconfirmed`, bảng phích nói «not
   confirmed on its maker's page», và mỗi lối một dòng giới hạn mức nhẹ: `stitch-account-not-confirmed`,
   `logo-design-ways-not-public`. Dòng thứ ba, `claude-design-skill-source-not-given`, nói điều `get` của claude-design
   không trả lời.
6. **Tên công cụ ngoài vẫn chỉ ở `references/plugs/`**: mã của bảng phích dựng câu từ trường của lối, không nêu tên nào.
   Bài kiểm của tiêu chí 6 thêm rằng không tệp nào của lõi nêu marketplace, gói hay nguồn mà một lối dùng.
7. **README cài từ marketplace công khai trên GitHub**, và có bài kiểm rằng không dòng cài nào dùng đường dẫn trên máy.
8. **Đầu ra 0.80.0 được ghi trước khi đổi mã**: bảng phích (chữ và `--json`, có và không có phiên), `status`, `adopt
--dry-run`, `apply --dry-run` trên bốn loại repo (`tests/helpers/plug-board-on-0.80.0.json`); bài kiểm cho thấy, bỏ
   các dòng `next:` và khoá `next`, không byte nào đổi.

## Consequences

- Lát 14.2 (`init`) đọc `get` để khai plugin vào `.claude/settings.json` và máy chủ vào `.mcp.json`; lát này không ghi
  hai tệp ấy và không chạy lệnh dò nào.
- Thêm một phích ngoài thì phải nói lấy nó ở đâu, đọc từ trang của bên làm, kèm ngày.
- Lối plugin của marketplace chính thức chỉ in lệnh cài, vì tài liệu Claude Code nói marketplace ấy được thêm lần đầu
  người dùng mở phiên tương tác; trên máy chưa ai mở phiên nào, lệnh ấy cần thêm marketplace trước.
- Khi bộ đọc của đề bài [0020](../specs/0020-the-plugin-reads-a-saved-design-file-itself.md) có, lát 15.2 đổi `get` của
  phích Figma.
- Các trang của bên làm đổi theo thời gian; `read_on` nói giá trị đúng tới ngày nào, và không gì tự đọc lại.

### Điểm máy chọn trong lúc dựng, chờ chủ repo bác

1. Tên năm trường riêng của loại `machine` (`thing`, `probe`, `install`) và của loại `mcp` (`server`, `transport`,
   `url`).
2. Trường tuỳ chọn `added_for_you` của lối `plugin`, để không in lệnh thêm marketplace chính thức.
3. Trường tuỳ chọn `unconfirmed`, nêu tên dòng giới hạn.
4. Dòng `next:` gồm một lối lấy cộng mọi thứ trên máy và mọi tài khoản, không in mọi lối.
5. Lệnh in là dạng trong phiên (`/plugin …`) cho plugin và dạng dòng lệnh (`claude mcp add …`) cho máy chủ, theo đúng
   dạng trang của bên làm nêu.
6. Lối của Mobbin: máy chủ MCP trước, plugin của Mobbin sau làm lối thay thế; lối của Figma: plugin trước, như trang
   của Figma khuyên.
7. Phích `logo-design` chỉ có hai thứ trên máy, và câu «the skill itself: no place to get it is given here» cho mọi
   phích loại skill không có lối plugin.
8. Phép kiểm bí mật nhìn cả tên khoá lẫn giá trị của lối `mcp`, theo một danh sách từ cố định.
