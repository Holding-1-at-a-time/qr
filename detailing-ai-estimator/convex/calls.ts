import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const getCall = query({
  args: {
    callId: v.id("calls"),
  },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.callId);
  },
});

export const getText = query({
  args: {
    id: v.id("texts"),
  },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const createCall = mutation({
  args: {},
  handler: async (ctx) => {
    // TODO: Add tenant identification logic here
    const callId = await ctx.db.insert("calls", {
      status: "processing",
      // @ts-ignore
      tenantId: "123", // FIXME: get from auth
    });
    return callId;
  },
});
