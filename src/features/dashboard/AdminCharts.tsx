"use client";

import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartPanel } from "@/components/ui/ChartPanel";
import { ordersOverTime, revenueByCategory } from "@/fixtures";
import { formatBDT } from "@/lib/format";

const axis = { fontSize: 12, fill: "#5b6a5f" };

export default function AdminCharts() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <ChartPanel title="Revenue by crop category" subtitle="Valid payments, BDT">
        <div role="img" aria-label={`Bar chart of revenue by crop category: ${revenueByCategory.map((r) => `${r.category} ${formatBDT(r.revenue)}`).join(", ")}`} className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={revenueByCategory} margin={{ left: 0, right: 8, top: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#DDE5DA" vertical={false} />
              <XAxis dataKey="category" tick={axis} tickLine={false} axisLine={false} interval={0} angle={-20} textAnchor="end" height={56} />
              <YAxis tick={axis} tickLine={false} axisLine={false} width={48} tickFormatter={(v) => `${v / 1000}k`} />
              <Tooltip formatter={(v) => formatBDT(Number(v))} cursor={{ fill: "#E7EFE3" }} />
              <Bar dataKey="revenue" fill="#234C3D" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartPanel>
      <ChartPanel title="Orders over time" subtitle="Orders per month">
        <div role="img" aria-label={`Line chart of orders per month: ${ordersOverTime.map((r) => `${r.month} ${r.orders}`).join(", ")}`} className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={ordersOverTime} margin={{ left: 0, right: 12, top: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#DDE5DA" vertical={false} />
              <XAxis dataKey="month" tick={axis} tickLine={false} axisLine={false} />
              <YAxis tick={axis} tickLine={false} axisLine={false} width={36} />
              <Tooltip />
              <Line type="monotone" dataKey="orders" stroke="#C98A45" strokeWidth={3} dot={{ r: 4, fill: "#C98A45" }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </ChartPanel>
    </div>
  );
}
