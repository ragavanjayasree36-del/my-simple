import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { store, useStore } from "@/lib/ems-store";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/employees/new")({
  head: () => ({ meta: [{ title: "Register Employee — SmartEMS" }] }),
  component: NewEmployee,
});

function NewEmployee() {
  const navigate = useNavigate();
  const data = useStore((s) => s);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    position: "",
    departmentId: data.departments[0]?.id ?? "",
    salary: 100000,
    joinDate: new Date().toISOString().slice(0, 10),
    status: "active" as const,
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email) return toast.error("Name and email are required");
    store.addEmployee(form);
    toast.success("Employee registered. Welcome email simulated.");
    navigate({ to: "/employees" });
  };

  const field = "w-full px-3 py-2 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring";
  const label = "text-sm font-medium text-foreground mb-1.5 block";

  return (
    <AppShell title="Employee Registration">
      <form onSubmit={submit} className="max-w-3xl bg-card border border-border rounded-xl p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
        <div><label className={label}>Full Name</label>
          <input className={field} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
        <div><label className={label}>Email</label>
          <input type="email" className={field} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
        <div><label className={label}>Phone</label>
          <input className={field} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
        <div><label className={label}>Position</label>
          <input className={field} value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} /></div>
        <div><label className={label}>Department</label>
          <select className={field} value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })}>
            {data.departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select></div>
        <div><label className={label}>Salary (PKR)</label>
          <input type="number" className={field} value={form.salary} onChange={(e) => setForm({ ...form, salary: +e.target.value })} /></div>
        <div><label className={label}>Join Date</label>
          <input type="date" className={field} value={form.joinDate} onChange={(e) => setForm({ ...form, joinDate: e.target.value })} /></div>
        <div><label className={label}>Status</label>
          <select className={field} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as never })}>
            <option value="active">Active</option>
            <option value="on-leave">On Leave</option>
            <option value="inactive">Inactive</option>
          </select></div>
        <div className="md:col-span-2 flex justify-end gap-2 pt-2">
          <button type="button" onClick={() => navigate({ to: "/employees" })} className="px-4 py-2 rounded-md border border-input text-sm hover:bg-accent">Cancel</button>
          <button type="submit" className="px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90">Register Employee</button>
        </div>
      </form>
    </AppShell>
  );
}
