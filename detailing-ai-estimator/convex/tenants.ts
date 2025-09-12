import { v } from "convex/values";
import { internalQuery } from "./_generated/server";

export const getTenant = internalQuery({
  args: { clerkId: v.string() },
  async handler(ctx, args) {
    return await ctx.db
      .query("tenants")
      .withIndex("by_clerk_org_id", (q) => q.eq("clerkOrgId", args.clerkId))
      .unique();
  },
});
