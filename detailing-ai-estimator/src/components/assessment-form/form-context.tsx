'use client';

import { createContext, useContext, useState, ReactNode } from 'react';

type FormState = {
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  vehicleMake: string;
  vehicleModel: string;
  vehicleYear: number | null;
  vin: string;
  conditionNotes: string;
};

type FormContextType = {
  tenantId: string;
  formData: FormState;
  setFormData: (data: FormState) => void;
  currentStep: number;
  setCurrentStep: (step: number) => void;
};

const FormContext = createContext<FormContextType | undefined>(undefined);

export function FormProvider({ children, tenantId }: { children: ReactNode, tenantId: string }) {
  const [formData, setFormData] = useState<FormState>({
    clientName: '',
    clientEmail: '',
    clientPhone: '',
    vehicleMake: '',
    vehicleModel: '',
    vehicleYear: null,
    vin: '',
    conditionNotes: '',
  });
  const [currentStep, setCurrentStep] = useState(1);

  return (
    <FormContext.Provider value={{ tenantId, formData, setFormData, currentStep, setCurrentStep }}>
      {children}
    </FormContext.Provider>
  );
}

export function useFormContext() {
  const context = useContext(FormContext);
  if (!context) {
    throw new Error('useFormContext must be used within a FormProvider');
  }
  return context;
}
