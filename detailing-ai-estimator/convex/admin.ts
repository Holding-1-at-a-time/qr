import { query } from "./_generated/server";
import { getUserId } from "./lib/utils";

export const getSomeAdminData = query({
  args: {},
  handler: async (ctx, args) => {
    const user = await getUserId(ctx);

    if (!user) {
      return null;
    }

    if (user.role !== "Admin") {
      return null;
    }

    // In a real application, you would fetch some admin-specific data here
    return {
      message: "Hello, Admin!",
    };
  },
});
