import { v } from "convex/values";
import { internalMutation, internalQuery } from "./_generated/server";

export const getUser = internalQuery({
  args: { clerkId: v.string() },
  async handler(ctx, args) {
    return await ctx.db
      .query("users")
      .withIndex("by_clerk_user_id", (q) => q.eq("clerkUserId", args.clerkId))
      .unique();
  },
});

export const createUser = internalMutation({
  args: {
    clerkId: v.string(),
    email: v.string(),
    name: v.string(),
    role: v.optional(v.string()),
    tenantId: v.optional(v.id("tenants")),
  },
  async handler(ctx, args) {
    await ctx.db.insert("users", {
      clerkUserId: args.clerkId,
      email: args.email,
      name: args.name,
      role: args.role,
      tenantId: args.tenantId,
    });
  },
});

export const updateUser = internalMutation({
  args: {
    clerkId: v.string(),
    role: v.optional(v.string()),
    tenantId: v.optional(v.id("tenants")),
  },
  async handler(ctx, args) {
    const user = await getUser(ctx, { clerkId: args.clerkId });

    if (!user) {
      throw new Error("User not found");
    }

    await ctx.db.patch(user._id, {
      role: args.role,
      tenantId: args.tenantId,
    });
  },
});

export const deleteUser = internalMutation({
  args: { clerkId: v.string() },
  async handler(ctx, args) {
    const user = await getUser(ctx, { clerkId: args.clerkId });

    if (!user) {
      throw new Error("User not found");
    }

    await ctx.db.delete(user._id);
  },
});
