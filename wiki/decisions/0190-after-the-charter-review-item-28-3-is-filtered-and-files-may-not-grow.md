---
type: decision
title: "Sau lượt rà theo đường hướng: mục 28.3 lọc bằng phép thử của N3, và tệp mã lớn không được lớn thêm"
links:
  - wiki/charter.md
  - wiki/decisions/0180-plan-v2-stages-27-to-31.md
  - wiki/decisions/0186-the-owners-answers-go-through-their-channel.md
  - wiki/decisions/0187-the-owners-answers-signed-by-the-owners-key.md
  - wiki/decisions/0189-the-scoreboard-reads-the-owners-verdicts-through-the-answers-channel.md
  - wiki/specs/0031-the-owners-words-go-through-their-channels.md
  - docs/trials/stage-26-report.md
sources:
  - docs/plan/plan.json
  - plugins/design-assembly/references/limits.json
  - "chủ repo, 2026-12-08: «Đừng từ Charter rà soát và đánh giá những hạng mục đã làm các ngày qua, trước khi đi tiếp mục 28.3»"
  - "chủ repo, 2026-12-08: «Làm thế để cho code tinh gọn và hiệu quả dễ bảo trì cũng như cập nhật?»"
  - "chủ repo, 2026-12-08: «Làm cả hai», đáp câu «Lọc 28.3 và thêm chốt chặn phình mã vào make check?»"
---

# 0190 Sau lượt rà theo đường hướng

## Status

Đã quyết, 2026-12-08. Chủ repo: «Làm cả hai», đáp câu «Lọc 28.3 và thêm chốt chặn phình mã vào make check?». Lời ấy quyết
hai điều: mục 28.3 được lọc bằng phép thử của N3, và `make check` có chốt chặn phình mã. Mọi điều khác ở trang này là máy
chọn rồi khai, chủ repo gạch được: bảng lọc từng dòng, ngưỡng 150 dòng cho một phần sửa, việc tệp kiểm không tính, năm điều
«cách làm từ đây», và việc lọc mục 30.2. Phần lọc đổi dòng «xong khi» thứ ba của giai đoạn 28; chốt chặn phình mã là việc
ngoài kế hoạch, thuộc tinh thần giai đoạn 30.

## Context

Trước mục 28.3 chủ repo bảo rà các hạng mục của kế hoạch bản 2 theo [đường hướng](../charter.md). Mốc so là kết quả giai
đoạn 26 ([báo cáo](../../docs/trials/stage-26-report.md)): «anh nhận ngay» (K2) sống 7 trên 8; ba ngưỡng chết ở cả bốn lượt
đo là độ lệch so với sổ (C1), lời chủ repo cho một màn (K1) và câu hỏi sai.

| Hạng mục                              | Phục vụ điều gì của đường hướng        | Rà                              |
| ------------------------------------- | -------------------------------------- | ------------------------------- |
| Giai đoạn 27, thiết lập chắc          | N7, «repo nào cũng cài được», C4       | Khớp                            |
| Bản sửa ngoài kế hoạch 0.130.1 (0185) | Giữ cổng chạy được                     | Cần, nhỏ                        |
| Lớp mặc định của kênh lời đáp (0186)  | G2, G3; chạm ngưỡng chết «câu hỏi sai» | Khớp; chưa đo lại               |
| Lớp ký (0187), tám lượt soát          | C2                                     | Lệch: không qua phép thử của N3 |
| Tờ điểm đọc lời chấm qua kênh (0189)  | Giữ số K2 là lời chấm thật             | Khớp                            |

Bốn chỗ lệch:

1. **Lớp ký không qua phép thử của N3** («việc này làm K1 hay K2 tốt lên, hay chỉ làm tăng số dòng có lệnh kiểm?»). PR 310 thêm
   5.716 dòng, trong đó 1.446 dòng mã công cụ của plugin và 2.425 dòng bài kiểm. Chưa repo nào có khoá; mối nguy nó chặn (tác tử giả lời chủ repo qua chính lệnh) chưa thấy ở lượt đo nào, điều đã thấy là lời viết
   tay và lớp mặc định đã chặn; dòng «xong khi» của giai đoạn 28 không đòi nó. Máy là bên khuyến nghị nó ở đề bài 0031.
2. **PR 310 chạm phần đóng băng:** `core-join.mjs` và `core-leave.mjs` đổi 19 dòng để nối với bộ ký. Thân PR 310 và
   quyết định 0187 có nêu `core --settle` ký; điều máy không nêu lúc xin duyệt là việc ấy chạm phần đóng băng, và rằng
   `core --leave` cũng đổi. Đường hướng nói phần `core` «giữ nguyên và vẫn chạy; không thêm».
3. **Mục 28.3 và 30.2 được định nghĩa bằng thước phụ:** «đóng 12 dòng báo sai» là số dòng giới hạn đóng, thứ đường hướng nói
   «không là lý do để làm một việc». Trong 12 dòng ấy 8 dòng mức vừa, 4 dòng mức thấp.
4. **Câu máy gửi chủ repo mấy ngày qua chỉ có chữ** (N9); câu xin duyệt PR 310 thiếu phần «khi nào khuyến nghị này sai».

Mã của plugin ở bản 0.132.0: 188 tệp công cụ, khoảng 77.000 dòng; 21 tệp vượt 800 dòng (`apply.mjs` 3.549, `decide.mjs` 2.462,
`contract.mjs` 2.396, `check.mjs` 2.279); `owner-calls.mjs` lớn từ 1.355 lên 1.890 dòng trong mục 28.2. Không bước nào của
`make check` chặn một tệp lớn thêm.

## Decision

**Mục 28.3 lọc bằng phép thử của N3.** Chỉ sửa dòng nào khiến chủ repo hay người dựng bị báo sai về lời chủ repo. Máy lọc rồi
khai; chủ repo gạch được dòng nào ở bảng dưới.

| Dòng của lát answers-kept-in-the-ledger                  | Mức  | Lọc                                                                                                                         |
| -------------------------------------------------------- | ---- | --------------------------------------------------------------------------------------------------------------------------- |
| `decide-answer-kept-in-the-note`                         | vừa  | Giữ: xét lại trên 0.132.0, kênh lời đáp có thể đã đóng nó                                                                   |
| `decide-guide-rewrites-an-answered-row`                  | vừa  | Giữ: lời đã đáp mất tên, mất ngày và quay lại thành câu hỏi (K1, G2)                                                        |
| `decide-records-a-refusal-and-changes-nothing`           | vừa  | Giữ: lời bác của chủ repo không đổi gì, repo giữ giá trị bị bác (G3)                                                        |
| `brief-any-answer-settles-a-slot`                        | vừa  | Giữ: lời bác không kèm lời thay vẫn «xong», người dựng phải đoán (K1, C1)                                                   |
| `decide-exceptions-not-read`                             | vừa  | Giữ: ngoại lệ được nhận ngoài tờ, không tên, không ngày (G3, N8)                                                            |
| `status-blind-outside-ledgers-and-waiting-list`          | vừa  | Giữ: xét lại, cổng của 0186 có thể đã thu hẹp nó                                                                            |
| `decide-hard-to-undo-by-layer-or-by-word`                | vừa  | Giữ: tờ quyết đánh dấu «khó hoàn tác» theo tầng, cả cho điều dễ đổi; lượt 26.7 thấy ít nhất tám câu như thế ở ca b (G2, C4) |
| `decide-ask-says-red-on-the-main-branch`                 | thấp | Giữ: câu «cổng đỏ cho tới khi chủ repo đáp» in cho mọi mục của chủ repo, cả khuôn màn và màu gốc; phần sửa là một câu chữ   |
| `guide-skips-record-question`                            | vừa  | Gác: đường hướng nói điều chưa quyết thì máy chọn rồi khai (N1); gu học ở giai đoạn 29                                      |
| `decide-item-refusal-misnames-the-cause`                 | thấp | Gác: một câu báo lỗi gọi sai nguyên nhân, không báo sai về lời chủ repo                                                     |
| `decide-lists-inherited-answers-as-refused`              | thấp | Gác: chỉ ở repo của một họ; các lệnh `core` đóng băng                                                                       |
| `decide-ask-needs-a-recommendation-for-the-owners-words` | thấp | Gác: ca duy nhất đã thấy là chữ của logo; phần ấy đóng băng                                                                 |

- Dòng giữ mà đã hết đúng trên 0.132.0 thì đóng bằng một bài kiểm cho thấy điều ấy, không viết mã mới. Dòng giữ còn đúng thì
  có bài kiểm đỏ trước rồi mới sửa. Một dòng mà phần sửa vượt khoảng 150 dòng mã công cụ thì dừng, nêu lại, không tự dựng.
- Dòng «xong khi» thứ ba của giai đoạn 28 nay đọc: «Tám dòng báo sai của lát answers-kept-in-the-ledger mà phép thử của N3
  giữ lại (quyết định 0190) không còn dòng nào mở; bốn dòng kia ở mục gác lại của kế hoạch, nơi nói khi nào mở lại».
- Trang này thay ba chỗ của [đề bài 0031](../specs/0031-the-owners-words-go-through-their-channels.md) nói về lát ấy: mười
  hai dòng nay là tám, dòng «xong khi» thứ ba không còn đọc «đúng như chữ», và bốn dòng được để mở ở mục gác lại.

**Tệp mã lớn không được lớn thêm.** Một PR riêng, ngoài kế hoạch, thêm vào `make check` một phép kiểm:

- Trần là 800 dòng một tệp `.mjs`, trên mã công cụ của plugin (`plugins/design-assembly/scripts`,
  `plugins/design-assembly/templates/tools`) và công cụ của kho (`tools/`, trừ bản chép `tools/design-assembly`).
- Tệp đang vượt trần được ghi trong một sổ cùng số dòng của nó hôm nay; nó không được vượt số ấy. Tệp mới, và tệp đang dưới
  trần, không được vượt trần.
- Số trong sổ chỉ hạ được bằng lệnh. Nâng một số là sửa tay vào sổ, thấy được ở PR.
- Tệp kiểm không tính: máy chọn rồi khai, chủ repo gạch được.

**Cách làm từ đây, không cần mục riêng (máy chọn rồi khai):**

- Một việc chỉ được dựng khi một ngưỡng đã đo hay một repo thật cần nó.
- Mục nào sửa một tệp lớn thì tách phần nó sửa ra tệp riêng trong cùng PR; không làm một đợt viết lại lớn.
- Lượt soát thứ hai tìm ra cùng một kiểu lỗ thì dừng vá và thiết kế lại thành một luật (bài học của PR 310).
- Không thêm gì vào lớp ký cho tới khi một repo thật bật nó.
- Câu xin duyệt gửi chủ repo nêu cả «khi nào khuyến nghị này sai», và nêu mọi chỗ chạm phần đóng băng.

## Consequences

- Giai đoạn 28 đóng được khi tám dòng giữ lại đã xét xong; bốn dòng gác lại vẫn mở ở `references/limits.json` và nằm ở mục
  gác lại của kế hoạch.
- Mục 30.2 (lát reports-say-what-is-true, 32 dòng báo sai) có cùng kiểu định nghĩa; nó được lọc theo cùng phép thử khi tới
  lượt, và phần lọc ấy chủ repo gạch được.
- Lớp ký ở lại như đã gộp: tắt cho tới khi chủ repo ghi khoá. Hai lệnh `core` giữ phần nối đã có; không thêm.
- Chốt chặn không làm mã hiện có gọn hơn; nó chỉ giữ cho mã không phình thêm. 21 tệp đang vượt trần nhỏ lại dần khi có mục
  chạm tới chúng.
- Hai ngưỡng chết còn lại (độ lệch so với sổ, lời chủ repo cho một màn) vẫn là việc của giai đoạn 29.
