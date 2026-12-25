'use client';

import { useCallback, useState } from 'react';

import { saveProfile } from '../server/saveProfile';
import { analyzeAnswers } from './analyzeAnswers';
import type { ChatMessage } from './schemas';
import { useOnboarding } from './useOnboarding';

/** The whole onboarding flow: step state, the chat transcript, analysis after the chat, saving. */
export function useOnboardingFlow() {
  const { state, setBasicInfo, setExtracted, setBioOptions, setChosenBio, setError, goToStep } =
    useOnboarding();
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const onChatDone = useCallback(
    async (finalMessages: ChatMessage[]) => {
      goToStep(3);
      try {
        await analyzeAnswers({
          messages: finalMessages,
          basicInfo: state.basicInfo ?? undefined,
          onExtracted: setExtracted,
          onBioOptions: setBioOptions,
        });
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to analyze your answers. Please try again.',
        );
        goToStep(2);
      }
    },
    [goToStep, setExtracted, setBioOptions, setError, state.basicInfo],
  );

  const onSave = useCallback(async () => {
    if (!state.basicInfo || !state.extracted || !state.chosenBio) return;
    setError(null);
    try {
      await saveProfile({
        basicInfo: state.basicInfo,
        extracted: state.extracted,
        bio: state.chosenBio,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save profile. Please try again.');
    }
  }, [state.basicInfo, state.extracted, state.chosenBio, setError]);

  return { state, messages, setMessages, setBasicInfo, setChosenBio, setError, onChatDone, onSave };
}
