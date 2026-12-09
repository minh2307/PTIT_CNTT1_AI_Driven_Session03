const test = require('node:test');
const assert = require('node:assert');
const { tasks } = require('../src/tasks');
const { weeklyReport, personalReport } = require('../src/report');
// Test của giảng viên, viết từ tiêu chí hoàn thành của hai việc.
const now = new Date(2026, 11, 11, 17, 0);
test('báo cáo tuần: phần Việc chưa giao ở cuối', () =>
  assert.deepStrictEqual(weeklyReport(tasks, now).split('\n').slice(-2), ['Việc chưa giao:', '- Cập nhật thư viện · 10/12']));
test('Việc chưa giao: không ghi việc đã xong', () => {
  const list = [
    { id: 'A', title: 'Viết tài liệu', owner: null, due: '2026-12-12', done: true },
    { id: 'B', title: 'Dọn thư mục', owner: null, due: '2026-12-15', done: false },
  ];
  assert.deepStrictEqual(weeklyReport(list, now).split('\n').slice(-2), ['Việc chưa giao:', '- Dọn thư mục · 15/12']);
});
test('báo cáo riêng của Nam: phần Sắp đến hạn trống ghi Không có việc nào', () =>
  assert.strictEqual(personalReport(tasks, now, 'Nam').split('\n').pop(), '- Không có việc nào'));
