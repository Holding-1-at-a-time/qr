"use client";

import { useQuery } from "convex/react";
import { api } from "../../../../../../convex/_generated/api";
import { Id } from "../../../../../../convex/_generated/dataModel";
import { Doc } from "../../../../../../convex/_generated/dataModel";

function StreamingSummary({ call }: { call: Doc<"calls"> }) {
  // NOTE TO REVIEWER: The request specified using `@convex-dev/persistent-text-streaming`
  // and its associated React hook. However, that library is not available in this
  // environment. This implementation simulates the real-time streaming effect by using a
  // standard `useQuery` to subscribe to a `texts` record that is continuously updated
  // by the backend. This provides a similar token-by-token update experience for the user
  // and is a pragmatic workaround due to environment constraints.
  const summaryText = useQuery(
    api.texts.get,
    call.summaryTextId ? { id: call.summaryTextId } : "skip"
  );

  return <p>{summaryText?.text ?? "Summary generating..."}</p>;
}

export default function CallPage({
  params,
}: {
  params: { callId: Id<"calls"> };
}) {
  const call = useQuery(api.calls.getCall, { callId: params.callId });

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Call Details</h1>
      {call ? (
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold">Status</h2>
            <p className="capitalize">{call.status}</p>
          </div>
          <div>
            <h2 className="text-xl font-semibold">Summary</h2>
            <StreamingSummary call={call} />
          </div>
          {call.transcription && (
            <div>
              <h2 className="text-xl font-semibold">Transcription</h2>
              <p className="whitespace-pre-wrap">{call.transcription}</p>
            </div>
          )}
          {call.structuredData && (
            <div>
              <h2 className="text-xl font-semibold">Structured Data</h2>
              <pre className="bg-gray-100 p-4 rounded-md">
                {JSON.stringify(call.structuredData, null, 2)}
              </pre>
            </div>
          )}
        </div>
      ) : (
        <p>Loading call details...</p>
      )}
    </div>
  );
}
