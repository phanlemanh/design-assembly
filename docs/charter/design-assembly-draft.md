# Đường hướng của design-assembly — bản nháp 1

**Đã thành [`wiki/charter.md`](../../wiki/charter.md), bản 1.** Trang này giữ lại vì nó ghi nguồn của từng câu. Soạn ngày 2026-12-02, theo lời chủ repo «Soạn bản nháp». Đây là tầng 1: nó đứng dưới
[đường hướng chung ba kho](three-repos.md) và trên kế hoạch, đề bài, quyết định của kho này. Khi được duyệt, nó
thành `wiki/charter.md`, và mục «Intent» của đề bài 0001 cùng câu `goal` của `docs/plan/plan.json` trỏ về nó.

Mỗi dòng ghi nguồn trong ngoặc vuông. `[mới]` là đề xuất của bản nháp. `[câu N]` chờ lời chủ repo ở
[tờ quyết](decision-sheet.md). «Lời 12-02» là lời chủ repo ngày 2026-12-02 gõ ở phiên điều phối.

## Purpose

Trao cho Claude Code quyền tối đa để dựng và sửa màn của một repo, trong khuôn khổ những quyết định thiết kế đã chốt, và
giữ cho những quyết định ấy tốt lên theo thời gian. Người quyết thiết kế chỉ xuất hiện ở quyết định thật sự là của mình.
[lời 12-02, lần hai «trao quyền tối đa … nhưng phải tuân thủ các quyết định đã được thiết lập trước»; 0001; câu 1]

**Vì sao.** Hệ thiết kế là phương tiện, không là đích. Đích cuối là trải nghiệm nhất quán cho người dùng của sản phẩm và
một thương hiệu đồng nhất, dựa trên thông lệ tốt nhất. Dựng một ứng dụng là đưa ra rất nhiều quyết định; hệ thiết kế là
những quyết định đã đưa ra một lần để không phải đưa ra lại ở từng màn. Và nó sống: quy định cũng phải được cập nhật thì
mới giữ được hiệu quả. [lời 12-02, lần hai]

Plugin phục vụ hai bên: chủ repo, người quyết thiết kế; và Claude Code, người dựng. delivery-loop đọc sổ của nó.
[ranh giới ba kho]

## Authority

Claude Code đứng ở một trong ba vùng, và mỗi vùng có một luật. [mới, từ lời 12-02 lần hai; 0024; câu 15]

| Vùng                        | Claude Code làm gì                                                                                        | Chủ repo xuất hiện                   |
| --------------------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| Đã quyết                    | Tuân thủ tuyệt đối, kể cả khi thấy cách hay hơn                                                           | Không                                |
| Chưa quyết                  | Tự do: chọn theo nguyên tắc của repo và thông lệ tốt nhất, rồi khai                                       | Chỉ ở lời chấm                       |
| Muốn vượt một điều đã quyết | Dựng bản tuân thủ trước. Rồi nêu đề xuất đổi luật: lý do, phạm vi nó chạm, và bản dựng thử để cạnh khi rẻ | Quyết một lần, trên thẻ ở cổng đã có |

- Đột phá đi qua **đề xuất**, không đi qua lệch lặng lẽ. Bản tuân thủ luôn có, nên chủ repo không bao giờ bị ép nhận.
- Đề xuất được nhận thì luật đổi cho mọi màn, không riêng màn vừa dựng. Bị bác thì lời bác thành dòng sổ, để không ai đề
  xuất lại điều ấy.
- Hai ngoại lệ hỏi trước, như N1: điều khó hoàn tác, và hai nguồn đã quyết mâu thuẫn.

## Goals

| Mã  | Mục tiêu                                                                          | Chỉ số | Nguồn                      |
| --- | --------------------------------------------------------------------------------- | ------ | -------------------------- |
| G1  | Màn dựng ra được chủ repo nhận ngay                                               | K2     | lời 12-02; 0024            |
| G2  | Chủ repo chỉ xuất hiện ở quyết định thật là của mình                              | K1, C4 | lời 12-02; tổng quan §1    |
| G3  | Điều hệ thiết kế đã quyết được tuân thủ tuyệt đối                                 | C1, C2 | lời 12-02; 0006            |
| G4  | Hệ thiết kế tốt lên theo thời gian: luật lỗi thời được đổi, lời chê không lặp lại | K3     | lời 12-02, lần hai; câu 16 |

Điều kiện đi kèm cả bốn: repo nào cũng cài được, ở giai đoạn nào cũng dùng được, và plugin chạy được một mình.
[`plan.json`, câu `goal`; 0008]

## Scope

**Làm:**

1. Giữ sự thật đứng yên về thứ người dùng nhìn thấy: quyết định thiết kế, token, linh kiện, trạng thái, khuôn màn.
   [ranh giới ba kho; 0005]
2. Đưa điều đã quyết tới tay Claude Code lúc dựng: trang luật và đề bài dựng màn. [0001; quyết định 0015]
3. Giữ bằng cổng những điều kiểm được bằng lệnh. [0001; 0005]
4. Học gu của chủ repo từ lời chấm. [0024; câu 3]
5. Thiết lập trên repo mới, nhận hệ repo đã có, lên đời. [0007]

**Không làm:**

- Chấm từng vòng tính năng, nghiên cứu người dùng, bản thử bấm được: của delivery-loop. [ranh giới ba kho; 0008]
- Giữ mô hình nghiệp vụ, vai, quyền: của Repo Standards. [ranh giới ba kho]
- Hỏi người dùng về licence. [lời 12-02; câu 9]
- Viết lại một công cụ thiết kế ngoài đã đạt ổ cắm. [0008]
- Cộng đồng và hỗ trợ người dùng hệ; token cho nền ngoài web. [0008]

**Đóng băng, mở lại khi K1 và K2 đạt ở một repo thật** [mới; câu 7, câu 8]:

- Họ sản phẩm nhiều repo (các lệnh `core`). Phần đã dựng giữ nguyên, không thêm.
- Logo và biểu tượng vẽ lúc dựng.

## Principles

Mỗi nguyên tắc có một câu «hơn», một câu hỏi thử, và một lần đã vi phạm.

**N1. Người quyết, máy kiểm.** Tự chọn rồi khai hơn hỏi trước. Chỉ hỏi trước điều khó hoàn tác, hay khi hai nguồn đã
quyết mâu thuẫn. [setup «Phép thử»; 0024; lời 12-02]

- Thử: ở chỗ này người quyết hay kiểm? Câu hỏi này có khuyến nghị «giữ như hôm nay» không?
- Đã vi phạm: năm câu đầu của `init` đều khuyến nghị giữ nguyên; câu hỏi licence của phông.

**N2. Điều đã quyết thì tuân thủ tuyệt đối.** Sổ thắng mặc định của mọi công cụ, và một quyết định chỉ được coi là giữ
khi nó tới tay người dựng. [0006; 0014 «sổ thắng»; lời 12-02]

- Thử: Claude Code lúc dựng có đọc được quyết định này không, ở trang luật hay đề bài dựng màn?
- Đã vi phạm: phích đã chọn nằm trong sổ mà trang luật không đọc.

**N8. Đổi luật hơn lách luật.** Một quyết định đi kèm điều nó phục vụ. Khi điều ấy không còn đúng, hay có cách tốt hơn,
Claude Code nêu đề xuất đổi; chủ repo quyết; luật đổi một lần cho mọi màn. Tuân thủ là với luật đang có, không là với
luật mãi mãi. [mới, từ lời 12-02 lần hai «quy định hay design system cũng cần cập nhật»; câu 15]

- Thử: tôi đang lệch khỏi một quyết định, hay đang đề xuất đổi nó? Dòng sổ này có nói nó phục vụ điều gì không?
- Đã vi phạm: chưa có làn nào cho người dựng nêu một quyết định đã lỗi thời; `change --to` chỉ chạy khi chủ repo đã
  muốn đổi, và trang luật chỉ dạy cách hỏi, không dạy cách đề xuất.

**N3. Lệnh kiểm là phương tiện, không là đích.** Kết quả chủ repo nhận hơn tỷ lệ quyết định có lệnh kiểm. Điều kiểm
được bằng lệnh thì cổng giữ, và lệnh ấy từng đỏ. Điều không kiểm được thì khai và học; không loại nó, không đẩy nó cho
người. [0001 giữ phần «từng đỏ»; mới ở phần còn lại; câu 4]

- Thử: việc này làm K1 hay K2 tốt lên, hay chỉ làm tăng số dòng có lệnh kiểm?
- Đã vi phạm: skill ngoài thấy năm trên năm chỗ phạm về chữ mà vẫn thua vì «không kiểm được bằng lệnh».

**N4. Gu học được.** Lời chê của chủ repo thành một dòng sổ ở mức repo mà mọi bản dựng sau phải theo. [0024; trái 0001
«không chấm theme, ý định, lời»; câu 3]

- Thử: lời chê này đã thành dòng sổ chưa, hay lần dựng sau sẽ lặp lại?
- Đã vi phạm: lời «detail sheet hiện bên phải» ở lượt đo hai chưa vào sổ nào.

**N5. Nhận trước, sinh sau.** Giữ nguyên thứ repo đã có hơn sinh thứ mới; không ghi đè giá trị của repo trừ khi người
bảo thay. [0007]

- Thử: repo đã có giá trị này chưa? Chưa thấy vi phạm.

**N6. Cắm trước, tự làm sau.** Đồ ngoài đạt ổ cắm thì ghép vào hơn tự viết lại; plugin chỉ tự làm khi đo được là tốt
hơn. [0008, khuyến nghị 3; trái 0014; câu 5]

- Thử: ổ này trống hay yếu, và có đồ ngoài nào bù được không?
- Đã vi phạm: mười lăm lần đo, phích ngoài thắng một; ổ trống thắng một skill bắt được lỗi.

**N7. Một ngồi, một thay đổi.** Thiết lập là một lệnh, một tờ duyệt, một commit. Đầu ra cho người dùng chỉ nói điều
người dùng cần biết để quyết. [0019, tên đề bài; mới ở phần còn lại; câu 10]

- Thử: người dùng mới biết đích, số câu và số lần duyệt trước khi bắt đầu chưa?
- Đã vi phạm: khoảng hai mươi câu, hai tới ba lượt chạy lại, khoảng năm mươi mã giới hạn in cho người.

Giữ nguyên, không nhắc lại ở đây: từ vựng chuẩn của ngành (0004); mỗi luật một chỗ (`AGENTS.md`); bậc thang thay người
(đường hướng chung).

**N9. Cố vấn dẫn, chủ repo chọn bằng mắt.** Khi chủ repo phải quyết, Claude Code dẫn như một cố vấn hàng đầu: đóng
khung vấn đề, đưa hai hay ba phương án trọn vẹn, khuyến nghị đứng đầu kèm lý do và khi nào nó sai. Chủ repo chọn trên
hình hay bản bấm được của chính repo, không trên mã màu, tên nấc hay đoạn chữ dài. Chọn là xác nhận. [0019 «chọn bằng
mắt, giữ bằng máy», lời 11-12 «một cố vấn hàng đầu dẫn qua từng hạng mục bằng thị giác»; 0065 hướng đi trọn vẹn trước
giá trị rời; đề bài 0004 «chuẩn của một studio», lời 11-15; lời 12-03 về các nguyên tắc UX thống nhất lúc đầu]

- Thử: chủ repo có chọn được chỉ bằng cách nhìn không? Phương án có khuyến nghị, lý do và khi nào nó sai không?
- Đã vi phạm: hỏi màu bằng mã hex trước quyết định 0019; câu hỏi của `init` và tờ quyết hôm nay chỉ có chữ.

## Metrics

Định nghĩa và ngưỡng nằm ở `docs/scoreboard/`; chủ repo chốt từng ngưỡng (mục 22.4). Trang này chỉ nói số nào dẫn đường.

| Mã  | Chỉ số                                                  | Loại  | Tối ưu sai thì trông thế nào       | Đối trọng           |
| --- | ------------------------------------------------------- | ----- | ---------------------------------- | ------------------- |
| K1  | Lời chủ repo phải nói cho một màn (M4)                  | chính | Máy tự quyết liều để khỏi hỏi      | K2, C1              |
| K2  | Màn được nhận ngay (M2)                                 | chính | Hỏi thật nhiều trước khi dựng      | K1                  |
| K3  | Đề xuất đổi luật: số nêu, số được nhận; lời chê lặp lại | chính | Đề xuất thật nhiều để có số        | K1, tỷ lệ được nhận |
| C1  | Độ lệch so với điều đã quyết                            | chặn  | Quyết ít đi để không có gì mà lệch | K2                  |
| C2  | Lỗi lọt qua cổng                                        | chặn  | Không ghi lỗi lọt                  | K2                  |
| C3  | Token và thời gian đến gộp trên mỗi màn                 | chặn  | Bỏ bước soát                       | C1, C2              |
| C4  | Thiết lập: số câu, số lượt chạy lại, số commit          | chặn  | Dời câu hỏi sang lúc dựng màn      | K1                  |

K3 là thước mới [mới; câu 16]: chưa có số nào, vì chưa có làn đề xuất. Mỗi đề xuất tốn một lần chủ repo xuất hiện, nên
nó được gom lên thẻ ở cổng đã có và tính vào K1.

C4 là thước mới [mới]: hôm nay khoảng 19 tới 20 câu, 2 tới 3 lượt chạy lại
([bản ghi](../trials/setup-journey-simulated.md)).

**Thước phụ, không tối ưu riêng** [mới; câu 4]: tỷ lệ quyết định có lệnh kiểm (determinism rate), số bậc đạt, số dòng
giới hạn đóng. Chúng giải thích vì sao K và C đổi; chúng không là lý do để làm một việc.

## Boundaries

- **Giữ:** `design/` của repo (sổ quyết định, token, linh kiện, trạng thái, màn, khuôn), trang luật, bản công cụ của
  cổng. Chỉ plugin ghi các dòng nó giữ; dòng của người khác giữ nguyên từng byte. [0006]
- **Đọc:** mô hình nghiệp vụ của Repo Standards (`ontology/`). [ranh giới ba kho]
- **Được đọc bởi:** delivery-loop (sổ màn, token, sổ linh kiện); Repo Standards gọi sau khi đặt nền, và chỉ xem sổ có
  mặt cùng dấu bản công cụ. [ranh giới ba kho; 0013]
- **Chỗ giáp còn mờ:** bốn chỗ ở đường hướng chung. [câu 9 tới 12]

## Amendments

- Bản nháp 1, 2026-12-02. Chưa duyệt.
- 2026-12-02: chủ repo xác nhận cách ghi ý định, «Đúng ý tôi», đáp câu «Cách ghi ý định này đã đúng ý anh chưa?»: câu
  mục đích, đoạn «Vì sao», mục «Authority» (ba vùng, làn đề xuất), N8, G4 và K3. Mười ba câu khác của tờ quyết còn chờ,
  nên cả trang vẫn là bản nháp.
- 2026-12-03: chủ repo hỏi có nên thêm các nguyên tắc UX thống nhất lúc đầu (Claude là cố vấn hàng đầu dẫn dắt;
  Claude đề xuất, người dùng chọn; chọn bằng hình hay bản bấm được), rồi đáp «Soạn bản 2» cho câu «Soạn bản 2 của
  đường hướng có thêm N9 để anh duyệt?». N9 thêm vào đây cùng nguồn của nó.
- 2026-12-03: chủ repo «Duyệt bản 2», ngày 2026-12-03, đáp câu «Duyệt đường hướng bản 2 với N9 như đã soạn?». Bản 2 của wiki/charter.md có hiệu lực.
