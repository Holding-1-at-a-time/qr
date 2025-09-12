import { QueryCtx, MutationCtx } from "./_generated/server";
import { ConvexError } from "convex/values";

export const getOrgId = async (ctx: QueryCtx | MutationCtx) => {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) {
    throw new ConvexError("User is not authenticated.");
  }

  const orgId = identity.orgIds?.[0];
  if (!orgId) {
    throw new ConvexError("User is not part of an organization.");
  }

  // Check user's role
  const { has } = await ctx.auth.getViewer();
  const isAuthorized = await has({ role: "admin" }) || await has({ role: "member" });
  if (!isAuthorized) {
    throw new ConvexError("User is not authorized to view this data.");
  }

  return orgId;
};
