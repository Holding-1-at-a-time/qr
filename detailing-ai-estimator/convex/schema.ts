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
  }),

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

  clients: defineTable({
    tenantId: v.id("tenants"),
    name: v.optional(v.string()),
    phone: v.string(),
  }).index("by_phone", ["tenantId", "phone"]),

  calls: defineTable({
    tenantId: v.id("tenants"),
    // Status of the call processing
    status: v.union(
      v.literal("processing"),
      v.literal("completed"),
      v.literal("failed")
    ),
    // The audio recording of the call
    audioFileId: v.optional(v.id("_storage")),
    // The transcript of the call
    transcription: v.optional(v.string()),
    // A brief summary of the call
    summary: v.optional(v.string()),
    // The ID of the text stream for the summary
    summaryTextId: v.optional(v.id("texts")),
    // Structured data extracted from the call
    structuredData: v.optional(v.any()), // Store a JSON object
  }),

  texts: defineTable({
    text: v.string(),
  }),

  bookings: defineTable({
    tenantId: v.id("tenants"),
    clientId: v.id("clients"),
    callId: v.id("calls"),
    // Status of the booking
    status: v.union(
      v.literal("pending"),
      v.literal("confirmed"),
      v.literal("cancelled")
    ),
    // The proposed date for the booking
    bookingDate: v.optional(v.string()),
  }),
});
