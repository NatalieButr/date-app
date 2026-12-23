import { streamChat } from '../api/onboardingClient';
import type { BasicInfo, ChatMessage } from './schemas';

interface RunChatTurnOptions {
  messages: ChatMessage[];
  text: string;
  basicInfo?: BasicInfo;
  onMessagesChange: (msgs: ChatMessage[]) => void;
  /** Injected so tests do not hit the network. */
  stream?: typeof streamChat;
}

/** Appends the user message, streams the assistant reply into the list token by token. */
export async function runChatTurn({
  messages,
  text,
  basicInfo,
  onMessagesChange,
  stream = streamChat,
}: RunChatTurnOptions): Promise<void> {
  const updatedMsgs: ChatMessage[] = [...messages, { role: 'user', content: text }];
  onMessagesChange(updatedMsgs);

  let assistantText = '';
  await stream(
    updatedMsgs,
    (token) => {
      assistantText += token;
      onMessagesChange([...updatedMsgs, { role: 'assistant', content: assistantText }]);
    },
    undefined,
    basicInfo,
  );
  onMessagesChange([...updatedMsgs, { role: 'assistant', content: assistantText }]);
}
