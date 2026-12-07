---
type: spec
title: Phích đã chọn chạy trong vòng — mỗi phích một vai, mắt nào nhìn cũng để lại lời khai, vòng đọc qua cửa nó đã dùng
status: approved
tier: 1
links:
  - wiki/charter.md
  - docs/charter/three-repos.md
  - wiki/specs/0008-capabilities-sockets-and-plugs.md
  - wiki/specs/0009-review-a-drawn-screen.md
  - wiki/specs/0013-the-two-neighbours-call-and-read.md
  - wiki/specs/0024-decide-and-declare-and-learn-from-verdicts.md
  - wiki/specs/0027-every-choice-reaches-every-builder.md
  - wiki/decisions/0072-an-eye-is-a-plug-the-harvest-belongs-to-the-socket.md
  - wiki/decisions/0073-the-review-socket-plugs-an-outside-eye.md
  - wiki/decisions/0109-mobbin-measured-at-the-reference-socket.md
  - wiki/decisions/0141-the-kit-only-reads-the-ledgers-here.md
  - docs/trials/stage-26-capability-review.md
  - docs/trials/stage-26-6-rerun-sheet.md
  - docs/plan/plan.json
sources:
  - plugins/design-assembly/references/capabilities.json
  - plugins/design-assembly/references/plugs/ux-copy.json
  - plugins/design-assembly/references/plugs/axe.json
  - plugins/design-assembly/references/plugs/accessibility-review.json
  - plugins/design-assembly/references/limits.json
  - plugins/design-assembly/scripts/review.mjs
  - plugins/design-assembly/scripts/review-harvest.mjs
  - plugins/design-assembly/scripts/builder-plugs.mjs
  - plugins/design-assembly/scripts/plugs.mjs
  - plugins/design-assembly/scripts/init.mjs
  - plugins/design-assembly/scripts/script-gate.mjs
  - plugins/design-assembly/templates/tools/design-assembly/owner-calls.mjs
  - plugins/design-assembly/templates/tools/design-assembly/screen-facts.mjs
  - plugins/design-assembly/skills/review/SKILL.md
  - docs/scoreboard/runs/2026-12-04-rerun.json
  - "delivery-loop bản 3.6.0 đã cài trên máy, chỉ đọc, ngày 2026-12-07: skills/feature-loop/SKILL.md của feature-loop; scripts/so-man.cjs, scripts/design-gate.mjs, commands/acceptance-init.md, skills/acceptance/SKILL.md và references/eval-executors.md của acceptance-gate"
  - "lượt đo ba phích ux-copy, accessibility-review và axe ngày 2026-12-02: chưa vào main, nằm chưa commit ở nhánh claude/measure-three-plugs của bản checkout chính"
  - "lượt soát độc lập ngày 2026-12-07, trước khi mở PR: bắt hai chỗ bản đầu nói sai về kit (kit đã gọi lệnh đọc màn của plugin; khoá executors.design.gate là cổng riêng của kit); bản này đã sửa"
  - "chủ repo, 2026-12-07, gõ ở phiên: «tôi muốn đưa /design:ux-copy vào kiểm tra khi các màn»"
  - "chủ repo, 2026-12-07, gõ ở phiên: «Kiểm tra thử các ổ cắm và phích cắm còn lại nguyên tắc kiến trúc nào để delievery loop giữ và thực thi như là một cách nhiều rộng ra để giải quyết trọn vẹn»"
  - "chủ repo, 2026-12-07: «Viết đề bài», đáp câu «Viết đề bài cho bốn nguyên tắc nối ổ cắm với vòng giao hàng, ngoài kế hoạch?»"
  - "chủ repo, 2026-12-07: «Theo khuyến nghị», đáp câu «Duyệt đề bài 0032 với ba câu theo khuyến nghị (1a, 2a, 3a)?»"
---

# 0032 Phích đã chọn chạy trong vòng

Máy viết ngày 2026-12-07, ngoài kế hoạch, theo lời chủ repo «Viết đề bài». **Chủ repo duyệt ngày 2026-12-07: «Theo khuyến nghị»**, đáp câu «Duyệt đề bài 0032 với ba câu theo khuyến nghị (1a, 2a, 3a)?»: đề bài, ba câu theo 1a, 2a, 3a, và bảy điều máy chọn M1 đến M7, không gạch điều nào. Theo 2a, phần dựng là mục 29.5 của kế hoạch; riêng bước 1 (đưa lượt đo ba phích lên main) làm ngay, ngoài kế hoạch.

## Intent

Anh muốn skill `ux-copy` soát chữ mỗi khi một màn được kiểm, rồi hỏi rộng ra: cần nguyên tắc nào để vòng giao hàng
(delivery-loop) giữ và chạy mọi phích đã chọn, không riêng phích ấy.

Câu trả lời ngắn: **vòng không cần biết tên phích nào.** Phích chỉ có hiệu lực qua một dòng sổ. Plugin biến dòng ấy thành
việc phải làm ở từng lúc của một màn. Vòng đọc việc ấy qua lệnh đọc màn nó đã gọi từ trước. Đề bài
[0027](0027-every-choice-reaches-every-builder.md) đã dựng nửa đầu của điều này («một nguồn, một lối, một phép kiểm»); đề
bài này dựng nửa còn thiếu.

### Hôm nay, trên main (plugin 0.131.0, kit 3.6.0)

Hai mươi ổ, xếp theo ai giữ luật của ổ:

| Nhóm                               | Ổ                                                                                                                             | Vòng giữ được không                                                                     |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Cổng giữ (10)                      | quyết định, hướng, nền, tài sản thương hiệu, linh kiện, mẫu tương tác, loại màn, dựng màn, soát thiết kế (phần máy), quản trị | Có, khi vòng chạy lệnh kiểm của repo                                                    |
| Một lệnh riêng giữ, ngoài cổng (6) | kiểm kê hiện trạng, tìm đồ có sẵn, khám phá, đề bài màn, bàn giao, lên đời                                                    | Không: kit không gọi lệnh nào của sáu ổ này                                             |
| Ổ trống, luật chưa ai giữ (4)      | chữ, báo cáo trợ năng, tham chiếu, nhiều repo                                                                                 | Không («nhiều repo» đóng băng theo đường hướng, «tham chiếu» theo bảng rà giai đoạn 26) |

Mười một tệp phích ngoài chia hai loại:

- **Phích lúc thiết lập** (`figma`, `stitch`, `claude-design`, `mobbin`, `reui`, `logo-design`): chạy một lần, kết quả
  thành dòng sổ, cổng giữ dòng sổ. Vòng không cần gọi chúng. Loại này không hở.
- **Phích lúc dựng và soát màn** (`frontend-design`, `design-critique`, `ux-copy`, `axe`, `accessibility-review`): bốn chỗ
  hở dưới đây đều ở loại này.

Bốn chỗ hở, mỗi chỗ có bằng chứng:

1. **Đứt ở cửa vào.** Bước chọn phích chỉ hỏi về một phích đã đo hay được anh nêu tên, khi repo có nó (`plugs.mjs`, hàm
   `askable`). Năm trong mười một tệp chưa có số đo trên main: `ux-copy`, `axe`, `accessibility-review`, `logo-design`,
   `stitch`. Ba tệp đầu đã được đo ngày 2026-12-02, nhưng lượt đo ấy chưa bao giờ vào main: nó nằm chưa commit ở một
   nhánh cũ, và số quyết định nó dùng (0161) bị bỏ trống trên main. Ngoài ra, đường hướng gọi `ux-ui-craft` là «một phích
   ngoài ở ổ dựng màn», mà không có tệp phích nào cho nó.
2. **Lệnh soát màn chỉ trao ảnh cho mắt của một ổ.** `review` đọc đúng ổ «soát thiết kế» (`review-harvest.mjs`, hằng
   `SOCKET`). Phích đã chọn ở ổ «chữ» hay ổ «báo cáo trợ năng» có một dòng trên trang luật, nhưng không được trao ảnh.
   Nên dù anh chọn `ux-copy` ở ổ «chữ», lệnh soát màn vẫn không cho nó nhìn.
3. **Cổng giữ lời khai ở hai ổ, và lượt soát của mắt không để lại gì cho cổng đọc.** Cổng đỏ khi màn vừa đổi không khai
   «đã dùng phích hay vì sao không» ở ổ «dựng màn» và ổ «chữ» (`owner-calls.mjs`, `each_screen`). Ở ổ «soát thiết kế» và
   «báo cáo trợ năng» không gì đòi. Lượt soát ghi bản ghi vào thư mục người gọi nêu; thứ duy nhất nó ghi vào repo là câu
   hỏi ở hàng chờ, và chỉ khi được gọi với `--queue`. Không phép kiểm nào biết một mắt đã nhìn màn hay chưa.
4. **Vòng đọc sổ màn, không đọc phích.** Bốn điều:
   - Kit gọi đúng một lệnh của plugin: lệnh đọc màn trong công cụ đã cài ở repo (`tools/design-assembly/screen-facts.mjs`),
     để điền sẵn kiểm kê màn và bảng trạng thái (đề bài [0013](0013-the-two-neighbours-call-and-read.md), phía kit đã
     dựng). Lời đáp của lệnh ấy không nói phích nào đã chọn.
   - Tờ đề bài màn (`brief`) và lệnh soát màn (`review`) nằm trong plugin, không nằm trong công cụ đã cài ở repo. Kit
     không gọi lệnh nào trong hai lệnh ấy. Đề bài 0027 viết «một vòng như delivery-loop gọi tờ đề bài và trao nó cho
     người dựng của vòng»; điều ấy chưa được dựng.
   - Cặp chẩn đoán của lượt đo lại 26.6 bật vòng mà cả hai người dựng không vào vòng, vì chữ đề không gọi vòng
     (`docs/scoreboard/runs/2026-12-04-rerun.json`). Các lượt đo của giai đoạn 26 chưa ghi được số nào cho trục «người
     dựng có vòng».
   - Lệnh cổng của plugin tới vòng qua lệnh kiểm của chính repo; ở repo không có Makefile, `adopt` còn khai nó với kit ở
     khoá `executors.script.design_assembly`. Khoá `executors.design.gate` của kit là cổng thiết kế riêng của kit, đọc
     một tệp HTML. Hai cổng ấy là hai việc, không phải một chỗ nối lệch; đề bài này không chạm chúng.

### Bốn nguyên tắc

**P1. Một nguồn.** Phích chỉ có hiệu lực qua dòng `plug-<ổ>` của sổ quyết định. Đã đúng từ đề bài 0027. Việc còn lại là
cửa vào: lượt đo đã làm phải lên main, và điều đường hướng gọi là phích thì có tệp phích. Hai phích đang gác lại hay
đóng băng (`stitch`, `logo-design`) giữ nguyên.

**P2. Mỗi phích một vai ở mỗi ổ.** Đường hướng đã dùng hai chữ: đồ ngoài «làm mắt hay người soạn» (N6). Tệp phích nói vai
ấy cho từng ổ nó cắm, và vai quyết lúc phích chạy:

| Vai        | Chạy lúc nào                   | Ai gọi                        | Ví dụ                                     |
| ---------- | ------------------------------ | ----------------------------- | ----------------------------------------- |
| nguồn      | lúc thiết lập, một lần         | lệnh thiết lập, chủ repo chọn | `figma`, `reui`, `mobbin`                 |
| người soạn | trong lúc dựng một màn         | người dựng                    | `frontend-design`; `ux-copy` khi viết chữ |
| mắt        | sau khi dựng, trên ảnh của màn | lệnh soát màn                 | `design-critique`; `ux-copy` khi soát chữ |

Một phích có thể mang hai vai ở một ổ: `ux-copy` vừa viết vừa soát chữ.

**P3. Mắt nào nhìn cũng để lại lời khai.** Lệnh soát màn trao ảnh cho mọi mắt anh đã chọn, ở bất kỳ ổ nào, không riêng ổ
«soát thiết kế». Mỗi phát hiện đi tiếp bằng kênh đã có: thành dòng của sổ lỗi lọt, thành câu hỏi ở hàng chờ, hay để mắt
người. Màn vừa đổi khai mỗi mắt đã nhìn (thấy mấy điều, đi đâu) hay vì sao không; thiếu thì cổng đỏ. Đây là đúng cơ chế
đề bài 0027 đã dựng cho người soạn, mở sang mắt.

Điều này giữ được và không giữ được gì, nói thẳng: cổng thấy lượt soát có được khai hay không. Cổng không thấy lời khai
có thật hay không, vì chính tác tử viết nó. Sự độc lập đến từ phía vòng: một tác tử chấm mới, không phải người dựng, chạy
mắt (P4).

**P4. Vòng đọc qua cửa nó đã dùng.** Kit đã gọi lệnh đọc màn của repo cho các màn một việc chạm. Lời đáp của lệnh ấy thêm
một phần: các phích ngoài anh đã chọn ở ổ người dựng gặp, mỗi phích kèm ổ, vai, tên để gọi và dòng sổ nó dựa vào. Từ đó
vòng làm ba việc mà không cần biết tên phích nào: trao dòng phích cho người dựng của vòng, cho một tác tử chấm mới chạy
lệnh soát màn với từng mắt, và chạy lệnh kiểm của repo. Thêm một phích mới không phải sửa kit.

Lệnh soát màn nằm trong plugin, nên phiên của vòng phải có plugin mới chạy được nó. Phiên không có plugin hay không có
skill của mắt: vòng nói thẳng mắt ấy không nhìn, như lệnh soát màn đang nói hôm nay.

Ranh giới ba kho giữ nguyên. Plugin nói điều đứng yên: phích nào, vai gì, dựa vào dòng sổ nào. Vòng chạy và phán: lượt
soát của vòng này tìm thấy gì, và điều ấy có chặn vòng không. Plugin không chấm vòng nào, và không ghi vào tệp nào của
kit.

### Sáu chỗ đổi

| Chỗ                    | Đổi gì                                                                                                                                                                                                                            | Chạm                                                              |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Cửa vào                | Lượt đo ba phích lên main ở một PR riêng, với số quyết định còn trống lúc ấy. Thêm tệp phích cho `ux-ui-craft` ở ổ «dựng màn», chưa đo                                                                                            | `references/plugs/`, `wiki/decisions/`, `docs/trials/`            |
| Vai của phích          | Tệp phích thêm khoá `roles`: mỗi ổ một danh sách vai. Tệp không có khoá ấy đọc như hôm nay: mắt ở ổ «soát thiết kế», người soạn ở ổ khác                                                                                          | `capabilities.mjs`, `references/plugs/`, `references/contract.md` |
| Mọi mắt được trao ảnh  | `review` liệt kê ở `eyes` mọi phích có vai mắt mà anh đã chọn ở một ổ người dựng gặp, mỗi mắt kèm ổ của nó. Mỗi mắt một tệp phát hiện; bản ghi lượt soát nêu từng mắt đã nhìn. Phiên không có skill ấy: nói thẳng, như hôm nay    | `review.mjs`, `review-harvest.mjs`, `review-record.mjs`           |
| Lời khai của lượt soát | Sau khi gom phát hiện, `review` in đúng lời gọi khai cho từng mắt (qua `decide`, như mọi điều đã khai). Trang luật và tờ đề bài thêm một câu cho phích có vai mắt: dựng hay đổi màn xong thì soát màn và trao ảnh cho mắt ấy      | `review.mjs`, `builder-plugs.mjs`, `skills/review`                |
| Cổng                   | Phép kiểm «màn khai đã dùng phích» mở sang phích có vai mắt ở mọi ổ người dựng gặp                                                                                                                                                | `owner-calls.mjs`, `references/checks.md`                         |
| Cửa của vòng           | Lời đáp `--json` của lệnh đọc màn thêm phần `plugs`. Vai và tên gọi của phích được ghi vào repo lúc anh chọn phích, để công cụ đã cài đọc được khi phiên không có plugin. Việc phía kit là một trang đề nghị gửi phiên của kho ấy | `screen-facts.mjs`, `plugs.mjs`, `docs/`                          |

### Điều máy tự chọn và khai

Dễ đổi lại, nên không hỏi; anh gạch được khi duyệt.

- **M1.** Vai dùng ba chữ `source`, `composer`, `eye` trong tệp; lời cho người đọc là «nguồn», «người soạn», «mắt».
- **M2.** `ux-copy` ở ổ «chữ» mang cả hai vai. `accessibility-review` ở ổ «báo cáo trợ năng» mang vai mắt. `axe` mang vai
  người soạn ở ổ ấy: nó là một gói chạy trong trình duyệt và soạn bản báo cáo từ luật của nó, không phải skill đọc ảnh,
  và lệnh soát màn chỉ trao ảnh cho skill.
- **M3.** Mỗi mắt một tệp phát hiện (`--findings` nêu một lần cho mỗi mắt), không gộp nhiều mắt vào một tệp. Hình của một
  tệp phát hiện giữ nguyên.
- **M4.** Phần `plugs` nằm ở lời đáp `--json` của lệnh đọc màn kit đã gọi; không thêm lệnh nào cho kit, và trang đề bài
  cho người đọc giữ «mười ba ô».
- **M5.** Vai và tên gọi tới công cụ đã cài bằng cách ít đổi hợp đồng nhất tìm được lúc dựng: trước hết là dòng phích đã
  có của sổ quyết định; chỉ khi dòng ấy không mang được thì mới là một tệp dẫn xuất. Đổi hình sổ thì là lời anh.
- **M6.** Phích của chính plugin và ổ trống không sinh mắt nào và không đòi khai, như đề bài 0027.
- **M7.** Không thêm skill hay lệnh nào. Bảng ổ không thêm ổ nào. Trang đề nghị cho kit nằm ở `docs/` của kho này, cạnh
  trang bàn giao đã có cho repo kiểm chứng.

## Charter fit

- **Điều đã quyết thì tuân thủ tuyệt đối (N2):** câu thử của N2 là «Claude Code lúc dựng có đọc được quyết định này
  không?». Hôm nay phích mắt đã chọn ở ổ «chữ» đọc được trên trang luật mà không chạy được ở lệnh soát, và người dựng của
  vòng không được trao dòng phích nào. Đó là hai chỗ sửa chính.
- **Ghép trước, tự làm sau (N6):** đề bài lấy đúng hai chữ «mắt» và «người soạn» của N6 làm vai, và không viết lại công
  cụ ngoài nào.
- **Lệnh kiểm là phương tiện (N3):** chỉ mở một phép kiểm đã có sang thêm một vai. Không thêm sổ (theo khuyến nghị ở câu
  1). Đề bài nói rõ điều phép kiểm ấy không thấy.
- **Người quyết, máy kiểm (N1):** không thêm câu hỏi nào cho anh trong lúc dựng. Phát hiện của mắt đi theo các kênh đề
  bài 0024 và 0031 đã chốt.
- **Nhận trước, sinh sau (N5):** tệp phích không có khoá `roles` chạy như hôm nay; repo không chọn phích ngoài nào không
  thấy gì đổi.
- **Ranh giới:** «chấm từng vòng» ở lại delivery-loop. Mỗi sổ một bên ghi: plugin không ghi tệp nào của kit; phép kiểm
  nối hai bên đặt ở bên đọc, tức ở kit.

## Acceptance criteria

Mỗi tiêu chí kiểm được bằng một lệnh (bài kiểm ở mục Test plan), trừ tiêu chí 12 là một lượt đo.

1. Trên main, ba tệp phích `ux-copy`, `axe`, `accessibility-review` có `measured` trỏ tới bản quyết định mang lượt đo
   ngày 2026-12-02, và bản quyết định ấy cùng trang số đo có trong kho. Bảng ổ in ba phích ấy là «đã đo».
2. Có tệp phích `ux-ui-craft` ở ổ «dựng màn», chưa đo; bảng ổ liệt kê nó.
3. Tệp phích có `roles`: bảng ổ (`plugs --json`) nói vai của phích ở từng ổ. Vai ngoài ba chữ của M1, hay vai ở một ổ
   tệp không cắm: lệnh đọc bảng nêu tệp và dừng. Tệp không có `roles`: lời đáp như trước đề bài này.
4. Repo có dòng `plug-content` chọn `ux-copy`: `review <màn> --json --skill ux-copy` có `ux-copy` trong `eyes`, kèm ổ
   «chữ». Repo chọn thêm `design-critique` ở ổ «soát thiết kế»: `eyes` có cả hai. Repo không chọn gì: `eyes` như hôm nay.
5. Phiên không liệt kê skill của một mắt đã chọn: lời đáp nêu mắt ấy không nhìn và vì sao, từng mắt một; các mắt còn lại
   vẫn được trao ảnh.
6. `review` với hai tệp phát hiện của hai mắt: bản ghi nêu cả hai mắt và phát hiện của từng mắt; một tệp nêu mắt mà bảng
   không có ở ổ nào đã chọn thì bị từ chối, như hôm nay.
7. Sau khi gom phát hiện, lời đáp có, cho mỗi mắt đã nhìn, đúng lời gọi `decide` để khai: mắt nào, mấy phát hiện, mấy
   điều đã vào hàng chờ, chỗ dựa là `decision:plug-<ổ>`.
8. Trang luật và ô «luật» của tờ đề bài, ở repo đã chọn một phích có vai mắt: có một câu bảo soát màn sau khi dựng hay
   đổi màn và trao ảnh cho mắt ấy. Repo không chọn mắt nào: không có câu ấy.
9. Nhánh thêm hay đổi một màn, repo đã chọn một mắt, danh sách đã khai của màn không có điều nào dựa vào dòng phích của
   mắt ấy: cổng đỏ, nêu màn và phích. Có điều ấy (đã nhìn, hay vì sao không): xanh.
10. Lệnh đọc màn của công cụ đã cài, với `--json`, ở repo đã chọn `ux-copy` tại ổ «chữ»: lời đáp có phần `plugs` nêu ổ,
    phích, vai, tên để gọi và dòng sổ. Lệnh chạy được khi máy không có plugin. Repo không chọn phích ngoài nào: phần ấy
    rỗng, phần còn lại của lời đáp không đổi một byte.
11. Có trang đề nghị cho delivery-loop ở `docs/`, nêu ba việc phía kit (trao dòng phích cho người dựng của vòng; một tác
    tử chấm mới chạy lệnh soát màn với từng mắt; nói thẳng khi phiên không có plugin hay skill) và bài kiểm phía kit cho
    từng việc.
12. Lượt đo, không phán ngưỡng: trên bản sao của onehub-inventory, sổ chọn `ux-copy` ở ổ «chữ», một cặp màn dựng với chữ
    đề gọi thẳng vòng. Ghi ba điều: người dựng của vòng có nhận dòng phích không, mắt có chạy không, phát hiện đi đâu.
13. Giới hạn `capability-design-review-eye-unheld` được viết lại cho đúng điều còn hở sau đề bài này: cổng thấy lượt
    soát có được khai, không thấy lời khai có thật và mắt bỏ sót gì.

## Domain impact

Không đổi `ontology/`: «phích», «ổ», «mắt», «người soạn» là khái niệm của plugin, giữ ở `references/contract.md` và
`references/capabilities.json`. Không thêm sổ nào (theo khuyến nghị ở câu 1). Đổi lời, cần anh xem cùng lúc duyệt:

- `references/contract.md`: tệp phích có khoá `roles`; lời đáp `--json` của lệnh đọc màn có phần `plugs`; một lượt soát
  có thể có nhiều mắt.
- `references/checks.md`: phép kiểm «màn khai đã dùng phích» nói cả vai mắt.
- `references/capabilities.json`: câu mô tả ở đầu tệp nói vai của phích ngoài; ổ «chữ» vẫn không có phích của plugin, nên
  giới hạn `capability-content-has-no-plug` giữ nguyên.
- `references/limits.json`: viết lại `capability-design-review-eye-unheld` (tiêu chí 13).
- Đường hướng không đổi. Trang ranh giới ba kho không đổi; trang đề nghị cho kit là lời đề nghị, chờ lời anh ở kho ấy.

## Plan

Mỗi bước một PR, theo thứ tự. Bước 1 đứng riêng vì nó là việc cứu một lượt đo đã làm, không phụ thuộc lời duyệt đề bài
này ngoài việc đổi số.

1. Lượt đo ba phích lên main: dựng lại trên main các tệp của nhánh `claude/measure-three-plugs` (ba tệp phích, hai dòng
   giới hạn, bản quyết định, trang số đo, các bài kiểm đổi theo), với số quyết định còn trống. Tiêu chí 1.
2. Bài kiểm đỏ của mục Test plan, chạy đỏ trên bản plugin lúc ấy, ghi lượt đỏ vào `docs/trials/`.
3. Vai của phích: khoá `roles`, bảng ổ, tệp `ux-ui-craft`. Tiêu chí 2, 3.
4. Lệnh soát màn: mọi mắt đã chọn, mỗi mắt một tệp phát hiện, lời gọi khai. Tiêu chí 4 đến 7.
5. Trang luật, tờ đề bài và cổng. Tiêu chí 8, 9, 13.
6. Phần `plugs` của lệnh đọc màn; trang đề nghị cho kit. Tiêu chí 10, 11.
7. Lượt đo của tiêu chí 12, ghi ở `docs/trials/`.

Việc phía kit chỉ làm sau lời anh ở kho ấy, qua lối của kho ấy.

## Test plan

Mỗi bài kiểm chạy đỏ trước khi có mã, rồi xanh ở cùng PR. Mọi bài chạy trên một repo bỏ đi; không bài nào gọi mô hình hay
mạng.

| Bài kiểm (dưới `plugins/design-assembly/tests/`) | Khẳng định                                                                                                                    | Vì sao đỏ hôm nay                                                          |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `test-plugs.mjs`                                 | bảng ổ nói vai của từng phích ngoài ở từng ổ; vai lạ hay vai ở ổ tệp không cắm bị nêu tên (tiêu chí 3)                        | tệp phích không có khoá `roles`, và `capabilities.mjs` từ chối khoá lạ     |
| `test-plugs.mjs`                                 | bảng ổ có `ux-ui-craft` ở ổ «dựng màn», chưa đo (tiêu chí 2)                                                                  | không có tệp phích ấy                                                      |
| `test-review.mjs`                                | sổ chọn `ux-copy` ở ổ «chữ»: `eyes` có nó kèm ổ; chọn thêm `design-critique`: có cả hai (tiêu chí 4)                          | `eyesOf` chỉ đọc ổ «soát thiết kế»                                         |
| `test-review.mjs`                                | phiên thiếu skill của một trong hai mắt: mắt ấy có dòng nói nó không nhìn, mắt kia vẫn ở `eyes` (tiêu chí 5)                  | `eyeChoice` trả một lựa chọn cho một ổ                                     |
| `test-review.mjs`                                | hai tệp phát hiện của hai mắt: bản ghi nêu cả hai; lời đáp có lời gọi khai cho từng mắt (tiêu chí 6, 7)                       | `--findings` nhận một tệp, lời đáp không có lời gọi khai                   |
| `test-builder-reach.mjs`                         | trang luật và ô «luật» có câu «soát màn sau khi dựng» cho phích có vai mắt, và không có khi repo không chọn mắt (tiêu chí 8)  | câu của phích ở mỗi ổ chỉ nói lúc dùng nó, không bảo soát màn sau khi dựng |
| `test-choose-and-declare.mjs`                    | nhánh đổi một màn, sổ chọn một mắt, danh sách đã khai không dựa vào dòng phích của mắt: cổng đỏ; có thì xanh (tiêu chí 9)     | `unusedPlugs` chỉ đòi ở ổ có `each_screen`                                 |
| `test-screen-facts.mjs`                          | lời đáp `--json` có phần `plugs` đủ năm điều; repo không phích ngoài thì phần ấy rỗng và phần còn lại không đổi (tiêu chí 10) | `screen-facts.mjs` không đọc dòng `plug-` nào                              |

Tiêu chí 1 được giữ bởi các bài kiểm mà lượt đo ba phích đã đổi. Tiêu chí 11 và 13 là tệp chữ, `make check` giữ hình của
chúng. Tiêu chí 12 là lượt đo.

## Autonomy tier

Tier 1 cho đề bài: máy viết, anh duyệt. Phần dựng: máy tự dựng sau lời duyệt và sau khi việc này có chỗ trong kế hoạch
(câu 2). Luôn là lời anh: ba câu dưới, mọi dòng đổi của `references/contract.md`, và mọi việc ở kho của kit.

## Open questions

Ba câu, mỗi câu có khuyến nghị đứng đầu. Một lời «Theo khuyến nghị» nhận 1a, 2a, 3a và bảy điều máy chọn M1 đến M7.

1. **Lượt soát của mắt để lại gì trong repo?** Khó hoàn tác nếu thêm sổ (hình sổ là hợp đồng của mọi repo đã cài).
   Khuyến nghị **1a**: nó dùng lại đúng cơ chế đề bài 0027 đã dựng và đã đo, không thêm sổ; sai nếu lượt đo của tiêu chí
   12 cho thấy người dựng khai «đã nhìn» mà không chạy mắt.
   - 1a. Một điều trong danh sách đã khai của màn, chỗ dựa là dòng phích; cổng đòi điều ấy.
   - 1b. Một sổ mới giữ từng lượt soát, do lệnh soát màn ghi và đóng dấu; cổng đòi bản ghi còn khớp với màn.
2. **Việc này đứng ở đâu trong kế hoạch?** Kế hoạch là của anh. Khuyến nghị **2a**: mục 29.2 đã nói «đọc không tới thì
   đưa dòng vào đề bài dựng màn», cùng một việc; sai nếu anh cần `ux-copy` soát màn trước khi giai đoạn 28 đóng.
   - 2a. Thêm vào giai đoạn 29 một mục dựng đề bài này, sau mục 29.1; riêng bước 1 (cứu lượt đo) làm ngay, ngoài kế hoạch.
   - 2b. Dựng ngay, ngoài kế hoạch; mục 28.2 và 28.3 lùi lại.
   - 2c. Gác lại, chỉ làm bước 1.
3. **Lời anh ngày 2026-12-07 có là lời nêu tên `ux-copy` ở ổ «chữ» cho mọi repo không?** Lượt đo ngày 2026-12-02 ghi nó
   «không hơn plugin» ở việc giữ quyết định. Vì vậy, khi lượt đo ấy đã lên main mà không có lời anh, bước chọn phích hỏi
   về nó nhưng không khuyến nghị nó. Khuyến nghị **3a**: anh đã nói muốn nó soát chữ khi kiểm màn, và cùng lượt đo ấy nó
   thấy đủ năm chỗ sai về chữ mà mọi lệnh khác để lọt; sai nếu anh chỉ nói về một repo.
   - 3a. Có: ghi lời anh vào tệp phích (`recommended_by_owner`), cùng PR với bước 1 vì lời ấy chỉ có hiệu lực ở phích đã
     đo. Bước chọn phích đặt nó đứng đầu ở ổ «chữ», và `init` khuyến nghị khai plugin `design` ở mọi repo.
   - 3b. Không: nó là một phích đã đo, được hỏi mà không đứng đầu; anh chọn ở từng repo.

### Lời chủ repo

«Theo khuyến nghị», ngày 2026-12-07, đáp câu «Duyệt đề bài 0032 với ba câu theo khuyến nghị (1a, 2a, 3a)?»:

- **1a.** Lượt soát của mắt là một điều trong danh sách đã khai của màn; không thêm sổ.
- **2a.** Phần dựng thành mục 29.5 của giai đoạn 29, bắt đầu được sau mục 29.1; bước 1 làm ngay, ngoài kế hoạch.
- **3a.** Lời «tôi muốn đưa /design:ux-copy vào kiểm tra khi các màn» là lời nêu tên `ux-copy` ở ổ «chữ» cho mọi repo; nó được ghi vào tệp phích cùng PR với bước 1.
