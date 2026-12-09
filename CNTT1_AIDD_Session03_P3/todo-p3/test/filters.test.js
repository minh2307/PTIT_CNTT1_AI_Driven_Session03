const test = require('node:test');
const assert = require('node:assert');
const { tasks } = require('../src/tasks');
const { overdue } = require('../src/filters');
const ids = r => r.map(t => t.id).join(',');
test('17:00 ngày 11/12: T1, T2, T3, T6 quá hạn', () => {
  assert.strictEqual(ids(overdue(tasks, new Date(2026, 11, 11, 17, 0))), 'T1,T2,T3,T6');
});
