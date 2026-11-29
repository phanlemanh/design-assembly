# Phiếu gom cho chủ repo, ngày 2026-11-29: mười bốn bản quyết định còn chờ lời

Trang này **không phải** phiếu quyết định của plugin: phiếu ấy là đầu ra của lệnh `decide`, đọc hàng chờ `design/waiting/`
của kho, và hôm nay không câu nào chờ ở đó. Trang này gom những chỗ máy tự chọn nằm trong mười bốn bản quyết định của `wiki/decisions/` **mà trạng thái chưa là Accepted**: mười một trang Proposed, hai trang chưa từng ghi lời nhận (0043, 0047), và một trang còn bốn điểm chờ (0136). Nó không gom mọi chỗ máy chọn của kho; mục «Không nằm trên trang này» nói phần còn lại. (sửa ngày 2026-11-29, sau lời đáp) Chủ repo cho soạn ngày 2026-11-29 («Soạn phiếu», đáp câu «Anh cho tôi gom 14 bản quyết định đang chờ thành một phiếu để anh gạch một lượt chứ?»).

Trang không trả lời câu nào. Mỗi bản quyết định là một câu, với: điều trang ấy chốt, nói bằng chữ của sản phẩm; điểm
đáng nhìn trước khi nhận; điều đã đổi từ ngày trang được viết; một khuyến nghị và căn cứ; điều xảy ra nếu chủ repo không
nhận; và tệp nào đổi theo lời đáp. Lời đáp được chép nguyên văn kèm ngày vào dòng «Lời chủ repo»; trang quyết định đổi
trạng thái trong một commit sau của cùng PR.

**Ngày 2026-11-29, chủ repo đáp cả mười bốn câu bằng một lời, theo khuyến nghị** («Nhận cả 14», đáp câu «Anh nhận cả 14 bản theo khuyến nghị, hay muốn đáp từng nhóm?»). Lời ấy không xét riêng từng điểm; mỗi «điểm đáng nhìn» của phiếu đã được nêu trước khi anh đáp. Mười bốn trang đổi trạng thái trong commit sau của cùng PR; không tệp nào của plugin hay của công cụ đổi.

**Mọi thứ trên trang này đã được dựng và đang chạy trên nhánh chính.** Nhận một bản nghĩa là ghi rằng chủ repo đã thấy
chỗ máy chọn và để nguyên. Bác một điểm nghĩa là mở một việc sửa; việc ấy cần lời riêng, vì kế hoạch đã xong và mọi việc
mới là ngoài kế hoạch.

Nguồn: mười bốn trang, đọc ngày 2026-11-29 trên nhánh chính ở `142b3fb` (plugin 0.80.0); trạng thái các dòng giới hạn
đọc từ `plugins/design-assembly/references/limits.json` cùng lúc.

## Không nằm trên trang này

- **Lời về bộ máy dựng hình của skill `logo-design`** (nguồn gốc và giấy phép): đó là một câu chỉ chủ repo viết được,
  không phải một chỗ máy chọn. Nó nằm ở phần gác lại của [sổ kế hoạch](plan/plan.json), cùng mục `measured` của phích.
- **Kế hoạch kế tiếp**, và việc dọn thư mục làm việc cùng nhánh cũ.
- **Các bản quyết định đã Accepted** (0134 với mười tám điểm, 0135): chủ repo đã đáp.
- **Ba mươi hai trang đã Accepted mà phần chi tiết ghi «máy chọn, chờ chủ repo bác»** (sửa ngày 2026-11-29, sau lời đáp: phiếu lúc đầu không nêu chúng): 0007 đến 0015, 0025, 0027 đến 0034, 0036 đến 0038, 0040 đến 0042, 0044 đến 0046, và 0089 đến 0093. Chủ repo đã cho hướng hay đã duyệt đề bài của từng trang; phần chi tiết là máy chọn và đứng theo nếp «nhận trừ khi bị bác» từ ngày trang được viết (2026-11-12 tới 2026-11-23). Riêng 0032, mục 2 đến 4 chưa được duyệt riêng. Phiếu này không hỏi lại các trang ấy, và lời «Nhận cả 14» không phủ chúng. Nếu chủ repo muốn, chúng thành một phiếu thứ hai cùng cách viết.
- **Trang [0120](../wiki/decisions/0120-a-repository-with-no-makefile-and-a-package-with-no-src-folder.md), phiếu bỏ sót** (thêm ngày 2026-11-29, sau lời đáp): trang ghi «Đã dựng», không ghi Proposed, với ba đoạn đổi hợp đồng «cần người duyệt», nên câu «mười bốn bản mà trạng thái chưa là Accepted» ở đầu phiếu thiếu đúng trang này. Chủ repo nhận cả ba đoạn bằng một lời riêng cùng ngày («Nhận cả ba», đáp câu «Anh có nhận ba đoạn đổi hợp đồng của trang 0120 không?»); trang 0120 nay là Accepted.
- **Hai trang đã Accepted còn một ghi chú chờ** (thêm ngày 2026-11-29): 0016 (nội dung trang kiểu màn «danh sách» là máy đề xuất, chủ kho chưa xác nhận) và 0083 (tiêu chí 11 ghi là chờ chủ repo lúc viết). Phiếu không hỏi hai trang này.
- **Mức và hướng xử lý của từng dòng giới hạn** mà các phiên dựng đề xuất: 528 dòng đang mở, không ai xét từng dòng.

## Nhóm 1. Nền của kho và hai lệnh đầu

Ba trang cũ nhất. Mọi thứ về sau dựng trên chúng, nên bác một điểm ở đây là việc nặng nhất của cả phiếu.

### 1.1 Các lựa chọn khi dựng kho ([0002](../wiki/decisions/0002-setup-choices.md))

- **Hỏi:** Chủ repo có nhận mười lựa chọn máy đã chọn khi dựng kho ngày 2026-11-11 không?
- **Trang chốt:** một kho một ứng dụng; nền React với Vite; thư viện linh kiện shadcn; không khuôn kiến trúc; nghiệp vụ
  bắt đầu trống; mức chất lượng `starter`; chưa triển khai ở đâu; chỉ Claude Code tại máy; ngôn ngữ giao diện `vi-VN`,
  tiền tệ VND.
- **Điểm đáng nhìn:** ngôn ngữ và tiền tệ là máy suy, trang tự nói «chưa ai xác nhận». Bản phản biện lúc dựng coi việc
  dùng shadcn làm sàn là rủi ro lớn nhất.
- **Đã đổi từ đó:** dòng giấy phép đã thay bằng [0059](../wiki/decisions/0059-the-repository-is-public-under-the-mit-licence.md)
  (kho công khai, MIT). Kho đã ở trên GitHub và CI chạy ở mọi PR, nên hai dòng «chỉ nằm trên máy» và «CI không chạy»
  của trang đã cũ. Tên trên khung ứng dụng mẫu nay là «Sample App» theo lời chủ repo ngày 2026-11-29; chữ còn lại của
  màn vẫn là tiếng Việt.
- **Khuyến nghị: nhận cả bảng.** Mười tám ngày và 177 PR đã gộp đều dựng trên các lựa chọn này. Lối đổi nền kỹ thuật hay mức
  chất lượng là làm tay, trang đã nói trước.
- **Nếu không nhận:** dòng bị bác thành một việc riêng. Riêng ngôn ngữ và tiền tệ: đổi được trong `src/lib/labels.ts`
  và cài đặt của kho, không chạm plugin.
- **Đổi gì:** Nhận → trạng thái trang thành Accepted, thêm một dòng nói hai câu đã cũ. Bác → trang ghi dòng bị bác và
  lời chủ repo.
- **Lời chủ repo:** «Nhận cả 14», ngày 2026-11-29: một lời cho cả mười bốn câu của phiếu, theo khuyến nghị. Trang đổi như dòng «Đổi gì» nêu.

### 1.2 Lệnh `decide` và hàng chờ ([0043](../wiki/decisions/0043-decide-reads-ledger-rows-and-a-waiting-list-kept-as-data.md))

- **Hỏi:** Chủ repo có nhận mười một điểm máy chọn khi dựng lệnh `decide` (ngày 2026-11-15) không?
- **Trang chốt:** câu chờ chủ repo đến từ hai nguồn, dòng sổ chưa ai xác nhận và một hàng chờ giữ dạng dữ liệu; lời đáp
  ghi kèm tên người và ngày; bác cũng là một lời đáp và được giữ lại; việc chỉ chủ repo cho phép thì liệt kê mà không
  nhận lời đáp; «khó đảo» không do máy đoán; tệp lời đáp sai một dòng thì bị từ chối cả tệp.
- **Điểm đáng nhìn:** điểm 1 và 2 **lệch có chủ ý với đề bài 0004** mà chủ repo đã duyệt. Điểm 1 mở một hàng chờ riêng
  trong khi đề bài khuyên «không mở sổ mới». Điểm 2 ghi tên và ngày vào ghi chú của dòng thay vì một khoá riêng.
- **Đã đổi từ đó:** hàng chờ nay là thư mục `design/waiting/`, mỗi câu một tệp
  ([0054](../wiki/decisions/0054-the-decision-ledger-stands-in-for-the-head-of-design.md)), không còn là một tệp
  `design/waiting-list.json`. Mọi lời chủ repo từ ngày 2026-11-15 tới nay, kể cả sáu lời của lượt «một lượt ngồi», đi
  qua đúng lệnh này.
- **Khuyến nghị: nhận cả mười một điểm.** Hàng chờ riêng là thứ đã cho phép tường «lời chủ repo» giữ được lựa chọn logo
  và bộ biểu tượng; đưa các câu ấy vào sổ quyết định thì sổ chứa điều không phải quyết định thiết kế.
- **Nếu không nhận:** bác điểm 1 hay 2 là viết lại chỗ lệnh ghi lời đáp và nâng mọi repo đã nhận; đó là một lát lớn.
- **Đổi gì:** Nhận → trạng thái trang thành Accepted, thêm một dòng trỏ sang 0054. Bác → trang ghi điểm bị bác.
- **Lời chủ repo:** «Nhận cả 14», ngày 2026-11-29: một lời cho cả mười bốn câu của phiếu, theo khuyến nghị. Trang đổi như dòng «Đổi gì» nêu.

### 1.3 Dấu bản công cụ, lệnh `upgrade`, và số bản ([0047](../wiki/decisions/0047-tool-stamp-upgrade-and-the-version-rule.md))

- **Hỏi:** Chủ repo có nhận chín điểm máy chọn khi dựng dấu bản và lệnh `upgrade` (ngày 2026-11-16) không?
- **Trang chốt:** mỗi repo giữ một dấu nói công cụ của nó ở bản nào; `upgrade` luôn in điều sẽ đổi trước khi ghi, và
  dừng khi một mục bị mất hay cổng sẽ đỏ, trừ khi người dùng nhận từng điều bằng một cờ riêng; số bản của plugin do cổng
  giữ và chỉ tăng khi lệnh hay bản mẫu đổi.
- **Điểm đáng nhìn:** điểm 6 và 7 **bỏ lại một phần đề bài 0004 có nêu.** `upgrade` không gỡ được plugin khỏi một repo
  (`--remove` chưa dựng), và «cổng» nó thử chỉ là bước của plugin, không chạy bài kiểm riêng của repo. Điểm 8: sửa skill,
  tài liệu tham chiếu hay README không làm tăng số bản.
- **Đã đổi từ đó:** phần «`upgrade` không ghi bước cổng» đã hết ở bản 0.35.0
  ([0086](../wiki/decisions/0086-upgrade-writes-the-gate-step-the-seam-is-pinned-and-a-command-reads-the-screens.md)).
  Bốn dòng giới hạn của trang còn mở: `upgrade-has-no-remove` (nhẹ), `upgrade-before-runs-the-copy` (nhẹ),
  `upgrade-gate-is-the-tool-step-only` (vừa), `version-counts-templates-and-scripts` (nhẹ).
- **Khuyến nghị: nhận cả chín điểm.** Sổ bản nay ghi 86 bản phát hành và cổng so nó ở mọi PR; phần bỏ lại đều có dòng
  giới hạn nói thật.
- **Nếu không nhận:** bác điểm 8 thì mỗi lần sửa chữ của một skill phải lên số bản; bác điểm 7 là dựng `--remove`.
- **Đổi gì:** Nhận → trạng thái trang thành Accepted, thêm một dòng trỏ sang 0086. Bác → trang ghi điểm bị bác.
- **Lời chủ repo:** «Nhận cả 14», ngày 2026-11-29: một lời cho cả mười bốn câu của phiếu, theo khuyến nghị. Trang đổi như dòng «Đổi gì» nêu.

## Nhóm 2. Logo vào sổ (giai đoạn 12)

Bốn trang này đổi hợp đồng sổ. Chủ repo đã cho mở từng lát và cho gộp từng PR; các trang vẫn ghi Proposed vì chưa lời
nào nói rõ là nhận phần đổi hợp đồng. Cả bốn đã chạy thật trong lượt «một lượt ngồi» ngày 2026-11-29.

### 2.1 Logo là một loại nguồn có ghim ([0124](../wiki/decisions/0124-the-mark-enters-through-the-sources-ledger.md))

- **Hỏi:** Chủ repo có nhận tám điểm của trang, trong đó có loại nguồn `logo` của hợp đồng sổ, không?
- **Trang chốt:** logo vào sổ nguồn như họ chữ: mỗi tệp được ghim bằng mã băm, kèm vai (dấu, chữ, biểu tượng trang…)
  và biến thể (màu, một màu, đảo); cổng đỏ khi một tệp đổi một byte; lệnh `logo-source` viết dòng từ tệp đã có, không
  vẽ, không tải; `adopt` chỉ đề xuất, không ghi đè.
- **Điểm đáng nhìn:** điểm 6. Repo không nói gì về logo thì được đọc là «logo chữ», **không hỏi, không ghi, không nói
  gì.** Đây là gốc của dòng giới hạn mức vừa `floor-text-mark-answer-held-by-nothing`: lời chủ repo giữ logo chữ không
  được phép kiểm nào giữ.
- **Đã đổi từ đó:** điểm 3 (dòng chờ một câu quyền dùng do người viết) đã được
  [0134](../wiki/decisions/0134-three-owner-rules-for-brand-assets.md) thay cho logo dựng trong repo: giấy phép theo
  luật tài sản của repo. Logo từ tệp có sẵn vẫn chờ câu của người.
- **Khuyến nghị: nhận cả tám điểm.** Phép giữ ghim đã bắt đúng một mã băm bị đổi trong phép thử ngày 2026-11-29.
- **Nếu không nhận:** bác điểm 6 là thêm một câu hỏi về logo cho mọi repo, kể cả repo không có logo.
- **Đổi gì:** Nhận → trạng thái trang thành Accepted, thêm một dòng trỏ sang 0134. Bác → trang ghi điểm bị bác.
- **Lời chủ repo:** «Nhận cả 14», ngày 2026-11-29: một lời cho cả mười bốn câu của phiếu, theo khuyến nghị. Trang đổi như dòng «Đổi gì» nêu.

### 2.2 Logo được giữ, được hỏi và được trình bày ([0126](../wiki/decisions/0126-the-mark-is-held-asked-for-and-shown.md))

- **Hỏi:** Chủ repo có nhận bảy điểm của trang không?
- **Trang chốt:** biểu tượng trang và ảnh trên khung ứng dụng phải là tệp của một dòng logo, không thì cổng đỏ; logo mới
  hay tệp logo đổi là mục của chủ repo, tường giữ nhánh cho tới khi có lời; `status` nói điều logo còn thiếu mà không làm
  cổng đỏ; cuốn hướng dẫn có trang tài sản thương hiệu.
- **Điểm đáng nhìn:** điểm 3. **Lời chủ repo giữ một logo đứng luôn cho mọi lần đổi tệp sau của cùng dòng ấy**, vì mục
  hàng chờ mang tên dòng chứ không mang mã băm (dòng giới hạn `logo-owner-answer-stands-for-later-changes`, nhẹ). Điểm
  2: «khung ứng dụng» chỉ được đọc sâu một bậc, nên ảnh logo đặt sâu hơn không được soát
  (`logo-use-frame-read-narrowly`, nhẹ).
- **Đã đổi từ đó:** không gì.
- **Khuyến nghị: nhận cả bảy điểm, và biết điểm 3.** Siết điểm 3 là hỏi lại chủ repo mỗi lần một tệp logo đổi; với một
  repo một người, điều đó thêm câu hỏi mà ít thêm an toàn.
- **Nếu không nhận:** bác điểm 3 là một lát sửa tường và hàng chờ, có đổi điều cổng của repo đang có chấp nhận.
- **Đổi gì:** Nhận → trạng thái trang thành Accepted. Bác → trang ghi điểm bị bác.
- **Lời chủ repo:** «Nhận cả 14», ngày 2026-11-29: một lời cho cả mười bốn câu của phiếu, theo khuyến nghị. Trang đổi như dòng «Đổi gì» nêu.

### 2.3 Phích dựng logo để lại một gói, plugin đọc gói ấy ([0127](../wiki/decisions/0127-the-mark-plug-leaves-a-package-the-plugin-reads.md))

- **Hỏi:** Chủ repo có nhận bảy điểm của trang, trong đó có hình dạng tờ kê của gói logo, không?
- **Trang chốt:** phích dựng logo không tự ghi sổ. Nó để lại một thư mục tệp kèm một tờ kê; lệnh `logo-source --package`
  so mọi tệp với mã băm của tờ kê rồi mới viết dòng. Tờ kê đóng và **không nêu người nào**; người chọn chỉ đọc từ hàng
  chờ. Biểu tượng vẽ thêm chỉ được ghi khi bộ đã ghim không có biểu tượng cùng tên.
- **Điểm đáng nhìn:** điểm 5. Tệp phích `logo-design` được liệt kê nhưng **không bao giờ được hỏi hay khuyến nghị cho
  tới khi có số đo.** Đó là tình trạng hôm nay, và là lý do mục `measured` nằm ở phần gác lại.
- **Đã đổi từ đó:** câu «dòng chờ giấy phép của người» ở điểm 2 đã được 0134 thay, như ở câu 2.1.
- **Khuyến nghị: nhận cả bảy điểm.** Lượt ngày 2026-11-29 ghi một dòng logo từ gói 26 tệp, cả 26 mã băm khớp.
- **Nếu không nhận:** bác hình dạng tờ kê là sửa cả plugin lẫn skill `logo-design` ở kho của nó.
- **Đổi gì:** Nhận → trạng thái trang thành Accepted, thêm một dòng trỏ sang 0134. Bác → trang ghi điểm bị bác.
- **Lời chủ repo:** «Nhận cả 14», ngày 2026-11-29: một lời cho cả mười bốn câu của phiếu, theo khuyến nghị. Trang đổi như dòng «Đổi gì» nêu.

### 2.4 Chủ repo chọn logo giữa các phương án ([0128](../wiki/decisions/0128-the-owner-chooses-a-mark-among-candidates.md))

- **Hỏi:** Chủ repo có nhận sáu điểm của trang không?
- **Trang chốt:** câu hỏi về logo nêu tên từng phương án, phương án khuyến nghị đứng đầu; «giữ» là chọn phương án đầu,
  nêu một tên là chọn phương án ấy; gói nói nó là phương án nào; tường chỉ mở khi dòng logo đúng là phương án chủ repo
  chọn; bốn nơi in ra ai chọn phương án nào, ngày nào.
- **Điểm đáng nhìn:** điểm 2. Một chữ «giữ» được đọc là chọn phương án **đứng đầu**, tức phương án máy khuyến nghị.
- **Đã đổi từ đó:** không gì. Ngày 2026-11-29 chủ repo chọn «cloud-gap» qua đúng lối này, và cổng in lại lựa chọn ấy.
- **Khuyến nghị: nhận cả sáu điểm.**
- **Nếu không nhận:** bác điểm 2 thì mọi câu chọn logo phải được đáp bằng một tên, «giữ» không còn đủ.
- **Đổi gì:** Nhận → trạng thái trang thành Accepted. Bác → trang ghi điểm bị bác.
- **Lời chủ repo:** «Nhận cả 14», ngày 2026-11-29: một lời cho cả mười bốn câu của phiếu, theo khuyến nghị. Trang đổi như dòng «Đổi gì» nêu.

## Nhóm 3. Cầu nối ra và vào

### 3.1 Gói hệ thiết kế gửi ra theo dạng công cụ đọc được ([0129](../wiki/decisions/0129-the-bundle-tokens-are-lists-a-design-system-tool-reads.md))

- **Hỏi:** Chủ repo có nhận bốn điểm của trang không?
- **Trang chốt:** tệp giá trị của gói hệ thiết kế được viết thành danh sách màu, chữ, khoảng cách, bo góc mà trang hệ
  thiết kế của công cụ bên ngoài hiện được; ghi chú dùng chỉ lấy từ dữ liệu plugin có; kiểu chữ đọc từ stylesheet và thứ
  nạp nó.
- **Điểm đáng nhìn:** tên nào công cụ không nhận thì bị để ra ngoài danh sách và nêu ở một mục riêng, không âm thầm mất.
- **Đã đổi từ đó:** không gì. Việc này ngoài kế hoạch, theo lời chủ repo «Sửa rồi gửi lại» khi anh thấy trang hệ thiết
  kế trống.
- **Khuyến nghị: nhận cả bốn điểm.**
- **Nếu không nhận:** gói trở lại dạng cũ, và trang hệ thiết kế của công cụ bên ngoài lại trống.
- **Đổi gì:** Nhận → trạng thái trang thành Accepted. Bác → trang ghi điểm bị bác.
- **Lời chủ repo:** «Nhận cả 14», ngày 2026-11-29: một lời cho cả mười bốn câu của phiếu, theo khuyến nghị. Trang đổi như dòng «Đổi gì» nêu.

### 3.2 Cầu đọc đúng một bản xuất biến thật ([0130](../wiki/decisions/0130-bring-in-reads-a-real-export-of-variables.md))

- **Hỏi:** Chủ repo có nhận tám điểm của trang không?
- **Trang chốt:** mỗi biến thuộc collection của nó và không gì đè gì; alias đi theo id; collection là bản sao của thư
  viện bị gạt ra; mọi thứ bỏ lại đều được đếm, mỗi loại một dòng; font khác sổ thành một câu hỏi.
- **Điểm đáng nhìn:** điểm 6. Khi một collection có nhiều mode, **cầu tự lấy một mode theo luật viết sẵn** và in ra mode
  nó lấy. Trên tệp thật của chủ repo, luật ấy lấy «Agent» thay vì «Customer» ở tám trục mode
  ([0135](../wiki/decisions/0135-the-figma-plug-measured-at-the-foundations-socket.md), đã Accepted).
- **Đã đổi từ đó:** lượt đo của mục 13.4 đã chạy cầu này trên tệp thật: 1 633 trên 1 715 giá trị vào được.
- **Khuyến nghị: nhận cả tám điểm, và biết điểm 6.** Cầu nói rõ mode nó lấy, nên lựa chọn không lặng lẽ; đổi luật chọn
  mode cần một ví dụ thật mà luật hiện tại chọn sai.
- **Nếu không nhận:** bác điểm 6 là thêm một câu hỏi «lấy mode nào» cho mỗi trục mode, tám câu trên tệp của chủ repo.
- **Đổi gì:** Nhận → trạng thái trang thành Accepted, thêm một dòng trỏ sang 0135. Bác → trang ghi điểm bị bác.
- **Lời chủ repo:** «Nhận cả 14», ngày 2026-11-29: một lời cho cả mười bốn câu của phiếu, theo khuyến nghị. Trang đổi như dòng «Đổi gì» nêu.

### 3.3 Tệp phích Figma và bản xuất biến có ghim ([0133](../wiki/decisions/0133-the-figma-plug-file-and-the-pinned-export-of-variables.md))

- **Hỏi:** Chủ repo có nhận sáu chỗ máy chọn của trang, trong đó có loại nguồn `variables` của hợp đồng sổ, không?
- **Trang chốt:** Figma có tệp phích ở hai ổ; skill dẫn người dùng theo lối tệp `.fig` trước và không bao giờ tự tải,
  cài hay chạy công cụ đọc tệp thiết kế; bản xuất biến mang vào được ghi thành một dòng có ngày lấy và mã băm.
- **Điểm đáng nhìn:** **cổng không so ghim của bản xuất biến.** Chỉ lệnh `variables-source --check` so, và chỉ khi có
  người chạy (dòng giới hạn `variables-pin-not-held-by-the-gate`, vừa). Phiên điều phối đã thấy đúng điều này: đổi một
  byte thì lệnh ấy thoát 1 còn cổng vẫn xanh. Chỗ thứ hai: tệp phải do chính người dùng đặt vào repo, lệnh không chép hộ.
- **Đã đổi từ đó:** phích đã được đo ở ổ nền (0135, Accepted); ổ hướng đi chưa đo.
- **Khuyến nghị: nhận cả sáu chỗ, và biết chỗ cổng không so ghim.** Đưa phép so vào cổng đụng năm lệnh; nên làm khi một
  repo thật giữ một bản xuất lâu dài.
- **Nếu không nhận:** bác chỗ cổng không so ghim là một lát thêm phép kiểm, tức một bản plugin mới.
- **Đổi gì:** Nhận → trạng thái trang thành Accepted. Bác → trang ghi chỗ bị bác.
- **Lời chủ repo:** «Nhận cả 14», ngày 2026-11-29: một lời cho cả mười bốn câu của phiếu, theo khuyến nghị. Trang đổi như dòng «Đổi gì» nêu.

## Nhóm 4. Hai lượt đo phích `logo-design`

Hai trang này là bản ghi số đo, không dựng gì. Nhận chúng là nhận rằng số đo và kết luận được ghi đúng.

### 4.1 Lượt đo thứ nhất, skill 0.3.0 ([0131](../wiki/decisions/0131-logo-design-measured-at-the-brand-assets-socket.md))

- **Hỏi:** Chủ repo có nhận sáu điểm của bản ghi lượt đo ngày 2026-11-27 không?
- **Trang chốt:** đề chuẩn của ổ được cố định; số đo bốn thước của hai ca; lượt đo không phải một lượt ngồi và dừng ở
  bước chạy thử; tệp phích không có mục `measured`; khuyến nghị cho chủ repo ở ổ này không tự đổi theo số đo; bộ máy dựng
  hình không có kho gốc và giấy phép chưa rõ.
- **Điểm đáng nhìn:** điểm 5. Số đo **không tự biến thành khuyến nghị**: sàn thắng ba thước vì nó không vẽ gì, còn phích
  là bên duy nhất để lại một logo, và thước nào nặng hơn là lời của chủ repo.
- **Đã đổi từ đó:** chữ của logo không còn khuyết nét (skill 0.4.0). Câu quyền dùng không còn chặn dòng (0134). Lượt
  ngày 2026-11-29 đã đi trọn một lượt ngồi ở ca B.
- **Khuyến nghị: nhận, như một bản ghi.** Không gì đổi theo lời nhận.
- **Nếu không nhận:** trang ghi điều chủ repo thấy sai trong số đo hay kết luận.
- **Đổi gì:** Nhận → trạng thái trang thành Accepted. Trang cũng được nối vào mục lục wiki, điều trước giờ còn thiếu.
- **Lời chủ repo:** «Nhận cả 14», ngày 2026-11-29: một lời cho cả mười bốn câu của phiếu, theo khuyến nghị. Trang đổi như dòng «Đổi gì» nêu.

### 4.2 Lượt đo thứ hai, skill 0.4.0 ([0132](../wiki/decisions/0132-logo-design-measured-again-short-of-the-row.md))

- **Hỏi:** Chủ repo có nhận sáu điểm của bản ghi lượt đo ngày 2026-11-28 không?
- **Trang chốt:** đề chuẩn giữ nguyên nên hai lượt so được; số đo cạnh số của lượt đầu; chưa phải một lượt ngồi trọn;
  dòng «xong khi» thứ hai khi ấy chưa đạt; tệp phích vẫn không có mục `measured`.
- **Điểm đáng nhìn:** điểm 4 đã cũ. Dòng «xong khi» thứ hai nay đã được cho thấy (PR 176) và giai đoạn 12 đã đóng.
- **Đã đổi từ đó:** ba điều chặn lượt ấy đều hết: câu quyền dùng logo, giấy phép bộ biểu tượng, và việc máy tự ghi bộ
  biểu tượng mà không hỏi.
- **Khuyến nghị: nhận, như một bản ghi,** kèm một dòng nói điểm 4 đã được lượt ngày 2026-11-29 vượt qua.
- **Nếu không nhận:** trang ghi điều chủ repo thấy sai trong số đo hay kết luận.
- **Đổi gì:** Nhận → trạng thái trang thành Accepted, thêm dòng ấy.
- **Lời chủ repo:** «Nhận cả 14», ngày 2026-11-29: một lời cho cả mười bốn câu của phiếu, theo khuyến nghị. Trang đổi như dòng «Đổi gì» nêu.

## Nhóm 5. Hai bản của ngày 2026-11-29

### 5.1 Công cụ kế hoạch nhận một kế hoạch đã xong ([0136](../wiki/decisions/0136-the-plan-tool-takes-a-finished-plan.md))

- **Hỏi:** Chủ repo có nhận bốn điểm máy chọn (điểm 2 đến 5) không? Điểm 1 chủ repo đã cho («Sửa công cụ»).
- **Bốn điểm:** kế hoạch không có giai đoạn nào thì chưa xong gì; giai đoạn đã đóng vẫn phải đủ mục xong, ngày và chứng
  cứ; chữ của hai dòng lệnh in ra; luật của nhánh giữ nguyên, nên từ nay mỗi nhánh khai ngoài kế hoạch kèm lý do.
- **Điểm đáng nhìn:** công cụ không phân biệt «kế hoạch xong» với «ai đó đặt nhầm mọi giai đoạn thành xong», ngoài việc
  mỗi giai đoạn đóng phải có đủ chứng cứ.
- **Khuyến nghị: nhận cả bốn điểm.**
- **Nếu không nhận:** sửa `tools/plan.mjs`, không chạm plugin.
- **Đổi gì:** Nhận → dòng trạng thái của trang bỏ câu «chờ chủ repo bác». Bác → trang ghi điểm bị bác.
- **Lời chủ repo:** «Nhận cả 14», ngày 2026-11-29: một lời cho cả mười bốn câu của phiếu, theo khuyến nghị. Trang đổi như dòng «Đổi gì» nêu.

### 5.2 Một chỗ nói các dòng sổ nguồn cần phép kiểm nào ([0137](../wiki/decisions/0137-one-place-says-which-checks-the-source-rows-call-for.md))

- **Hỏi:** Chủ repo có nhận bảy điểm máy chọn của bản sửa lỗi `apply` (plugin 0.80.0) không?
- **Trang chốt:** một hàm của công cụ nói các dòng sổ nguồn cần phép kiểm nào; lối dẫn dắt và `upgrade` hỏi hàm ấy thay
  vì tự kê; lối dẫn dắt in từng phép nó đặt thêm hay gỡ đi; `status` nêu dòng nào thiếu phép.
- **Điểm đáng nhìn:** điểm 3. **Khi một dòng thiếu phép kiểm, cổng không đỏ; chỉ `status` nói.** Ai không chạy `status`,
  lối dẫn dắt hay `upgrade` thì không biết.
- **Khuyến nghị: nhận cả bảy điểm, kể cả điểm 3.** Cổng chạy ở một repo là bản công cụ đã cài của repo ấy. Một luật «đỏ
  khi thiếu phép» chỉ tới được repo qua `upgrade`, mà chính `upgrade` đã đặt lại phép bị thiếu. Nên làm cổng đỏ thêm rất
  ít cho repo đã dính lỗi, trong khi đổi điều cổng của mọi repo đang có chấp nhận.
- **Nếu không nhận:** bác điểm 3 là một lát thêm phép kiểm vào cổng, tức một bản plugin mới.
- **Đổi gì:** Nhận → trạng thái trang thành Accepted. Bác → trang ghi điểm bị bác.
- **Lời chủ repo:** «Nhận cả 14», ngày 2026-11-29: một lời cho cả mười bốn câu của phiếu, theo khuyến nghị. Trang đổi như dòng «Đổi gì» nêu.
