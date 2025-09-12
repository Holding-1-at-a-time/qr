import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  tenants: defineTable({
    name: v.string(),
    clerkOrgId: v.string(),
  }).index("by_clerk_org_id", ["clerkOrgId"]),

  users: defineTable({
    name: v.string(),
    email: v.string(),
    clerkUserId: v.string(),
    tenantId: v.optional(v.id("tenants")),
    role: v.optional(v.string()), // "Admin", "Detailer", "Client"
  }).index("by_clerk_user_id", ["clerkUserId"]),

  vehicles: defineTable({
    vin: v.string(),
    make: v.string(),
    model: v.string(),
    year: v.number(),
  }).index("by_vin", ["vin"]),

  assessments: defineTable({
    tenantId: v.id("tenants"),
    userId: v.id("users"),
    vehicleId: v.id("vehicles"),
    conditionNotes: v.string(),
    status: v.string(), // e.g., 'pending', 'completed'
  }).index("by_tenantId", ["tenantId"]),

  estimates: defineTable({
    assessmentId: v.id("assessments"),
    tenantId: v.id("tenants"),
    amount: v.number(),
    breakdown: v.any(), // Store a JSON object with the cost breakdown
  }).index("by_assessmentId", ["assessmentId"]),

  pricingModels: defineTable({
    tenantId: v.id("tenants"),
    embedding: v.array(v.float64()),
  }).vectorIndex("by_embedding", {
    vectorField: "embedding",
    dimensions: 1536, // Example dimension, should match your embedding model
  }),
});
