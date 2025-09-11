'use client';

import { FormProvider, useFormContext } from './form-context';
import { ClientInfoStep } from './client-info-step';
import { VehicleInfoStep } from './vehicle-info-step';
import { ConditionStep } from './condition-step';

function FormSteps() {
  const { currentStep } = useFormContext();

  switch (currentStep) {
    case 1:
      return <ClientInfoStep />;
    case 2:
      return <VehicleInfoStep />;
    case 3:
      return <ConditionStep />;
    default:
      return <ClientInfoStep />;
  }
}

export function MultiStepForm({ tenantId }: { tenantId: string }) {
  return (
    <FormProvider tenantId={tenantId}>
      <div className="max-w-2xl mx-auto p-8 bg-white rounded-lg shadow-md">
        <FormSteps />
      </div>
    </FormProvider>
  );
}
