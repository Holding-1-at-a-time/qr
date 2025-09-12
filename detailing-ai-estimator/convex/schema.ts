import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  organizations: defineTable({
    name: v.string(),
    clerkOrgId: v.string(),
  }).index("by_clerk_org_id", ["clerkOrgId"]),

  users: defineTable({
    name: v.string(),
    email: v.string(),
    clerkUserId: v.string(),
    orgId: v.optional(v.id("organizations")),
  }).index("by_clerk_user_id", ["clerkUserId"]),

  vehicles: defineTable({
    vin: v.string(),
    make: v.string(),
    model: v.string(),
    year: v.number(),
  }).index("by_vin", ["vin"]),

  assessments: defineTable({
    orgId: v.id("organizations"),
    userId: v.id("users"),
    vehicleId: v.id("vehicles"),
    conditionNotes: v.string(),
    status: v.string(), // e.g., 'pending', 'completed'
  }),

  estimates: defineTable({
    assessmentId: v.id("assessments"),
    orgId: v.id("organizations"),
    amount: v.number(),
    breakdown: v.any(), // Store a JSON object with the cost breakdown
  }).index("by_assessmentId", ["assessmentId"]),

  pricingModels: defineTable({
    orgId: v.id("organizations"),
    embedding: v.array(v.float64()),
  }).vectorIndex("by_embedding", {
    vectorField: "embedding",
    dimensions: 1536, // Example dimension, should match your embedding model
  }),

  clients: defineTable({
    orgId: v.id("organizations"),
    name: v.string(),
    email: v.string(),
    phone: v.optional(v.string()),
  }).index("by_orgId", ["orgId"]),

  serviceBookings: defineTable({
    orgId: v.id("organizations"),
    serviceType: v.string(),
    revenue: v.number(),
    bookingDate: v.number(), // Unix timestamp
    clientContactId: v.optional(v.id("clients")),
  }).index("by_orgId", ["orgId"]),

  stats: defineTable({
    orgId: v.id("organizations"),
    date: v.number(), // Unix timestamp for the day
    totalRevenue: v.number(),
    totalBookings: v.number(),
    serviceMix: v.any(),
  })
    .index("by_orgId_date", ["orgId", "date"]),
});
