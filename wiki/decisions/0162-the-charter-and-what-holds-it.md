---
type: decision
title: "Đường hướng của kho, và ba chỗ giữ nó"
links:
  - wiki/charter.md
  - wiki/specs/0001-design-system-for-claude-code.md
  - wiki/specs/0008-capabilities-sockets-and-plugs.md
  - wiki/specs/0014-outside-plugs-set-up-in-one-sitting.md
  - wiki/specs/0024-decide-and-declare-and-learn-from-verdicts.md
  - docs/charter/decision-sheet.md
  - docs/charter/three-repos.md
  - docs/trials/setup-journey-simulated.md
sources:
  - docs/charter/decision-sheet.md
  - docs/charter/design-assembly-draft.md
  - tools/charter.mjs
  - tools/charter_test.mjs
  - ontology/page-types.yaml
  - "chủ repo, 2026-12-02, gõ ở phiên: «Đúng ý tôi», đáp câu «Cách ghi ý định này đã đúng ý anh chưa?»"
  - "chủ repo, 2026-12-02, gõ ở phiên: «Theo khuyến nghị», đáp câu «Mười ba câu còn lại của tờ quyết: đáp theo khuyến nghị?»"
---

# 0162 Đường hướng của kho, và ba chỗ giữ nó

## Status

Accepted, 2026-12-02. Việc ngoài kế hoạch, theo lời chủ repo; thuộc nhóm gác lại «Lần dùng đầu» của giai đoạn 23, và lùi
mục 22.3. Đổi `ontology/page-types.yaml` (thêm kiểu trang `charter`): cần người soát.

## Context

Sau lần đầu thiết lập plugin trên một repo của mình, chủ repo nêu bốn điều lệch. Lượt mô phỏng
([bản ghi](../../docs/trials/setup-journey-simulated.md)) và lượt rà kiến trúc cho thấy một gốc chung: tỷ lệ quyết định có
lệnh kiểm, vốn là phương tiện, đã thành đích. Ba điều để nó xảy ra:

- Mục đích nằm rải ở đề bài 0001, câu `goal` của kế hoạch và 161 bản quyết định; không trang nào là điều trên hết.
- Không gì bắt một đề bài mới đối chiếu với nguyên tắc: đề bài 0014 đảo luật chọn phích của đề bài 0008 mà không ai thấy.
- Không thước nào đối trọng với thước đang được tối ưu.

Chủ repo muốn viết lại mục đích, mục tiêu, phạm vi, nguyên tắc và chỉ số, rạch rõ ranh giới ba kho, và lưu sao cho về sau
nó dẫn đường. Chủ repo cũng nêu ý định gốc bằng lời của mình: Claude Code được trao quyền tối đa để dựng và sửa màn,
nhưng tuân thủ điều đã thiết lập; và quy định cũng cần cập nhật.

## Decision

1. **Một trang đường hướng, [`wiki/charter.md`](../charter.md), bản 1.** Tám mục cố định: Purpose, Authority, Goals,
   Scope, Principles, Metrics, Boundaries, Amendments. Nó đứng trên kế hoạch, mọi đề bài và mọi quyết định của kho; chỗ
   nào trang dưới nói khác thì nó thắng. Chỉ lời chủ repo đổi được nó; mỗi lần đổi là một bản mới ở mục Amendments, không
   nối thêm vào thân trang.
2. **Mười sáu câu của [tờ quyết](../../docs/charter/decision-sheet.md), mọi câu nhận phương án `a`.** Những câu thay một
   luật đã có:
   - câu 3: gu học được; thay câu «không chấm theme, ý định và lời» của đề bài 0001;
   - câu 4: chỉ số chính là M4 và M2 của tờ điểm; determinism rate của đề bài 0001 xuống làm thước phụ;
   - câu 5: phích ngoài ghép theo nấc thang; thay luật «chỉ khuyến nghị khi thắng» của đề bài 0014;
   - câu 6: bất biến «mọi lựa chọn trỏ về một dòng sổ» nới thành «hoặc nằm trong danh sách đã khai»;
   - câu 7 và 8: họ sản phẩm nhiều repo, logo và biểu tượng vẽ lúc dựng đóng băng tới khi K1 và K2 đạt ngưỡng ở một repo
     thật;
   - câu 9: plugin không hỏi licence ở đâu cả;
   - câu 15: Claude Code muốn vượt một điều đã quyết thì dựng bản tuân thủ trước, rồi nêu đề xuất đổi luật.
3. **Ba chỗ giữ nó** (câu 14):
   - `CLAUDE.md` nạp `wiki/charter.md`, nên mọi phiên đều đọc; `AGENTS.md` thêm một bước: việc trái một nguyên tắc thì
     dừng và nói.
   - Đề bài viết sau đường hướng, từ số 0025, có mục «Charter fit» nêu mục tiêu và nguyên tắc nó phục vụ, bằng mã.
   - Giai đoạn thêm vào kế hoạch sau đường hướng, từ số 26, có khoá `serves` nêu mục tiêu nó phục vụ.
   - `make charter-check` (trong `make check`) giữ hai điều sau: `tools/charter.mjs`, bài kiểm `tools/charter_test.mjs`.
     Đề bài và giai đoạn có từ trước được để yên.
4. **Đường hướng chung ba kho** ở [docs/charter/three-repos.md](../../docs/charter/three-repos.md), bản 1. Theo câu 13 nó
   thuộc về Repo Standards; kho này chỉ soạn, và giữ một bản để đọc cho tới khi phiên của kho ấy ghi.

## Consequences

- Các luật bị thay ở mục 2 **chưa đổi trong mã**. Plugin hôm nay vẫn hỏi licence, vẫn khuyến nghị theo luật của 0014, vẫn
  hỏi năm câu «giữ nguyên», và chưa có làn đề xuất. Mỗi điều là một việc phải có đề bài riêng, đối chiếu với đường hướng;
  các dòng gác lại của nhóm «Lần dùng đầu» và đề xuất D1 đến D7 là chỗ bắt đầu.
- Phép kiểm chỉ giữ rằng điều phù hợp **được nói ra** và mã nó nêu có trong đường hướng. Phù hợp thật hay không vẫn là
  người đọc.
- Ngưỡng của từng chỉ số không nằm ở đường hướng: chủ repo chốt ở tờ điểm (mục 22.4). K3 và C4 chưa có định nghĩa ở tờ
  điểm.
- Việc ở hai kho kia là lời đề nghị, chờ lời chủ repo ở từng kho: delivery-loop nhận «thay đổi do lệnh thiết lập ghi» là
  một loại thay đổi (câu 10); Repo Standards ghi đường hướng chung và giữ luật licence của gói (câu 9, 13).
- Câu `goal` của `docs/plan/plan.json` không đổi: nó là điều kiện đi kèm bốn mục tiêu. Các giai đoạn 22 tới 25 có từ
  trước, không mang khoá `serves`.
- Trang đường hướng được nạp vào mọi phiên, nên độ dài của nó là chi phí của mọi phiên: hôm nay 151 dòng, quá mức 120 đã tự đặt.
