---
type: decision
title: "Giai đoạn 26: rà theo đường hướng, trên một bộ ca"
links:
  - wiki/charter.md
  - wiki/decisions/0162-the-charter-and-what-holds-it.md
  - wiki/decisions/0160-after-the-second-run-obey-what-is-decided-and-learn-taste.md
  - wiki/specs/0008-capabilities-sockets-and-plugs.md
  - docs/trials/setup-journey-simulated.md
  - docs/plan/plan.json
sources:
  - docs/plan/plan.json
  - "chủ repo, 2026-12-02, gõ ở phiên: «Nên dùng 2 Repo hiện nay tôi đang thực hiện: Inventory, CRM. Ghi vào kế hoạch», đáp câu «Ghi giai đoạn 26 và tờ quyết của nó vào kế hoạch để anh duyệt?»"
---

# 0163 Giai đoạn 26: rà theo đường hướng, trên một bộ ca

## Status

Accepted, 2026-12-02, theo lời chủ repo ở mục sources. Đổi kế hoạch: thêm giai đoạn 26, bỏ giai đoạn 23, bỏ mục 22.5.

## Context

Sau khi đường hướng bản 1 được duyệt ([0162](0162-the-charter-and-what-holds-it.md)), chủ repo muốn một kế hoạch rà cách
khắc phục về đúng hướng. Bản đề xuất đầu neo vào một ca của chủ repo (một tệp .fig, một tài khoản registry, delivery-loop
dựng màn, điều khó chịu nhất là các màn không nhất quán). Chủ repo sửa: plugin được làm để đúng trên nhiều trường hợp và
nhiều giai đoạn repo, nên việc rà phải khái quát, không giải một tình huống.

Bản đề xuất thứ hai lập luận sáu điều:

1. Hợp đồng đầu ra trước, cầu nối sau: rà bảy phần của «Bản design system» một lần, mỗi lớp nguồn một lần, mỗi tuyến một
   lần, thay vì số ca nhân số công cụ.
2. Tên công cụ thành lớp nguồn (đề bài 0008, luật năm). Ca của chủ repo lộ ra một lớp chưa có: «nguồn khuôn».
3. Bằng chứng từ một repo đánh lừa: cả hai lượt đo của tờ điểm chạy trên ứng dụng mẫu; dòng
   `trials-on-this-repository-only` còn mở.
4. Thước là đường hướng, không là ca ồn nhất.
5. Ô «không có gì» là ô bắt buộc: plugin chạy được một mình.
6. Nhất quán cần một thước đo được ở mọi repo.

## Decision

1. **Giai đoạn 26 «Rà theo đường hướng»**, `serves: G1, G2, G3, G4`, đứng ngay sau giai đoạn 22, sáu mục: bộ ca (26.1),
   hợp đồng «Bản design system» (26.2), rà năng lực (26.3), lượt đo ba trên bộ ca kèm thước nhất quán (26.4), bốn đề bài
   theo cơ chế chung (26.5), dựng và đo lại (26.6).
2. **Bộ ca dùng hai repo chủ repo đang làm:** CRM (`crm-onehub`) cho tuyến adopt, Inventory (`onehub-inventory`) cho tuyến
   upgrade. Ba ca còn lại là repo bỏ đi: repo mới chỉ có sàn, repo mới với tệp thiết kế và registry có khuôn, và tuyến
   không người. Mọi ca chạy trên bản sao; hai repo thật chỉ đọc.
3. **Mục 22.5 chuyển thành 26.4:** lượt đo ba chạy trên bộ ca thay vì ứng dụng mẫu. Dòng «xong khi» thứ ba của giai đoạn
   22 và hai dòng cần chủ repo đi theo nó.
4. **Giai đoạn 23 «Repo thật đi cùng» nhập vào 26:** mục 23.2 thành bộ ca của 26.1, mục 23.3 thành 26.4, mục 23.1 (lên
   đời repo kiểm chứng thật) là việc của phiên ở repo ấy, ghi ở 26.6. Tám dòng gác lại từng chờ giai đoạn 23 nay chờ 26.

## Consequences

- **Ô «repo ngoài họ» không có ca:** CRM và Inventory cùng họ OneHub. Dòng `trials-on-this-repository-only` chỉ đóng một
  phần; một lượt sau đó cần một repo ngoài họ do chủ repo nêu.
- Trần token của giai đoạn 22 (3,5 triệu) từng gồm 1,0 triệu của 22.5. Giai đoạn 26 cần trần riêng do chủ repo đặt; ước
  khoảng 2,7 triệu chưa kể phần dựng.
- Hai ca dùng repo thật cần tài khoản và tệp của chủ repo: ca b cần máy chủ registry cấu hình bằng tài khoản của chủ repo
  và đường dẫn tệp .fig.
- Giai đoạn 24 và 25 giữ chỗ, và được rà lại ở 26.3.
- Quyết định 0160 và các trang nhắc «giai đoạn 23» giữ nguyên lời của ngày ấy.
