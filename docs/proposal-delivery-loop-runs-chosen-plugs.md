# Đề nghị gửi delivery-loop: vòng chạy phích ngoài mà chủ repo đã chọn

Ngày 2026-12-08, **bản hai**. Trang này dành cho phiên làm việc của kho **delivery-loop** (kit nghiệm thu). Nó là tiêu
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

## Phần của plugin, và nó chưa dựng

Việc phía kit dựa vào phần plugin của đề bài 0032. Phần ấy là mục 29.5 của kế hoạch ở kho này và **chưa dựng**; trên
plugin 0.133.0 chưa có điều nào trong bảng.

| Plugin sẽ có                                                                                          | Tiêu chí của đề bài 0032 |
| ----------------------------------------------------------------------------------------------------- | ------------------------ |
| Lời đáp `--json` của lệnh đọc màn thêm phần `plugs`, mỗi phích kèm một câu soạn sẵn                   | 10                       |
| Lệnh nói nhánh chạm màn nào (`affected.mjs --json`) nêu từng cặp màn và phích cổng sẽ đòi lời khai    | 14                       |
| Lệnh soát màn liệt kê ở `eyes` mọi mắt đã chọn, nhìn hay không; mắt không nhìn có mã lý do và một câu | 4, 5                     |
| Mỗi mắt một tệp phát hiện; lời gọi khai là mảng đối số, có cả cho mắt không nhìn                      | 6, 7                     |
| Cổng của repo đỏ khi một màn vừa đổi không khai mỗi mắt đã nhìn hay vì sao không                      | 9                        |

Dòng cuối là phần «giữ». Cổng của plugin tới vòng qua lệnh kiểm của chính repo, và chỉ khi repo khai lệnh ấy với kit ở
`feature_loop.suite_keys`. Khi ấy cổng chạy ngay trong lượt chấm, trên commit được chấm.

### Phần `plugs`, bản phác thứ hai

Hình dưới đây vẫn là **bản phác, chưa là hợp đồng**. Tên khoá chốt lúc dựng mục 29.5 và sẽ nằm ở
`plugins/design-assembly/references/contract.md`; trang này được sửa theo khi ấy.

```json
{
  "plugs_version": 1,
  "plugs": [
    {
      "socket": "content",
      "plug": "ux-copy",
      "acts_as": ["composer", "eye"],
      "kind": "skill",
      "call": "design:ux-copy",
      "provided_by": "design@knowledge-work-plugins",
      "row": "decision:plug-content",
      "says": "(đúng câu trang luật của repo in cho phích này)"
    }
  ],
  "review": { "plugin": "design-assembly", "command": "review" }
}
```

Điều đã chắc:

- Kit chép `says`. Kit không đổi vai thành lời, và không cần hiểu `acts_as`.
- Phần ấy xếp theo ổ rồi phích. Mục lạ thì bộ đọc bỏ qua.
- Repo không chọn phích ngoài nào thì `plugs` rỗng, và phần còn lại của lời đáp không đổi một byte. Công cụ cũ thì không
  có khoá `plugs`; hai trường hợp ấy phân biệt được.
- Dòng phích đọc không được thì lời đáp nói vì sao ở một khoá riêng. Phần màn và mã thoát của lệnh giữ nghĩa cũ, nên
  khối S1 của kit vẫn điền được bảng trạng thái.
- Bộ đọc của kit 3.6.0 chỉ kiểm ba khoá `screens`, `unknown` và `keys_not_found` (`so-man.cjs`, dòng 151 đến 165). Một
  khoá mới ở tầng trên cùng không làm kit bản hiện tại đỏ, nên plugin ra trước kit được.

## Việc phía kit

Thứ tự đã rõ sau lời kit: **plugin dựng trước, kit dựng sau.** Mẫu thử của kit là bản chép lời đáp của lệnh thật, không
phải mẫu viết tay cho một hình chưa có mã sinh ra. Các bài kiểm dưới đây vì thế viết sau khi mục 29.5 xong.

Ba việc giữ số của bản một, để khớp với lời đáp của phiên kit.

### Việc 1. Trao dòng phích cho người dựng của vòng: chờ lượt đo

Bản một đề nghị kit chép dòng phích vào thứ người dựng đọc trước khi dựng. Phiên của kit đo ở onehub-inventory: 14 trên
14 tác tử con có chạm tệp giao diện đã được trao trang luật của repo (`.claude/rules/design-assembly.md`) trước lần ghi
đầu, và trang ấy đã có một câu cho mỗi phích đã chọn. Cổng của plugin cũng đã đòi lời khai của người soạn. Việc này vì thế
trùng phần lớn với điều đã có.

Hai chỗ trang luật chưa tới, để lượt đo của tiêu chí 12 quyết có cần việc này không:

- Bước thiết kế (S1) và kế hoạch (S2) viết trước khi tác tử nào chạm một tệp giao diện.
- Người dựng chỉ sửa chữ ở tệp trang luật không khớp, như một tệp nhãn. Đây đúng là ổ «chữ».

Nếu sau lượt đo kit nhận việc này: chỗ nhỏ nhất là `so-man.cjs --dien` in thêm một khối vào mục Đặc tả UX, chép `says`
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
2. Kho này dựng mục 29.5 (sau mục 29.1 của kế hoạch), chốt hình ở `contract.md` và sửa trang này theo.
3. Lượt đo của tiêu chí 12, ở kho này, trên một bản sao của onehub-inventory có chọn `ux-copy` ở ổ chữ. Nó ghi: người
   dựng của vòng có nhận dòng phích không (kể cả người dựng chỉ sửa chữ), mắt có chạy không, phát hiện đi đâu, lệnh kiểm
   mà vòng chạy có chạy cổng của plugin không, tác tử của bước chấm có gọi được skill không, và một lượt soát tốn bao
   nhiêu token.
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

Điều kiện mở lại ở kho này: kit báo một trong ba điều trên, mục 29.5 chốt hình của `plugs`, hay lượt đo của tiêu chí 12
cho thấy một chỗ hở mà trang này chưa nêu.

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

- Hình của `plugs` vẫn là bản phác.
- Kit được đọc ở một commit của bản 3.6.0. Kit đổi thì các chỗ nêu ở trên có thể đã dời.
- Tệp phích ghi tên `ux-copy`, còn phiên liệt kê skill ấy là `design:ux-copy`. Lệnh soát màn so tên phiên đưa với tên
  trong tệp phích, nên có thể nó không nhận ra skill dù phiên có. Kho này chưa kiểm; kiểm lúc dựng mục 29.5.
- Phiên của kit chưa kiểm ba điều, và lượt đo của tiêu chí 12 sẽ ghi: lệnh kiểm của onehub-inventory có chạy cổng của
  plugin không, tác tử của bước chấm có gọi được skill không, và giá token của một lượt soát.
