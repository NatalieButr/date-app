'use client';

import { useState } from 'react';

import { BasicInfoForm, BioPicker, type BioOptions } from '@/features/onboarding';

const BIO_OPTIONS: BioOptions = {
  options: [
    { tone: 'warm', text: 'Coffee, long walks and good conversation.' },
    { tone: 'playful', text: 'Professional overthinker, amateur chef.' },
    { tone: 'direct', text: 'Looking for something real. Hiking beats small talk.' },
  ],
};

// Test-only page (USE_TEST_ROUTES): the onboarding steps that normally sit behind auth.
export function OnboardingStepsTestPage() {
  const [bio, setBio] = useState('');

  return (
    <main className="mx-auto flex max-w-md flex-col gap-10 p-6">
      <section aria-label="Basic info step">
        <h1 className="mb-4 text-2xl font-bold">Tell us about yourself</h1>
        <BasicInfoForm onSubmit={() => undefined} />
      </section>

      <section aria-label="Bio step">
        <h2 className="mb-4 text-xl font-bold">Pick your bio</h2>
        <BioPicker options={BIO_OPTIONS} chosenBio={bio} onChoose={setBio} onConfirm={() => undefined} />
      </section>
    </main>
  );
}
