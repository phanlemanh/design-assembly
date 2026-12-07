---
type: decision
title: "Lời đáp ký bằng khoá của chủ repo: lớp ký của đề bài 0031 (mục 28.2, PR 2)"
links:
  - wiki/specs/0031-the-owners-words-go-through-their-channels.md
  - wiki/decisions/0186-the-owners-answers-go-through-their-channel.md
  - docs/trials/item-28-2-signed-tests-red-run.txt
sources:
  - plugins/design-assembly/templates/tools/design-assembly/signatures.mjs
  - plugins/design-assembly/templates/tools/design-assembly/answers.mjs
  - plugins/design-assembly/templates/tools/design-assembly/owner-calls.mjs
  - plugins/design-assembly/templates/tools/design-assembly/structure-record.mjs
  - plugins/design-assembly/scripts/owner-key.mjs
  - plugins/design-assembly/scripts/decide.mjs
  - plugins/design-assembly/scripts/answers-status.mjs
  - plugins/design-assembly/scripts/change.mjs
  - plugins/design-assembly/scripts/core-join.mjs
  - plugins/design-assembly/scripts/core-leave.mjs
  - plugins/design-assembly/tests/test-owner-answers-signed.mjs
  - plugins/design-assembly/tests/fixtures/owner-keys-sk/
  - "chủ repo, 2026-12-07: «Duyệt», đề bài 0031 (PR 307)"
---

# 0187 Lời đáp ký bằng khoá của chủ repo

## Status

Đã dựng, 2026-12-07, mục 28.2, PR thứ hai trong bốn PR của đề bài 0031, plugin 0.132.0. Theo đề bài chủ repo đã duyệt
(«Duyệt», 2026-12-07), M2 và M3 chưa gạch. PR đổi `references/contract.md` nên **chờ lời chủ repo**, không gộp theo quy tắc
sáu điều. Tờ điểm là PR thứ ba.

## Context

Lớp mặc định (0186) chặn lời viết tay ở năm chỗ, nhưng không chặn tác tử tự chạy `decide --answers` đứng tên anh hay tự tính
dấu `mark`: ai đọc `answers.mjs` cũng tính được. Đề bài 0031 cho anh một lớp thứ hai, tự bật ở repo nào anh muốn: mỗi lần đáp
mang chữ ký SSH của khoá người đáp. Bài kiểm đỏ trước: 14 trên 16 bài đỏ ở 0.131.0, hai bài xanh sẵn giữ làm bài canh (repo
không khoá vẫn như cũ) ([lượt đỏ](../../docs/trials/item-28-2-signed-tests-red-run.txt)).

## Decision

**Khoá của chủ repo** (cơ chế 3). `design/owner-keys` theo khuôn `allowed_signers` của OpenSSH: dòng đầu
`# design-assembly repo <32 chữ số hex>`, mã repo rút một lần; mỗi dòng sau là `"<tên>" <loại> <khoá>`, tên là chữ ở `by`.
`design/owner-keys.sig` là chữ ký của các byte ấy, không gian tên `design-assembly-owner-keys`. Chỉ
`decide --owner-key <tệp .pub> --by <tên>` viết hai tệp, trên một nhánh không mang lời đáp: lần đầu ký bằng chính khoá ấy, các
lần sau bằng một khoá có trong bản ở nhánh gốc; người đã có tên thì khoá được thay tại chỗ. Lệnh in loại khoá, dấu vân tay,
khoá có đòi chạm không, việc phải làm tiếp (commit riêng hai tệp, anh tự gộp), và lời khuyên của M3. Mã ở
`scripts/owner-key.mjs` và `templates/tools/design-assembly/signatures.mjs`.

**Ký và kiểm chữ ký** (cơ chế 4). Khi nhánh gốc có khoá, mọi lệnh viết tệp lời đáp (`decide --answers`,
`structure-record --said`, `change`, `core --settle`) thêm `repo` vào tệp, in đường dẫn và các dòng sẽ ký, rồi gọi
`ssh-keygen -Y sign` (không gian tên `design-assembly-answer`) với khoá của người ở `by`, ra `<tên>.json.sig`. Khoá tìm ở
`~/.ssh/*.pub` khớp khoá trong tệp, hay ở `ssh-agent` khi có. Ký không được thì không ghi tệp nào, kết 2, câu hỏi vẫn chờ.
Cổng (`decision-sheet`) ở repo ấy: mỗi tệp lời đáp nhánh thêm phải có chữ ký của khoá người ở `by` như nhánh gốc giữ, `repo`
đúng mã ở nhánh gốc, chữ ký kiểm qua trên đúng các byte của tệp; với khoá `sk-`, cờ có mặt. Tệp không qua thì không được nhận,
và lời nó mang đỏ như lời viết tay, nêu tệp và lý do. Phần khoá: nhánh viết `design/owner-keys` không mang lời đáp; không được
xoá, làm rỗng, bỏ hay thay chữ ký khi không có chữ ký của khoá nhánh gốc, hay đổi mã repo.

**`status`** (cơ chế 6, phần khoá). `answers:` nói «signed: …» ở repo có khoá, và nói khi `ssh-keygen` thiếu hay cũ hơn
OpenSSH 8.2. Dòng `owner key:` cho mỗi khoá, chỉ khi có tệp khoá; khoá `sk-` nói mọi lời đã ký có chạm hay bao nhiêu lời
không; khoá khác nói plugin không biết khoá có đòi chạm không. `--json` có thêm `owner_key` chỉ khi có khoá.

Repo không có `design/owner-keys` ở nhánh gốc chạy như 0.131.0 (bài 12 và 16, xanh sẵn).

### Các cách giả đã đóng

Mỗi cách là một phần của bài «in a signed repository an unsigned answer is refused, and every way of forging one» hay của bài
khoá, đỏ trên 0.131.0:

| Cách giả                                                     | Cổng nói                                               |
| ------------------------------------------------------------ | ------------------------------------------------------ |
| tệp lời đáp không chữ ký (kể cả tệp có dấu của lớp mặc định) | `…json: … no signature`                                |
| ký bằng khoá của tác tử                                      | `not signed by Owner's key on the main branch`         |
| nhánh thêm khoá của tác tử vào `design/owner-keys` rồi ký    | như trên (khoá nhánh thêm không tính), và phần khoá đỏ |
| chữ ký của repo khác (mã khác)                               | nêu mã repo                                            |
| sửa tệp sau khi ký, tính lại dấu                             | chữ ký không kiểm qua trên các byte                    |
| chép chữ ký của lời đáp khác sang                            | chữ ký không kiểm qua; tường đóng lại                  |
| xoá, làm rỗng, bỏ chữ ký, đổi mã của `design/owner-keys`     | nêu `design/owner-keys` hay chữ ký của nó              |
| khoá bảo mật ký không chạm (chữ ký mẫu)                      | `without a touch`                                      |

Chữ ký chép từ một `of` khác cũng rơi vào dòng «chép chữ ký»: chữ ký ký trên cả byte của tệp, `of` nằm trong đó.

### Máy chọn khi dựng, khai ra (anh gạch được)

- **Cờ có mặt đọc từ chính chữ ký.** `ssh-keygen -Y verify` nhận cả chữ ký `sk` không có cờ có mặt (đã thử trên OpenSSH
  10.2: hai chữ ký mẫu, có và không cờ, đều «Good»). Đề bài nói cổng đòi cờ ấy; máy đọc cờ từ khối `SSHSIG` của chữ ký, sau
  khi `ssh-keygen` đã kiểm chữ ký. Đây là chỗ đề bài không nói cách làm, không là chỗ sai.
- **`structure-record --said` ký bằng ai.** Lệnh không có `--by`. Ở repo có khoá, máy lấy tên git (`user.name`) nếu tệp khoá
  có tên ấy, không thì người duy nhất trong tệp; tệp có nhiều người mà không ai trùng tên git thì từ chối, không ghi gì.
- **Lệnh từ chối ghi lời đáp trên nhánh đang viết `design/owner-keys`**, như cổng sẽ đỏ trên nhánh ấy, nên anh không phải ký
  một lời mà cổng không nhận.
- **`--dry-run` không ký.** Nó in tệp chữ ký sẽ viết, không gọi khoá, nên không đòi chạm.
- **Tên trong tệp khoá** không chứa ngoặc kép, gạch chéo ngược, dấu phẩy, `*`, `?`, `!`: các ký tự ấy là mẫu trong khuôn
  `allowed_signers`.
- **Thêm người khi nhánh gốc chưa có khoá** (khoá đầu và người thứ hai trên cùng nhánh): ký bằng khoá mới, như khoá đầu.

### Sửa sau bản duyệt độc lập của PR 310

Bản duyệt độc lập tìm ba lỗ; mỗi lỗ có bài thử viết trước, đỏ trên 1448edd (5 trên 6 bài đỏ, bài thứ sáu là bài canh, xanh
sẵn; lần chạy đỏ ở `docs/trials/item-28-2-signed-review-tests-red-run.txt`), bài ở
`plugins/design-assembly/tests/test-owner-answers-signed-base.mjs`.

- **Nhánh không chọn được nhánh gốc.** Trước đây cổng đọc `main` trong `design/theme.json` của chính nhánh, nên một nhánh
  ghi `"main": "HEAD"`, tên của chính nó, hay mã một commit cũ thì so với chính nó (hay với lúc chưa có khoá), và cổng
  xanh. Nay `branchBase` trong `owner-calls.mjs` là chỗ duy nhất chọn nhánh gốc: tên đọc từ `design/theme.json` mà nhánh
  gốc giữ (nhánh đầu tiên git biết trong `origin/HEAD`, `origin/main`, `origin/master`, `main`, `master`); nhánh ghi tên
  khác thì cổng đỏ. Tên phải là một nhánh git giữ (`refs/heads/` hay `refs/remotes/`): `HEAD`, mã commit, cú pháp sửa
  đổi (`~ ^ @ :`) và nhánh đang đứng đều bị từ chối. Chỉ khi git không biết nhánh gốc nào, hay nhánh gốc chưa có
  `design/theme.json` (nhánh cài đặt đầu tiên), mới lấy tên trên đĩa. Ba bản chép cách đọc tên (`brief-branch.mjs`,
  `structure-first.mjs`, `themeMain` trong `owner-calls.mjs`) đã bỏ; `decide`, `status` và cổng dùng chung hàm ấy.
- **Nhánh cắt trước khi khoá vào nhánh gốc cũng bị ký.** Cổng và `decide` đọc khoá ở đầu nhánh gốc hiện giờ, không ở chỗ
  nhánh rời đi; nhánh cũ phải ký như nhánh mới. `decide` vẫn từ chối khi chính nhánh viết hay bỏ khoá (so khoá trên đĩa
  với khoá ở chỗ nhánh rời đi).
- **`status` nói như cổng.** Lớp và khoá đọc từ nhánh gốc bằng cùng hàm, không từ đĩa; `answers_signed` chỉ đếm chữ ký
  kiểm qua được trên đúng tệp của nó, bằng khoá của người tệp ấy nêu.

Bản duyệt lần hai (ở 8b8115e) tìm lại lỗ thứ nhất ở repo có nhánh gốc không tên `main` hay `master` (`develop`, `trunk`:
đúng những repo cần trường `main`). Danh sách nhánh gốc chỉ có `main`/`master`, nên ở CI (commit gộp, HEAD rời, không có
`origin/HEAD`) git không biết nhánh gốc, cổng lấy tên nhánh tự ghi, và phép kiểm «tên chính nhánh» dựa vào `symbolic-ref
HEAD`, rỗng khi HEAD rời. Câu trước đây «CI luôn có `origin` nên không rơi vào đây» là sai: CI có `origin` nhưng không có
nhánh nào trong danh sách ấy. Bài đỏ trước ở `plugins/design-assembly/tests/test-owner-answers-signed-default.mjs`, lượt đỏ
ở `docs/trials/item-28-2-signed-default-branch-red-run.txt`. Sửa:

- **Nhánh mặc định hỏi từ máy chủ.** Thứ tự: `origin/HEAD` nếu bản sao giữ; nếu không, khi được phép lấy về, hỏi `origin`
  (`git ls-remote --symref origin HEAD`) rồi lấy nhánh ấy về nếu thiếu, kể cả bản sao nông; nếu không nữa, `main` hay
  `master` của `origin` hay tại chỗ. `HEAD` của máy chủ không phải `main`/`master` được nhận khi `design/theme.json` của nó
  gọi tên nó, hay khi nhánh gọi tên nó; không thì lấy `main`/`master` của máy chủ (HEAD của một thư mục làm việc dùng làm
  remote là nhánh đang làm). Lấy về hay hỏi máy chủ hỏng thì bản sao nông đỏ, nói điều git nói; không im lặng bỏ qua.
- **Tên do nhánh ghi phải đúng nhánh mặc định**, bất kể nhánh tên gì, HEAD rời hay không: khác tên mà `design/theme.json`
  của nhánh mặc định giữ, hay khác chính tên nhánh mặc định khi nó chưa có tệp ấy, thì đỏ. Phép kiểm không còn dựa vào tên
  nhánh đang đứng hay `symbolic-ref`.
- **Không biết nhánh mặc định thì không để nhánh chọn**: repo có dấu lớp ký (`design/owner-keys` hay chữ ký `.json.sig`
  trên đĩa, hay `design/owner-keys` ở bất kỳ lịch sử nào git có) thì đỏ; repo không có dấu ấy giữ cách cũ (các bài cài
  đặt của `test-setup-other-shapes.mjs` vẫn xanh).

Bản sửa ấy còn đoán nhánh gốc từ tên nhánh (`main`, `master`, nhánh nào giữ khoá, chỗ rẽ mới nhất); bản duyệt lần ba
(ở 7d5a704; lượt đỏ của nó ở `docs/trials/item-28-2-signed-deviations-red-run.txt`) và lần bốn (ở d30ca71) đều tìm được lỗ mới ở chính chỗ đoán ấy. Lỗ của lần bốn nặng nhất: ở một repo `main`
thường, tác tử đẩy một nhánh tên `master` rẽ từ `main`, kèm khoá của nó hay không kèm khoá, và mọi lời đáp giả đều xanh,
ở máy và ở CI, cả bản sao đủ lẫn nông (bài tái hiện e15); cùng loại, `HEAD` máy chủ là `develop` không khoá, khoá ở
`master`, tác tử đẩy một `main` có khoá của nó, và thứ tự tên cho `main` thắng (e14 (i)). Cái sai là đoán, nên không vá
tiếp mà thay bằng một luật, đã đặt trong `branchBase` và `chooseBase` của `owner-calls.mjs`, chung cho cổng, `decide` và
`status`:

- **Nhánh gốc là đúng một ref, theo thứ tự này, ngoài ra không gì khác.** (1) Ở CI cho một pull request:
  `GITHUB_BASE_REF`, do GitHub đặt chứ không do nhánh, chỉ đọc khi `origin` đúng là repo của lượt chạy
  (`GITHUB_REPOSITORY`); thiếu thì lấy về, ở bản sao đủ hay nông; lấy về hỏng thì cổng đỏ. (2) Không thì nhánh mặc định
  của máy chủ: `origin/HEAD` nếu có, không thì `git ls-remote --symref origin HEAD`, thiếu thì lấy về. (3) Không thì không
  biết nhánh gốc.
- **Không bao giờ chọn giữa các nhánh** theo chỗ rẽ, theo thứ tự tên hay theo nhánh nào giữ khoá: các cách ấy đã xoá.
  Biết nhánh gốc thì chỉ so với ref ấy, và chỉ đọc khoá ở đầu ref ấy. Đầu ref không có khoá thì lớp mặc định chỉ áp khi
  chính lịch sử của nhánh gốc cho thấy khoá đã bị gỡ (anh gỡ bằng commit thẳng trên nhánh gốc), hay chưa từng có khoá.
- **Nhánh gốc chưa từng có khoá mà ref khác có `design/owner-keys`** thì cổng đỏ và nêu tên các ref ấy. Nhánh mang khoá
  lên nhánh gốc (`decide --owner-key`) không bị tính là ref khác; một ref nằm trong lịch sử của nhánh đang kiểm chỉ được
  bỏ qua khi nhánh ấy còn giữ khoá.
- **`main` trong `design/theme.json` chỉ để đối chiếu**: gọi tên khác nhánh gốc thì đỏ, không bao giờ chọn nhánh gốc.
- **Repo có dấu lớp ký mà không biết nhánh gốc thì đỏ**, kèm lối ra `git remote set-head origin --auto`; lời báo nói rõ
  khoá có trong lịch sử (lớp ký, hay khoá anh đã gỡ), không còn nói «repo này ký lời đáp» khi anh đã gỡ khoá.
- **Repo không có dấu lớp ký** (không có khoá hay `.json.sig` trên đĩa, không có khoá trong `git log --all`) giữ đúng cách
  cũ, kể cả các bài cài đặt và «remote là thư mục làm việc đứng trên nhánh tính năng».

Bài đỏ trước ở `plugins/design-assembly/tests/test-owner-answers-signed-base-ref.mjs`: e15 hai biến thể, e14 (i), (iii),
(iv), `GITHUB_BASE_REF` trỏ vào nhánh có khoá trong khi `HEAD` máy chủ là nhánh khác, `GITHUB_BASE_REF` trỏ vào nhánh không
lấy về được, và khoá anh gỡ trên nhánh gốc; mỗi ca ở nhánh và ở CI kiểu `actions/checkout`, nông và đủ, có và không có
`GITHUB_BASE_REF`. Lượt đỏ ở `docs/trials/item-28-2-signed-one-base-red-run.txt` (7 trên 8 bài đỏ trên d30ca71; bài
`GITHUB_BASE_REF` trỏ vào nhánh có khoá xanh sẵn, giữ làm bài canh). Bài cũ của bản sao mặc định (`develop`) đổi theo luật:
pull request vào `main` đọc `GITHUB_BASE_REF`.

Còn hở dưới luật này, ghi vào năm dòng giới hạn:

- **(a)** Máy chủ mà `HEAD` trỏ vào chính nhánh đang kiểm (một thư mục làm việc hay bản sao trần làm từ nó, như bài tái
  hiện e11 tạo ra), khi không có `GITHUB_BASE_REF`: nhánh ấy là nhánh mặc định, và được so với chính nó. Trên dịch vụ lưu
  trữ, `HEAD` là nhánh mặc định do chủ repo đặt, và pull request có `GITHUB_BASE_REF`.
- **(d)** Repo có dấu lớp ký mà git không biết nhánh gốc (không có `origin`, không có `origin/HEAD`) thì đỏ cả với lời đáp
  thật; bản sao thật có `origin/HEAD`, và lối ra là `git remote set-head origin --auto`.
- Lượt chạy không có `GITHUB_BASE_REF` trên máy của một người so với nhánh mặc định, không với nhánh mà pull request sẽ
  vào; cổng chặn là lượt chạy của pull request.
- Khoá chỉ giữ ở nhánh khác nhánh mặc định không được hỗ trợ (xem bản duyệt lần sáu bên dưới).

Bản duyệt lần năm (ở 4aa6b8a) thấy luật một nhánh gốc đứng vững trước mọi bài tái hiện cũ, pull request từ fork, các loại
sự kiện khác, mẹo với `GITHUB_BASE_REF` và biến môi trường của git; còn một lỗ chặn và một chỗ nên sửa:

- **Thẻ tên `origin/main` đứng thay nhánh gốc (lỗ chặn).** Luật chọn đúng một nhánh gốc, nhưng rồi đưa git tên ngắn
  `origin/main`; git đọc `refs/tags/origin/main` (và nhánh cục bộ `refs/heads/origin/main`) trước
  `refs/remotes/origin/main`, và `actions/checkout` với `fetch-depth: 0` lấy mọi thẻ về. Tác tử đẩy một thẻ `origin/main`
  ở đầu nhánh của nó, không hiện trong diff của pull request, thì lời đáp nó ký, hay không ký, đều xanh (bài tái hiện f1).
  Đã đóng: nhánh gốc đọc bằng tên đầy đủ (`refs/remotes/origin/<tên>`, `symbolic-ref` không `--short`), một lần, thành một
  commit (`rev-parse --verify --end-of-options <tên đầy đủ>^{commit}`), và commit ấy đi khắp nơi: chỗ rẽ, khoá, lịch sử
  khoá; `keysOffBase` so tên đầy đủ. Đường cũ của repo không khoá (`origin/HEAD`, `main`, `master`) mang cùng lỗi từ trước
  PR này, cũng đã đọc bằng tên đầy đủ; `affected.mjs` và hai bước cài đặt đọc `origin/HEAD` cũng vậy.
- **Lượt đẩy và lượt pull request chung tên check (nên sửa).** Check bắt buộc đọc bộ check mới nhất của mỗi workflow trên
  commit đầu; lượt đẩy (không có `GITHUB_BASE_REF`, so với nhánh mặc định) có thể che lượt pull request đỏ khi pull request
  vào một nhánh khác nhánh mặc định. Đã sửa: ở repo có dấu lớp ký, lượt chạy trên CI (`GITHUB_ACTIONS`) của một lần đẩy
  (`GITHUB_EVENT_NAME=push`) lên ref khác nhánh mặc định thì cổng đỏ, nói «the signed layer is checked on the pull request
  run; run push only on the default branch». Workflow nên chạy push chỉ trên nhánh mặc định; plugin không phát workflow,
  và kho này chạy push chỉ trên `main`.

Bài đỏ trước ở `plugins/design-assembly/tests/test-owner-answers-signed-base-shadow.mjs`: thẻ `origin/main` ở bản sao đủ,
nhánh cục bộ `origin/main`, thẻ `main` với `GITHUB_BASE_REF=main` (cả ở nhánh), repo không khoá với thẻ `origin/main`, và
lượt đẩy một nhánh khác nhánh mặc định. Lượt đỏ (8 trên 8 bài đỏ trên 4aa6b8a) ở
`docs/trials/item-28-2-signed-full-names-red-run.txt`.

Bản duyệt lần sáu (ở 067071c) duyệt, không còn lỗ chặn; hai chỗ nên sửa, đã sửa:

- **Đối tượng thay thế và graft.** Một `refs/replace/<đầu main>` có trong bản sao, trỏ vào commit mang khoá của tác tử, làm
  cổng xanh (ca 6d). Nay mọi lệnh git của lớp ký và của phép chọn nhánh gốc chạy với `GIT_NO_REPLACE_OBJECTS=1` và
  `GIT_GRAFT_FILE` trỏ vào tệp rỗng; `brief-branch.mjs` và `affected.mjs`, hai chỗ đọc nội dung nhánh gốc bằng git riêng,
  cũng vậy.
- **Danh sách cho phép, không phải danh sách chặn.** Chỉ chặn `push` thì các lượt `pull_request_review`,
  `pull_request_review_comment`, `deployment`, `merge_group`, `workflow_dispatch` trên commit gộp vẫn xanh. Nay ở repo có lớp
  ký, trên CI của đúng repo này, lượt chạy chỉ được chấm khi có nhánh gốc của pull request (`GITHUB_BASE_REF`; lượt review hay
  bình luận của pull request không có biến ấy thì đọc `pull_request.base.ref` trong tệp sự kiện GitHub ghi), hoặc khi
  `GITHUB_REF` đúng là `refs/heads/<nhánh mặc định>`; mọi lượt khác đỏ, nói lượt nào kiểm lớp ký. `merge_group` vì thế đỏ:
  repo dùng hàng đợi gộp không để check này làm check bắt buộc của hàng đợi.
- **Lịch sử của commit gộp không giấu được nhánh có khoá.** Trước đây ref nằm trong lịch sử của commit đang kiểm được bỏ qua
  khi commit ấy còn giữ khoá; ở bản sao đủ, commit gộp develop vào main mang khoá của main, nên `origin/main` bị bỏ qua. Nay
  chỉ bỏ qua nhánh đang kiểm: commit đang đứng, hay nhánh của pull request khi commit gộp có cha thứ nhất là đầu nhánh gốc,
  và những gì trước nó; commit gộp kiểu khác không giấu nhánh nào.

Giới hạn khai thêm: lớp ký canh các pull request vào nhánh mặc định của máy chủ, và khoá thuộc về nhánh mặc định. Lượt đẩy
nhánh mặc định so với chính nó, nên không đứng thay lượt pull request. Khoá chỉ giữ ở nhánh khác nhánh mặc định thì không được
hỗ trợ; ở bản sao nông cổng không thấy chúng. Bài đỏ trước ở `plugins/design-assembly/tests/test-owner-answers-signed-runs.mjs`
(9 bài, đỏ 8 trên 067071c; bài lượt đẩy nhánh mặc định với lời đáp thật xanh sẵn, giữ làm bài canh), lượt đỏ ở
`docs/trials/item-28-2-signed-runs-red-run.txt`. Hai bài cũ đổi lời khớp theo đúng ý mới: bài lượt đẩy nhánh khác ở
`test-owner-answers-signed-base-shadow.mjs` khớp câu báo mới, và ở `test-owner-answers-signed-base-ref.mjs` bản sao đủ không
có GITHUB_BASE_REF giờ đỏ vì nhánh mặc định chưa từng giữ khoá (khoá chỉ ở nhánh khác), nên bài chỉ còn cấm câu «không biết
nhánh gốc».

Bản duyệt cuối (ở 5cd2f5a) đòi sửa một lỗ chặn: **người mở pull request sửa được nhánh gốc của nó** (`gh pr edit --base`).
Tác tử đẩy `stage` = main cộng khoá của chính nó; `feat` = main cộng một lời đáp tác tử ký. Đổi nhánh gốc sang `stage`, lượt
synchronize (`GITHUB_BASE_REF=stage`) và lượt review (`pull_request.base.ref` là `stage`) đều xanh ở cả hai độ sâu, vì cổng đọc
khoá ở đầu nhánh gốc. Đổi nhánh gốc về main thì sự kiện `edited` không nằm trong các loại mặc định của `pull_request`, không lượt
mới nào chạy, và lượt xanh vẫn là lượt mới nhất trên commit đầu.

Đã sửa, theo đúng giới hạn đã khai «khoá thuộc về nhánh mặc định»:

- Ở repo có lớp ký, khoá (và việc lớp ký có bật hay không) luôn đọc ở đầu nhánh mặc định của máy chủ, nhánh gốc của pull
  request là gì cũng vậy. Nhánh gốc của pull request vẫn quyết định nhánh đã đổi gì (điểm rẽ, lời đáp nào mới).
- Nhánh gốc khác nhánh mặc định mà `design/owner-keys` hay `design/owner-keys.sig` của nó không giống từng byte với nhánh mặc
  định thì cổng đỏ, nêu tên cả hai; nhánh mặc định không có khoá mà nhánh gốc có cũng đỏ.
- `decide` và `status` đọc khoá qua cùng một chỗ (`ownerKeysOnMain`, `branchAnswers`), nên cũng đọc ở nhánh mặc định.
- Workflow phải khai `pull_request: types: [opened, synchronize, reopened, edited]`, để mỗi lần sửa nhánh gốc cổng chạy lại:
  check bắt buộc đọc lượt mới nhất trên commit đầu.

Bài đỏ trước ở `plugins/design-assembly/tests/test-owner-answers-signed-base-edited.mjs` (4 bài, đỏ 3 trên 5cd2f5a; bài pull
request vào nhánh gốc khác nhánh mặc định có khoá giống từng byte, với lời đáp thật, xanh sẵn và giữ làm bài canh), lượt đỏ ở
`docs/trials/item-28-2-signed-base-edited-red-run.txt`. Một bài cũ ở
`test-owner-answers-signed-base-ref.mjs` (`GITHUB_BASE_REF` là `master` có khoá, nhánh mặc định `develop` không khoá) trước
mong lời đáp thật của anh xanh; nay theo luật mới nó đỏ, cả lời đáp thật lẫn lời đáp giả, và bài đổi theo.

Bản duyệt ở 05537bd duyệt, một chỗ nên sửa: cổng không được dựa vào việc workflow có `edited`. Tác tử đẩy `stage` = main cộng
một lời đáp nó tự ký, khoá giữ nguyên từng byte; `feat` = stage cộng một thay đổi vô hại. Với nhánh gốc `stage`, lời đáp ấy
nằm sẵn ở nhánh gốc nên bị coi là cũ, chữ ký không được kiểm, và cổng xanh ở cả hai độ sâu. Nay khi nhánh gốc của pull request
khác nhánh mặc định, những gì nhánh gốc mang mà nhánh mặc định không có (tệp lời đáp, hay lời của anh trong sổ) được chấm như
của chính nhánh, như thể nhánh gốc là nhánh mặc định: tệp lời đáp phải qua chữ ký với khoá của nhánh mặc định, lời trong sổ phải
có lời đáp giữ. Lời đáp thật của anh trên nhánh gốc ấy vẫn xanh. Bài đỏ trước: ba bài thêm ở
`plugins/design-assembly/tests/test-owner-answers-signed-base-edited.mjs` (đỏ 2 trên 05537bd; bài lời đáp thật trên nhánh gốc
khác xanh sẵn, giữ làm bài canh), lượt đỏ ở `docs/trials/item-28-2-signed-base-carried-red-run.txt`.

Đổi nhánh mặc định của repo cần quyền quản trị, mà quyền ấy cũng tắt được bảo vệ nhánh, nên việc đó nằm ngoài cổng, như giới
hạn (a).

Thêm một giới hạn, không sửa mã: chữ ký không gắn với nhánh hay thời điểm. Một lời đáp đã ký thật trên một nhánh bị bỏ có
thể chép nguyên, kèm chữ ký, sang nhánh khác cho cùng câu hỏi, và cổng xanh. Năm dòng giới hạn mức nặng ghi điều này.

### Số đo trên năm repo

Đọc tệp, không ghi gì. Không repo nào trong năm (ứng dụng mẫu, CRM, Inventory, floorplanstudio, kho này) có
`design/owner-keys`, chữ ký `.json.sig` hay thư mục `design/answers/`: cả năm chạy lớp mặc định, và 0.132.0 không đổi gì ở
chúng cho tới khi anh tự ghi khoá. Máy này có OpenSSH 10.2.

## Consequences

- Năm dòng giới hạn mức nặng (`decide-cannot-tell-who-wrote-the-answers`, `owner-calls-trusts-a-written-answer`,
  `decision-sheet-trusts-the-note`, `escapes-acceptance-trusts-written-words`,
  `new-kind-decided-at-gate-trusts-written-words`) vẫn mở (M10), thu hẹp thêm: lớp ký chặn tệp không chữ ký và mọi cách giả ở
  bảng trên; còn mở là khoá không đòi chạm (ký cho mọi tiến trình trên máy, tác tử cũng vậy), chạm mà không đọc, khoá đầu
  (không gì cũ hơn ký nó), chữ ký không gắn với nhánh hay thời điểm (lời đáp ký trên nhánh bị bỏ chép được sang nhánh
  khác cho cùng câu hỏi), và bản chép công cụ mà nhánh sửa được.
- Không ai ngoài anh ghi khoá: trang luật và skill `decide` nói tác tử không bao giờ chạy `--owner-key`, không viết
  `design/owner-keys` hay chữ ký. Máy không tạo khoá cho anh.
- Bật lớp ký ở một repo có vòng delivery-loop thì lối nối `structure-record --said` có thêm một lý do kết 2 (không ký được)
  và chờ anh chạm; lời gọi, `--json` và mã kết giữ bản 2.
- Lớp ký cần `ssh-keygen` của OpenSSH 8.2 trở lên ở máy ký và ở CI; thiếu thì lệnh và cổng nói thẳng, và cổng đỏ.
