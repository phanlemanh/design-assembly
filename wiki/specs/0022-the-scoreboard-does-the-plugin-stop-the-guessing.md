---
type: spec
title: Tờ điểm — ba chỉ số trên mỗi màn, một nhánh đối chứng, ngưỡng khai trước, để biết plugin có thật giúp bớt đoán và nhận màn ngay hay không
status: approved
tier: 1
links:
  - docs/plan/plan.json
  - wiki/specs/0001-design-system-for-claude-code.md
  - wiki/specs/0021-the-structure-tier-of-a-screen.md
  - wiki/decisions/0143-the-next-plan-stages-17-18-and-19.md
  - wiki/decisions/0154-six-high-rows-kept-by-the-owner.md
sources:
  - docs/plan/plan.json
  - docs/trials/screen-trial-17-create-flow-with-the-structure-tier.md
  - docs/trials/screen-trial-18-create-questions-counted.md
  - docs/trials/stage-19-limits-triage.md
  - design/escapes.md
  - plugins/design-assembly/references/limits.json
  - "kit nghiệm thu (delivery-loop), plugin acceptance-gate 3.3.0: skills/uat-session/SKILL.md và commands/observed.md; chỉ đọc, ngày 2026-12-02"
  - "chủ repo, 2026-12-02, gõ ở phiên điều phối: «Tôi nghĩ nên có hệ thống đo lường như cách delivery loop thực hiện từ đó mới có thể trả lời được câu hỏi design assembly có thật sự giúp claude code ko đoán hay không và giúp người dùng đáp ứng đúng design mà không cần thay đổi hãy không?»"
  - "chủ repo, 2026-12-02, gõ ở phiên điều phối: «Viết đề bài», đáp câu «Viết đề bài hệ đo với ba chỉ số này để anh duyệt?»"
  - "chủ repo, 2026-12-02, gõ ở phiên điều phối: «Duyệt, đẩy và gộp», đáp câu «Duyệt đề bài 0022 theo khuyến nghị của bảy câu hỏi mở, rồi đẩy và gộp?»"
---

# 0022 Tờ điểm: plugin có thật giúp bớt đoán không

Máy viết ngày 2026-12-02 theo lời chủ repo («Viết đề bài»). **Chủ repo duyệt cùng ngày («Duyệt, đẩy và gộp»):** cả bảy câu
hỏi mở nhận theo khuyến nghị; lời đáp ghi ở mục «Open questions». Lời duyệt không mở lát nào: mở từng lát là một lời riêng,
và năm ngưỡng vẫn là đề xuất cho tới khi chủ repo chốt ở lát S4. Đề bài này không mở lát nào và không đổi
kế hoạch: kế hoạch 20 giai đoạn đã hoàn tất ngày 2026-12-01, nên đây là đề xuất cho giai đoạn đầu của kế hoạch kế tiếp. Mọi
ngưỡng ở đây mang chữ `[đề xuất]`: đó là số của máy, chưa phải ngưỡng của chủ repo.

## Intent

Mục tiêu của kế hoạch là một plugin «để Claude Code dựng màn mà không phải đoán». Sau 20 giai đoạn, kho đo rất nhiều điều
về chính plugin (bao nhiêu quyết định lõi, cổng xanh hay đỏ, sổ giới hạn bao nhiêu dòng), nhưng chưa có thước nào đo kết
quả trên màn. Đề bài này dựng thước ấy, theo cách kit nghiệm thu đo một tính năng, để trả lời hai giả thuyết:

- **G1, không đoán.** Khi dựng một màn, tác tử có plugin tự quyết lặng lẽ ít điều thiết kế hơn tác tử không có nó.
- **G2, đúng ý ngay lần đầu.** Màn dựng có plugin được chủ repo nhận mà không cần sửa, hay cần ít lượt sửa hơn, so với màn
  dựng không có nó.

G1 nói về người dựng, G2 nói về người dùng. G1 đạt mà G2 trượt vẫn là thất bại: plugin hỏi đúng cách nhưng hỏi sai điều.

### Hôm nay đứng ở đâu

Các lượt thử màn (lần 12 đến 18) có đếm «chỗ phải đoán», nhưng chưa trả lời được hai giả thuyết, vì năm chỗ hở:

| Chỗ hở             | Hiện trạng                                                                                                       |
| ------------------ | ---------------------------------------------------------------------------------------------------------------- |
| Không có đối chứng | Chưa lần nào dựng cùng một màn mà không có plugin, nên «ít đoán hơn» không có gì để so                           |
| Người dựng tự chấm | Phiên dựng đếm chỗ đoán của chính nó; bản ghi lượt thử 17 tự nói lượt ấy «kiểm nhẹ hơn lần 14»                   |
| Định nghĩa trôi    | «Chỗ phải đoán» đếm khác nhau giữa các lượt                                                                      |
| Không khai ngưỡng  | Chưa lần nào nói trước đạt bao nhiêu thì sống, bao nhiêu thì chết                                                |
| G2 chưa đo lần nào | Không có số nào về việc chủ repo nhận màn ngay hay phải sửa; sổ giới hạn giữ dòng `brief-not-tried-by-a-builder` |

### Ba chỉ số then chốt, tính trên mỗi màn

Kit nghiệm thu đo ba thước chi phí (sự xuất hiện của người, thời gian đến gộp, token), vì chất lượng đã có cổng của nó giữ.
Lời hứa của plugin này là về chất lượng của một quá trình quyết định, nên chỉ số then chốt đo kết quả trên màn, và chi phí
lùi xuống làm thước canh. Đơn vị là **màn**: một mục của sổ màn (`design/screens/`).

| Chỉ số                                     | Trả lời                           | Đo bằng                                                                                          | Hướng tốt        |
| ------------------------------------------ | --------------------------------- | ------------------------------------------------------------------------------------------------ | ---------------- |
| **M1. Quyết định lặng lẽ trên mỗi màn**    | Tác tử có còn đoán không          | Máy so mã của màn với các sổ; kèm một người soát độc lập đọc danh sách quyết định của người dựng | Về 0             |
| **M2. Lượt sửa thiết kế tới khi nhận**     | Chủ repo có nhận màn mà không đổi | Chủ repo chấm kín «nhận» hay «chưa nhận»; đếm lượt sửa cho tới khi nhận                          | Về 0             |
| **M3. Câu hỏi thiết kế biên trên mỗi màn** | Màn thứ N cần chủ repo bao nhiêu  | Máy đếm câu xếp vào `design/waiting/` và bản ghi của lệnh `decide` gắn với màn ấy                | Giảm theo số màn |

- **M1** đếm một lựa chọn thiết kế nằm trong mã mà không truy được về một nguồn: dòng sổ, phiếu dựng màn, quyết định
  chuẩn hay lời chủ repo. Danh sách loại được đếm là danh sách đóng, có số bản: giá trị viết thẳng khi đã có token; linh
  kiện không có trong sổ linh kiện; trạng thái mà trang hành vi không kể; ô cấu trúc (bề mặt, chế độ, khuôn, khe, sau khi
  lưu, cách lưu, lối vào) không có dòng sổ; và mỗi điều người dựng tự khai là «chọn mà không có nguồn». Máy chỉ đếm được
  thứ đã có sổ để so; phần còn lại do người soát độc lập đếm, và tờ điểm ghi riêng hai con số.
- **M2** bằng 0 nghĩa là nhận ngay lần đầu. Mỗi lượt là một danh sách sửa của chủ repo, người dựng sửa, rồi trình lại;
  đếm tới khi nhận, tối đa ba lượt. Ở repo thật có thêm một số sau khi gộp: số commit sửa thiết kế chạm màn ấy trong
  mười bốn ngày, theo cách lệnh `observed` của kit để thực tế chấm sau cùng.
- **M3** là «sự xuất hiện của người» của kit, làm sắc lại cho thiết kế. Luận điểm của plugin là quyết một lần ở mức repo
  rồi dùng lại, nên thứ cần nhìn là đường cong theo số màn, không phải số trung bình: màn đầu tốn nhiều câu, màn sau
  phải tốn ít dần.

**Vì sao phải đủ ba.** Mỗi chỉ số ăn gian được bằng cách hy sinh một chỉ số khác: hỏi mọi thứ thì M1 giảm mà M3 tăng; tự
đoán thì M3 giảm mà M1 tăng; cả hai thấp mà sổ ghi sai điều chủ repo muốn thì M2 tăng. Chỉ khi cả ba cùng thấp thì plugin
làm được việc. Nếu phải báo một số, đó là M2.

**Hai chỉ số chẩn đoán**, suy từ M2, cho biết sửa plugin ở đâu:

- **Lỗi lọt:** cổng xanh mà chủ repo vẫn phải sửa. Điều ấy chưa nằm trong sổ, hay chưa có phép kiểm giữ. Mỗi lỗi lọt thành
  một dòng của `design/escapes.md` như hôm nay.
- **Báo động giả:** cổng đỏ mà chủ repo vẫn nhận màn. Cổng đang giữ một điều không ai cần.

**Thước canh**, định nghĩa như của kit để hai công cụ đặt chung được một tờ điểm: token mới trên mỗi màn, và thời gian đến
gộp trên mỗi màn.

### Nhánh đối chứng, và so cái gì với cái gì

Mỗi màn của bộ đề được dựng hai lần, bởi hai phiên mới, cùng mô hình, cùng một đề viết sẵn, không phiên nào thấy phiên kia:

- **Nhánh P (có plugin):** bản sao của repo như nó đang đứng, có sổ, trang luật, phiếu dựng màn và cổng.
- **Nhánh C (đối chứng):** cùng bản sao, đã gỡ thư mục `design/`, trang luật của plugin, công cụ và cổng của plugin; mã
  của ứng dụng và linh kiện giữ nguyên.

Ở nhánh C người dựng không có sổ nào để dựa, nên mọi lựa chọn đều là đoán theo định nghĩa: M1 không so được giữa hai nhánh.
Vì vậy:

- **M1 là số tuyệt đối của nhánh P**, theo dõi qua các bản của plugin.
- **So giữa hai nhánh bằng ba thứ:** độ lệch so với quyết định đã chốt (máy chạy cùng một phép đo, theo sổ của nhánh P,
  trên cả hai bản dựng), M2 (chủ repo chấm kín), và token trên mỗi màn.

Đặt «độ lệch» (máy đo) cạnh M2 (người chấm) là điểm mấu chốt: máy báo khớp mà chủ repo không nhận thì điều chủ repo muốn
chưa nằm trong sổ. Đó là thứ duy nhất cho biết bộ quyết định chuẩn có đúng hay không.

### Bốn luật đo, mượn của kit nghiệm thu

1. **Khai ngưỡng trước khi thấy số.** Máy được đề xuất, ghi `[đề xuất]`; chủ repo gỡ chữ ấy mới là chốt. Lượt đo không in
   «sống» hay «chết» cạnh một ngưỡng chưa chốt. Đã có số mà cần đổi ngưỡng thì ghi `SUPERSEDED` kèm ngày, giữ ngưỡng cũ.
2. **Chấm kín.** Chủ repo thấy hai bản dựng dưới nhãn A và B, xếp ngẫu nhiên từng màn. Mã băm của bảng nhãn được commit
   trước khi chủ repo chấm, nên không ai dán lại nhãn sau khi thấy lời chấm.
3. **Số đặt cạnh ngưỡng, sống hay chết.** Ô nào chưa đo thì ghi «chưa đo» kèm lý do; im lặng là gian. Kết quả «chết» là
   thành công của hệ đo: một câu trả lời mua bằng giá một lượt đo.
4. **Thực tế chấm sau cùng.** Ở repo thật, số commit sửa thiết kế sau khi gộp được ghi vào cùng tờ điểm.

### Bộ đề và tờ điểm

- **Bộ đề** là danh sách màn cố định, có số bản, mỗi màn một đề viết sẵn dùng nguyên văn cho cả hai nhánh. Ba trục: loại
  màn (danh sách, tạo mới, sửa, chi tiết), giai đoạn của repo (mới, đã có), và repo (kho này, repo kiểm chứng, một repo
  ngoài họ). Bản đầu nhỏ: ba màn trên bản sao của kho này.
- **Tờ điểm** là một tệp dữ liệu cho mỗi lượt đo, ghi bản plugin, bản của bộ đề, bản của định nghĩa, ngưỡng, số đo của
  từng màn từng nhánh, và lời chấm của chủ repo nguyên văn kèm ngày. Một lệnh in xu hướng qua các bản.
- **Mỗi lần gắn thẻ thì chạy lại.** Một bản không làm tờ điểm tốt lên thì chưa đáng phát hành; điều này cũng hãm nhịp lên
  bản đang quá nhanh cho repo thật theo kịp (115 bản trong 21 ngày).

### Ngưỡng đề xuất cho lượt đo đầu

- M1: `[đề xuất]` nhánh P không quá 5 quyết định lặng lẽ trên mỗi màn (lượt thử 17 đếm 13 chỗ lặng lẽ sau khi kiểm).
- Độ lệch: `[đề xuất]` nhánh P lệch không quá một nửa nhánh C. Chết: nhánh P lệch bằng hay hơn nhánh C.
- M2: `[đề xuất]` nhánh P được nhận ngay lần đầu ở ít nhất 2 trên 3 màn, và không kém nhánh C. Chết: nhánh C được nhận
  ngay nhiều bằng hay hơn nhánh P.
- M3: `[đề xuất]` màn thứ ba cần không quá một nửa số câu của màn đầu. Chết: không giảm.
- Thước canh: `[đề xuất]` token trên mỗi màn của nhánh P không quá gấp đôi nhánh C.

### Không làm trong đề bài này

- Không sửa dòng nào của 13 lát trong `docs/trials/stage-19-limits-triage.md`; tờ điểm đầu tiên nói lát nào đáng làm trước.
- Không dựng kênh lời đáp mà tác tử không viết được (năm dòng mức nặng «cổng tin chữ viết»); xem câu hỏi mở 4.
- Không đo phích ngoài, không đổi dòng nào của `contract.md`, không đặt phép kiểm nào vào cổng của repo khác.

## Acceptance criteria

1. **Định nghĩa có số bản.** Một tệp máy đọc được kê ba chỉ số, hai chỉ số chẩn đoán và hai thước canh, mỗi thứ một định
   nghĩa và danh sách đóng của thứ được đếm. Đổi một định nghĩa mà không lên số bản thì bài kiểm đỏ; mỗi dòng của tờ điểm
   ghi số bản nó được đo theo.
2. **Ngưỡng khai trước.** Mỗi chỉ số có ngưỡng ở trạng thái «đề xuất» hay «đã chốt». Lượt đo từ chối in sống hay chết cạnh
   ngưỡng còn «đề xuất», và nói ngưỡng nào chưa chốt. Sửa một ngưỡng đã có số đo mà không để lại dòng `SUPERSEDED` giữ
   ngưỡng cũ thì bài kiểm đỏ.
3. **M1 đếm được.** Trên một màn mẫu có cài sẵn một số biết trước quyết định lặng lẽ của từng loại, lệnh đếm ra đúng số ấy
   theo từng loại; trên màn mẫu không cài gì thì ra 0. Thứ lệnh không so được thì nó nói là không so, không đếm là 0.
4. **M3 đếm được.** Trên một repo mẫu có một số biết trước câu hỏi gắn với hai màn, lệnh đếm ra đúng số của từng màn, và
   câu ở mức repo không tính cho màn nào.
5. **Bộ đề bản 1.** Ít nhất ba màn, mỗi màn một đề viết sẵn; bài kiểm giữ rằng đề của hai nhánh là cùng một văn bản.
6. **Chấm kín giữ được.** Mã băm của bảng nhãn có trong một commit trước lời chấm đầu tiên; tờ điểm từ chối một lời chấm
   không kèm lời chủ repo nguyên văn, ngày và câu hỏi nó đáp; bảng nhãn không khớp mã băm thì lệnh đỏ.
7. **Lượt đo đầu.** Ba màn nhân hai nhánh trên bản sao của kho này, mỗi bản dựng do một phiên mới làm, không phải phiên đã
   dựng plugin và không thấy nhánh kia. Tờ điểm có một số hay chữ «chưa đo» kèm lý do ở mọi ô, và một dòng sống hay chết
   cho mỗi ngưỡng đã chốt.
8. **Xu hướng.** Một lệnh in các chỉ số theo từng bản plugin; lượt đo thứ hai nối thêm một dòng, không ghi đè dòng cũ.
9. **Không repo nào đỏ vì hệ đo.** Hệ đo sống ở kho này; không phép kiểm nào của nó vào cổng của một repo dùng plugin.
10. **Chi phí có trần.** Lượt đo đầu ghi token mới của từng bản dựng, và dừng hỏi chủ repo khi tổng vượt trần đã duyệt.

## Domain impact

Không đổi `ontology/` của kho này: «tờ điểm», «bộ đề» và «chỉ số» là việc của phòng thí nghiệm, không phải khái niệm nghiệp
vụ của ứng dụng mẫu. Không đổi dòng nào của hợp đồng plugin và không đổi số lõi. Lát đầu đặt lệnh đếm ở `tools/` của kho
này; đưa lệnh đếm vào plugin, để repo nào cũng tự đo được màn của mình, là một việc sau và cần lời chủ repo (câu hỏi mở 5).

## Plan

Năm lát, mỗi lát một PR. Ước tính là token mới, cộng 30% dự phòng vì hai trong ba giai đoạn gần nhất vượt ước tính.

| Lát | Việc                                                                       | Ước tính          | Cần chủ repo                |
| --- | -------------------------------------------------------------------------- | ----------------- | --------------------------- |
| S1  | Tệp định nghĩa và tệp ngưỡng, kèm luật của chúng (tiêu chí 1, 2)           | 150 nghìn         | không                       |
| S2  | Lệnh đếm M1 và M3 trên màn mẫu và repo mẫu (tiêu chí 3, 4)                 | 250 nghìn         | không                       |
| S3  | Bộ đề bản 1, cách chấm kín, tờ điểm và lệnh xu hướng (tiêu chí 5, 6, 8)    | 150 nghìn         | chọn ba màn                 |
| S4  | Chủ repo chốt ngưỡng, trước khi có số nào                                  | không đáng kể     | **một lần ngồi**            |
| S5  | Lượt đo đầu: ba màn nhân hai nhánh, rồi chủ repo chấm kín (tiêu chí 7, 10) | 0,6 đến 1,0 triệu | **một lần chấm ba cặp màn** |

Tổng khoảng 1,2 đến 1,6 triệu token. S4 phải xong trước S5. Sau S5, kế hoạch kế tiếp xếp các việc còn lại (đưa repo kiểm
chứng lên bản mới, kênh lời đáp, các lát «báo sai») theo điều tờ điểm cho thấy.

## Test plan

- Mỗi tiêu chí từ 1 đến 6 và 8 có bài kiểm chạy trên màn mẫu và repo mẫu do bài kiểm dựng, không mạng, không tệp của repo
  nào khác; mỗi bài được thấy đỏ trước khi có mã, bản ghi lượt đỏ để ở `docs/trials/`.
- Phép làm hỏng: một định nghĩa đổi mà số bản không đổi; một ngưỡng «đề xuất» bị dùng để phán; một ngưỡng sửa sau khi có
  số; bảng nhãn đổi sau khi commit mã băm; một lời chấm không có nguồn; một ô tờ điểm để trống.
- Lượt đo đầu (tiêu chí 7) không có bài kiểm: bằng chứng là tờ điểm và bản ghi lượt đo ở `docs/trials/`, có số đếm và lời
  chủ repo, không chép mã của repo sản phẩm nào.

## Autonomy tier

Máy tự dựng S1, S2 và S3 sau lời duyệt đề bài và lời mở từng lát. Luôn là lời chủ repo: mọi ngưỡng, ba màn của bộ đề, mỗi
lời chấm, trần token của lượt đo, việc thêm một repo khác vào bộ đề, và việc gộp từng PR cho tới khi có kế hoạch mới (quy
tắc gộp không hỏi đã hết hiệu lực cùng kế hoạch cũ).

## Open questions

Mỗi câu có một khuyến nghị của máy. Chủ repo đáp ngày 2026-12-02 («Duyệt, đẩy và gộp», đáp câu «Duyệt đề bài 0022 theo
khuyến nghị của bảy câu hỏi mở, rồi đẩy và gộp?»): cả bảy câu nhận theo khuyến nghị. Với câu 1, điều ấy nghĩa là ngưỡng
chưa chốt: chủ repo chốt ở lát S4.

1. **Ngưỡng.** Nhận năm ngưỡng đề xuất ở trên, hay đổi số nào? Khuyến nghị: chốt ở S4, sau khi S2 cho thấy lệnh đếm M1
   đếm được những loại nào; chốt sớm hơn là chốt một số chưa biết đo ra sao.
2. **Nhánh đối chứng là gì.** Bản sao gỡ sạch phần của plugin (như viết ở trên), hay bản sao có thêm một trang mô tả thiết
   kế viết tay, là thứ một nhóm thường có khi không dùng plugin? Khuyến nghị: lượt đầu gỡ sạch, vì rẻ và rõ; nhánh có trang
   viết tay là đối chứng khó hơn, thêm ở lượt hai nếu lượt đầu cho thấy plugin thắng dễ.
3. **Ai chấm M2.** Chỉ chủ repo, hay thêm một người dùng đại diện? Khuyến nghị: lượt đầu chỉ chủ repo.
4. **Lời chấm đi qua kênh nào.** Nếu tác tử tự ghi được chữ «nhận» thì M2 vô nghĩa, và phiên của tác tử đang dùng chính
   quyền của chủ repo trên dịch vụ lưu mã, nên một lượt duyệt ở đó cũng không chứng được ai bấm. Khuyến nghị: lượt đầu giữ
   cách đang dùng (lời chủ repo gõ trong phiên, chép nguyên văn kèm ngày và câu hỏi, đối chiếu được với bản ghi của phiên),
   và ghi thẳng trong tờ điểm rằng kênh ấy chưa chống được giả; kênh không giả được là một đề bài riêng.
5. **Lệnh đếm ở đâu.** Ở `tools/` của kho này, hay trong plugin? Khuyến nghị: ở kho này cho tới khi định nghĩa đứng yên
   qua hai lượt đo; đưa vào plugin sớm là thêm bản phát hành và thêm thứ phải giữ tương thích.
6. **Ba màn nào.** Khuyến nghị: một màn danh sách, một màn tạo mới, một màn sửa, cùng trên đối tượng mẫu của kho này, để
   M3 có đường cong qua ba màn nối tiếp.
7. **Trần token của lượt đo đầu.** Khuyến nghị: 1,0 triệu, dừng hỏi khi vượt.

### Chưa kiểm được

- Máy chưa thử gỡ phần của plugin khỏi một bản sao để xem ứng dụng còn dựng và chạy được không; S3 phải thử trước khi viết
  đề của nhánh C.
- Chưa biết lệnh đếm M1 phân biệt được bao nhiêu loại trong danh sách đóng; S2 trả lời, và loại nào không đếm được bằng máy
  thì chuyển cho người soát độc lập.
- Chi phí mỗi bản dựng (ước 80 đến 300 nghìn token) lấy từ các lượt thử trước, chưa đo trên bộ đề này.
