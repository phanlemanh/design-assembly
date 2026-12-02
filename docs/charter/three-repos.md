# Đường hướng chung ba kho — bản 1

Chủ repo duyệt ngày 2026-12-02 ở phiên của design-assembly, trên [tờ quyết](decision-sheet.md) mười sáu câu («Theo khuyến
nghị»; câu 2, 6, 9 tới 13 chạm trang này). Đây là tầng 0: nó đứng trên đường hướng của từng kho. **Nó chưa được ghi ở
Repo Standards:** theo câu 13a nó thay phần đầu của `repo-standards/docs/three-repo-boundaries.md`, và việc ghi vào kho
ấy là của phiên ở kho ấy, theo lời chủ repo ở đó. Tới lúc ấy, bản ở đây là bản design-assembly đọc.

Mỗi dòng ghi nguồn trong ngoặc vuông. `[tờ quyết, câu N]` là điều chủ repo chốt trên tờ quyết.

Nguồn: `repo-standards/docs/three-repo-overview-design.md` (viết tắt «tổng quan»), `three-repo-boundaries.md` («ranh
giới»), `setup-principles.md` («setup»), `delivery-loop/CLAUDE.md` («North Star»).

## Purpose

Sản phẩm đến tay người dùng nhanh hơn mà vẫn tin được. Máy làm và tự chứng minh; người chỉ ra quyết định, đứng ở biên của
vòng. Kết quả chỉ tính khi đã gộp vào nhánh chính. [North Star; tổng quan §1]

## Four measures of every change

Chủ repo chấm mọi thay đổi, ở cả ba kho, bằng bốn điều [tổng quan §1]:

1. Ít lần người xuất hiện hơn.
2. Nhanh hơn.
3. Ít nguồn lực hơn (token và phút máy).
4. Vẫn tin cậy. Chấp nhận một tỉ lệ lỗi, miễn là nó được đo.

Khi bốn điều kéo ngược nhau: điều 4 là điều kiện chặn, rồi tới 1, 2, 3 theo thứ tự. [tờ quyết, câu 2]

## One question for each repository

|               | Repo Standards                                 | design-assembly                                        | delivery-loop                            |
| ------------- | ---------------------------------------------- | ------------------------------------------------------ | ---------------------------------------- |
| Khi nào       | Lúc dựng repo, và khi thêm khái niệm nghiệp vụ | Sau khi có nền, và ở repo đã có sẵn                    | Mỗi vòng tính năng                       |
| Trả lời câu   | Repo có gì, nghĩa là gì, ai được làm gì        | Người dùng nhìn thấy gì, màn ứng xử thế nào            | Lần này làm gì, đã làm đúng chưa         |
| Giữ sổ nào    | Thực thể, thuộc tính, quan hệ, thao tác, vai   | Màn, trạng thái, linh kiện, khuôn, quyết định thiết kế | Không giữ; chỉ đọc sổ của hai kho kia    |
| Máy đứng thay | Người giữ luật                                 | Trưởng thiết kế                                        | Người điều phối, chủ sản phẩm trong vòng |
| Không làm     | Không giữ thứ gì thuộc thiết kế                | Không chấm từng vòng                                   | Không bê từ điển hay giá trị về mình     |

[ranh giới, mục đầu; tổng quan §6]

## Which way the reading goes

- delivery-loop đọc cả hai. design-assembly đọc mô hình nghiệp vụ của Repo Standards. Repo Standards không đọc sổ của
  ai; nó gọi design-assembly sau khi đặt nền. [ranh giới]
- Mỗi sổ chỉ có một bên được ghi. [ranh giới; tổng quan §4 điều 2]
- Phép kiểm nối hai sổ đặt ở bên đọc. [ranh giới]

## Three tests

**Đặt một việc mới ở kho nào** [ranh giới]:

1. Nó là phán xét của một vòng, hay sự thật đứng yên của repo? Của một vòng thì về delivery-loop.
2. Đứng yên: nó nói về nghĩa (Repo Standards) hay về thứ nhìn thấy (design-assembly)?

**Người ở đây quyết hay kiểm** [setup, «Phép thử»]:

- Một thành phần đúng khi nó giúp không cần người mà máy vẫn làm đúng. Nó sai khi kéo người vào để tăng độ tin cậy.
- Quyết (ý định, đổi luật chơi, đưa ra production): giữ người. Kiểm (đọc lại để bắt lỗi): thay bằng máy.

**Bậc thang thay người** [tổng quan §4 điều 5]: mỗi việc đang dặn bằng lời rơi vào bậc cao nhất có thể: bỏ bằng cấu
trúc, rồi luật trong mã, rồi uỷ quyền có biên, sau cùng mới là người quyết.

## What only the owner decides

Bản uỷ quyền sáu việc ở tổng quan §5 giữ nguyên. Hai dòng chạm design-assembly:

- Thiết kế: máy tự chọn từ sổ quyết định và danh mục linh kiện; phải hỏi chủ repo về khuôn mới và màu thương hiệu.
- Bất biến của dòng ấy nới thành: mọi lựa chọn trỏ về một dòng sổ, hoặc nằm trong danh sách đã khai của bản dựng.
  [tờ quyết, câu 6; đề bài 0024]

Câu hỏi cho chủ repo gom lên một thẻ ở cổng đã có, không thêm lượt gọi giữa chừng. [tổng quan §5]

## Seams the owner settled

Bốn chỗ giáp nhau, chốt trên tờ quyết. Việc ở hai kho kia là lời đề nghị, chờ lời chủ repo ở từng kho.

1. **Thiết lập của một plugin trong họ là một thay đổi:** một nhánh, một commit, một vòng nghiệm thu ở cuối.
   design-assembly nói điều ấy trong skill của nó. Đề nghị delivery-loop nhận «thay đổi do lệnh thiết lập ghi» là một loại
   thay đổi có hạng của nó. [tờ quyết, câu 10]
2. **Sàn thiết kế** tạm ở Repo Standards, như lời đã chọn ở tờ quyết giai đoạn 17 (câu 23a). [tờ quyết, câu 11]
3. **Tay nghề dựng màn:** `design-pass` là phán xét của một vòng, ở delivery-loop. `ux-ui-craft` là một phích ngoài ở ổ
   «dựng màn» của design-assembly, ghép như mọi phích. [tờ quyết, câu 12]
4. **Licence** của một gói là luật phụ thuộc của repo, thuộc Repo Standards. design-assembly không hỏi người dùng về
   licence ở đâu cả. [tờ quyết, câu 9]

## Where it is kept

Đường hướng chung ở Repo Standards. Đường hướng của mỗi kho là `wiki/charter.md` của kho ấy. [tờ quyết, câu 13]

## Amendments

- Bản 1, 2026-12-02. Chủ repo: «Theo khuyến nghị», đáp câu «Mười ba câu còn lại của tờ quyết: đáp theo khuyến nghị?».
