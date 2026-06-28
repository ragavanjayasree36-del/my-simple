import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useStore } from "@/lib/ems-store";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid, Legend } from "recharts";

export const Route = createFileRoute("/performance")({
  head: () => ({ meta: [{ title: "Performance — SmartEMS" }] }),
  component: PerformancePage,
});

function PerformancePage() {
  const data = useStore((s) => s);
  const months = Array.from(new Set(data.performance.map((p) => p.month))).sort();

  const byEmployee = data.employees.map((e) => {
    const row: Record<string, string | number> = { name: e.name };
    months.forEach((m) => {
      const rec = data.performance.find((p) => p.employeeId === e.id && p.month === m);
      row[m] = rec?.score ?? 0;
    });
    return row;
  });

  const latest = months[months.length - 1];
  const latestData = data.employees.map((e) => {
    const r = data.performance.find((p) => p.employeeId === e.id && p.month === latest);
    return { name: e.name.split(" ")[0], score: r?.score ?? 0, rating: r?.rating ?? "—" };
  });

  return (
    <AppShell title="Performance">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="font-semibold text-foreground mb-4">Latest Scores ({latest})</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={latestData}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.929 0.013 255.508)" />
              <XAxis dataKey="name" stroke="oklch(0.554 0.046 257.417)" fontSize={12} />
              <YAxis domain={[0, 100]} stroke="oklch(0.554 0.046 257.417)" fontSize={12} />
              <Tooltip />
              <Bar dataKey="score" fill="oklch(0.488 0.243 264.376)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="font-semibold text-foreground mb-4">Trend Across Months</h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={byEmployee}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.929 0.013 255.508)" />
              <XAxis dataKey="name" stroke="oklch(0.554 0.046 257.417)" fontSize={11} />
              <YAxis domain={[0, 100]} stroke="oklch(0.554 0.046 257.417)" fontSize={12} />
              <Tooltip />
              <Legend />
              {months.map((m, i) => (
                <Line key={m} type="monotone" dataKey={m} stroke={["oklch(0.646 0.222 41.116)", "oklch(0.6 0.118 184.704)", "oklch(0.769 0.188 70.08)"][i % 3]} strokeWidth={2} />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted text-muted-foreground">
            <tr>
              <th className="text-left px-4 py-3 font-medium">Employee</th>
              {months.map((m) => <th key={m} className="text-right px-4 py-3 font-medium">{m}</th>)}
              <th className="text-right px-4 py-3 font-medium">Rating</th>
            </tr>
          </thead>
          <tbody>
            {data.employees.map((e) => {
              const latestRec = data.performance.find((p) => p.employeeId === e.id && p.month === latest);
              return (
                <tr key={e.id} className="border-t border-border hover:bg-muted/50">
                  <td className="px-4 py-3 font-medium text-foreground">{e.name}</td>
                  {months.map((m) => {
                    const r = data.performance.find((p) => p.employeeId === e.id && p.month === m);
                    return <td key={m} className="px-4 py-3 text-right">{r?.score ?? "—"}</td>;
                  })}
                  <td className="px-4 py-3 text-right">
                    <span className={`text-xs px-2 py-1 rounded-md font-medium capitalize ${
                      latestRec?.rating === "excellent" ? "bg-chart-2/15 text-chart-2" :
                      latestRec?.rating === "good" ? "bg-chart-3/15 text-chart-3" :
                      latestRec?.rating === "average" ? "bg-chart-4/15 text-chart-4" :
                      "bg-destructive/15 text-destructive"
                    }`}>{latestRec?.rating ?? "—"}</span>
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
