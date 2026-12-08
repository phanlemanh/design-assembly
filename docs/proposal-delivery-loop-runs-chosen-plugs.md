# Đề nghị gửi delivery-loop: vòng chạy phích ngoài mà chủ repo đã chọn

Ngày 2026-12-08. Trang này dành cho phiên làm việc của kho **delivery-loop** (kit nghiệm thu). Nó là tiêu chí 11 của
[đề bài 0032](../wiki/specs/0032-a-chosen-plug-runs-in-the-loop.md), viết sớm hơn kế hoạch theo lời chủ repo ngày
2026-12-08: «Viết trang đề nghị cho kit ngay bây giờ».

Đây là một lời đề nghị. Kho này không làm gì ở kho của kit và không ghi tệp nào của kit
([quyết định 0141](../wiki/decisions/0141-the-kit-only-reads-the-ledgers-here.md)). Kit nhận hay không, nhận lúc nào và
dựng ra sao là lời chủ repo ở phiên của kho ấy.

Trang đọc trên hai bản: kit 3.6.0 (bản checkout trên máy ở commit `39e274f5c`, chỉ đọc, ngày 2026-12-08) và plugin
design-assembly 0.133.0. Số dòng của kit nêu dưới đây là của bản ấy.

## Vì sao

Chủ repo muốn một skill ngoài như `ux-copy` soát chữ mỗi khi một màn được kiểm, rồi hỏi rộng ra: làm sao để vòng giao
việc giữ và chạy mọi phích ngoài đã chọn. Hôm nay điều ấy chưa xảy ra, vì ba lẽ đọc được ở kit:

- Kit gọi đúng một lệnh của plugin, lệnh đọc màn (`tools/design-assembly/screen-facts.mjs --json`), ở bước S1, qua
  `plugins/acceptance-gate/scripts/so-man.cjs`. Lời đáp của lệnh ấy chưa nói phích nào đã chọn.
- Bước dựng (S3) làm theo kế hoạch của vòng. Không chỗ nào của kit trao cho người dựng dòng «repo này đã chọn phích X ở ổ
  Y».
- Bước chấm (S4) có tác tử chấm giao diện (`cham-ui`) cho các bài `ui-check`. Không tác tử nào chạy lệnh soát màn của
  plugin, nên không mắt nào được trao ảnh của màn vừa dựng.

Nguyên tắc của đề bài 0032 là **vòng không cần biết tên phích nào**. Plugin nói điều đứng yên: phích nào, vai gì, dựa vào
dòng sổ nào. Vòng chạy và phán: lượt soát của vòng này thấy gì, và điều ấy có chặn vòng không. Thêm một phích mới thì
không phải sửa kit.

## Phần của plugin, và nó chưa dựng

Ba việc phía kit dưới đây dựa vào phần plugin của đề bài 0032. Phần ấy là mục 29.5 của kế hoạch ở kho này và **chưa
dựng**; trên plugin 0.133.0 chưa có điều nào trong bảng.

| Plugin sẽ có                                                                                       | Tiêu chí của đề bài 0032 | Việc phía kit cần nó |
| -------------------------------------------------------------------------------------------------- | ------------------------ | -------------------- |
| Lời đáp `--json` của lệnh đọc màn thêm phần `plugs`                                                | 10                       | 1, 2, 3              |
| Lệnh soát màn liệt kê ở `eyes` mọi mắt đã chọn, mỗi mắt kèm ổ của nó                               | 4                        | 2                    |
| Phiên không có skill của một mắt: lời đáp nêu mắt ấy không nhìn và vì sao, từng mắt một            | 5                        | 3                    |
| Mỗi mắt một tệp phát hiện; sau khi gom, lời đáp in đúng lời gọi khai cho từng mắt                  | 6, 7                     | 2                    |
| Cổng của repo đỏ khi một màn vừa đổi không khai mỗi mắt đã nhìn (thấy gì, đi đâu) hay vì sao không | 9                        | không cần kit đổi gì |

Dòng cuối là phần «giữ»: cổng của plugin tới vòng qua lệnh kiểm của chính repo, mà vòng đã chạy. Ba việc phía kit là phần
«kích hoạt».

### Phần `plugs`, bản phác

Theo đề bài, mỗi phích ngoài mà chủ repo đã chọn ở một ổ người dựng gặp (dựng màn, chữ, soát thiết kế, báo cáo trợ năng)
có một mục, nêu năm điều: ổ, phích, vai, tên để gọi và dòng sổ nó dựa vào. Vai là một hay hai trong ba chữ `source`,
`composer`, `eye` (nguồn, người soạn, mắt).

Hình dưới đây là **bản phác, chưa là hợp đồng**. Tên khoá chốt lúc dựng mục 29.5 và sẽ nằm ở
`plugins/design-assembly/references/contract.md`; trang này được sửa theo khi ấy.

```json
{
  "plugs": [
    {
      "socket": "content",
      "plug": "ux-copy",
      "roles": ["composer", "eye"],
      "names": ["ux-copy"],
      "row": "decision:plug-content"
    }
  ]
}
```

Hai điều đã chắc từ hôm nay:

- Repo không chọn phích ngoài nào thì phần ấy rỗng, và phần còn lại của lời đáp không đổi một byte (tiêu chí 10).
- Bộ đọc của kit 3.6.0 chỉ kiểm ba khoá `screens`, `unknown` và `keys_not_found` (`so-man.cjs`, dòng 153 đến 163). Một
  khoá mới ở tầng trên cùng không làm kit bản hiện tại đỏ, nên plugin ra trước kit được.

## Ba việc phía kit

Mỗi việc có bài kiểm phía kit, viết theo khuôn cặp hai chiều mà kit đã dùng cho mọi phép đo mới: vật lành thì xanh, vật
bị phá thì đỏ với một câu nêu tên. Bài kiểm chạy trên lời đáp mẫu, như các bài của `so-man.cjs` đang chạy trên
`tests/scripts/fixtures/so-man/`, nên kit viết được chúng trước khi plugin dựng xong.

### Việc 1. Trao dòng phích cho người dựng của vòng

**Hôm nay.** Ở S1, kit gọi lệnh đọc màn cho các màn một việc chạm và điền sẵn kiểm kê màn cùng bảng trạng thái vào đặc
tả UX. Phần còn lại của lời đáp không đi tiếp tới người dựng.

**Đề nghị.** Khi lời đáp có phần `plugs` không rỗng, kit chép mỗi mục thành một dòng ở thứ người dựng của vòng đọc trước
khi dựng (đặc tả, kế hoạch hay lời giao việc: kit chọn chỗ). Dòng ấy nêu ổ, tên để gọi, lúc gọi theo vai (người soạn:
trong lúc dựng màn; mắt: sau khi dựng, trên ảnh của màn) và dòng sổ nó dựa vào. Kit chép, không diễn giải và không cần
biết phích ấy là gì.

**Bài kiểm phía kit.**

- Lời đáp mẫu có một phích ở ổ chữ với hai vai: thứ người dựng đọc có đúng một dòng cho phích ấy, mang tên để gọi và
  `decision:plug-content`.
- Lời đáp mẫu có `plugs` rỗng, và lời đáp mẫu của công cụ cũ không có khoá `plugs`: đầu ra giống hôm nay từng byte.
- Lời đáp mẫu có `plugs` hỏng hình (không phải mảng, hay một mục thiếu một trong năm điều): thoát 2 «không kiểm được ở
  đây», nêu khoá hỏng, như kit đang làm với một câu trả lời hỏng.

### Việc 2. Một tác tử chấm mới chạy lệnh soát màn với từng mắt

**Hôm nay.** Lệnh soát màn (`review`) nằm trong plugin, không nằm trong công cụ đã cài ở repo. Kit không gọi nó.

**Đề nghị.** Ở S4, với mỗi màn mà vòng chạm và mỗi mục của `plugs` có vai mắt, một tác tử chấm mới (không phải người
dựng) làm bốn bước:

1. Chạy lệnh soát màn của plugin cho màn ấy, có `--json`, `--out <thư mục>` và một `--skill` cho mỗi skill phiên đang
   có. Lời đáp nêu ở `eyes` những mắt được trao ảnh.
2. Gọi skill của từng mắt trên các ảnh lệnh vừa vẽ, và viết điều nó thấy vào một tệp phát hiện, mỗi mắt một tệp.
3. Trao các tệp ấy lại cho lệnh soát màn bằng `--findings`, mỗi mắt một lần nêu. Lệnh gom phát hiện, xếp từng điều vào
   kênh đã có (dòng của sổ lỗi lọt, câu hỏi ở hàng chờ, hay để mắt người) và in lời gọi khai cho từng mắt.
4. Chạy đúng các lời gọi khai ấy trên nhánh của vòng. Đó là điều cổng của repo đọc.

Sự độc lập là lý do của việc này: cổng chỉ thấy lượt soát có được khai, không thấy lời khai có thật. Một tác tử chấm
không phải người dựng chạy mắt thì lời khai mới đáng tin hơn lời người dựng tự khai.

Hai điều kit tự quyết:

- Phát hiện nào của mắt chặn vòng. Plugin không chấm vòng nào.
- Ai chạy bước 4. Tác tử `cham-ui` hôm nay bị cấm sửa và viết tệp; lời gọi khai là một lệnh của công cụ plugin đã cài ở
  repo, ghi vào sổ của plugin. Tác tử chấm hay vòng chính chạy nó là lựa chọn của kit.

**Bài kiểm phía kit.**

- `plugs` mẫu có một mắt, lệnh soát màn giả trả một lời đáp mẫu: lượt chấm có một lượt nhìn cho mỗi cặp màn và mắt, và
  bằng chứng của vòng nêu mắt nào, mấy phát hiện, mỗi điều đi đâu.
- `plugs` mẫu không có mục nào mang vai mắt: không tác tử nào được giao việc này, bằng chứng của vòng giống hôm nay.
- Lệnh soát màn giả thoát 2 (repo không có bản dựng hay trình duyệt để vẽ): bằng chứng ghi «không soát được» kèm lý do
  lệnh nêu, không tính là đã qua.

### Việc 3. Nói thẳng khi phiên không có plugin hay skill

**Hôm nay.** Kit im khi repo không có lệnh đọc màn, và điều ấy đúng: tệp vắng mặt là sự thật. Với mắt thì im là sai: chủ
repo đã chọn nó, nên một vòng trong đó nó không nhìn phải để lại dấu.

**Đề nghị.** Ba trường hợp, mỗi trường hợp một câu trong bằng chứng và trên thẻ Cổng 2, từng mắt một:

- Phiên không có plugin design-assembly, nên không chạy được lệnh soát màn: «mắt X không nhìn màn Y: phiên không có
  plugin design-assembly».
- Phiên có plugin mà không có skill của mắt: lệnh soát màn tự nói mắt ấy không nhìn và vì sao. Kit chép nguyên câu.
- Người dựng không có skill của một phích vai người soạn: người dựng khai «không dùng, vì sao» ở danh sách đã khai của
  màn, điều cổng của repo nhận từ đề bài 0027. Kit đưa lời khai ấy lên thẻ.

Không trường hợp nào được im, và không trường hợp nào được tính là mắt đã nhìn. Có chặn vòng hay không là lời của kit;
kit đang có luật «không đo được thì không bao giờ chặn» ở sàn thiết kế, và nó hợp ở đây.

**Bài kiểm phía kit.**

- Danh sách skill của phiên thiếu skill của một trong hai mắt: bằng chứng có một câu cho mắt thiếu, mắt kia vẫn có lượt
  nhìn.
- Phiên không có plugin: mỗi mắt của `plugs` có một câu, không lượt nhìn nào được ghi.
- Phiên đủ cả: không câu nào.

## Điều kit không cần làm

- Biết tên một phích nào, hay sửa mã khi có phích mới.
- Mở sổ của plugin. Kit tiếp tục chỉ gọi lệnh đọc màn; không thêm lệnh nào cho kit gọi ở bước đọc.
- Đổi cổng thiết kế riêng của kit (`executors.design.gate`) hay sàn thiết kế ở S4. Hai thứ ấy là việc khác.
- Chạy cổng của plugin theo cách mới. Nó đã tới vòng qua lệnh kiểm của repo.

## Thứ tự

1. Kit đọc trang này và báo về điều nó cần khác ở phần `plugs`, **trước khi** kho này dựng mục 29.5. Đây là lý do trang
   được viết sớm: hình chưa chốt nên còn đổi được không tốn gì.
2. Kho này dựng mục 29.5 (sau mục 29.1 của kế hoạch), chốt hình ở `contract.md` và sửa trang này theo.
3. Kit viết ba nhóm bài kiểm trên lời đáp mẫu, rồi dựng ba việc. Việc 1 chỉ cần tiêu chí 10; việc 2 cần tiêu chí 4, 6
   và 7; việc 3 cần tiêu chí 5.
4. Lượt đo của tiêu chí 12, ở kho này, trên một bản sao của onehub-inventory có chọn `ux-copy` ở ổ chữ, ghi ba điều:
   người dựng của vòng có nhận dòng phích không, mắt có chạy không, phát hiện đi đâu. Nếu lượt đo chạy trước khi kit
   dựng xong, nó ghi đúng điều ấy và không phán gì.

## Báo về

Phiên của kit báo về kho này:

- nhận hay không nhận từng việc, và ở bản kit nào;
- điều cần khác ở phần `plugs` hay ở lời đáp của lệnh soát màn;
- chỗ nào của trang này nói sai về kit.

Điều kiện mở lại ở kho này: kit báo một trong ba điều trên, mục 29.5 chốt hình của `plugs`, hay lượt đo của tiêu chí 12
cho thấy một chỗ hở mà trang này chưa nêu.

## Điều trang này chưa chắc

- Hình của `plugs` là bản phác, như đã nói.
- Kit được đọc ở một commit của bản 3.6.0. Kit đổi thì các chỗ nêu ở trên có thể đã dời.
- Trang luật của repo đã có một dòng cho phích vai người soạn (từ đề bài 0027). Trang này không kiểm người dựng của
  vòng, nhất là một tác tử con, có đọc trang luật ấy không. Nếu có, việc 1 trùng một phần với nó; lượt đo của tiêu chí 12
  sẽ cho biết.
