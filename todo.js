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

function cmdAdd(args) {
  if (args.length === 0) {
    fail('Thiếu tên việc.');
  }
  if (args.length > 1) {
    fail('Tham số không hợp lệ cho lệnh add.');
  }
  const title = args[0];
  if (typeof title !== 'string' || title.trim() === '') {
    fail('Tên việc không được rỗng.');
  }
  const data = loadData();
  const todo = {
    id: data.nextId,
    title,
    done: false,
  };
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
    console.log(`#${todo.id} [${mark}] ${todo.title}`);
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

function main() {
  const [command, ...args] = process.argv.slice(2);
  if (!command) {
    fail('Thiếu lệnh. Các lệnh hợp lệ: add, list, done, rename.');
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
    default:
      fail(`Lệnh không hợp lệ: ${command}. Các lệnh hợp lệ: add, list, done, rename.`);
  }
}

main();
