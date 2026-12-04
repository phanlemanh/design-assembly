---
type: decision
title: "Hệ sống: làn đề xuất đổi luật, ô serves, ghi chú phát hành ở lại trong repo, lời nói giữ ngày nói"
links:
  - wiki/specs/0029-the-system-that-evolves.md
  - wiki/decisions/0170-setup-in-one-sitting.md
  - wiki/decisions/0169-every-choice-reaches-every-builder.md
  - wiki/specs/0024-decide-and-declare-and-learn-from-verdicts.md
  - wiki/specs/0025-the-design-system-release-in-seven-parts.md
  - docs/trials/item-26-6-evolves-tests-red-run.txt
sources:
  - plugins/design-assembly/scripts/propose.mjs
  - plugins/design-assembly/scripts/decide.mjs
  - plugins/design-assembly/scripts/verdict.mjs
  - plugins/design-assembly/scripts/brief-readers.mjs
  - plugins/design-assembly/scripts/status.mjs
  - plugins/design-assembly/scripts/release-parts.mjs
  - plugins/design-assembly/scripts/upgrade.mjs
  - plugins/design-assembly/scripts/apply.mjs
  - plugins/design-assembly/scripts/change.mjs
  - plugins/design-assembly/scripts/change-decision.mjs
  - plugins/design-assembly/scripts/setup-finish.mjs
  - plugins/design-assembly/templates/tools/design-assembly/release-notes.mjs
  - plugins/design-assembly/templates/tools/design-assembly/structure-record.mjs
  - plugins/design-assembly/templates/tools/design-assembly/waiting.mjs
  - plugins/design-assembly/templates/tools/design-assembly/ledger.mjs
  - plugins/design-assembly/templates/tools/design-assembly/contract.mjs
  - plugins/design-assembly/references/standard-decisions.json
  - plugins/design-assembly/references/contract.md
---

# 0171 Hệ sống

## Status

Accepted, 2026-12-04. Dựng đề bài [0029](../specs/0029-the-system-that-evolves.md) (đã duyệt), plugin 0.122.0, mục
26.6 của kế hoạch, đề bài thứ tư và cuối, sau [0170](0170-setup-in-one-sitting.md). Chủ repo giữ lựa chọn của máy: đề
xuất đổi luật gặp anh ở lần chấm kế tiếp, không thêm lần xuất hiện, và được thách cả lời anh đã nói, luôn kèm một bản
dựng đúng luật như đang quyết. Lựa chọn 3a: ô `serves` trên dòng sổ quyết định, hình sổ bản 2.

## Context

Lượt đo mốc 26.4 thấy hệ không có đường để một luật lỗi thời được đổi: người dựng hoặc lách lặng lẽ, hoặc tuân thủ mà
không ai biết luật đã cũ. Dòng sổ không nói nó phục vụ điều gì, nên không ai cân được đề xuất. Một lần lên đời không để
lại dấu nào trong repo (khe S4), nên phần phiên bản (P7) không bao giờ tới trên repo đã lên đời. Và `structure-record`
ghi lời anh nói hôm trước với ngày hôm nay.

## Decision

- **Làn đề xuất.** `decide --propose --rule <decision:ID | structure:ENTITY/TASK | choice:KEY> --to … --why …
--screen <màn> [--shot A --shot B]` (`scripts/propose.mjs`) viết đúng một tệp `design/waiting/propose-<luật>-<n>.json`
  loại `proposal`: luật như đang quyết (nguyên văn), luật phục vụ gì và ai nói (`serves_by`: `ledger`, `plugin` hay
  `machine`), đề xuất, lý do, phạm vi (các màn), hai ảnh hay lý do không có bản thử. Không dừng ai, tờ quyết bày riêng
  thành thẻ, không đếm là câu chờ. Từ chối (mã 2, không ghi gì) khi luật không có, thiếu `--why`, màn ngoài sổ màn, luật
  đã có đề xuất chờ, hay trùng một đề xuất đã bác (nêu dòng sổ của lời bác).
- **Lời đáp đi qua đúng người ghi của luật.** «nhận»: dòng sổ cấu trúc qua `answerText` của `structure-record`
  (`decided` mang lời anh và mã đề xuất); lựa chọn qua `blueprintWithChoice`, cùng đường `change --to`; dòng sổ quyết
  định qua một dòng `judgment` mã `<đề xuất không có propose->-taken`. «bác»: dòng `judgment` mã `…-refused`, nguồn là
  tệp đề xuất, ghi chú `refused by <tên> on <ngày>: «lời» (proposal …)`, khớp dạng dấu của tờ quyết. Ô «luật» của đề bài
  dựng màn (`brief`) đưa dòng ấy vào cho mỗi màn trong phạm vi.
- **`serves`.** `standard-decisions.json` có một câu riêng cho mỗi dòng trong 93 dòng; `apply` viết nó lên dòng nó giữ
  và nâng `version` của sổ lên 2 lần đầu (`mergeLedger`). Hình sổ bản 2 nhận ô `serves`; tệp bản 1 đọc như cũ, và sổ mới sinh ở bản 1 để bản công cụ cũ hơn vẫn đọc được. Lệnh đo
  bảy phần coi `serves` là một lý do như ghi chú.
- **Ghi chú phát hành.** `release-notes.mjs` trong bản công cụ: định dạng, nhãn (đổi được qua `releaseNotes` của
  `design/book-words.json`), `addEntry` thêm mục lên đầu và giữ từng byte mục cũ, số bản suy ra từ số mục. Mỗi mục mang
  một dòng đánh dấu `<!-- design-assembly: KIND [FROM -> TO | TO] -->` để P7 đếm lần lên đời mà không phụ thuộc ngôn
  ngữ. Người ghi: `init --finish` (dấu `setup`), `upgrade` khi đem một bản khác vào (dấu `upgrade` cho mỗi bước tiến
  của dấu bản git còn giữ mà chưa có mục; cùng bản thì không thêm mục), `decide` (mỗi lời đáp đề xuất một mục; lời đáp khác đổi luật thì một mục chung),
  `change` (đổi đã giữ, kể cả khối bỏ, gộp, nới), `structure-record` (lời anh, và dòng `--waiting`).
- **Dòng cổng đặt dưới `ledger-shapes`, không là dòng chuẩn thứ 94.** Kiểu kiểm `release-notes` nằm dưới dòng đã có
  `ledger-shapes`, như `choose-first`: không thêm dòng chuẩn, không đổi số 93, `apply`, `adopt` và `upgrade` cùng đặt
  nó. Nhánh có gốc chưa có trang ghi chú thì không bị giữ, nên nhánh thiết lập (bốn tuyến) và nhánh lên đời mang trang
  vào vẫn xanh.
- **P7 đọc ghi chú.** Mỗi bước dấu bản git giữ phải có mục đánh dấu `upgrade FROM -> TO`; bước trước hay tới bản mục
  `setup` nêu là của thiết lập. Thiếu thì «chưa tới» và nêu bước; đủ thì «tới» và nói bản thứ mấy của hệ.
- **Lời nói giữ ngày nói.** `structure-record --on YYYY-MM-DD`; ngày sau hôm nay hay sai dạng thì từ chối; thiếu cờ
  thì hôm nay. Seam giữ bản 2, cách dùng thêm `[--on YYYY-MM-DD]`.
- **Đếm.** `status --json` có `proposals {raised, taken, refused, waiting}` và `repeated_complaints`; lời chấm «chưa
  nhận» mà dòng nó viết thay dòng của một lời chấm trước được đánh dấu `repeats` trên danh sách (chỉ khi bản công cụ
  của repo biết khoá ấy).

## Consequences

- Sửa sau duyệt (cùng PR): chỉ «nhận» (nhan, taken) đứng một mình hay trước «:» «,» mới nhận một đề xuất; mọi lời
  đáp khác («giữ nguyên», «giữ luật như cũ», «nhận xét: …», keep) là bác, giữ nguyên câu anh nói. Ô `serves` và số
  hình sổ không tính là đổi luật, nên lượt `apply` đầu sau khi lên đời không làm dòng cổng `release-notes` đỏ. Ngày
  «hôm nay» là ngày nơi lệnh chạy (`localDay` trong `governance.mjs`), dùng chung cho `structure-record`, `upgrade` và
  `propose`.
- Máy chọn, khai để anh gạch nếu không muốn: repo đã lên đời nhiều lần trước khi có trang ghi chú thì mục đầu mang
  một dấu khoảng `before-notes A -> B` cho các bước ấy và một dòng thấy được «N bước lên đời trước khi có ghi chú
  phát hành», không mang dấu cho từng bước; không bao giờ có dấu cho bước lùi. P7 nói thật: N bước trước khi có ghi
  chú, từ đó mỗi bước có mục, và **tới** trên các bước từ đó.
- Lệch khỏi đề bài, khai: `upgrade` không viết `serves` vào dòng sổ đã có (giữ luật «không bao giờ ghi một dòng sổ»,
  tiêu chí 8 chỉ nêu `apply`); giới hạn mở `upgrade-writes-no-serves`. Bài kiểm cũ khẳng định cách cũ đổi cùng PR: danh
  sách tệp của `change` và của `decide --dry-run` có thêm `design/release-notes.md`; dòng cách dùng của `structure-record`
  có thêm `--on`; bài «cùng câu trả lời hai lần» của `status` so với `fullStatus`; mã thoát của các lệnh trên repo mẫu
  của `brief` (vốn còn một câu chờ) không còn được coi là 0.
- Repo có bản công cụ cũ hơn 0.122.0: `adopt` không đặt dòng cổng `release-notes` (bản công cụ ấy sẽ đọc nó là phép kiểm
  lạ); `upgrade` đặt nó cùng bản công cụ mới. Các bản ghi đóng băng của bản cũ trong bài kiểm thêm tệp công cụ và phép
  kiểm mới; khi chạy công cụ cũ, bài kiểm bỏ dòng cổng mà công cụ ấy chưa biết. Trên repo không trong git và chưa có
  trang ghi chú, dòng cổng im lặng. `status` in dòng đề xuất và lời chê lặp lại khi có ít nhất một; JSON luôn mang số.
- Ba giới hạn mở: `proposal-lane-three-kinds-of-rule` (trang loại màn và khuôn chưa có làn),
  `upgrade-writes-no-serves`, `structure-record-notes-name-no-one`.
- Tiêu chí 15 (ca d báo phần phiên bản **tới**, mỗi ca in số đề xuất và lời chê lặp lại cạnh mốc 0) đo ở lượt đo lại
  26.6, không chạy trong PR này.
