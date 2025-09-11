'use client';

import { useFormContext } from './form-context';

export function ClientInfoStep() {
  const { formData, setFormData, setCurrentStep } = useFormContext();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleNext = () => {
    setCurrentStep(2);
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Client Information</h2>
      <div className="mb-4">
        <label htmlFor="clientName" className="block text-sm font-medium text-gray-700">
          Name
        </label>
        <input
          type="text"
          name="clientName"
          id="clientName"
          value={formData.clientName}
          onChange={handleChange}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
        />
      </div>
      <div className="mb-4">
        <label htmlFor="clientEmail" className="block text-sm font-medium text-gray-700">
          Email
        </label>
        <input
          type="email"
          name="clientEmail"
          id="clientEmail"
          value={formData.clientEmail}
          onChange={handleChange}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
        />
      </div>
      <div className="mb-4">
        <label htmlFor="clientPhone" className="block text-sm font-medium text-gray-700">
          Phone
        </label>
        <input
          type="tel"
          name="clientPhone"
          id="clientPhone"
          value={formData.clientPhone}
          onChange={handleChange}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
        />
      </div>
      <button
        onClick={handleNext}
        className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
      >
        Next
      </button>
    </div>
  );
}
