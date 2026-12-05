import type { Leader } from '@/lib/leadership';

interface Props {
  leader: Leader;
  /** card: listing, hero: profile header, thumb: small round avatar. */
  size: 'card' | 'hero' | 'thumb';
  index?: string;
  /** Above the fold: load first instead of lazily. */
  priority?: boolean;
}

/** 4:5 portrait, or a monogram block until the real photo is added. */
export default function LeaderPortrait({ leader, size, index, priority }: Props) {
  if (leader.photo) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- static 4:5 portrait served from /public
      <img
        className={`lead-portrait is-${size}`}
        src={leader.photo}
        width={1200}
        height={1500}
        alt={leader.name}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
      />
    );
  }
  return (
    <div className={`lead-portrait is-${size} is-empty`} aria-hidden="true">
      {index && size !== 'thumb' && <span className="mono">{index}</span>}
      <b>{size === 'thumb' ? leader.initials.slice(-1) : leader.initials}</b>
    </div>
  );
}
