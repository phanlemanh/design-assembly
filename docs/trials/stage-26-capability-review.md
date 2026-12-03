# Bảng rà năng lực của giai đoạn 26

Máy soạn ngày 2026-12-03 cho mục 26.3, theo quyết định
[0163](../../wiki/decisions/0163-stage-26-review-against-the-charter.md). Thước là [đường hướng](../../wiki/charter.md)
bản 2 (bốn mục tiêu G1 đến G4, chín nguyên tắc N1 đến N9). Cột «Phần» dùng bảy phần của đề bài
[0025](../../wiki/specs/0025-the-design-system-release-in-seven-parts.md), anh đã duyệt ngày 2026-12-03 («Theo
khuyến nghị», 1a–5a). Cột «Ca» dùng bộ năm ca anh đã giữ ([tờ bảng ca](stage-26-case-sheet.md)).

Đầu vào:

- hai mươi năng lực ở `plugins/design-assembly/references/capabilities.json`;
- năm mục gác lại của nhóm «Lần dùng đầu» trong `docs/plan/plan.json`;
- đề xuất D1 đến D7 ở [hành trình thiết lập mô phỏng](setup-journey-simulated.md).

Mỗi năng lực nhận một trong bốn kết luận:

- **giữ:** đã hợp đường hướng;
- **sửa:** giữ năng lực nhưng đổi cách làm, và nêu đề bài S1 đến S4 nhận việc ấy;
- **đóng băng:** phần đã dựng vẫn chạy, không thêm;
- **bỏ:** gỡ đi.

## Hai mươi năng lực

| #   | Năng lực             | Phần   | Phục vụ    | Ca         | Đường lùi khi không có công cụ                     | Kết luận  | Vì sao, và ai nhận việc                                                                                                                                                            |
| --- | -------------------- | ------ | ---------- | ---------- | -------------------------------------------------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | audit                | P1, P7 | G2, N7     | mọi ca     | của plugin, không cần                              | sửa       | Hôm nay nó báo bậc và tỷ lệ quyết định có lệnh kiểm, mà đường hướng coi là thước phụ. Nó nên báo bảy phần tới, lùi hay chưa tới, và `init` dùng nó để nói đích và lộ trình. **S3** |
| 2   | inventory            | P4     | N5         | c, d       | của plugin, không cần                              | giữ       | Nhận trước, sinh sau: đọc thứ repo đã có trước khi đề xuất gì.                                                                                                                     |
| 3   | discovery            | P1     | G2, N9     | a, b, e    | máy chọn ba nguyên tắc theo loại sản phẩm rồi khai | sửa       | Nguyên tắc là gu của anh, nên hỏi là đúng; nhưng ca e không có ai đáp, và hôm nay tuyến không người chưa có đường lùi khai lại. **S3**                                             |
| 4   | reference            | P1, P2 | N9         | a, b       | không có; lựa chọn đi tiếp không có tham chiếu     | đóng băng | Ổ trống từ đầu; phích Mobbin đã đo rồi tạm đóng theo lời anh. Không làm K1 hay K2 tốt lên trực tiếp.                                                                               |
| 5   | direction            | P2     | G1, N9, N6 | a, b, e    | ba hướng dựng từ danh sách đóng của plugin         | giữ       | Là mẫu của N9: ba hướng trọn vẹn vẽ trên màn thật, anh chọn bằng mắt. Ca b nhận màu, chữ từ tệp .fig qua `bring-in`.                                                               |
| 6   | decision             | P1     | G2, N1, N9 | mọi ca     | khuyến nghị đứng đầu được nhận khi không ai đáp    | sửa       | Tờ quyết hôm nay chỉ có chữ (trái N9), và năm câu đầu của `init` khuyến nghị «giữ như hôm nay» (trái N1). Cần một trang chọn bằng hình, mỗi câu khó hoàn tác một thẻ. **S3**       |
| 7   | foundations          | P2     | G3         | mọi ca     | token của sàn                                      | giữ       | Không màu, cỡ, khoảng cách hay bo góc nào nằm ngoài stylesheet; cổng giữ.                                                                                                          |
| 8   | brand-assets         | P2, P4 | G3         | a, b, c, d | phông và bộ biểu tượng của sàn                     | sửa       | Còn hỏi licence ở bốn chỗ (phông, bộ biểu tượng không nêu licence, logo là tệp), trái phạm vi của đường hướng. Bỏ các câu ấy, giữ phần ghim nguồn. **S3**                          |
| 9   | components           | P4     | G3, N6, N5 | b, c, d, e | bộ khởi đầu của plugin                             | giữ       | Nấc thang ba bậc là đúng hình mẫu của N6: đồ ngoài vào qua sổ và cổng. Ca c phải đọc được thư viện linh kiện trong repo làm bậc đầu.                                               |
| 10  | interaction-patterns | P3     | G1, G3     | mọi ca     | trang hành vi của sàn                              | giữ       | Mỗi màn vẽ mọi trạng thái nó khai, ở bề rộng hẹp nhất và rộng nhất.                                                                                                                |
| 11  | content              | P3     | G1, N6     | mọi ca     | không có; lời do người dựng tự chọn rồi khai       | sửa       | Ổ trống. Phích ux-copy vừa được đo (quyết định 0161, phiên khác của anh đang làm); kết quả đo quyết phích ấy có vào ổ hay không, theo N6. **S2**                                   |
| 12  | screen-kinds         | P3     | G1, G2     | b, c, d    | khuôn sở hữu của plugin, một trang cho mỗi khuôn   | sửa       | Ổ trống và thiếu lớp «nguồn khuôn»: khung và loại màn chưa lấy được từ khuôn của registry hay màn đang chạy. Đây là chỗ hở lớn nhất cho tính nhất quán giữa các màn. **S1**        |
| 13  | screen-brief         | P5     | G3, N2     | mọi ca     | của plugin, không cần                              | sửa       | Tờ đề bài không đọc dòng phích đã chọn, nên người dựng không được nhắc thì không gọi skill đã chọn. **S2**                                                                         |
| 14  | screen-build         | P5, P6 | G1, G3, N2 | mọi ca     | của plugin, không cần                              | sửa       | Trang luật cũng không đọc dòng phích; và chưa dạy người dựng cách nêu đề xuất đổi luật (N8). **S2**, phần làn đề xuất ở **S4**                                                     |
| 15  | design-review        | P6     | G4, N4     | mọi ca     | của plugin, không cần                              | giữ       | Lời chê thành dòng sổ là việc của mục 22.3, đã trong kế hoạch.                                                                                                                     |
| 16  | accessibility-report | P6     | G3, N6     | mọi ca     | các lệnh kiểm tương phản và bàn phím của cổng      | sửa       | Ổ trống. Phích axe và accessibility-review vừa được đo (quyết định 0161); kết quả đo quyết phích nào vào ổ. **S2**                                                                 |
| 17  | handoff              | P7     | G4, N9     | mọi ca     | của plugin, không cần                              | sửa       | Cuốn sổ là trang bằng hình, hợp N9. Ghi chú phát hành nên ở lại trong repo thay vì chỉ là tài liệu đưa tay. **S4**                                                                 |
| 18  | cross-repo           | —      | —          | không ca   | —                                                  | đóng băng | Họ sản phẩm nhiều repo bị đóng băng theo phạm vi của đường hướng, tới khi K1 và K2 đạt ngưỡng ở một repo thật.                                                                     |
| 19  | upgrade-and-change   | P7     | G4, N5, N8 | d          | của plugin, không cần                              | sửa       | Lên đời phải giữ nguyên lời anh đã đáp (ca d). `change` chỉ chạy khi anh đã muốn đổi; chưa có làn cho người dựng nêu một luật đã lỗi thời. **S4**                                  |
| 20  | governance           | P7     | N3, N7     | mọi ca     | của plugin, không cần                              | sửa       | Sổ giới hạn vẫn cần, nhưng nó là thước phụ. Người dùng không nên thấy mã giới hạn (khoảng năm mươi mã in ra khi thiết lập); chỉ máy và người bảo trì đọc. **S3**                   |

Tổng: 6 giữ, 12 sửa, 2 đóng băng, 0 bỏ. Không bỏ năng lực nào: mỗi năng lực sửa vẫn có chỗ trong một trong bảy phần.

### Việc sửa, theo đề bài

| Đề bài | Năng lực                                                              | Mục gác lại «Lần dùng đầu» và đề xuất D nhận vào                          |
| ------ | --------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| S1     | 12 screen-kinds                                                       | —                                                                         |
| S2     | 11 content, 13 screen-brief, 14 screen-build, 16 accessibility-report | phích đã chọn mà vẫn phải nhắc tên                                        |
| S3     | 1 audit, 3 discovery, 6 decision, 8 brand-assets, 20 governance       | đích và lộ trình; không hỏi licence; câu kiểu quản trị; nhiều lượt commit |
| S4     | 14 screen-build (làn đề xuất), 17 handoff, 19 upgrade-and-change      | —                                                                         |

Mục 26.5 viết bốn đề bài từ bảng này và từ số đo mốc của 26.4. Một năng lực có thể còn đổi kết luận khi số đo mốc cho
thấy khác.

## Rà lại giai đoạn 24 và 25

| Giai đoạn                        | Phục vụ                                  | Kết luận                          | Vì sao                                                                                                                                                                      |
| -------------------------------- | ---------------------------------------- | --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 24 «Kênh lời đáp không giả được» | G3 (gián tiếp: lời đã quyết là lời thật) | giữ ở «later», quyết lại sau 26.6 | Không làm K1 hay K2 tốt lên trực tiếp. Lượt đo của giai đoạn 26 lấy lời chấm thẳng từ anh, không qua tác tử, nên không cần kênh này để đo đúng. Quyết lại theo số của 26.6. |
| 25 «Ngừng báo sai»               | N3, C2                                   | giữ ở «later», quyết lại sau 26.6 | Dòng báo sai là thước phụ theo đường hướng. Mục 25.3 (thử lại bước cài trình duyệt của CI) giữ điều kiện mở lại đã có: mở khi bước ấy làm đỏ CI hai lần liền trên một PR.   |

## Cách đáp

Một lời cho cả tờ: «Theo khuyến nghị», tức là giữ cả hai mươi kết luận và hai dòng của giai đoạn 24 và 25. Muốn đổi thì gõ
số và kết luận mới, ví dụ «Theo khuyến nghị, trừ 4 sửa» hay «18 bỏ». Máy sửa bảng theo lời anh, rồi mục 26.3 xong.

## Lời chủ repo

«Tiếp tục», ngày 2026-12-03, sau khi duyệt đường hướng bản 2: máy mở mục 26.3 trong khi đề bài 0025 còn chờ năm câu.

«Tôi duyệt theo khuyến nghị», ngày 2026-12-03, đáp câu «Anh muốn gạch bảng 26.3 ngay bây giờ («Theo khuyến nghị» hay đổi
dòng nào), hay đặt trần token trước?»: giữ cả hai mươi kết luận và hai dòng của giai đoạn 24 và 25. Mục 26.3 xong.
