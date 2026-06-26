"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type {
  DashboardCategoryActivity,
  DashboardRevenueMonth,
} from "@/components/admin/dashboard/data/dashboard-queries";

export function RevenueOverviewChart({
  data,
}: {
  data: DashboardRevenueMonth[];
}) {
  return (
    <ResponsiveContainer height={300} width="100%">
      <AreaChart data={data} margin={{ left: 0, right: 4, top: 8 }}>
        <defs>
          <linearGradient id="revenueFill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.26} />
            <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" />
        <XAxis dataKey="label" tickLine={false} />
        <YAxis
          tickFormatter={formatCompactMoney}
          tickLine={false}
          width={58}
          yAxisId="revenue"
        />
        <YAxis
          hide
          orientation="right"
          yAxisId="volume"
        />
        <Tooltip
          contentStyle={{
            borderColor: "hsl(var(--border))",
            borderRadius: "8px",
          }}
        />
        <Legend />
        <Area
          dataKey="netLendRevenue"
          fill="url(#revenueFill)"
          name="Net Lend revenue"
          stroke="hsl(var(--primary))"
          strokeWidth={2}
          type="monotone"
          yAxisId="revenue"
        />
        <Line
          dataKey="grossPaymentVolume"
          dot={false}
          name="Gross payment volume"
          stroke="hsl(var(--muted-foreground))"
          strokeWidth={2}
          type="monotone"
          yAxisId="volume"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function CategoryActivityChart({
  data,
}: {
  data: DashboardCategoryActivity[];
}) {
  return (
    <ResponsiveContainer height={280} width="100%">
      <BarChart data={data} margin={{ left: 0, right: 12, top: 8 }}>
        <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" />
        <XAxis dataKey="categoryName" tickLine={false} />
        <YAxis tickLine={false} width={36} />
        <Tooltip
          contentStyle={{
            borderColor: "hsl(var(--border))",
            borderRadius: "8px",
          }}
        />
        <Bar
          dataKey="bookingCount"
          fill="hsl(var(--primary) / 0.78)"
          name="Bookings"
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}

function formatCompactMoney(value: number) {
  return new Intl.NumberFormat("en-PH", {
    compactDisplay: "short",
    currency: "PHP",
    notation: "compact",
    style: "currency",
  }).format(value);
}
