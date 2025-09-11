import { MultiStepForm } from '@/components/assessment-form/multi-step-form';

type Props = {
  params: {
    tenantId: string;
  };
};

export default function AssessPage({ params }: Props) {
  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-8 text-center">
        Vehicle Self-Assessment
      </h1>
      <MultiStepForm tenantId={params.tenantId} />
    </div>
  );
}
