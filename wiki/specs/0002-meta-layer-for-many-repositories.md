---
type: spec
title: Design-assembly là lớp meta tạo và giữ design system cho nhiều kho
status: draft
tier: 1
links:
  - wiki/decisions/0023-nine-answers-for-the-meta-layer.md
  - wiki/specs/0001-design-system-for-claude-code.md
  - wiki/decisions/0005-output-tiers-and-boundaries.md
  - wiki/decisions/0006-one-ledger-one-layer-list.md
  - wiki/decisions/0007-adopt-existing-values.md
  - wiki/decisions/0029-the-contract-one-shape-per-ledger.md
  - wiki/decisions/0030-one-ledger-of-screens.md
  - wiki/decisions/0031-adapters-hold-library-names.md
  - wiki/decisions/0032-review-after-stage-two-and-stage-three-recut.md
  - wiki/decisions/0022-record-beside-a-list.md
  - wiki/decisions/0039-plan-recut-by-rhythm-and-tier.md
  - wiki/decisions/0040-the-plan-of-record-and-how-it-is-kept.md
sources:
  - "chủ kho, 2026-11-13: tầm nhìn và ba câu trả lời làm rõ"
  - docs/architecture/meta-layer.html
  - repo-standards/plugins/repo-setup/capabilities/design/preset.toml
  - repo-standards/docs/superpowers/specs/2026-11-09-design-layer-design.md
  - delivery-loop/design-floor/HOP-DONG-NHAP.md
  - delivery-loop/scripts/design-floor-bac.mjs
  - delivery-loop/docs/plans/lo-trinh-kit.json
  - onehub-inventory/wiki/decisions/0023-chon-truoc-tao-sau.md
  - onehub-inventory/tools/proof_gate/check.py
  - onehub-inventory/tools/design_check.py
---

# 0002 Design-assembly là lớp meta tạo và giữ design system cho nhiều kho

Bản nháp, máy viết ngày 2026-11-13 theo tầm nhìn chủ kho nêu cùng ngày. Chủ kho chưa duyệt bản
này. Ba câu trả lời của chủ kho được ghi nguyên ở mục Intent; mọi thứ còn lại là đề xuất của máy.

Mục Plan là bản kế hoạch chính thức, chủ kho duyệt ngày 2026-11-15
([0040](../decisions/0040-the-plan-of-record-and-how-it-is-kept.md)): tám giai đoạn, xếp theo nhịp của
vòng đời một repo và mức phục vụ. Trạng thái từng mục sống ở `docs/plan/plan.json`; `make plan` in nó
ra.

## Intent

**Tầm nhìn, lời chủ kho (2026-11-13).** Design-assembly được thiết kế như một lớp meta, là một
plugin, để tạo ra design system dùng trên nhiều kho. Inventory hiện làm hệ design bằng tay;
design-assembly sinh ra để lấp đúng khoảng trống đó cho mọi kho. Mỗi lần làm một kho, việc design
bị phân mảnh giữa Repo Standards, Acceptance Gate Kit (sẽ đổi tên thành delivery-loop) và phần tự
dựng bằng tay như Inventory đã làm.

**Ba điều chủ kho đã chốt khi được hỏi lại:**

1. «Meta cho nhiều kho» nghĩa là **chung lõi, riêng phần mở rộng**: các kho cùng họ sản phẩm chia
   một lõi chung; mỗi kho thêm phần riêng; thứ lặp lại ở nhiều kho được nâng lên lõi.
2. **Design-assembly là chủ duy nhất của mọi thứ thuộc design.** Repo Standards chỉ đặt kho và gọi
   nó; delivery-loop chỉ đọc sổ của nó. Phần design đang nằm ở hai kho kia dần chuyển về.
3. Công cụ Inventory tự dựng được **rút vào plugin, và Inventory chuyển sang dùng** plugin.

Câu thứ tư, «mọi kho rộng tới đâu», chủ kho hỏi lại: có giải được cả ba phạm vi không. Phân tích ở tài liệu kiến trúc, mục «Bộ chuyển, và ba mức phục vụ».

### Kiến trúc

Kiến trúc đầy đủ, kèm sáu sơ đồ, nằm ở `docs/architecture/meta-layer.html`: vấn đề phân mảnh đo trên
ba kho, nguyên lý gốc (dòng sổ quyết định), năm nguyên tắc, ba lớp lời đáp và lựa chọn lúc đặt kho,
bộ sổ của hợp đồng, bộ chuyển và ba mức phục vụ, vai của người và Claude Code, ranh giới ba plugin
và những gì chuyển chỗ, vòng đời một repo và đường nhập kho, kho dùng lại nhiều tầng và bánh đà
tái dùng, họ hàng với kho tri thức, lộ trình, và cách đo hiệu quả.
Trang này chỉ giữ tầm nhìn, tiêu chí, kế hoạch và câu còn mở; hai nơi không chép lẫn nhau.

Tóm tắt: một kho có một hợp đồng design, là một bộ sổ mà chỉ design-assembly ghi; Repo Standards
gọi nó, delivery-loop và tác tử dựng màn đọc nó. Lời đáp của kho đến từ ba lớp: phần riêng của kho,
lõi chung của họ sản phẩm, đề xuất của chuẩn. Thứ gì gắn với một loại kho cụ thể nằm trong bộ
chuyển. Luật đi theo sang mọi kho; mã linh kiện ở lại với thư viện của từng kho.

Từ ngày 2026-11-13, tài liệu kiến trúc theo cách gọi của chủ kho: «repo» là kho mã, «kho» là nơi
chứa thứ dùng lại. Trang này và các trang wiki viết trước đó còn dùng «kho» cho repo.

## Acceptance criteria

Tầm nhìn đạt khi, theo thứ tự:

1. Mỗi sổ của hợp đồng có đúng một hình dạng, viết thành tài liệu, và cả ba bên đọc được hình dạng
   đó. Hôm nay sổ linh kiện có ba, sổ màn có hai.
2. Ở một repo đã có, không cài phần nào của sàn, số câu lõi «máy giữ và chạy lại» lớn hơn 0 và
   tăng qua từng lát; lúc đề bài này được viết, ở repo kiểm chứng đầu tiên là 0 trên 24 câu đã đáp.
3. Bảng mẫu và cuốn sổ vẽ được trên một repo đã có.
4. Một khối mới vào một repo đã có qua đường nhập kho của plugin, từ nhu cầu tới dòng sổ, không dùng
   công cụ viết tay nào của repo ấy.
5. Số công cụ design viết tay của một repo đã có giảm, đếm được: mỗi công cụ ở bảng «Những gì chuyển
   chỗ» hoặc bị thay, hoặc được ghi rõ là ở lại và vì sao.
6. Một kho thứ hai cùng họ thừa hưởng lõi của họ: không hỏi lại câu đã trả lời, và dùng lại ít nhất
   một khối đã nâng hạng.
7. Lõi không chứa tên thư viện hay nền dựng nào ngoài thư mục bộ chuyển; có bài kiểm cho điều đó.

Tiêu chí 2 đến 5 được viết lại ngày 2026-12-01 (mục 18.7) theo lời đáp của chủ repo ngày 2026-11-16 ở câu C7 của
hàng chờ, «keep», tức nhận khuyến nghị «Viết lại: tiêu chí đo plugin, không đo một repo».

## Domain impact

Không đổi mô hình dữ liệu của kho này. Hai sổ mới (nhập kho, nguồn ngoài) là tệp dưới `design/`,
không phải thực thể của ontology. Bảng từ vựng cần thêm tên ngành cho sổ nhập kho và sổ nguồn
ngoài trước khi cuộc dẫn dắt dùng tới.

## Plan

Chủ kho duyệt ngày 2026-11-15 (0040). Bản đầu xếp việc theo repo: kho này, rồi Inventory, rồi hai kho
bên cạnh, rồi lõi của họ. Plugin phục vụ mọi repo ở mọi nhịp của vòng đời, nên kế hoạch xếp theo
hai trục của tài liệu kiến trúc: **năm nhịp** (mục «Vòng đời của một repo») và **ba mức phục vụ**
(mục «Bộ chuyển, và ba mức phục vụ»). Inventory là một repo kiểm chứng của mức «Đồng hành», không
phải trục của kế hoạch.

### Đã xong

- **Hợp đồng** (0029 đến 0031): mười một sổ, mỗi sổ một hình dạng; cổng giữ hình dạng; tên thư viện
  nằm trong bộ chuyển, có bài kiểm.
- **Ba lát trên Inventory** (0032 đến 0036), đã gộp vào `main` của Inventory qua ba PR có hồ sơ
  nghiệm thu chủ kho ký (#58, #59, #67): nhận, chạy lại lint của repo, sổ linh kiện do plugin ghi.
- **Sổ màn nối với mô hình nghiệp vụ** (0037, đề bài 0003), phần của kho này theo trang ranh giới ba
  kho.

### Hiện trạng theo nhịp, đo ngày 2026-11-15

| Nhịp                           | Plugin có gì                                  | Đã chứng minh ở đâu                                                                              | Còn thiếu                                                            |
| ------------------------------ | --------------------------------------------- | ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------- |
| Repo ra đời                    | Skill dẫn dắt (`new`)                         | Chín lượt thử độc lập, đều trên bản sao của kho này; phủ 36/38 quyết định                        | Repo Standards chưa gọi; mới một nền dựng                            |
| Repo đã có gặp plugin          | Skill `audit` và `adopt`                      | Lượt thử trên bản sao của kho này; một repo thật: Inventory, 10 câu lõi và 17 quyết định máy giữ | Đường nhận lại khi plugin có bản mới; repo thật thứ hai              |
| Tính năng cần khối mới         | Một dòng tên sổ «nhập kho», chưa có hình dạng | Chưa ở đâu                                                                                       | Cả nhịp: sổ nhập kho, sổ nguồn ngoài, skill                          |
| Mỗi thay đổi                   | Lệnh kiểm trong cổng; sinh lại sổ do máy sinh | Cổng của kho này (37 quyết định, 43 lệnh kiểm) và của Inventory (17, 20)                         | Bài kiểm trình duyệt theo vai; 17 giới hạn mức nặng                  |
| Định kỳ, và trước khi bàn giao | Skill `audit` và `handoff` (cuốn sổ)          | Kho này                                                                                          | Cuốn sổ và bảng mẫu chỉ vẽ được trên Vite; chưa có đề xuất nâng hạng |

Ba điều nằm ngang mọi nhịp:

- **Phát hành.** Plugin đóng gói được (tệp marketplace ở gốc kho, bốn skill gọi script qua thư mục
  gốc của plugin), bản 0.0.1 chưa từng tăng. Chưa repo nào cài nó: mọi lần chạy tới nay là lệnh gọi
  từ kho này nhắm vào repo đích. Repo đã nhận giữ một bản chép công cụ và không tự lên đời; hai lần
  đưa bản sửa sang Inventory đều phải chép tay kèm một hồ sơ nghiệm thu.
- **Chứng cứ độc lập.** Mười lượt thử đều chạy trên bản sao của kho này, lượt cuối ngày 2026-11-13;
  từ đó `main` thêm 35 commit. Ở Inventory, người làm là chính phiên đã dựng plugin.
- **Mức phục vụ.** «Trọn»: có, trên một nền dựng. «Đồng hành»: một phần, mỗi loại bộ chuyển mới có
  một bản (Vite, biến CSS của Tailwind, shadcn, React, Playwright, ESLint). «Chỉ luật»: chưa thử lần
  nào trên repo ngoài họ.

Hai kho bên cạnh: trang ranh giới ba kho ở Repo Standards đã chốt vai (2026-11-14), nhưng Repo
Standards chưa gọi plugin ở đâu trong mã; kit nghiệm thu mới đọc hai trong mười một sổ (sổ token và
sổ linh kiện).

### Tám giai đoạn

Trang này giữ lý do và điều kiện «xong khi» của từng giai đoạn. Các mục và trạng thái của chúng nằm ở
`docs/plan/plan.json`; `make plan` in giai đoạn đang mở, và cổng kiểm giữ cho việc làm bám theo
(0040). Lệnh nêu trong bảng là lệnh của đề bài 0004.

| Giai đoạn                       | Việc                                                                                                                       | Lệnh ra đời                             | Xong khi                                                                                       | Cần chủ kho                        |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- | ---------------------------------------------------------------------------------------------- | ---------------------------------- |
| 0. Đặt nền                      | Sửa lỗi chập chờn của lệnh chạy lại lint; giữ kế hoạch bằng máy; sửa lệnh đo thang; hợp đồng chung và khung tài liệu chung | `status`, `decide`                      | Cổng kiểm xanh năm lần liền; `status` chạy trên hai repo; hàng chờ không còn dòng chưa đáp     | Trả lời hàng chờ, một lần          |
| 1. Cài được, lên đời được       | Cài plugin qua marketplace; số bản tăng theo thay đổi                                                                      | `upgrade`                               | Một repo thử đi trọn rà soát, nhận, lên đời; repo kiểm chứng nhận hai bản sửa còn nợ bằng lệnh | Cho phép ở repo kiểm chứng         |
| 2. Đo độ rộng (song song với 1) | Rà soát, chỉ đọc, trên một repo web ngoài họ và một repo cùng họ                                                           | Không                                   | Có số đo của ba mức trên ba repo; không lần chạy nào sập                                       | Chỉ định hai repo                  |
| 3. Kho dùng lại                 | Sổ nhập kho, sổ nguồn ngoài                                                                                                | `find`, `intake`, `inventory`, `change` | Khối mới vào qua lệnh; lần hai cùng nhu cầu không gọi người; kiểm kê báo đủ sáu loại phát hiện | Cho phép áp vào repo thật          |
| 4. Dẫn dắt kiểu studio          | Nguyên tắc thiết kế và lý lẽ; hướng đi trọn vẹn; nền dựng và nguồn linh kiện thứ hai; ví dụ nên và không nên               | Không; nâng `new` và `handoff`          | `new` trình ít nhất hai hướng trên màn thật; cuốn hướng dẫn vẽ được trên nền dựng thứ hai      | Xem từng mẫu tài liệu một lần      |
| 5. Dựng màn không phải đoán     | Bài kiểm trình duyệt theo vai; một lượt thử độc lập                                                                        | `brief`, `review`                       | Tác tử độc lập dựng một màn chỉ từ `brief`; số chỗ phải đoán không tăng                        | Cho chạy lượt thử                  |
| 6. Hai kho bên cạnh gọi và đọc  | Repo Standards gọi plugin; kit nghiệm thu đọc sổ màn thay cho khai lại                                                     | Không                                   | Một repo mới ra đời qua Repo Standards có đủ bộ sổ                                             | Duyệt kiến trúc; cho phép từng kho |
| 7. Lõi của họ sản phẩm          | Hồ sơ quyết định dùng chung; nâng hạng khối                                                                                | Không                                   | Repo thứ hai không bị hỏi lại câu cũ, dùng lại ít nhất một khối                                | Tạo repo cho lõi                   |

### Mỗi giai đoạn đẩy tiêu chí nào

| Tiêu chí (mục Acceptance criteria)        | Hôm nay                                      | Giai đoạn đẩy tiếp |
| ----------------------------------------- | -------------------------------------------- | ------------------ |
| 1. Mỗi sổ một hình dạng                   | Đạt: 7/7 sổ ở Inventory, 11/11 ở kho này     | 3 (hai sổ mới)     |
| 2. Câu lõi máy giữ ở repo đã có           | Đạt và còn tăng được: 10 câu lõi ở Inventory | 1, 5               |
| 3. Bảng mẫu và cuốn sổ ngoài nền dựng đầu | Chưa                                         | 4                  |
| 4. Khối mới qua đường nhập kho            | Chưa                                         | 3                  |
| 5. Công cụ viết tay giảm                  | Một phần: thay một công cụ ở Inventory       | 3, 4               |
| 6. Repo thứ hai thừa hưởng lõi            | Chưa                                         | 7                  |
| 7. Lõi không nêu tên thư viện             | Đạt, có bài kiểm                             | 2, 4 (giữ)         |

### Luật đi kèm mọi giai đoạn

- Đúng một giai đoạn đang mở. Giai đoạn đóng khi mỗi dòng «xong khi» có một lệnh cho thấy nó đúng.
- Mỗi nhánh nêu mục của kế hoạch nó phục vụ, hoặc khai là ngoài kế hoạch kèm lý do; cổng kiểm giữ.
- Phát hiện mới vào danh sách «để sang bên» của tệp kế hoạch, trừ khi nó chặn giai đoạn đang mở.
- Thay đổi ở repo khác đi trên nhánh riêng, theo cổng của repo đó.
- Sau mỗi giai đoạn, một lượt thử độc lập cho phần vừa dựng; lượt thử tốn token, nên cần chủ kho cho
  chạy.

## Test plan

- Mỗi hình dạng sổ có bài kiểm đọc được cả tệp của kho này lẫn tệp của Inventory.
- Bài kiểm tên thư viện: lõi không chứa tên nào trong danh sách tên của các bộ chuyển.
- Mỗi lát trên Inventory chạy trên bản sao trước, rồi mới trên một nhánh riêng của kho thật.
- Mỗi công cụ viết tay bị thay phải có một lần chạy song song cho ra cùng kết quả trước khi bỏ.
- Chạy thử độc lập như sáu lần trước, thêm một tác tử làm việc trên bản sao Inventory.
- Giai đoạn 1: một repo bỏ đi cài plugin qua marketplace; bài kiểm cho lệnh nhận lại thấy `audit` nói ra khi
  thư mục công cụ lệch bản đã ghi.
- Giai đoạn 2: mỗi repo được đo có một dòng số, sinh bằng lệnh; lần chạy sập là một dòng sổ giới hạn.
- Giai đoạn 3: bài kiểm hình dạng cho hai sổ mới; một lượt thử độc lập với vai «nhập kho».
- Lệnh đo thang chạy được trên repo đã nhận, và có bài kiểm cho điều đó.

## Autonomy tier

Máy tự làm trong kho này sau khi chủ kho duyệt từng bước của Plan. Mọi thay đổi ở Repo Standards,
delivery-loop và Inventory cần chủ kho cho phép riêng, từng kho một. Tạo kho cho lõi của họ sản
phẩm và mọi việc đẩy lên GitHub là việc của chủ kho.

## Open questions

Chín câu từng còn mở đã được chủ kho chốt ngày 2026-11-13: xem
[0023](../decisions/0023-nine-answers-for-the-meta-layer.md) và mục «Chín câu đã chốt» của tài liệu kiến trúc.

Còn mở:

- Tiêu chí 2 đến 5 nêu tên Inventory. Kế hoạch mới coi Inventory là một repo kiểm chứng: giữ chữ của
  tiêu chí, hay viết lại thành «một repo đã có»? Bảng «Mỗi giai đoạn đẩy tiêu chí nào» tạm đọc theo nghĩa
  rộng.
- Giai đoạn 2 đo trên repo nào ngoài họ và repo nào cùng họ.
- Kiến trúc tổng thể chưa được duyệt: chủ kho mới chốt ba điều ở mục Intent và chín câu ở 0023.
- Với từng lời đáp cụ thể của lõi, xếp vào khoá hay mặc định: chủ kho quyết lúc lõi ra đời.
- Ba việc ở kho khác chờ chủ kho làm hoặc cho phép: thang của delivery-loop đọc kết quả audit,
  delivery-loop nhận phần chứng minh màn, và tạo kho cho lõi của họ.
