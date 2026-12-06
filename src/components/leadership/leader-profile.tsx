import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { LEADERS, leaderLinks, leaderPath, type Leader } from '@/lib/leadership';
import SubHero from '@/components/subpages/sub-hero';
import SubMeta from '@/components/subpages/sub-meta';
import SubCta from '@/components/subpages/sub-cta';
import LeaderPortrait from './leader-portrait';
import './leadership.css';

/** Splits a Vietnamese name so the given name sits on its own gold line. */
function nameLines(name: string) {
  const words = name.split(' ');
  return [words.slice(0, -2).join(' '), words.slice(-2).join(' ')];
}

export default async function LeaderProfile({ locale, leader }: { locale: string; leader: Leader }) {
  const t = await getTranslations({ locale, namespace: 'leadership' });
  const s = await getTranslations({ locale, namespace: 'sub' });
  const own = (key: string) => t(`people.${leader.slug}.${key}`);
  const bio = t.raw(`people.${leader.slug}.bio`) as string[];
  const index = String(LEADERS.indexOf(leader) + 1).padStart(2, '0');
  const others = LEADERS.filter((l) => l.slug !== leader.slug);
  const [family, given] = nameLines(leader.name);

  return (
    <>
      <SubHero
        className="lead-hero"
        crumbs={[{ label: s('home'), href: '/' }, { label: t('crumb'), href: '/leadership' }, { label: leader.name }]}
        status={own('role')}
        title={
          <>
            {family}
            {family && <br />}
            <em>{given}.</em>
          </>
        }
      >
        <p className="lead-hero-alt mono">
          {leader.altName} · {own('job_title')}
        </p>
        <p className="sub-lead">{own('lead')}</p>
        <LeaderPortrait leader={leader} size="hero" index={index} priority />
        <SubMeta
          items={[
            { label: t('meta_role'), value: own('role') },
            { label: t('meta_company'), value: 'Nexora Technology' },
            { label: t('meta_since'), value: leader.since },
            { label: t('meta_location'), value: t('location') },
          ]}
        />
      </SubHero>

      <section className="sub-section lead-body">
        <div className="lead-chapter">
          <h2 className="mono">01 / {t('intro')}</h2>
          <div className="lead-bio">
            {/* Optional headline line; profiles without one skip it. */}
            {t.has(`people.${leader.slug}.opening`) && <p className="lead-opening">{own('opening')}</p>}
            {bio.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {t.has(`people.${leader.slug}.quote`) && (
              <blockquote className="lead-quote">
                <p>“{own('quote')}”</p>
                <cite className="mono">{leader.name}</cite>
              </blockquote>
            )}
          </div>
        </div>
        <div className="lead-chapter">
          <h2 className="mono">02 / {t('connect')}</h2>
          <div className="lead-links">
            {leaderLinks(leader).map((row) => (
              <a
                key={row.kind}
                href={row.href}
                {...(row.kind !== 'email' && { target: '_blank', rel: 'noopener' })}
              >
                <span className="mono">{t(`link_${row.kind}`)}</span>
                <strong>{row.label}</strong>
                <span aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
        </div>
        {others.length > 0 && (
          <div className="lead-chapter">
            <h2 className="mono">03 / {t('others')}</h2>
            <div className="lead-others">
              {others.map((other) => (
                <Link key={other.slug} className="lead-other" href={leaderPath(other.slug)}>
                  <LeaderPortrait leader={other} size="thumb" />
                  <div>
                    <span className="mono">{t(`people.${other.slug}.role`)}</span>
                    <h3>{other.name}</h3>
                  </div>
                  <span className="lead-arrow" aria-hidden="true">↗</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>

      <SubCta locale={locale} title={t('cta_title')} desc={t('cta_desc')} label={t('cta_btn')} />
    </>
  );
}
