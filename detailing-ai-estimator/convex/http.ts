import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { internal } from "./_generated/api";

const http = httpRouter();

http.route({
  path: "/receive-call",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const { audioUrl } = await request.json();

    // TODO: Add tenant identification logic here
    // For now, we'll skip it for simplicity

    // Create a new call record
    const callId = await ctx.runMutation(api.calls.createCall, {});

    // Schedule the processing of the call recording
    await ctx.scheduler.runAfter(0, internal.files.calls.processCallRecording, {
      callId,
      audioUrl,
    });

    return new Response(null, { status: 200 });
  }),
});

export default http;
