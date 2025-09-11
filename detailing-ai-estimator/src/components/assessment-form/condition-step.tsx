'use client';

import { useFormContext } from './form-context';
import { useMutation } from 'convex/react';
import { api } from '@/../convex/_generated/api';
import { useRouter } from 'next/navigation';
import { useUser } from '@clerk/nextjs';
import { useState } from 'react';

export function ConditionStep() {
  const { formData, setFormData, setCurrentStep, tenantId } = useFormContext();
  const submitAssessment = useMutation(api.assessments.submitAssessment);
  const router = useRouter();
  const { user } = useUser();
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async () => {
    setError(null);
    if (!user) {
      setError("You must be logged in to submit an assessment.");
      return;
    }
    try {
      const assessmentId = await submitAssessment({
        tenantId: tenantId as any,
        userId: user.id as any,
        vehicle: {
          vin: formData.vin,
          make: formData.vehicleMake,
          model: formData.vehicleModel,
          year: formData.vehicleYear!,
        },
        conditionNotes: formData.conditionNotes,
      });
      router.push(`/assessment/${assessmentId}/estimate`);
    } catch (err) {
      console.error('Failed to submit assessment:', err);
      setError('Failed to submit assessment. Please try again.');
    }
  };

  const handleBack = () => {
    setCurrentStep(2);
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Condition Assessment</h2>
      {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">{error}</div>}
      <div className="mb-4">
        <label htmlFor="conditionNotes" className="block text-sm font-medium text-gray-700">
          Please describe the condition of your vehicle
        </label>
        <textarea
          name="conditionNotes"
          id="conditionNotes"
          value={formData.conditionNotes}
          onChange={handleChange}
          rows={4}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
        />
      </div>
      <div className="flex justify-between">
        <button
          onClick={handleBack}
          className="px-4 py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400"
        >
          Back
        </button>
        <button
          onClick={handleSubmit}
          className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
        >
          Submit
        </button>
      </div>
    </div>
  );
}
