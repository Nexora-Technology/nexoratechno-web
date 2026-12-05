import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { LEADERS, leaderPath } from '@/lib/leadership';
import LeaderPortrait from './leader-portrait';
import './leadership.css';

/** Compact leadership list under the company values on the home page. */
export default function LeaderStrip() {
  const t = useTranslations('leadership');
  return (
    <div className="lead-strip">
      <div className="lead-strip-head mono">
        <span>{t('strip_title')}</span>
        <Link href="/leadership">{t('strip_all')} →</Link>
      </div>
      {LEADERS.map((leader) => (
        <Link key={leader.slug} className="lead-strip-row" href={leaderPath(leader.slug)}>
          <LeaderPortrait leader={leader} size="thumb" />
          <div>
            <h3>{leader.name}</h3>
            <span className="mono">{t(`people.${leader.slug}.role`)}</span>
          </div>
          <span className="lead-strip-more">
            {t('view')} <span aria-hidden="true">↗</span>
          </span>
        </Link>
      ))}
    </div>
  );
}
