const { tasks } = require('./tasks');
const { weeklyReport, personalReport } = require('./report');

// node src/app.js [ngày] [tên]: không có tên thì in báo cáo chung của nhóm.
const [date, name] = process.argv.slice(2);
const now = date ? new Date(date + 'T17:00:00') : new Date();
console.log(name ? personalReport(tasks, now, name) : weeklyReport(tasks, now));
