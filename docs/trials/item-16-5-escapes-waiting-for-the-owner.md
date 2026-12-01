# Mục 16.5: các dòng lỗi lọt chờ chủ repo

Ngày 2026-12-01. Từ plugin 0.95.0, mỗi dòng của `design/escapes.md` phải đóng bằng một trong ba cách, viết thành một
dấu ở ô cuối («Việc đã làm»), cạnh lời đã có:

- `` `check:TÊN` ``: một phép kiểm của cổng đỏ được (một dòng của `design/theme.json`, hay loại phép kiểm một dòng ấy giữ);
- `` `decision:ID` ``: một dòng của sổ quyết định `design/decisions.yaml`;
- `` `accepted:YYYY-MM-DD` «lời chủ repo» ``: chủ repo chấp nhận không giữ lỗi ấy, kèm ngày và lời của chính chủ repo.

Trong 30 dòng, máy đưa sang dạng mới đúng ba dòng mà ô đã nêu tên một phép kiểm hay một dòng sổ quyết định có thật,
không đổi nghĩa: 2026-11-12 «Ở bề rộng 320…» (`decision:row-actions-in-view`), 2026-11-21 «Khi font chọn từ sổ nguồn…»
(`check:typeface`), 2026-11-22 «Một cặp màu chờ lời chủ repo…» (`check:contrast`). **27 dòng còn lại chờ chủ repo.**
Máy không viết lời chấp nhận thay chủ repo, và không tự gắn một phép kiểm mà ô không nêu tên: làm thế là đổi nghĩa dòng.

Chừng nào còn một dòng mở, kho này không có dòng cổng `escapes-closed`: lệnh `adopt` và người dẫn nói dòng ấy dưới
`failing` và không thêm gì, nên `make check` vẫn xanh. Khi cả 27 dòng đã đóng, chạy lại để dòng cổng được đặt.

## Cách đáp

Với mỗi dòng, chủ repo chọn một trong ba: (A) tên phép kiểm của cổng nay bắt lỗi ấy; (B) id một dòng sổ quyết định;
(C) chấp nhận không giữ, bằng lời của mình. «Gợi ý» dưới đây chỉ là chỗ máy thấy gần nhất, chưa ai chọn. Đáp theo số
dòng, ví dụ «3: A», «6: C, trang ấy của Repo Standards, không giữ ở đây».

## Các dòng

1. **2026-11-12** «Thêm một mục mà hỏng thì màn lặng…» (tầng patterns). Ô hiện ghi: «Luật thao tác thất bại và bài kiểm của kho có gắn thẻ (quyết định 0016)».  
   Câu hỏi: dòng này đóng bằng cách nào? Gợi ý: (A/B) `decision:failed-action`.

2. **2026-11-12** «Nút chính khi rê chuột chỉ còn 4,33:1,…» (tầng foundations). Ô hiện ghi: «Sửa mức phủ ở nút và nhãn. Còn mở: lệnh kiểm tương phản chưa đo trạng thái rê chuột».  
   Câu hỏi: dòng này đóng bằng cách nào? Gợi ý: ô nói lỗi còn mở hay chưa sửa; (C) nếu chủ repo chấp nhận để vậy, hoặc chờ một phép kiểm về sau rồi (A).

3. **2026-11-12** «Lệnh kiểm cỡ màn chỉ tìm tên tệp…» (tầng templates). Ô hiện ghi: «Lệnh kiểm giờ đọc mã, bỏ chú thích, và đòi bài kiểm đi qua các bề rộng».  
   Câu hỏi: dòng này đóng bằng cách nào? Gợi ý: (A/B) `check:test-screen-sizes`.

4. **2026-11-12** «Bốn trạng thái của màn mẫu làm mất…» (tầng patterns). Ô hiện ghi: «Phép kiểm tiêu điểm trong bài kiểm trình duyệt, và sửa màn mẫu (quyết định 0017)».  
   Câu hỏi: dòng này đóng bằng cách nào? Gợi ý: (A/B) `decision:focus-after-action`.

5. **2026-11-12** «Audit nói «không còn gì để làm» khi…» (tầng governance). Ô hiện ghi: «Audit giờ nêu tên cả hai».  
   Câu hỏi: dòng này đóng bằng cách nào? Gợi ý: lỗi nằm ở công cụ của plugin, không ở màn của kho; plugin đã giữ bằng bài kiểm của chính nó, nên (C) là cách gần nhất, nếu chủ repo đồng ý.

6. **2026-11-12** «Công thức «liên kết trông như nút» trong…» (tầng components). Ô hiện ghi: «Chưa sửa: trang đó là của Repo Standards. Ghi ở đây để không mất».  
   Câu hỏi: dòng này đóng bằng cách nào? Gợi ý: ô nói lỗi còn mở hay chưa sửa; (C) nếu chủ repo chấp nhận để vậy, hoặc chờ một phép kiểm về sau rồi (A).

7. **2026-11-12** «Chữ phụ trên nền phụ (muted-foreground trên muted)…» (tầng foundations). Ô hiện ghi: «Chưa sửa: giá trị là của sàn. Còn mở: lệnh kiểm tương phản mới giữ hai cặp của màu chính».  
   Câu hỏi: dòng này đóng bằng cách nào? Gợi ý: ô nói lỗi còn mở hay chưa sửa; (C) nếu chủ repo chấp nhận để vậy, hoặc chờ một phép kiểm về sau rồi (A).

8. **2026-11-12** «Đổi một câu trả lời trong bản thiết…» (tầng governance). Ô hiện ghi: «Thêm lệnh kiểm so bản thiết kế với giá trị đã áp».  
   Câu hỏi: dòng này đóng bằng cách nào? Gợi ý: máy không thấy phép kiểm hay dòng quyết định nào gần; (A), (B) hay (C) đều là lời chủ repo.

9. **2026-11-12** «Lệnh kiểm cỡ màn vẫn qua khi bài…» (tầng templates). Ô hiện ghi: «Lệnh kiểm giờ đòi bài kiểm đọc đúng trường bề rộng của tệp».  
   Câu hỏi: dòng này đóng bằng cách nào? Gợi ý: (A/B) `check:test-screen-sizes`.

10. **2026-11-12** «Lệnh kiểm kênh thông báo chỉ đọc tệp…» (tầng patterns). Ô hiện ghi: «Lệnh kiểm giờ đọc mọi tệp mã và chỉ cho một mô-đun gọi thư viện toast».  
    Câu hỏi: dòng này đóng bằng cách nào? Gợi ý: (A/B) `check:notification-channel`.

11. **2026-11-12** «Cuốn sổ bàn giao nói sai ở kho…» (tầng governance). Ô hiện ghi: «Cuốn sổ chỉ nói điều kho có: bỏ bề rộng mặc định, đổi tiêu đề, đổi nhãn, sửa danh sách lệnh».  
    Câu hỏi: dòng này đóng bằng cách nào? Gợi ý: lỗi nằm ở công cụ của plugin, không ở màn của kho; plugin đã giữ bằng bài kiểm của chính nó, nên (C) là cách gần nhất, nếu chủ repo đồng ý.

12. **2026-11-12** «Audit đếm 27 «ngoại lệ có chủ ý»…» (tầng governance). Ô hiện ghi: «Chỉ đếm trong mã của chính kho».  
    Câu hỏi: dòng này đóng bằng cách nào? Gợi ý: lỗi nằm ở công cụ của plugin, không ở màn của kho; plugin đã giữ bằng bài kiểm của chính nó, nên (C) là cách gần nhất, nếu chủ repo đồng ý.

13. **2026-11-12** «Cuốn sổ hỏng giữa chừng khi vẽ linh…» (tầng governance). Ô hiện ghi: «Vẽ linh kiện thử lại một lần; hỏng thì giữ ảnh trạng thái và nói rõ phần nào không vẽ được».  
    Câu hỏi: dòng này đóng bằng cách nào? Gợi ý: lỗi nằm ở công cụ của plugin, không ở màn của kho; plugin đã giữ bằng bài kiểm của chính nó, nên (C) là cách gần nhất, nếu chủ repo đồng ý.

14. **2026-11-12** «Hướng dẫn cài phép kiểm cột thao tác…» (tầng patterns). Ô hiện ghi: «Tách phần cột thao tác và nhãn giữ bề rộng ra tệp riêng, cài cùng phép kiểm trình duyệt; hướng dẫn nói cách sửa».  
    Câu hỏi: dòng này đóng bằng cách nào? Gợi ý: (A/B) `decision:row-actions-in-view`.

15. **2026-11-12** «Trang luật cho tác tử đặt hai luật…» (tầng governance). Ô hiện ghi: «Chuyển hai luật sang mục người xem lại».  
    Câu hỏi: dòng này đóng bằng cách nào? Gợi ý: lỗi nằm ở công cụ của plugin, không ở màn của kho; plugin đã giữ bằng bài kiểm của chính nó, nên (C) là cách gần nhất, nếu chủ repo đồng ý.

16. **2026-11-12** «Lệnh kiểm cỡ vùng bấm không nhận ra…» (tầng components). Ô hiện ghi: «Đọc tên thư viện cho phần tử `Root`; cộng phần nới của lớp giả bao quanh».  
    Câu hỏi: dòng này đóng bằng cách nào? Gợi ý: (A/B) `check:target-size`.

17. **2026-11-12** «Audit không nêu một quyết định ngoài lõi…» (tầng governance). Ô hiện ghi: «Audit nêu mọi quyết định đang đỏ ngoài lõi, ở đầu báo cáo».  
    Câu hỏi: dòng này đóng bằng cách nào? Gợi ý: lỗi nằm ở công cụ của plugin, không ở màn của kho; plugin đã giữ bằng bài kiểm của chính nó, nên (C) là cách gần nhất, nếu chủ repo đồng ý.

18. **2026-11-12** «Cuốn sổ cắt cụt dòng mẫu của các…» (tầng governance). Ô hiện ghi: «Dòng mẫu xuống dòng; câu khớp nói rõ nó so những gì và không so những gì».  
    Câu hỏi: dòng này đóng bằng cách nào? Gợi ý: lỗi nằm ở công cụ của plugin, không ở màn của kho; plugin đã giữ bằng bài kiểm của chính nó, nên (C) là cách gần nhất, nếu chủ repo đồng ý.

19. **2026-11-13** «Hướng dẫn cài cột thao tác vào thư…» (tầng components). Ô hiện ghi: «Sổ linh kiện đọc cả những phần lần chạy này cài; bài kiểm mới chạy cổng sau khi cài phần hồ sơ».  
    Câu hỏi: dòng này đóng bằng cách nào? Gợi ý: (A/B) `check:component-manifest`.

20. **2026-11-13** «Lần thử bảy thêm màn thứ ba vào…» (tầng templates). Ô hiện ghi: «Tên và liên kết không bẻ dòng, danh sách liên kết xuống hàng khi chật; bài kiểm trình duyệt `tests/e2e/frame.spec.ts` đo từng tên».  
    Câu hỏi: dòng này đóng bằng cách nào? Gợi ý: (A/B) `decision:navigation-in-frame`.

21. **2026-11-13** «Cuốn sổ vẽ bảy bội số của đơn…» (tầng governance). Ô hiện ghi: «Cuốn sổ nói các nấc vẽ ra chỉ là ví dụ của đơn vị; bài kiểm của cuốn sổ giữ câu đó».  
    Câu hỏi: dòng này đóng bằng cách nào? Gợi ý: lỗi nằm ở công cụ của plugin, không ở màn của kho; plugin đã giữ bằng bài kiểm của chính nó, nên (C) là cách gần nhất, nếu chủ repo đồng ý.

22. **2026-11-13** «Khung đổi màn bằng cách tải lại trang,…» (tầng templates). Ô hiện ghi: «Khung đổi màn mà không tải lại trang; bài kiểm thường và bài kiểm trình duyệt xoá ở màn này rồi xem ở màn kia».  
    Câu hỏi: dòng này đóng bằng cách nào? Gợi ý: (A/B) `decision:navigation-in-frame`.

23. **2026-11-14** «Cổng của kit nghiệm thu từ chối sổ…» (tầng foundations). Ô hiện ghi: «Sổ token ghi màu bằng hex, giữ chữ oklch ở phần mở rộng; bài kiểm của plugin chạy cả cổng của kit khi kit có trên máy».  
    Câu hỏi: dòng này đóng bằng cách nào? Gợi ý: (A/B) `check:design-tokens`.

24. **2026-11-14** «Lượt CI đầu tiên xanh nhưng báo «0…» (tầng governance). Ô hiện ghi: «Lệnh chạy nêu rõ định dạng in; cổng đỏ khi không đếm được bài đạt nào».  
    Câu hỏi: dòng này đóng bằng cách nào? Gợi ý: lỗi nằm ở công cụ của plugin, không ở màn của kho; plugin đã giữ bằng bài kiểm của chính nó, nên (C) là cách gần nhất, nếu chủ repo đồng ý.

25. **2026-11-21** «Bộ đọc mô hình nghiệp vụ của cổng,…» (tầng governance). Ô hiện ghi: «Bộ đọc lọc tên tệp `.yaml` trước khi đọc; bài kiểm có thư mục con và tệp lạ trong `entities/`».  
    Câu hỏi: dòng này đóng bằng cách nào? Gợi ý: (A/B) `check:ledger-shapes`.

26. **2026-11-22** «Lượt thử 15, trên bản sao bỏ đi:…» (tầng patterns). Ô hiện ghi: «Chưa sửa: thành dòng giới hạn `held-label-says-working-at-once`».  
    Câu hỏi: dòng này đóng bằng cách nào? Gợi ý: ô nói lỗi còn mở hay chưa sửa; (C) nếu chủ repo chấp nhận để vậy, hoặc chờ một phép kiểm về sau rồi (A).

27. **2026-11-22** «Lượt thử 16, trên bản sao bỏ đi:…» (tầng patterns). Ô hiện ghi: «Chưa sửa: giới hạn `focus-check-any-element` đã nói phép kiểm ấy giữ ít hơn luật».  
    Câu hỏi: dòng này đóng bằng cách nào? Gợi ý: ô nói lỗi còn mở hay chưa sửa; (C) nếu chủ repo chấp nhận để vậy, hoặc chờ một phép kiểm về sau rồi (A).
