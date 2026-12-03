---
type: charter
title: Đường hướng của design-assembly
links:
  - wiki/decisions/0162-the-charter-and-what-holds-it.md
  - wiki/specs/0001-design-system-for-claude-code.md
  - wiki/specs/0024-decide-and-declare-and-learn-from-verdicts.md
  - docs/charter/three-repos.md
sources:
  - docs/charter/design-assembly-draft.md
  - docs/charter/decision-sheet.md
  - "chủ repo, 2026-12-02: «Đúng ý tôi» (câu 1, 15, 16) và «Theo khuyến nghị» (mười ba câu còn lại)"
  - "chủ repo, 2026-12-03: «Soạn bản 2», đáp câu «Soạn bản 2 của đường hướng có thêm N9 để anh duyệt?»"
  - "chủ repo, 2026-12-03: «Duyệt bản 2», ngày 2026-12-03, đáp câu «Duyệt đường hướng bản 2 với N9 như đã soạn?»"
  - wiki/decisions/0019-show-then-ask.md
  - wiki/decisions/0065-new-shows-whole-directions-before-any-single-value.md
---

# Đường hướng của design-assembly

Bản 2, chủ repo duyệt ngày 2026-12-03 (bản 1 ngày 2026-12-02). Trang này đứng dưới [đường hướng chung ba kho](../docs/charter/three-repos.md)
và trên kế hoạch, mọi đề bài, mọi quyết định của kho này: chỗ nào trang dưới nói khác thì trang này thắng. Chỉ lời chủ
repo đổi được nó, và mỗi lần đổi là một bản mới ở mục cuối. Từng câu lấy từ nguồn nào:
[bản nháp có ghi nguồn](../docs/charter/design-assembly-draft.md).

## Purpose

Trao cho Claude Code quyền tối đa để dựng và sửa màn của một repo, trong khuôn khổ những quyết định thiết kế đã chốt, và
giữ cho những quyết định ấy tốt lên theo thời gian. Người quyết thiết kế chỉ xuất hiện ở quyết định thật sự là của mình.

Hệ thiết kế là phương tiện, không là đích. Đích cuối là trải nghiệm nhất quán cho người dùng của sản phẩm và một thương
hiệu đồng nhất, dựa trên thông lệ tốt nhất. Hệ thiết kế là những quyết định đã đưa ra một lần để không phải đưa ra lại ở
từng màn. Nó sống: quy định cũng phải được cập nhật thì mới giữ được hiệu quả.

## Authority

| Vùng                        | Claude Code làm gì                                                                                        | Chủ repo xuất hiện                   |
| --------------------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| Đã quyết                    | Tuân thủ tuyệt đối, kể cả khi thấy cách hay hơn                                                           | Không                                |
| Chưa quyết                  | Tự do: chọn theo nguyên tắc của repo và thông lệ tốt nhất, rồi khai                                       | Chỉ ở lời chấm                       |
| Muốn vượt một điều đã quyết | Dựng bản tuân thủ trước. Rồi nêu đề xuất đổi luật: lý do, phạm vi nó chạm, và bản dựng thử để cạnh khi rẻ | Quyết một lần, trên thẻ ở cổng đã có |

- Đột phá đi qua đề xuất, không đi qua lệch lặng lẽ. Bản tuân thủ luôn có, nên chủ repo không bao giờ bị ép nhận.
- Đề xuất được nhận thì luật đổi cho mọi màn. Bị bác thì lời bác thành dòng sổ, để không ai đề xuất lại điều ấy.
- Hỏi trước chỉ ở hai chỗ: điều khó hoàn tác, và hai nguồn đã quyết mâu thuẫn.
- N1 nói khi nào chủ repo xuất hiện; N9 nói chủ repo được gặp ra sao khi xuất hiện. Điều máy tự chọn rồi khai cũng
  là một đề xuất chủ repo gạch được.

## Goals

| Mã  | Mục tiêu                                                                          | Chỉ số |
| --- | --------------------------------------------------------------------------------- | ------ |
| G1  | Màn dựng ra được chủ repo nhận ngay                                               | K2     |
| G2  | Chủ repo chỉ xuất hiện ở quyết định thật là của mình                              | K1, C4 |
| G3  | Điều hệ thiết kế đã quyết được tuân thủ tuyệt đối                                 | C1, C2 |
| G4  | Hệ thiết kế tốt lên theo thời gian: luật lỗi thời được đổi, lời chê không lặp lại | K3     |

Điều kiện đi kèm cả bốn: repo nào cũng cài được, ở giai đoạn nào cũng dùng được, và plugin chạy được một mình.

## Scope

**Làm:** giữ sự thật đứng yên về thứ người dùng nhìn thấy (quyết định thiết kế, token, linh kiện, trạng thái, khuôn màn);
đưa điều đã quyết tới tay Claude Code lúc dựng (trang luật, đề bài dựng màn); giữ bằng cổng điều kiểm được bằng lệnh; học
gu của chủ repo từ lời chấm; thiết lập trên repo mới, nhận hệ repo đã có, lên đời.

**Không làm:**

- Chấm từng vòng tính năng, nghiên cứu người dùng, bản thử bấm được: của delivery-loop.
- Giữ mô hình nghiệp vụ, vai, quyền, luật phụ thuộc: của Repo Standards.
- Hỏi người dùng về licence, ở bất kỳ đâu.
- Viết lại một công cụ thiết kế ngoài đã đạt ổ cắm.
- Cộng đồng và hỗ trợ người dùng hệ; token cho nền ngoài web.

**Đóng băng, mở lại khi K1 và K2 đạt ngưỡng ở một repo thật:** họ sản phẩm nhiều repo (các lệnh `core`), logo và biểu
tượng vẽ lúc dựng. Phần đã dựng giữ nguyên và vẫn chạy; không thêm.

## Principles

**N1. Người quyết, máy kiểm.** Tự chọn rồi khai hơn hỏi trước.

- Thử: ở chỗ này người quyết hay kiểm? Câu hỏi này có khuyến nghị «giữ như hôm nay» không?
- Đã vi phạm: năm câu đầu của `init` đều khuyến nghị giữ nguyên; câu hỏi licence của phông.

**N2. Điều đã quyết thì tuân thủ tuyệt đối.** Sổ thắng mặc định của mọi công cụ, và một quyết định chỉ được coi là giữ
khi nó tới tay người dựng.

- Thử: Claude Code lúc dựng có đọc được quyết định này không, ở trang luật hay đề bài dựng màn?
- Đã vi phạm: phích đã chọn nằm trong sổ mà trang luật không đọc.

**N3. Lệnh kiểm là phương tiện, không là đích.** Kết quả chủ repo nhận hơn tỷ lệ quyết định có lệnh kiểm. Điều kiểm được
bằng lệnh thì cổng giữ, và lệnh ấy từng đỏ. Điều không kiểm được thì khai và học; không loại nó, không đẩy nó cho người.

- Thử: việc này làm K1 hay K2 tốt lên, hay chỉ làm tăng số dòng có lệnh kiểm?
- Đã vi phạm: skill ngoài thấy năm trên năm chỗ phạm về chữ mà vẫn thua vì «không kiểm được bằng lệnh».

**N4. Gu học được.** Lời chê của chủ repo thành một dòng sổ ở mức repo mà mọi bản dựng sau phải theo. Thay câu «không
chấm theme, ý định và lời» của đề bài 0001.

- Thử: lời chê này đã thành dòng sổ chưa, hay lần dựng sau sẽ lặp lại?
- Đã vi phạm: lời «detail sheet hiện bên phải» ở lượt đo hai chưa vào sổ nào.

**N5. Nhận trước, sinh sau.** Giữ nguyên thứ repo đã có hơn sinh thứ mới; không ghi đè giá trị của repo trừ khi người
bảo thay.

- Thử: repo đã có giá trị này chưa?

**N6. Ghép trước, tự làm sau.** Đồ ngoài không thi với plugin: nó làm mắt hay người soạn, plugin giữ bằng sổ và cổng,
như nấc thang của ổ linh kiện. Plugin chỉ tự làm khi đo được là tốt hơn. Thay luật «chỉ khuyến nghị khi thắng» của đề
bài 0014.

- Thử: ổ này trống hay yếu, và có đồ ngoài nào bù được không?
- Đã vi phạm: mười lăm lần đo, phích ngoài thắng một; ổ trống thắng một skill bắt được lỗi.

**N7. Một ngồi, một thay đổi.** Thiết lập là một lệnh, một tờ duyệt, một nhánh, một commit, một vòng nghiệm thu ở cuối.
Đầu ra cho người dùng chỉ nói điều người dùng cần biết để quyết.

- Thử: người dùng mới biết đích, số câu và số lần duyệt trước khi bắt đầu chưa?
- Đã vi phạm: khoảng hai mươi câu, hai tới ba lượt chạy lại, khoảng năm mươi mã giới hạn in cho người.

**N8. Đổi luật hơn lách luật.** Một quyết định đi kèm điều nó phục vụ. Khi điều ấy không còn đúng, hay có cách tốt hơn,
Claude Code nêu đề xuất đổi; chủ repo quyết; luật đổi một lần cho mọi màn.

- Thử: tôi đang lệch khỏi một quyết định, hay đang đề xuất đổi nó? Dòng sổ này có nói nó phục vụ điều gì không?
- Đã vi phạm: chưa có làn nào cho người dựng nêu một quyết định đã lỗi thời.

**N9. Cố vấn dẫn, chủ repo chọn bằng mắt.** Khi chủ repo phải quyết, Claude Code dẫn như một cố vấn hàng đầu: đóng
khung vấn đề, đưa hai hay ba phương án trọn vẹn, khuyến nghị đứng đầu kèm lý do và khi nào nó sai. Chủ repo chọn trên
hình hay bản bấm được của chính repo, không trên mã màu, tên nấc hay đoạn chữ dài. Chọn là xác nhận. Thay chỗ trống về
cách gặp chủ repo của bản 1; lấy lại hướng của quyết định 0019 và 0065 và chuẩn studio của đề bài 0004.

- Thử: chủ repo có chọn được chỉ bằng cách nhìn không? Phương án có khuyến nghị, lý do và khi nào nó sai không?
- Đã vi phạm: hỏi màu bằng mã hex trước quyết định 0019; câu hỏi của `init` và tờ quyết hôm nay chỉ có chữ.

## Metrics

Định nghĩa và ngưỡng nằm ở `docs/scoreboard/`; chủ repo chốt từng ngưỡng. Trang này chỉ nói số nào dẫn đường.

| Mã  | Chỉ số                                                  | Loại  | Tối ưu sai thì trông thế nào       | Đối trọng           |
| --- | ------------------------------------------------------- | ----- | ---------------------------------- | ------------------- |
| K1  | Lời chủ repo phải nói cho một màn (M4)                  | chính | Máy tự quyết liều để khỏi hỏi      | K2, C1              |
| K2  | Màn được nhận ngay (M2)                                 | chính | Hỏi thật nhiều trước khi dựng      | K1                  |
| K3  | Đề xuất đổi luật: số nêu, số được nhận; lời chê lặp lại | chính | Đề xuất thật nhiều để có số        | K1, tỷ lệ được nhận |
| C1  | Độ lệch so với điều đã quyết                            | chặn  | Quyết ít đi để không có gì mà lệch | K2                  |
| C2  | Lỗi lọt qua cổng                                        | chặn  | Không ghi lỗi lọt                  | K2                  |
| C3  | Token và thời gian đến gộp trên mỗi màn                 | chặn  | Bỏ bước soát                       | C1, C2              |
| C4  | Thiết lập: số câu, số lượt chạy lại, số commit          | chặn  | Dời câu hỏi sang lúc dựng màn      | K1                  |

**Thước phụ, không tối ưu riêng:** tỷ lệ quyết định có lệnh kiểm (determinism rate), số bậc đạt, số dòng giới hạn đóng.
Chúng giải thích vì sao K và C đổi; chúng không là lý do để làm một việc.

## Boundaries

- **Giữ:** `design/` của repo, trang luật, bản công cụ của cổng. Chỉ plugin ghi các dòng nó giữ; dòng của người khác giữ
  nguyên từng byte.
- **Đọc:** mô hình nghiệp vụ của Repo Standards (`ontology/`).
- **Được đọc bởi:** delivery-loop (sổ màn, token, sổ linh kiện); Repo Standards gọi sau khi đặt nền, và chỉ xem sổ có mặt
  cùng dấu bản công cụ.
- **Sàn thiết kế** tạm ở Repo Standards. `design-pass` là việc của delivery-loop; `ux-ui-craft` là một phích ngoài ở ổ
  «dựng màn».

## Amendments

- Bản 1, 2026-12-02. Chủ repo: «Đúng ý tôi» và «Theo khuyến nghị», trên [tờ quyết](../docs/charter/decision-sheet.md)
  mười sáu câu, mọi câu nhận phương án `a`. Bản quyết định
  [0162](decisions/0162-the-charter-and-what-holds-it.md).
- Bản 2, 2026-12-03. Chủ repo: «Duyệt bản 2», ngày 2026-12-03, đáp câu «Duyệt đường hướng bản 2 với N9 như đã soạn?». Thêm N9 và một dòng ở mục Authority, theo lời chủ repo về các nguyên tắc
  UX thống nhất lúc đầu; không bỏ gì của bản 1. Bản quyết định
  [0164](decisions/0164-charter-v2-the-advisor-leads-the-owner-chooses-by-sight.md).
