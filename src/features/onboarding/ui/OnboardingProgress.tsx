import type { OnboardingStep } from '../model/useOnboarding';

const STEP_LABELS: Record<OnboardingStep, string> = {
  1: 'Basic info',
  2: 'Chat',
  3: 'Analyzing…',
  4: 'Your bio',
};

interface OnboardingProgressProps {
  step: OnboardingStep;
}

/** Three-segment progress bar. Step 3 ("Analyzing") is background work and shares display step 2. */
export function OnboardingProgress({ step }: OnboardingProgressProps) {
  const displayStep = step === 3 ? 2 : step === 4 ? 3 : step;

  return (
    <div className="mb-8">
      <div
        role="progressbar"
        aria-valuenow={displayStep}
        aria-valuemin={1}
        aria-valuemax={3}
        aria-label="Onboarding progress"
        className="flex items-center gap-2 mb-2"
      >
        {/* keys 1, 2, 4: step 3 shares display step 2 with key 2 */}
        {[1, 2, 4].map((s) => (
          <div
            key={s}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              step >= s ? 'bg-primary shadow-[0_0_8px] shadow-primary/70' : 'bg-muted'
            }`}
          />
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        Step {displayStep} of 3 — {STEP_LABELS[step]}
      </p>
    </div>
  );
}
