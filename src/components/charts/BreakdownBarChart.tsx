"use client";

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from "recharts";
import type { GroupStat } from "@/lib/analytics";

export function BreakdownBarChart({ data, metric = "winRate" }: { data: GroupStat[]; metric?: "winRate" | "totalPnl" | "count" }) {
  if (data.length === 0) return null;
  const sliced = data.slice(0, 8);

  return (
    <ResponsiveContainer width="100%" height={Math.max(220, sliced.length * 38)}>
      <BarChart data={sliced} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1f2739" horizontal={false} />
        <XAxis type="number" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={{ stroke: "#232b3d" }} tickLine={false} />
        <YAxis dataKey="key" type="category" width={150} tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{ background: "#121826", border: "1px solid #232b3d", borderRadius: 12, direction: "rtl", fontFamily: "var(--font-vazirmatn)" }}
          formatter={(value) => [Number(value ?? 0).toLocaleString("fa-IR"), metric === "winRate" ? "نرخ برد (٪)" : metric === "totalPnl" ? "سود/زیان" : "تعداد"]}
        />
        <Bar dataKey={metric} radius={[0, 8, 8, 0]}>
          {sliced.map((entry, i) => (
            <Cell key={i} fill={entry[metric] >= (metric === "winRate" ? 50 : 0) ? "#22c55e" : "#ef4444"} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
