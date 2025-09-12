import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { api } from "@/../convex/_generated/api";
import { Preloaded, prefetchQuery } from "convex/nextjs";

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
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

async function AnalyticsDashboard({
  preloadedStats,
  preloadedBookings,
}: {
  preloadedStats: Preloaded<typeof api.dashboard.getStatsForDashboard>;
  preloadedBookings: Preloaded<typeof api.dashboard.getRecentServiceBookings>;
}) {
  const stats = preloadedStats.get();
  const bookings = preloadedBookings.get();

  const totalRevenue = stats?.reduce((acc, s) => acc + s.totalRevenue, 0) ?? 0;
  const totalBookings = stats?.reduce((acc, s) => acc + s.totalBookings, 0) ?? 0;
  const avgRevenuePerBooking = totalBookings > 0 ? totalRevenue / totalBookings : 0;

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-8">Analytics Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Total Revenue</CardTitle>
            <CardDescription>This Month</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">${totalRevenue.toFixed(2)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Total Bookings</CardTitle>
            <CardDescription>This Month</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{totalBookings}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Avg. Revenue/Booking</CardTitle>
            <CardDescription>This Month</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">${avgRevenuePerBooking.toFixed(2)}</p>
          </CardContent>
        </Card>
      </div>
      <div className="mt-8">
        <Card>
          <CardHeader>
            <CardTitle>Revenue Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer className="h-[300px] w-full" config={{}}>
              <BarChart data={stats ?? []}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="date"
                  tickFormatter={(value) => new Date(value * 86400000).toLocaleDateString()}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="totalRevenue" fill="var(--color-primary)" radius={4} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
      <div className="mt-8">
        <Card>
          <CardHeader>
            <CardTitle>Recent Bookings</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Service</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Revenue</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings?.map((booking) => (
                  <TableRow key={booking._id}>
                    <TableCell>{booking.serviceType}</TableCell>
                    <TableCell>
                      {new Date(booking.bookingDate * 1000).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      ${booking.revenue.toFixed(2)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default async function AnalyticsPage() {
  const user = await currentUser();
  if (!user) {
    redirect("/sign-in");
  }

  const hasAccess = user.publicMetadata.role === 'admin' || user.publicMetadata.role === 'member';
  if (!hasAccess) {
    redirect("/");
  }

  const preloadedStats = await prefetchQuery(api.dashboard.getStatsForDashboard, { range: "month" });
  const preloadedBookings = await prefetchQuery(api.dashboard.getRecentServiceBookings, {});

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <AnalyticsDashboard preloadedStats={preloadedStats} preloadedBookings={preloadedBookings} />
    </Suspense>
  );
}
