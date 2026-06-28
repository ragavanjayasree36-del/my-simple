// Lightweight client-side store for the Employee Management System demo.
// Persists to localStorage. Replace with REST API calls in production.

export type Role = "admin" | "hr" | "employee";

export interface User {
  id: string;
  email: string;
  password: string;
  role: Role;
  name: string;
}

export interface Department {
  id: string;
  name: string;
  manager: string;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  phone: string;
  position: string;
  departmentId: string;
  salary: number;
  joinDate: string;
  status: "active" | "on-leave" | "inactive";
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  date: string; // YYYY-MM-DD
  checkIn: string;
  checkOut: string;
  status: "present" | "absent" | "leave" | "half-day";
}

export interface PayrollRecord {
  id: string;
  employeeId: string;
  month: string; // YYYY-MM
  basic: number;
  allowances: number;
  deductions: number;
  net: number;
  generatedAt: string;
}

export interface PerformanceRecord {
  id: string;
  employeeId: string;
  month: string; // YYYY-MM
  score: number; // 0-100
  rating: "excellent" | "good" | "average" | "poor";
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  from: string;
  to: string;
  reason: string;
  status: "pending" | "approved" | "rejected";
}

const KEY = "ems-data-v1";
const SESSION_KEY = "ems-session-v1";

interface Store {
  users: User[];
  departments: Department[];
  employees: Employee[];
  attendance: AttendanceRecord[];
  payroll: PayrollRecord[];
  performance: PerformanceRecord[];
  leaves: LeaveRequest[];
}

const uid = () => Math.random().toString(36).slice(2, 10);

function seed(): Store {
  const departments: Department[] = [
    { id: "d1", name: "Engineering", manager: "Sara Khan" },
    { id: "d2", name: "Human Resources", manager: "Adeel Raza" },
    { id: "d3", name: "Sales", manager: "Mehwish Iqbal" },
    { id: "d4", name: "Finance", manager: "Bilal Ahmed" },
  ];
  const employees: Employee[] = [
    { id: "e1", name: "Ali Hassan", email: "ali@company.com", phone: "+92-300-1111111", position: "Senior Engineer", departmentId: "d1", salary: 220000, joinDate: "2022-03-14", status: "active" },
    { id: "e2", name: "Fatima Noor", email: "fatima@company.com", phone: "+92-300-2222222", position: "HR Specialist", departmentId: "d2", salary: 150000, joinDate: "2023-07-01", status: "active" },
    { id: "e3", name: "Usman Tariq", email: "usman@company.com", phone: "+92-300-3333333", position: "Sales Lead", departmentId: "d3", salary: 180000, joinDate: "2021-11-20", status: "active" },
    { id: "e4", name: "Hira Sheikh", email: "hira@company.com", phone: "+92-300-4444444", position: "Accountant", departmentId: "d4", salary: 140000, joinDate: "2024-01-10", status: "on-leave" },
    { id: "e5", name: "Zain Malik", email: "zain@company.com", phone: "+92-300-5555555", position: "Frontend Engineer", departmentId: "d1", salary: 170000, joinDate: "2023-09-05", status: "active" },
  ];
  const today = new Date();
  const attendance: AttendanceRecord[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const date = d.toISOString().slice(0, 10);
    employees.forEach((e) => {
      const r = Math.random();
      const status: AttendanceRecord["status"] = r > 0.85 ? "absent" : r > 0.75 ? "leave" : r > 0.7 ? "half-day" : "present";
      attendance.push({
        id: uid(),
        employeeId: e.id,
        date,
        checkIn: status === "present" || status === "half-day" ? "09:0" + Math.floor(Math.random() * 9) : "—",
        checkOut: status === "present" ? "18:0" + Math.floor(Math.random() * 9) : status === "half-day" ? "13:30" : "—",
        status,
      });
    });
  }
  const months = ["2026-04", "2026-05", "2026-06"];
  const payroll: PayrollRecord[] = [];
  const performance: PerformanceRecord[] = [];
  employees.forEach((e) => {
    months.forEach((m) => {
      const allow = Math.round(e.salary * 0.15);
      const ded = Math.round(e.salary * 0.08);
      payroll.push({
        id: uid(),
        employeeId: e.id,
        month: m,
        basic: e.salary,
        allowances: allow,
        deductions: ded,
        net: e.salary + allow - ded,
        generatedAt: new Date().toISOString(),
      });
      const score = 60 + Math.floor(Math.random() * 40);
      performance.push({
        id: uid(),
        employeeId: e.id,
        month: m,
        score,
        rating: score > 85 ? "excellent" : score > 75 ? "good" : score > 65 ? "average" : "poor",
      });
    });
  });
  return {
    users: [
      { id: "u1", email: "admin@company.com", password: "admin123", role: "admin", name: "Admin User" },
      { id: "u2", email: "hr@company.com", password: "hr123", role: "hr", name: "HR Manager" },
    ],
    departments,
    employees,
    attendance,
    payroll,
    performance,
    leaves: [
      { id: uid(), employeeId: "e4", from: "2026-06-25", to: "2026-07-02", reason: "Family event", status: "approved" },
      { id: uid(), employeeId: "e2", from: "2026-07-10", to: "2026-07-12", reason: "Medical", status: "pending" },
    ],
  };
}

function load(): Store {
  if (typeof window === "undefined") return seed();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      const s = seed();
      localStorage.setItem(KEY, JSON.stringify(s));
      return s;
    }
    return JSON.parse(raw) as Store;
  } catch {
    return seed();
  }
}

function save(s: Store) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(s));
}

const listeners = new Set<() => void>();
export function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
function notify() {
  listeners.forEach((l) => l());
}

export const store = {
  get: load,
  reset() {
    localStorage.removeItem(KEY);
    load();
    notify();
  },
  // Auth
  login(email: string, password: string): User | null {
    const s = load();
    const u = s.users.find((u) => u.email === email && u.password === password);
    if (u) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(u));
      notify();
      return u;
    }
    return null;
  },
  logout() {
    localStorage.removeItem(SESSION_KEY);
    notify();
  },
  session(): User | null {
    if (typeof window === "undefined") return null;
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  },
  // Employees
  addEmployee(e: Omit<Employee, "id">) {
    const s = load();
    s.employees.push({ ...e, id: "e" + uid() });
    save(s);
    notify();
  },
  updateEmployee(id: string, patch: Partial<Employee>) {
    const s = load();
    s.employees = s.employees.map((e) => (e.id === id ? { ...e, ...patch } : e));
    save(s);
    notify();
  },
  deleteEmployee(id: string) {
    const s = load();
    s.employees = s.employees.filter((e) => e.id !== id);
    save(s);
    notify();
  },
  // Attendance
  markAttendance(employeeId: string, status: AttendanceRecord["status"]) {
    const s = load();
    const date = new Date().toISOString().slice(0, 10);
    const existing = s.attendance.find((a) => a.employeeId === employeeId && a.date === date);
    const now = new Date().toTimeString().slice(0, 5);
    if (existing) {
      existing.status = status;
      existing.checkOut = now;
    } else {
      s.attendance.push({
        id: uid(),
        employeeId,
        date,
        checkIn: status === "present" || status === "half-day" ? now : "—",
        checkOut: "—",
        status,
      });
    }
    save(s);
    notify();
  },
  // Payroll
  generatePayroll(employeeId: string, month: string) {
    const s = load();
    const e = s.employees.find((x) => x.id === employeeId);
    if (!e) return null;
    const exists = s.payroll.find((p) => p.employeeId === employeeId && p.month === month);
    if (exists) return exists;
    const allow = Math.round(e.salary * 0.15);
    const ded = Math.round(e.salary * 0.08);
    const rec: PayrollRecord = {
      id: uid(),
      employeeId,
      month,
      basic: e.salary,
      allowances: allow,
      deductions: ded,
      net: e.salary + allow - ded,
      generatedAt: new Date().toISOString(),
    };
    s.payroll.push(rec);
    save(s);
    notify();
    return rec;
  },
  // Leaves
  addLeave(l: Omit<LeaveRequest, "id" | "status">) {
    const s = load();
    s.leaves.push({ ...l, id: uid(), status: "pending" });
    save(s);
    notify();
  },
  updateLeave(id: string, status: LeaveRequest["status"]) {
    const s = load();
    s.leaves = s.leaves.map((l) => (l.id === id ? { ...l, status } : l));
    save(s);
    notify();
  },
};

import { useEffect, useState } from "react";
export function useStore<T>(selector: (s: Store) => T): T {
  const [v, setV] = useState(() => selector(load()));
  useEffect(() => {
    const unsub = subscribe(() => setV(selector(load())));
    return () => { unsub(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return v;
}

export function useSession() {
  const [u, setU] = useState<User | null>(() => store.session());
  useEffect(() => {
    const unsub = subscribe(() => setU(store.session()));
    return () => { unsub(); };
  }, []);
  return u;
}
