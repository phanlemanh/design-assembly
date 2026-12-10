# Đề nghị gửi delivery-loop: vòng chạy phích ngoài mà chủ repo đã chọn

Ngày 2026-12-08, **bản hai**; sửa ngày 2026-12-09 khi phần của plugin đã dựng (mục 29.5, plugin 0.137.0), và ngày
2026-12-10 khi lượt đo của tiêu chí 12 đã ghi đủ tám điều, kể cả điều về tác tử chấm sau khi bước chấm của vòng chạy. Trang này dành cho phiên làm việc của kho **delivery-loop** (kit nghiệm thu). Nó là tiêu
chí 11 của [đề bài 0032](../wiki/specs/0032-a-chosen-plug-runs-in-the-loop.md), viết sớm hơn kế hoạch theo lời chủ repo:
«Viết trang đề nghị cho kit ngay bây giờ».

Bản hai sửa bản một sau khi một phiên chỉ đọc ở kho của kit đối chiếu trang với mã của kit (kit 3.6.0, commit
`52356fb7e`). Điều đổi và lý do nằm ở
[quyết định 0193](../wiki/decisions/0193-after-the-kit-read-the-proposal-spec-0032-is-amended.md). Mục
[Kit đã nói gì, plugin nhận gì](#kit-đã-nói-gì-plugin-nhận-gì) ở cuối trang liệt kê từng điều.

Đây là một lời đề nghị. Kho này không làm gì ở kho của kit và không ghi tệp nào của kit
([quyết định 0141](../wiki/decisions/0141-the-kit-only-reads-the-ledgers-here.md)). Kit nhận hay không, nhận lúc nào và
dựng ra sao là lời chủ repo ở phiên của kho ấy.

## Vì sao

Chủ repo muốn một skill ngoài như `ux-copy` soát chữ mỗi khi một màn được kiểm, rồi hỏi rộng ra: làm sao để vòng giao
việc giữ và chạy mọi phích ngoài đã chọn. Hôm nay điều ấy chưa xảy ra:

- Kit gọi đúng một lệnh của plugin, lệnh đọc màn (`tools/design-assembly/screen-facts.mjs --json`), ở ba lối: bước S1,
  lúc vẽ thẻ Cổng Phạm vi và lệnh `--kiem`. Cả ba đi qua `plugins/acceptance-gate/scripts/so-man.cjs`. Lời đáp của lệnh ấy
  chưa nói phích nào đã chọn.
- Kit có hai ổ để một repo nêu tên skill cho vòng (`feature_loop.ui_standards_skill` và `feature_loop.review_skill`).
  Không ổ nào đọc phích mà chủ repo đã chọn ở sổ của plugin.
- Không tác tử nào của vòng chạy lệnh soát màn của plugin, nên không mắt nào được trao ảnh của màn vừa dựng.

Nguyên tắc của đề bài 0032 là **vòng không cần biết tên phích nào, và không phải diễn giải gì**. Plugin nói điều đứng
yên: phích nào, vai gì, dựa vào dòng sổ nào, và câu để chép. Vòng chạy và phán: lượt soát của vòng này thấy gì, và điều ấy
có chặn vòng không. Thêm một phích hay một vai mới thì không phải sửa kit.

## Phần của plugin, đã dựng

Việc phía kit dựa vào phần plugin của đề bài 0032. Phần ấy là mục 29.5 của kế hoạch ở kho này, **đã dựng** từ plugin
0.134.0 tới 0.137.0. Lời đáp dưới đây chép từ lệnh thật, không phải mẫu viết tay.

| Plugin có                                                                                          | Tiêu chí của đề bài 0032 | Từ bản  |
| -------------------------------------------------------------------------------------------------- | ------------------------ | ------- |
| Lời đáp `--json` của lệnh đọc màn có phần `plugs`, mỗi phích kèm một câu soạn sẵn                  | 10                       | 0.137.0 |
| Lệnh nói nhánh chạm màn nào (`affected.mjs --json`) nêu từng cặp màn và phích cổng sẽ đòi lời khai | 14                       | 0.137.0 |
| Lệnh soát màn liệt kê ở `eyes` mọi mắt đã chọn, nhìn hay không; mắt không nhìn có mã lý do và câu  | 4, 5                     | 0.135.0 |
| Mỗi mắt một tệp phát hiện; lời gọi khai là mảng đối số, có cả cho mắt không nhìn                   | 6, 7                     | 0.135.0 |
| Cổng của repo đỏ khi một màn vừa đổi không khai mỗi mắt đã nhìn hay vì sao không                   | 9                        | 0.136.0 |

Dòng cuối là phần «giữ». Cổng của plugin tới vòng qua lệnh kiểm của chính repo, và chỉ khi repo khai lệnh ấy với kit ở
`feature_loop.suite_keys`. Khi ấy cổng chạy ngay trong lượt chấm, trên commit được chấm.

### Phần `plugs` của lệnh đọc màn

Lời đáp thật, ở một repo đã chọn `ux-copy` ở ổ «chữ» và có một dòng phích ở ổ «dựng màn» nêu một phích không có thật
(`tools/design-assembly/screen-facts.mjs --json`, chỉ phần `plugs`):

```json
{
  "version": 1,
  "review": { "plugin": "design-assembly", "command": "review" },
  "chosen": [
    {
      "socket": "content",
      "plug": "ux-copy",
      "acts_as": ["composer", "eye"],
      "kind": "skill",
      "call": "design:ux-copy",
      "provided_by": "design@knowledge-work-plugins",
      "row": "decision:plug-content",
      "says": "At the content socket the owner chose ux-copy (`decision:plug-content`): when you write or change the words a person reads, use the skill `design:ux-copy`. After you build or change a screen, review it with the plugin's review command and hand the skill `design:ux-copy` its pictures and pack; then declare what it found, or why it did not look. Each screen's list says you used it, or why not, with one choice whose basis is `decision:plug-content`: the gate fails without it."
    }
  ],
  "unread": [
    {
      "row": "decision:plug-screen-build",
      "why": "no-such-plug is no plug from outside that this plugin knows at a builder's socket"
    }
  ]
}
```

Điều đã chắc:

- Kit chép `says`: đó đúng là câu trang luật của repo in cho phích ấy, cùng một nguồn. Kit không đổi vai thành lời, và
  không cần hiểu `acts_as`.
- `chosen` xếp theo ổ rồi phích. Phích riêng của plugin và ổ chọn «không» không có ở đây. Mục lạ thì bộ đọc bỏ qua.
- Repo không chọn phích ngoài nào: `chosen` rỗng, phần còn lại của lời đáp không đổi một byte. Công cụ cũ thì không có
  khoá `plugs`; hai trường hợp ấy phân biệt được.
- Dòng phích đọc không được, hay nêu một phích plugin không biết, thì nằm ở `unread`, với dòng sổ và vì sao; với phích
  không biết, lời vì sao nói cổng vẫn đòi mỗi màn khai nó. Phần màn và mã thoát của lệnh giữ nghĩa cũ, nên
  khối S1 của kit vẫn điền được bảng trạng thái.
- Lệnh chạy khi máy không có plugin: vai, tên gọi và gói của phích đi theo công cụ đã cài.
- Bộ đọc của kit 3.6.0 chỉ kiểm ba khoá `screens`, `unknown` và `keys_not_found` (`so-man.cjs`, dòng 151 đến 165). Một
  khoá mới ở tầng trên cùng không làm kit bản hiện tại đỏ, nên plugin ra trước kit được.
- Hình được tả ở trang kiểm của plugin (`references/checks.md`, mục của lệnh đọc màn), không ở `contract.md`: lời đáp của
  lệnh đọc màn xưa nay không nằm trong hợp đồng.

### Cặp màn và phích ở lệnh nói nhánh chạm màn nào

Ở repo đã chọn một phích ngoài ở ổ người dựng gặp, `affected.mjs --json` thêm `plug_pairs`: mỗi màn mà nhánh thêm hay đổi
dòng ở sổ màn, với mỗi phích cổng sẽ đòi lời khai, và cặp nào đã khai. Lệnh đọc cặp ấy bằng đúng mã cổng dùng
(`plug-pairs.mjs`), nên cặp chưa khai là cặp cổng sẽ nêu:

```json
"plug_pairs": [
  {
    "screen": "orders",
    "socket": "content",
    "plug": "ux-copy",
    "row": "decision:plug-content",
    "declared": false
  }
]
```

Repo không chọn phích ngoài nào: lời đáp như trước, không có khoá này. Nhánh không so được như cổng so (bản lấy nông, hay
git không nói được): `plug_pairs` là `null` và `plug_pairs_problem` nói vì sao; kit không nên đọc `null` là «không cặp
nào». Lệnh này không lấy thêm lịch sử; cổng thì có.

### Mắt ở lệnh soát màn

Lệnh soát màn (`review --json`) trao ảnh và gói của màn cho mọi mắt đã chọn, ở ổ soát thiết kế và ổ trợ năng. Lời đáp có:

- `eyes`: mỗi mắt với `id`, `socket`, `call`, `row`; mắt phiên không có skill thì `looked: false`, `reason`
  (`session-lacks-skill`) và `says`; mắt được trao ảnh mà không trả phát hiện thì `reason` là `no-findings`; mắt đã nhìn
  thì `looked: true` và số phát hiện.
- `looked_at`: `commit` và `clean` (cây sạch hay bẩn) của bản đã nhìn.
- `declare`: mỗi mắt một lời gọi khai, `{eye, socket, args}`, `args` là mảng đối số cho `decide`. Khai lại cùng danh
  sách thì không ghi gì thêm.
- Lệnh từ chối thì có `{"refused": {"code", "why"}}`, mã cố định: `wrong-call`, `no-screen-ledger`, `no-such-screen`,
  `screen-not-built`, `findings-refused`, `no-build`, `screen-not-drawn`, `drawing-stopped`, `cannot-review`.

Mỗi mắt trả phát hiện ở một tệp riêng (`review-findings.json`, rồi `review-findings-2.json`…), trao lại bằng `--findings`
lặp lại. Tệp của một mắt không được trao ảnh bị từ chối với mã `findings-refused`.

## Việc phía kit

Thứ tự đã rõ sau lời kit: **plugin dựng trước, kit dựng sau.** Mẫu thử của kit là bản chép lời đáp của lệnh thật, không
phải mẫu viết tay cho một hình chưa có mã sinh ra. Các bài kiểm dưới đây vì thế viết sau khi mục 29.5 xong.

Ba việc giữ số của bản một, để khớp với lời đáp của phiên kit.

### Việc 1. Trao dòng phích cho người dựng của vòng: đã có số đo

Bản một đề nghị kit chép dòng phích vào thứ người dựng đọc trước khi dựng. Phiên của kit đo ở onehub-inventory: 14 trên
14 tác tử con có chạm tệp giao diện đã được trao trang luật của repo (`.claude/rules/design-assembly.md`) trước lần ghi
đầu, và trang ấy đã có một câu cho mỗi phích đã chọn. Cổng của plugin cũng đã đòi lời khai của người soạn. Việc này vì thế
trùng phần lớn với điều đã có.

Hai chỗ trang luật chưa tới, để lượt đo của tiêu chí 12 quyết có cần việc này không:

- Bước thiết kế (S1) và kế hoạch (S2) viết trước khi tác tử nào chạm một tệp giao diện.
- Người dựng chỉ sửa chữ ở tệp trang luật không khớp, như một tệp nhãn. Đây đúng là ổ «chữ».

**Lượt đo nói gì** ([trang lượt đo](trials/item-29-5-a-chosen-plug-in-the-loop.md), một vòng, hai màn, bản sao của
onehub-inventory có chọn `ux-copy` ở ổ «chữ», đề giao không nhắc phích):

- Không có việc này, người dựng của vòng vẫn nhận câu của phích: từ trang luật, nạp khi nó chạm tệp giao diện đầu tiên
  ngay ở bước thiết kế (S1-D, bản mẫu), và từ tờ đề bài của plugin mà nó tự chạy. Nó gọi `design:ux-copy` ở cả hai vai
  và khai ở danh sách của cả hai màn.
- Trang luật tới sau lần ghi đầu 14 giây, vì nó được nạp theo đường dẫn. Bản mẫu được viết chữ một lần rồi mới sửa theo
  skill; ở bước dựng (S3) câu ấy đã có từ đầu.
- Cổng của repo bắt được lúc lời khai còn thiếu: `make design-assembly` đỏ ở cả hai màn cho tới khi người dựng khai.
- Chỗ hở thứ hai ở dưới (người dựng chỉ sửa chữ) **chưa đo được**: lượt này không có người dựng nào như vậy.

Máy ở kho này đọc số ấy như sau: với người dựng có dựng màn, việc 1 chưa cần; với người dựng chỉ sửa chữ thì chưa có
số. Quyết vẫn là lời chủ repo ở kho của kit.

Nếu kit vẫn nhận việc này: chỗ nhỏ nhất là `so-man.cjs --dien` in thêm một khối vào mục Đặc tả UX, chép `says`
của từng phích. Người dựng song song chỉ đọc đoạn kế hoạch của mình, nên muốn câu ấy tới họ thì kế hoạch phải mang nó.

### Việc 2. Một tác tử mới chạy mắt, trước commit được chấm

**Hôm nay.** Lệnh soát màn (`review`) nằm trong plugin. Kit không gọi nó.

**Đề nghị.** Cuối bước dựng (S3), sau khi mọi việc của kế hoạch xong và trước khi hợp đồng sang `implemented`, cạnh bước
sàn thiết kế đã có ở đó:

1. Phiên chính hỏi lệnh nói nhánh chạm màn nào và lấy danh sách cặp màn và phích mà cổng sẽ đòi. Kit không tự suy danh
   sách ấy từ bảng trạng thái: hai cách tính lệch nhau thì cổng đỏ ở một màn chưa ai nhìn.
2. Với mỗi cặp có vai mắt, một tác tử mới (không phải người dựng) chạy lệnh soát màn của plugin cho màn ấy, gọi skill
   của mắt trên các ảnh lệnh vừa vẽ, và viết điều nó thấy vào một tệp phát hiện, mỗi mắt một tệp.
3. Tác tử ấy trao các tệp phát hiện lại cho lệnh soát màn. Lệnh gom phát hiện, xếp từng điều vào kênh đã có và in lời
   gọi khai cho từng mắt, dưới dạng mảng đối số.
4. Phiên chính chạy các lời gọi khai và commit một lần. Từ đó bước chấm (S4) chỉ đọc.

Vì sao ở cuối S3 mà không ở S4: ở kit, tệp đổi giữa lượt chấm thì lượt ấy bị bỏ và phải chấm lại; và cổng của plugin
chạy trong lượt chấm, nên lời khai sinh ra lúc ấy làm lượt chấm đỏ.

**Điều lượt đo thấy, kit cần biết trước khi dựng việc này.** Ở kho có màn sau đăng nhập và không có `src/screens.ts`
(onehub-inventory là kho như vậy), lệnh soát màn mở đường của màn khi chưa ai đăng nhập và vẽ **trang đăng nhập** dưới
tên màn. Lời đáp không nói điều ấy: lệnh thoát 1, `eyes` nêu mắt với lý do `no-findings`. Một tác tử mới chạy bước 2 sẽ
trao ảnh trang đăng nhập cho mắt. Trong lượt đo, người dựng mở ảnh ra mới thấy, rồi lấy ảnh từ bộ kiểm trình duyệt có
đăng nhập của kho; phát hiện của mắt vì thế không qua lệnh soát màn, và lời gọi khai soạn sẵn không được dùng. Chỗ hở
này nằm ở plugin, ghi ở sổ giới hạn (`review-draws-the-sign-in-page-under-the-screens-name`). Cho tới khi nó đóng, việc
2 không chạy được ở kho ấy.

Vì sao một tác tử mới: cổng chỉ thấy lượt soát có được khai, không thấy lời khai có thật. Người nhìn không phải người
dựng thì lời khai đáng tin hơn lời người dựng tự khai.

Kit tự quyết: phát hiện nào của mắt chặn vòng. Plugin không chấm vòng nào.

**Bài kiểm phía kit**, trên lời đáp chép từ lệnh thật:

- Nhánh có một cặp màn và mắt: bằng chứng của vòng nêu mắt nào đã nhìn, mấy phát hiện, mỗi điều đi đâu, và commit mang
  lời khai đứng trước commit được chấm.
- Không cặp nào có vai mắt: không tác tử nào được giao việc này, bằng chứng của vòng giống hôm nay.
- Lệnh soát màn thoát 1 (có phát hiện, không phải lỗi): lượt nhìn vẫn được ghi là đã nhìn.
- Lệnh soát màn thoát 2 (repo không có bản dựng hay trình duyệt để vẽ): bằng chứng ghi «không soát được» kèm mã lý do,
  không tính là đã qua.
- Phá chính mã của kit trong một bản sao (bỏ bước chạy lời gọi khai): bài kiểm đỏ, với câu nêu tên bước bị bỏ.

### Việc 3. Nói thẳng khi phiên không có plugin hay skill

**Hôm nay.** Kit im khi repo không có lệnh đọc màn, và điều ấy đúng: tệp vắng mặt là sự thật. Với mắt thì im là sai: chủ
repo đã chọn nó, nên một vòng trong đó nó không nhìn phải để lại dấu.

**Đề nghị.** Một nhãn trạng thái trên thẻ Cổng Bằng chứng, từng mắt một, theo khuôn nhãn kit đã có:

- Phiên có plugin mà không có skill của mắt: lệnh soát màn tự nêu mắt ấy trong `eyes` là không nhìn, kèm mã lý do và một
  câu soạn sẵn. Kit chép câu ấy. Kit không tự kê «phiên có skill nào», vì kit không có nguồn máy nào cho điều ấy.
- Phiên không có plugin design-assembly: kit đã tự phát hiện được điều này bằng bộ tìm plugin của nó. Mỗi mắt trong
  `plugs` có một câu «mắt X không nhìn màn Y: phiên không có plugin design-assembly».
- Người dựng không có skill của một phích vai người soạn: người dựng khai «không dùng, vì sao» ở danh sách đã khai của
  màn, điều cổng của repo đã nhận từ đề bài 0027. Kit đưa lời khai ấy lên thẻ.

Không trường hợp nào được im, và không trường hợp nào được tính là mắt đã nhìn.

**Có chặn vòng hay không là câu hỏi cho chủ repo ở kho của kit.** Kit có hai tiền lệ ngược nhau: sàn thiết kế «không đo
được thì không chặn», và với thứ repo đã khai thì thiếu là chặn (repo khai quy trình soát mà thiếu đường thì không chấm).
Bản một của trang này gợi ý tiền lệ đầu; bản hai không gợi ý gì.

**Bài kiểm phía kit.**

- Lời đáp chép từ lệnh soát màn có một mắt không nhìn: thẻ có đúng câu của lệnh cho mắt ấy, mắt kia có lượt nhìn.
- Phiên không có plugin: mỗi mắt của `plugs` có một câu, không lượt nhìn nào được ghi.
- Phiên đủ cả: không nhãn nào.

## Điều kit không cần làm

- Biết tên một phích nào, hiểu một vai nào, hay sửa mã khi có phích mới.
- Mở sổ của plugin. Kit chỉ gọi lệnh của công cụ đã cài và lệnh soát màn của plugin.
- Đổi cổng thiết kế riêng của kit (`executors.design.gate`) hay sàn thiết kế. Hai thứ ấy là việc khác.
- Viết bài kiểm trên mẫu viết tay.

## Thứ tự

1. Chủ repo duyệt bản sửa đề bài 0032 (quyết định 0193). Đã xong ngày 2026-12-08: «Duyệt, gộp khi xanh».
2. Kho này dựng mục 29.5 và sửa trang này theo lời đáp thật. Đã xong ngày 2026-12-09 (plugin 0.137.0).
3. Lượt đo của tiêu chí 12, ở kho này, trên một bản sao của onehub-inventory có chọn `ux-copy` ở ổ chữ. Nó ghi: người
   dựng của vòng có nhận dòng phích không (kể cả người dựng chỉ sửa chữ), mắt có chạy không, phát hiện đi đâu, lệnh kiểm
   mà vòng chạy có chạy cổng của plugin không, tác tử của bước chấm có gọi được skill không, và một lượt soát tốn bao
   nhiêu token. Đã chạy ngày 2026-12-09, và bước chấm của vòng chạy ngày 2026-12-10
   ([trang lượt đo](trials/item-29-5-a-chosen-plug-in-the-loop.md)). Mọi điều đã ghi; riêng người dựng chỉ sửa chữ
   không đo được ở lượt này.
4. Chủ repo quyết ở kho của kit: nhận việc 2 và 3 không, mắt đã chọn mà không nhìn thì có chặn không, và việc 1 có cần
   không. Kit chép lời đáp thật làm mẫu thử rồi dựng.

Theo phiên của kit, nếu nhận thì kho ấy cần: một hạt giống ở `docs/plans/` neo vào hồ sơ của lượt đo ở bước 3, lời chủ
repo phê đích danh việc 2 và 3 ở Cổng Phạm vi, và một ADR nếu chọn «không nhìn thì chặn» hay cho việc tác tử của kit chạy
một lệnh ghi sổ của plugin.

## Báo về

Phiên của kit báo về kho này:

- nhận hay không nhận từng việc, và ở bản kit nào;
- điều cần khác ở lời đáp thật, khi mục 29.5 đã dựng;
- chỗ nào của trang này còn nói sai về kit.

Điều kiện mở lại ở kho này: kit báo một trong ba điều trên, hay lượt đo của tiêu chí 12 cho thấy một chỗ hở mà trang này
chưa nêu.

## Kit đã nói gì, plugin nhận gì

Phiên chỉ đọc ở kho của kit, ngày 2026-12-08. Khuyến nghị của nó, chủ repo chưa quyết ở kho ấy: việc 2 và 3 nhận có
sửa, việc 1 chưa nhận.

| Kit nói                                                                          | Plugin                                                                       |
| -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Không ai được ghi vào cây trong lượt chấm; nhìn và khai phải xong trước đó       | Nhận: việc 2 dời về cuối bước dựng                                           |
| Kit không viết bài kiểm trên mẫu viết tay                                        | Nhận: plugin dựng trước, kit chép lời đáp thật                               |
| Thêm câu soạn sẵn, kit chỉ chép                                                  | Nhận (tiêu chí 10)                                                           |
| Một tên gọi nguyên văn, kèm loại và gói mang nó                                  | Nhận (tiêu chí 10)                                                           |
| Khoá `roles` trùng nghĩa với vai người dùng của màn                              | Nhận: lời đáp dùng tên khác                                                  |
| Cặp màn và phích mà cổng sẽ đòi, do plugin tính                                  | Nhận, ở lệnh nói nhánh chạm màn nào (tiêu chí 14)                            |
| Dấu phiên bản; thứ tự ổn định; mục lạ thì bỏ qua                                 | Nhận (tiêu chí 10)                                                           |
| Phần phích hỏng không kéo phần màn                                               | Nhận (tiêu chí 10)                                                           |
| `eyes` gồm cả mắt không nhìn, có mã lý do và câu soạn sẵn                        | Nhận (tiêu chí 5)                                                            |
| Lời gọi khai là mảng đối số, có cả cho mắt không nhìn; khai hai lần vẫn một dòng | Nhận (tiêu chí 7)                                                            |
| Mã lý do cố định khi lệnh soát màn thoát 2                                       | Nhận (tiêu chí 5)                                                            |
| Dấu của bản đã nhìn                                                              | Nhận một phần: commit và cây sạch hay bẩn (tiêu chí 7); chưa có dấu từng màn |
| Mỗi phát hiện có chỗ dựa và kênh máy đọc được                                    | Đã có; thêm một bài kiểm giữ                                                 |
| Không `--queue` thì không ghi gì ngoài `--out`                                   | Đã có; thêm một bài kiểm giữ                                                 |
| Một lối vào đã cài ở repo cho lệnh soát màn                                      | Chưa nhận: thay bằng việc `plugs` nêu lệnh ấy nằm ở plugin nào               |
| Khuôn tệp phát hiện và lệnh tự kiểm                                              | Nhận một phần: nêu hình trong gói lệnh đã ghi cho mắt đọc, không thêm cờ     |
| Nhiều màn một lời gọi; cờ giới hạn khổ, trạng thái                               | Chưa nhận: chờ số đo của lượt đo tiêu chí 12                                 |

## Điều trang này chưa chắc

- Kit được đọc ở một commit của bản 3.6.0. Kit đổi thì các chỗ nêu ở trên có thể đã dời.
- (Đã gỡ) Tên phiên gọi skill là `plugin:skill`, như `design:ux-copy`. Lệnh soát màn và câu soạn sẵn dùng đúng tên ấy
  từ plugin 0.135.0.
- Ba điều phiên của kit chưa kiểm, sau lượt đo của tiêu chí 12:
  - lệnh kiểm của onehub-inventory có chạy cổng của plugin: **có**. `/verify` của kho chạy `make check`, có bước
    `design-assembly`. Ở bước chấm thì **không chạy tới**: `make check` của lượt chấm đỏ ở một bài kiểm khác của kho và
    dừng trước bước của plugin;
  - tác tử của bước chấm có gọi được skill: **gọi được, với `cham-ui`**. Một tác tử `cham-ui` mở riêng để thử đã nạp
    `design:ux-copy`. Trong lượt chấm thật (44 tác tử: 37 `cham-lenh`, 5 `cham-ui`, 2 `cham-doc`) không tác tử nào tự
    gọi skill, vì đề của chúng không nhắc. Hai loại kia không được thử; theo tệp của kit 3.6.0 chúng không có công cụ ấy;
  - giá token của một lượt soát: mắt chạy trong phiên của người dựng, 11 lần gọi mô hình, 9 713 token viết ra và 24 440
    token mới cho mười ảnh của hai màn. Mở một tác tử `cham-ui` mới rồi nạp skill, chưa soát gì: 2 lần gọi, 615 token
    viết ra, khoảng 100 nghìn token mới. Giá của một tác tử mới chạy cả lệnh soát màn như việc 2 đề nghị **chưa đo**.
