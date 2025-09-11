'use client';

import { useQuery } from 'convex/react';
import { api } from '@/../convex/_generated/api';
import { Id } from '@/../convex/_generated/dataModel';

type Props = {
  params: {
    assessmentId: Id<'assessments'>;
  };
};

export default function EstimatePage({ params }: Props) {
  const estimate = useQuery(api.assessments.getEstimateByAssessmentId, {
    assessmentId: params.assessmentId,
  });

  if (estimate === undefined) {
    return <div>Loading...</div>;
  }

  if (!estimate) {
    return (
      <div className="text-center p-8">
        <h1 className="text-2xl font-bold mb-4">Generating Your Estimate...</h1>
        <p>Please wait a moment while we calculate your personalized estimate.</p>
        {/* You could add a spinner or auto-refresh logic here */}
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-8 bg-white rounded-lg shadow-md">
      <h1 className="text-3xl font-bold mb-4 text-center">Your Estimate</h1>
      <div className="text-5xl font-bold text-center mb-8">${estimate.amount.toFixed(2)}</div>
      <div className="mb-4">
        <h2 className="text-xl font-bold mb-2">Breakdown:</h2>
        <ul>
          {Object.entries(estimate.breakdown).map(([key, value]) => (
            <li key={key} className="flex justify-between py-1">
              <span>{key.charAt(0).toUpperCase() + key.slice(1)}</span>
              <span>${(value as number).toFixed(2)}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="text-sm text-gray-500 mt-8">
        This is an estimate and may be subject to change upon in-person inspection.
      </p>
    </div>
  );
}
