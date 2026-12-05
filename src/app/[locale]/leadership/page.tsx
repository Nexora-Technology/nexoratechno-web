import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { buildAlternates, OG_IMAGES } from '@/lib/seo';
import LeadershipListing from '@/components/leadership/leadership-listing';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'leadership' });
  const title = `${t('meta_title')} — Nexora Technology`;
  const description = t('meta_desc');
  return {
    title: t('meta_title'),
    description,
    alternates: buildAlternates(locale, '/leadership'),
    openGraph: { type: 'website', title, description, images: OG_IMAGES },
    twitter: { card: 'summary_large_image', title, description, images: OG_IMAGES },
  };
}

export default async function LeadershipPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <LeadershipListing locale={locale} />;
}
