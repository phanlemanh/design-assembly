# Mục 16.7: tầng cấu trúc được hỏi trước khi dựng, cả khi repo chưa có sổ

Ngày 2026-12-01. Lượt thử 17 (mục 16.6) cho thấy dòng «xong khi» thứ hai của giai đoạn 16, «Trên một repo chưa có quyết
định ấy, cổng đỏ trước khi dựng và câu hỏi tới chủ repo đúng một lần», mới đúng một phần. Chủ repo nói «Chưa đóng, sửa
dòng hai» và chọn «Phép kiểm theo nhánh». Trang này ghi bốn đầu ra chạy bằng lệnh sau khi sửa (plugin 0.96.0), không tác
tử dựng nào, trên một bản sao bỏ đi của kho này: không remote, một nhánh `main` tại chỗ. Kho này không có sổ cấu trúc.

## Chuẩn bị

`adopt` trên bản sao đặt đúng một dòng mới, `structure-first`, rồi được commit vào `main`:

```text
rows to add: 1
  held      checked by this plugin's tool, seen failing on a changed copy
    structure-first: a screen or an action a branch adds has its row of design/structure.yaml, a surface and a mode, before it is built
```

## (i) `main`, chưa có sổ cấu trúc: cổng xanh

```text
design/structure.yaml: No such file or directory
design-assembly: 46 decisions held by 90 checks, each seen failing on a changed copy
exit 0
```

## (ii) Nhánh `work` thêm một ô nhập cho `createItem`, chưa dựng gì: cổng đỏ

Thay đổi duy nhất là hai dòng trong `ontology/actions.yaml`, chưa commit.

```text
design-assembly: 1 problem(s)
  structure-first: not decided before it is built: Item × create on reference (this branch changes the action createItem): there is no design/structure.yaml; put the question structure-facts.mjs gives for the pair to the owner and write the answer with structure-record.mjs; an agent never writes or infers the owner's words
exit 1
```

## (iii) `structure-record` ghi dòng bằng lời thế chỗ: cổng xanh

Lời ghi là lời thế chỗ cho bài thử, đánh dấu «[test]», không phải lời chủ repo.

```text
structure facts: 1 pair(s), 1 not decided
structure: wrote Item × create (dialog, draft) in design/structure.yaml
    decided: "«[test] lời thế chỗ cho bài thử, không phải lời chủ repo», 2026-12-01"
design-assembly: 46 decisions held by 90 checks, each seen failing on a changed copy
exit 0
```

## (iv) Cặp Item × view do `reference` và `overdue` cùng mang, chưa có dòng: xếp cả hai phiếu, một câu chờ

`brief reference --queue` rồi `brief overdue --queue`. Hàng chờ có một câu về bố cục; phiếu của cả hai màn đọc cùng câu
ấy. Màn `reference` còn mang Item × remove, nên câu gọi tên cả hai cặp; `overdue` chỉ mang Item × view và đọc câu rộng hơn.

```text
design/waiting/screens-layout-Item.remove+Item.view.json | item: screens:layout:Item.remove+Item.view
reference: 13 layout: asked   (screens-layout-Item.remove+Item.view)
overdue:   13 layout: asked   (screens-layout-Item.remove+Item.view)
  question: For every screen that carries Item × remove, Item × view, slot 13, layout: …
```

Bốn tệp khác trên hàng chờ là của các ô khác (nguyên tắc, đổi mô hình dữ liệu, và ô «màn khác bị chạm» của từng màn, giới
hạn `brief-touched-screens-asked-per-screen` đã có), không phải câu về bố cục.

## Dòng «xong khi» thứ hai: cho thấy được, với ba điều nói kèm

- **Cổng đỏ trước khi dựng:** được, cả khi repo chưa có sổ nào (ii), với điều kiện dòng `structure-first` đã được người
  dẫn hay `adopt` đặt. Repo chỉ nâng bản thì không có dòng, cổng vẫn im như trước (`structure-first-reads-three-changes`).
- **Câu hỏi đúng một lần:** được với cặp hai màn cùng mang (iv). Chưa được khi hai màn mang hai tập cặp gối nhau mà không
  tập nào chứa tập kia, và ở repo có công cụ cũ hơn 0.96.0 (`brief-layout-pairs-overlap`).
- Cổng và phiếu là hai chỗ đọc của cùng một câu: dòng đỏ của cổng chỉ sang `structure-facts`, phiếu xếp câu lên hàng chờ.
  Không gì buộc tác tử xếp phiếu; cổng thì buộc dòng sổ có trước khi nhánh xanh.

## Để ngỏ

Lượt thử 17 ghi nhận chủ repo phải quyết mười điều trong khi câu hỏi của công cụ cho mỗi cặp chỉ hỏi bề mặt và chế độ.
Lát này không mở rộng câu hỏi; điều đó còn nguyên.

Kiểm thử của lát này được thấy đỏ trước: `docs/trials/item-16-7-tests-red-run.txt`.
