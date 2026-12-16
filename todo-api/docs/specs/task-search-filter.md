# Spec: Tìm kiếm và lọc danh sách việc trên `GET /tasks`

## User story

Là Hà (lập trình viên app di động của nhóm chị Linh), mình muốn tìm kiếm theo từ khóa trong tiêu đề và lọc danh sách việc theo người phụ trách, trạng thái hoàn thành và tình trạng quá hạn trên `GET /tasks`, để người dùng trên app nhanh chóng tìm đúng việc cần xử lý mà không phải cuộn xem toàn bộ danh sách.

## Thiết kế API (Cách 1 — mở rộng trực tiếp `GET /tasks`)

Giữ nguyên endpoint `GET /tasks` và mở rộng hàm `handleListTasks` trong `src/routes/tasks.js`, tận dụng lại các tiện ích sẵn có (`parseFlag`, `parseId`, `todayLocal`, `daysBetween`) và cập nhật bảng API trong `docs/api.md`.

### Tham số query hỗ trợ

Tất cả tham số đều tùy chọn và kết hợp theo logic **AND**. Các tham số query lạ không nằm trong bảng dưới đây được bỏ qua.

| Tham số | Giá trị hợp lệ | Quy tắc lọc | Khi không hợp lệ |
|---|---|---|---|
| `done` (đã có) | `true` hoặc `false` (`parseFlag`) | Giữ việc có `task.done === done`. | `400 INVALID_QUERY` |
| `assignee_id` | Số nguyên dương (`parseId`) | Giữ việc có `task.assignee_id === assigneeId`. Nếu ID hợp lệ nhưng không có thành viên tương ứng trong `members.json` thì trả `200 []`. | `400 INVALID_QUERY` (gồm rỗng, chữ, số thập phân, `<= 0`) |
| `overdue` | `true` hoặc `false` (`parseFlag`) | Việc được tính là quá hạn khi `task.done === false` **và** `task.due_date !== null` **và** `daysBetween(todayLocal(), task.due_date) < 0` (`due_date < today`). `overdue=true` giữ việc quá hạn; `overdue=false` giữ phần còn lại. | `400 INVALID_QUERY` |
| `q` | Chuỗi bất kỳ | Trim khoảng trắng đầu/cuối; nếu rỗng thì bỏ qua. Ngược lại giữ việc có `task.title.toLowerCase().includes(keyword.toLowerCase())` (không phân biệt hoa/thường, có phân biệt dấu tiếng Việt). | Không báo lỗi |

### Phản hồi

- **Thành công:** `HTTP 200`, mảng JSON các việc khớp, giữ nguyên cấu trúc trường (`id`, `title`, `assignee_id`, `due_date`, `done`) và giữ nguyên thứ tự như trong `data/tasks.json`.
- **Lỗi tham số:** `HTTP 400` với dạng chuẩn `{ "error": { "code": "INVALID_QUERY", "message": "..." } }`.

## Tiêu chí chấp nhận

Chạy từ thư mục `todo-api/` trên dữ liệu mẫu `data/tasks.json` (6 việc: `#1` Hà `2026-12-08` done, `#2` Nam `2026-12-10` open, `#3` Nam `2026-12-14` open, `#4` Linh `null` open, `#5` Hà `2026-12-13` open, `#6` Bình `2026-12-18` open).

### Tìm kiếm theo từ khóa (`q`)

1. **Tìm không phân biệt hoa/thường:**
   - Lệnh: `node scripts/try-request.js GET "/tasks?q=DEMO"`
   - Mong đợi: `HTTP 200`, trả về 1 việc: `#2` (`"Chuẩn bị dữ liệu demo"`).

2. **Tìm tiếng Việt có dấu (nhiều kết quả):**
   - Lệnh: `node scripts/try-request.js GET "/tasks?q=%C4%91%C4%83ng%20nh%E1%BA%ADp"`
   - Mong đợi: `HTTP 200`, trả về 2 việc theo đúng thứ tự: `#1` (`"Duyệt giao diện màn hình đăng nhập"`), `#5` (`"Sửa lỗi đăng nhập trên Android"`).

3. **Biên — có phân biệt dấu tiếng Việt:**
   - Lệnh: `node scripts/try-request.js GET "/tasks?q=dang%20nhap"`
   - Mong đợi: `HTTP 200`, trả về `[]`.

4. **Biên — `q` toàn khoảng trắng (hoặc rỗng) được bỏ qua:**
   - Lệnh: `node scripts/try-request.js GET "/tasks?q=%20%20"`
   - Mong đợi: `HTTP 200`, trả về đủ 6 việc: `#1`, `#2`, `#3`, `#4`, `#5`, `#6`.

### Lọc theo người phụ trách (`assignee_id`)

5. **Lọc đúng thành viên có việc:**
   - Lệnh: `node scripts/try-request.js GET "/tasks?assignee_id=3"`
   - Mong đợi: `HTTP 200`, trả về 2 việc của Hà: `#1`, `#5`.

6. **Biên — `assignee_id` hợp lệ nhưng không có trong `members.json`:**
   - Lệnh: `node scripts/try-request.js GET "/tasks?assignee_id=99"`
   - Mong đợi: `HTTP 200`, trả về `[]`.

7. **Biên — `assignee_id` không phải số nguyên dương (chữ hoặc `<= 0`):**
   - Lệnh: `node scripts/try-request.js GET "/tasks?assignee_id=abc"`
   - Mong đợi: `HTTP 400`, lỗi mã `INVALID_QUERY`.
   - Lệnh: `node scripts/try-request.js GET "/tasks?assignee_id=0"`
   - Mong đợi: `HTTP 400`, lỗi mã `INVALID_QUERY`.

### Lọc theo quá hạn (`overdue`)

8. **Lọc việc quá hạn (`overdue=true`) — loại việc đã xong, việc đến hạn hôm nay và việc không có hạn:**
   - Lệnh: `node scripts/try-request.js GET "/tasks?overdue=true" --today 2026-12-14`
   - Mong đợi: `HTTP 200`, trả về 2 việc: `#2` (`2026-12-10`), `#5` (`2026-12-13`). Không có `#1` (đã xong), `#3` (đúng hôm nay), `#4` (`due_date: null`), `#6` (chưa đến hạn).

9. **Lọc việc không quá hạn (`overdue=false`):**
   - Lệnh: `node scripts/try-request.js GET "/tasks?overdue=false" --today 2026-12-14`
   - Mong đợi: `HTTP 200`, trả về 4 việc: `#1`, `#3`, `#4`, `#6`.

10. **Biên — `overdue` sai giá trị:**
    - Lệnh: `node scripts/try-request.js GET "/tasks?overdue=yes"`
    - Mong đợi: `HTTP 400`, lỗi mã `INVALID_QUERY`.

### Kết hợp nhiều tham số và trường hợp biên khác

11. **Kết hợp AND (`assignee_id` + `done`):**
    - Lệnh: `node scripts/try-request.js GET "/tasks?assignee_id=3&done=false"`
    - Mong đợi: `HTTP 200`, trả về 1 việc: `#5`.

12. **Kết hợp AND (`assignee_id` + `overdue` + `q`):**
    - Lệnh: `node scripts/try-request.js GET "/tasks?assignee_id=2&overdue=true&q=demo" --today 2026-12-14`
    - Mong đợi: `HTTP 200`, trả về 1 việc: `#2`.

13. **Biên — kết hợp điều kiện mâu thuẫn (`done=true` và `overdue=true`):**
    - Lệnh: `node scripts/try-request.js GET "/tasks?done=true&overdue=true" --today 2026-12-14`
    - Mong đợi: `HTTP 200`, trả về `[]`.

14. **Biên — bỏ qua tham số lạ:**
    - Lệnh: `node scripts/try-request.js GET "/tasks?assignee_id=1&unknown=123"`
    - Mong đợi: `HTTP 200`, trả về 1 việc: `#4`.

15. **Biên — có tham số hợp lệ đi cùng tham số không hợp lệ:**
    - Lệnh: `node scripts/try-request.js GET "/tasks?done=false&assignee_id=-1"`
    - Mong đợi: `HTTP 400`, lỗi mã `INVALID_QUERY`.

## Ngoài phạm vi

- Tìm kiếm tiếng Việt không dấu (vd gõ `dang nhap` khớp `đăng nhập`) hoặc tìm mờ (fuzzy search).
- Lọc việc chưa giao cho ai (`assignee_id: null` / `unassigned`).
- Lọc theo khoảng ngày hạn (`due_before`, `due_after`, `due_date`).
- Sắp xếp lại danh sách kết quả (vd theo `due_date` hoặc `id`) hoặc phân trang (`limit`, `offset`, `page`).
- Thay đổi cấu trúc JSON trả về của `GET /tasks` hoặc thêm mã lỗi mới ngoài danh sách đã có trong `docs/api.md`.
- Chỉnh sửa dữ liệu trong `data/`, giao diện `tools/task-board/`, hoặc các route khác ngoài `GET /tasks`.
