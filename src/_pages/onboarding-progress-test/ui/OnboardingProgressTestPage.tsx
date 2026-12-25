import { OnboardingProgress, type OnboardingStep } from '@/features/onboarding';

// The real component at every state.step. Step 3 ("Analyzing") shares display step 2 with step 2.
const CASES: { label: string; step: OnboardingStep }[] = [
  { label: 'Progress at display step 1', step: 1 },
  { label: 'Progress at display step 2', step: 2 },
  { label: 'Progress while analyzing', step: 3 },
  { label: 'Progress at display step 3', step: 4 },
];

export function OnboardingProgressTestPage() {
  return (
    <div className="p-6 flex flex-col gap-8 max-w-md mx-auto">
      {CASES.map(({ label, step }) => (
        <section key={step} aria-label={label}>
          <h2 className="text-sm font-semibold mb-3">{label}</h2>
          <OnboardingProgress step={step} />
        </section>
      ))}
    </div>
  );
}
