# Mỗi phích lấy ở đâu: các trang chính thức đã đọc (lát 14.1)

Một lượt đọc, ngày 2026-11-29, cho lát 14.1 của đề bài [0019](../../wiki/specs/0019-set-up-in-one-sitting-init-and-where-a-plug-comes-from.md)
(tiêu chí 2). Bản quyết định đi kèm: [0138](../../wiki/decisions/0138-each-plug-file-says-where-to-get-its-plug.md).

Mỗi giá trị của khoá `get` trong mười một tệp ở `plugins/design-assembly/references/plugs/` lấy từ trang của bên làm
công cụ, đọc trong lượt này, không viết từ trí nhớ. Phiên dựng tìm bằng công cụ tìm kiếm, rồi cho tác tử phụ đọc từng
trang và trích nguyên văn. Câu tìm và địa chỉ đọc chỉ nêu tên công cụ công khai, không nêu gì về kho này hay chủ repo.
Không công cụ nào được cài, tải hay chạy.

Tệp thứ mười hai, `ux-ui-craft`, thêm ngày 2026-12-09 cho mục 29.5 (đề bài 0032, tiêu chí 2): lối của nó đọc trên trang
GitHub công khai của kit, cũng không cài hay chạy gì.

Lối nào trang chính thức không xác nhận được thì mang `unconfirmed` trong tệp phích, bảng phích nói «not confirmed on
its maker's page», và có một dòng ở sổ giới hạn.

## Từng phích

| Phích                  | Lối trong `get`                                                                                | Trang đã đọc, ngày 2026-11-29                                                                    | Đã xác nhận                                                                                                                                                                                                                       |
| ---------------------- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `design-critique`      | plugin `design` của marketplace `knowledge-work-plugins`                                       | https://github.com/anthropics/knowledge-work-plugins/tree/main/design                            | có: plugin `design` chứa skill `design-critique`; lệnh `claude plugin marketplace add anthropics/knowledge-work-plugins`, `claude plugin install design@knowledge-work-plugins`                                                   |
| `accessibility-review` | cùng plugin                                                                                    | https://github.com/anthropics/knowledge-work-plugins/tree/main/design                            | có: skill `accessibility-review` trong plugin `design`                                                                                                                                                                            |
| `ux-copy`              | cùng plugin                                                                                    | https://github.com/anthropics/knowledge-work-plugins/tree/main/design                            | có, kèm một điều: trang kê `/ux-copy` là **lệnh** của plugin `design`, không là skill; phiên Claude Code liệt kê lệnh của plugin cùng skill, nên tên mà tệp phích khai vẫn khớp                                                   |
| `frontend-design`      | plugin `frontend-design` của marketplace `claude-plugins-official`                             | https://github.com/anthropics/claude-plugins-official/tree/main/plugins/frontend-design          | có: plugin `frontend-design` 1.1.1 chứa đúng một skill `frontend-design`                                                                                                                                                          |
| `claude-design`        | dịch vụ, `https://claude.com/product/design`                                                   | https://www.anthropic.com/news/claude-design-anthropic-labs                                      | có: «Start designing at claude.com/product/design»; dành cho gói Pro, Max, Team và Enterprise. Không trang nào nói skill mà bảng phích khớp đến từ đâu (dòng `claude-design-skill-source-not-given`)                              |
| `mobbin`               | máy chủ MCP `mobbin`, `http`, `https://api.mobbin.com/mcp`                                     | https://mobbin.com/mcp                                                                           | có: địa chỉ và «Streamable HTTP»; đăng nhập bằng trình duyệt, không cần khoá                                                                                                                                                      |
|                        | plugin `mobbin` của marketplace `mobbin`, nguồn `mobbin/skills`                                | https://docs.mobbin.com/mcp/clients/claude-code-cli                                              | có: `claude plugin marketplace add mobbin/skills`, rồi `claude plugin install mobbin@mobbin`; trang gọi lối này là lối chỉ dùng dòng lệnh                                                                                         |
|                        | dịch vụ, `https://mobbin.com/pricing`                                                          | https://mobbin.com/pricing.md                                                                    | có: MCP có ở gói Pro, Team và Enterprise, không có ở gói miễn phí                                                                                                                                                                 |
| `reui`                 | máy chủ MCP `reui`, `http`, `https://mcp.reui.io`                                              | https://reui.io/docs/claude                                                                      | có: `claude mcp add --transport http reui https://mcp.reui.io`; đăng nhập bằng trình duyệt qua `/mcp`; tài khoản miễn phí được tạo trong lượt đăng nhập                                                                           |
| `figma`                | plugin `figma` của marketplace `claude-plugins-official`                                       | https://developers.figma.com/docs/figma-mcp-server/remote-server-installation                    | có: `claude plugin install figma@claude-plugins-official` là lối trang khuyên                                                                                                                                                     |
|                        | máy chủ MCP `figma`, `http`, `https://mcp.figma.com/mcp`                                       | https://developers.figma.com/docs/figma-mcp-server/remote-server-installation                    | có: `claude mcp add --transport http figma https://mcp.figma.com/mcp`; đăng nhập qua `/mcp`, «Authenticate», «Allow access»                                                                                                       |
| `stitch`               | dịch vụ, `https://stitch.withgoogle.com`                                                       | https://developers.googleblog.com/en/stitch-a-new-way-to-design-uis/                             | một nửa: bài của bên làm nói «Try out Stitch at stitch.withgoogle.com»; địa chỉ ấy chuyển sang một địa chỉ khác, và không trang nào nói cần tài khoản gì. **Chưa xác nhận** (dòng `stitch-account-not-confirmed`)                 |
| `logo-design`          | trên máy: Python 3, dò bằng `python3 --version`                                                | https://www.python.org/downloads/                                                                | có: trang tải Python; bản 3 mới nhất trang nêu là 3.15.2                                                                                                                                                                          |
|                        | trên máy: thư viện vẽ `cairocffi` trên thư viện cairo, dò bằng `python3 -m pip show cairocffi` | https://doc.courtbouillon.org/cairocffi/stable/overview.html                                     | một nửa: trang nói `pip install cairocffi` và cairo phải có sẵn trên máy; việc skill dùng chính thư viện này lấy từ một lượt chạy skill, không từ trang của bên làm skill. **Chưa xác nhận** (dòng `logo-design-ways-not-public`) |
| `axe`                  | gói `@axe-core/playwright` của npm                                                             | https://raw.githubusercontent.com/dequelabs/axe-core-npm/develop/packages/playwright/README.md   | có: «npm install @axe-core/playwright»; trang gói trên npmjs.com trả 403 cho tác tử đọc, nên đọc README của kho bên làm                                                                                                           |
| `ux-ui-craft`          | plugin `acceptance-gate` của marketplace `delivery-loop`, nguồn `phanlemanh/delivery-loop`     | https://github.com/phanlemanh/delivery-loop/tree/main/plugins/acceptance-gate/skills/ux-ui-craft | có, đọc ngày 2026-12-09 cho mục 29.5 (đề bài 0032, tiêu chí 2): plugin `acceptance-gate` 3.6.0 chứa skill `ux-ui-craft`; marketplace tên `delivery-loop`                                                                          |

## Hai điều đọc thêm

- **Marketplace chính thức có sẵn.** https://code.claude.com/docs/en/discover-plugins, đọc ngày 2026-11-29: Claude Code
  tự thêm marketplace chính thức của Anthropic lần đầu người dùng mở một phiên tương tác; trên máy chưa ai mở phiên nào
  thì phải thêm trước. Vì vậy hai lối plugin của `claude-plugins-official` mang `added_for_you: true`, và bảng phích chỉ
  in lệnh cài. Lệnh in là dạng trong phiên (`/plugin …`), mà trang này cũng nêu.
- **Skill của logo-design không có chỗ công khai để nêu.** Plugin chứa skill ấy không có marketplace công khai mà một
  tệp phích được nêu tên, nên `get` của nó chỉ có hai thứ trên máy, và bảng phích nói «the skill itself: no place to
  get it is given here». Họ chữ dùng cho chữ của dấu không được nêu.

## Ba dòng giới hạn mở

`stitch-account-not-confirmed`, `logo-design-ways-not-public`, `claude-design-skill-source-not-given`, cả ba mức nhẹ,
ở `plugins/design-assembly/references/limits.json`.
