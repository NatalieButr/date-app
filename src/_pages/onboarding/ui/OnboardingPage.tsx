'use client';

import {
  useOnboardingFlow,
  BasicInfoForm,
  OnboardingChat,
  OnboardingProgress,
  BioPicker,
  ExtractingStep,
  GeneratingBioStep,
} from '@/features/onboarding';

const HEADINGS = {
  1: 'Tell us about yourself',
  2: "Let's get to know you",
  3: 'Analyzing your answers',
  4: 'Choose your bio',
} as const;

export function OnboardingPage() {
  const { state, messages, setMessages, setBasicInfo, setChosenBio, setError, onChatDone, onSave } =
    useOnboardingFlow();

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <OnboardingProgress step={state.step} />

        <h1 className="text-2xl font-bold mb-6">{HEADINGS[state.step]}</h1>

        {state.error ? (
          <div className="mb-4 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {state.error}
            <button onClick={() => setError(null)} className="ml-2 underline underline-offset-2">
              Dismiss
            </button>
          </div>
        ) : null}

        {state.step === 1 ? <BasicInfoForm onSubmit={setBasicInfo} /> : null}

        {state.step === 2 ? (
          <OnboardingChat
            messages={messages}
            onMessagesChange={setMessages}
            onDone={(finalMsgs) => void onChatDone(finalMsgs)}
            basicInfo={state.basicInfo ?? undefined}
          />
        ) : null}

        {state.step === 3 ? <ExtractingStep /> : null}

        {state.step === 4 ? (
          state.bioOptions ? (
            <BioPicker
              options={state.bioOptions}
              chosenBio={state.chosenBio}
              onChoose={setChosenBio}
              onConfirm={() => void onSave()}
            />
          ) : (
            <GeneratingBioStep />
          )
        ) : null}
      </div>
    </main>
  );
}
