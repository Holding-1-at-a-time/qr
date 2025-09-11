import { v } from "convex/values";
import { query } from "./_generated/server";

export const getVehicle = query({
    args: {
        vehicleId: v.id("vehicles"),
    },
    handler: async (ctx, args) => {
        return await ctx.db.get(args.vehicleId);
    },
});
