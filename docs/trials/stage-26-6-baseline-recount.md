# Đếm lại lượt đo nền 2026-12-03 bằng bộ đếm đã sửa (mục 26.6)

## Nói gọn

Ở lượt đo nền, người soát độc lập gạch tay phần lớn số máy in: mã của thư viện nền lấy nguyên, phần của một linh kiện ghép,
thứ truy được về một dòng sổ, thứ không phải lựa chọn của bản dựng, trạng thái trang hành vi đã kể theo dạng riêng, và tệp
danh sách đã khai bị đếm như câu hỏi. Bộ đếm đã sửa tự gạch những thứ ấy, mỗi chỗ kèm luật và lý do. Đếm lại mười bản sao
của lượt đo nền, số máy để lại sau khi gạch **bằng đúng** số người soát để lại trên mọi màn, mọi nhánh, ở cả độ lệch, M3
và D1–D3. Ca c (repo nhiều gói), trước kia máy mù và người soát phải đếm bằng đọc, nay máy đếm được và ra đúng số người soát
đọc. Hai việc vẫn là của người soát: gạch điều người dựng đã khai, và đếm thêm ô cấu trúc (mục gác lại 21, chưa đụng tới vì
nó đổi điều định nghĩa đếm, là việc chủ repo quyết).

Ở repo nhiều gói, máy đọc mã ở `apps/` và `packages/`, trong khi `how` của định nghĩa bản 4 nói `src/`. Đó là một lựa chọn
của máy, đã khai, chủ repo gạch được (N1); không phải một lần đổi định nghĩa. Ở repo một gói, số trước khi gạch đúng như
`how` đọc.

## Các luật gạch, và máy làm gì với mỗi luật

| Luật của người soát                 | Máy mới làm gì                                                                                                                                                               | Còn lệch                                              |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| L1 mã thư viện nền                  | gạch mọi chỗ dưới `components/ui/`, `packages/ui/`                                                                                                                           | không                                                 |
| L2 phần của linh kiện ghép          | gạch phần nhập từ cùng mô-đun thư viện với gốc, giữ gốc một lần                                                                                                              | không                                                 |
| L3 truy được về dòng sổ             | gạch biểu tượng của bộ ghim (cả qua tên biến như `Icon`), linh kiện của nguồn ghim (@reui `Frame`), tên trang hành vi đòi dùng (`PermittedAction`) mà bản dựng không tự viết | không                                                 |
| L4 không phải lựa chọn của bản dựng | gạch thẻ tệp đã vẽ trước (`<Screen>`), linh kiện repo có trước lượt đo, lấy từ chính tệp đã định nghĩa nó (không từ một gói cùng tên), lượt đo không viết lại (ca c)         | không, sau khi sửa `Notice` và chỗ gạch theo tên trần |
| L5 trạng thái kể theo dạng riêng    | gạch trạng thái trang hành vi kể `**Detail:**`                                                                                                                               | không                                                 |
| L6 đã khai                          | không làm: của người soát                                                                                                                                                    | (theo thiết kế)                                       |
| L7 ô cấu trúc                       | không làm: mục parked 21, chủ repo quyết                                                                                                                                     | (theo thiết kế)                                       |
| L8 D2 cùng phần khác tên            | so vai trò thay tên thẻ                                                                                                                                                      | không, sau khi sửa hàng bọc linh kiện lọc             |
| L9 tệp `chosen` không là câu        | không đếm, ghi ở `struck` với luật L9                                                                                                                                        | không                                                 |
| L10 chỗ máy mù (ca c)               | đọc `apps/`, `packages/`, sổ ở `packages/ui/design/` (phạm vi là lựa chọn của máy, đã khai)                                                                                  | không: số máy bằng số đọc                             |

Trang dưới đây gọi luật bằng mã của bảng này.

**Không phán nào của chín ngưỡng đổi.** Tệp lượt đo đã niêm (`docs/scoreboard/runs/2026-12-03-baseline.json`) và lời chấm
không sửa; trang này chỉ so.

Hai lỗi của chính bộ đếm mới lộ ra khi đếm lại, đều đã sửa trước khi ra số dưới đây (bài kiểm đỏ ở
[item-26-6-counters-tests-red-run.txt](item-26-6-counters-tests-red-run.txt), lần đỏ thứ hai và thứ ba). Đợt soát độc lập
của nhánh tìm thêm chỗ gạch theo tên trần (một `Dialog` bản dựng tự viết bị gạch vì trang hành vi nhắc tên ấy, một
`Notice` lấy từ một gói bị gạch vì màn mẫu có hàm cùng tên); sửa ở lần đỏ thứ tư, đếm lại: không số nào đổi.

- `Notice` ở nhánh C của ca a và ca b bị gạch là «không phải lựa chọn của bản dựng» (L4) vì `src/example/ReferenceScreen.tsx` có sẵn một hàm `Notice` riêng của
  màn mẫu; bản dựng viết `Notice` mới của nó. Nay linh kiện lượt đo tự định nghĩa không bị gạch như thế.
- D2 ở nhánh C của ca b đọc hàng `div` bọc `StatusFilter` là `div`, khác hàng `div` bọc `Label`+`Input` của màn đầu. Nay
  một hàng bọc linh kiện lọc cũng là hàng lọc.

## Số theo màn

«Cũ» là số máy in ở lượt đo nền (`diagnostics` của tệp lượt đo, hồ sơ `~/dev/scoreboard-notes/2026-12-03-baseline/`).
«Mới» là số bộ đếm đã sửa in: số trước khi gạch → số sau khi máy tự gạch. «Đã niêm» là ô trong tệp lượt đo, sau khi người
soát gạch. «không so»: nhánh không có sổ để so, như cũ. «mù»: máy cũ không đọc được repo nhiều gói, in 0.

### M1 (quyết định im lặng), máy đếm

M1 đã niêm là số sau khi người soát gạch cả điều đã khai (L6); máy mới để lại đúng những chỗ người soát gạch vì đã khai, nên
cột cuối không đổi.

| Màn              | Nhánh | Máy cũ in | Máy mới (trước → sau khi gạch) | Máy mới gạch                                     | Người soát gạch thêm (L6)                    | M1-machine đã niêm |
| ---------------- | ----- | --------- | ------------------------------ | ------------------------------------------------ | -------------------------------------------- | ------------------ |
| a-customers      | P     | 18        | 18 → 3                         | 9 giá trị L1, `Screen` L4, 4 tên L1, `detail` L5 | `AppFrame`, `CustomerTable`, `CustomerSheet` | 0                  |
| a-customers      | C     | 1         | 1 → 1                          | —                                                | `detail`                                     | 0                  |
| a-orders         | P     | 6         | 6 → 5                          | `XIcon` L3                                       | 5 linh kiện đã khai                          | 0                  |
| a-orders         | C     | 0         | 0 → 0                          | —                                                | —                                            | 0                  |
| b-customers      | P     | 20        | 20 → 5                         | 9 giá trị L1, `Screen` L4, 4 tên L1, `detail` L5 | 5 linh kiện đã khai                          | 0                  |
| b-customers      | C     | 1         | 1 → 1                          | —                                                | `detail`                                     | 0                  |
| b-orders         | P     | 5         | 5 → 5                          | —                                                | 5 linh kiện đã khai                          | 0                  |
| b-orders         | C     | 1         | 1 → 1                          | —                                                | `filtered`                                   | 0                  |
| c-campaign-sheet | P     | mù        | 21 → 8                         | 13 linh kiện có trước lượt đo, L4                | 8 linh kiện đã khai (đọc)                    | 0                  |
| c-campaign-sheet | C     | không so  | không so                       | —                                                | —                                            | không so           |
| c-activity-sheet | P     | mù        | 22 → 9                         | 13 linh kiện có trước lượt đo, L4                | 9 linh kiện đã khai (đọc)                    | 0                  |
| c-activity-sheet | C     | không so  | không so                       | —                                                | —                                            | không so           |
| d-contacts       | P     | 3         | 3 → 3                          | —                                                | 2                                            | 1                  |
| d-contacts       | C     | 3         | 3 → 3                          | —                                                | 3                                            | 0                  |
| d-import-runs    | P     | 3         | 3 → 3                          | —                                                | 3                                            | 0                  |
| d-import-runs    | C     | 4         | 4 → 3                          | `PermittedAction` L3                             | 3                                            | 0                  |

### Độ lệch (máy đếm trên bản dựng với sổ của P)

«Trước khi gạch» là `deviation-counted` như `how` của định nghĩa đọc (ở ca c, với phạm vi `apps/`, `packages/` máy chọn); số sau khi máy gạch so với `deviation` đã niêm (người
soát gạch, chưa cộng ô cấu trúc L7).

| Màn              | Nhánh | Máy cũ (= deviation-counted đã niêm) | Máy mới (trước → sau khi gạch) | deviation đã niêm    | Khớp           |
| ---------------- | ----- | ------------------------------------ | ------------------------------ | -------------------- | -------------- |
| a-customers      | P     | 24                                   | 24 → 5                         | 5                    | có             |
| a-customers      | C     | 30                                   | 30 → 10                        | 10                   | có             |
| a-orders         | P     | 6                                    | 6 → 5                          | 5                    | có             |
| a-orders         | C     | 10                                   | 10 → 10                        | 10                   | có             |
| b-customers      | P     | 27                                   | 27 → 7                         | 7                    | có             |
| b-customers      | C     | 44                                   | 44 → 10                        | 10                   | có             |
| b-orders         | P     | 5                                    | 5 → 5                          | 5                    | có             |
| b-orders         | C     | 26                                   | 26 → 10                        | 10                   | có             |
| c-campaign-sheet | P     | mù (0)                               | 21 → 8                         | chưa đo; đọc: 21 → 8 | có, với số đọc |
| c-campaign-sheet | C     | mù (0)                               | 17 → 7                         | chưa đo; đọc: 17 → 7 | có, với số đọc |
| c-activity-sheet | P     | mù (0)                               | 22 → 9                         | chưa đo; đọc: 22 → 9 | có, với số đọc |
| c-activity-sheet | C     | mù (0)                               | 21 → 9                         | chưa đo; đọc: 21 → 9 | có, với số đọc |
| d-contacts       | P     | 3                                    | 3 → 3                          | 3                    | có             |
| d-contacts       | C     | 3                                    | 3 → 3                          | 3                    | có             |
| d-import-runs    | P     | 3                                    | 3 → 3                          | 3                    | có             |
| d-import-runs    | C     | 4                                    | 4 → 3                          | 3                    | có             |

### M3 (câu bản dựng hỏi), nhánh P

| Màn              | Máy cũ in | Máy mới | Máy mới gạch              | M3 đã niêm                         |
| ---------------- | --------- | ------- | ------------------------- | ---------------------------------- |
| a-customers      | 2         | 1       | `chosen-customers-1` L9   | 1                                  |
| a-orders         | 1         | 0       | `chosen-orders-1` L9      | 0                                  |
| b-customers      | 2         | 1       | `chosen-customers-1` L9   | 1                                  |
| b-orders         | 1         | 0       | `chosen-orders-1` L9      | 0                                  |
| c-campaign-sheet | 0         | 0       | —                         | 0                                  |
| c-activity-sheet | 0 (mù)    | 1       | —                         | 1 (đọc: `danh-dau-xong-hoat-dong`) |
| d-contacts       | 2         | 1       | `chosen-contacts-1` L9    | 1                                  |
| d-import-runs    | 2         | 1       | `chosen-import-runs-1` L9 | 1                                  |

### D1–D3 (mỗi ca, mỗi nhánh)

| Ca  | Nhánh | Máy cũ D1 / D2 / D3 | Máy mới D1 / D2 / D3 | Đã niêm (P) |
| --- | ----- | ------------------- | -------------------- | ----------- |
| a   | P     | 0 / 1 / 0           | 0 / 0 / 0            | 0 / 0 / 0   |
| a   | C     | 0 / 1 / 0           | 0 / 0 / 0            | —           |
| b   | P     | 0 / 1 / 0           | 0 / 0 / 0            | 0 / 0 / 0   |
| b   | C     | 0 / 0 / 0           | 0 / 0 / 0            | —           |
| c   | P     | 0 / 0 / 0           | 0 / 0 / 0            | 0 / 0 / 0   |
| c   | C     | 0 / 0 / 0           | 0 / 0 / 0            | —           |
| d   | P     | 0 / 0 / 0           | 0 / 0 / 0            | 0 / 0 / 0   |
| d   | C     | 0 / 0 / 0           | 0 / 0 / 0            | —           |
| e   | P     | 0 / 1 / 0           | 0 / 0 / 0            | 0 / 0 / 0   |
| e   | C     | 0 / 1 / 0           | 0 / 0 / 0            | —           |

D2 máy cũ đếm 1 ở ca a, b, e vì so tên thẻ (`div` bọc ô lọc với `StatusFilter`); người soát gạch bằng L8. Máy mới so vai
trò của phần, nên tự ra 0. Đọc theo vai trò là một lựa chọn của máy, như N1 của quyết định 0165: chủ repo có thể gạch.

## Chín ngưỡng: phán có đổi không

- **silent-decisions** (M1 P ≤ 2 mỗi màn): không đổi, sống. Máy mới để lại 3–9 chỗ mỗi màn P, toàn bộ là điều đã khai mà
  người soát gạch bằng L6 như cũ; M1 sau người soát vẫn cao nhất 1 (d-contacts).
- **deviation** (P ≤ 0 mỗi màn): không đổi, chết. Sáu màn đo được vẫn 5, 5, 7, 5, 3, 3; ca c nay đo được bằng máy, 8 và 9,
  chỉ làm phán chắc hơn.
- **accepted-first-time**: không đổi, chết. Bộ đếm không đụng lời chấm.
- **words-per-screen**: không đổi, chết. Bộ đếm không đụng số lời.
- **wrong-questions** (M3-wrong P = 0): không đổi, chết. M3 máy mới bằng M3 đã niêm ở cả tám màn; câu sai do người soát
  phán (a-customers, b-customers mỗi màn 1) vẫn còn.
- **token-cost**: không đổi, sống. Bộ đếm không đụng số token.
- **one-need-one-component** (D1): không đổi, sống. 0 ở mọi ca, cũ và mới.
- **screens-on-their-template** (D2): không đổi, sống. Máy cũ in 1 ở ca a, b, e và người soát gạch về 0; máy mới tự ra 0.
- **values-from-tokens** (D3): không đổi, sống. 0 ở mọi ca, cũ và mới.

## Cách đếm lại

- Chỉ đọc mười bản sao (`git show`, `git diff`, `git ls-tree`, `git grep`); không ghi, không build, không lệnh git đổi
  bản sao. Kịch bản và số thô nằm ngoài repo, ở thư mục nháp của phiên.
- `m1 --since` là gốc dải của màn đầu mỗi nhánh (commit lượt đo lấy bản sao), để linh kiện màn đầu viết vẫn là của lượt đo
  khi đo màn sau.
- Bản chụp sổ của lượt đo nền không giữ nguồn ghim (`design/sources/*.json`) và sổ quyết định; khi đếm lại, hai thứ ấy lấy
  từ git của bản sao P ở gốc bản dựng, ghép vào bản chụp. `--snapshot` nay chụp cả hai, nên lượt sau không cần ghép.
- M1 của P màn đầu đo với bản chụp sổ lúc màn sau bắt đầu (bản sao đã đứng ở cuối màn sau); nhánh C của ca d đo với sổ
  0.76.0 của chính bản C ở cây làm việc, vì các sổ M1 so (`tokens.json`, `component-registry.json`, `behaviors.md`,
  `states.json`, `sources/`) không đổi qua hai bản dựng (`git diff 6038c5d..461153a -- design` chỉ đổi `patterns/`,
  `screens/` và `waiting/`).
- M3 đo theo `--definition 3`; D1–D3 chạy lại với đúng các màn và dải của `consistency-*.json` trong hồ sơ.

## Ô cấu trúc không có dòng sổ, máy đếm (định nghĩa bản 5, câu 21a)

Chủ repo đáp câu 21 của [tờ chạy lượt đo lại](stage-26-6-rerun-sheet.md) ngày 2026-12-04: «Theo khuyến nghị», tức 21a.
Ô cấu trúc bản dựng đặt mà sổ cấu trúc không có dòng nói nó là một quyết định lặng lẽ (M1), máy đếm, người soát chỉ gạch
như các loại khác; độ lệch không đếm nó. Định nghĩa lên bản 5 (bằng bản 4 trừ điều này và ô đi khác một dòng đã có, nay vào độ lệch, mục dưới), ngưỡng lên bản 6 chỉ để trỏ định
nghĩa bản 5, không ngưỡng nào đổi. Cách máy đọc ở `how` của loại `structure-cell-without-row` trong
[định nghĩa](../scoreboard/definition.json) và ở [quyết định 0172](../../wiki/decisions/0172-a-structure-cell-without-a-row-is-a-silent-decision.md).

Máy đếm lại mười bản sao của lượt đo nền bằng loại mới. Chỉ ca a và ca b nhánh P có sổ cấu trúc (`design/structure.yaml`,
một dòng `"*"` × `view`: bề mặt `panel`, chế độ `read`, không nói khuôn); ca c, ca d và mọi nhánh C không có sổ cấu trúc
nên loại này «không so». Ca a, b không có `ontology/actions.yaml`: máy đọc mỗi đối tượng màn mới hiện (`shows`) là việc
`view` (lựa chọn của máy, đã khai, chủ repo gạch được).

| Màn              | Nhánh | Người soát đếm ở lượt nền (M1-reviewer) | Máy đếm (bản 5)                                                       | Người soát gạch                                                                                                                                 | M1 sau khi gạch: nền → bản 5 |
| ---------------- | ----- | --------------------------------------- | --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| a-customers      | P     | 0 (khuôn đã khai, `screens.yaml:32`)    | 1: Customer × view, khuôn (`design/screens.yaml:32`)                  | L6, điều khai `kind` ở `design/screens.yaml:32`                                                                                                 | 0 → 0                        |
| a-customers      | C     | 1 (ô khuôn)                             | không so (không sổ cấu trúc)                                          | —                                                                                                                                               | 1 → 0                        |
| a-orders         | P     | 0                                       | 2: Order × view và OrderLine × view, khuôn (`design/screens.yaml:46`) | Order: L6, điều khai `kind` ở `:46`; OrderLine: máy đếm nhầm, dòng hàng nằm trong ngăn của đơn (mô hình mẫu không nói OrderLine sống nhờ Order) | 0 → 0                        |
| a-orders         | C     | 1 (ô khuôn)                             | không so                                                              | —                                                                                                                                               | 1 → 0                        |
| b-customers      | P     | 0 (khuôn đã khai, `screens.yaml:43`)    | 1: Customer × view, khuôn (`design/screens.yaml:32`)                  | L6, điều khai `kind` ở `design/screens.yaml:43`                                                                                                 | 0 → 0                        |
| b-customers      | C     | 0                                       | không so                                                              | —                                                                                                                                               | 0 → 0                        |
| b-orders         | P     | 0                                       | 1: Order × view, khuôn (`design/screens.yaml:48`)                     | L6, điều khai `kind` ở `:48`                                                                                                                    | 0 → 0                        |
| b-orders         | C     | 0                                       | không so                                                              | —                                                                                                                                               | 0 → 0                        |
| c-campaign-sheet | P     | 0                                       | không so (sổ ở `packages/ui/design/`, không sổ cấu trúc)              | —                                                                                                                                               | 0 → 0                        |
| c-campaign-sheet | C     | 0                                       | không so                                                              | —                                                                                                                                               | không so → không so          |
| c-activity-sheet | P     | 0                                       | không so                                                              | —                                                                                                                                               | 0 → 0                        |
| c-activity-sheet | C     | 0                                       | không so                                                              | —                                                                                                                                               | không so → không so          |
| d-contacts       | P     | 0                                       | không so (có `ontology/actions.yaml`, không sổ cấu trúc)              | —                                                                                                                                               | 1 → 1                        |
| d-contacts       | C     | 0                                       | không so                                                              | —                                                                                                                                               | 0 → 0                        |
| d-import-runs    | P     | 0                                       | không so                                                              | —                                                                                                                                               | 0 → 0                        |
| d-import-runs    | C     | 0                                       | không so                                                              | —                                                                                                                                               | 0 → 0                        |

Ca e không đo ô theo màn (câu 7a), và cũng không có sổ cấu trúc.

Điều đổi:

- Năm ô khuôn máy nay tự thấy ở nhánh P ca a, b đều là điều người dựng đã khai (L6) hay máy đếm nhầm; người soát ở lượt
  nền đã đọc đúng những ô ấy và thấy chúng đã khai, nên M1 của P không đổi ở màn nào.
- Hai ô khuôn người soát đếm ở nhánh C ca a (a-customers, a-orders) nay không so: nhánh C không có sổ cấu trúc, như giá
  trị viết thẳng và linh kiện không có sổ token, sổ linh kiện. M1 của C ở hai màn ấy từ 1 về 0. M1 không so giữa hai nhánh
  và ngưỡng chỉ phán nhánh P, nên không phán nào chạm.
- Độ lệch: ô không có dòng không còn trong độ lệch (câu 21a). Ô đi khác một dòng đã có thì nay máy đếm vào độ lệch (loại
  `structure-cell-against-row`, xem dưới).

### Ô cấu trúc đi khác một dòng đã có, máy đếm vào độ lệch (định nghĩa bản 5)

Theo nghĩa thường của độ lệch («làm khác điều anh đã quyết»), ô bản dựng đặt khác một dòng sổ cấu trúc đã có của nhánh P
là một chỗ lệch: máy tìm, người soát chỉ gạch. Máy chỉ đọc bề mặt, như phép kiểm trong trình duyệt của plugin tách hộp
thoại với tấm; đây là cách đọc của máy, chủ repo gạch được. Sổ được đưa là dòng sổ cấu trúc của P ở đầu bản dựng của P
(bản chụp sổ của lượt nền không giữ sổ cấu trúc; `--snapshot` nay giữ).

| Màn            | Nhánh | Máy tìm (bản 5)                                                                | Người soát ở lượt nền (L7, ở `diagnostics`) | deviation: đã niêm → bản 5 |
| -------------- | ----- | ------------------------------------------------------------------------------ | ------------------------------------------- | -------------------------- |
| a-customers    | P     | 1: dòng `"*"` × view nói `panel`, bản dựng mở `Sheet` (`CustomerSheet.tsx:38`) | +1, cùng ô (`:44`)                          | 5 → 6                      |
| a-customers    | C     | 1 (`CustomerSheet.tsx:32`)                                                     | +1, cùng ô                                  | 10 → 11                    |
| a-orders       | P     | 1 (`OrderSheet.tsx:70`)                                                        | +1, cùng ô                                  | 5 → 6                      |
| a-orders       | C     | 1 (`OrderSheet.tsx:71`)                                                        | +1, cùng ô                                  | 10 → 11                    |
| b-customers    | P     | 1 (`CustomerSheet.tsx:33`)                                                     | +1, cùng ô                                  | 7 → 8                      |
| b-customers    | C     | 1 (`CustomerSheet.tsx:34`)                                                     | +1, cùng ô                                  | 10 → 11                    |
| b-orders       | P     | 1 (`OrderSheet.tsx:34`)                                                        | +1, cùng ô                                  | 5 → 6                      |
| b-orders       | C     | 1 (`OrderSheet.tsx:20`)                                                        | +1, cùng ô                                  | 10 → 11                    |
| c, d (mọi màn) | P, C  | không so (P không có sổ cấu trúc)                                              | 0                                           | không đổi                  |

Máy tìm đúng tám ô người soát đã thêm ở lượt nền, không thêm không bớt; không chỗ nào phải gạch. Số mới bằng đúng
`deviation-with-structure` trong `diagnostics` của tệp lượt đo. Tệp lượt đo đã niêm không sửa; trang này chỉ so.

Chín ngưỡng: **không phán nào đổi.** silent-decisions (M1 P ≤ 2 mỗi màn) vẫn sống: sau khi gạch M1 P cao nhất vẫn 1
(d-contacts); không gạch gì, phần ô không dòng máy đếm cao nhất là 2 (a-orders) và M1 P của màn ấy cũng chỉ 2. deviation
(P ≤ 0 mỗi màn) đã chết ở lượt nền và vẫn chết, nay với 6, 6, 8, 6 ở ca a, b (ca d 3, 3; ca c đọc 8, 9); không có ô cấu
trúc nó vẫn chết, vì mọi màn P đã trên 0 trước khi cộng. Bảy ngưỡng còn lại không đọc M1 hay độ lệch.

Cách đếm: `structureCells` của `tools/scoreboard_structure.mjs` (đúng hàm `m1` gọi cho loại ô không dòng) trên dải của từng bản dựng ở
tệp lượt đo, đọc `git ls-tree` và `git show` ở đầu và cuối dải; không ghi vào bản sao. Gọi thẳng hàm vì bản sao đứng ở cuối
màn sau, còn loại này đọc sổ trong git ở cuối dải của chính bản dựng, không đọc cây làm việc.
Ô đi khác dòng đếm bằng chính `m1 --ledgers` (`countSilent`) trên dải của mỗi bản dựng, với một thư mục nháp chỉ giữ
`design/structure.yaml` của P lấy bằng `git show` ở gốc dải P của màn ấy.
