import { Auth } from "convex/server";
import { internal } from "../_generated/api";
import { httpAction } from "../_generated/server";

export async function getUserId(ctx: { auth: Auth; runQuery: any }) {
  const identity = await ctx.auth.getUserIdentity();

  if (!identity) {
    return null;
  }

  const user = await ctx.runQuery(internal.users.getUser, {
    clerkId: identity.subject,
  });

  if (user === null) {
    return null;
  }

  return user;
}
