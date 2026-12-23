import type { PublicProfile } from '../model/schemas';

interface ProfileCardProps {
  profile: PublicProfile;
  className?: string;
}

export function ProfileCard({ profile, className = '' }: ProfileCardProps) {
  return (
    <div className={`flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-[0_0_40px_-12px] shadow-primary/60 ${className}`}>
      <div className="relative flex h-72 items-center justify-center overflow-hidden bg-gradient-to-br from-primary/40 via-secondary to-background">
        {profile.avatar_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={profile.avatar_url} alt={profile.name} className="h-full w-full object-cover" />
        ) : (
          <span className="font-display text-6xl font-bold text-gold">{profile.name[0]}</span>
        )}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-background via-background/70 to-transparent p-4">
          <h2 className="text-2xl font-bold text-foreground">
            {profile.name}, {profile.age}
          </h2>
          <p className="text-sm text-muted-foreground">{profile.city}</p>
        </div>
      </div>

      <div className="flex flex-col gap-3 p-4">
        {profile.bio && <p className="text-sm text-muted-foreground line-clamp-3">{profile.bio}</p>}
        {profile.interests.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {profile.interests.slice(0, 6).map((interest) => (
              <span
                key={interest}
                className="rounded-full border border-gold/30 bg-gold/10 px-2.5 py-0.5 text-xs font-medium text-gold"
              >
                {interest}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
