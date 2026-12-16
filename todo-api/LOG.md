# Nhật ký: từ ý tưởng đến plan cho tính năng tìm kiếm và lọc

Mức AI: AI-2 khi làm việc với agent (hỏi đáp, lập plan); AI-0 khi duyệt spec và plan.

- Họ tên: ...
- Lớp: ...
- Bản Antigravity (ghi như IDE hiển thị ở mục thông tin phiên bản; không thấy thì ghi "không thấy"): ...
- Preset quyền đang dùng (Request Review, Auto hoặc Turbo): ...
- Ngày làm: ...

## 1. Nhật ký brainstorm

Mỗi lượt agent nhắn một dòng. Cột 2 chép nguyên văn câu hỏi của agent (câu có dấu hỏi) hoặc tóm tắt điều agent đề xuất, trình bày lại. Cột 3 ghi một trong năm loại: Câu mở, Lựa chọn, Cách làm, Trình bày lại, Khác (lời của agent không thuộc bốn loại đầu, ví dụ báo đã ghi spec). Cột 4 chép câu các bạn đã gửi. Cột 5 ghi một trong bốn nguồn: Lời chị Linh, Lời Hà (chép từ `requester-notes.md`), Mình quyết (kèm lý do ngắn), Đồng ý đề xuất.

| Lượt | Agent hỏi hoặc đề xuất | Loại | Mình trả lời | Nguồn câu trả lời |
|---|---|---|---|---|
| 1 |  Câu 1: Ngoài done đã có, Hà cần tìm kiếm và lọc danh sách việc theo những tiêu chí nào?| trắc nghiệm |  A (Khuyên dùng): Tìm theo từ khóa trong tiêu đề (q), lọc theo người phụ trách (assignee_id), và lọc việc quá hạn (overdue=true|false) — bám sát các trường sẵn có và nhu cầu phổ biến trên app Todo.| ... |
| 2 |Câu 2: Tìm kiếm theo từ khóa q trên title nên so khớp như thế nào (đặc biệt với tiếng Việt và chuỗi rỗng)?  | trắc nghiệm| A (Khuyên dùng): Không phân biệt hoa/thường, có phân biệt dấu tiếng Việt (tìm chuỗi con bằng toLowerCase().includes(...)), bỏ khoảng trắng đầu/cuối của q; nếu q rỗng hoặc toàn khoảng trắng thì bỏ qua (coi như không lọc theo q). | ... |
| 3 |Định nghĩa việc "quá hạn" (overdue=true / overdue=false) so với ngày hôm nay (todayLocal()) nên tính thế nào?  | trắc nghiệm | A (Khuyên dùng): Một việc là quá hạn khi done === false và có due_date !== null và due_date < today (tức daysBetween(today, due_date) < 0; việc đến hạn đúng hôm nay chưa quá hạn, việc không có hạn hoặc đã xong không phải quá hạn). Khi đó overdue=false trả về phần còn lại (không quá hạn). | ... |
| 4 | Với tham số assignee_id, nên xử lý các trường hợp giá trị không hợp lệ, ID không tồn tại trong members.json, và việc chưa giao cho ai (assignee_id: null) như thế nào? | trắc nghiệm | A (Khuyên dùng):
assignee_id phải là số nguyên dương (kiểm tra bằng parseId); nếu sai định dạng (vd abc, 0, -1, rỗng) → trả 400 INVALID_QUERY.
Nếu là số nguyên dương nhưng không có thành viên đó trong members.json (vd 99) → trả 200 [] (vì đây là bộ lọc, không có việc khớp thì rỗng).
Không hỗ trợ lọc việc chưa gán (assignee_id=null / unassigned) trong phạm vi lần này. | ... |
| 5 | (câu cuối để chốt yêu cầu): Khi truyền nhiều tham số cùng lúc, thứ tự kết quả trả về và tham số lạ nên xử lý thế nào? | trắc nghiệm | A (Khuyên dùng):
Nhiều tham số (done, assignee_id, overdue, q) kết hợp theo AND (phải thỏa mãn tất cả).
Giữ nguyên thứ tự việc như trong data/tasks.json và định dạng trả về là mảng JSON như hiện tại (không sắp xếp lại, không phân trang).
Bỏ qua các tham số query lạ không hỗ trợ (vd ?foo=bar không báo lỗi), giữ đúng kiểu hoạt động hiện tại của GET /tasks. | ... |



## 2. Quyết định đã chốt

Mỗi quyết định một gạch đầu dòng, ghi kèm nguồn trong ngoặc (lời chị Linh, lời Hà, mình quyết, đề xuất của agent mình đồng ý). Ít nhất 5 quyết định.

- chọn A
- chọn A
- chọn A
- chọn A
- chọn A

## 3. Duyệt spec

- Tên tệp spec: ...
- `node check.mjs spec <tệp spec>` lần đầu (bản agent viết): ...
- Điều đã sửa khi duyệt (nhờ agent sửa hay tự sửa tay, sửa gì): ...
- `node check.mjs spec <tệp spec>` sau khi sửa: ...

## 4. Lập plan

- Tên tệp plan: ...
- `node check.mjs plan <tệp plan>`: ...
- Điều thấy khi đọc plan (task nào to, task nào thiếu lệnh kiểm, đã xử lý thế nào): ...

## 5. Số liệu

| Phần | Lượt gửi cho agent | Lần từ chối xin quyền | Agent có sửa src/ hay test/ không |
|---|---|---|---|
| Brainstorm | ... | ... | ... |
| Plan | ... | ... | ... |
