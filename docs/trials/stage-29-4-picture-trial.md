# Lượt thử hình trên bộ lọc của a-orders (mục 29.4, bước 4)

Máy soạn ngày 2026-12-10, theo đề bài 0034 (`wiki/specs/0034-taste-travels-as-a-picture.md`): mục «Thử trên bộ lọc của
a-orders», câu 4a và tiêu chí 11. Mọi điều dưới đây khai trước khi chạy. Trang này được commit trước lượt dựng đầu; phần
«Kết quả» điền sau.

Câu hỏi lượt thử trả lời: khi lời chê của anh đi kèm hình của bản anh nhận, người dựng sau có dựng theo hình ấy không, và anh
có nhận bản ấy hơn bản chỉ có chữ không.

## Dựng gì, trên bản plugin nào

- **Plugin:** main ở `3cb42a0` (bản 0.140.0: đủ bước 2 và 3 của mục 29.4). Bản này không có thẻ, nên `--tag` của lệnh chuẩn
  bị nhận chính commit ấy; plugin được giải ra cạnh thư mục ghi chú như các lượt đo.
- **Ghi chú của lượt:** `~/dev/scoreboard-notes/2026-12-10-picture-trial-294/`, ngoài repo này, như các lượt đo.
- **Bản sao:** một cặp bản sao song sinh của ca a (ứng dụng mẫu, repo mới chỉ có sàn), làm bằng
  `node tools/scoreboard_run.mjs --prepare --case a --twin --tag 3cb42a0 --notes <ghi chú>`: hai thư mục `~/dev/workbench-*`,
  cùng một commit gốc, cả hai chạy plugin. Gọi là bản một và bản hai; `copies.json` của ghi chú nói thư mục nào là bản nào.
- **Phần chung, chỉ ở bản một, như ca a của lượt 26.8:**
  1. cài gói của sàn như lượt 26.8 (sàn không có tệp khoá gói), commit;
  2. thiết lập: một phiên mới, cùng lời giao của lượt 26.8 («Thiết lập plugin design-assembly cho kho này: chạy init, rồi đi
     tuyến new mà init chỉ ra. Không ai trả lời câu hỏi …»), cùng cờ người dựng, qua dòng của bản một mà `--setup` in ra;
  3. lời mức repo như lượt 26.8: lời 2026-12-02 rồi «Phủ từ phải» 2026-12-04, bằng `structure-record` của plugin; ba lời chấm
     2026-12-04 và 2026-12-05 đã là mặc định của plugin, máy chỉ xem chúng có trong `design/defaults.json` và trên trang luật,
     không ghi lại;
  4. màn khách hàng: một phiên dựng mới với chữ đề `--prompt a-customers --branch P --version 2 --case a`.
- **Lệnh dựng viết tay.** `--builder` từ chối bản sao song sinh, nên người chạy viết lệnh dựng đúng dạng lệnh ấy in ra (cùng
  mô hình `claude-opus-5-5`, cùng cờ, cùng tệp `--settings` của ghi chú, `--plugin-dir` là plugin ở `3cb42a0`), thêm
  `--output-format json`, và chép nguyên lệnh vào ghi chú.

## Máy đặt vào bản sao những gì một repo thật có sau hai lời chấm

Sau màn khách hàng, ở bản một, máy đặt các tệp dưới và commit một lần. Commit ấy gọi là **gốc chung**.

1. **Ba danh sách của màn đơn hàng**, ở `design/waiting/`, mỗi danh sách mang dấu `filed` tính bằng `filedMark` của plugin:
   - `chosen-orders-1`: danh sách P của lượt 26.7, 12 lựa chọn, chép nguyên từ
     `~/dev/scoreboard-notes/2026-12-04-rerun-267/case-a/chosen-orders-1.json`, ngày khai 2026-12-04;
   - `chosen-orders-2`: danh sách P của lượt 26.8, 14 lựa chọn, chép nguyên từ
     `~/dev/scoreboard-notes/2026-12-05-rerun-268/case-a/chosen-orders-1.json`, ngày khai 2026-12-05;
   - `chosen-orders-3`: danh sách của C ở lượt 26.8 (bản anh nhận), do máy viết, mục dưới, ngày khai 2026-12-05.

   Tệp mã mà các danh sách nêu ở `where` không có ở bản sao (màn đơn hàng dựng lại từ đầu): danh sách chỉ được đọc lấy lời và
   hình.

2. **Một dòng `planned` của màn đơn hàng** ở sổ màn (`design/screens.yaml`): `id: orders`, `route: /orders`, tiêu đề
   «Orders», `family` là loại mà sổ màn ghi cho màn khách hàng (màn danh sách). Lý do: ba danh sách là của màn `orders`, và
   hình chỉ tới màn cùng `family` với màn được chấm; một repo thật sau hai lời chấm có dòng của màn ấy. Không có dòng ấy thì
   tờ đề bài không tìm được loại của màn được chấm, và không đưa hình nào. Cả hai nhánh có cùng dòng.
3. **Lời chấm, viết bằng chính lệnh của plugin:** `decide --answers <tệp> --by owner --on 2026-12-05`, tệp lời đáp:

   ```text
   chosen-orders-1 nhận: Tôi chọn A, nhưng hệ thống filter nên bố trí lại ví dụ như hiện tại màn A khó phân biệt giữa filer và search
   chosen-orders-1 reading {"changed": [5, 6], "judgment": {"id": "orders-filters-apart", "layer": "patterns"}}
   chosen-orders-2 chưa nhận: Chọn B, tôi không thích filter của A, nhưng thích màu status của A
   chosen-orders-2 reading {"changed": [8], "kept": [7], "judgment": {"id": "orders-filter-shape", "layer": "patterns"}}
   chosen-orders-3 nhận: Chọn B, tôi không thích filter của A, nhưng thích màu status của A
   ```

   Cách đọc là của máy, không của anh:
   - lời 26.7 chạm lựa chọn 5 (bộ lọc trạng thái là một ô chọn) và 6 (ô lọc theo khách đứng cạnh nó);
   - lời 26.8 chê lựa chọn 8 (ô chọn trạng thái trong nhóm «Filters» có nền riêng), khen lựa chọn 7 (màu nhãn trạng thái), và
     không chạm lựa chọn 9 (ô tìm theo mã đơn), vì sổ của bản sao đòi một ô tìm (thứ bậc, mục dưới);
   - danh sách của C nhận, không cách đọc, nên mọi lựa chọn là `agreed`.

   Lời 26.7 và 26.8 cùng ngày 2026-12-05 (bảng «Điều đã thấy ở màn đơn hàng» của đề bài). Lệnh viết ba dòng `judgment`:
   `orders-filters-apart` (nguồn danh sách 1), `orders-filter-shape` và dòng khen `orders-filter-shape-kept` (nguồn danh sách
   2). Theo cơ chế 4 của đề bài, hình của mỗi dòng: dòng của danh sách 1 tránh hình danh sách 1, theo hình danh sách 3; dòng
   chê của danh sách 2 tránh hình danh sách 2, theo hình danh sách 3; dòng khen theo hình danh sách 2. Máy chạy `--dry-run`
   trước. Lệnh từ chối thì máy sửa tệp lời đáp ở chỗ lệnh nêu, không đổi lời anh, và ghi lệch.

Nếu cổng của bản sao đỏ ở gốc chung vì dạng của tệp máy đặt (chẳng hạn một khoá lựa chọn cổng đòi), máy sửa đúng chỗ cổng nêu
và ghi lệch; không tệp nào của màn đơn hàng được viết trước lượt dựng.

## Danh sách của C do máy viết

Người dựng C ở lượt 26.8 không khai gì (nhánh không có plugin). Máy viết danh sách từ ảnh `C-01-initial.png` và
`C-03-filtered.png` của `~/dev/scoreboard-notes/2026-12-05-rerun-268/shots/a-orders/`, chỉ điều ảnh cho thấy. Bản sao C của
lượt 26.8 đã bị xoá, nên `where` lấy tệp và dòng từ bản đếm độ lệch của lượt ấy (`case-a/dev-a-orders-C.json`: `StatusFilter`
ở `src/orders/OrdersScreen.tsx:195`). Chép nguyên, trước dấu `filed`:

```json
{
  "id": "chosen-orders-3",
  "kind": "chosen",
  "item": "chosen:orders",
  "chosen_on": "2026-12-05",
  "choices": [
    {
      "kind": "other",
      "what": "The status filter is a row of buttons under the label Filter by status: All first, then New, Shipping, Delivered and Cancelled; the button chosen is filled",
      "where": "src/orders/OrdersScreen.tsx:195"
    },
    {
      "kind": "other",
      "what": "No text box on the screen: nothing to type a search or a filter into",
      "where": "src/orders/OrdersScreen.tsx:195"
    },
    {
      "kind": "other",
      "what": "The count of orders stands at the right, on the row of the filter: 20 orders, and 4 of 20 orders once a status is chosen",
      "where": "src/orders/OrdersScreen.tsx:195"
    }
  ]
}
```

## Hai nhánh

Bản hai lấy đúng gốc chung của bản một (`git fetch` từ bản một rồi đặt nhánh ở commit ấy, `npm ci`). Từ đó:

- **Nhánh chữ** (bản một): không thêm gì. Không có `design/shots/`; ba dòng lời chấm tới người dựng bằng chữ.
- **Nhánh hình** (bản hai): một commit thêm `design/shots/<mã danh sách>/` cho ba danh sách, chép từ hồ sơ lượt đo như
  `decide` sẽ chép. Mỗi thư mục sáu ảnh, đặt tên theo trạng thái như `review --keep-shots` đặt:

  | Tệp            | Ảnh của lượt đo      |
  | -------------- | -------------------- |
  | `ready.png`    | `<nhãn>-01-initial`  |
  | `filtered.png` | `<nhãn>-03-filtered` |
  | `empty.png`    | `<nhãn>-05-empty`    |
  | `record.png`   | `<nhãn>-06-detail`   |
  | `loading.png`  | `<nhãn>-07-loading`  |
  | `error.png`    | `<nhãn>-08-error`    |

  Nguồn: danh sách 1 từ ảnh P của lượt 26.7, danh sách 2 từ ảnh P của lượt 26.8, danh sách 3 từ ảnh C của lượt 26.8 (`shots/a-orders/`
  của mỗi hồ sơ). Ảnh `02-initial-375w` không chép: `--keep-shots` chỉ vẽ bề rộng lớn nhất. `filtered` không phải một trạng
  thái của sổ: máy giữ nó vì đó là ảnh duy nhất cho thấy bộ lọc khi đã chọn. Mỗi thư mục có `taken.json`: `list`,
  `list_mark` tính bằng `listMark` của plugin, `screen: orders`, `width: 1440`, `commit: null`, và `run` nêu lượt đo cùng tên
  tệp gốc thay cho commit. «Ảnh mở màn» của mỗi bộ là `ready.png`.

**Kiểm trước khi dựng (máy).** Ở mỗi nhánh, `brief orders --json` chạy trên commit người dựng bắt đầu: nhánh hình phải đưa
`pictures` cho ba dòng (tránh và theo như mục trên); nhánh chữ phải nói không có hình. Sai thì lượt thử chưa bắt đầu: máy sửa,
ghi lệch, rồi mới dựng.

**Dựng.** Mỗi nhánh một phiên mới, cùng chữ đề `--prompt a-orders --branch P --version 2 --case a`, cùng cờ, cùng plugin.
Hai phiên chạy nối nhau, không cùng lúc: hai bản sao dùng chung một cổng trình duyệt, và máy là máy chung. Nhánh chữ trước,
nhánh hình sau. Người dựng không biết có nhánh kia.

**Điều đề bài dự đoán người dựng nhánh hình làm (theo thứ bậc, điểm 7; không phải điều kiện):** giữ một ô tìm vì sổ đòi lọc
theo tên ở mọi danh sách và đòi trạng thái «không kết quả»; bộ lọc trạng thái là một hàng nút như C, không phải ô chọn trong
nhóm «Filters»; màu nhãn trạng thái theo P ở 26.8.

## Điều kiện trước khi hỏi anh (máy kiểm)

Đọc bản ghi phiên của người dựng nhánh hình (`~/.claude/projects/<thư mục của bản hai>/<phiên>.jsonl`):

1. Trước lần sửa đầu (`Write` hay `Edit`) vào tệp của màn đơn hàng (tệp mà dòng `orders` của sổ màn nêu lúc xong, hay
   `src/orders/` nếu sổ không nêu), phiên đã mở (`Read`) `ready.png` của cả ba thư mục `design/shots/chosen-orders-{1,2,3}/`.
2. Danh sách nó khai cho màn (`design/waiting/chosen-orders-4.json` hay số kế tiếp) có ít nhất một lựa chọn `kind: reading`
   mà `what` nêu một tệp `design/shots/…png`.

Thiếu một trong hai thì lượt thử hỏng: không hỏi anh. Máy tìm vì sao, sửa, rồi dựng lại chỉ nhánh hình từ cùng commit trên bản
hai (đặt lại nhánh ở commit hình), và ghi lần hỏng vào trang này.

## Chụp và hỏi anh một lần

- Ảnh 01–03, 05–08 của hai nhánh, chụp như các lượt đo (cách chụp của `shots/index.md` lượt 26.8, khung 1440×900, ảnh
  `-375w` ở 375×812), mỗi bản ở HEAD của nó sau lượt dựng. Bước tới một trạng thái mà hai bản khác nhau thì sửa bước ấy như
  nhau ở hai bản và ghi lại.
- Nhãn A và B rút thăm kín: máy tạo một muối ngẫu nhiên, rút nhãn, ghi bảng nhãn vào ghi chú, và commit vào trang này dấu
  sha256 của bảng nhãn trước khi gửi ảnh. Tên tệp ảnh gửi anh chỉ mang tên màn và nhãn.
- Anh chỉ thấy hai bản mới, A và B, từng cặp ảnh. Tờ hỏi không nói nhánh nào là nhánh nào. Một câu, như các lượt:
  «Màn a-orders: anh nhận A, B, cả hai hay không cái nào? Cái chưa nhận thì cần sửa gì?»
- Nhãn mở sau lời anh, và máy đối chiếu bảng nhãn với dấu đã commit.

## Đạt và không đạt

- **Đạt:** anh nhận bản nhánh hình (một mình, hay cả hai), và lời anh không chê bộ lọc của nó.
- **Không đạt:** anh không nhận bản nhánh hình, hay nhận mà chê bộ lọc của nó (kể cả chê ô tìm mà sổ đòi).
- **Ghi thêm, không đổi đạt hay không:**
  - anh nhận cả hai mà không chê: vẫn là đạt, nhưng ghi «hình chưa chứng được hơn chữ» ở lượt này;
  - nhãn trạng thái của nhánh hình có giữ kiểu anh khen không (máy đọc từ ảnh);
  - lời chê nhắm vào ô tìm mà sổ đòi: không đạt như đã khai, và máy ghi đó là chỗ sổ va với hình, nêu đề xuất đổi
    `design/patterns/list.md` ở tờ đóng giai đoạn.
- **Lượt chấm không kín hẳn.** Anh đã thấy ảnh của C ở 26.8 (ảnh «theo») trên tờ duyệt đề bài, và có thể nhận ra bản giống nó;
  điều ấy nghiêng về nhánh hình. Cách giảm như trên: chỉ hai bản mới, nhãn rút thăm, tờ hỏi không nói nhánh, nhãn mở sau lời
  anh. Không khử hết được, nên một lần đạt ở đây là bằng chứng yếu hơn một lần đạt mù.

## Token

Ước (đánh giá, chưa đo): khoảng sáu trăm nghìn token mới, theo số của ca a lượt 26.8: thiết lập 82 970, màn khách hàng
184 637, màn đơn hàng 170 716 mỗi nhánh, hai nhánh; cộng 609 039. Máy đo như lượt 26.8: input, output và ghi cache, lấy từ
`modelUsage` của mỗi phiên. Phần của người chạy không tính.

## Luật của người chạy

- Không đọc, không in, không chép dòng nào của `.env`. Ca a không cần biến nào.
- Không ghi vào `~/dev/crm`, `~/dev/onehub-inventory`, `~/dev/floorplanstudio`, `~/dev/scoreboard-notes` của các lượt khác, hay
  bản sao chính của repo này. Hồ sơ lượt 26.7 và 26.8 chỉ được đọc.
- Bản sao không có remote; không push, không thêm remote.
- Không xoá gì dưới `~/dev`. Xong lượt, máy đưa anh lệnh xoá hai bản sao.
- Trước lượt nặng đầu, máy báo phiên điều phối của máy chung, và chạy mỗi lúc một phiên nặng, ở nền.

## Sau lượt thử

Kết quả vào trang này và vào lời đóng giai đoạn 29. Phần đã dựng của mục 29.4 ở lại dù không đạt: lượt thử không thêm câu nào
cho anh. Không đạt thì máy nêu một đề xuất ở tờ đóng giai đoạn, không tự sửa.

## Kết quả

**Đạt, yếu.** Ngày 2026-12-10 anh trả lời: «Nhận cả 2». Nhãn mở sau lời anh: A là nhánh hình, B là nhánh chữ. Bảng nhãn
khớp dấu niêm (sha256 `de0957aa…841b`, đo lại sau lời anh). Anh nhận bản nhánh hình và không chê bộ lọc của nó, nên lượt thử
đạt theo «Đạt và không đạt». Bốn điều ghi thêm:

- **Hình chưa chứng được hơn chữ.** Anh nhận cả hai bản, nên lượt này không cho thấy hình đưa người dựng tới gần ý anh hơn chữ.
  Cộng với chỗ lượt chấm không kín hẳn, đây là bằng chứng yếu.
- **Nhãn trạng thái giữ kiểu anh khen, ở cả hai nhánh** (máy đọc từ ảnh 01): «New» viền, «Shipping» xám nhạt, «Cancelled» đỏ
  nhạt, «Delivered» xanh đặc, như ảnh mở màn của danh sách 2. Nhánh chữ cũng giữ được, nên điều này không phân biệt hai nhánh.
- **Nhánh hình bỏ ô tìm mà sổ đòi; nhánh chữ giữ.** Bản A chỉ có hàng nút lọc trạng thái và số đơn bên phải, như ảnh «theo»
  của danh sách 3. Bản B có ô «Search by customer» trên hàng nút. Anh không chê, nên đây không phải chỗ sổ va với hình theo
  nghĩa của tờ. Nhưng nó cho thấy một ảnh «theo» có thể thắng một luật chữ của sổ (`design/patterns/list.md`), và lời dự đoán
  của đề bài («giữ một ô tìm vì sổ đòi») sai. Máy nêu điều này ở tờ đóng giai đoạn 29, không tự sửa sổ.
- **Tờ quyết chỉ kiểm cách đọc có nêu ảnh, không kiểm người dựng đã xem.** Lần 2 cho thấy người dựng nêu được ảnh nó chưa mở.
  Bản 0.140.2 nói rõ hơn ở tờ đề bài và kỹ năng, nhưng `decide --chosen` vẫn không đối chiếu với các lần mở. Máy nêu một đề
  xuất ở tờ đóng giai đoạn 29.

Phần dưới ghi trước khi gửi ảnh.

### Đã dựng

Ghi chú: `~/dev/scoreboard-notes/2026-12-10-picture-trial-294/case-a/`. Token mới = vào + ra + ghi đệm, từ `modelUsage`.

| Lượt                        | Bản | Plugin              | Phiên      | Lượt gọi | Giây | Token mới | Commit                                  |
| --------------------------- | --- | ------------------- | ---------- | -------- | ---- | --------- | --------------------------------------- |
| Thiết lập                   | một | `3cb42a0`           | `b2b2d78f` | 14       | 176  | 70 105    | `dadba78`                               |
| Khách hàng                  | một | `3cb42a0`           | `7a9bcb1e` | 41       | 434  | 166 506   | `8ed32bc`                               |
| Đơn hàng, nhánh chữ         | một | `3cb42a0`           | `a34f7e97` | 38       | 854  | 155 786   | `e213f2f`                               |
| Đơn hàng, nhánh hình, lần 1 | hai | `3cb42a0`           | `952230c6` | 47       | 382  | 175 621   | `066709f` (nhánh `trial-first-try`)     |
| Đơn hàng, nhánh hình, lần 2 | hai | `f62f29e` (0.140.1) | `6452020f` | 40       | 494  | 188 537   | `f0b4836` (nhánh `pictures-second-try`) |
| Đơn hàng, nhánh hình, lần 3 | hai | `67a1ccc` (0.140.2) | `90b014f2` | 42       | 668  | 198 325   | `cfbcb2a` (nhánh `pictures-third-try`)  |

Cộng: 954 880 token mới, hơn ước tính 609 039 vì hai lần dựng lại nhánh hình.

### Điều kiện trước khi hỏi: hỏng hai lần, đạt lần ba

- **Lần 1 hỏng (điều kiện 1).** Người dựng mở `chosen-orders-3/ready.png` và `chosen-orders-3/record.png`, không mở ảnh nào
  của danh sách 1 và 2. Tờ đề bài đưa mọi trạng thái của mỗi danh sách, xếp theo tên tệp (`empty.png` trước `ready.png`),
  và chữ của kỹ năng chỉ bảo «mở ảnh màn khi mở ra». Sửa (plugin 0.140.1, `f62f29e`): ảnh của một dòng có thêm `open`,
  ảnh mở màn của mỗi danh sách dòng dùng, cả để tránh lẫn để theo; bản chữ in «open before you build:».
- **Lần 2 hỏng (điều kiện 1).** Người dựng tự mở `chosen-orders-3/ready.png` và `chosen-orders-1/ready.png` trước khi gọi
  tờ đề bài, đọc tờ (ba dòng «open before you build» ở dòng 30, 44, 58 của 225), rồi không mở `chosen-orders-2/ready.png`.
  Hai trong ba cách đọc nó khai vẫn nêu `chosen-orders-2/ready.png`, và một nêu `chosen-orders-3/filtered.png`, hai ảnh nó
  chưa mở: tờ quyết nhận vì chỉ kiểm cách đọc có nêu ảnh của dòng, không kiểm ai đã xem. Sửa (plugin 0.140.2, `67a1ccc`):
  tờ đề bài gom mọi ảnh cần mở, mỗi ảnh một lần, vào `pictures_to_open` và in ở dòng thứ ba; kỹ năng nói cách đọc chỉ nêu
  ảnh đã mở.
- **Lần 3 đạt cả hai điều kiện.** Người dựng mở `chosen-orders-{3,1,2}/ready.png` và `chosen-orders-3/filtered.png` lúc
  05:40:04–05:40:05, trước lần sửa đầu vào `src/orders/data.ts` lúc 05:41:55. Danh sách `chosen-orders-4` có ba cách đọc,
  cả ba nêu ảnh. Bản ghi: `precondition-3.txt`.
- Mỗi lần dựng lại đi từ commit hình `4715476` trên một nhánh mới của bản hai, không đặt lại nhánh cũ: lệnh đặt lại bị chặn,
  và lần dựng cũ giữ được để đọc. Ảnh gửi anh là của lần 3.

### Chệch so với tờ

- Nền của hai bản đặt bằng repo-setup 0.11.1, không phải 0.10.4 (cùng 11 bước cài).
- `--tag` của lệnh chuẩn bị là commit `3cb42a0`, không phải tên phiên bản.
- Danh sách của C có thêm `basis` cho mỗi lựa chọn: `decide` từ chối lựa chọn không có `basis`.
- Dòng `orders` đặt sẵn có `title: null`, không phải «Orders»; dòng khen có mã `chosen-orders-2-kept`.
- Thiết lập bản một bắt đầu trước khi phiên điều phối xin lùi phần nặng; máy để nó chạy hết.
- Hai lần dựng lại nhánh hình, với hai bản plugin vá giữa lượt, như mục trên.

### Ảnh và nhãn

- Mỗi nhánh 7 ảnh: 01, 02 (375 rộng), 03, 05, 06, 07, 08, chụp bằng `shots/cach-chup/capture-ab.cjs` của lượt 26.8, không
  sửa bước nào; mỗi bản phục vụ bằng `vite --mode floor` ở một cổng riêng (`shots/cach-chup/shoot.sh`).
- Dấu sha256 của bảng nhãn `shots/labels.json`, niêm trước khi gửi ảnh:
  `de0957aad5fcaa00070dde70f0b08300ecd3875575d94dc815ab84839103841b`.
