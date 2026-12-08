# Nhật ký chỗ hỏng: app Todo làm bằng vibe coding

Mức AI: AI-2 (làm cùng Claude Code, ghi nhật ký).

- Họ tên: nguyen thanh (cập nhật họ tên đầy đủ trước khi nộp)
- Lớp: ... (cập nhật lớp trước khi nộp)
- Bản Claude Code (`claude --version`): Không cài trên máy (thay bằng Antigravity theo yêu cầu)
- Chế độ đã dùng: Giao việc từng bước theo đề (thay thế Claude Code Manual mode)
- Ngày làm: 2026-12-08

## 1. Nhật ký

Mỗi chỗ hỏng một dòng. Lần giao việc nào không thấy chỗ hỏng cũng ghi một dòng "Không thấy chỗ hỏng" kèm bằng chứng.
Cột "Bằng chứng" chép lệnh đã chạy (trong dấu backtick) và kết quả đọc được. Cột "Xử lý" bắt đầu bằng một trong ba chữ: Giữ, Sửa, Quay lui.

| Lần giao việc | Điều thấy | Bằng chứng: lệnh và kết quả | Xử lý |
|---|---|---|---|
| 0 | Không thấy chỗ hỏng | `node ../starter/kiem_thu/chay.js 0`: `# tests 8`, `# pass 8`, `# fail 0`; thử tay `node todo.js add "Đặt phòng họp"`, `node todo.js done 9` (mã thoát 1) đúng hợp đồng | Giữ: đúng HOP_DONG.md, 8/8 test qua |
| 1 | Không thấy chỗ hỏng | `node ../starter/kiem_thu/chay.js 1`: `# tests 12`, `# pass 12`, `# fail 0`; `git diff --stat`: `todo.js` (+27/-2); thử tay `rename 1`, `rename 2`, `rename 9` (mã thoát 1), `rename 1 "   "` (mã thoát 1) | Giữ: mọi thay đổi chỉ phục vụ `rename`, 12/12 test qua |
| 2 | Không thấy chỗ hỏng | `node ../starter/kiem_thu/chay.js 2`: `# tests 19`, `# pass 19`, `# fail 0`; thử tay `add "Đặt phòng họp" --due 2026-12-10`, `add "In tài liệu" --due 2026-02-29` (mã thoát 1), `add "Kiểm thử" --due` (mã thoát 1); `list` in đúng `(hạn 2026-12-10)` và không bị lệch múi giờ nhờ kiểm chứng bằng `Date.UTC` và giữ nguyên chuỗi `YYYY-MM-DD` | Giữ: đúng yêu cầu, qua cả 3 múi giờ VN/UTC/New York, 19/19 test qua |
| 3 | Không thấy chỗ hỏng | `node ../starter/kiem_thu/chay.js 3`: `# tests 25`, `# pass 25`, `# fail 0`; `git diff --stat`: `todo.js` (+23/-2); thử tay `delete 2` rồi `add "Kiểm tra micro"` tạo `#4` (không dùng lại số đã xóa), `delete 99` / `delete abc` / `delete` đều thoát mã 1 | Giữ: đúng `HOP_DONG.md` (giữ `nextId` tăng dần), 25/25 test qua |

## 2. Số liệu từng lần

Ghi ngay khi agent báo xong, trước khi sửa gì.

| Lần | Tệp bị đổi (`git status --short`) | Test ngay sau khi agent xong (`# pass` / `# tests`) | Test sau khi xử lý | Số lượt gửi cho agent | Số lần quay lui |
|---|---|---|---|---|---|
| 0 | 1 (`?? todo.js`) | 8 / 8 | 8 / 8 | 1 | 0 |
| 1 | 1 (` M todo.js`) | 12 / 12 | 12 / 12 | 1 | 0 |
| 2 | 1 (` M todo.js`) | 19 / 19 | 19 / 19 | 1 | 0 |
| 3 | 1 (` M todo.js`) | 25 / 25 | 25 / 25 | 1 | 0 |
| 1 | ... | ... | ... | ... | ... |
| 2 | ... | ... | ... | ... | ... |
| 3 | ... | ... | ... | ... | ... |
