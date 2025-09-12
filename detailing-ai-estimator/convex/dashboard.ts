import { query } from "./_generated/server";
import { v } from "convex/values";
import { getOrgId } from "./utils";

export const getStatsForDashboard = query({
  args: {
    range: v.optional(v.union(v.literal("month"), v.literal("quarter"))),
  },
  handler: async (ctx, args) => {
    const orgId = await getOrgId(ctx);
    if (!orgId) {
      return null;
    }

    // Determine the date range
    const now = new Date();
    let startDate: Date;

    if (args.range === "quarter") {
      const quarter = Math.floor(now.getMonth() / 3);
      startDate = new Date(now.getFullYear(), quarter * 3, 1);
    } else {
      // Default to month
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    }

    const startOfDayTimestamp = Math.floor(startDate.getTime() / (1000 * 60 * 60 * 24));

    const stats = await ctx.db
      .query("stats")
      .withIndex("by_orgId_date", (q) => q.eq("orgId", orgId).gte("date", startOfDayTimestamp))
      .collect();

    return stats;
  },
});

export const getRecentServiceBookings = query({
  handler: async (ctx) => {
    const orgId = await getOrgId(ctx);
    if (!orgId) {
      return [];
    }

    const bookings = await ctx.db
      .query("serviceBookings")
      .withIndex("by_orgId", (q) => q.eq("orgId", orgId))
      .order("desc")
      .take(10);

    return bookings;
  },
});
