import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useStore } from "@/lib/ems-store";
import { Users, Building2, CalendarCheck, Wallet } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid, PieChart, Pie, Cell, Legend } from "recharts";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — SmartEMS" }] }),
  component: Dashboard,
});

function Dashboard() {
  const data = useStore((s) => s);
  const today = new Date().toISOString().slice(0, 10);
  const todayAtt = data.attendance.filter((a) => a.date === today);
  const present = todayAtt.filter((a) => a.status === "present").length;
  const totalPay = data.payroll.filter((p) => p.month === "2026-06").reduce((s, p) => s + p.net, 0);

  const stats = [
    { label: "Employees", value: data.employees.length, icon: Users, tone: "bg-chart-1/10 text-chart-1" },
    { label: "Departments", value: data.departments.length, icon: Building2, tone: "bg-chart-2/10 text-chart-2" },
    { label: "Present Today", value: `${present}/${data.employees.length}`, icon: CalendarCheck, tone: "bg-chart-3/10 text-chart-3" },
    { label: "June Payroll", value: `₨${(totalPay / 1000).toFixed(0)}k`, icon: Wallet, tone: "bg-chart-4/10 text-chart-4" },
  ];

  // Attendance trend last 7 days
  const trend = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const date = d.toISOString().slice(0, 10);
    const dayRecs = data.attendance.filter((a) => a.date === date);
    return {
      day: d.toLocaleDateString("en", { weekday: "short" }),
      present: dayRecs.filter((a) => a.status === "present").length,
      absent: dayRecs.filter((a) => a.status === "absent").length,
    };
  });

  const perfByDept = data.departments.map((d) => {
    const emps = data.employees.filter((e) => e.departmentId === d.id);
    const scores = data.performance.filter((p) => emps.some((e) => e.id === p.employeeId) && p.month === "2026-06");
    const avg = scores.length ? Math.round(scores.reduce((s, p) => s + p.score, 0) / scores.length) : 0;
    return { name: d.name, score: avg };
  });

  const COLORS = ["oklch(0.646 0.222 41.116)", "oklch(0.6 0.118 184.704)", "oklch(0.398 0.07 227.392)", "oklch(0.828 0.189 84.429)"];
  const deptDist = data.departments.map((d) => ({
    name: d.name,
    value: data.employees.filter((e) => e.departmentId === d.id).length,
  }));

  return (
    <AppShell title="Dashboard">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="bg-card border border-border rounded-xl p-5">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-sm text-muted-foreground">{s.label}</div>
                  <div className="text-2xl font-bold text-foreground mt-1">{s.value}</div>
                </div>
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${s.tone}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="font-semibold text-foreground mb-4">Attendance — Last 7 Days</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.929 0.013 255.508)" />
              <XAxis dataKey="day" stroke="oklch(0.554 0.046 257.417)" fontSize={12} />
              <YAxis stroke="oklch(0.554 0.046 257.417)" fontSize={12} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="present" stroke="oklch(0.6 0.118 184.704)" strokeWidth={2} />
              <Line type="monotone" dataKey="absent" stroke="oklch(0.577 0.245 27.325)" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="font-semibold text-foreground mb-4">Performance by Department (June)</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={perfByDept}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.929 0.013 255.508)" />
              <XAxis dataKey="name" stroke="oklch(0.554 0.046 257.417)" fontSize={11} />
              <YAxis stroke="oklch(0.554 0.046 257.417)" fontSize={12} domain={[0, 100]} />
              <Tooltip />
              <Bar dataKey="score" fill="oklch(0.646 0.222 41.116)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="font-semibold text-foreground mb-4">Department Distribution</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={deptDist} dataKey="value" nameKey="name" outerRadius={90} label>
                {deptDist.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="font-semibold text-foreground mb-4">Pending Leave Requests</h3>
          <div className="space-y-2">
            {data.leaves.filter((l) => l.status === "pending").length === 0 && (
              <div className="text-sm text-muted-foreground">No pending requests.</div>
            )}
            {data.leaves
              .filter((l) => l.status === "pending")
              .map((l) => {
                const emp = data.employees.find((e) => e.id === l.employeeId);
                return (
                  <div key={l.id} className="flex items-center justify-between p-3 rounded-lg bg-muted">
                    <div>
                      <div className="text-sm font-medium text-foreground">{emp?.name}</div>
                      <div className="text-xs text-muted-foreground">{l.from} → {l.to} · {l.reason}</div>
                    </div>
                    <span className="text-xs px-2 py-1 rounded-md bg-chart-4/20 text-chart-4 font-medium">Pending</span>
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
