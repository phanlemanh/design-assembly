# Đếm lại lượt đo lại 26.6 bằng bộ đếm của mục 26.7

## Nói gọn

Người soát độc lập lượt đo lại 26.6 còn gạch tay hai chỗ máy đếm nhầm: biến vẽ màn được nạp đổi tên (`Loaded` ở
a-customers P, luật L4) và D2 so khung của màn mới với phần tử ngoài cùng của màn mẫu không vẽ khung (nhánh P ca a, b, e,
luật L8). Bộ đếm của mục 26.7 tự gạch cả hai. Đếm lại mọi lần chạy của người soát bằng bộ đếm mới: **mọi ô sau khi gạch
không đổi**; chỉ số máy in trước khi người soát gạch đổi, đúng ở những chỗ người soát đã gạch tay, không chỗ nào khác.

## Cách đếm

- Kịch bản `~/dev/scoreboard-notes/2026-12-04-rerun/recount-26-7/recount.mjs`, chạy từ chính thư mục ấy. Nó đọc từng tệp số
  thô của người soát (`review-recount/*.json`), chạy lại đúng dải, đúng sổ (`led/`: bản chụp của người chạy ghép sổ cấu trúc
  của P, chép từ chỗ người soát dựng) và đúng `--since`, bằng `countSilent`, `structureCells` và `countConsistency` của
  worktree `stage-26-7-counters`. Số ra ở `result.json` cạnh nó.
- Chỉ đọc trên bản sao: không checkout, không commit, không đọc `.env`.
- Tệp lượt đo `docs/scoreboard/runs/2026-12-04-rerun.json` không sửa.

## Số

| Ô                                    | Trước (bộ đếm 26.6, số thô của người soát) | Bộ đếm 26.7 | Sau khi người soát gạch |
| ------------------------------------ | ------------------------------------------ | ----------- | ----------------------- |
| a-customers P, M1 (máy, sau tự gạch) | 6                                          | 5           | 2 (không đổi)           |
| a-customers P, độ lệch (máy)         | 6                                          | 5           | 5 (không đổi)           |
| D2 P ca a, b, e (`D2-counted`)       | 2                                          | 0           | 0 (không đổi)           |
| D2-repo P ca a, b, e (chẩn đoán)     | 3                                          | 1           | (không phán)            |

- `Loaded` nay nằm ở `struck` với luật L4; `deviation-counted` vẫn 6 vì `counted` gồm cả chỗ máy tự gạch.
- D2-repo còn 1: chính màn mẫu `src/example/ReferenceScreen.tsx` không vẽ khung và dùng `Table` mà trang `list` cấm, như
  người soát ghi.
- Mọi ô khác, mọi ca, mọi nhánh: cùng số.

## Còn lại cho người soát

Điều người dựng đã khai (L6) vẫn là của người soát. Ba chỗ hở khác của review vẫn ở `parked`: D1 đếm khối của thiết lập (số
đúng theo định nghĩa), M3 `decision:record-panel` (định nghĩa đếm dòng ấy; người soát chia nó là câu sai), câu chờ ca c
(việc của plugin). Cách đọc D2 mới là lựa chọn của máy, khai ở định nghĩa bản 6 (quyết định 0173), chủ repo gạch được.
