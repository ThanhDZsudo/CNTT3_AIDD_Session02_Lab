const fs = require('node:fs');
const path = require('node:path');

const DATA_FILE = path.join(__dirname, 'todos.json');

function fail(message) {
  console.error(message);
  process.exit(1);
}

function loadData() {
  if (!fs.existsSync(DATA_FILE)) {
    return { nextId: 1, todos: [] };
  }
  let raw;
  try {
    raw = fs.readFileSync(DATA_FILE, 'utf8');
  } catch (err) {
    fail(`Lỗi đọc dữ liệu: ${err.message}`);
  }
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.todos) || typeof parsed.nextId !== 'number') {
      fail('Lỗi định dạng tệp dữ liệu todos.json.');
    }
    return parsed;
  } catch {
    fail('Lỗi phân tích tệp dữ liệu todos.json.');
  }
}

function saveData(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2) + '\n', 'utf8');
  } catch (err) {
    fail(`Lỗi ghi dữ liệu: ${err.message}`);
  }
}

function parseId(raw) {
  if (typeof raw !== 'string' || !/^[1-9]\d*$/.test(raw)) {
    return null;
  }
  const num = Number(raw);
  return Number.isSafeInteger(num) ? num : null;
}

function isValidDateString(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    return false;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }
  const utcDate = new Date(Date.UTC(year, month - 1, day));
  return (
    utcDate.getUTCFullYear() === year &&
    utcDate.getUTCMonth() === month - 1 &&
    utcDate.getUTCDate() === day
  );
}

function cmdAdd(args) {
  if (args.length === 0) {
    fail('Thiếu tên việc.');
  }
  let title = null;
  let due = null;

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--due') {
      if (due !== null) {
        fail('Tham số --due bị lặp.');
      }
      if (i + 1 >= args.length) {
        fail('Thiếu ngày hạn sau --due.');
      }
      const dateStr = args[i + 1];
      if (!isValidDateString(dateStr)) {
        fail(`Ngày hạn không hợp lệ (cần YYYY-MM-DD): ${dateStr}`);
      }
      due = dateStr;
      i += 1;
    } else if (title === null) {
      title = arg;
    } else {
      fail('Tham số không hợp lệ cho lệnh add.');
    }
  }

  if (typeof title !== 'string' || title.trim() === '') {
    fail('Tên việc không được rỗng.');
  }

  const data = loadData();
  const todo = {
    id: data.nextId,
    title,
    done: false,
  };
  if (due !== null) {
    todo.due = due;
  }
  data.nextId += 1;
  data.todos.push(todo);
  saveData(data);
  console.log(`Đã thêm #${todo.id}: ${todo.title}`);
}

function cmdList(args) {
  if (args.length > 0) {
    fail('Lệnh list không nhận thêm tham số.');
  }
  const data = loadData();
  if (data.todos.length === 0) {
    console.log('Chưa có việc nào.');
    return;
  }
  const sorted = [...data.todos].sort((a, b) => a.id - b.id);
  for (const todo of sorted) {
    const mark = todo.done ? 'x' : ' ';
    const dueSuffix = todo.due ? ` (hạn ${todo.due})` : '';
    console.log(`#${todo.id} [${mark}] ${todo.title}${dueSuffix}`);
  }
}

function cmdDone(args) {
  if (args.length !== 1) {
    fail('Cách dùng: node todo.js done <số>');
  }
  const id = parseId(args[0]);
  if (id === null) {
    fail(`Số việc không hợp lệ: ${args[0]}`);
  }
  const data = loadData();
  const todo = data.todos.find((item) => item.id === id);
  if (!todo) {
    fail(`Không tìm thấy việc #${id}.`);
  }
  todo.done = true;
  saveData(data);
  console.log(`Đã xong #${todo.id}: ${todo.title}`);
}

function cmdRename(args) {
  if (args.length !== 2) {
    fail('Cách dùng: node todo.js rename <số> "<tên mới>"');
  }
  const id = parseId(args[0]);
  if (id === null) {
    fail(`Số việc không hợp lệ: ${args[0]}`);
  }
  const newTitle = args[1];
  if (typeof newTitle !== 'string' || newTitle.trim() === '') {
    fail('Tên việc không được rỗng.');
  }
  const data = loadData();
  const todo = data.todos.find((item) => item.id === id);
  if (!todo) {
    fail(`Không tìm thấy việc #${id}.`);
  }
  todo.title = newTitle;
  saveData(data);
  console.log(`Đã đổi tên #${todo.id}: ${todo.title}`);
}

function cmdDelete(args) {
  if (args.length !== 1) {
    fail('Cách dùng: node todo.js delete <số>');
  }
  const id = parseId(args[0]);
  if (id === null) {
    fail(`Số việc không hợp lệ: ${args[0]}`);
  }
  const data = loadData();
  const idx = data.todos.findIndex((item) => item.id === id);
  if (idx === -1) {
    fail(`Không tìm thấy việc #${id}.`);
  }
  const [removed] = data.todos.splice(idx, 1);
  saveData(data);
  console.log(`Đã xóa #${removed.id}: ${removed.title}`);
}

function main() {
  const [command, ...args] = process.argv.slice(2);
  if (!command) {
    fail('Thiếu lệnh. Các lệnh hợp lệ: add, list, done, rename, delete.');
  }
  switch (command) {
    case 'add':
      cmdAdd(args);
      break;
    case 'list':
      cmdList(args);
      break;
    case 'done':
      cmdDone(args);
      break;
    case 'rename':
      cmdRename(args);
      break;
    case 'delete':
      cmdDelete(args);
      break;
    default:
      fail(`Lệnh không hợp lệ: ${command}. Các lệnh hợp lệ: add, list, done, rename, delete.`);
  }
}

main();
