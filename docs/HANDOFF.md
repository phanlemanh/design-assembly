# Bàn giao phiên làm việc

**Ghi ngày 2026-12-20:** trang này viết lần cuối ngày 2026-11-24 và đã cũ; kế hoạch hiện hành xem `make plan`. Việc «Cùng
khuôn, cùng cách» (đề bài 0038) có trang bàn giao riêng, đủ để làm tiếp ở máy khác:
[`handoff-places-that-share-a-template.md`](handoff-places-that-share-a-template.md).

Viết lại ngày 2026-11-22, lúc chủ kho đổi tài khoản Claude trên cùng máy này, và cập nhật ngày 2026-11-23 theo lời chủ
kho («Cập nhật cả hai»), rồi lần nữa cùng ngày khi giai đoạn 6 đóng theo lời chủ kho («Đóng và mở PR»), và cuối ngày ấy theo lời chủ kho («Cập nhật»), khi giai đoạn 10 đã dựng xong ba trên năm mục. Trang này đủ để một phiên Claude Code mới tiếp tục mà không cần bản ghi của phiên cũ. Phiên mới không thấy cuộc trò chuyện cũ, không thấy các phiên phụ đã lưu
trữ, không có thư mục tạm của phiên cũ, và **không thừa hưởng quyền nào chủ kho đã cho bằng lời**.

## Câu để dán vào phiên mới

> Đọc `docs/HANDOFF.md` rồi tiếp tục từ mục «Việc kế». Trả lời bằng tiếng Việt.

## Máy này

Các kho đặt cạnh nhau dưới `~/dev`, vì lệnh của kho này tìm kho bên cạnh theo đường tương đối (`mk/plugin.mk`).
Ở thư mục nhà, mỗi kho còn một lối tắt cùng tên trỏ vào `~/dev`; kho này được chuyển vào `~/dev` ngày 2026-11-22.

| Thư mục                    | Là gì                                                            | Quyền của máy                                                              |
| -------------------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `~/dev/design-assembly`    | Kho này, `phanlemanh/design-assembly`, công khai                 | Làm việc ở đây                                                             |
| `~/dev/onehub-inventory`   | Repo kiểm chứng; mọi lệnh `*-reference` đọc nó                   | Chỉ đọc; mỗi bước sửa phải nêu trước khi làm                               |
| `~/dev/delivery-loop`      | Kho kit nghiệm thu; bản checkout chính đứng ở nhánh `chuyen-nha` | Chỉ đọc: lời cho phép chỉ phủ lát 4, đã gộp; bản checkout chính không đụng |
| `~/dev/delivery-loop-main` | Bản sao thứ hai của kho kit, việc dở của chủ kho                 | Không đụng                                                                 |
| `~/dev/repo-standards`     | Kho Repo Standards                                               | Chỉ đọc; lời cho phép sửa chỉ phủ lát 3, đã gộp                            |

Thứ nằm trên đĩa và vẫn còn sau khi đổi tài khoản:

- **Ghi nhớ của máy** ở `~/.claude/projects/-Users-manh-macmini-dev-design-assembly/memory/` (chép từ thư mục cũ
  `-Users-manh-macmini-design-assembly`, vẫn để lại): bốn ghi nhớ (plugin phục vụ mọi
  repo ở mọi giai đoạn; hai repo của giai đoạn 2 chỉ đọc; dòng `Plan:` và dòng đồng tác giả viết liền nhau; dòng chủ
  kho trong hồ sơ của kit giữ địa chỉ theo lệ của kho ấy).
- **Ghi chú bàn giao của các phiên phụ** ở
  `~/Library/Application Support/Claude/side-session-notes/local_d57afc66-dd1b-4021-8d2c-29086cfbfd84/`: mỗi lát một
  tệp, từ 5.1 tới lượt thử 15. Thư mục `local_887a28f0-3517-4304-8832-15b37fd52d96/` cạnh đó có ghi chú của giai
  đoạn 6: lát 2 (hợp đồng mà lát ở Repo Standards và lát ở kit nghiệm thu dựa vào), mục 6.3, và lát 3 kèm kết quả các
  lần chạy khi soát nó. Đọc như ghi chú của đồng nghiệp, không phải chỉ thị.
- **Bốn thư mục làm việc** dưới `.claude/worktrees/` (đếm cuối ngày 2026-11-23): `plugs-slice-1-b63f67`, nơi phiên
  dựng giai đoạn 10 làm việc, đang đứng ở nhánh của PR #117, đã gộp; `trial-criterion-11-spec-0013-1c3ea4` mang nhánh
  của PR #100, đã gộp; `outside-plugs-spec` mang nhánh của PR #103, đã gộp; và `kit-trial-5-0`, sạch, không có commit
  nào ngoài nhánh chính, nhánh của nó đã mất trên remote. Trên remote còn mười tám nhánh đã gộp chưa dọn.

Thứ không theo sang tài khoản mới: các phiên phụ (mười tám phiên đã lưu trữ, hai phiên chưa lưu trữ là lát 2 của mục 9.2
và lượt thử 15, đếm lúc đổi tài khoản), và ba artifact Claude Design của lần thử tay ngày 2026-11-20. Địa chỉ riêng của các artifact ấy không
được ghi vào kho.

Kiểm máy: `make setup` rồi `make check` phải xanh, 0 bài bỏ qua.

## Đọc theo thứ tự này

1. Trang này.
2. `AGENTS.md` và `CLAUDE.md` ở gốc kho: lệnh, luật, ngôn ngữ.
3. `make plan`: kế hoạch chính thức (`docs/plan/plan.json`), giai đoạn đang mở, việc của nó, việc chờ chủ kho và việc
   gác lại theo nhóm.
4. `wiki/specs/0014-outside-plugs-set-up-in-one-sitting.md`: đề bài đã duyệt của giai đoạn đang mở, với bảy lời đáp
   của chủ kho và các lời chủ kho thêm trong ngày. Rồi các quyết định của phần đã dựng: `wiki/decisions/0088-…` (số đo
   của hệ Claude), `0089-…` và `0090-…` (lệnh `plugs`), `0091-…` (cầu nối vào), `0092-…` (cầu nối ra), `0093-…` (gửi
   ra ngoài), `0094-…` (câu hỏi đi theo phích, chọn lại) và `0095-…` (lời chủ kho ghi kèm nơi đến).
   Giai đoạn 6 đã đóng: đề bài của nó là `wiki/specs/0013-…`, quyết định `0085-…` tới `0087-…`.
5. `wiki/index.md` khi cần lý do của một quyết định.

## Kho này là gì

Một plugin Claude Code (`plugins/design-assembly/`, bản 0.48.0) dẫn người dùng tới một design system nằm ngay trong kho
của họ, để Claude Code dựng màn mà không phải đoán. Ứng dụng React ở gốc kho là bản cài đặt đối chứng: plugin sinh gì
thì hiện ở đó và được `make check` chấm.

Mười sáu lệnh, chung một khế ước gọi (thoát 0 xong, 1 chờ người, 2 gọi sai): `status`, `audit`, `new`, `adopt`,
`decide`, `upgrade`, `handoff`, `find`, `intake`, `inventory`, `change`, `brief`, `review`, và ba lệnh của giai đoạn
10: `plugs`, `bring-in`, `bring-out`.

Số bản plugin do cổng giữ. Sửa `templates/` hay `scripts/` thì theo đúng thứ tự: `make format`, `make design-apply`,
`make plugin-version VERSION=x.y.z`, `make design-apply`, `make check`.

## Trạng thái lúc bàn giao

- **Nhánh chính** ở `13f3cce` cộng PR mang bản cập nhật này. `make check` xanh cuối ngày 2026-11-23; plugin 0.48.0
  có 1169 bài kiểm, 0 bài bỏ qua. Không PR nào khác đang mở ở kho này.
- **Kế hoạch: 49 trên 54 mục.** Chín giai đoạn đã đóng, chứng cứ ghi ở `closed` của từng giai đoạn: 0 và 1 (16/11),
  2 (17/11), 8 (18/11), 3 (19/11), 4 (20/11), 5 (21/11), 9 (22/11), 6 (23/11).
- **Giai đoạn 6** «Hai kho bên cạnh gọi và đọc» đóng ngày 2026-11-23, trong PR mang bản cập nhật này: 6.0 (đề bài
  0013, đã duyệt), 6.1 (Repo Standards gọi plugin, ba lát ở hai kho), 6.2 (kit đọc sổ màn, PR #27 của kho kit) và 6.3
  (tài liệu kiến trúc). **Dòng «xong khi»** có chứng cứ là lượt thử cuối (`docs/trials/born-through-repo-standards.md`,
  PR #100): phiên điều phối soát độc lập, chạy lại ba lệnh trên một bản sao của repo vừa ra đời và ra đúng kết quả đã
  ghi. Điều còn biết lúc đóng nằm ở `closed` của giai đoạn, đáng nhớ nhất: hai plugin được nạp trước cho phiên chạy,
  còn lối của người dùng trên máy mới thì chưa chứng.
- **Giai đoạn 10** «Cắm đồ bên cạnh» là giai đoạn đang mở, theo đề bài 0014 chủ kho duyệt ngày 2026-11-23 (PR #103,
  do một phiên hỏi đáp viết; phiên điều phối không soát PR ấy). Xong ba trên năm mục: 10.0 (đề bài), 10.1 (bước chọn
  phích) và 10.3 (cầu nối vào). Mục 10.4 (cầu nối ra) đã dựng cả hai lát, còn lượt thử có người của dòng «xong khi».
  Mục 10.2 đang làm: một trên bảy phích đã đo, là hệ «Design System» của Claude (quyết định 0088). Giai đoạn 7 «Lõi
  của họ sản phẩm» đứng sau nó.
- **Cổng của kho này:** 43 quyết định giữ bằng 83 lệnh kiểm. `status --roles` in «33 trên 33 giá trị có lời chủ repo».
  `status` in bộ sổ lúc ra đời đủ cả 7 sổ.
- **Hàng chờ và phiếu quyết định của plugin** (lệnh `decide`): không câu nào chờ chủ kho. Hai quyền chỉ chủ kho cho, từng bước một: mọi bước ở Inventory,
  delivery-loop và Repo Standards; và chạy phép đo token chính thức.
- **Sổ giới hạn:** 414 dòng, 321 đang mở, 20 mức nặng; 22 dòng mở trong ngày 2026-11-23, phần lớn của giai đoạn 10
  (vùng `capabilities`). **Việc gác lại:** 14 mục trong sáu nhóm.
- **Lượt thử:** 16 lần, 31 dòng ở `docs/trials/results.tsv`. Vai dựng màn: lần 11 tới 14 cho 9, 11, 14, 13 chỗ phải
  đoán. Vai dẫn dắt: lần 15 và 16 cho 10 và 8. Ngoài chuỗi đếm ấy có hai bản ghi của ngày 2026-11-23: lượt thử cuối
  của giai đoạn 6 (`born-through-repo-standards.md`) và số đo hệ của Claude (`claude-design-system-measured.md`).

### Ngày 2026-11-23, giai đoạn 10

Mười hai PR, từ plugin 0.37.0 tới 0.48.0. Một phiên phụ dựng; chủ kho nói thẳng với phiên ấy từng lời dựng và phần lớn
lời gộp. Phiên điều phối soát độc lập, sáu PR đầu là soát sau khi gộp.

- **Mục 10.1, bước chọn phích** (PR #106 và #107, quyết định 0089 và 0090): lệnh `plugs` bày hai mươi ổ với phích của
  plugin và các ứng viên ngoài, mỗi ứng viên có trạng thái, nhãn đo và điều nó cần; hỏi tối đa bốn câu một lượt, chỉ ở
  ổ có ứng viên đã đo và có mặt; lời đáp thành dòng `plug-<ổ>` của sổ quyết định. Skill truyền phiên có skill và máy
  chủ nào; phích đã chọn mà vắng thì lùi về phích của plugin và nói đang lùi; có trang toàn cảnh; `new` và `adopt` gọi
  bước một lần.
- **Mục 10.3, cầu nối vào** (PR #108, quyết định 0091): lệnh `bring-in` đọc tệp token, `DESIGN.md`, bản xuất biến và
  một mẫu hệ của Claude thành một hướng ứng viên; biểu thức thành giá trị cuối; giá trị ngược sổ thành câu hỏi.
- **Mục 10.4, cầu nối ra** (PR #109 và #110, quyết định 0092 và 0093): lệnh `bring-out` sinh `DESIGN.md` và bộ hệ dưới
  `design/export/system/` từ sổ, cổng đỏ khi bản xuất cũ hay bị sửa tay. `bring-out --send <phích>` giữ lời cho phép
  gửi ra ngoài: script không tự gửi gì, chỉ in gửi gì và đi đâu khi đã có dòng cho phép; skill gửi, có người xem.
- **Bảy PR sửa sau khi soát** (PR #111 tới #117, quyết định 0094 và 0095), mười tám điểm:
  - `plugs`: câu hỏi bị rút khi phích của nó rời đi; `--reask <ổ>` để chọn lại, in dòng nào rời sổ;
  - `bring-in`: đọc `rgb()`, `hsl()` và hex tám chữ số, không bao giờ lấy màu của vai khác thay màu chính; câu hỏi
    không còn mang đường dẫn của máy;
  - bản xuất đứng được trên bản clone mới (sổ linh kiện không nằm trong git), tên từ sổ được bọc;
  - lời cho phép chỉ tính cho đúng các tệp và nơi đến dòng sổ ghi; «giữ khuyến nghị» tính theo luật, không theo tệp
    câu hỏi; lời chủ kho trong tệp phích ghi kèm nơi đến lúc nói, và bài kiểm của plugin đỏ khi nơi đến đổi mà lời
    chưa được nói lại.
- **Chưa chứng:** cầu nối vào và ra mới chạy trên mẫu dữ liệu, chưa có bản xuất thật từ Claude Design hay Figma; bộ
  kiểm chính thức của `DESIGN.md` chưa chạy (cần mạng); chưa lần gửi thật nào; lộ trình soát màn với phích vắng mặt
  mới thử ở mức hàm.
- **Chưa có lời đáp của chủ kho**, ngoài lời gộp: sáu «quyết định cho chủ repo» trong mô tả PR #106 (đáng chú ý:
  `design-critique` được coi là đã đo theo quyết định 0073) và bốn trong PR #110.

### Ngày 2026-11-22, sau khi đổi tài khoản

- **Kho chuyển vào `~/dev`** (PR #92, cùng trang bàn giao).
- **Đề bài 0013** cho giai đoạn 6, chủ kho duyệt và đáp cả tám câu theo khuyến nghị («Duyệt cả tám»); câu 1 là lời duyệt
  kiến trúc (PR #93). Ba vai giữ nguyên: plugin ghi bộ sổ, Repo Standards gọi, kit nghiệm thu đọc. Sàn thiết kế không
  chuyển nhà ở giai đoạn này.
- **Lát 1 của mục 6.1** (PR #94, quyết định 0085, plugin 0.34.0): `adopt --starter` đặt bộ sổ lúc ra đời trên một repo
  vừa có sàn mà không hỏi ai; giá trị nhận trên sàn ghi đích danh là của sàn, nên lối dẫn dắt viết đè được; hợp đồng
  đánh dấu sổ nào có từ lúc ra đời; `status` nói bộ sổ đủ hay thiếu. Bộ sổ lúc ra đời là bảy sổ, hẹp hơn khuyến nghị
  của câu 3: bản thiết kế, sổ nguồn và trang kiểu màn cần lời người. Chủ kho được báo điều này trước khi commit.
- **Lát 2 của mục 6.1** (PR #96, quyết định 0086, plugin 0.35.0), dựng ở một phiên phụ:
  - `upgrade` ghi cả bước cổng, và nêu từng dòng của bước cũ sẽ mất trước khi ghi; giới hạn `upgrade-leaves-gate-step`
    đóng.
  - Bốn việc của chỗ giáp: bốn khoá của `affected` được ghim; bước cổng khai đích dẫn xuất vào danh sách chung của Repo
    Standards; mọi chỗ plugin đọc Makefile và `mk/` gom về một mô-đun, kèm tệp liệt kê `references/host-strings.json`;
    `status` trên repo chưa có sàn kết bằng câu nói điều còn thiếu.
  - Lệnh đọc màn `tools/design-assembly/screen-facts.mjs` (`make design-screen-facts`), để kit nghiệm thu gọi. Sổ viết
    khoá theo cách riêng mà không khai thì lệnh nêu khoá nó không tìm thấy (`keys_not_found`), không trả danh sách rỗng.
- **Mục 6.3** (PR #97): tài liệu kiến trúc vẽ lại theo mười giai đoạn của kế hoạch chính thức; bảng khái niệm ghi kit
  nghiệm thu đọc sổ màn và trạng thái qua lệnh đọc màn.
- **Lát 3 của mục 6.1, ở Repo Standards** (PR #84 của kho ấy, gộp ở `9ad1ed6`), dựng ở một phiên phụ sau lời cho phép
  của chủ kho cho đúng lát ấy:
  - Lối `new` của nó bật plugin trong repo, gọi `adopt --starter` sau khi đặt sàn và viết miền nghiệp vụ, trước bước
    kiểm; cuối cùng mời đi tiếp một lần, ngay hay để sau.
  - Lối `adopt` của nó gọi `audit` rồi `adopt` của plugin; `doctor` nêu sổ thiếu và bản công cụ tụt, chỉ tới `upgrade`.
  - Bài kiểm chỗ giáp của kho ấy ghim bằng mẫu dữ liệu, đọc ở plugin 0.35.0: bảy sổ lúc ra đời, các chuỗi plugin đọc,
    đích dẫn xuất của bước cổng, vị trí lời gọi trong ba lối.
- **Sửa sau khi soát lát 3** (PR #98, quyết định 0087, plugin 0.36.0). Phiên điều phối dựng một repo thật bằng Repo
  Standards với màu thương hiệu và thấy `adopt --starter` từ chối nó, tức repo ấy ra đời không có sổ. Nay lối đặt sổ
  đặt bộ sổ trên mọi repo; giá trị chỉ được ghi là của sàn khi repo chưa có gì của riêng nó. Ở repo có màu thương
  hiệu, bước kế là `adopt` (hỏi người màu ấy có phải màu đã chốt không), không phải lối dẫn dắt; lối `new` của Repo
  Standards chọn lời mời theo câu trả lời màu thương hiệu lúc đặt repo.
- **Một PR không qua phiên điều phối** (PR #99, plugin 0.36.1, ngoài kế hoạch): bộ đọc trang khởi động của Vite bỏ chú
  thích như trình duyệt làm. Một phiên khác làm theo lời chủ kho khi đưa plugin lên bản mới ở Inventory; phiên điều
  phối chỉ đọc dòng nhật ký của nó, không soát.
- **Thêm một PR không qua phiên điều phối** (PR #101, plugin 0.36.2, ngoài kế hoạch, gộp ngày 2026-11-23): trang luật
  nêu đúng phông mà trình nạp phông của bản dựng đặt, và sổ bàn giao vẽ bảng thành bảng. Cũng do phiên đưa plugin lên
  bản mới ở Inventory làm; phiên điều phối chỉ đọc dòng nhật ký của nó, không soát.
- **Lát 4, ở kho kit** (mục 6.2): dựng ở một phiên phụ sau lời cho phép của chủ kho cho đúng lát ấy; chủ kho ký hai
  cổng của kit; PR #27 của kho ấy gộp ngày 2026-11-23. Xem «Việc kế».
- **Lượt thử cuối** (tiêu chí 11): một phiên khác đã chạy, phiên điều phối soát độc lập, PR #100 gộp ở `8d4db21`.
  Xem «Việc kế».

### Hai ngày trước đó làm được gì

- **Giai đoạn 5:** lệnh `brief` (phiếu mười hai ô cho một màn), lệnh `review` (soát màn đã vẽ bằng hình), bảng năng
  lực, và bài kiểm trình duyệt theo vai (mở từng màn dưới từng vai, nhận nút bằng dấu `data-model-action`).
- **Giai đoạn 9:** họ chữ là một lựa chọn và font vào qua sổ nguồn kèm ghim và giấy phép; bảng 31 vai màu, mỗi vai có
  nguồn nói được; tương phản đo mọi cặp ở cả hai giao diện; họ trung tính và tông trạng thái do công thức viết.
- **Kho này đã đáp:** giữ font của sàn; trung tính theo công thức, xám thuần; `--destructive` và năm vai biểu đồ giữ
  của sàn; thanh bên đi theo màu chính; font Geist dùng theo SIL Open Font License 1.1; màu gốc `#0246ff` là lời chủ
  kho.

## Việc kế

Đề bài 0013 chia giai đoạn 6 thành sáu PR ở ba kho. Cả sáu đã gộp. Hai việc sau cùng, ghi lại để phiên sau biết chúng
đã được chứng thế nào:

1. **Kit nghiệm thu: bên đọc** (lát 4, mục 6.2, tiêu chí 9 và 10): **đã gộp.** PR #27 của kho kit gộp ngày 2026-11-23
   ở `b0f88c4`, từ đầu nhánh `ce649fd`, sau khi CI của PR xanh ở đúng đầu ấy. Lời gộp là dòng «gộp: khi CI xanh» chủ
   kho gõ trong lệnh ký Cổng Bằng chứng của kit (đã đối chiếu bản ghi của phiên lát ấy).
   - Kit đi theo vòng của chính nó, vòng `dac-ta-ux-doc-so-man`. Nó có lệnh
     `plugins/acceptance-gate/scripts/so-man.cjs` với hai lối, một lối điền sẵn kiểm kê màn và mã trạng thái từ lệnh
     đọc màn của plugin, một lối kiểm bảng trạng thái so với sổ; và một khối thông tin trên thẻ Cổng Phạm vi, không
     chặn cổng hay lệnh gộp nào. Ở repo không có lệnh đọc, hai lối im và thoát 0.
   - **Phiên điều phối đã soát độc lập ở `4625ed4`** (2026-11-23), trên một bản sao bỏ đi của kho kit:
     - bài kiểm của lát chạy đủ 64 ca, không ca nào đỏ (bản sao phải có git, ba ca cần gốc nhánh);
     - lệnh của kit gọi lệnh đọc màn thật của kho này: điền đúng 2 màn và 18 mã trạng thái, bảng nó điền kiểm ra khớp;
     - ba lỗi cố ý (trạng thái sổ không có, màn sổ không có, thiếu trạng thái sổ bắt phải có) đều đỏ, nêu đích danh.

     Hai commit sau bản ấy chỉ thêm bốn dòng vào sổ giới hạn của kit và ghim lại bằng chứng. Sau khi gộp, nhánh chính
     của kho kit (đọc qua GitHub) giữ đúng lệnh và bộ bài kiểm đã soát.

   - CI nhánh chính của kho kit ở `b0f88c4` xanh (đọc qua GitHub ngày 2026-11-23): bốn bước xanh, một bước bỏ qua.
   - Chưa chứng: cả vòng của kit chạy trên một repo thật có lệnh đọc màn.
   - PR #25 của kho kit mở do một lần bấm nhầm và đã đóng theo lời chủ kho. PR #26 của kho ấy là việc khác của chủ kho,
     đã gộp.
   - Tên màn ở hàng kiểm kê là điều sổ màn ghi ở `title`. Ở kho này đó là khoá chữ (`overdueTitle`), không phải tên
     người đọc được: chưa ai quyết lệnh đọc màn có nên đổi khoá thành chữ không.
   - Kit không biết cách viết khoá riêng của từng repo: nó đọc `keys_not_found` để biết khi nào câu trả lời thiếu. Ở
     repo kiểm chứng, lệnh đọc màn chưa cho mã trạng thái nào, vì repo ấy giữ trạng thái ở một trang chữ.
   - Giới hạn `nothing-declared-to-kit` đóng ngày 2026-11-23 và thu hẹp thành `design-floor-not-declared-to-kit`, theo
     tiêu chí 13. Câu «chưa khai gì» hết đúng: kho này cài kit từ ngày 2026-11-20 và khai các lệnh cổng với nó, và kit
     nay đọc màn qua lệnh của plugin mà không cần khai. Điều còn hở: `_acceptance/config.yaml` không khai bề mặt thiết
     kế, tệp token hay sổ linh kiện, nên lệnh đọc bậc của kit (`design-floor-bac.mjs --root . --json`, kit 3.0.0) trên
     kho này vẫn trả bậc M0. Khai hay không là việc của chủ kho (quyết định 0009). Sửa sổ giới hạn không cần bản plugin
     mới: cổng chỉ đòi lên bản khi `templates/` hay `scripts/` đổi.
2. **Lượt thử cuối** (tiêu chí 11, dòng «xong khi»): **đã gộp.** Một phiên khác, không phải phiên viết trang này, chạy
   ngày 2026-11-23; PR #100 gộp cùng ngày ở `8d4db21`, sau khi CI xanh ở đúng đầu nhánh đã soát (`f70c45d`).
   - Bản ghi `docs/trials/born-through-repo-standards.md` nói đạt: một thư mục rỗng ra đời qua lối `new` của Repo
     Standards với plugin 0.36.1, hai plugin thật, không ai gõ lệnh nào của plugin; sau đó `status` in đủ bảy sổ và
     cổng của repo mới xanh. Tốn 3,47 USD. Nó ghi lời cho chạy của chủ kho, trần 40 USD.
   - **Phiên điều phối đã soát độc lập** (2026-11-23), trên một bản sao của repo vừa ra đời:
     - `status` của plugin ở đúng bản đã dùng in ra khớp từng chữ với đầu ra đã lưu;
     - `make check` của repo ấy thoát 0, và `doctor` của Repo Standards không thấy sổ nào thiếu;
     - bản ghi từng bước cho thấy lời gọi plugin do `new` phát, ở lần gọi công cụ thứ 35 trên 44;
     - lời cho chạy của chủ kho có trong bản ghi của phiên Repo Standards, trước lúc lượt chạy bắt đầu.
   - Ba điểm nên sửa, phiên lượt thử đã sửa theo lời chủ kho («Gửi sang sửa»): bản ghi nay nói phiên chạy không phải
     phòng sạch (một hook của máy đưa vào bản tóm tắt của một phiên trước, không bảo gọi plugin), chép nguyên văn lời
     nhắc, và dòng nhật ký ghi đúng là tiêu chí của giai đoạn.
   - Nó nói điều nó không chứng: lối của người dùng trên máy mới, nơi plugin chỉ bật từ phiên sau; một phiên trên máy
     không có plugin hay hook riêng; và một repo ra đời có màu thương hiệu.
   - PR ấy thêm một việc gác lại: ba bằng chứng của sàn mà `adopt --starter` không giữ được.

Giai đoạn 6 đóng ngày 2026-11-23: ngày và chứng cứ nằm ở `closed` của giai đoạn trong `docs/plan/plan.json`. Tài liệu
kiến trúc còn vẽ giai đoạn 6 đang mở, theo kế hoạch đọc ngày 2026-11-22, và chưa có giai đoạn 10; việc vẽ lại đã vào
việc gác lại.

**Việc kế là hai mục còn lại của giai đoạn 10**, theo đề bài
[0014](../wiki/specs/0014-outside-plugs-set-up-in-one-sitting.md). Cả hai cần lời chủ kho trước khi chạy:

1. **Mục 10.2, đo các phích ngoài** theo bốn thước, trên bản sao bỏ đi bằng đề chuẩn, mỗi phích một bản quyết định.
   Thứ tự chủ kho chốt: Claude Design (đã đo), rồi ReUI qua `intake`, frontend-design ở ổ dựng màn, Stitch qua
   `DESIGN.md`, rồi Open Design, Figma và Mobbin. Mỗi lượt đo hỏi chủ kho trước, kèm ước tính; lượt đo Claude Design
   tốn khoảng 228 nghìn token. Phích nào cần tài khoản hay gửi dữ liệu ra ngoài thì nói trước gửi gì, đi đâu.
2. **Mục 10.4, lượt thử của dòng «xong khi»** (tiêu chí 13): trên một repo mới, có người, chủ kho chọn phích cho các ổ
   trong một lượt không quá bốn câu, và một màn dựng qua phích ngoài đã chọn vẫn qua cổng, số chỗ đoán không tăng, số
   lần quyết thay bằng 0. Hôm nay lệnh `plugs` chưa hỏi câu nào trên repo thật: hai phích đã đo chỉ có ở phiên, và chỉ
   hệ của Claude là khuyến nghị được, ở ổ bàn giao và ổ tài sản thương hiệu.

Sau hai mục ấy: đóng giai đoạn 10, theo lời chủ kho, rồi giai đoạn 7 «Lõi của họ sản phẩm», cần chủ kho tạo repo cho
lõi.

Từ ngày 2026-11-24 kế hoạch có thêm giai đoạn 11 «Chọn trước, tạo sau» (đề bài 0015, chủ kho đã duyệt), mở song song
giai đoạn 10 theo lời chủ kho («Gửi, mở song song») và đứng trước giai đoạn 7. Bảy mục của nó làm được từ ngày ấy,
mỗi lát một PR gộp theo lời chủ kho; `make plan` in trạng thái từng mục.

Ngoài giai đoạn đang mở:

- **Một việc nhỏ còn nợ, ngoài kế hoạch:** lệnh `status` thường chưa nêu các dòng chưa trọn của `status --roles`
  thành bước kế. Ghi ở `wiki/log.md` ngày 2026-11-22; chưa dựng.
- **Việc gác lại** nằm ở `parked` của `plan.json`, xếp theo sáu nhóm; `make plan` in chúng. Chỉ làm khi một giai đoạn
  đụng tới hoặc chủ kho bảo. Nhóm mới «Sàn thiết kế chuyển nhà» cần một đề bài riêng.

### Đang chờ lời chủ kho

- Mỗi lượt đo phích ngoài của mục 10.2, và mỗi phích cần tài khoản hay gửi dữ liệu ra ngoài (giai đoạn 10).
- Lượt thử có người của mục 10.4, dòng «xong khi» của giai đoạn 10.
- Mục «Quyết định cho chủ repo» của PR #107, #108 và #109 (sáu, sáu và bốn điểm): chưa gom, chưa đáp.

Mười tám câu khác, chưa từng nằm trên hàng chờ của plugin, đã được gom thành một [trang câu hỏi gom cho chủ kho](owner-decision-sheet-2026-11-23.md) (không phải phiếu của lệnh `decide`) và chủ kho đáp cả mười
tám theo khuyến nghị ngày 2026-11-24; lời đáp nguyên văn và điều đổi ở tệp nào ghi ở trang ấy. Hai lời còn để lại việc, và một điều cần biết:

- Câu 4.4, linh kiện mẫu của dòng đặt tên đang chờ lên trang bằng chữ ẩn: một bản plugin mới, đã vào việc gác lại.
- Câu 5.2, dọn bốn thư mục làm việc và mười tám nhánh đã gộp trên remote: có lời cho dọn, **sau khi hai phiên đo của
  mục 10.2 xong**; mỗi thư mục xem sạch trước khi bỏ, kể lại từng cái đã xoá. `kit-trial-5-0` sạch, nhánh của nó đã
  mất trên remote; ba thư mục kia mang nhánh đã gộp.
- Câu 3.3, khai phần thiết kế với kit nghiệm thu: từ nay mỗi vòng nghiệm thu của kit trên kho này, ở bước S1, ghi
  `design-floor.json` và một dòng `usage-report.md` vào hồ sơ của vòng, và lần đầu trên máy tải qua mạng một chỉ mục
  tri thức đã ghim (`DESIGN_FLOOR_KHONG_MANG=1` cấm tải); vòng chạm màn mà hồ sơ không có lượt chấm thiết kế thì dừng ở
  S4. Câu hỏi chủ kho thấy chỉ nêu bậc; trang câu hỏi ghi phần này sau lời đáp, ngày 2026-11-24.

## Cách đã làm ở giai đoạn 5, 9, 6 và 10

Một vòng lặp, mỗi bước có lời chủ kho:

1. Máy viết **đề bài** (một trang dưới `wiki/specs/`) kèm các câu hỏi, mỗi câu một khuyến nghị. Chủ kho duyệt.
2. Một **phiên phụ** dựng một lát, bài kiểm viết trước, tự mời một người soát độc lập, rồi mở một PR.
3. Phiên điều phối **soát PR** theo `.claude/skills/review-change`: đặt bản checkout chính lên đầu nhánh của PR (không
   gắn nhánh), chạy `make check`, thử hành vi trên bản sao bỏ đi dựng bằng `git archive HEAD | tar -x`, rồi trả bản
   checkout về. Chỉ báo, không sửa.
4. Điểm cần sửa thì gửi lại phiên dựng, kèm **nguyên văn lời chủ kho**; kiểm lại trước khi báo xong.
5. **Gộp** khi chủ kho bảo và CI đã xanh ở đúng đầu nhánh.

Điều rút ra từ vòng lặp ấy:

- Báo cáo của một phiên phụ là báo cáo, chưa phải bằng chứng. Hai lỗi thật đã được tìm ra khi soát lại: cổng sập khi
  thư mục thực thể có thư mục con, và phép kiểm «font được nạp» cho xanh sai trên nền dựng thứ hai.
- Người soát độc lập của lát 1 giai đoạn 6 tìm ra một lỗi thật mà bài kiểm viết trước không bắt: một dấu «của sàn»
  chung cho cả danh sách giá trị đã nhận, khiến giá trị riêng của repo có thể bị viết đè. Đưa cho người soát bản thay
  đổi và đề bài, không đưa kết luận của mình.
- Ở lát 2, phiên điều phối chạy lệnh đọc màn, chỉ đọc, trên repo kiểm chứng và thấy điều cả bài kiểm lẫn người soát
  của phiên dựng bỏ sót: lệnh trả mọi màn không hành động mà vẫn thoát 0. Thử lệnh mới trên một repo thật khác kho này
  trước khi tin nó.
- Lời chủ kho gõ trong phiên phụ có thể tới trước tin của phiên điều phối: ở lát 2, PR mở theo lời «Commit và mở PR»
  trong phiên phụ, trước khi điểm cần sửa tới nơi. Bản sửa đi thành commit thứ hai của cùng PR, sau lời «Đẩy bản sửa».
- Ở lát 3, bài kiểm của kho kia xanh vì chỉ dùng mẫu dữ liệu, đúng như đề bài đòi. Phiên điều phối dựng một repo thật
  bằng lối của kho kia rồi gọi plugin thật lên nó, và thấy repo có màu thương hiệu bị từ chối. Mẫu dữ liệu ghim hình
  dạng, không ghim hành vi: mỗi lát ở kho kia cần một lần chạy thật ở phía này khi soát.
- Lời cho phép ở một kho bên cạnh chỉ phủ đúng lát được hỏi. Lát gộp xong thì kho ấy lại là chỉ đọc.
- Chủ kho có thể nói thẳng với một phiên phụ. Khi phiên phụ ghi «chủ kho đã đáp», mở bản ghi của phiên ấy xem câu ấy
  có thật do chủ kho gõ không, rồi mới dựa vào.
- Ở giai đoạn 10, chủ kho nói thẳng với phiên dựng cả lời dựng lẫn lời gộp, nên sáu PR gộp trước khi phiên điều phối
  soát. Soát sau khi gộp vẫn đáng làm: nó tìm ra mười tám điểm, trong đó có chỗ lời cho phép gửi ra ngoài còn hiệu
  lực khi nơi đến đổi. Điểm tìm ra đi thành PR sửa riêng, soát lại ở đúng đầu nhánh rồi mới gộp.
- Khi nhiều PR cùng lên bản plugin, chúng xếp chồng: gộp theo thứ tự, trỏ PR kế về nhánh chính sau mỗi lần gộp, và so
  nội dung nhánh chính với đỉnh chồng đã soát.
- Một lượt soát giao cho tác tử con cũng là báo cáo, chưa phải bằng chứng: phiên điều phối tự tái hiện từng phát hiện
  trên một bản sao sạch trước khi báo chủ kho. Bản sao sạch (`git archive`, không có tệp nào ngoài git) đã lộ ra việc
  bản xuất phụ thuộc sổ linh kiện, tệp chỉ cổng kiểm mới sinh.
- Ở phần dữ liệu rời máy, hỏi «điều gì còn nhớ sau bước này»: một luật chỉ sống trong một câu hỏi thì mất khi câu hỏi
  ấy được trả lời. Ba vòng sửa của phần gửi ra ngoài đều là cùng một gốc ấy.
- Một lượt thử độc lập tốn token: hỏi chủ kho trước mỗi lượt, kèm ước tính. Đề chuẩn dưới `docs/trials/briefs/` đưa
  nguyên văn; màn của đề không bao giờ dựng trong kho này.

## Quyền và cổng

- **Phiên mới hỏi lại trước lần gộp đầu tiên của mình.** Từ ngày 2026-11-20, chủ kho đáp từng lần gộp («Gộp khi xanh»,
  «Kiểm lại và gộp»); một lời như vậy chỉ phủ đúng PR được hỏi. Các PR ngày 2026-11-22 ở kho này (#92 tới #98) và PR #84 ở Repo
  Standards đều gộp theo lối ấy; PR #99 và PR #101 do một phiên khác gộp.
- **Commit và mở PR cũng hỏi từng lần** («Commit và mở PR»). Việc viết đề bài, dựng một lát, hay mở một phiên phụ đều
  bắt đầu bằng một lời của chủ kho cho đúng việc ấy.
- Lời cũ của chủ kho ngày 2026-11-15, cho phiên điều phối toàn quyền xếp và gộp, ghi ở bản trước của trang này (xem
  lịch sử git). Nó được nói với một phiên khác và **không theo sang phiên mới**.
- **Không bật tự gộp, không ngồi hỏi CI.** Đọc CI một lần khi được gọi; chưa xanh thì nói vậy và chờ chủ kho nhắn lại.
- **Cổng**, tức chỗ luôn cần lời chủ kho: việc kế hoạch ghi «needs the owner»; hàng chờ; thay đổi `ontology/`; mọi
  bước ở Inventory, delivery-loop, Repo Standards; việc ngoài kế hoạch làm chậm một mục; việc khó đảo; lượt thử tốn
  token; cài gói mới.
- **Inventory:** chủ kho cho phép làm hai mục gác lại của nhóm «Repo kiểm chứng» ngày 2026-11-21 («Tôi cho phép»), và
  mỗi bước ở repo ấy vẫn nêu trước khi làm. Hai repo của giai đoạn 2 (floorplanstudio, crm-onehub) chỉ đọc.
- **Máy không trả lời hộ chủ kho.** Lời đáp của chủ kho ghi qua `decide`, kèm tên và ngày; tên đang dùng trong sổ là
  «Manh Phan». Giấy phép, lựa chọn thiết kế và chữ ký là lời của người.

## Cách chủ kho muốn làm việc

- Trả lời **tiếng Việt**, bằng **tiếng sản phẩm**: bỏ hết tên tệp, tên hàm đi thì câu vẫn phải có nghĩa.
- Chạy hết rồi mới hỏi. Kết bài **tối đa một quyết định**, trả lời một chạm; một khuyến nghị kèm căn cứ, không bày
  menu.
- Việc đảo được và máy chắc thì làm, báo sau. Việc phán xét, trách nhiệm hay khó đảo thì hỏi trước.
- Báo cáo trung thực: nói rõ điều chưa làm và điều chưa tự kiểm; điều đã nói hoá ra sai thì nói lại ở lượt sau.
- Mỗi nhánh có một commit mang `Plan: <mục>` hoặc `Plan: off-plan — <lý do>`; việc ngoài kế hoạch nêu nó thuộc giai
  đoạn nào và làm chậm mục nào.
- Chỉ commit hay đẩy khi chủ kho bảo. Mô tả PR viết tiếng Việt.

## Ràng buộc cứng

- **Thư mục `plugins/` chỉ viết tiếng Anh, không nêu tên sản phẩm hay kho của chủ kho.** Tên thư viện bên thứ ba chỉ
  nằm trong bộ chuyển hoặc dưới `plugins/design-assembly/references/plugs/`.
- **Không sửa năm tệp của Repo Standards**: khối lint của sàn, `tools/design_guards.mjs`, `tests/e2e/floor.spec.ts`,
  `mk/design.mk`, `.claude/rules/ui.md`. Không sửa `.github/workflows/`.
- **Thay đổi `ontology/` cần người duyệt**, làm qua skill `/ontology-add`.
- **Địa chỉ thư của chủ kho là riêng tư**: không ghi vào tệp nào, không gửi ra dịch vụ ngoài. Một ngoại lệ, theo lời
  chủ kho ngày 2026-11-22 («Giữ như lệ kit»): dòng chủ của hợp đồng nghiệm thu ở kho kit giữ địa chỉ theo mẫu của kho
  ấy; không gỡ, không hỏi lại. Ở mọi chỗ khác luật vẫn giữ.
- Không gửi hình của một repo ra dịch vụ ngoài; mắt soát chạy trong phiên của chủ kho.
- `make check` xanh trước khi nói xong; mỗi việc một dòng `wiki/log.md`; lựa chọn đáng kể thì một bản ghi quyết định;
  lỗi lọt qua mọi lệnh kiểm thì ghi một dòng ở `design/escapes.md` trước khi sửa.
- Gộp PR: `gh pr merge <n> --repo phanlemanh/design-assembly --merge --match-head-commit <sha đủ 40 ký tự>`, rồi
  `git switch main` và `git pull --ff-only`.

## Bẫy đã gặp

- **Dòng `Plan:` phải nằm ở đoạn cuối của thông điệp commit**, liền với dòng đồng tác giả, không có dòng trống ở giữa.
  Sai thì `make check` đỏ sau khi commit dù trước đó xanh.
- **Một hook của máy từ chối lệnh nào có cả `git commit` lẫn một cờ `-n`** (nó đọc `grep -n`, `sed -n` thành
  `--no-verify`). Tách thành các lệnh riêng; commit bằng `git commit -q -F <tệp>`.
- `.claude/settings.json` của kho này từ chối `rm -rf`, đẩy ép, `git reset --hard`, đẩy thẳng `main`.
- **zsh** không tự mở mẫu tên tệp không nháy trong tham số: viết `--include="*.mjs"`.
- **Bài kiểm của plugin đếm ít hơn trong một thư mục làm việc** dưới `.claude/worktrees/` so với bản checkout chính,
  vì gói cài ở đó khác. Con số của CI và của bản checkout chính mới là số để dựa vào.
- **Hai lượt chạy trình duyệt cùng lúc tranh nhau.** Chờ `make check` xong rồi mới chạy thử trình duyệt trên bản sao.
- **PR xếp chồng:** PR nhắm vào nhánh của một PR khác phải được chuyển đích sang `main` sau khi PR dưới gộp.
- **Hai PR cùng thêm một dòng đầu `wiki/log.md` sẽ xung đột.** Gỡ bằng cách giữ cả hai dòng.
- **Chứng một điều «không có» cần biết gói ngoài làm gì thật.** Đọc mã hay tài liệu đi kèm gói trước khi viết luật dựa
  vào nó; lỗi font ở trên đến từ một giả định về bộ nạp font.
- **Thư mục tạm của phiên mất theo phiên.** Thứ cần đo lại phải là một lệnh trong kho.
- Sau `make format`, chạy `make design-apply` rồi mới `make check`, để bản công cụ trong kho khớp bản mẫu của plugin.
- Đổi hình dạng một sổ hay một lệnh kiểm thì bài kiểm cũ của plugin đỏ theo. Phân biệt kỳ vọng cũ với lỗi thật trước
  khi sửa bài kiểm.
- Từ một thư mục làm việc dưới `.claude/worktrees/`, đường `../onehub-inventory` không tới được repo kiểm chứng: truyền
  `REFERENCE_LEDGER=<đường tuyệt đối> ACCEPTANCE_KIT=<đường tuyệt đối>`.
- **Báo cáo của `status` phải vừa một màn hình, 40 dòng**, và một bài kiểm giữ điều ấy cùng danh sách khoá của kết quả
  máy đọc. Thông tin mới thì gộp vào một dòng đang có, như dòng bộ sổ lúc ra đời nằm trên dòng của nhịp «repo ra đời».
- **Mỗi `note` của sổ giới hạn là một câu**, mở bằng chữ hoa và kết bằng dấu chấm; mở bằng tên lệnh viết thường thì bài
  kiểm đỏ.
- `rm -rf` bị từ chối cả ở thư mục tạm: dựng bản sao bỏ đi bằng `mktemp -d`, mỗi lần một thư mục mới.
- **Bản checkout của kho bên cạnh trên máy có thể đứng sau nhánh chính trên GitHub.** Ngày 2026-11-23 bản của Repo
  Standards còn đứng trước PR #84. Đọc nhánh chính qua GitHub trước khi kết luận một lời gọi đã có hay chưa; không kéo
  về ở kho chỉ đọc.
- **Sau khi đặt sổ, dòng `next:` của `status` và `audit` trỏ tới `adopt` ở cả repo xám lẫn repo có màu thương hiệu.**
  Chỉ dòng của nhịp «repo ra đời» phân biệt hai trường hợp. Giới hạn `next-names-adopt-after-the-ledgers-are-laid`.
- **Ứng dụng có thể đặt một phiên phụ vào một thư mục làm việc có sẵn, mang tên việc cũ.** Kiểm nhánh và gốc của nhánh
  trước khi tin tên thư mục.
- Ngay sau khi đẩy một nhánh, lần đọc CI đầu có thể gặp lỗi tạm của GitHub hoặc chưa thấy lượt chạy nào. Đó không phải
  CI đỏ: nói đúng như vậy và chờ chủ kho nhắn lại.
