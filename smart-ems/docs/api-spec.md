# SmartEMS — REST API Specification

Base URL: `/api`
All endpoints (except `/auth/login`) require `Authorization: Bearer <token>`.

## Authentication

### POST /auth/login
```json
{ "email": "admin@company.com", "password": "admin123" }
```
**200** → `{ "token": "...", "user": { "id": "...", "role": "admin", "name": "..." } }`

### POST /auth/logout
**204**

---

## Employees

### POST /employees — Create
```json
{
  "name": "Ali Hassan",
  "email": "ali@company.com",
  "phone": "+92-300-1234567",
  "position": "Senior Engineer",
  "departmentId": "uuid",
  "salary": 220000,
  "joinDate": "2026-06-28",
  "status": "active"
}
```
**201** → Employee object

### GET /employees
Query: `?departmentId=&status=&q=`
**200** → `Employee[]`

### GET /employees/{id} → Employee
### PUT /employees/{id} → Employee
### DELETE /employees/{id} → **204**

---

## Departments
- `GET /departments`, `POST /departments`, `PUT /departments/{id}`, `DELETE /departments/{id}`

---

## Attendance

### GET /attendance
Query: `?date=YYYY-MM-DD&employeeId=&from=&to=`
**200** → `AttendanceRecord[]`

### POST /attendance
```json
{ "employeeId": "uuid", "date": "2026-06-28", "checkIn": "09:05", "checkOut": "18:02", "status": "present" }
```

---

## Payroll

### POST /payroll
Generate payroll for one employee for one month.
```json
{ "employeeId": "uuid", "month": "2026-06" }
```
**201** → PayrollRecord

### POST /payroll/bulk
Generate for every active employee.
```json
{ "month": "2026-06" }
```

### GET /payroll
Query: `?month=YYYY-MM&employeeId=`

### GET /payroll/{id}/slip
Returns a PDF / text salary slip.

---

## Performance

### GET /performance?employeeId=&month=
### POST /performance
```json
{ "employeeId": "uuid", "month": "2026-06", "score": 87 }
```

---

## Leave Management

### POST /leaves
```json
{ "employeeId": "uuid", "from": "2026-07-10", "to": "2026-07-12", "reason": "Medical" }
```

### GET /leaves?status=pending
### PUT /leaves/{id}  → `{ "status": "approved" }`

---

## Email Alerts (server-side hooks)

Triggered automatically:
- New employee registration → welcome email
- Leave request submitted → manager notification
- Leave approved/rejected → employee notification
- Payroll generated → salary slip email to employee
