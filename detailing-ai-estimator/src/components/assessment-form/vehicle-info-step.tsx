'use client';

import { useFormContext } from './form-context';
import { StrichSDK, PopupScanner } from '@pixelverse/strichjs-sdk';
import { useEffect, useState } from 'react';

export function VehicleInfoStep() {
  const { formData, setFormData, setCurrentStep } = useFormContext();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Initialize StrichSDK when the component mounts
    StrichSDK.initialize(process.env.NEXT_PUBLIC_STRICH_LICENSE_KEY!)
      .then(() => console.log('STRICH SDK initialized'))
      .catch(err => {
        console.error('STRICH SDK initialization failed:', err)
        setError('Could not initialize VIN scanner.')
      });
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleDecodeVin = async (vin: string) => {
    setError(null);
    try {
      const response = await fetch(`https://api.apiverve.com/v1/vindecoder/decode?vin=${vin}`);
      if (!response.ok) {
        throw new Error('VIN decoding failed');
      }
      const data = await response.json();
      if (data.success) {
        setFormData({
          ...formData,
          vin,
          vehicleMake: data.data.make,
          vehicleModel: data.data.model,
          vehicleYear: data.data.year,
        });
      } else {
        throw new Error(data.error.message || 'VIN decoding failed');
      }
    } catch (err) {
      console.error('VIN decoding failed:', err);
      setError('Failed to decode VIN. Please check the VIN and try again.');
    }
  };

  const handleScanVin = async () => {
    setError(null);
    try {
      const scanner = new PopupScanner();
      const detection = await scanner.scan();
      if (detection && detection.data) {
        await handleDecodeVin(detection.data);
      }
    } catch (err) {
      console.error('VIN scanning failed:', err);
      setError('VIN scanning failed. Please try again or enter the VIN manually.');
    }
  };

  const handleNext = () => {
    setCurrentStep(3);
  };

  const handleBack = () => {
    setCurrentStep(1);
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Vehicle Information</h2>
      {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">{error}</div>}
      <div className="mb-4">
        <label htmlFor="vin" className="block text-sm font-medium text-gray-700">
          VIN
        </label>
        <div className="flex items-center">
          <input
            type="text"
            name="vin"
            id="vin"
            value={formData.vin}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          />
          <button
            onClick={handleScanVin}
            className="ml-2 px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
          >
            Scan VIN
          </button>
        </div>
      </div>
      <div className="mb-4">
        <label htmlFor="vehicleMake" className="block text-sm font-medium text-gray-700">
          Make
        </label>
        <input
          type="text"
          name="vehicleMake"
          id="vehicleMake"
          value={formData.vehicleMake}
          onChange={handleChange}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
        />
      </div>
      <div className="mb-4">
        <label htmlFor="vehicleModel" className="block text-sm font-medium text-gray-700">
          Model
        </label>
        <input
          type="text"
          name="vehicleModel"
          id="vehicleModel"
          value={formData.vehicleModel}
          onChange={handleChange}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
        />
      </div>
      <div className="mb-4">
        <label htmlFor="vehicleYear" className="block text-sm font-medium text-gray-700">
          Year
        </label>
        <input
          type="number"
          name="vehicleYear"
          id="vehicleYear"
          value={formData.vehicleYear || ''}
          onChange={handleChange}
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
          onClick={handleNext}
          className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
        >
          Next
        </button>
      </div>
    </div>
  );
}
