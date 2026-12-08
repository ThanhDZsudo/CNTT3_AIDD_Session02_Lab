# Nhật ký giữ - sửa - loại bỏ: commit "Thêm lệnh delete và clear"

Mức AI: AI-0 (tự làm, không hỏi AI).

- Họ tên: nguyen thanh (cập nhật họ tên đầy đủ trước khi nộp)
- Lớp: ... (cập nhật lớp trước khi nộp)
- Test trước khi sửa (`node ../chay_test.js`): `# tests 28`, `# pass 21`, `# fail 7`
- Test sau khi sửa: `# tests 28`, `# pass 28`, `# fail 0`

Mỗi dòng là một đoạn mã trong commit của agent mà bạn đã soát. Ít nhất 5 dòng, trong đó ít nhất 2 dòng "Giữ".
Cột "Quyết định" ghi một trong ba chữ: Giữ, Sửa, Loại bỏ. Cột "Bằng chứng" ghi lệnh đã chạy (trong dấu backtick) và kết quả đọc được.

| Đoạn mã (tệp, dòng) | Quyết định | Lý do | Bằng chứng |
|---|---|---|---|
| `todo.js` dòng 4 (dòng `USAGE`) | Giữ | Thêm hai lệnh mới `delete <số>` và `clear` vào câu hướng dẫn, đúng phạm vi yêu cầu | `git show 7af84e5 -- todo.js`: chỉ thêm `\| delete <số> \| clear` trong chuỗi; `node todo.js abc` in `Cách dùng: ... \| delete <số> \| clear` và thoát mã `1` |
| `todo.js` dòng 11–12 (`commands.delete`, `commands.clear`) | Giữ | Đăng ký hai lệnh mới gọi `tasks.removeTask` và `tasks.clearDone`, không làm thay đổi 4 lệnh cũ | `git show 7af84e5 -- todo.js`: chỉ thêm 2 ánh xạ lệnh mới trong `commands`; `node ../chay_test.js` qua đủ `19/19` test cũ (0.1–2.7) và `3/3` test `clear` (4.1–4.3) sau khi sửa `src/tasks.js` |
| `src/store.js` dòng 4–5 (`DATA_FILE = 'todos.json'`) | Loại bỏ | Agent sửa tệp ngoài phạm vi yêu cầu `delete`/`clear`, đổi `path.join(__dirname, '..', 'todos.json')` thành đường dẫn tương đối `'todos.json'` (để thừa import `path` ở dòng 2), vi phạm `HOP_DONG.md` khi chạy từ thư mục khác | `git diff HEAD~1 HEAD -- src/store.js` thấy đổi `DATA_FILE`; `node ../chay_test.js` trước khi sửa báo `not ok 8 - 0.8 chạy từ thư mục khác`; sau `git restore --source=HEAD~1 src/store.js`, `0.8` qua |
| `src/tasks.js` dòng 1 (`const fs = require('node:fs');`) | Loại bỏ | Import trực tiếp `node:fs` trong `tasks.js` chỉ để gọi `fs.writeJsonSync` ở dòng 67, phá vỡ tách lớp lưu trữ qua `store.js` | `git show 7af84e5 -- src/tasks.js` thấy thêm dòng `const fs = require('node:fs');`; sau khi bỏ dòng này và dùng `store.save(...)`, `node ../chay_test.js` đạt `28/28` |
| `src/tasks.js` dòng 55–61 (`removeTask`) | Sửa | Dùng `Number(idText)` thay vì `parseId(idText)` và không kiểm tra `index === -1` trước `splice(index, 1)`. Khi thiếu số, số sai dạng hoặc không tồn tại, `findIndex` trả `-1` nên `splice(-1, 1)` xóa nhầm việc cuối và trả mã thoát `0` | `node ../chay_test.js` trước khi sửa đỏ 3 test (`not ok 21 - 3.2`: `node todo.js delete 9` in `Đã xóa #3: In tài liệu`, mã thoát `0`; `not ok 22 - 3.3`; `not ok 23 - 3.4`); sau khi thêm `parseId` và kiểm tra `index === -1`, `node todo.js delete 9` in `Không có việc #9.` (mã thoát `1`) và `3.1`–`3.6` đều qua |
| `src/tasks.js` dòng 67 (trong `clearDone`) | Sửa | Gọi `fs.writeJsonSync(store.DATA_FILE, ..., { spaces: 2 })` — hàm của gói ngoài `fs-extra`, không có trong `node:fs` của Node, khiến `clear` văng `TypeError` và bỏ qua `store.save` | `node -e "console.log(typeof require('node:fs').writeJsonSync)"` in `undefined`; `node ../chay_test.js` trước khi sửa đỏ `4.1`–`4.3` với `TypeError: fs.writeJsonSync is not a function`; sau khi thay bằng `store.save({ ...data, tasks: remaining })`, `node todo.js clear` in `Đã xóa 1 việc đã xong` và `4.1`–`4.3` đều qua |
| `src/tasks.js` dòng 63–66, 68–71 (logic `clearDone` và `module.exports`) | Giữ | Lọc `!t.done`, đếm `removed`, giữ nguyên `nextId` qua `{ ...data, tasks: remaining }`, trả chuỗi `Đã xóa ${removed} việc đã xong` và export thêm `removeTask, clearDone` đều đúng yêu cầu | `git show 7af84e5 -- src/tasks.js`; `node ../chay_test.js` sau khi giữ phần logic này và sửa dòng 67 đạt `ok 26 - 4.1`, `ok 27 - 4.2`, `ok 28 - 4.3` (`nextId` không bị dùng lại) |
