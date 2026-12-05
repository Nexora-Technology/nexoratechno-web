import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { LEADERS, leaderPath } from '@/lib/leadership';
import SubHero from '@/components/subpages/sub-hero';
import SubCta from '@/components/subpages/sub-cta';
import LeaderPortrait from './leader-portrait';
import './leadership.css';

const pad = (n: number) => String(n).padStart(2, '0');

export default async function LeadershipListing({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'leadership' });
  const s = await getTranslations({ locale, namespace: 'sub' });

  return (
    <>
      <SubHero
        crumbs={[{ label: s('home'), href: '/' }, { label: t('crumb') }]}
        status={t('status')}
        title={
          <>
            {t('title_1')}
            <br />
            <em>{t('title_2')}</em>
          </>
        }
        lead={t('lead')}
      />
      <section className="sub-section">
        <div className="lead-marker mono">
          <span>
            01 — {pad(LEADERS.length)}
          </span>
          <span>{t('team_marker')}</span>
        </div>
        <div className="lead-people">
          {LEADERS.map((leader, i) => (
            <Link key={leader.slug} className="lead-card" href={leaderPath(leader.slug)}>
              <LeaderPortrait leader={leader} size="card" index={pad(i + 1)} />
              <p className="lead-role mono">
                {pad(i + 1)} / {t(`people.${leader.slug}.role`)}
              </p>
              <h2>{leader.name}</h2>
              <p className="lead-alt mono">{leader.altName}</p>
              <p className="lead-focus">{t(`people.${leader.slug}.focus`)}</p>
              <span className="lead-more">
                {t('view')} <span aria-hidden="true">↗</span>
              </span>
            </Link>
          ))}
        </div>
      </section>
      <SubCta locale={locale} title={t('cta_title')} desc={t('cta_desc')} label={t('cta_btn')} />
    </>
  );
}
