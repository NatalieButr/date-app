import type { PublicProfile } from '@/entities/profile';
import { SwipeDeck } from '@/widgets/swipe-deck';

function profile(id: number, name: string, age: number, city: string): PublicProfile {
  return {
    id: `00000000-0000-4000-8000-00000000000${id}`,
    name,
    age,
    gender: 'Female',
    city,
    bio: `Bio of ${name}`,
    interests: ['hiking', 'coffee'],
    values: ['honesty'],
    seeking: null,
    avatar_url: null,
  };
}

const PROFILES: PublicProfile[] = [
  profile(1, 'Alice', 28, 'Warsaw'),
  profile(2, 'Bella', 30, 'Krakow'),
  profile(3, 'Clara', 26, 'Gdansk'),
];

/** Test-only page: SwipeDeck with fixed profiles (KAN-43). */
export function SwipeDeckTestPage() {
  return (
    <main className="mx-auto max-w-screen-md px-4 py-6">
      <SwipeDeck initialProfiles={PROFILES} />
    </main>
  );
}
