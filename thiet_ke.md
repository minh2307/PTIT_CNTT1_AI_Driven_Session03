# Thiết kế bộ đọc và tự kiểm báo cáo (`doc_bao_cao.js`)

## 1. Bối cảnh và mục tiêu

Bảng tính của chị Linh lấy số liệu từ 3 dòng `Tổng số việc`, `Đã xong`, `Quá hạn` trong báo cáo văn bản của `todo-app`. Khi định dạng giá trị bị thay đổi âm thầm (ví dụ `Quá hạn: 4` đổi thành `Quá hạn: 4 việc` ở Lesson 02), bảng tính đọc sai mà không có thông báo nguyên nhân rõ ràng.

`doc_bao_cao.js` được thiết kế để:
- Tách riêng 3 trường bắt buộc một cách chặt chẽ, phát hiện và báo lỗi rõ tên dòng khi định dạng hoặc kiểu giá trị thay đổi.
- Chịu được các thay đổi không ảnh hưởng đến 3 trường chính (thêm dòng mới, thêm phần mới, xuống dòng `\r\n`, có ký tự BOM `\uFEFF` ở đầu tệp).
- Cho phép dùng cả dưới dạng hàm thư viện (`readReport(text)`) lẫn công cụ dòng lệnh nhận dữ liệu từ `stdin` và trả mã thoát chuẩn (`0` khi hợp lệ, `1` khi có lỗi).

---

## 2. Quy ước dạng dòng đã chọn

1. **Chuẩn hóa đầu vào**:
   - Chỉ nhận đầu vào kiểu `string`.
   - Nếu đầu chuỗi có UTF-8 BOM (`\uFEFF`), cắt bỏ trước khi phân tích dòng đầu tiên để không làm lệch tên khóa.
   - Tách dòng theo `\r\n`, `\n`, hoặc `\r` để chạy ổn định trên cả Windows (CRLF) và Linux/macOS (LF).
2. **Cấu trúc dòng dữ liệu**:
   - Dạng chuẩn: `<Tên trường>: <Giá trị>`.
   - Cắt theo dấu hai chấm đầu tiên (`indexOf(':')`), sau đó `.trim()` cả phần khóa bên trái và phần giá trị bên phải (chấp nhận khoảng trắng thừa quanh dấu `:` hoặc đầu/cuối dòng).
3. **Ba khóa bắt buộc**:
   - `'Tổng số việc'`, `'Đã xong'`, `'Quá hạn'` (khớp chính xác chữ hoa/thường và dấu tiếng Việt sau khi `.trim()`).
4. **Quy ước giá trị hợp lệ**:
   - Phải là **số nguyên không âm** ở dạng chữ số thuần túy: khớp biểu thức `/^\d+$/` và thỏa mãn `Number.isSafeInteger(Number(rawValue))`.
   - Không dùng `parseInt` đơn thuần vì `parseInt("4 việc", 10)` vẫn trả `4` và sẽ bỏ lọt lỗi Lesson 02.
   - Không dùng `Number(rawValue)` đơn thuần vì `Number("")` trả `0`, `Number("4.5")` là số thực, và chuỗi có dấu `+`/`-` hoặc khoảng trắng giữa số không đúng chuẩn số đếm.
5. **Mở rộng báo cáo**:
   - Các dòng trống, dòng không có dấu `:`, dòng tiêu đề phần mới, hoặc dòng có khóa khác ngoài 3 khóa bắt buộc được bỏ qua an toàn.
6. **Không áp đặt ràng buộc nghiệp vụ chéo giữa các trường**:
   - Hàm `readReport` chỉ kiểm tra đúng cấu trúc dòng và kiểu số nguyên không âm của từng trường, không kiểm tra quan hệ nghiệp vụ như `Đã xong <= Tổng số việc`. Lý do: bộ đọc chỉ làm nhiệm vụ xác thực định dạng đầu vào cho bảng tính; nếu tách vai trò rõ ràng, các quy tắc nghiệp vụ (nếu cần) sẽ nằm ở tầng kiểm tra dữ liệu riêng.

---

## 3. Các lỗi bắt được và lý do

| Tình huống lỗi | Cách phát hiện | Thông báo lỗi mẫu | Lý do cần bắt |
| :--- | :--- | :--- | :--- |
| Đầu vào không phải chuỗi | `typeof text !== 'string'` | `Đầu vào phải là chuỗi văn bản` | Tránh crash khi gọi `readReport(undefined)` hoặc `readReport(null)`. |
| Thiếu một trong ba dòng | Sau khi duyệt hết dòng, khóa chưa nằm trong `seenKeys` | `Thiếu dòng "Đã xong"` | Phát hiện báo cáo bị cắt, đổi tên khóa hoặc thiếu trường mà bảng tính cần. |
| Giá trị để trống | Sau dấu `:` sau khi `.trim()` là chuỗi rỗng `""` | `Dòng "Quá hạn" để trống giá trị (dòng 3)` | Tránh hiểu nhầm chuỗi rỗng thành `0` như `Number("")`. |
| Giá trị không phải số nguyên không âm | Không khớp `/^\d+$/` hoặc không phải safe integer (`4 việc`, `4.5`, `-1`, `abc`) | `Dòng "Quá hạn" có giá trị không phải số nguyên không âm: "4 việc" (dòng 3)` | Chặn đúng lỗi Lesson 02 (`4 việc`), số thập phân (`4.5`), số âm (`-1`) và chỉ rõ số dòng bị sai. |
| Một dòng xuất hiện hai lần | Khóa đã tồn tại trong `seenKeys` | `Dòng "Quá hạn" xuất hiện nhiều hơn một lần (dòng 4)` | Tránh việc dòng sau âm thầm ghi đè dòng trước làm sai lệch số liệu bảng tính. |

Khi có bất kỳ lỗi nào (`errors.length > 0`), `readReport` trả `{ ok: false, values: {}, errors }` để bên gọi không dùng nhầm dữ liệu bán phần; CLI in JSON và đặt `process.exitCode = 1`.

---

## 4. Kết quả tự thử (7 tình huống chạy thật)

> Lưu ý: Tại thư mục làm việc hiện tại chưa có sẵn `starter/todo-app`, nên các tình huống dưới đây dùng đúng chuỗi báo cáo chuẩn của `todo-app` ngày `2026-12-11` (`Tổng số việc: 7`, `Đã xong: 1`, `Quá hạn: 4`) và các biến thể lỗi qua `stdin` tới `node doc_bao_cao.js`.

### Tình huống 1: Báo cáo chuẩn ngày 2026-12-11
- **Lệnh chạy**:
  ```bash
  printf "Báo cáo ngày: 2026-12-11\nTổng số việc: 7\nĐã xong: 1\nQuá hạn: 4\n" | node doc_bao_cao.js
  ```
- **Kết quả thật**:
  ```json
  {
    "ok": true,
    "values": {
      "Tổng số việc": 7,
      "Đã xong": 1,
      "Quá hạn": 4
    },
    "errors": []
  }
  ```
- **Mã thoát**: `0`

### Tình huống 2: Lỗi Lesson 02 (`Quá hạn: 4 việc`)
- **Lệnh chạy**:
  ```bash
  printf "Tổng số việc: 7\nĐã xong: 1\nQuá hạn: 4 việc\n" | node doc_bao_cao.js
  ```
- **Kết quả thật**:
  ```json
  {
    "ok": false,
    "values": {},
    "errors": [
      "Dòng \"Quá hạn\" có giá trị không phải số nguyên không âm: \"4 việc\" (dòng 3)"
    ]
  }
  ```
- **Mã thoát**: `1`

### Tình huống 3: Thiếu một trong ba dòng (thiếu `Đã xong`)
- **Lệnh chạy**:
  ```bash
  printf "Tổng số việc: 7\nQuá hạn: 4\n" | node doc_bao_cao.js
  ```
- **Kết quả thật**:
  ```json
  {
    "ok": false,
    "values": {},
    "errors": [
      "Thiếu dòng \"Đã xong\""
    ]
  }
  ```
- **Mã thoát**: `1`

### Tình huống 4: Giá trị âm, số thập phân và để trống
- **Lệnh chạy**:
  ```bash
  printf "Tổng số việc: -1\nĐã xong: 4.5\nQuá hạn:\n" | node doc_bao_cao.js
  ```
- **Kết quả thật**:
  ```json
  {
    "ok": false,
    "values": {},
    "errors": [
      "Dòng \"Tổng số việc\" có giá trị không phải số nguyên không âm: \"-1\" (dòng 1)",
      "Dòng \"Đã xong\" có giá trị không phải số nguyên không âm: \"4.5\" (dòng 2)",
      "Dòng \"Quá hạn\" để trống giá trị (dòng 3)"
    ]
  }
  ```
- **Mã thoát**: `1`

### Tình huống 5: Một dòng xuất hiện hai lần (`Quá hạn`)
- **Lệnh chạy**:
  ```bash
  printf "Tổng số việc: 7\nĐã xong: 1\nQuá hạn: 4\nQuá hạn: 2\n" | node doc_bao_cao.js
  ```
- **Kết quả thật**:
  ```json
  {
    "ok": false,
    "values": {},
    "errors": [
      "Dòng \"Quá hạn\" xuất hiện nhiều hơn một lần (dòng 4)"
    ]
  }
  ```
- **Mã thoát**: `1`

### Tình huống 6: Có BOM `\uFEFF`, xuống dòng `\r\n`, thêm dòng và thêm phần mới
- **Lệnh chạy**:
  ```bash
  node -e "process.stdout.write('\uFEFF=== TỔNG HỢP ===\r\nNgười lập: Nam\r\nTổng số việc: 7\r\nĐã xong: 1\r\nGhi chú: không có\r\nQuá hạn: 4\r\n--- Phần mới ---\r\nCòn lại: 6\r\n')" | node doc_bao_cao.js
  ```
- **Kết quả thật**:
  ```json
  {
    "ok": true,
    "values": {
      "Tổng số việc": 7,
      "Đã xong": 1,
      "Quá hạn": 4
    },
    "errors": []
  }
  ```
- **Mã thoát**: `0`

### Tình huống 7: Giá trị biên `0` cho cả ba trường
- **Lệnh chạy**:
  ```bash
  printf "Tổng số việc: 0\nĐã xong: 0\nQuá hạn: 0\n" | node doc_bao_cao.js
  ```
- **Kết quả thật**:
  ```json
  {
    "ok": true,
    "values": {
      "Tổng số việc": 0,
      "Đã xong": 0,
      "Quá hạn": 0
    },
    "errors": []
  }
  ```
- **Mã thoát**: `0`
