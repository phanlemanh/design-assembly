# Đề nghị gửi delivery-loop: thẻ phạm vi kể mọi chỗ dùng cùng khuôn, và chỗ tách riêng phải hiện ra

Ngày 2026-12-20, **bản hai** (bản một cùng ngày; bản hai chép lời đáp thật của lệnh đã dựng). Trang này dành cho phiên làm việc của kho **delivery-loop** (kit nghiệm thu). Nó đi cùng
[đề bài 0038](../wiki/specs/0038-places-that-share-a-template-share-its-decisions.md), viết theo lời chủ repo cùng ngày
(«Đồng ý», đáp câu viết đề bài cho Design Assembly và soạn tín hiệu gửi Kit).

Đây là một lời đề nghị. Kho này không làm gì ở kho của kit và không ghi tệp nào của kit
([quyết định 0141](../wiki/decisions/0141-the-kit-only-reads-the-ledgers-here.md)). Kit nhận hay không, nhận lúc nào và dựng
ra sao là lời chủ repo ở phiên của kho ấy.

**Phần của plugin mà trang này dựa vào đã dựng ở bản 0.144.0** (lát 1 của đề bài 0038, chủ repo duyệt ngày 2026-12-20,
[quyết định 0199](../wiki/decisions/0199-template-uses-are-read-from-the-source-on-each-call.md)): lệnh kể chỗ dùng, chỉ đọc. Lời
đáp mẫu dưới đây chép từ lệnh thật. Phần giữ (khuôn khai điều nó quyết, cổng đỏ khi một chỗ khác đi) là lát 2, chưa dựng.
Trang đối chiếu với kit 3.10.0 (commit `526cad2b1`), chỉ đọc.

## Vì sao

Ở onehub-inventory, tám bảng vẽ bằng một khuôn mà mỗi màn một cách: cùng một việc gọi hai tên, đặt hai bên; một yêu cầu về
«bảng dữ liệu» chỉ sửa một màn. Lượt rà ngày 2026-12-19 và 2026-12-20 thấy gốc chung:

> Nhất quán là điều phải đúng trên mọi chỗ dùng cùng lúc, còn mọi việc, mọi phép kiểm và mọi chữ ký đều theo từng màn.

Nguyên tắc «đổi ở mọi nơi, không tách riêng một màn» đã có ở repo ấy từ 2026-11-12, dưới dạng lời dặn. Nó không giữ được, vì
người làm là các phiên không có trí nhớ chung và mỗi phiên chỉ cố qua cổng của việc mình.

Chia việc theo câu «kho giữ giá trị, kit giữ cơ chế»:

- **Plugin giữ dữ kiện và phép kiểm:** khuôn nào dùng ở những chỗ nào, chỗ nào truyền gì, điều gì khuôn quyết thay mọi chỗ
  (đề bài 0038).
- **Kit giữ lúc hỏi và chữ ký:** phạm vi của một việc được chốt ở Cổng Phạm vi, và chỉ ở đó chủ repo thấy một việc sắp thu hẹp
  về một màn.

## Kit hôm nay, theo điều đã đọc

- Kit gọi đúng một lệnh của plugin, lệnh đọc màn, qua `plugins/acceptance-gate/scripts/so-man.cjs`; repo không có lệnh ấy thì
  kit im.
- `ban-do-khuon.cjs` đọc trang kiểu màn. Ở Cổng Phạm vi (`theCong1`) thẻ nêu kiểu đã chọn và màn mẫu. Ở Cổng Bằng chứng
  (`theCong2`) thẻ đếm tệp theo khuôn, lệch mới, nợ cũ, và có một câu cờ khi vòng chọn kiểu này mà vật chạm kiểu khác.
- Hồ sơ nêu màn nó chạm do phiên tự khai. Ở onehub một hồ sơ đã ký khai một màn, trong khi tệp nó sửa là khuôn của tám bảng.
- Không bước nào kể ra mọi chỗ dùng của một khuôn mà việc chạm tới.
- Không dòng nào trên thẻ nói một việc vừa thêm cho khuôn một tuỳ chọn chỉ một màn bật, hay vừa tách một bài kiểm cũ của hồ sơ
  đã ký thành hai kiểu. Cả hai đã xảy ra ở onehub, và cả hai qua cổng.
- Skill cắt lượt cắt theo sáu luật; câu của hàng việc là câu của phiên cắt. Ở onehub chủ repo nói «bảng dữ liệu», hàng việc ghi
  tên một màn.

Nếu điều nào ở trên đọc sai, phiên của kit sửa trang này trước khi xét.

## Bốn điều đề nghị

### D1. Mục «Chỗ dùng cùng khuôn» trên thẻ Cổng Phạm vi

- Khi việc chạm một khuôn hay một chỗ dùng của nó, kit gọi lệnh kể chỗ dùng của plugin (mục dưới) và in danh sách lên thẻ.
  Cách gọi như `so-man.cjs`: repo không có lệnh thì im.
- **Mặc định là đổi ở mọi chỗ dùng.** Hồ sơ muốn hẹp hơn thì đó là một câu hỏi cho chủ repo ngay trên thẻ, và lời đáp được ghi
  cùng chữ ký của cổng.
- Ở Cổng Bằng chứng: tệp đã đổi chạm một khuôn mà phạm vi đã ký hẹp hơn danh sách, không có lời nào của chủ repo, thì đỏ.

### D2. Tách riêng phải hiện trên thẻ

Hai dòng đầu thẻ Cổng Bằng chứng, để chủ repo duyệt hay bác:

- «Việc này thêm cho khuôn một tuỳ chọn chỉ một chỗ dùng.» Plugin nói được điều ấy (`new_single_use` ở lời đáp dưới).
- «Việc này đổi một bài kiểm của hồ sơ đã ký thành hai kiểu theo màn.» Điều này kit tự thấy: kit biết bài kiểm nào thuộc hồ
  sơ đã ký.

Hôm nay tách riêng là đường rẻ nhất qua mọi cổng. Hai dòng này không cấm; chúng làm đường ấy mất chỗ ẩn.

### D3. Lời gốc của chủ repo đứng cạnh câu của hàng việc

Khi một hàng việc sinh từ một tín hiệu hay một câu của chủ repo, thẻ Cổng Phạm vi in nguyên văn câu ấy cạnh câu của hàng. Kit
đã giữ đường tín hiệu → nhóm → việc → hồ sơ; đây chỉ là in đầu đường ấy lên thẻ.

### D4. Lời chê vừa sửa: riêng màn này hay cả kiểu?

Ở Cổng Bằng chứng, mỗi lời chê đã sửa trong vòng nhận một câu hỏi: «riêng màn này, hay mọi chỗ cùng kiểu?». Trả lời «cả kiểu»
thì kit chuyển nó cho plugin thành một đề xuất đổi luật (làn đề xuất của đề bài 0029). Ở onehub một kiểu hiện số điện thoại sửa
đúng ở một màn, hôm sau màn khác lặp lại, vì bài học nằm lại trong hồ sơ của một việc.

## Phần của plugin mà D1 và D2 dựa vào

Lát 1 của đề bài 0038, chỉ đọc, có từ bản 0.144.0. Một lệnh của bản công cụ trong repo, là một chỗ nối của hợp đồng, bản 1
(`contract.md`, mục «template-uses, version 1»):

```
node tools/design-assembly/template-uses.mjs --json --files <tệp nhánh đổi, cách nhau bằng dấu phẩy>
node tools/design-assembly/template-uses.mjs --json --base <commit nhánh tách ra>
```

Lời đáp thật của `--base`, cho một nhánh thêm tuỳ chọn `resizable` ở một trong ba danh sách cùng vẽ khuôn `Table` (repo mẫu
của bài kiểm, `tests/helpers/template-uses-repo.mjs`; chỉ gộp dòng cho gọn):

```json
{
  "version": 1,
  "base": "<commit của main>",
  "changed": ["src/lists/Orders.tsx"],
  "screens_known": true,
  "templates": [
    {
      "name": "Table",
      "kinds": ["list"],
      "file": "src/components/table.tsx",
      "touched_by": ["src/lists/Orders.tsx"],
      "uses": [
        {
          "file": "src/lists/Customers.tsx",
          "render": 1,
          "screens": ["customers"],
          "props": {
            "density": { "value": "compact" },
            "rows": { "given": true },
            "title": { "given": true }
          },
          "spread": false
        },
        {
          "file": "src/lists/Orders.tsx",
          "render": 1,
          "screens": ["orders"],
          "props": {
            "density": { "value": "compact" },
            "resizable": { "value": true },
            "rows": { "given": true },
            "title": { "given": true }
          },
          "spread": false
        },
        {
          "file": "src/lists/Returns.tsx",
          "render": 1,
          "screens": ["returns"],
          "props": {
            "density": { "value": "roomy" },
            "rows": { "given": true },
            "title": { "given": true }
          },
          "spread": true
        }
      ],
      "differs": ["density", "resizable"],
      "unread": ["rows", "title"],
      "new_single_use": ["resizable"]
    }
  ],
  "not_found": []
}
```

- `uses` kể mọi chỗ dùng, kể cả chỗ nằm ngoài glob `nhan_dien` của trang kiểu (ở đây trang chỉ kê hai tệp, lệnh kể đủ ba). Một
  chỗ dùng là một lần vẽ khuôn trong một tệp; `render` là lần vẽ thứ mấy trong tệp ấy.
- `props`: tuỳ chọn chỗ ấy truyền; `value` khi giá trị viết thẳng, `given` khi là biểu thức. `spread` là chỗ ấy truyền gộp một
  đối tượng, nên có thể truyền nhiều hơn danh sách.
- `screens`: các màn tới được tệp ấy theo import; `null` khi repo chưa có sổ màn (`screens_known` nói điều đó). Ở repo có tệp
  gom nhiều mô-đun, số màn kể ra rộng hơn số màn thật sự vẽ chỗ ấy (giới hạn `template-use-reach-is-by-imports`).
- `differs`: tuỳ chọn mà các chỗ dùng đang truyền khác nhau. `unread`: tuỳ chọn mọi chỗ đều truyền bằng biểu thức, lệnh không so
  được. `new_single_use`: tuỳ chọn một chỗ truyền mà ở `--base` chưa chỗ nào truyền; `null` khi gọi bằng `--files`, vì không có
  commit để so.
- `touched_by`: tệp nhánh đổi mà chạm khuôn này (tệp của khuôn, tệp khuôn nạp từ thư mục của nó, hay tệp của một chỗ dùng).
  Khuôn không bị chạm thì không có trong `templates`. `not_found`: khuôn trang kiểu nêu tên mà không tìm ra tệp.
- Mã thoát 0 khi có lời đáp, 2 khi gọi sai hay không đọc được repo. Lệnh chỉ đọc, và đáp được cả khi lệnh tầm chạm nói «chạy hết».
- Kit không cần biết tên tuỳ chọn nào và không phải diễn giải gì: nó in danh sách, hỏi, và ghi lời đáp.

Repo chưa lên bản 0.144.0 thì không có tệp lệnh này; kit nên im lặng như với `screen-facts.mjs` hôm nay.

## Điều không đề nghị

- Không đổi khuôn trang kiểu màn của kit. Mọi khoá mới của plugin nằm trong `khuon`, phần kit không đọc.
- Không nhờ kit phán một chỗ khác đi là đúng hay sai. Điều ấy là lời chủ repo, đi qua kênh lời đáp của plugin.
- Không nhờ kit soát cỡ, màu hay chữ giữa các màn.

## Câu hỏi cho phiên của kit

1. D1 đặt ở lối nào thì rẻ nhất: cùng lối với `so-man.cjs`, hay ở `ban-do-khuon.cjs` cạnh `theCong1`?
2. Lời đáp của chủ repo cho «hẹp hơn mọi chỗ dùng» nên nằm ở đâu trong hồ sơ để Cổng Bằng chứng đọc lại được?
3. D2, dòng thứ hai: kit nhận ra một bài kiểm cũ bị tách bằng cách nào mà không dò chữ?
4. Kit cần gì thêm ở lời đáp của plugin, hay thấy khoá nào thừa?
