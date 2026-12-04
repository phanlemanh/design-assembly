# Đếm lại lượt đo nền 2026-12-03 bằng bộ đếm đã sửa (mục 26.6)

## Nói gọn

Bộ đếm đã sửa tự gạch những gì người soát độc lập gạch tay ở lượt đo nền theo luật L1–L5 và L9. Đếm lại mười bản sao
của lượt đo nền, số máy để lại sau khi gạch **bằng đúng** số người soát để lại trên mọi màn, mọi nhánh, ở cả độ lệch,
M3 và D1–D3. Ca c (repo nhiều gói), trước kia máy mù và người soát phải đếm bằng đọc, nay máy đếm được và ra đúng số
người soát đọc. Phần còn là của người soát vẫn là của người soát: điều người dựng đã khai (L6) và ô cấu trúc (L7,
mục parked 21, chưa đụng tới vì đổi điều định nghĩa đếm, là việc chủ repo quyết).

**Không phán nào của chín ngưỡng đổi.** Tệp lượt đo đã niêm (`docs/scoreboard/runs/2026-12-03-baseline.json`) và lời chấm
không sửa; trang này chỉ so.

Hai lỗi của chính bộ đếm mới lộ ra khi đếm lại, đều đã sửa trước khi ra số dưới đây (bài kiểm đỏ ở
[item-26-6-counters-tests-red-run.txt](item-26-6-counters-tests-red-run.txt), lần đỏ thứ hai và thứ ba):

- `Notice` ở nhánh C của ca a và ca b bị gạch L4 vì `src/example/ReferenceScreen.tsx` có sẵn một hàm `Notice` riêng của
  màn mẫu; bản dựng viết `Notice` mới của nó. Nay linh kiện lượt đo định nghĩa lại không bị gạch L4.
- D2 ở nhánh C của ca b đọc hàng `div` bọc `StatusFilter` là `div`, khác hàng `div` bọc `Label`+`Input` của màn đầu. Nay
  một hàng bọc linh kiện lọc cũng là hàng lọc.

## Số theo màn

«Cũ» là số máy in ở lượt đo nền (`diagnostics` của tệp lượt đo, hồ sơ `~/dev/scoreboard-notes/2026-12-03-baseline/`).
«Mới» là số bộ đếm đã sửa in: số trước khi gạch → số sau khi máy tự gạch. «Đã niêm» là ô trong tệp lượt đo, sau khi người
soát gạch. «không so»: nhánh không có sổ để so, như cũ. «mù»: máy cũ không đọc được repo nhiều gói, in 0.

### M1 (quyết định im lặng), máy đếm

M1 đã niêm là số sau cả L6 của người soát; máy mới để lại đúng những chỗ người soát gạch bằng L6, nên cột cuối không đổi.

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

«Trước khi gạch» giữ đúng nghĩa `deviation-counted` của định nghĩa; số sau khi máy gạch so với `deviation` đã niêm (người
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

## So với người soát, theo luật

| Luật của người soát                 | Máy mới làm gì                                                                                                                                | Còn lệch                                  |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| L1 mã thư viện nền                  | gạch mọi chỗ dưới `components/ui/`, `packages/ui/`                                                                                            | không                                     |
| L2 phần của linh kiện ghép          | gạch phần nhập từ cùng mô-đun thư viện với gốc, giữ gốc một lần                                                                               | không                                     |
| L3 truy được về dòng sổ             | gạch biểu tượng của bộ ghim (cả qua tên biến như `Icon`), linh kiện của nguồn ghim (@reui `Frame`), tên trang hành vi gọi (`PermittedAction`) | không                                     |
| L4 không phải lựa chọn của bản dựng | gạch thẻ tệp đã vẽ trước (`<Screen>`), linh kiện repo có trước lượt đo và lượt đo không viết lại (ca c)                                       | không, sau khi sửa `Notice`               |
| L5 trạng thái kể theo dạng riêng    | gạch trạng thái trang hành vi kể `**Detail:**`                                                                                                | không                                     |
| L6 đã khai                          | không làm: của người soát                                                                                                                     | (theo thiết kế)                           |
| L7 ô cấu trúc                       | không làm: mục parked 21, chủ repo quyết                                                                                                      | (theo thiết kế)                           |
| L8 D2 cùng phần khác tên            | so vai trò thay tên thẻ                                                                                                                       | không, sau khi sửa hàng bọc linh kiện lọc |
| L9 tệp `chosen` không là câu        | không đếm, ghi ở `struck` với luật L9                                                                                                         | không                                     |
| L10 chỗ máy mù (ca c)               | đọc `apps/`, `packages/`, sổ ở `packages/ui/design/`                                                                                          | không: số máy bằng số đọc                 |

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
