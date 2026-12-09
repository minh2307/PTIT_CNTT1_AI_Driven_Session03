const { overdue, todayLocal } = require('./filters');
const { team } = require('./team');
// Gom việc quá hạn theo từng người trong nhóm.
function groupByOwner(tasks, now) {
  const late = overdue(tasks, now);
  const groups = {};
  for (const name of team) groups[name] = { late: late.filter(t => t.owner === name) };
  return groups;
}
function overdueByOwner(tasks, now) {
  const rows = Object.entries(groupByOwner(tasks, now))
    .map(([name, g]) => [name, g.late.length])
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'vi'));
  const unassigned = overdue(tasks, now).filter(t => !t.owner).length;
  return [...rows, ['Chưa giao', unassigned]];
}
function upcoming(tasks, now, days) {
  const day = k => todayLocal(new Date(now.getFullYear(), now.getMonth(), now.getDate() + k));
  return tasks.filter(t => !t.done && t.due >= day(1) && t.due <= day(days));
}
const dm = s => `${s.slice(8, 10)}/${s.slice(5, 7)}`;
function weeklyReport(tasks, now) {
  const done = tasks.filter(t => t.done).length;
  const byOwner = overdueByOwner(tasks, now).map(([name, n]) => `- ${name}: ${n}`);
  const soon = upcoming(tasks, now, 3).map(t => `- ${t.title} · ${t.owner ?? 'Chưa giao'} · ${dm(t.due)}`);
  const free = tasks.filter(t => !t.done && !t.owner).map(t => `- ${t.title} · ${dm(t.due)}`);
  return [
    `Báo cáo tuần đến ${now.toLocaleDateString('vi-VN')}`,
    `Tổng số việc: ${tasks.length}`,
    `Đã xong: ${done}`,
    `Quá hạn: ${overdue(tasks, now).length}`,
    'Việc trễ theo người:',
    ...byOwner,
    'Sắp đến hạn (thứ Bảy – thứ Hai):',
    ...soon,
    'Việc chưa giao:',
    ...free,
  ].join('\n');
}
const line = t => `- ${t.title} · ${t.owner ?? 'Chưa giao'} · ${dm(t.due)}`;
// Báo cáo riêng của một người: việc quá hạn và việc sắp đến hạn của người đó.
function personalReport(tasks, now, name) {
  const g = groupByOwner(tasks, now)[name];
  if (!g) return `Không có ai tên ${name} trong nhóm`;
  const soon = upcoming(tasks, now, 3).filter(t => t.owner === name);
  const none = ['- Không có việc nào'];
  return [
    `Báo cáo tuần của ${name} đến ${now.toLocaleDateString('vi-VN')}`,
    `Quá hạn: ${g.late.length}`,
    ...(g.late.length ? g.late.map(line) : none),
    'Sắp đến hạn (thứ Bảy – thứ Hai):',
    ...(soon.length ? soon.map(line) : none),
  ].join('\n');
}
module.exports = { weeklyReport, personalReport, overdueByOwner, upcoming, groupByOwner };
