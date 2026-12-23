import 'server-only';
import { notFound } from 'next/navigation';
import { serverEnv } from '@/shared/config/env.server';
import { OnboardingStepsTestPage } from './ui/OnboardingStepsTestPage';

export function OnboardingStepsTestRoute() {
  if (!serverEnv().USE_TEST_ROUTES) notFound();
  return <OnboardingStepsTestPage />;
}
