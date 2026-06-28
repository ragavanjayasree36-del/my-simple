import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { store, useStore, type PayrollRecord } from "@/lib/ems-store";
import { useState } from "react";
import { toast } from "sonner";
import { FileDown, Mail } from "lucide-react";

export const Route = createFileRoute("/payroll")({
  head: () => ({ meta: [{ title: "Payroll — SmartEMS" }] }),
  component: PayrollPage,
});

function PayrollPage() {
  const data = useStore((s) => s);
  const [month, setMonth] = useState("2026-06");
  const [slip, setSlip] = useState<PayrollRecord | null>(null);

  const records = data.payroll.filter((p) => p.month === month);

  const generateAll = () => {
    data.employees.forEach((e) => store.generatePayroll(e.id, month));
    toast.success(`Payroll generated for ${month}`);
  };

  const download = (rec: PayrollRecord) => {
    const emp = data.employees.find((e) => e.id === rec.employeeId);
    const dept = data.departments.find((d) => d.id === emp?.departmentId);
    const text = `SALARY SLIP
=================================
Employee : ${emp?.name}
Email    : ${emp?.email}
Position : ${emp?.position}
Department: ${dept?.name}
Month    : ${rec.month}
---------------------------------
Basic Salary    : ₨${rec.basic.toLocaleString()}
Allowances      : ₨${rec.allowances.toLocaleString()}
Deductions      : ₨${rec.deductions.toLocaleString()}
---------------------------------
NET PAY         : ₨${rec.net.toLocaleString()}
=================================
Generated: ${new Date(rec.generatedAt).toLocaleString()}
`;
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `salary-slip-${emp?.name.replace(/\s+/g, "_")}-${rec.month}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell title="Payroll Management">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
        <input
          type="month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          className="px-3 py-2 rounded-md border border-input bg-background text-sm"
        />
        <button
          onClick={generateAll}
          className="px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90"
        >Generate Payroll for {month}</button>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden mb-6">
        <table className="w-full text-sm">
          <thead className="bg-muted text-muted-foreground">
            <tr>
              <th className="text-left px-4 py-3 font-medium">Employee</th>
              <th className="text-right px-4 py-3 font-medium">Basic</th>
              <th className="text-right px-4 py-3 font-medium">Allowances</th>
              <th className="text-right px-4 py-3 font-medium">Deductions</th>
              <th className="text-right px-4 py-3 font-medium">Net</th>
              <th className="text-right px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {records.length === 0 && (
              <tr><td colSpan={6} className="text-center py-8 text-muted-foreground">No payroll generated for this month.</td></tr>
            )}
            {records.map((r) => {
              const emp = data.employees.find((e) => e.id === r.employeeId);
              return (
                <tr key={r.id} className="border-t border-border hover:bg-muted/50">
                  <td className="px-4 py-3 font-medium text-foreground">{emp?.name}</td>
                  <td className="px-4 py-3 text-right">₨{r.basic.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right text-chart-2">+₨{r.allowances.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right text-destructive">-₨{r.deductions.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right font-semibold">₨{r.net.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1 justify-end">
                      <button onClick={() => setSlip(r)} className="text-xs px-2 py-1 rounded border border-border hover:bg-accent">View Slip</button>
                      <button onClick={() => download(r)} className="text-xs px-2 py-1 rounded border border-border hover:bg-accent inline-flex items-center gap-1"><FileDown className="w-3 h-3" /> Download</button>
                      <button onClick={() => toast.success(`Salary slip emailed to ${emp?.email}`)} className="text-xs px-2 py-1 rounded border border-border hover:bg-accent inline-flex items-center gap-1"><Mail className="w-3 h-3" /> Email</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {slip && (
        <div className="fixed inset-0 bg-foreground/40 flex items-center justify-center p-4 z-50" onClick={() => setSlip(null)}>
          <div className="bg-card border border-border rounded-xl p-6 max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            {(() => {
              const emp = data.employees.find((e) => e.id === slip.employeeId)!;
              const dept = data.departments.find((d) => d.id === emp.departmentId);
              return (
                <>
                  <h3 className="text-lg font-bold text-foreground mb-1">Salary Slip</h3>
                  <p className="text-xs text-muted-foreground mb-4">{slip.month}</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between"><span className="text-muted-foreground">Employee</span><span className="font-medium">{emp.name}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Position</span><span>{emp.position}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Department</span><span>{dept?.name}</span></div>
                    <hr className="border-border my-3" />
                    <div className="flex justify-between"><span className="text-muted-foreground">Basic</span><span>₨{slip.basic.toLocaleString()}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Allowances</span><span className="text-chart-2">+₨{slip.allowances.toLocaleString()}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Deductions</span><span className="text-destructive">-₨{slip.deductions.toLocaleString()}</span></div>
                    <hr className="border-border my-3" />
                    <div className="flex justify-between text-base font-bold"><span>Net Pay</span><span>₨{slip.net.toLocaleString()}</span></div>
                  </div>
                  <div className="flex justify-end gap-2 mt-5">
                    <button onClick={() => download(slip)} className="px-3 py-1.5 rounded-md border border-input text-sm">Download</button>
                    <button onClick={() => setSlip(null)} className="px-3 py-1.5 rounded-md bg-primary text-primary-foreground text-sm">Close</button>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}
    </AppShell>
  );
}
