# Tờ quyết của bản đường hướng — bản nháp 1

Soạn ngày 2026-12-02, thêm câu 15 và 16 cùng ngày theo lời chủ repo về «trao quyền tối đa mà vẫn tuân thủ». Mười sáu câu, mỗi câu là một chỗ các nguồn mâu thuẫn, còn mờ, hay là điều mới mà bản nháp đề xuất.
Phương án `a` là khuyến nghị. Cả mười sáu câu đã có lời đáp, ngày 2026-12-02: câu 1, 15, 16 bằng «Đúng ý tôi»; mười ba câu còn lại bằng «Theo khuyến nghị», đáp câu «Mười ba câu còn lại của tờ quyết: đáp theo khuyến nghị?». Mọi câu nhận phương án `a`. Hai bản nháp:
[đường hướng chung ba kho](three-repos.md), [đường hướng của design-assembly](design-assembly-draft.md).

Cách đáp: «Theo khuyến nghị» cho cả tờ, hay nêu từng câu, ví dụ «5b, 7c, còn lại theo khuyến nghị».

## Mục đích và thước đo

**Câu 1. Câu mục đích của design-assembly.**

- 1a. «Trao cho Claude Code quyền tối đa để dựng và sửa màn của một repo, trong khuôn khổ những quyết định thiết kế đã
  chốt, và giữ cho những quyết định ấy tốt lên theo thời gian. Người quyết thiết kế chỉ xuất hiện ở quyết định thật sự là
  của mình.» Gộp 0001 với hai lời ngày 2026-12-02.
- 1b. Giữ câu của 0001: người dùng gõ một lệnh, plugin dẫn qua các tầng, repo có một design system mà Claude Code dựng
  màn được mà không phải đoán, kèm một điểm đo.

**Đã đáp, 2026-12-02:** chủ repo, «Đúng ý tôi», đáp câu «Cách ghi ý định này đã đúng ý anh chưa?», sau khi được cho xem câu mục đích mới, ba vùng quyền của Claude Code, nguyên tắc N8, mục tiêu G4 và thước K3. Lời ấy nhận 1a.

**Câu 2. Khi bốn tiêu chí của ba kho kéo ngược nhau.**

- 2a. «Vẫn tin cậy» là điều kiện chặn; rồi tới ít lần người xuất hiện, nhanh hơn, ít nguồn lực hơn, theo thứ tự.
- 2b. Không xếp thứ tự; mỗi lần xung đột là một câu cho chủ repo.

**Câu 3. Gu.** Đề bài 0001 nói theme, ý định của trang và lời là điều «không tất định hoá được» và không chấm.

- 3a. Gu học được: máy chọn, khai, và lời chê của chủ repo thành dòng sổ mức repo (nguyên tắc N4). Câu của 0001 được
  thay.
- 3b. Giữ 0001: gu là của người, mỗi lần đều hỏi.

**Câu 4. Chỉ số dẫn đường.** Đề bài 0001 lấy determinism rate (số quyết định có lệnh kiểm trên tổng số) làm điểm đo.

- 4a. Hai chỉ số chính là «lời chủ repo phải nói cho một màn» (M4) và «màn được nhận ngay» (M2). Determinism rate xuống
  làm thước phụ, không tối ưu riêng.
- 4b. Giữ determinism rate là điểm đo chính; M2 và M4 đứng cạnh.

## Nguyên tắc

**Câu 5. Luật chọn phích.** Đề bài 0008, khuyến nghị 3: «mặc định cắm đồ ngoài khi nó đạt ổ cắm; tự làm khi đo được là
tốt hơn». Đề bài 0014: phích ngoài chỉ được khuyến nghị khi nó thắng phích của plugin.

- 5a. Ghép theo nấc thang, như ổ linh kiện ở đề bài 0015: đồ ngoài làm mắt hay người soạn, plugin giữ bằng sổ và cổng.
  Không còn câu «chọn A hay B».
- 5b. Trả về lời của 0008: đồ ngoài là mặc định khi đạt ổ; plugin tự làm khi đo được là tốt hơn.
- 5c. Giữ luật của 0014.

**Câu 6. Bất biến của bản uỷ quyền, dòng «Thiết kế»: «mọi lựa chọn trỏ về một dòng sổ».** Đề bài 0024 cho người dựng
tự chọn điều dễ đổi lại rồi khai.

- 6a. Nới thành: mọi lựa chọn trỏ về một dòng sổ, **hoặc** nằm trong danh sách đã khai của bản dựng.
- 6b. Giữ nguyên; điều chưa có dòng sổ thì hỏi.

**Câu 15. Claude Code muốn vượt một điều đã quyết thì làm gì.** Lời ngày 2026-12-02: trao quyền tối đa, nhưng phải tuân
thủ điều đã thiết lập; và quy định cũng cần cập nhật.

- 15a. Làn đề xuất: dựng bản tuân thủ trước, rồi nêu đề xuất đổi luật (lý do, phạm vi nó chạm, bản dựng thử để cạnh khi
  rẻ). Chủ repo quyết một lần trên thẻ ở cổng đã có. Nhận thì luật đổi cho mọi màn; bác thì lời bác thành dòng sổ.
- 15b. Chỉ nêu đề xuất bằng lời, không dựng bản thử.
- 15c. Cho lệch có khai: Claude Code dựng thẳng theo cách nó cho là hơn và khai chỗ lệch; chủ repo bác thì dựng lại.

**Đã đáp, 2026-12-02:** chủ repo, «Đúng ý tôi», đáp câu «Cách ghi ý định này đã đúng ý anh chưa?», sau khi được cho xem câu mục đích mới, ba vùng quyền của Claude Code, nguyên tắc N8, mục tiêu G4 và thước K3. Lời ấy nhận 15a.

**Câu 16. Mục tiêu thứ tư và thước của nó.**

- 16a. Thêm G4 «hệ thiết kế tốt lên theo thời gian» với thước K3: số đề xuất đổi luật nêu ra, số được nhận, và số lời chê
  lặp lại. Mỗi dòng sổ mới nêu điều nó phục vụ, để đề xuất có căn cứ.
- 16b. Không thêm mục tiêu; việc cải tiến hệ là hệ quả của ba mục tiêu kia.

**Đã đáp, 2026-12-02:** chủ repo, «Đúng ý tôi», đáp câu «Cách ghi ý định này đã đúng ý anh chưa?», sau khi được cho xem câu mục đích mới, ba vùng quyền của Claude Code, nguyên tắc N8, mục tiêu G4 và thước K3. Lời ấy nhận 16a.

## Phạm vi

**Câu 7. Họ sản phẩm nhiều repo** (24 script, khoảng 8,6 nghìn dòng, một phần năm số dòng script của plugin).

- 7a. Đóng băng: phần đã dựng giữ nguyên và vẫn chạy, không thêm, tới khi M2 và M4 đạt ngưỡng ở một repo thật.
- 7b. Trong phạm vi như mọi phần khác.
- 7c. Tách khỏi plugin thành một plugin riêng.

**Câu 8. Logo và biểu tượng vẽ lúc dựng.**

- 8a. Đóng băng như 7a.
- 8b. Trong phạm vi như thường.

**Câu 9. Licence.** Lời ngày 2026-12-02: «không nên hỏi licence làm phức tạp người dùng».

- 9a. Plugin không hỏi ở đâu cả. Máy ghi licence mà gói nêu, hay «không nêu»; cổng không đỏ vì thiếu một câu của người.
  Lời cho phép khi chuyển một khối nguồn ngoài sang repo khác trong họ cũng bỏ. Licence của gói là luật phụ thuộc của
  repo, thuộc Repo Standards.
- 9b. Như 9a, nhưng giữ riêng lời cho phép ở lệnh `core`.

## Chỗ giáp giữa ba kho

**Câu 10. Thiết lập của plugin và vòng nghiệm thu.**

- 10a. Thiết lập là một thay đổi: một nhánh, một commit, một vòng nghiệm thu ở cuối. design-assembly nói điều ấy trong
  skill; delivery-loop được đề nghị nhận «thay đổi do lệnh thiết lập ghi» là một loại thay đổi có hạng của nó. Việc ở kho
  kia chờ lời chủ repo ở đó.
- 10b. Chỉ sửa phía design-assembly (một commit ở cuối); hạng của thay đổi để mỗi repo tự xử.

**Câu 11. Sàn thiết kế** (năm tệp Repo Standards dựng).

- 11a. Giữ lời đã chọn (để chờ, câu 23a của tờ quyết giai đoạn 17); đường hướng chung ghi rõ «tạm ở Repo Standards».
- 11b. Chuyển sang design-assembly; cần đề bài riêng ở cả hai kho.

**Câu 12. Tay nghề dựng màn.**

- 12a. `design-pass` là phán xét của một vòng, ở delivery-loop. `ux-ui-craft` là một phích ngoài ở ổ «dựng màn» của
  design-assembly, ghép như mọi phích theo câu 5.
- 12b. Cả hai là việc của delivery-loop; ổ «dựng màn» của design-assembly không ghép gì từ kho ấy.

## Cách lưu

**Câu 13. Chỗ để và tên gọi.**

- 13a. Đường hướng chung ở lại Repo Standards, thay phần đầu trang ranh giới. Đường hướng của mỗi kho là
  `wiki/charter.md` của kho ấy. Tiếng Việt gọi «đường hướng».
- 13b. Đường hướng chung chép vào cả ba kho, có dấu bản để so lệch.

**Câu 14. Ba chỗ gài.**

- 14a. Cả ba: `CLAUDE.md` nạp trang đường hướng; khuôn đề bài thêm mục bắt buộc «Charter fit»; mỗi giai đoạn của
  `plan.json` nêu mục tiêu nó phục vụ. Hai chỗ sau chạm `ontology/page-types.yaml` và `tools/plan.mjs`.
- 14b. Chỉ chỗ đầu; hai chỗ kia để sau.
