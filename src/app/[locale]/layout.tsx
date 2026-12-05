import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { Providers } from '@/components/providers/providers';
import { Be_Vietnam_Pro, DM_Sans, IBM_Plex_Mono } from 'next/font/google';
import SiteHeader from '@/components/layout/site-header';
import SiteFooter from '@/components/layout/site-footer';
import { buildAlternates, localePath, OG_IMAGES, LOGO_URL, SITE_URL } from '@/lib/seo';
import { LEADERS, personId } from '@/lib/leadership';
import { getWordPressSiteIcons } from '@/lib/wordpress-site-icon';
import '@/app/globals.css';

const bodyFont = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body',
  display: 'swap',
});
// DM Sans has no Vietnamese glyphs; the display stack falls back to Be Vietnam Pro per glyph.
const displayFont = DM_Sans({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-display',
  display: 'swap',
});
const monoFont = IBM_Plex_Mono({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

interface LocaleLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

// ISR so the WordPress Site Icon lands in the HTML even though WordPress is
// unreachable during `docker build`. Short window = icon appears minutes after
// a deploy; the icon fetch itself is cached for an hour (wordpress-site-icon.ts).
// Must be a literal — Next parses segment config statically.
export const revalidate = 300;

export function generateStaticParams() {
  return routing.locales.map((locale: string) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isVi = locale === 'vi';

  // Title AND description are intentionally English for both locales
  // (brand decision, 7/2026) — the site presents in English by default.
  const title = 'Nexora Technology | Software Development Company';
  const description =
    'Software company in Ho Chi Minh City — web development, mobile apps, IoT, and legacy migration.';
  const icons = await getWordPressSiteIcons();

  return {
    // `absolute` sets the home title verbatim and ignores the root layout's
    // template (the string already contains the brand — avoids duplicating it).
    // `template` is re-declared so child pages (Blog, Careers…) still get the
    // "| Nexora Technology" suffix on their short titles.
    title: { absolute: title, template: '%s | Nexora Technology' },
    description,
    ...(icons && { icons }),
    alternates: buildAlternates(locale, ''),
    openGraph: {
      locale: isVi ? 'vi_VN' : 'en_US',
      url: localePath(locale, ''),
      siteName: 'Nexora Technology',
      title,
      description,
      type: 'website',
      images: OG_IMAGES,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: OG_IMAGES,
    },
  };
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as (typeof routing.locales)[number])) {
    notFound();
  }

  setRequestLocale(locale);

  let messages: Record<string, unknown>;
  try {
    messages = (await import(`@/messages/${locale}.json`)).default;
  } catch {
    notFound();
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: 'Nexora Technology Co., Ltd.',
    url: 'https://nexoratechno.com',
    logo: LOGO_URL,
    description: 'Software company in Ho Chi Minh City — web development, mobile apps, IoT, and legacy migration.',
    foundingDate: '2025',
    // Same ids as the Person blocks on the leadership profiles.
    founder: LEADERS.map((l) => ({ '@type': 'Person', '@id': personId(l.slug, SITE_URL), name: l.name })),
    address: {
      '@type': 'PostalAddress',
      streetAddress: '17/5 Tân Thuận Tây, Khu phố 34, Phường Tân Thuận',
      addressLocality: 'Ho Chi Minh City',
      addressCountry: 'VN',
    },
    contactPoint: {
      '@type': 'ContactPoint',
      // Matches the contact section shown on the site.
      email: 'email@nexoratechno.com',
      telephone: '+84 969 536 234',
      contactType: 'customer service',
      availableLanguage: ['Vietnamese', 'English'],
    },
    // TODO: add real social profile URLs (LinkedIn, Facebook, GitHub) to strengthen
    // the entity's knowledge-graph signal once the accounts are live.
    sameAs: [],
  };

  return (
    <html
      lang={locale}
      className={`${bodyFont.variable} ${displayFont.variable} ${monoFont.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>
        <Providers locale={locale} messages={messages}>
          <SiteHeader />
          <main id="main">{children}</main>
          <SiteFooter />
        </Providers>
      </body>
    </html>
  );
}
