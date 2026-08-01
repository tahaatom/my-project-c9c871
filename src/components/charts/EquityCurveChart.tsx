"use client";

import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { toJalaliDisplay } from "@/lib/jalali";

export function EquityCurveChart({ data }: { data: { date: string; equity: number }[] }) {
  if (data.length === 0) return null;
  const chartData = data.map((d, i) => ({ ...d, label: i + 1, jalali: toJalaliDisplay(d.date) }));

  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="equityFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#22c55e" stopOpacity={0.35} />
            <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#1f2739" vertical={false} />
        <XAxis dataKey="label" tick={{ fill: "#64748b", fontSize: 11 }} tickLine={false} axisLine={{ stroke: "#232b3d" }} />
        <YAxis tick={{ fill: "#64748b", fontSize: 11 }} tickLine={false} axisLine={false} width={60} />
        <Tooltip
          contentStyle={{ background: "#121826", border: "1px solid #232b3d", borderRadius: 12, direction: "rtl", fontFamily: "var(--font-vazirmatn)" }}
          labelFormatter={(_, payload) => (payload?.[0]?.payload ? `معامله شماره ${payload[0].payload.label} — ${payload[0].payload.jalali}` : "")}
          formatter={(value) => [Number(value ?? 0).toLocaleString("fa-IR"), "موجودی تجمعی"]}
        />
        <Area type="monotone" dataKey="equity" stroke="#22c55e" strokeWidth={2} fill="url(#equityFill)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}
