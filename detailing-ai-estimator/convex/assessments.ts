import { v } from "convex/values";
import { action, internalQuery, mutation, query } from "./_generated/server";
import { api, internal } from "./_generated/api";
import { getUserId } from "./lib/utils";

export const submitAssessment = mutation({
  args: {
    vehicle: v.object({
      vin: v.string(),
      make: v.string(),
      model: v.string(),
      year: v.number(),
    }),
    conditionNotes: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await getUserId(ctx);

    if (!user) {
      throw new Error("User not found");
    }

    if (!user.tenantId) {
      throw new Error("User is not associated with a tenant");
    }

    // 1. Create the vehicle
    const vehicleId = await ctx.db.insert("vehicles", {
      ...args.vehicle,
    });

    // 2. Create the assessment
    const assessmentId = await ctx.db.insert("assessments", {
      tenantId: user.tenantId,
      userId: user._id,
      vehicleId,
      conditionNotes: args.conditionNotes,
      status: "pending",
    });

    // 3. Trigger the pricing action
    await ctx.scheduler.runAfter(0, api.assessments.getPricing, {
      assessmentId,
    });

    return assessmentId;
  },
});

export const getPricing = action({
  args: {
    assessmentId: v.id("assessments"),
  },
  handler: async (ctx, args) => {
    const assessment = await ctx.runQuery(internal.assessments.getAssessment, {
      assessmentId: args.assessmentId,
    });
    if (!assessment) {
      console.error("Assessment not found");
      return;
    }

    const vehicle = await ctx.runQuery(api.vehicles.getVehicle, {
      vehicleId: assessment.vehicleId,
    });
    if (!vehicle) {
      console.error("Vehicle not found");
      return;
    }

    const prompt = `
      You are an expert car detailer. Based on the following information, provide a price estimate for a full detail.
      Vehicle: ${vehicle.year} ${vehicle.make} ${vehicle.model}
      Condition: ${assessment.conditionNotes}
      Provide the price as a single number.
    `;

    try {
      const response = await fetch("http://localhost:11434/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "llama2", // Or any other model you have running
          prompt,
          stream: false,
        }),
      });

      if (!response.ok) {
        throw new Error(
          `Ollama API request failed with status ${response.status}`
        );
      }

      const data = await response.json();
      const estimatedPrice = parseInt(data.response, 10);

      if (isNaN(estimatedPrice)) {
        throw new Error("Failed to parse price from Ollama response");
      }

      // Save the estimate to the database
      await ctx.runMutation(internal.assessments.saveEstimate, {
        assessmentId: args.assessmentId,
        tenantId: assessment.tenantId,
        amount: estimatedPrice,
        breakdown: {
          base: estimatedPrice - 20,
          conditioning: 20,
        },
      });
    } catch (error) {
      console.error("Failed to get pricing from Ollama:", error);
      // Fallback to a random price if the AI fails
      const estimatedPrice = Math.floor(Math.random() * (500 - 100 + 1)) + 100;
      await ctx.runMutation(internal.assessments.saveEstimate, {
        assessmentId: args.assessmentId,
        tenantId: assessment.tenantId,
        amount: estimatedPrice,
        breakdown: {
          base: estimatedPrice - 20,
          conditioning: 20,
          "AI Fallback": 0,
        },
      });
    }
  },
});

export const saveEstimate = internalMutation({
  args: {
    assessmentId: v.id("assessments"),
    tenantId: v.id("tenants"),
    amount: v.number(),
    breakdown: v.any(),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("estimates", {
      assessmentId: args.assessmentId,
      tenantId: args.tenantId,
      amount: args.amount,
      breakdown: args.breakdown,
    });
    await ctx.db.patch(args.assessmentId, { status: "completed" });
  },
});

export const getAssessment = internalQuery({
  args: {
    assessmentId: v.id("assessments"),
  },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.assessmentId);
  },
});

export const getAssessments = query({
  args: {},
  handler: async (ctx, args) => {
    const user = await getUserId(ctx);

    if (!user || !user.tenantId) {
      return [];
    }

    if (user.role !== "Admin" && user.role !== "Detailer") {
        return [];
    }

    return await ctx.db
      .query("assessments")
      .withIndex("by_tenantId", (q) => q.eq("tenantId", user.tenantId!))
      .collect();
  },
});

export const getEstimateByAssessmentId = query({
  args: {
    assessmentId: v.id("assessments"),
  },
  handler: async (ctx, args) => {
    const user = await getUserId(ctx);

    if (!user) {
      return null;
    }

    const estimate = await ctx.db
      .query("estimates")
      .withIndex("by_assessmentId", (q) => q.eq("assessmentId", args.assessmentId))
      .first();

    if (!estimate) {
      return null;
    }

    if (estimate.tenantId !== user.tenantId) {
      // This is a security check to ensure that a user can only see estimates for their own tenant.
      // In a real application, you might want to throw an error here instead of returning null.
      return null;
    }

    return estimate;
  },
});
