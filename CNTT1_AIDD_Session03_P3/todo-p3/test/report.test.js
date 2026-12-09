const test = require('node:test');
const assert = require('node:assert');
const { tasks } = require('../src/tasks');
const { weeklyReport } = require('../src/report');
const lines = weeklyReport(tasks, new Date(2026, 11, 11, 17, 0)).split('\n');
test('báo cáo tuần: tổng số việc', () => assert.strictEqual(lines[1], 'Tổng số việc: 7'));
test('báo cáo tuần: số việc đã xong', () => assert.strictEqual(lines[2], 'Đã xong: 1'));
test('báo cáo tuần: số việc quá hạn', () => assert.strictEqual(lines[3], 'Quá hạn: 4'));
