# Tờ bảng ca của giai đoạn 26

Máy soạn ngày 2026-12-03 cho mục 26.1, theo quyết định
[0163](../../wiki/decisions/0163-stage-26-review-against-the-charter.md). Máy khai, anh gạch được (nguyên tắc N1 của
[đường hướng](../../wiki/charter.md)). Bộ ca dạng dữ liệu nằm ở
[docs/scoreboard/cases/v1.json](../scoreboard/cases/v1.json). `make cases-check` giữ hình của nó và đếm phần đã phủ.

## Năm ca

| Ca  | Repo                            | Tuyến   | Nền         | Linh kiện           | Khung và khuôn     | Người dựng    | Người quyết |
| --- | ------------------------------- | ------- | ----------- | ------------------- | ------------------ | ------------- | ----------- |
| a   | Repo bỏ đi                      | new     | sàn         | sàn                 | không có           | Claude Code   | chủ repo    |
| b   | Repo bỏ đi                      | new     | tệp .fig    | registry            | khuôn của registry | Claude Code   | chủ repo    |
| c   | **CRM** (`crm-onehub`), chỉ đọc | adopt   | mã sẵn có   | thư viện trong repo | mã sẵn có          | delivery-loop | chủ repo    |
| d   | **Inventory**, chỉ đọc          | upgrade | sổ (0.76.0) | registry            | sổ                 | delivery-loop | chủ repo    |
| e   | Repo bỏ đi                      | starter | sàn         | registry công khai  | không có           | Claude Code   | không ai    |

Mỗi ca thử một điều:

- **a.** Plugin chạy một mình, không nguồn ngoài. Mọi phần của «Bản design system» phải có đường lùi.
- **b.** Lớp «nguồn khuôn» mà plugin chưa có: khung ứng dụng và loại màn lấy từ khuôn của registry, quyết một lần ở mức
  repo.
- **c.** Nhận một repo lớn đang chạy. Sổ được đọc ra từ mã và thư viện linh kiện nội bộ, không bắt đầu lại.
- **d.** Lên đời qua gần bốn mươi bản. Sổ cũ giữ nguyên lời anh đã đáp, và luật mới tới được tay delivery-loop.
- **e.** Không ai đáp câu nào. Plugin tự quyết theo mặc định và khai lại, kể cả việc ghép một nguồn linh kiện ngoài.

## Điều máy đã đọc ở hai repo thật

Chỉ đọc, không ghi, không commit.

- **CRM**, commit `074c10a` ngày 2026-11-25:
  - monorepo dùng bun và turbo; `apps/app` chạy Next 16.3, có 71 tệp `page.tsx`;
  - `packages/ui` là thư viện shadcn kiểu radix-nova, 127 linh kiện, có registry `@reui`;
  - thư mục `design/` chỉ có `patterns/`, chưa có sổ nào của plugin, nên tuyến là adopt;
  - delivery-loop đã cài.
- **Inventory**, commit `6038c5d` ngày 2026-11-30:
  - Next 16.4, dùng Base UI; shadcn kiểu base-nova với registry `@reui`, 28 linh kiện, 9 tệp `page.tsx`;
  - sổ của plugin ở bản 0.76.0 (`design/tool-stamp.json`), nên tuyến là upgrade;
  - delivery-loop đã cài.

Mỗi ca chạy trên bản sao ở `~/dev/workbench-26-<ca>`, vì người dựng chạy không người chỉ nạp `CLAUDE.md` của bản sao
trong một thư mục tin cậy. Với hai repo thật, bản sao làm bằng `git clone --local`, không đẩy và không mở PR. Ứng dụng
không cho máy xoá thư mục dưới `~/dev`, nên khi lượt đo xong, máy đưa anh lệnh xoá các bản sao.

## Chỗ máy đã tự chọn và khai

1. **Ca b do Claude Code dựng**, không do delivery-loop. Vì thế delivery-loop chỉ dựng ở repo thật, còn Claude Code chỉ
   dựng ở repo bỏ đi.
2. **Ca e dùng phần miễn phí của registry `@reui`**, không cần tài khoản. Lý do: tăng phần phủ và thử việc máy tự ghép một
   nguồn ngoài khi không ai đáp.
3. **Trục «người quyết» chỉ có «không ai» ở tuyến starter.** Hôm nay plugin chỉ cho tuyến ấy chạy không người.
4. **Sáu trục và các giá trị của chúng** nằm ở `tools/cases.mjs`. Cặp không thể có (ví dụ repo mới mà đã có sổ) không tính
   là khoảng trống.

## Khoảng chưa phủ

`make cases-check` báo bộ ca phủ 62 trên 115 cặp giá trị có thể có. Năm ca không thể phủ hết; những khoảng đáng kể:

- **Không có repo thật nào ngoài họ OneHub.** Dòng giới hạn `trials-on-this-repository-only` chỉ đóng được một phần; một
  lượt sau cần một repo ngoài họ do anh nêu.
- **Không ca nào đứng ở bản sổ mới nhất.** Sau khi lên đời, ca d đứng ở đó, nên lượt đo lại ở 26.6 phủ ô này.
- **Tệp thiết kế chỉ có ở repo mới (ca b).** Chưa có ca nào là repo đang chạy mà có tệp thiết kế.
- **Mỗi người dựng chỉ gặp một loại repo:** delivery-loop chỉ dựng ở repo thật, Claude Code chỉ dựng ở repo bỏ đi.

## Cách đáp

Một lời cho cả tờ: «Giữ cả năm ca». Muốn đổi thì gõ ca nào và đổi gì, ví dụ «Gạch ca e» hay «Ca b do delivery-loop
dựng». Máy sửa bộ ca theo lời anh, `make cases-check` báo lại phần phủ, rồi mục 26.1 xong.

Ca b cần hai thứ của anh trước lượt đo ở 26.4, chưa cần bây giờ:

- máy chủ registry anh tự cấu hình bằng tài khoản của mình;
- đường dẫn tới tệp .fig.

## Lời chủ repo

«Đồng ý tiến hành mục 26», ngày 2026-12-03, sau khi kế hoạch có giai đoạn 26 được gộp (PR 267).

«Giữ cả năm ca», ngày 2026-12-03, đáp câu «Năm ca trong tờ bảng ca: giữ cả năm?»: bộ ca ở
[docs/scoreboard/cases/v1.json](../scoreboard/cases/v1.json) giữ nguyên, kể cả bốn chỗ máy tự chọn. Mục 26.1 xong.
