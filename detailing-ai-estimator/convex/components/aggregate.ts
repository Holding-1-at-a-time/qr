import { component } from "convex/server";
import { api } from "../_generated/api";
import { defineAggregate, Aggregation } from "@convex-dev/aggregate";
import { v } from "convex/values";

// Define the aggregation
const dailyStatsAggregation: Aggregation<typeof api.serviceBookings.get, any> = {
  // The table to read from
  table: "serviceBookings",
  // The function to get the data to aggregate
  get: api.serviceBookings.get,
  // How to group the data
  groupBy: "orgId",
  // How to aggregate the data
  reduce: {
    totalRevenue: {
      // The field to aggregate
      field: "revenue",
      // The aggregation operation
      operation: "sum",
    },
    totalBookings: {
      // The field to aggregate
      field: "_id",
      // The aggregation operation
      operation: "count",
    },
  },
  // Where to write the results
  writeTo: {
    table: "stats",
    // How to map the aggregated data to the new table
    mapping: (grouped) => ({
      orgId: grouped.key,
      date: Math.floor(Date.now() / (1000 * 60 * 60 * 24)), // Today's date as a day number
      totalRevenue: grouped.totalRevenue,
      totalBookings: grouped.totalBookings,
      serviceMix: {}, // Will implement later
    }),
  },
};

// Initialize the component
const aggregate = component(
  defineAggregate(dailyStatsAggregation)
);

export default aggregate;

// Schedule the aggregation to run daily
aggregate.cron("0 0 * * *", "aggregateDailyStats"); // Run at midnight every day
