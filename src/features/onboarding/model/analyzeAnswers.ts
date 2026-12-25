import { extractProfile, generateBio } from '../api/onboardingClient';
import type { BasicInfo, BioOptions, ChatMessage, ProfileExtract } from './schemas';

interface AnalyzeAnswersOptions {
  messages: ChatMessage[];
  basicInfo?: BasicInfo;
  onExtracted: (extracted: ProfileExtract) => void;
  onBioOptions: (options: BioOptions) => void;
  /** Injected so tests do not hit the network. */
  extract?: typeof extractProfile;
  bio?: typeof generateBio;
}

/**
 * Turns the finished chat into a profile extract, then into bio options.
 * Each result is reported as soon as it is ready; a failure in either call rejects.
 */
export async function analyzeAnswers({
  messages,
  basicInfo,
  onExtracted,
  onBioOptions,
  extract = extractProfile,
  bio = generateBio,
}: AnalyzeAnswersOptions): Promise<void> {
  onExtracted(await extract(messages, basicInfo));
  onBioOptions(await bio(messages, basicInfo));
}
