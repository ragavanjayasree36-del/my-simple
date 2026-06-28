import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { store, useStore } from "@/lib/ems-store";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/attendance")({
  head: () => ({ meta: [{ title: "Attendance — SmartEMS" }] }),
  component: AttendancePage,
});

function AttendancePage() {
  const data = useStore((s) => s);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [showLeave, setShowLeave] = useState(false);
  const [leave, setLeave] = useState({ employeeId: data.employees[0]?.id ?? "", from: "", to: "", reason: "" });

  const dayRecords = data.attendance.filter((a) => a.date === date);

  return (
    <AppShell title="Attendance">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="px-3 py-2 rounded-md border border-input bg-background text-sm"
        />
        <button
          onClick={() => setShowLeave(!showLeave)}
          className="px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90"
        >Request Leave</button>
      </div>

      {showLeave && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!leave.from || !leave.to) return toast.error("Pick dates");
            store.addLeave(leave);
            toast.success("Leave request submitted — email alert sent to manager");
            setShowLeave(false);
            setLeave({ employeeId: data.employees[0]?.id ?? "", from: "", to: "", reason: "" });
          }}
          className="bg-card border border-border rounded-xl p-5 mb-4 grid grid-cols-1 md:grid-cols-4 gap-3"
        >
          <select value={leave.employeeId} onChange={(e) => setLeave({ ...leave, employeeId: e.target.value })} className="px-3 py-2 rounded-md border border-input bg-background text-sm">
            {data.employees.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
          <input type="date" value={leave.from} onChange={(e) => setLeave({ ...leave, from: e.target.value })} className="px-3 py-2 rounded-md border border-input bg-background text-sm" />
          <input type="date" value={leave.to} onChange={(e) => setLeave({ ...leave, to: e.target.value })} className="px-3 py-2 rounded-md border border-input bg-background text-sm" />
          <input placeholder="Reason" value={leave.reason} onChange={(e) => setLeave({ ...leave, reason: e.target.value })} className="px-3 py-2 rounded-md border border-input bg-background text-sm" />
          <button className="md:col-span-4 justify-self-end px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm">Submit Leave</button>
        </form>
      )}

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted text-muted-foreground">
            <tr>
              <th className="text-left px-4 py-3 font-medium">Employee</th>
              <th className="text-left px-4 py-3 font-medium">Check In</th>
              <th className="text-left px-4 py-3 font-medium">Check Out</th>
              <th className="text-left px-4 py-3 font-medium">Status</th>
              <th className="text-right px-4 py-3 font-medium">Mark</th>
            </tr>
          </thead>
          <tbody>
            {data.employees.map((emp) => {
              const r = dayRecords.find((a) => a.employeeId === emp.id);
              return (
                <tr key={emp.id} className="border-t border-border hover:bg-muted/50">
                  <td className="px-4 py-3 font-medium text-foreground">{emp.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{r?.checkIn ?? "—"}</td>
                  <td className="px-4 py-3 text-muted-foreground">{r?.checkOut ?? "—"}</td>
                  <td className="px-4 py-3">
                    {r ? (
                      <span className={`text-xs px-2 py-1 rounded-md font-medium ${
                        r.status === "present" ? "bg-chart-2/15 text-chart-2" :
                        r.status === "absent" ? "bg-destructive/15 text-destructive" :
                        r.status === "leave" ? "bg-chart-3/15 text-chart-3" :
                        "bg-chart-4/15 text-chart-4"
                      }`}>{r.status}</span>
                    ) : <span className="text-xs text-muted-foreground">not marked</span>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1 justify-end">
                      {(["present", "absent", "leave", "half-day"] as const).map((s) => (
                        <button
                          key={s}
                          onClick={() => { store.markAttendance(emp.id, s); toast.success(`${emp.name} marked ${s}`); }}
                          className="text-xs px-2 py-1 rounded border border-border hover:bg-accent capitalize"
                        >{s}</button>
                      ))}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
