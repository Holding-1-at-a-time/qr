import { internalMutation, query } from "./_generated/server";
import { v } from "convex/values";

export const getText = query({
  args: {
    id: v.id("texts"),
  },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const createText = internalMutation({
  args: { text: v.string() },
  handler: async (ctx, { text }) => {
    return await ctx.db.insert("texts", { text });
  },
});

export const appendText = internalMutation({
  args: { textId: v.id("texts"), token: v.string() },
  handler: async (ctx, { textId, token }) => {
    const textDoc = await ctx.db.get(textId);
    if (textDoc) {
      await ctx.db.patch(textId, { text: textDoc.text + token });
    }
  },
});
