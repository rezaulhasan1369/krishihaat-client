"use client";

import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartPanel } from "@/components/ui/ChartPanel";
import { formatBDT } from "@/lib/format";
import type { AdminAnalytics } from "@/lib/data";

const axis = { fontSize: 12, fill: "#5b6a5f" };

/** Both charts render MongoDB aggregation results. Verified (sandbox/live) and seeded demo revenue are separate series. */
export default function AdminCharts({ data }: { data: AdminAnalytics }) {
  const { revenueByCategory, ordersOverTime } = data;
  const hasDemo = revenueByCategory.some((r) => r.demoRevenue > 0);
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <ChartPanel title="Sandbox revenue by crop category" subtitle={hasDemo ? "BDT · SSLCommerz Sandbox test payments vs seeded demo records" : "BDT · SSLCommerz Sandbox test payments"}>
        <div role="img" aria-label={`Bar chart of sandbox revenue by crop category: ${revenueByCategory.map((r) => `${r.category} sandbox ${formatBDT(r.revenue)}, demo ${formatBDT(r.demoRevenue)}`).join("; ") || "no data"}`} className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={revenueByCategory} margin={{ left: 0, right: 8, top: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#DDE5DA" vertical={false} />
              <XAxis dataKey="category" tick={axis} tickLine={false} axisLine={false} interval={0} angle={-20} textAnchor="end" height={56} />
              <YAxis tick={axis} tickLine={false} axisLine={false} width={48} tickFormatter={(v) => (v >= 1000 ? `${v / 1000}k` : String(v))} />
              <Tooltip formatter={(v) => formatBDT(Number(v))} cursor={{ fill: "#E7EFE3" }} />
              <Legend />
              <Bar dataKey="revenue" name="Sandbox (test)" stackId="r" fill="#234C3D" />
              <Bar dataKey="demoRevenue" name="Seeded demo" stackId="r" fill="#C98A45" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartPanel>
      <ChartPanel title="Orders over time" subtitle="Orders per month (Asia/Dhaka)">
        <div role="img" aria-label={`Line chart of orders per month: ${ordersOverTime.map((r) => `${r.month} ${r.orders}`).join(", ")}`} className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={ordersOverTime} margin={{ left: 0, right: 12, top: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#DDE5DA" vertical={false} />
              <XAxis dataKey="month" tick={axis} tickLine={false} axisLine={false} />
              <YAxis tick={axis} tickLine={false} axisLine={false} width={36} allowDecimals={false} />
              <Tooltip />
              <Line type="monotone" dataKey="orders" stroke="#C98A45" strokeWidth={3} dot={{ r: 4, fill: "#C98A45" }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </ChartPanel>
    </div>
  );
}
