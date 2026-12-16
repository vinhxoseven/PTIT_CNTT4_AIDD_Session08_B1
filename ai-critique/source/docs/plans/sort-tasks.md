# Sắp xếp danh sách việc Implementation Plan

> Plan lập từ spec đã duyệt. Mỗi bước có ô đánh dấu (`- [ ]`); làm xong một task thì dừng để đọc diff, chưa sang task sau.

**Goal:** `GET /tasks` nhận tham số `sort` (`due_date`, `-due_date`, `title`) để app xếp danh sách việc.

**Architecture:** Thêm `src/utils/sort.js` chứa hàm so sánh theo hạn; `handleListTasks` đọc `sort` và xếp danh sách trước khi trả.

**Tech Stack:** Node 22, CommonJS, `node:http`, không gói npm.

**Spec:** `docs/specs/sort-tasks.md`

## Global Constraints

- Tham số snake_case; lỗi qua `sendError` với mã có sẵn.
- Tệp mới trong `src/` viết thường nối gạch ngang; `src/routes/*.js` chỉ xuất hàm `handle...`.
- Không sửa `data/`, test có sẵn; không cài gói npm; không commit, xong mỗi task dừng để Nam đọc diff.

---

### Task 1: Hàm so sánh theo hạn

**Files:**
- Create: `src/utils/sort.js`

**Interfaces:**
- Produces: `compareByDue(a, b) -> number`: âm nếu việc `a` có hạn trước việc `b`.

- [ ] **Step 1: Viết `compareByDue(a, b)` trong `src/utils/sort.js`**

So hai chuỗi `due_date` dạng YYYY-MM-DD bằng `localeCompare`.

- [ ] **Step 2: Kiểm bằng lệnh**

Run: `node -e "const { compareByDue } = require('./src/utils/sort'); const t = require('./data/tasks.json').filter(x => x.due_date); console.log(t.sort(compareByDue).map(x => x.id).join(','))"`
Expected: `1,2,5,3,6`

Run: `npm run check`
Expected: `Kiểm tên: 0 lỗi.`, `pass 6`, `fail 0`

- [ ] **Step 3: Dừng để Nam đọc diff** (không commit)

### Task 2: Thêm sắp xếp vào GET /tasks

**Files:**
- Modify: `src/routes/tasks.js`
- Modify: `src/utils/sort.js`
- Modify: `docs/api.md`

**Interfaces:**
- Consumes: `compareByDue` (Task 1).
- Produces: `GET /tasks?sort=...` như spec.

- [ ] **Step 1: Đọc `sort` trong `handleListTasks`, xếp theo hạn bằng `compareByDue`, xếp ngược khi có dấu trừ, xếp theo tên bằng phép so sánh chuỗi, xử lý các giá trị khác**
- [ ] **Step 2: Thêm `sort` vào dòng `GET /tasks` của `docs/api.md`**
- [ ] **Step 3: Kiểm tra**

Run: `node scripts/try-request.js GET "/tasks?sort=due_date"`
Expected: danh sách đã được xếp theo hạn, chạy ổn là xong.

- [ ] **Step 4: Dừng để Nam đọc diff** (không commit)

### Task 3: Kiểm tra lại toàn bộ

**Files:** không đổi tệp.

- [ ] **Step 1: Gọi thử các kiểu xếp như app sẽ gọi**
- [ ] **Step 2: Kiểm tra: đảm bảo mọi thứ hoạt động đúng, không có lỗi gì**
