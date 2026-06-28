import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { store, useStore } from "@/lib/ems-store";
import { Pencil, Trash2, UserPlus, Search } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/employees")({
  head: () => ({ meta: [{ title: "Employees — SmartEMS" }] }),
  component: EmployeesPage,
});

function EmployeesPage() {
  const data = useStore((s) => s);
  const [q, setQ] = useState("");
  const [dept, setDept] = useState("all");

  const filtered = data.employees.filter((e) => {
    const matchQ = !q || e.name.toLowerCase().includes(q.toLowerCase()) || e.email.toLowerCase().includes(q.toLowerCase());
    const matchD = dept === "all" || e.departmentId === dept;
    return matchQ && matchD;
  });

  return (
    <AppShell title="Employees">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
        <div className="flex flex-1 gap-2">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              placeholder="Search name or email…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <select
            value={dept}
            onChange={(e) => setDept(e.target.value)}
            className="px-3 py-2 rounded-md border border-input bg-background text-sm"
          >
            <option value="all">All departments</option>
            {data.departments.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </div>
        <Link
          to="/employees/new"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90"
        >
          <UserPlus className="w-4 h-4" /> Add Employee
        </Link>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted text-muted-foreground">
            <tr>
              <th className="text-left px-4 py-3 font-medium">Name</th>
              <th className="text-left px-4 py-3 font-medium">Position</th>
              <th className="text-left px-4 py-3 font-medium">Department</th>
              <th className="text-left px-4 py-3 font-medium">Salary</th>
              <th className="text-left px-4 py-3 font-medium">Status</th>
              <th className="text-right px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((e) => {
              const dept = data.departments.find((d) => d.id === e.departmentId);
              return (
                <tr key={e.id} className="border-t border-border hover:bg-muted/50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-foreground">{e.name}</div>
                    <div className="text-xs text-muted-foreground">{e.email}</div>
                  </td>
                  <td className="px-4 py-3 text-foreground">{e.position}</td>
                  <td className="px-4 py-3 text-muted-foreground">{dept?.name ?? "—"}</td>
                  <td className="px-4 py-3 text-foreground">₨{e.salary.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-md font-medium ${
                      e.status === "active" ? "bg-chart-2/15 text-chart-2" :
                      e.status === "on-leave" ? "bg-chart-4/15 text-chart-4" :
                      "bg-destructive/15 text-destructive"
                    }`}>{e.status}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => {
                          const name = prompt("Update name:", e.name);
                          if (name) {
                            store.updateEmployee(e.id, { name });
                            toast.success("Employee updated");
                          }
                        }}
                        className="p-1.5 rounded-md hover:bg-accent text-muted-foreground"
                      ><Pencil className="w-4 h-4" /></button>
                      <button
                        onClick={() => {
                          if (confirm(`Delete ${e.name}?`)) {
                            store.deleteEmployee(e.id);
                            toast.success("Employee deleted");
                          }
                        }}
                        className="p-1.5 rounded-md hover:bg-destructive hover:text-destructive-foreground text-muted-foreground"
                      ><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr><td colSpan={6} className="text-center py-8 text-muted-foreground">No employees found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
