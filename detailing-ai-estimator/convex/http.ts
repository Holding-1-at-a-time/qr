import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { internal } from "./_generated/api";

const http = httpRouter();

http.route({
  path: "/clerk",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const payloadString = await request.text();
    const headerPayload = request.headers;

    try {
      const result = await ctx.runAction(internal.clerk.fulfill, {
        payload: payloadString,
        headers: {
          "svix-id": headerPayload.get("svix-id")!,
          "svix-timestamp": headerPayload.get("svix-timestamp")!,
          "svix-signature": headerPayload.get("svix-signature")!,
        },
      });

      switch (result.type) {
        case "user.created":
          await ctx.runMutation(internal.users.createUser, {
            clerkId: result.data.id,
            email: result.data.email_addresses[0]?.email_address,
            name: `${result.data.first_name} ${result.data.last_name}`,
          });
          break;
        case "user.updated":
          await ctx.runMutation(internal.users.updateUser, {
            clerkId: result.data.id,
          });
          break;
        case "user.deleted":
          await ctx.runMutation(internal.users.deleteUser, {
            clerkId: result.data.id!,
          });
          break;
        case "organizationMembership.created":
          const tenant = await ctx.runQuery(internal.tenants.getTenant, {
            clerkId: result.data.organization.id,
          });

          if (!tenant) {
            throw new Error("Tenant not found");
          }

          await ctx.runMutation(internal.users.updateUser, {
            clerkId: result.data.public_user_data.user_id,
            tenantId: tenant._id,
            role: result.data.role,
          });
          break;
      }

      return new Response(null, {
        status: 200,
      });
    } catch (err) {
      return new Response("Webhook Error", {
        status: 400,
      });
    }
  }),
});

export default http;
