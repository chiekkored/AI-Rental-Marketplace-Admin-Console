"use client";

import Link from "next/link";
import {
  Banknote,
  CalendarClock,
  ChartNoAxesCombined,
  ClipboardCheck,
  ShoppingBag,
  Users,
} from "lucide-react";

import {
  CategoryActivityChart,
  RevenueOverviewChart,
} from "@/components/admin/dashboard-chart";
import { useDashboardData } from "@/components/admin/dashboard/hooks/use-dashboard-data";
import { StatusBadge } from "@/components/admin/status-badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function DashboardOverview() {
  const { data, error, loading } = useDashboardData();

  if (loading && !data) {
    return <div className="text-sm text-muted-foreground">Loading dashboard metrics...</div>;
  }

  if (!data) {
    return <div className="text-sm text-destructive">{error ?? "Dashboard metrics are unavailable."}</div>;
  }

  const pendingAdminWork =
    data.metrics.pendingApprovals +
    data.metrics.pendingReports +
    data.metrics.pendingCancellations +
    data.metrics.pendingDamage;
  const summaryCards = [
    {
      change: `${formatCurrency(data.metrics.rentalGmvMonth)} rental GMV this month`,
      icon: Banknote,
      label: "Net Lend Revenue",
      value: formatCurrency(data.metrics.netLendRevenueMonth),
    },
    {
      change: "Total renter payments captured this month",
      icon: ChartNoAxesCombined,
      label: "Gross Payment Volume",
      value: formatCurrency(data.metrics.grossPaymentVolumeMonth),
    },
    {
      change: "Confirmed through return workflows",
      icon: CalendarClock,
      label: "Active Bookings",
      value: formatCount(data.metrics.activeBookings),
    },
    {
      change: "Available and visible listings",
      icon: ShoppingBag,
      label: "Active Listings",
      value: formatCount(data.metrics.activeListings),
    },
    {
      change: "Registered marketplace accounts",
      icon: Users,
      label: "Total Users",
      value: formatCount(data.metrics.totalUsers),
    },
    {
      change: `${formatCount(data.metrics.pendingReports)} reports, ${formatCount(data.metrics.pendingApprovals)} approvals`,
      icon: ClipboardCheck,
      label: "Pending Admin Work",
      value: formatCount(pendingAdminWork),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-normal">
          Platform overview
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Live marketplace, financial, and moderation metrics.
        </p>
        {error ? <p className="mt-2 text-sm text-destructive">{error}</p> : null}
      </div>

      <section className="grid admin-page-grid gap-4">
        {summaryCards.map((card) => (
          <Card key={card.label}>
            <CardHeader className="flex flex-row items-start justify-between space-y-0">
              <div>
                <CardDescription>{card.label}</CardDescription>
                <CardTitle className="mt-2 text-2xl">{card.value}</CardTitle>
              </div>
              <div className="flex size-10 items-center justify-center rounded-md bg-primary/10 text-primary">
                <card.icon className="size-5" />
              </div>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              {card.change}
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Revenue overview</CardTitle>
            <CardDescription>
              Net Lend revenue compared with gross renter payment volume.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {data.revenueMonths.length ? (
              <RevenueOverviewChart data={data.revenueMonths} />
            ) : (
              <EmptyMetricState text="No paid booking metrics are available yet." />
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Most active categories</CardTitle>
            <CardDescription>
              Current-month paid bookings by listing category.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {data.categories.length ? (
              <CategoryActivityChart data={data.categories} />
            ) : (
              <EmptyMetricState text="No category activity is available this month." />
            )}
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Recent activity</CardTitle>
          <CardDescription>
            Latest registrations, reports, bookings, and review queues.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Event</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.activities.map((activity) => (
                <TableRow key={activity.id}>
                  <TableCell className="font-medium">
                    {activity.href ? (
                      <Link className="hover:underline" href={activity.href}>
                        {activity.title}
                      </Link>
                    ) : (
                      activity.title
                    )}
                  </TableCell>
                  <TableCell>{activity.subject}</TableCell>
                  <TableCell className="capitalize">{activity.type}</TableCell>
                  <TableCell>
                    <StatusBadge value={activity.status} />
                  </TableCell>
                  <TableCell>{formatDate(activity.occurredAt)}</TableCell>
                </TableRow>
              ))}
              {!data.activities.length ? (
                <TableRow>
                  <TableCell className="h-24 text-center text-muted-foreground" colSpan={5}>
                    No recent activity is available.
                  </TableCell>
                </TableRow>
              ) : null}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function EmptyMetricState({ text }: { text: string }) {
  return (
    <div className="flex h-[280px] items-center justify-center text-sm text-muted-foreground">
      {text}
    </div>
  );
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-PH", {
    currency: "PHP",
    maximumFractionDigits: 2,
    style: "currency",
  }).format(value);
}

function formatCount(value: number) {
  return new Intl.NumberFormat("en-PH").format(value);
}

function formatDate(value: Date | null) {
  if (!value) return "Not set";
  return new Intl.DateTimeFormat("en-PH", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);
}
