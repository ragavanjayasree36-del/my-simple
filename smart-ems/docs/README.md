# SmartEMS — Smart Employee Management System

A complete Employee Management solution covering:

## Modules
- Authentication & Roles (admin / hr / employee)
- Employee Management (CRUD)
- Department Management
- Attendance Tracking
- Payroll Management
- Performance Tracking
- Leave Management
- Email Alerts (simulated client-side via toast — wire to SMTP/SendGrid in backend)

## Frontend Pages
- `/login` – Login
- `/dashboard` – Overview with charts
- `/employees` – Employee List
- `/employees/new` – Employee Registration
- `/attendance` – Attendance + Leave Requests
- `/payroll` – Payroll + Salary Slip generation
- `/performance` – Performance Charts

## Demo Accounts
- `admin@company.com` / `admin123`
- `hr@company.com` / `hr123`

## Running
```bash
npm install
npm run dev
```
Open http://localhost:5173

## Database
See `schema.sql` for the PostgreSQL schema covering: `users`, `employees`, `departments`, `attendance`, `payroll`, `performance`, `leave_requests`.

## REST APIs
See `api-spec.md` for the full REST API contract:
- `POST /employees`, `GET /employees`, `PUT /employees/{id}`, `DELETE /employees/{id}`
- `POST /payroll`, `GET /attendance`
- Plus auth, departments, performance, leaves.

## Advanced Features Implemented
- Salary Slip generation + download (.txt) + email simulation
- Leave Management workflow (request / approve / reject)
- Email alerts (toast notifications; replace with backend mailer)
- Performance charts (bar, line, pie) using Recharts

## Notes
This frontend uses **localStorage** as a stand-in for the database so you can run it without a backend. To wire to a real backend, replace `src/lib/ems-store.ts` calls with `fetch('/api/...')` requests matching `api-spec.md`.
