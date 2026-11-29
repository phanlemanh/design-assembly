---
type: decision
title: "Lệnh init dò không hỏi, trình một bản nháp, hỏi chủ repo một câu trên hàng chờ, rồi gộp bộ đã giữ vào .claude/settings.json và .mcp.json"
links:
  - wiki/specs/0019-set-up-in-one-sitting-init-and-where-a-plug-comes-from.md
  - wiki/specs/0013-the-two-neighbours-call-and-read.md
  - wiki/specs/0014-outside-plugs-set-up-in-one-sitting.md
  - wiki/decisions/0044-one-contract-for-the-commands-that-exist.md
  - wiki/decisions/0069-the-capability-table-and-its-checks.md
  - wiki/decisions/0089-plugs-command-asks-where-a-measured-plug-is-here.md
  - wiki/decisions/0120-a-repository-with-no-makefile-and-a-package-with-no-src-folder.md
  - wiki/decisions/0123-the-icon-set-enters-through-the-sources-ledger.md
  - wiki/decisions/0138-each-plug-file-says-where-to-get-its-plug.md
sources:
  - plugins/design-assembly/scripts/init.mjs
  - plugins/design-assembly/scripts/init-report.mjs
  - plugins/design-assembly/scripts/declare.mjs
  - plugins/design-assembly/scripts/json-merge.mjs
  - plugins/design-assembly/scripts/machine-probes.mjs
  - plugins/design-assembly/scripts/capabilities.mjs
  - plugins/design-assembly/references/capabilities.json
  - plugins/design-assembly/references/own-plugin.json
  - plugins/design-assembly/skills/init/SKILL.md
  - plugins/design-assembly/tests/test-init.mjs
  - plugins/design-assembly/tests/test-init-declares.mjs
  - plugins/design-assembly/tests/helpers/init-repo.mjs
  - plugins/design-assembly/tests/test-command-contract.mjs
  - "chủ repo, 2026-11-29: «Duyệt cả tám», đáp câu «Anh duyệt đề bài 0019 theo khuyến nghị cả tám câu chứ?»"
  - "chủ repo, 2026-11-29: «Mở lát 14.2»"
  - "chủ repo, 2026-11-29, gõ ở phiên điều phối: «Nhận cả mười tám», đáp câu «Anh nhận cả mười tám điểm của quyết định 0139 chứ?»"
---

# 0139 Lệnh init dò không hỏi, trình một bản nháp, hỏi chủ repo một câu, rồi khai ở cấp repo

## Status

Accepted, 2026-11-29: chủ repo nhận mười tám điểm máy chọn kê ở cuối trang («Nhận cả mười tám», đáp câu «Anh nhận cả mười tám điểm của quyết định 0139 chứ?»), sau khi phiên điều phối trình từng nhóm điểm và khuyên nhận cả mười tám. PR 185 đã gộp trước lời này. Mô tả PR 185 nói người dùng gõ hai lệnh; đúng ra skill `init` đi tiếp skill của lối trong cùng lượt (điểm 10), nên người dùng gõ một lệnh.

Lúc viết: Proposed, 2026-11-29, plugin 0.82.0. Lát 14.2 của đề bài [0019](../specs/0019-set-up-in-one-sitting-init-and-where-a-plug-comes-from.md)
đã duyệt, tiêu chí 8 đến 17; chủ repo mở lát bằng lời «Mở lát 14.2». Việc ngoài kế hoạch: kế hoạch duyệt đã xong hết,
giai đoạn 14 chưa vào `docs/plan/plan.json` (câu hỏi 7 của đề bài), nên không mục nào bị chậm. Không đổi hợp đồng sổ,
không đổi `ontology/`. Đề bài nêu hai đích ghi mới (`.claude/settings.json`, `.mcp.json`) là thay đổi cần người duyệt;
bảng năng lực khai chúng. Các điểm dưới mục Decision không có trong đề bài là máy chọn trong lúc dựng, kê ở cuối trang,
chờ chủ repo bác. Lát 14.3 (lượt thử hồ sơ sạch, mạng, token) không thuộc lát này.

## Context

Trước lát này, người dùng mới phải tự chọn giữa `new`, `adopt`, `upgrade` và `plugs`, không lệnh nào của plugin ghi
`.claude/settings.json`, và người thứ hai mở cùng repo không có bộ công cụ ấy. Lát 14.1 ([0138](0138-each-plug-file-says-where-to-get-its-plug.md))
cho mỗi tệp phích khoá `get`; lát này dùng chính khoá ấy để khai, không đổi hình của nó.

## Decision

1. **Lệnh `init` bốn nhịp** (`scripts/init.mjs`, skill `init`):
   - dò repo (qua `status`), phiên (cùng cờ `--skill`, `--server`, `--needs-sign-in`, `--session` như bước `plugs`) và
     máy (chỉ lệnh dò của tệp phích, cộng `claude plugin list --json` khi chương trình ấy có), không hỏi gì;
   - trình một bản nháp: lối và vì sao, mọi tệp sẽ ghi, từng phích ngoài với trạng thái, số đo và dòng `next:`, kết quả
     từng lệnh dò, bộ sẽ khai, điều cần người, và lệnh kế;
   - lựa chọn «repo khai gì» là một câu trên hàng chờ, chủ repo đáp ở trang quyết định;
   - ghi, rồi trao tay cho lối đã có và bước `plugs`.
2. **Gộp, không ghi đè.** `.claude/settings.json` nhận `enabledPlugins` và `extraKnownMarketplaces` của plugin này (khuyến
   nghị mặc định, gạch được) và plugin của phích đã giữ; `.mcp.json` nhận máy chủ của phích đã giữ, mỗi mục chỉ `type` và
   `url`. Không bao giờ ghi khoá duyệt sẵn máy chủ, luật cho phép, token hay bí mật. Tệp không phải JSON đọc được thì từ
   chối, thoát 2, không ghi gì; mục đội đã có mà nói khác thì giữ nguyên từng byte và nói ra bằng dòng `kept:`.
3. **Bảng năng lực khai hai đích ghi mới**: lối `init` trong `routes` mang khoá `repo_files`; `REPO_FILES` và
   `repoFileProblems` của `capabilities.mjs` đỏ khi một script ghi được và nêu một trong hai tệp mà không lối nào của nó
   khai, hay khi lối khai một tệp mà script của nó không thấy ghi.
4. **Mã thoát và hợp đồng chung**: 0 khi không gì chờ, 1 khi còn chờ người, 2 khi từ chối; chạy hai lần liền thì lần hai
   không đổi byte nào; `--json` theo [0044](0044-one-contract-for-the-commands-that-exist.md), và `init` có một dòng trong
   bảng của `test-command-contract.mjs`.
5. **Công cụ cũ** ([0123](0123-the-icon-set-enters-through-the-sources-ledger.md)): `init` không ghi gì bản công cụ của
   repo đọc không được, và không tự nâng bản công cụ ấy.
6. **Repo không Makefile** đi đường mã của [0120](0120-a-repository-with-no-makefile-and-a-package-with-no-src-folder.md)
   qua lối được trao tay; `init` không có lối riêng cho cổng. **Lối gọi không người** của Repo Standards
   ([0013](../specs/0013-the-two-neighbours-call-and-read.md)) là `--starter`: không hỏi gì, mọi lựa chọn là câu trên hàng chờ.

Mỗi tiêu chí 8 đến 17 có bài kiểm của plugin (`tests/test-init.mjs`, `tests/test-init-declares.mjs`, dòng `init` của
`tests/test-command-contract.mjs`), chạy bằng repo mẫu và một `PATH` giả chỉ có node, git và chương trình đóng thế ghi lại
mỗi lời gọi; không mạng. Mọi bài mới được thấy đỏ trên một bản `init.mjs` giả trước khi có mã.

## Consequences

- Người dùng mới có một lệnh vào; người mở repo sau được bộ plugin và máy chủ đã khai, kèm một dòng cài và bước đăng nhập
  của từng máy chủ.
- Lát 14.3 thử trên hồ sơ sạch ba điều tài liệu chưa rõ; hai trong số đó nay là dòng giới hạn `init-install-line-not-tried`
  và `init-plugin-list-shape-not-confirmed`.
- Câu hỏi 6 của đề bài (nói khi thấy dấu của hàng xóm mà plugin của nó chưa khai) chưa dựng: dòng giới hạn
  `init-does-not-name-neighbours`. `init` không gỡ mục đã khai: dòng `init-never-takes-a-declaration-out`.

### Điểm máy chọn trong lúc dựng, chờ chủ repo bác

1. **Cách chọn lối**, từ những gì `status` đọc: `upgrade` khi bản công cụ của repo khác bản của plugin đã cài; `nothing`
   khi repo đã có bản công cụ hay dấu bản công cụ («đã nhận»); `nothing` kèm câu «thiếu sàn» khi không có sàn thiết kế;
   còn lại là lối `new` hay `adopt` mà dòng `next:` của audit nêu. Repo «chưa có gì của thiết kế» trong bài kiểm là sàn
   màu xám mặc định chưa có sổ; repo không có cả sàn đi lối `nothing` và nói thiếu gì.
2. **Một câu duy nhất** `repo-declares` (mục `decision:repo-declares`, nhóm `setup`), không có `candidates`: giữ khuyến nghị
   là khai đúng khuyến nghị; bác là không khai gì; đáp bằng tên, cách nhau dấu phẩy, là khai đúng những tên ấy. Tên lạ thì
   lệnh từ chối, thoát 2, không ghi gì. Không dùng `candidates` vì hàng chờ hôm nay chỉ cho chọn nhiều ở mục loại
   `before`, và thêm loại mục mới thì công cụ cũ không đọc được.
3. **Lời đáp thành dòng sổ quyết định** `repo-declares` (`layer: governance`, `kind: judgment`, `source: declares:<tên,…>`
   hay `declares:none`, `note` «confirmed/answered/refused by … on …»), và câu đã đáp được gỡ khỏi hàng chờ, như bước
   `plugs` làm với dòng `plug-<ổ>`.
4. **«Khai mặc định» là khuyến nghị, không phải ghi sẵn**: không gì được ghi vào `.claude/settings.json` trước lời chủ
   repo. Khuyến nghị gồm plugin này cộng phích nào có số đo thắng phích của plugin hay được chủ repo nêu tên (luật của
   0014); hôm nay không phích nào như thế.
5. **Một phích được khai bằng lối lấy của nó** (`wayOf` của `plugs.mjs`, lối đầu tiên loại plugin, mcp hay package, đúng
   điểm 3 của 0138): Mobbin khai máy chủ, Figma khai plugin. Phích lấy bằng gói, thứ trên máy hay tài khoản không khai được.
6. **Gộp ở mức chữ**: chỉ chèn thêm mục vào cuối đối tượng, theo thụt lề sẵn có (`json-merge.mjs`), nên mọi byte cũ giữ
   nguyên; mục đã có mà khác (nguồn marketplace của đội, máy chủ cùng tên, plugin đội tắt) được giữ và nói ra; không bao
   giờ gỡ mục nào.
7. **Lối plugin có `added_for_you`** (marketplace Claude Code tự thêm) không ghi vào `extraKnownMarketplaces`.
8. **Lối lấy của chính plugin này** nằm ở `references/own-plugin.json`, cùng hình một lối plugin của tệp phích, kiểm bằng
   `wayProblems` (nay được xuất); nguồn trùng nguồn README nêu.
9. **Lối `init` trong bảng năng lực đi qua ổ `decision`** (vì nó ghi sổ quyết định), và khoá mới `repo_files` của lối.
10. **Trao tay**: ở lối có người, `init` không chạy lối; nó in `next: /design-assembly:<lối>` và skill đi tiếp skill ấy từ
    bước đầu của nó. Với `--starter`, lối `new` hay `adopt` thành `adopt.mjs --starter`. `upgrade` không bao giờ do `init`
    chạy, vì `upgrade` xem trước rồi mới ghi. Bước `plugs` luôn chạy, nhận cờ phiên của lời gọi.
11. **Xem trước rồi mới ghi**: trước mọi lần ghi, `init` chạy bản thử của bước `plugs` (và của lối `--starter`), nên một
    lời từ chối ở đó dừng trước khi có gì được ghi. Lượt thật ghi tệp của `init` trước, rồi lối, rồi `plugs`; danh sách tệp
    là hợp của ba phần.
12. **Lệnh dò**: mọi lối `machine` của mọi tệp phích, mỗi lệnh một lần, tách theo khoảng trắng, chạy không qua shell, giới
    hạn 10 giây; chạy cả ở `--dry-run`. `claude plugin list --json` được đọc rộng tay (danh sách id, hay tên kèm marketplace,
    hay danh sách ấy dưới khoá `plugins`).
13. **Điều làm mã thoát thành 1**: câu `repo-declares` chờ hay không hỏi được, lối khác `nothing`, thiếu sàn, bước `plugs`
    hay lối `--starter` kết bằng 1. Thứ thiếu trên máy, bước đăng nhập, và câu khác mà `status` nêu không tính.
14. **Dòng cho người mở repo sau**: một dòng «install: trust the folder when Claude Code asks, then /plugin install …; …»,
    và với mỗi máy chủ đã khai, dòng đăng nhập của `nextOf` («sign in: /mcp, choose …, then Authenticate»).
15. **Công cụ cũ**: trước khi ghi câu hỏi, `init` hỏi bản công cụ của repo xem `waiting.mjs` có nêu `rowProblems` không
    (`toolPredates`); không thì không ghi câu, in câu «predates … upgrade first» và đặt `/design-assembly:upgrade` vào lệnh kế.
16. **Tên cờ `--starter`** cho lối gọi không người, cùng chữ với `adopt --starter`.
17. **Bố cục bản nháp và các khoá `--json`**: `route`, `missing`, `files`, `plugs`, `machine`, `declares`, `questions`,
    `kept`, `for_next_person`, `handed_off`, `next`, `dry_run`.
18. **Vùng mới `init` của sổ giới hạn**, và bốn dòng mức nhẹ kể ở mục Consequences.
