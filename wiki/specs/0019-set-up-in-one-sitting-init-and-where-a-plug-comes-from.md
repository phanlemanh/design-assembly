---
type: spec
title: Vào trong một lượt — lệnh init dò repo, phiên và máy, khai bộ công cụ ở cấp repo, và mỗi phích nói lấy nó ở đâu
status: approved
tier: 1
links:
  - wiki/specs/0008-capabilities-sockets-and-plugs.md
  - wiki/specs/0013-the-two-neighbours-call-and-read.md
  - wiki/specs/0014-outside-plugs-set-up-in-one-sitting.md
  - wiki/specs/0017-brand-assets-the-logo-and-the-icon-set.md
  - wiki/specs/0018-figma-at-the-foundations-socket.md
  - wiki/specs/0020-the-plugin-reads-a-saved-design-file-itself.md
  - wiki/decisions/0044-one-contract-for-the-commands-that-exist.md
  - wiki/decisions/0046-one-frame-for-every-document.md
  - wiki/decisions/0047-tool-stamp-upgrade-and-the-version-rule.md
  - wiki/decisions/0089-plugs-command-asks-where-a-measured-plug-is-here.md
  - wiki/decisions/0090-plugs-sees-the-session-falls-back-and-shows-the-board.md
  - wiki/decisions/0120-a-repository-with-no-makefile-and-a-package-with-no-src-folder.md
  - wiki/decisions/0123-the-icon-set-enters-through-the-sources-ledger.md
sources:
  - plugins/design-assembly/references/plugs/
  - plugins/design-assembly/references/capabilities.json
  - plugins/design-assembly/scripts/plugs.mjs
  - plugins/design-assembly/scripts/status.mjs
  - plugins/design-assembly/skills/plugs/SKILL.md
  - plugins/design-assembly/skills/new/SKILL.md
  - plugins/design-assembly/skills/adopt/SKILL.md
  - plugins/design-assembly/README.md
  - plugins/design-assembly/hooks/hooks.json
  - .claude-plugin/marketplace.json
  - .claude/settings.json
  - "lượt chạy `plugs.mjs --target .` ngày 2026-11-29 trên kho này ở 0fa2673, không nêu tên skill hay máy chủ nào của phiên: 10 trên 11 phích in «absent», phích còn lại «in-repo», không dòng nào nêu bước kế"
  - "lệnh `acceptance-init` của kit nghiệm thu, bản 3.1.1 đã cài trên máy, đọc ngày 2026-11-29, chỉ đọc: `commands/acceptance-init.md` và `scripts/plugin-declare.mjs`"
  - "tài liệu Claude Code, một tác tử phụ đọc ngày 2026-11-29 và trích kèm địa chỉ: code.claude.com/docs/en/settings-reference.md, plugins/install.md, plugins/loading.md, plugins/marketplace-reference.md, plugins/manifest-reference.md, plugins/cli-reference.md, mcp.md, permissions.md"
  - "chủ repo, 2026-11-29: «Kiểm lại tất cả công cụ được khuyến nghị hoặc có phích cắm từ design assembly, đề xuất cách đơn giản hóa quá trình setup như cách acceptance gate kit init làm tự động cài đặt hoặc được nằm sẵn trong repo tăng trải nghiệm đơn giản nhất cho người dùng.»"
  - "chủ repo, 2026-11-29: «Soạn đề bài», đáp câu «Anh cho soạn đề bài cho mức 1 và 2 chứ?»"
  - "chủ repo, 2026-11-29: «Duyệt cả tám», đáp câu «Anh duyệt đề bài 0019 theo khuyến nghị cả tám câu chứ?»"
---

# 0019 Vào trong một lượt — lệnh init, khai ở cấp repo, và mỗi phích nói lấy nó ở đâu

Máy viết ngày 2026-11-29 theo lời chủ repo («Soạn đề bài»), sau khi kiểm mười một phích ngoài và đọc cách kit nghiệm thu
làm init. **Chủ repo duyệt cùng ngày («Duyệt cả tám»):** cả tám câu hỏi mở nhận theo khuyến nghị; lời đáp ghi dưới từng câu. Lời duyệt không thêm giai đoạn 14 vào `docs/plan/plan.json` và không mở lát nào (câu hỏi 7). Chưa gì được dựng. Kế hoạch duyệt ngày 2026-11-15 đã xong, nên đề bài này cũng
đề xuất giai đoạn đầu của một kế hoạch mới (mục Plan, câu hỏi 7).

## Intent

Người dùng mới của plugin hôm nay phải tự biết ba điều mà không lệnh nào nói: bắt đầu bằng lệnh nào, lấy từng công cụ
ngoài ở đâu, và làm sao để người thứ hai mở cùng repo có đúng bộ công cụ ấy. Đề bài này gom ba điều đó vào **một lệnh
chạy một lượt**, theo nếp lệnh init của kit nghiệm thu: máy dò trước, trình một bản nháp trọn, người gạch một lần, máy
ghi.

Đề bài [0014](0014-outside-plugs-set-up-in-one-sitting.md) đã dựng bước **chọn** phích cho từng ổ. Đề bài này làm phần
đứng trước nó: **có** được phích trên máy và trong repo. Nó không đổi luật chọn nào của 0014.

### Hôm nay đứng ở đâu

Đọc mười một tệp ở `references/plugs/` và chạy bảng phích trên kho này ngày 2026-11-29.

| Phích                | Là gì                         | Người dùng cần                             | Đã đo   | Hôm nay bảng phích nói gì |
| -------------------- | ----------------------------- | ------------------------------------------ | ------- | ------------------------- |
| design-critique      | skill                         | cài plugin chứa skill                      | có      | «absent»                  |
| frontend-design      | skill                         | cài plugin chứa skill                      | có      | «absent»                  |
| accessibility-review | skill                         | cài plugin chứa skill                      | chưa    | «absent»                  |
| ux-copy              | skill                         | cài plugin chứa skill                      | chưa    | «absent»                  |
| claude-design        | skill, bốn ổ                  | tài khoản, mạng                            | có      | «absent»                  |
| mobbin               | máy chủ MCP                   | tài khoản, mạng                            | có      | «absent»                  |
| reui                 | máy chủ MCP                   | tài khoản, mạng                            | có      | «absent»                  |
| figma                | máy chủ MCP và lối tệp `.fig` | tài khoản, mạng, một công cụ đọc tự chạy   | ở ổ nền | «absent»                  |
| stitch               | dịch vụ ngoài                 | tài khoản, mạng                            | chưa    | «absent»                  |
| logo-design          | skill                         | Python 3, thư viện vẽ, họ chữ cài trên máy | chưa    | «absent»                  |
| axe                  | gói trong repo                | không gì thêm                              | chưa    | «in-repo»                 |

Ba gói plugin khuyến nghị ở bộ khởi đầu (bộ biểu tượng, họ chữ, thư viện linh kiện nền) đi theo `package.json` của repo,
nên đã nằm sẵn trong repo sau `npm ci`.

Bốn chỗ hở:

1. **Không có một lệnh vào.** Người dùng chọn giữa `new`, `adopt`, `upgrade` và `plugs` trong mười tám skill. `status`
   nói bước kế, nhưng chỉ sau khi repo đã có sổ.
2. **Plugin không khai mình ở cấp repo.** Không lệnh nào của plugin ghi `.claude/settings.json`. Kho này khai ba plugin
   của kit trong tệp ấy và không khai chính plugin này.
3. **Tệp phích không nói lấy phích ở đâu.** Chúng có «cần gì» (`needs`), «gửi gì đi đâu» (`sends`) và «cần gì trên máy»
   (`machine`), nhưng không có nguồn cài. Lời «kèm lời mời cài» ở nhịp 5 của 0014 vì thế chưa có nội dung.
4. **README bảo cài bằng một đường dẫn tuyệt đối trên máy**, trong khi kho đã công khai trên GitHub.

### Kit nghiệm thu làm init thế nào

Năm nếp đọc được ở lệnh `acceptance-init`, bản 3.1.1:

- **Dò trước, không phỏng vấn.** Máy đọc repo, trình một bản nháp trọn trong một lượt; điều suy được thì ghi kèm nguồn,
  điều không suy được thì đánh dấu «cần anh». Người gạch hay sửa một lần.
- **Chép thứ cần chạy vào repo.** Kit không có phụ thuộc ngoài; thứ tuỳ chọn cần gói thì gói ấy thuộc về repo.
- **Khai bộ plugin ở cấp repo.** Một script gộp `enabledPlugins` và nguồn marketplace vào `.claude/settings.json`, giữ
  mọi khoá khác của đội, và từ chối khi tệp không đọc được.
- **Điều thuộc an ninh thì chỉ khuyên.** Kit không tự ghi luật cho phép lệnh.
- **Chạy lại an toàn.** Mỗi bước chỉ làm phần còn thiếu, và rẽ nhánh theo mã thoát.

Plugin này đã có nếp thứ hai (công cụ được chép vào `tools/design-assembly/`) và nếp thứ năm (`adopt`, `upgrade` chạy lại
được). Nó thiếu nếp thứ nhất, thứ ba và thứ tư ở bước vào.

### Điều tài liệu Claude Code nói

Một tác tử phụ đọc tài liệu chính thức ngày 2026-11-29 và trích kèm địa chỉ. Phiên viết đề bài không tự mở từng trang.

- **Khai plugin ở cấp repo:** `.claude/settings.json` nhận `enabledPlugins` (khoá dạng `tên@marketplace`) và
  `extraKnownMarketplaces` (nguồn GitHub viết `{ "source": { "source": "github", "repo": "chủ/kho" } }`). Hai khoá chỉ
  có hiệu lực sau khi người mở repo nhận hộp thoại tin thư mục.
- **Không ghim phiên bản ở `enabledPlugins`.** Ghim nằm ở nguồn marketplace (`ref` hay `sha`).
- **Máy chủ MCP ở cấp repo:** tệp `.mcp.json` ở gốc repo, dạng `{ "mcpServers": { "tên": { "type": "http", "url": "…" } } }`.
  Mỗi người được hỏi duyệt từng máy chủ lần đầu. Đăng nhập bằng `/mcp`; tài liệu nói token được giữ ngoài tệp của repo.
- **Script đọc được plugin đã cài:** `claude plugin list --json`. Không có cách có tài liệu để script biết skill hay máy
  chủ MCP của phiên, nên skill vẫn phải truyền tên vào như bước `plugs` đang làm.
- **Cài từ GitHub:** `/plugin marketplace add chủ/kho` rồi `/plugin install tên@marketplace`.

Ba điều tài liệu nói chưa rõ, **phải thử trên máy trước khi dựa vào** (tiêu chí 18):

- Một trang nói khai `enabledPlugins` trong tệp đã commit «bật plugin cho cộng sự nhưng không tải nó», mỗi người còn
  phải chạy một lệnh cài; trang khác nói sau khi tin thư mục thì plugin chưa có trong bộ đệm được tải về.
- Chưa thấy ví dụ `.mcp.json` ở cấp repo cho máy chủ chạy tại máy (stdio).
- Chưa thấy chỗ token đăng nhập của máy chủ MCP được lưu.

### Cách làm: ba phần

**1. Mỗi tệp phích nói lấy nó ở đâu.** Một khoá mới `get` trong tệp phích: danh sách các lối, mỗi lối một loại.

| Loại lối  | Nói gì                                             | Máy làm được gì với nó                      |
| --------- | -------------------------------------------------- | ------------------------------------------- |
| `plugin`  | tên plugin, marketplace và nguồn của marketplace   | khai ở cấp repo; in lệnh cài                |
| `mcp`     | tên máy chủ, loại và địa chỉ                       | khai ở cấp repo; in bước đăng nhập          |
| `package` | tên gói của kho gói mà repo dùng                   | in lệnh thêm gói; không tự chạy             |
| `machine` | từng thứ phải có trên máy, kèm một lệnh dò chỉ đọc | chạy lệnh dò; in điều còn thiếu và cách cài |
| `service` | địa chỉ nơi người dùng lấy tài khoản               | chỉ in                                      |

Mỗi lối ghi ngày đọc và trang chính thức đã đọc (`read_on`, `read_from`). Giá trị lấy từ trang của bên làm công cụ lúc
dựng, không viết từ trí nhớ. Tên công cụ ngoài vẫn chỉ nằm trong `references/plugs/`.

**2. Một lệnh vào, `init`.** Bốn nhịp:

- **Dò, không hỏi.** Repo: đã có sổ chưa, có stylesheet và màn chưa, cổng nối vào Makefile hay script của gói, công cụ
  đã cài ở bản nào. Phiên: skill truyền tên skill và máy chủ như bước `plugs`. Máy: chạy các lệnh dò mà tệp phích kê,
  và `claude plugin list --json` khi có.
- **Trình một bản nháp trọn.** Một trang theo khung chung: lối sẽ đi (`new`, `adopt`, `upgrade`, hay không cần gì) và
  vì sao; mọi tệp sẽ ghi; với từng phích, nó đang ở đâu và bước kế lấy từ `get`; điều gì cần người (đăng nhập, tài
  khoản, cài trên máy); và bộ sẽ khai ở cấp repo.
- **Người gạch một lần.** Lựa chọn «repo này giữ phích nào» đi qua hàng chờ và `decide`, như mọi lời của chủ repo. Phích
  chưa đo không bao giờ được đánh dấu sẵn.
- **Ghi, rồi trao tay.** Khai ở cấp repo (phần 3), rồi gọi đúng lối đã có (`new`, `adopt` hay `upgrade`) và bước `plugs`.
  `init` không dựng lại việc của các lệnh ấy.

**3. Khai ở cấp repo.** Hai tệp, đều gộp chứ không ghi đè:

- `.claude/settings.json`: plugin này, cùng những plugin chứa phích mà chủ repo đã giữ, và nguồn marketplace của chúng.
- `.mcp.json`: máy chủ của những phích MCP mà chủ repo đã giữ, chỉ gồm loại và địa chỉ.

Sau khi ghi, lệnh in cho người mở repo sau: một dòng lệnh cài, và bước đăng nhập của từng máy chủ.

### Không làm trong đề bài này

- Không tự đăng nhập, không ghi khoá hay token vào tệp nào của repo.
- Không tự cấp quyền: không ghi luật cho phép lệnh, không ghi khoá duyệt sẵn máy chủ MCP. Duyệt là việc của từng người.
- Không tải, cài, build hay chạy công cụ đọc `.fig` của bên thứ ba (0018, câu hỏi 2). Bộ đọc của chính plugin là việc của
  đề bài [0020](0020-the-plugin-reads-a-saved-design-file-itself.md), đã duyệt cùng ngày; khi nó có, lối `get` của phích
  Figma đổi theo, và lát 15.2 của đề bài ấy đi sau lát 14.1 (câu hỏi 6 của 0020).
- Không tự cài thứ gì trên máy; lệnh chỉ dò và in cách cài (câu hỏi 3).
- Không đóng gói máy chủ MCP của bên khác vào trong plugin: làm vậy là ép chúng lên mọi người dùng.
- Không làm «mức 3»: đóng gói phụ thuộc của bộ dựng logo, và lối đọc bản xuất của chính Figma (câu hỏi 8).

## Acceptance criteria

Mỗi dòng chứng bằng một lệnh hay một bản ghi lượt thử.

Mỗi phích nói lấy nó ở đâu (lát 1):

1. Cả mười một tệp phích có khoá `get` với ít nhất một lối thuộc năm loại trên. Phép kiểm hình dạng của bảng ổ cắm đỏ,
   nêu tệp, khi một lối thiếu trường của loại nó, mang trường lạ, hay thuộc loại không có.
2. Mỗi lối có `read_on` và `read_from`. Một trang ghi ở `docs/trials/` nêu, cho từng phích, trang nào đã được đọc và
   ngày nào; lối nào không xác nhận được ở trang chính thức thì ghi là chưa xác nhận và thành một dòng giới hạn.
3. Bảng phích in, dưới mỗi phích ngoài không có mặt, một dòng `next:` lấy từ `get`; `--json` có cùng điều ấy. Phích
   đang có mặt không in thêm gì. Có bài kiểm so đầu ra với bản ghi của 0.80.0: ngoài các dòng `next:`, không byte nào đổi.
4. Phích ở trạng thái `needs-sign-in` in bước đăng nhập thay cho bước cài. Có bài kiểm.
5. Một lối `mcp` mang tiêu đề (header), biến môi trường có giá trị, hay bất cứ thứ gì giống khoá bí mật thì phép kiểm
   hình dạng đỏ. Có bài kiểm làm hỏng.
6. Phép «lõi sạch» vẫn xanh: ngoài `references/plugs/`, không tệp nào của plugin nêu tên một công cụ ngoài.
7. README chỉ cách cài từ marketplace công khai trên GitHub. Có bài kiểm rằng README không còn dòng cài bằng đường dẫn
   tuyệt đối.

Lệnh `init` (lát 2):

8. `init --dry-run` nêu đúng lối và lý do trên bốn loại repo: chưa có gì của thiết kế; có stylesheet và màn nhưng chưa
   có sổ; đã nhận ở một bản công cụ cũ hơn; đã nhận và đang ở bản mới nhất. Không câu hỏi nào được hỏi. Có bài kiểm
   bằng repo mẫu.
9. Bản nháp kê mọi tệp sẽ ghi; lượt chạy thật ghi đúng các tệp ấy và không tệp nào khác. Có bài kiểm so hai danh sách.
10. Lệnh dò máy chỉ chạy những lệnh tệp phích kê, mỗi lệnh chỉ đọc; kết quả từng lệnh được in. Thứ thiếu thì in điều
    thiếu và cách cài lấy từ `get`. Không lệnh cài nào được chạy. Có bài kiểm với một `PATH` giả.
11. `.claude/settings.json` được gộp: mọi khoá khác giữ nguyên từng byte; tệp không phải JSON hợp lệ thì lệnh từ chối,
    thoát 2, không ghi gì; nguồn marketplace đội đã khai khác đi thì được giữ và được nói ra. Có bài kiểm cho cả ba ca.
12. `.mcp.json` chỉ nhận máy chủ của phích mà chủ repo đã giữ; mỗi mục chỉ có loại và địa chỉ; lệnh không bao giờ ghi
    khoá duyệt sẵn máy chủ. Có bài kiểm, gồm ca tệp đã có máy chủ khác của đội.
13. Lựa chọn phích để khai đi qua hàng chờ và `decide`; phích chưa đo không được đánh dấu sẵn hay khuyến nghị; chạy lại
    với cùng lời đáp không sinh câu nào. Có bài kiểm.
14. Sau khi ghi, lệnh in một dòng lệnh cài cho người mở repo sau, và bước đăng nhập của từng máy chủ đã khai.
15. Chạy `init` hai lần liền nhau: lần hai không đổi byte nào của repo. Mã thoát: 0 khi không gì chờ, 1 khi còn chờ
    người, 2 khi từ chối. `--json` theo hợp đồng chung của lệnh (0044).
16. Công cụ đã cài cũ hơn thì `init` không ghi gì bản công cụ ấy đọc không được, theo nếp của 0123.
17. Repo không có Makefile đi cùng đường mã của 0120; `init` không có lối riêng cho cổng. Ở lối gọi không người của
    Repo Standards (0013), `init` không hỏi gì và mọi lựa chọn thành câu trên hàng chờ.

Đo (lát 3):

18. Một lượt thử trên bản sao bỏ đi của một repo trống, với một hồ sơ Claude Code sạch, ghi lại: từ «chưa cài gì» tới
    «cổng xanh và bảng phích nêu bước kế cho mọi phích vắng», người dùng gõ mấy lệnh, đáp mấy câu, tự cài mấy thứ; đặt
    cạnh con số của đường đi hôm nay. Cùng lượt ấy thử ba điều tài liệu chưa rõ và ghi kết quả. Lượt này tải plugin từ
    mạng vào một hồ sơ bỏ đi, nên cần lời chủ repo.
19. Sổ giới hạn nói thật điều còn thiếu sau ba lát, mỗi điều một dòng.

## Domain impact

Không đổi mô hình nghiệp vụ; `ontology/` không đổi. Hợp đồng sổ không đổi.

Hai thay đổi cần người duyệt:

- **Tệp phích thêm khoá `get`.** Đây là khoá của tệp phích, không phải của hợp đồng sổ, như khoá `ways` của 0133.
- **Plugin ghi hai tệp ngoài vùng nó vẫn ghi:** `.claude/settings.json` và `.mcp.json` ở gốc repo. Hôm nay plugin chỉ
  ghi trong `design/`, `tools/design-assembly/`, `mk/`, trang luật và `package.json` (0120). Bảng năng lực phải khai
  hai đích ghi mới này.

## Plan

Đề xuất giai đoạn đầu của một kế hoạch mới, **14 — Vào trong một lượt**, bốn mục. Mỗi lát một PR. Thêm giai đoạn vào
`docs/plan/plan.json` là một lần chủ repo duyệt kế hoạch (câu hỏi 7).

| Mục  | Việc                                                             | Tiêu chí | Cần chủ repo                                         |
| ---- | ---------------------------------------------------------------- | -------- | ---------------------------------------------------- |
| 14.0 | Đề bài này, chủ repo duyệt                                       | —        | duyệt, đáp các câu hỏi mở                            |
| 14.1 | Khoá `get` của mười một tệp phích, bảng phích in bước kế, README | 1 đến 7  | không                                                |
| 14.2 | Lệnh `init` và phần khai ở cấp repo                              | 8 đến 17 | duyệt hai đích ghi mới                               |
| 14.3 | Lượt thử trên hồ sơ sạch, bản ghi, sổ giới hạn                   | 18, 19   | cho phép lượt thử: tải plugin từ mạng, và trần token |

- **Với đề bài 0020:** giai đoạn 15 của nó chạy song song được; riêng lát 15.2 đi sau 14.1, vì cả hai đổi tệp phích
  Figma.
- **Thứ tự:** 14.1 trước, vì `init` in bước kế từ chính khoá `get`. 14.1 đứng riêng cũng đã có ích: bảng phích thôi chỉ
  nói «absent».
- **Xong khi:** trên bản sao một repo trống với một hồ sơ sạch, sau lệnh cài plugin, **một lệnh** đưa người dùng tới
  cổng xanh và một bảng phích nêu bước kế cho mọi phích vắng, số lần máy quyết thay bằng 0; và một người mở repo ấy trên
  hồ sơ sạch thứ hai được đúng bộ plugin đã khai bằng không quá một lệnh.

## Test plan

- Mỗi tiêu chí của lát 1 và lát 2 có bài kiểm của plugin, chạy bằng repo mẫu và một `PATH` giả, không mạng. Mỗi bài
  được thấy đỏ trước khi có mã.
- Phép kiểm làm hỏng cho tiêu chí 1, 5, 11 và 12: một lối thiếu trường; một lối `mcp` mang tiêu đề; một
  `.claude/settings.json` hỏng; một `.mcp.json` đã có máy chủ của đội. Mỗi lần phải đỏ, hay phải giữ nguyên, với câu nêu
  đúng chỗ.
- Bản ghi đầu ra của 0.80.0 cho bảng phích, `status`, `adopt --dry-run` và `apply --dry-run` trên bốn loại repo được làm
  trước khi đổi mã; sau khi đổi, chỉ các dòng mới được khác.
- Lượt thử của 14.3 chạy trên bản sao bỏ đi và hồ sơ bỏ đi, không đụng repo thật hay hồ sơ của chủ repo.

## Autonomy tier

Máy tự dựng 14.1 và 14.2 sau lời duyệt đề bài và lời mở từng lát, mỗi lát một PR; gộp là lời chủ repo. Luôn là lời chủ
repo: lượt thử của 14.3 (tải từ mạng, tốn token), bộ plugin được khai mặc định, mọi lệnh cài chạy trên máy người dùng,
và việc phát hành.

## Open questions

Mỗi câu có một khuyến nghị. Chủ repo đáp ngày 2026-11-29 («Duyệt cả tám»): cả tám câu nhận theo khuyến nghị.

1. **Lệnh vào tên gì?** Khuyến nghị: `init`, cùng tên với lệnh của kit nghiệm thu, vì người dùng hai gói gặp cùng một
   chữ cho cùng một việc. Cách khác: `setup`, `start`.
   Đã nhận, ngày 2026-11-29 («Duyệt cả tám»).

2. **`init` có khai chính plugin này vào `.claude/settings.json` theo mặc định không?** Khuyến nghị: có, nêu rõ trong
   bản nháp và người dùng gạch bỏ được. Không khai thì người thứ hai mở repo có cổng trong `make check` mà không có lệnh
   nào của plugin.
   Đã nhận, ngày 2026-11-29 («Duyệt cả tám»).

3. **Thứ phải cài trên máy: chỉ in cách cài, hay chạy lệnh cài khi người dùng đồng ý?** Khuyến nghị: chỉ in. Lệnh cài
   khác nhau theo hệ điều hành, và cài một chương trình lên máy người khác là quyết định an ninh của họ. Xét lại sau
   lượt thử nếu đây là chỗ người dùng mất công nhất.
   Đã nhận, ngày 2026-11-29 («Duyệt cả tám»).

4. **Phích MCP: khai vào `.mcp.json` của repo, hay chỉ in lệnh thêm máy chủ?** Khuyến nghị: khai khi chủ repo đã giữ
   phích ấy. Mỗi người vẫn được hỏi duyệt từng máy chủ và tự đăng nhập, nên việc khai không cấp quyền gì.
   Đã nhận, ngày 2026-11-29 («Duyệt cả tám»).

5. **Phích chưa đo có được in bước «lấy ở đâu» không?** Khuyến nghị: có in, vì đó là thông tin; nhưng không bao giờ
   đánh dấu sẵn và không bao giờ là khuyến nghị, đúng luật của 0014.
   Đã nhận, ngày 2026-11-29 («Duyệt cả tám»).

6. **`init` có khai luôn plugin của hai hàng xóm (Repo Standards, kit nghiệm thu) không?** Khuyến nghị: không. Mỗi gói
   tự khai mình; kit đã làm thế. `init` chỉ nói khi thấy repo có dấu của một hàng xóm mà plugin của nó chưa được khai.
   Đã nhận, ngày 2026-11-29 («Duyệt cả tám»).

7. **Giai đoạn 14 có mở kế hoạch mới không?** Khuyến nghị: có, và chỉ thêm đúng giai đoạn này; phần còn lại của kế
   hoạch mới là việc chủ repo định sau. Duyệt đề bài không tự mở giai đoạn: mở là một lời riêng.
   Đã nhận, ngày 2026-11-29 («Duyệt cả tám»).

8. **«Mức 3» đi đâu?** Khuyến nghị: thành hai mục gác lại, không vào giai đoạn này. Đóng gói phụ thuộc của bộ dựng logo
   đụng kho skill và câu hỏi nguồn gốc bộ máy dựng hình còn chờ chủ repo. Lối đọc bản xuất của chính Figma đã là một mục
   gác lại, chờ một bản xuất chủ repo lấy từ Figma.
   Đã nhận, ngày 2026-11-29 («Duyệt cả tám»).
