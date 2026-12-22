import { ChatPage } from '@/_pages/chat';

interface ChatPageProps {
  params: Promise<{ matchId: string }>;
}

export default async function Page({ params }: ChatPageProps) {
  const { matchId } = await params;
  return <ChatPage matchId={matchId} />;
}
