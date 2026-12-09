'use strict';

const REQUIRED_KEYS = ['Tổng số việc', 'Đã xong', 'Quá hạn'];
const NON_NEGATIVE_INTEGER_PATTERN = /^\d+$/;

function parseNonNegativeInteger(rawValue) {
  if (!NON_NEGATIVE_INTEGER_PATTERN.test(rawValue)) {
    return { valid: false, value: null };
  }

  const parsedValue = Number(rawValue);
  if (!Number.isSafeInteger(parsedValue)) {
    return { valid: false, value: null };
  }

  return { valid: true, value: parsedValue };
}

function readReport(text) {
  if (typeof text !== 'string') {
    return {
      ok: false,
      values: {},
      errors: ['Đầu vào phải là chuỗi văn bản']
    };
  }

  const normalizedText = text.startsWith('\uFEFF') ? text.slice(1) : text;
  const lines = normalizedText.split(/\r\n|\n|\r/);
  const values = {};
  const seenKeys = new Set();
  const errors = [];

  for (let index = 0; index < lines.length; index += 1) {
    const lineNumber = index + 1;
    const trimmedLine = lines[index].trim();

    if (trimmedLine === '') {
      continue;
    }

    const colonIndex = trimmedLine.indexOf(':');
    if (colonIndex === -1) {
      continue;
    }

    const key = trimmedLine.slice(0, colonIndex).trim();
    if (!REQUIRED_KEYS.includes(key)) {
      continue;
    }

    if (seenKeys.has(key)) {
      errors.push(`Dòng "${key}" xuất hiện nhiều hơn một lần (dòng ${lineNumber})`);
      continue;
    }

    seenKeys.add(key);

    const rawValue = trimmedLine.slice(colonIndex + 1).trim();
    if (rawValue === '') {
      errors.push(`Dòng "${key}" để trống giá trị (dòng ${lineNumber})`);
      continue;
    }

    const parsed = parseNonNegativeInteger(rawValue);
    if (!parsed.valid) {
      errors.push(
        `Dòng "${key}" có giá trị không phải số nguyên không âm: "${rawValue}" (dòng ${lineNumber})`
      );
      continue;
    }

    values[key] = parsed.value;
  }

  for (const requiredKey of REQUIRED_KEYS) {
    if (!seenKeys.has(requiredKey)) {
      errors.push(`Thiếu dòng "${requiredKey}"`);
    }
  }

  const ok = errors.length === 0;
  return {
    ok,
    values: ok ? values : {},
    errors
  };
}

function runCli() {
  let input = '';
  process.stdin.setEncoding('utf8');

  process.stdin.on('data', (chunk) => {
    input += chunk;
  });

  process.stdin.on('end', () => {
    const result = readReport(input);
    console.log(JSON.stringify(result, null, 2));
    process.exitCode = result.ok ? 0 : 1;
  });
}

if (require.main === module) {
  runCli();
}

module.exports = { readReport };
