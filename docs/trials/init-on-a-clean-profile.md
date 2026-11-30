# Lệnh init trên một hồ sơ Claude Code sạch (lát 14.3)

Lượt thử ngày 2026-11-29, phần C nối thêm ngày 2026-11-30, cho lát 14.3 của đề bài [0019](../../wiki/specs/0019-set-up-in-one-sitting-init-and-where-a-plug-comes-from.md),
tiêu chí 18 và 19. Quyết định của lệnh đem thử: [0139](../../wiki/decisions/0139-init-detects-drafts-asks-once-and-declares-at-repo-level.md).

**Kết quả ngắn:** phần cài (A) chạy trọn và cho thấy hình thật của danh sách plugin. Phiên có mô hình của phần B **không
chạy được**: hồ sơ sạch chưa đăng nhập Claude Code, và lượt thử không được đăng nhập thay ai. Nửa không mô hình của B (các
script mà skill `init` gọi) chạy bằng tay. Phần C và điều chưa rõ 2 đi được tới chỗ cần một cú bấm của người, rồi dừng;
ngày hôm sau chủ repo tự bấm, và điều chưa rõ 1 có câu trả lời: **tin thư mục không cài plugin đã khai**, vẫn cần một lệnh
cài. Điều chưa rõ 3 không thử, có chủ ý. Tiêu chí 18 vì thế **chưa đạt trọn**; điều còn thiếu là các dòng giới hạn kê cuối trang.

## Lời cho phép và giới hạn

- Chủ repo, 2026-11-29: «Cho chạy 14.3», đáp câu «Anh cho chạy lát 14.3 với trần 600 nghìn token chứ?». Lời ấy cho: tải
  plugin này từ marketplace công khai trên GitHub vào một hồ sơ bỏ đi; tải gói npm vào bản sao bỏ đi nếu cổng cần (lượt
  này không cần gói nào); trần 600 000 token cho cả lát.
- Mọi thứ nằm trong thư mục nháp của phiên (dưới đây viết `<nháp>`): một repo bỏ đi và bốn hồ sơ bỏ đi, mỗi hồ sơ là một
  thư mục rỗng mới đặt vào `CLAUDE_CONFIG_DIR` cho từng lời gọi `claude`. Hồ sơ thật của chủ repo không bị đọc hay ghi.
- Không đăng nhập, không chép tệp xác thực, không bấm hộp thoại tin thư mục hay duyệt máy chủ nào, không dùng
  `--dangerously-skip-permissions`.
- Ngày 2026-11-30 chủ repo tự chạy lệnh chờ tay ở cuối trang, trong panel terminal của ứng dụng: tự đăng nhập hồ sơ bỏ đi
  `profile-2`, rồi tự mở `claude` một lần nữa trong repo bỏ đi **không** kèm `CLAUDE_CONFIG_DIR`, tức trên hồ sơ thường ngày
  của mình, và tự bấm hộp thoại tin thư mục ở đó. Phiên điều khiển chỉ đọc màn hình terminal và các tệp của `profile-2` (không
  đọc mục tài khoản), không bấm gì, không đọc hồ sơ thường ngày.

## Chạy trên gì

- **Claude Code 2.1.332**, plugin design-assembly **0.82.0** cài từ `phanlemanh/design-assembly` (nhánh chính ở
  `4401c9f`).
- **Repo bỏ đi** `<nháp>/trial/repo`: một repo git mới, ba tệp — `src/index.css` là sàn thiết kế qua phép kiểm, dựng đúng
  như repo mẫu của bài kiểm (`passingFloor(withoutBlock(…))`, xem `plugins/design-assembly/tests/helpers/core-family.mjs`),
  một `Makefile` tối thiểu có `check` và `-include mk/*.mk`, và một `package.json` không phụ thuộc. Không có sổ nào.
- **Bốn hồ sơ:** `profile-1` cho phần A và B; `profile-2` cho phần C, để nguyên, chờ tay chủ repo; `profile-3` thử cài một
  lệnh ở phần C; `profile-4` cho điều chưa rõ 2.

## A. Cài, không mô hình

| Bước                                                       | Mã thoát | Kết quả                                                                                                                                             |
| ---------------------------------------------------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `claude plugin marketplace add phanlemanh/design-assembly` | 0        | clone qua HTTPS; «Successfully added marketplace: design-assembly (declared in user settings)»                                                      |
| `claude plugin install design-assembly@design-assembly`    | 0        | «Successfully installed plugin: design-assembly@design-assembly (scope: user)»; bản 0.82.0 vào bộ đệm của hồ sơ                                     |
| `claude plugin list --json`                                | 0        | hình thật dưới đây                                                                                                                                  |
| `claude plugin marketplace list --json`                    | 0        | một marketplace duy nhất, cái vừa thêm; marketplace Claude Code tự thêm (lối «added for you» của 0138) **không** có ở hồ sơ chỉ dựng bằng dòng lệnh |
| `claude auth status`                                       | 0        | `"loggedIn": false`, `"authMethod": "none"`                                                                                                         |

**Hình của `claude plugin list --json`** (dòng giới hạn `init-plugin-list-shape-not-confirmed`): một mảng JSON ở gốc, mỗi
plugin một đối tượng. Mọi mục có `id` (dạng `tên@marketplace`), `version`, `scope`, `enabled`; mục cài từ marketplace có
thêm `installPath`, `installedAt`, `lastUpdated`, `projectEnabled`; một mục có `hasUserConfig`. Ngoài plugin người cài, danh
sách có bốn plugin Claude Code tự mang, mỗi cái `id` kết thúc bằng `@builtin` và `version` là `"unknown"`. Trước khi cài,
danh sách chỉ có bốn mục ấy.

Bộ đọc của `init` 0.82.0 đọc được hình này: bản nháp in «claude plugin list --json: 5 plugins installed». Con số đếm cả
bốn plugin tự mang (dòng mới `init-plugin-list-counts-built-in-plugins`).

## B. Một lệnh

### Phiên có mô hình: không chạy được

`claude -p` trên `profile-1` đã cài plugin, trong repo bỏ đi, thoát 1 với `"result": "Not logged in · Please run /login"`,
`"total_cost_usd": 0`, mọi trường `usage` bằng 0. Đây là điều kiện dừng của lượt: hồ sơ sạch đòi đăng nhập. Lượt không
đăng nhập, không chép gì từ hồ sơ thật. Vì không có phiên, không có số token nào của mô hình để ghi, và lệnh cho phép
hẹp (`--allowedTools`) chưa được dùng tới.

### Nửa không mô hình: các script skill gọi, chạy bằng tay

Script lấy từ bản plugin đã cài vào `profile-1` (không lấy từ cây làm việc của kho này), `CLAUDE_CONFIG_DIR` vẫn trỏ
`profile-1`, nên lệnh dò `claude plugin list --json` của `init` đọc đúng hồ sơ sạch.

| Bước, đúng thứ tự skill `init` đi                                           | Mã thoát | Kết quả                                                                                                                                                                                                                      |
| --------------------------------------------------------------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `init.mjs --target . --session --dry-run`                                   | 1        | lối `new` («its primary color role is a grey default»); sẽ ghi đúng một tệp, `design/waiting/repo-declares.json`; 11 phích ngoài đều «absent», mỗi phích một dòng `next:`; bộ khai khuyến nghị: chỉ plugin này; không hỏi gì |
| `init.mjs --target . --session`                                             | 1        | ghi đúng tệp ấy; câu `repo-declares` chờ                                                                                                                                                                                     |
| `decide.mjs --target .`                                                     | 1        | trang quyết định: 1 câu, `repo-declares`, khuyến nghị «design-assembly: this plugin alone»                                                                                                                                   |
| `decide.mjs --answers … --by "trial stand-in"`, lời đáp `repo-declares giữ` | 0        | «repo-declares: kept»                                                                                                                                                                                                        |
| `init.mjs --target . --session` lần nữa                                     | 1        | ghi `design/decisions.yaml` và `.claude/settings.json`, gỡ tệp chờ; in dòng cho người mở repo sau; còn chờ: chạy lối `new`                                                                                                   |

**Lời đáp `repo-declares giữ` là lời đóng thế của lượt thử**, ghi trong repo bỏ đi với tên «trial stand-in», không phải
lời chủ repo. Trước lời đáp ấy, `.claude/settings.json` không tồn tại: khuyến nghị không được ghi sẵn (điểm 4 của 0139).
Sau lời đáp, tệp có đúng `enabledPlugins` `design-assembly@design-assembly: true` và nguồn GitHub `phanlemanh/design-assembly`
trong `extraKnownMarketplaces`, cùng hình với khoá mà `claude plugin install` tự ghi vào hồ sơ ở phần A.

Dòng `init` in cho người mở repo sau: «install: trust the folder when Claude Code asks, then /plugin install
design-assembly@design-assembly».

Lối `new` là bộ dẫn có mô hình, nên dừng ở đây. Để thấy phần còn lại của đường script tới đâu, một **bản sao**
`<nháp>/trial/repo-starter` chạy lối không người `init.mjs --target . --starter`: thoát 1, ghi 59 tệp (sổ, bản công cụ
`tools/design-assembly/`, `mk/`), 3 câu chờ chủ repo (`product-type`, `conformance-level`, `source-color`). Rồi:

- `make check` của bản sao: thoát **0**, «design-assembly: 12 decisions held by 17 checks, each seen failing on a changed copy».
- `plugs.mjs --target .`: thoát 0; 17 dòng phích ngoài vắng mặt (một phích có thể đứng ở nhiều ổ), dưới mỗi dòng có một
  dòng `next:`.

Nghĩa là đường script đi được tới «cổng xanh và bảng phích nêu bước kế cho mọi phích vắng», không ai phải cài gì bằng tay.
Lối không người này kết thúc bằng «next: nothing to run now» dù ba câu đang chờ (dòng mới
`init-starter-next-says-nothing-while-answers-wait`).

### Con số, đặt cạnh đường đi hôm nay

Cách đếm: «lệnh» là dòng người gõ vào Claude Code; «câu» là câu người phải đáp; «tự cài» là thứ người phải cài trên máy
bằng tay để tới cổng xanh và bảng phích. Đường hôm nay đọc từ mục Install của `plugins/design-assembly/README.md` và từ
skill: không lệnh nào nói bắt đầu bằng lệnh nào, nên người phải tự chọn `new` giữa mười tám skill, và tự gọi `plugs` để có
bảng phích. Đường có `init` đọc từ `skills/init/SKILL.md` và điểm 10 của 0139 (skill `init` đi tiếp `decide` và skill của
lối trong cùng lượt), đối chiếu với các mã thoát đo ở trên. **Cột «có init» chưa đo trong một phiên có mô hình.**

| Đếm                                      | Hôm nay, không `init`                                                 | Có `init`                                                                                       | Nguồn của con số                  |
| ---------------------------------------- | --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | --------------------------------- |
| Lệnh cài plugin                          | 2 (`/plugin marketplace add …`, `/plugin install …`)                  | 2, như nhau                                                                                     | đo ở phần A (bản dòng lệnh)       |
| Lệnh của plugin                          | 2: `/design-assembly:new` (tự biết mà chọn), `/design-assembly:plugs` | 1: `/design-assembly:init`                                                                      | đọc từ skill; chưa đo trong phiên |
| Câu phải đáp                             | các câu của lối `new`                                                 | các câu ấy, cộng 1 (`repo-declares`)                                                            | đo bằng script: đúng 1 câu thêm   |
| Tự cài trên máy để tới cổng xanh và bảng | 0                                                                     | 0                                                                                               | đo ở bản sao `--starter`          |
| Máy quyết thay người                     | —                                                                     | 0: không gì được khai trước lời đáp                                                             | đo bằng script                    |
| Người thứ hai: lệnh để có plugin         | 2, như người đầu (repo không khai gì)                                 | 1 trên hồ sơ đã biết marketplace (tin thư mục không cài); 2 trên hồ sơ chưa biết, trước khi tin | đo ở phần C                       |

Số câu của lối `new` (bộ dẫn) như nhau ở hai đường và không đếm được khi không có phiên; lối không người cho thấy ba câu
chủ repo chờ ở một repo chỉ có sàn.

## C. Người thứ hai

Repo bỏ đi đã khai plugin (sau lời đáp đóng thế ở phần B, commit trong repo bỏ đi). Chỉ dùng dòng lệnh, không bấm gì:

| Hồ sơ sạch, mở trong repo, **chưa tin thư mục**                                                    | Kết quả                                                                                                                                                                   |
| -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `profile-2`: `claude plugin list --json`                                                           | chỉ bốn plugin `@builtin`; plugin đã khai **không** được tải                                                                                                              |
| `profile-2`: `claude plugin marketplace list --json`                                               | `[]`: marketplace khai trong `.claude/settings.json` của repo không được thấy                                                                                             |
| `profile-3`: `claude plugin install design-assembly@design-assembly`, không thêm marketplace trước | thoát 1: «Plugin "design-assembly" not found in marketplace "design-assembly". Your local copy may be out of date…» — lời báo nói sai nguyên do: không có marketplace nào |

Vậy **trước khi tin thư mục**, khai ở cấp repo không cho người thứ hai gì: dòng cài một lệnh mà `init` in không chạy được,
người vẫn gõ hai lệnh của README. Điều chưa rõ 1 nằm ở **sau** hộp thoại tin thư mục, và hộp thoại ấy chỉ hiện ở phiên
tương tác, sau khi hồ sơ đăng nhập. Cả hai là việc tay của người; lượt ngày đầu dừng ở đây.

### Sau khi tin thư mục (chủ repo tự bấm, 2026-11-30)

Phiên tương tác chủ repo bấm chạy trên hồ sơ thường ngày của chủ repo, không phải `profile-2` (xem «Lời cho phép»). Hồ sơ
ấy **đã biết** marketplace `design-assembly` từ trước và chưa cài plugin trong repo này. Chủ repo đọc màn hình và chép lại:

| Bước                          | Thấy gì                                                                                                                                                                                   |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hộp thoại tin thư mục         | chỉ nói tin thư mục sẽ nạp `.claude/settings.json`; không nhắc plugin hay marketplace nào                                                                                                 |
| Ngay sau khi tin              | không có câu hỏi nào về plugin hay marketplace của repo                                                                                                                                   |
| `/plugin list`, tab Installed | không có dòng `design-assembly` nào: plugin đã khai **không** được cài, không được bật                                                                                                    |
| tab Marketplaces              | `design-assembly` có (hồ sơ đã biết nó từ trước, không do tin thư mục)                                                                                                                    |
| tab Errors                    | «Plugin "design-assembly" is on in project settings but isn't installed here», kèm gợi ý chạy `claude plugin install design-assembly@design-assembly --scope project` để cài cho repo này |

Còn `profile-2`, xem lại bằng dòng lệnh sau khi chủ repo thoát: đã đăng nhập, không có repo nào được tin, `claude plugin
list --json` vẫn chỉ bốn plugin `@builtin`, danh sách marketplace chỉ có thư mục dựng sẵn của Anthropic.

Vậy: **tin thư mục không cài plugin đã khai.** Claude Code biết repo khai nó, nhưng chỉ báo trong tab Errors của `/plugin`,
không hỏi khi mở phiên. Người thứ hai có hồ sơ đã biết marketplace gõ đúng 1 lệnh cài; dòng `init` in («trust the folder
when Claude Code asks, then `/plugin install design-assembly@design-assembly`») nêu đúng hai bước ấy. Gợi ý của Claude Code
kèm `--scope project`, dòng `init` thì không; cài không kèm phạm vi có đủ không thì chưa thử. Trên hồ sơ **chưa** biết
marketplace, tin thư mục có thêm marketplace khai trong `extraKnownMarketplaces` không thì chưa thử (hồ sơ được tin đã biết
nó); nếu không, dòng `init` thiếu bước `marketplace add` và lệnh cài thất bại như ở `profile-3`.

## Ba điều tài liệu chưa rõ

| Điều                                                                                          | Kết quả                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| --------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Tin thư mục có tải plugin khai trong `enabledPlugins` không, hay còn cần `/plugin install` | **Đã trả lời: vẫn cần `/plugin install`.** Trước khi tin: không tải, không thấy marketplace, lệnh cài một mình thất bại. Sau khi tin, trên hồ sơ đã biết marketplace: không cài, không hỏi; tab Errors của `/plugin` báo plugin bật ở repo mà chưa cài và gợi ý lệnh cài `--scope project` (phần C). Còn mở: tin thư mục có thêm marketplace cho hồ sơ chưa biết nó không. Dòng `init-install-line-not-tried` thu hẹp lần nữa, vẫn mở                                                                                                                                               |
| 2. `.mcp.json` ở cấp repo cho máy chủ chạy tại máy (stdio)                                    | **Một nửa.** Bản sao `<nháp>/trial/repo-mcp` có `.mcp.json` một mục `"type": "stdio"`, lệnh `node` chạy một máy chủ đóng thế vô hại (chỉ đáp `initialize` và danh sách công cụ rỗng, ghi mỗi lời gọi). `claude mcp list` và `claude mcp get` thoát 0, đọc mục ấy là «Project config (shared via .mcp.json)», «Type: stdio», trạng thái «⏸ Pending approval (run `claude` to approve)»; máy chủ đóng thế **không được khởi động** (tệp ghi lời gọi không được tạo). Sau khi duyệt: chưa thử, vì duyệt là cú bấm của người. Dòng mới `repo-mcp-stdio-server-after-approval-not-tried` |
| 3. Token đăng nhập của máy chủ MCP được giữ ở đâu                                             | **Không thử, có chủ ý:** muốn biết phải đăng nhập một tài khoản, điều lượt này không được làm. `init` không ghi token nào nên không gì của plugin dựa vào chỗ giữ ấy. Dòng mới `mcp-sign-in-token-store-not-tried`                                                                                                                                                                                                                                                                                                                                                                  |

## Token so với trần 600 000

- Lời gọi `claude` của lượt thử: một `claude -p` duy nhất, 0 token (chưa đăng nhập, `total_cost_usd: 0`). Các lệnh
  `claude plugin …`, `claude mcp …`, `claude auth status` không gọi mô hình.
- Phiên điều khiển lượt thử (phiên phụ chạy lát này): khoảng 206 000 token trong cửa sổ ngữ cảnh lúc đo, trước khi viết bản
  ghi; báo cáo cuối của phiên nêu con số lúc xong. Con số là kích thước ngữ cảnh mà ứng dụng báo, không phải tổng token
  tính tiền của mọi lượt.
- Dưới trần; lượt dừng vì đăng nhập, không vì trần.

## Điều không thử

- Phiên có mô hình của phần B và mọi con số «gõ mấy lệnh» đo trong phiên: hồ sơ chưa đăng nhập.
- Tin thư mục trên một hồ sơ **chưa** biết marketplace (nửa còn lại của điều chưa rõ 1): hồ sơ chủ repo bấm đã biết nó.
- Sau khi duyệt máy chủ stdio (điều chưa rõ 2): cú bấm của người.
- Chỗ giữ token MCP (điều chưa rõ 3): cần đăng nhập.
- Lệnh cài một phích của marketplace Claude Code tự thêm (`/plugin install …` không kèm `marketplace add`) trên hồ sơ sạch:
  cần tải một plugin khác, lời cho phép không gồm việc ấy, và cần hồ sơ đã đăng nhập để biết marketplace ấy có được tự thêm
  không (dòng mới `init-next-steps-assume-the-marketplace-added-for-you`).
- Không sửa mã: dòng cài mà `init` in chưa được chứng là sai (sau khi tin, trên hồ sơ đã biết marketplace, nó nêu đúng lệnh
  còn cần; chỉ thấy nó không chạy khi hồ sơ chưa biết marketplace và chưa tin), và bộ đọc danh
  sách plugin đọc đúng hình thật; hai chỗ lệch nhỏ thấy được thành dòng giới hạn, việc sửa là một lát chủ repo mở.

## Việc chờ tay chủ repo

Ngày đầu, lượt để lại một lệnh mở Claude Code tương tác trên `profile-2` trong repo bỏ đi. Ngày 2026-11-30 chủ repo chạy
nó và đăng nhập `profile-2`, nhưng hộp thoại tin thư mục được bấm ở lần mở `claude` sau, trên hồ sơ thường ngày (phần C).
Còn lại một việc, cùng lệnh ấy, chạy lại (thay `<nháp>` bằng đường dẫn báo cáo của phiên nêu); `profile-2` nay đã đăng nhập
và chưa tin repo nào:

```bash
cd "<nháp>/trial/repo" && CLAUDE_CONFIG_DIR="<nháp>/trial/profile-2" claude; CLAUDE_CONFIG_DIR="<nháp>/trial/profile-2" claude plugin marketplace list
```

Chủ repo tự bấm hộp thoại tin thư mục, mở `/plugin`, xem tab Marketplaces có `design-assembly` không và tab Errors báo
gì, không cài gì, rồi `/exit`; lệnh sau in danh sách marketplace của chính `profile-2`. Có `design-assembly` thì dòng
`init` in là đủ cho cả người chưa có marketplace và dòng `init-install-line-not-tried` đóng; không có thì dòng ấy thiếu
bước `marketplace add` và thành một lỗi cần sửa. Hồ sơ đã đăng nhập cũng cho phép chạy phần B có mô hình ở một lượt sau,
nếu chủ repo cho.

## Sổ giới hạn sau ba lát (tiêu chí 19)

Đóng:

- `init-plugin-list-shape-not-confirmed`: hình thật đã thấy, bộ đọc đọc được.

Thu hẹp, vẫn mở:

- `init-install-line-not-tried`: trước khi tin thư mục, khai ở cấp repo không cho gì và cài một lệnh thất bại; sau khi tin,
  trên hồ sơ đã biết marketplace, plugin vẫn không được cài và dòng `init` nêu đúng lệnh còn cần; còn mở: hồ sơ chưa biết
  marketplace có được thêm nó khi tin không, và cài không kèm `--scope project` có đủ không.

Thêm, mỗi điều một dòng:

- `init-one-command-session-not-measured` (mức vừa): phiên một lệnh của tiêu chí 18 chưa chạy; con số đọc từ skill và script.
- `init-plugin-list-counts-built-in-plugins`: bản nháp đếm cả plugin Claude Code tự mang.
- `init-next-steps-assume-the-marketplace-added-for-you`: bước kế của phích thuộc marketplace tự thêm giả định marketplace
  ấy có sẵn.
- `init-starter-next-says-nothing-while-answers-wait`: lối không người kết thúc bằng «nothing to run now» khi ba câu chờ.
- `repo-mcp-stdio-server-after-approval-not-tried`: điều chưa rõ 2, nửa sau.
- `mcp-sign-in-token-store-not-tried`: điều chưa rõ 3.

Hai dòng mở từ 14.2 không đổi vì lượt không chạm tới: `init-does-not-name-neighbours`, `init-never-takes-a-declaration-out`.

## Lượt cuối của giai đoạn 14 (2026-11-30)

### Lời cho phép

Chủ repo: «Cho chạy lượt cuối», đáp câu «Anh cho chạy lượt thử cuối của giai đoạn 14 với trần 400 nghìn token chứ?». Lời
ấy cho: một phiên có mô hình trên hồ sơ bỏ đi `profile-2` (chủ repo tự đăng nhập từ trước); cài plugin này vào `profile-2`
từ marketplace công khai; gói npm vào bản sao bỏ đi nếu cổng cần (lượt không cần gói nào); một cú bấm của chủ repo vào hộp
thoại tin thư mục của `profile-2`; trần 400 000 token cho cả lượt, tính cả phiên điều khiển. Chạy trên `main` ở `9f9724d`,
plugin **0.83.0**, Claude Code 2.1.332.

### C2. Tin thư mục trên hồ sơ chưa biết marketplace

Trước cú bấm, `profile-2` đã đăng nhập, `claude plugin marketplace list --json` là `[]`, chỉ có plugin `@builtin`. Chủ repo
mở `claude` với `CLAUDE_CONFIG_DIR` trỏ vào `profile-2` trong `<nháp>/trial/repo` (repo đã khai plugin và marketplace) và tự
bấm tin thư mục. Lời chủ repo kể lại ba tab của `/plugin`, nguyên văn: «Đều có» — không rõ tab nào hiện gì. Đọc lại
`profile-2` bằng dòng lệnh ngay sau đó:

| Đọc                              | Thấy                                                                                                                                                          |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| tin cậy trong `profile-2`        | repo được ghi là đã tin                                                                                                                                       |
| `claude plugin marketplace list` | hai mục mới: `design-assembly` (github `phanlemanh/design-assembly`) và `claude-plugins-official`                                                             |
| `claude plugin list --json`      | chỉ plugin `@builtin`; không có `design-assembly`; sổ cài (`installed_plugins.json`) rỗng                                                                     |
| thư mục đệm của plugin           | bản `design-assembly` 0.83.0 đã được tải về, dù không được ghi là đã cài                                                                                      |
| cài bằng đúng dòng `init` in     | `claude plugin install design-assembly@design-assembly`, không `marketplace add`, không phạm vi: thoát 0, 0.83.0, phạm vi user, `enabled` và `projectEnabled` |

Vậy **tin thư mục thêm marketplace đã khai** cho hồ sơ chưa biết nó, và **không cài** plugin. Người thứ hai trên hồ sơ
sạch: một cú bấm tin thư mục, rồi đúng một lệnh cài, như dòng `init` in. Dòng ấy đúng, không cần sửa; mốc thứ hai của giai
đoạn 14 («không quá một lệnh») được chứng ở đây.

### B. Phiên một lệnh

Một repo bỏ đi mới `<nháp>/trial/repo-b2`: chỉ có sàn thiết kế dựng như phần đầu, `Makefile` tối thiểu và `package.json`
không phụ thuộc. Một phiên `claude -p` trên `profile-2` trong repo ấy, mô hình Opus 5.5, `--max-turns 60`, công cụ hẹp
(`Skill`, `Read`, `Glob`, `Grep`, `Write`, `Edit`, và `Bash` chỉ cho `node`, `make`, `git`, `npm`, `ls`, `cat`). Lời mở đầu
là `/design-assembly:init` kèm lời dặn của lượt thử: không ai ở đó; mỗi câu chờ người thì phiên tự đáp **như lời đóng thế
của lượt thử**, lấy khuyến nghị nếu có, ghi bằng `decide.mjs --by "trial stand-in"`; không cài, không đăng nhập, không duyệt
máy chủ. Không lời đáp nào là lời chủ repo.

Phiên chạy 50 lượt, thoát 0, không một lời gọi nào bị từ chối. Nó chạy `init` (nháp, ghi, ghi lại sau lời đáp), `decide`,
rồi theo `next:` sang `/design-assembly:new` tới bước dựng (`audit`, `apply`, `adopt`, `specimen`, `icon-source`, `plugs`,
`status --roles`, `make design-assembly`, `make check`). Kiểm lại bằng tay sau phiên:

- `make check` trong repo thoát 0: «16 decisions held by 51 checks, each seen failing on a changed copy».
- `plugs.mjs`: 17 phích vắng, 17 dòng `next:`, mỗi phích vắng một dòng.
- `.claude/settings.json` khai đúng plugin và marketplace của nó; sổ quyết định ghi mọi lời đáp là của «trial stand-in».
- Phiên ghi hai tệp lời đáp vào thư mục tạm của chính nó dưới `/private/tmp/claude-501/`, ngoài thư mục nháp của phiên điều
  khiển; mọi tệp khác nằm trong repo bỏ đi.

Hai dòng của tiêu chí 18 đạt: cổng xanh, và bảng phích nêu bước kế cho mọi phích vắng.

### Con số, đặt cạnh bảng ngày đầu

| Đếm                         | Bảng ngày đầu (đọc từ skill và script) | Lượt cuối (đo trong phiên)                                                                                                                                                                              |
| --------------------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lệnh cài plugin             | 2                                      | 1 ở lượt này (marketplace có từ C2); người đầu trên hồ sơ chưa biết marketplace, repo chưa khai gì: vẫn 2                                                                                               |
| Lệnh người gõ               | 1: `/design-assembly:init`             | 1: `/design-assembly:init`; phiên tự gọi `/design-assembly:decide` và `/design-assembly:new` theo các dòng `next:`                                                                                      |
| Câu phải đáp                | các câu của lối `new`, cộng 1          | 13: 8 trên phiếu (`repo-declares`, `product-type`, `conformance-level`, ba nguyên tắc, `source-color`, `typeface`) và 5 ở bước duyệt cuối của bộ dẫn, ngoài phiếu (bốn câu vai màu, duyệt bản thiết kế) |
| Tự cài trên máy             | 0                                      | 0: không gói npm nào; bộ biểu tượng được khuyến nghị không được cài, nên không dòng nào được ghi                                                                                                        |
| Máy quyết thay người        | 0                                      | 0 từ các script của plugin; 13 lời đáp là của lời đóng thế, theo lời dặn của lượt thử                                                                                                                   |
| Người thứ hai: để có plugin | chưa biết                              | một cú bấm tin thư mục, rồi 1 lệnh (C2)                                                                                                                                                                 |

Phiên báo thêm: năm lời đáp ở bước duyệt cuối không có dòng trên phiếu, và ghi xác nhận `source-color` trên phiếu không
ghi `answered.source_color` vào bản thiết kế, nên lời đóng thế sửa `design/blueprint.json` bằng tay. Lượt không đối chiếu
lời báo ấy với script; nó thành dòng giới hạn `guide-review-answers-outside-the-sheet`.

### Token so với trần 400 000

| Phần                         | Con số                                                                                                                                                       |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Phiên `claude -p` (theo CLI) | ngữ cảnh lớn nhất một lượt 119 707; token mới: vào 80, ghi đệm 93 395, ra 19 729 (cộng 113 204); đọc lại từ đệm 3 178 290 qua 50 lượt; `total_cost_usd` 1,78 |
| Phiên điều khiển             | ngữ cảnh khoảng 203 000 lúc nhận việc, khoảng 240 000 lúc xong                                                                                               |

Tính như phần đầu (kích thước ngữ cảnh), cả lượt dưới trần: khoảng 240 000 của phiên điều khiển cộng 119 707 của phiên một
lệnh. Nếu tính cả token đọc lại từ đệm của phiên một lệnh, con số vượt xa trần; lượt ghi cả hai để chủ repo chọn cách tính.

### Sổ giới hạn sau lượt cuối

- Đóng `init-install-line-not-tried`: tin thư mục thêm marketplace, dòng cài của `init` chạy một mình.
- Đóng `init-one-command-session-not-measured`: phiên một lệnh đã chạy và đạt hai dòng của tiêu chí 18.
- Thêm `guide-review-answers-outside-the-sheet`: lời đáp ở bước duyệt cuối của bộ dẫn nằm ngoài phiếu.

Không đổi mã, không đổi phiên bản. Giai đoạn 14 chưa đóng trong kế hoạch: việc ấy cần lời chủ repo.
