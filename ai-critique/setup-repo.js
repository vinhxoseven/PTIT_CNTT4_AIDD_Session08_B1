// Dựng repo todo-sort cho bài phản biện. Đứng trong thư mục ai-critique rồi gõ:  node setup-repo.js
// Repo có 3 commit: todo-api có AGENTS.md của nhóm, spec agent viết sau buổi hỏi đáp, plan agent lập từ spec
// (linh-request.txt, agent-session.txt). Tác giả và ngày cố định nên mã commit giống nhau
// trên mọi máy. Không sửa tệp này.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const here = __dirname;
const base = path.join(here, '..', 'starter', 'todo-api-base');
const dest = path.resolve(process.argv[2] || path.join(here, 'todo-sort'));
if (fs.existsSync(dest)) {
  console.log(`Đã có ${dest}. Muốn dựng lại từ đầu thì đổi tên hoặc xóa thư mục đó trước.`);
  process.exit(1);
}

function copyTree(source, target) {
  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    const a = path.join(source, entry.name);
    const b = path.join(target, entry.name);
    if (entry.isDirectory()) {
      fs.mkdirSync(b, { recursive: true });
      copyTree(a, b);
    } else fs.copyFileSync(a, b);
  }
}

function git(args, person, email, date) {
  const env = { ...process.env };
  if (person) {
    Object.assign(env, {
      GIT_AUTHOR_NAME: person, GIT_AUTHOR_EMAIL: email, GIT_AUTHOR_DATE: date,
      GIT_COMMITTER_NAME: person, GIT_COMMITTER_EMAIL: email, GIT_COMMITTER_DATE: date,
    });
  }
  return execFileSync('git', ['-c', 'core.autocrlf=false', '-c', 'core.quotepath=false', ...args], {
    cwd: dest, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
  });
}

fs.mkdirSync(dest, { recursive: true });
git(['init', '-q', '-b', 'main']);
git(['config', 'core.autocrlf', 'false']);
git(['config', 'core.quotepath', 'false']);

copyTree(base, dest);
git(['add', '-A']);
git(['commit', '-q', '-m', 'Chuẩn bị: todo-api có AGENTS.md'], 'Linh', 'linh@example.com', '2026-12-16T08:00:00+07:00');

const SPEC = path.join('docs', 'specs', 'sort-tasks.md');
const PLAN = path.join('docs', 'plans', 'sort-tasks.md');
for (const [file, title, time] of [[SPEC, 'Spec: sắp xếp danh sách việc', '10:00'], [PLAN, 'Plan: sắp xếp danh sách việc', '10:30']]) {
  fs.mkdirSync(path.join(dest, path.dirname(file)), { recursive: true });
  fs.copyFileSync(path.join(here, 'source', file), path.join(dest, file));
  git(['add', '-A']);
  git(['commit', '-q', '-m', title], 'Nam', 'nam@example.com', `2026-12-16T${time}:00+07:00`);
}

console.log(`Đã dựng repo ${dest}`);
console.log(git(['log', '--oneline']).trim());
