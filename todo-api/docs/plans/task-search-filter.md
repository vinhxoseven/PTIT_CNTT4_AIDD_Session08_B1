Spec: docs/specs/task-search-filter.md

# Plan: Tìm kiếm và lọc danh sách việc trên `GET /tasks`

### Task 1: Thêm lọc `assignee_id` vào `handleListTasks`

**Files:**
- Modify: `src/routes/tasks.js`

**Interfaces:**
- Consumes: `parseId`, `parseFlag` từ `src/utils/input.js`; `sendError`, `sendJson` từ `src/utils/http.js`; `readTasks` từ `src/store.js`; hàm `handleListTasks` hiện có trong `src/routes/tasks.js`
- Produces: `handleListTasks` hỗ trợ thêm tham số query `assignee_id` (số nguyên dương, kết hợp AND với `done`, bỏ qua tham số lạ, trả `400 INVALID_QUERY` khi không hợp lệ)

**Các bước:**
1. Trong `handleListTasks` tại `src/routes/tasks.js`, giữ nguyên logic kiểm tra và lọc `done` hiện có.
2. Khi `query.has('assignee_id')`, phân tích giá trị bằng `parseId(query.get('assignee_id'))`.
3. Nếu kết quả là `null`, trả ngay `sendError(res, 400, 'INVALID_QUERY', 'Tham số assignee_id phải là số nguyên dương.')`.
4. Nếu hợp lệ, lọc danh sách `tasks = tasks.filter(t => t.assignee_id === assigneeId)` (không kiểm tra tồn tại trong `members.json` để ID hợp lệ nhưng không có thành viên trả về `200 []`).
5. Không xử lý các tham số query ngoài danh sách hỗ trợ để tự động bỏ qua tham số lạ, và không xuất thêm hàm phụ nào từ `src/routes/tasks.js`.

Run: `node scripts/try-request.js GET "/tasks?assignee_id=3"; node scripts/try-request.js GET "/tasks?assignee_id=99"; node scripts/try-request.js GET "/tasks?assignee_id=abc"; node scripts/try-request.js GET "/tasks?assignee_id=0"; node scripts/try-request.js GET "/tasks?assignee_id=3&done=false"; node scripts/try-request.js GET "/tasks?assignee_id=1&unknown=123"; node scripts/try-request.js GET "/tasks?done=false&assignee_id=-1"`
Expected: Lần lượt trả về: (1) `HTTP 200` với 2 việc `#1`, `#5`; (2) `HTTP 200` với `[]`; (3) `HTTP 400` với `error.code` là `"INVALID_QUERY"`; (4) `HTTP 400` với `error.code` là `"INVALID_QUERY"`; (5) `HTTP 200` với 1 việc `#5`; (6) `HTTP 200` với 1 việc `#4`; (7) `HTTP 400` với `error.code` là `"INVALID_QUERY"`.

---

### Task 2: Thêm lọc `overdue` vào `handleListTasks`

**Files:**
- Modify: `src/routes/tasks.js`

**Interfaces:**
- Consumes: `todayLocal`, `daysBetween` từ `src/utils/date.js`; `parseFlag` từ `src/utils/input.js`; `handleListTasks` đã mở rộng ở Task 1
- Produces: `handleListTasks` hỗ trợ thêm tham số query `overdue` (`true`/`false`), tính quá hạn theo `todayLocal()` và `daysBetween`, kết hợp AND với `done` và `assignee_id`

**Các bước:**
1. Import thêm `todayLocal`, `daysBetween` từ `../utils/date` ở đầu tệp `src/routes/tasks.js` (không dùng `new Date()` hay `Date.now()`).
2. Trong `handleListTasks`, khi `query.has('overdue')`, phân tích giá trị bằng `parseFlag(query.get('overdue'))`.
3. Nếu kết quả là `undefined`, trả ngay `sendError(res, 400, 'INVALID_QUERY', 'Tham số overdue chỉ nhận true hoặc false.')`.
4. Nếu hợp lệ, lấy ngày hôm nay một lần bằng `const today = todayLocal();`, xác định một việc quá hạn khi `t.done === false && t.due_date !== null && daysBetween(today, t.due_date) < 0`, rồi lọc `tasks = tasks.filter(t => isOverdue === overdue)`.

Run: `node scripts/try-request.js GET "/tasks?overdue=true" --today 2026-12-14; node scripts/try-request.js GET "/tasks?overdue=false" --today 2026-12-14; node scripts/try-request.js GET "/tasks?overdue=yes"; node scripts/try-request.js GET "/tasks?done=true&overdue=true" --today 2026-12-14`
Expected: Lần lượt trả về: (1) `HTTP 200` với 2 việc `#2` (`due_date: "2026-12-10"`), `#5` (`due_date: "2026-12-13"`); (2) `HTTP 200` với 4 việc `#1`, `#3`, `#4`, `#6`; (3) `HTTP 400` với `error.code` là `"INVALID_QUERY"`; (4) `HTTP 200` với `[]`.

---

### Task 3: Thêm tìm kiếm từ khóa `q` vào `handleListTasks`

**Files:**
- Modify: `src/routes/tasks.js`

**Interfaces:**
- Consumes: `handleListTasks` đã mở rộng ở Task 1 và Task 2
- Produces: `handleListTasks` hỗ trợ đầy đủ 4 tham số query `done`, `assignee_id`, `overdue`, `q` kết hợp AND, giữ nguyên cấu trúc trường và thứ tự việc trong `data/tasks.json`

**Các bước:**
1. Trong `handleListTasks` tại `src/routes/tasks.js`, sau khi đã kiểm tra hợp lệ các tham số `done`, `assignee_id`, `overdue`, kiểm tra `if (query.has('q'))`.
2. Lấy `const keyword = query.get('q').trim();`.
3. Nếu `keyword !== ''`, chuyển về chữ thường `const lower = keyword.toLowerCase();` và lọc `tasks = tasks.filter(t => t.title.toLowerCase().includes(lower));` (không bỏ dấu tiếng Việt).
4. Nếu `keyword === ''` (chuỗi rỗng hoặc toàn khoảng trắng), bỏ qua bộ lọc `q` và không báo lỗi.

Run: `node scripts/try-request.js GET "/tasks?q=DEMO"; node scripts/try-request.js GET "/tasks?q=%C4%91%C4%83ng%20nh%E1%BA%ADp"; node scripts/try-request.js GET "/tasks?q=dang%20nhap"; node scripts/try-request.js GET "/tasks?q=%20%20"; node scripts/try-request.js GET "/tasks?assignee_id=2&overdue=true&q=demo" --today 2026-12-14`
Expected: Lần lượt trả về: (1) `HTTP 200` với 1 việc `#2` (`"Chuẩn bị dữ liệu demo"`); (2) `HTTP 200` với 2 việc theo đúng thứ tự `#1` (`"Duyệt giao diện màn hình đăng nhập"`), `#5` (`"Sửa lỗi đăng nhập trên Android"`); (3) `HTTP 200` với `[]`; (4) `HTTP 200` với đủ 6 việc `#1`, `#2`, `#3`, `#4`, `#5`, `#6`; (5) `HTTP 200` với 1 việc `#2`.

---

### Task 4: Tạo bộ test tự động cho tìm kiếm và lọc `GET /tasks`

**Files:**
- Create: `test/task-search-filter.test.js`

**Interfaces:**
- Consumes: `startApp` từ `test/test-helpers.js`; hành vi `GET /tasks` đã cài đặt ở Task 1, Task 2 và Task 3
- Produces: Tệp test mới `test/task-search-filter.test.js` kiểm tra toàn bộ 15 tiêu chí chấp nhận của spec trên dữ liệu cách ly (không sửa `test/tasks.test.js`, `test/reports.test.js`, `test/test-helpers.js` hay `data/`)

**Các bước:**
1. Tạo tệp `test/task-search-filter.test.js` sử dụng `node:test`, `node:assert/strict` và `startApp` từ `./test-helpers`. Luôn gọi `await app.close()` trong khối `finally` của mỗi test để đóng server và dọn thư mục tạm.
2. Khai báo bộ dữ liệu mẫu 6 việc giống cấu trúc trong spec (`#1`–`#6`, kèm `members` 4 thành viên `#1`–`#4` và `today: '2026-12-14'`).
3. Viết nhóm test cho `q`: không phân biệt hoa/thường (`q=DEMO` -> `[2]`), tiếng Việt có dấu giữ đúng thứ tự (`q=%C4%91%C4%83ng%20nh%E1%BA%ADp` -> `[1, 5]`), phân biệt dấu (`q=dang%20nhap` -> `[]`), toàn khoảng trắng/rỗng (`q=%20%20` và `q=` -> `[1, 2, 3, 4, 5, 6]`).
4. Viết nhóm test cho `assignee_id`: có việc (`assignee_id=3` -> `[1, 5]`), không có thành viên (`assignee_id=99` -> `[]`), giá trị sai (`assignee_id=abc`, `assignee_id=0`, `assignee_id=-1`, `assignee_id=` -> `400 INVALID_QUERY`).
5. Viết nhóm test cho `overdue`: `overdue=true` -> `[2, 5]`, `overdue=false` -> `[1, 3, 4, 6]`, giá trị sai (`overdue=yes` -> `400 INVALID_QUERY`).
6. Viết nhóm test kết hợp nhiều tham số và biên: `assignee_id=3&done=false` -> `[5]`, `assignee_id=2&overdue=true&q=demo` -> `[2]`, `done=true&overdue=true` -> `[]`, `assignee_id=1&unknown=123` -> `[4]`, `done=false&assignee_id=-1` -> `400 INVALID_QUERY`.

Run: `node --test test/task-search-filter.test.js`
Expected: Tất cả các test case trong `test/task-search-filter.test.js` in kết quả `pass`, `fail 0`, exit code `0`.

---

### Task 5: Cập nhật tài liệu API trong `docs/api.md` và chạy kiểm tra toàn dự án

**Files:**
- Modify: `docs/api.md`

**Interfaces:**
- Consumes: Hợp đồng tham số query của `GET /tasks` từ Task 1, Task 2, Task 3 và bộ test mới từ Task 4
- Produces: Bảng API trong `docs/api.md` cập nhật đầy đủ các tham số query của `GET /tasks` (`done`, `assignee_id`, `overdue`, `q`) mà không thay đổi cấu trúc việc hay danh sách mã lỗi

**Các bước:**
1. Mở `docs/api.md`, cập nhật dòng `| GET | /tasks | ... |` ở cột "Trả về" để liệt kê rõ các tham số lọc/tìm kiếm tùy chọn kết hợp AND: `?done=true|false`, `?assignee_id=<số nguyên dương>`, `?overdue=true|false`, `?q=<từ khóa>`.
2. Giữ nguyên cột "Lỗi" là `400 INVALID_QUERY`, giữ nguyên ví dụ JSON của một việc và danh sách mã lỗi đang dùng.

Run: `npm run check`
Expected: Dòng đầu in `Kiểm tên: 0 lỗi.`; toàn bộ test trong `test/reports.test.js`, `test/tasks.test.js` và `test/task-search-filter.test.js` đều báo `pass`, `fail 0`, exit code `0`.
