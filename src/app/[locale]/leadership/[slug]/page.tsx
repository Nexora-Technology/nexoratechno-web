import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { buildAlternates, localePath, OG_IMAGES, SITE_URL } from '@/lib/seo';
import { LEADERS, leaderBySlug, leaderPath, personJsonLd } from '@/lib/leadership';
import LeaderProfile from '@/components/leadership/leader-profile';

interface Props {
  params: Promise<{ locale: string; slug: string }>;
}

// Profiles live in code; an unknown slug hits notFound() below. Not using
// `dynamicParams = false`: after the post-deploy revalidatePath('/', 'layout')
// Next regenerates these pages as a missing fallback and caches a 404.
export function generateStaticParams() {
  return routing.locales.flatMap((locale) => LEADERS.map(({ slug }) => ({ locale, slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const leader = leaderBySlug(slug);
  if (!leader) return {};
  const t = await getTranslations({ locale, namespace: 'leadership' });
  // Lead with the name readers of this language search for; keep the other alongside.
  const names = locale === 'vi' ? `${leader.name} (${leader.altName})` : `${leader.altName} (${leader.name})`;
  const title = `${names} — ${t(`people.${slug}.role`).split(' · ')[0]}, Nexora Technology`;
  const description = t(`people.${slug}.lead`);
  const images = leader.photo
    ? [{ url: `${SITE_URL}${leader.photo}`, alt: leader.name }]
    : OG_IMAGES;
  return {
    title: { absolute: title },
    description,
    alternates: buildAlternates(locale, leaderPath(slug)),
    openGraph: { type: 'profile', title, description, images },
    twitter: { card: 'summary_large_image', title, description, images },
  };
}

export default async function LeaderPage({ params }: Props) {
  const { locale, slug } = await params;
  const leader = leaderBySlug(slug);
  if (!leader) notFound();
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'leadership' });
  const url = localePath(locale, leaderPath(slug));
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url,
    description: t(`people.${slug}.lead`),
    mainEntity: personJsonLd({ leader, origin: SITE_URL, url, jobTitle: t(`people.${slug}.job_title`) }),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <LeaderProfile locale={locale} leader={leader} />
    </>
  );
}
