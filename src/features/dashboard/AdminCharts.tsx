"use client";

import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartPanel } from "@/components/ui/ChartPanel";
import type { AdminAnalytics } from "@/lib/data";
import { useFormat, useT, useTheme, useTl } from "@/providers/PrefsProvider";

/** Chart colours per theme (kept in step with the CSS tokens; recharts needs literal colours). */
const palette = {
  light: { axis: "#5b6a5f", grid: "#dde5da", cursor: "#e7efe3", sandbox: "#234c3d", demo: "#c98a45", line: "#9a6224", tipBg: "#ffffff", tipText: "#202b25" },
  dark: { axis: "#a6b6ab", grid: "#2c4036", cursor: "#1d3127", sandbox: "#62b58a", demo: "#e5b57d", line: "#e5b57d", tipBg: "#16241d", tipText: "#e8efe9" },
} as const;

/** Both charts render MongoDB aggregation results. Verified (sandbox/live) and seeded demo revenue are separate series. */
export default function AdminCharts({ data }: { data: AdminAnalytics }) {
  const t = useT();
  const tl = useTl();
  const f = useFormat();
  const { theme } = useTheme();
  const c = palette[theme];
  const axis = { fontSize: 12, fill: c.axis };
  const { revenueByCategory, ordersOverTime } = data;
  const hasDemo = revenueByCategory.some((r) => r.demoRevenue > 0);
  const months = ordersOverTime.map((r) => ({ ...r, label: f.monthYear(r.key) }));
  const cats = revenueByCategory.map((r) => ({ ...r, label: tl(r.category) }));
  const tip = { contentStyle: { background: c.tipBg, color: c.tipText, border: `1px solid ${c.grid}`, borderRadius: 12 }, itemStyle: { color: c.tipText }, labelStyle: { color: c.tipText } };
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <ChartPanel title="Sandbox revenue by crop category" subtitle={hasDemo ? "BDT · SSLCommerz Sandbox test payments vs seeded demo records" : "BDT · SSLCommerz Sandbox test payments"}>
        <div role="img" aria-label={t("Bar chart of sandbox revenue by crop category: {summary}", { summary: cats.map((r) => t("{cat} sandbox {a}, demo {b}", { cat: r.label, a: f.bdt(r.revenue), b: f.bdt(r.demoRevenue) })).join("; ") || t("no data") })} className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={cats} margin={{ left: 0, right: 8, top: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={c.grid} vertical={false} />
              <XAxis dataKey="label" tick={axis} tickLine={false} axisLine={false} interval={0} angle={-20} textAnchor="end" height={56} />
              <YAxis tick={axis} tickLine={false} axisLine={false} width={48} tickFormatter={(v) => f.num(Number(v), 0)} />
              <Tooltip formatter={(v) => f.bdt(Number(v))} cursor={{ fill: c.cursor }} {...tip} />
              <Legend wrapperStyle={{ color: c.axis }} />
              <Bar dataKey="revenue" name={t("Sandbox (test)")} stackId="r" fill={c.sandbox} />
              <Bar dataKey="demoRevenue" name={t("Seeded demo")} stackId="r" fill={c.demo} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartPanel>
      <ChartPanel title="Orders over time" subtitle="Orders per month (Asia/Dhaka)">
        <div role="img" aria-label={t("Line chart of orders per month: {summary}", { summary: months.map((r) => `${r.label} ${f.num(r.orders, 0)}`).join(", ") })} className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={months} margin={{ left: 0, right: 12, top: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={c.grid} vertical={false} />
              <XAxis dataKey="label" tick={axis} tickLine={false} axisLine={false} />
              <YAxis tick={axis} tickLine={false} axisLine={false} width={36} allowDecimals={false} tickFormatter={(v) => f.num(Number(v), 0)} />
              <Tooltip {...tip} formatter={(v) => [f.num(Number(v), 0), t("Orders")]} />
              <Line type="monotone" dataKey="orders" stroke={c.line} strokeWidth={3} dot={{ r: 4, fill: c.line }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </ChartPanel>
    </div>
  );
}
