# Hành trình thiết lập của một người dùng mới, mô phỏng trên plugin 0.114.0

Lượt ngày 2026-12-02, ngoài kế hoạch, theo lời chủ repo: «Kiểm tra lại cho tôi mô phỏng lại cách setup mà một người dùng
từng bước thực hiện để đạt được hiệu quả cao nhất từ đó đánh giá lại và cải thiện cho design assembly.» Việc này thuộc
giai đoạn 23 «Repo thật đi cùng» (nhóm gác lại «Lần dùng đầu»), và lùi mục 22.2. Không đổi mã, không đổi phiên bản.

## Cách làm

- **Hai repo bỏ đi** trong thư mục nháp của phiên, mỗi repo chỉ có sàn thiết kế (`src/index.css` dựng như bài kiểm:
  `passingFloor(withoutBlock(…))`), một `Makefile` tối thiểu và một `package.json` không phụ thuộc, như lượt
  [init-on-a-clean-profile](init-on-a-clean-profile.md).
- **Không mô hình.** Chạy bằng tay đúng các script mà skill gọi, lấy từ cây làm việc của kho này (plugin 0.114.0). Phiên
  được khai là có bốn skill thiết kế (`ux-copy`, `accessibility-review`, `frontend-design`, `design-critique`), như một
  phiên có cài plugin `design` của Anthropic.
- **Lời đáp đóng thế:** mọi câu được đáp «giữ» với tên «sim stand-in», không phải lời chủ repo.
- **Phần do mô hình dẫn** (bộ dẫn `new`) không chạy được bằng script: nó cần một `design/blueprint.json` do mô hình viết.
  Số câu của phần ấy lấy từ lượt đo có mô hình ngày 2026-11-30 (plugin 0.83.0, 13 câu), cộng những chỗ hỏi mà
  `skills/new/SKILL.md` của bản 0.114.0 có thêm. Phần này là **đọc từ skill, chưa đo trong phiên**.

## Hành trình, từng bước

| #   | Người làm gì                                  | Máy làm gì                                                                                                                                                                                                          | Người phải xuất hiện   |
| --- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| 0   | Gõ hai lệnh cài plugin                        | —                                                                                                                                                                                                                   | 2 lệnh                 |
| 1   | `/design-assembly:init`                       | `init --dry-run`, 35 dòng: tuyến `new`, 5 tệp chờ, 11 dòng phích, 3 dòng dò máy. **Không nói đích đến, không nói bao nhiêu bước, bao nhiêu câu.** Thoát 1                                                           | đọc bản nháp           |
| 2   | —                                             | `init` ghi 5 câu vào hàng chờ: `repo-declares` và **bốn câu chọn phích** (`plug-content`, `plug-screen-build`, `plug-design-review`, `plug-accessibility-report`)                                                   | —                      |
| 3   | `/design-assembly:decide`                     | Tờ quyết 52 dòng. Cả bốn câu phích khuyến nghị **giữ như hôm nay** (phích của plugin, hay ổ trống), vì không phích ngoài nào thắng. Cuối tờ in 21 mã giới hạn («decide does not see: …»)                            | **5 câu**              |
| 4   | Chạy lại init                                 | Ghi `design/decisions.yaml`, `.claude/settings.json`, gỡ 5 tệp chờ. `next:` sang `new`                                                                                                                              | lượt chạy lại thứ 1    |
| 5   | `/design-assembly:new`, bước 0                | `audit`, 102 dòng. Có thang bậc («tiers: audit reached, foundations not reached»), nhưng nằm giữa **575 giới hạn đang mở** và 12 mã giới hạn «có thể để cổng xanh khi điều nó giữ đã hỏng»                          | đọc                    |
| 6   | Bước 1: kiểm repo, họ sản phẩm, phích một lần | `plugs` chạy lại (72 dòng), các câu phích đã đáp ở bước 3                                                                                                                                                           | 0 tới 1 câu (họ)       |
| 7   | Bước 2 tới 4: bức tranh, độ sâu, các tầng     | Đọc từ skill: nguyên tắc (3 tới 5), loại sản phẩm, mức tuân thủ, hướng, rồi 12 giá trị khẩu vị. Ở chế độ «giao cho Claude» máy đề xuất và gom về bước duyệt cuối; ở chế độ «duyệt từng tầng» mỗi tầng một điểm dừng | 8 câu (đo 11-30)       |
| 8   | Hai câu vai màu và licence của phông          | Hỏi bằng lời, ngoài tờ quyết, «trước bước duyệt cuối»; licence phông hỏi khi phông cần một dòng sổ nguồn                                                                                                            | 2 tới 3 câu            |
| 9   | Bước 5: duyệt cuối                            | `specimen` vẽ trang so sánh; người duyệt, có thể đổi chữ cái                                                                                                                                                        | 5 câu (đo 11-30)       |
| 10  | Bước 6: dựng «không dừng»                     | `apply`, `adopt`, `icon-source`. **Bộ biểu tượng là lời của chủ repo:** lệnh xếp câu `icon-set:<id>`, skill bảo «Stop there», chờ tờ quyết rồi dựng tiếp; nhánh đỏ ở cổng tới khi đáp                               | **1 câu, 1 lượt dừng** |
| 11  | Bước 7: xong                                  | «Offer one commit», rồi «follow the repository's own rules for finished work». Ở repo có hạng T3 của kit nghiệm thu, đó là một vòng nghiệm thu trọn                                                                 | 1 commit, 1 vòng T3    |
| 12  | Dựng màn đầu tiên                             | Trang luật không đọc phích đã chọn ở ổ `screen-build` (giới hạn `screen-build-plug-reached-only-when-told`): muốn dùng skill ngoài, người phải nhắc tên                                                             | nhắc mỗi lần           |

Đường không người (`init --starter`, bản sao thứ hai): thoát 1, ghi 73 tệp, 4 câu chờ (`product-type`,
`conformance-level`, `source-color`, `repo-declares`). `status` bảo trả lời ba câu bằng `/design-assembly:adopt` và câu
thứ tư bằng `/design-assembly:decide`: **hai cửa để đáp** cho cùng một loại câu. Nó in thêm 17 mã giới hạn.

## Con số

| Đếm                                           | Lượt 2026-11-30 (0.83.0, đo trong phiên) | Hôm nay (0.114.0, phiên có bốn skill thiết kế)                                           |
| --------------------------------------------- | ---------------------------------------- | ---------------------------------------------------------------------------------------- |
| Câu người phải đáp                            | 13                                       | khoảng 19 tới 20: 13, cộng 4 câu phích, câu bộ biểu tượng, licence phông                 |
| Trong đó câu có khuyến nghị «giữ như hôm nay» | 1 (`repo-declares`)                      | 5 (`repo-declares` và bốn câu phích)                                                     |
| Lượt «chạy, chờ tờ quyết, chạy lại»           | 1                                        | 2 tới 3 (init; bộ biểu tượng giữa bước dựng; dấu logo nếu có)                            |
| Dòng máy in cho người đọc trước bước dựng     | —                                        | khoảng 300 (35 + 52 + 33 + 102 + 72)                                                     |
| Mã giới hạn in thẳng cho người                | —                                        | 21 ở tờ quyết, 12 ở audit, 17 ở status                                                   |
| Commit và vòng nghiệm thu                     | không đo                                 | 1 commit ở cuối, nhưng không gì ngăn commit giữa chừng; ở repo T3 mỗi commit là một vòng |

Bốn câu phích chỉ xuất hiện vì phiên **có** bốn skill ấy. Người cài sẵn plugin `design` (người muốn kết quả tốt nhất) bị hỏi
nhiều hơn người không cài gì, trong khi câu trả lời khuyến nghị cho cả bốn là không đổi gì.

## Đánh giá, theo mục tiêu «người đứng biên»

1. **Câu hỏi không đổi gì vẫn bắt người xuất hiện.** 5 trên 5 câu đầu tiên có khuyến nghị «giữ như hôm nay», và cả 5 dễ
   đổi lại. Đây đúng là loại câu mà cơ chế hai của đề bài 0024 bỏ cho người dựng màn, nhưng 0024 để `init` và `plugs`
   ngoài phạm vi.
2. **Không có đích.** Thang bậc có ở `audit`, nhưng `init` không in, và `audit` in nó giữa hàng trăm dòng giới hạn. Người
   không biết phiên thiết lập sẽ đưa repo tới bậc nào, mất bao nhiêu câu.
3. **Lời của máy nói với máy lọt sang người.** Mã giới hạn (21, 12, 17) và «575 open» là thông tin cho người làm plugin,
   không cho người dùng.
4. **Dừng giữa bước dựng.** Bước 6 tên là «Build without stopping» nhưng dừng chờ câu bộ biểu tượng.
5. **Nhiều cửa để đáp.** Tờ quyết, câu hỏi bằng lời ngoài tờ (vai màu, licence), `adopt --product-type`: người không biết
   câu nào đáp ở đâu.
6. **Licence** hỏi ở phông, bộ biểu tượng không nêu licence, dấu logo và lời cho phép của `core`, trái lời chủ repo ngày
   2026-12-02.
7. **Thiết lập không nói mình là một thay đổi.** Bước 7 nhắc luật xong việc của repo; không dòng nào nói cả thiết lập là
   một nhánh, một commit, một vòng nghiệm thu.
8. **Đã chọn mà không dùng.** Phích đã chọn không vào trang luật, nên lựa chọn ở bước 3 không có tác dụng khi dựng.

## Đề xuất: «thiết lập trong một ngồi»

Hình đích: **một lệnh, một bản nháp có đích, một tờ quyết, một commit.**

| Mã  | Đổi gì                                                                                                                                                                                                                           | Bớt cho người          | Chạm                                                                                  |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- | ------------------------------------------------------------------------------------- |
| D1  | Bản nháp của `init` mở đầu bằng **đích và lộ trình**: bậc hiện tại, bậc phiên này đưa tới (từ phép tính bậc của `audit`), số câu sẽ hỏi, số lần duyệt, và «một nhánh, một commit»                                                | biết trước chi phí     | `init.mjs`, `init-report.mjs`, dùng lại phép tính của `audit`                         |
| D2  | **Câu dễ đổi lại thì khai, không hỏi:** câu phích có khuyến nghị là phích của plugin hay ổ trống không được xếp; `repo-declares` ghi theo mặc định đã duyệt (đề bài 0019) và khai trong danh sách cuối; đổi bằng `plugs --reask` | 5 câu, 1 lượt chạy lại | `init.mjs`, `plugs.mjs`, `queue.mjs`; quyết định 0139                                 |
| D3  | **Một tờ quyết cho cả thiết lập:** vai màu, bộ biểu tượng, loại sản phẩm, mức tuân thủ đều lên cùng tờ duyệt cuối; bước dựng không dừng nữa (bộ biểu tượng khuyến nghị được dựng, câu của nó nằm sẵn trên tờ duyệt)              | 2 lượt dừng, 2 cửa đáp | `new`, `icon-source.mjs`, `decide`; giới hạn `guide-review-answers-outside-the-sheet` |
| D4  | **Không hỏi licence ở đâu cả** (dòng gác lại đã ghi)                                                                                                                                                                             | 1 tới 3 câu            | `new`, `adopt`, `core`, `sources-ledger.mjs` của cổng                                 |
| D5  | **Giấu mã giới hạn khỏi đầu ra cho người:** in một dòng đếm, thêm cờ `--limits` cho người làm plugin                                                                                                                             | khoảng 50 mã mỗi lượt  | `decide.mjs`, `audit.mjs`, `status.mjs`                                               |
| D6  | **Một thay đổi:** skill `init` và `new` nói rõ thiết lập là một nhánh, không commit giữa chừng, một commit và một vòng nghiệm thu của repo ở cuối                                                                                | n vòng T3 thành 1      | `skills/init`, `skills/new`                                                           |
| D7  | **Phích đã chọn vào trang luật**, kèm phép kiểm (dòng gác lại đã ghi; đi sau 22.2)                                                                                                                                               | hết nhắc bằng lời      | `apply.mjs` (trang luật), `brief`                                                     |

Ước số câu sau đề xuất, đường «giao cho Claude», phiên có bốn skill: một tờ duyệt cuối với khoảng 12 tới 14 dòng khẩu vị và
nguyên tắc, không câu nào trước nó trừ câu họ sản phẩm khi repo thuộc một họ; 0 lượt chạy lại; 1 commit. Con số này là ước,
chưa đo.

## Điều lượt này không làm

- Không chạy phiên có mô hình. Lượt đo trong phiên như ngày 2026-11-30 tốn khoảng 120 nghìn ngữ cảnh và 1,78 USD; chạy lại
  trên 0.114.0 cần lời chủ repo.
- Không thử tuyến `adopt` (repo đã có giá trị riêng) và `upgrade`. Phản hồi lần đầu của chủ repo có thể đã đi một trong hai.
- Không đo vòng nghiệm thu T3: nó là luật của repo kia, không của plugin.
