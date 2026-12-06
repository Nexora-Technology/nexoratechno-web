// Leadership profiles. Text that needs translating lives in messages under
// `leadership.people.<slug>`; this file holds what is the same in both languages.
// Kept free of imports so `node --test` can load it directly.

export interface Leader {
  slug: string;
  /** Vietnamese full name, used as the H1 in both languages. */
  name: string;
  /** Name used in English documents and on LinkedIn. */
  altName: string;
  initials: string;
  /** 4:5 portrait under /public; a monogram placeholder shows until it exists. */
  photo?: string;
  since?: number;
  /** Company mailbox only; never a personal address or phone number. */
  email: string;
  links: { linkedin?: string; facebook?: string; website?: string };
}

export const LEADERS: Leader[] = [
  {
    slug: 'dang-nhat-duy',
    name: 'Đặng Nhật Duy',
    altName: 'Richard Dang',
    initials: 'ĐND',
    photo: '/images/leadership/dang-nhat-duy.jpg',
    since: 2025,
    email: 'dnduy@nexoratechno.com',
    links: { linkedin: 'https://www.linkedin.com/in/dangnhatduy/', website: 'https://duynextgen.com' },
  },
  {
    slug: 'trinh-ngoc-luong-nguyen',
    name: 'Trịnh Ngọc Lương Nguyên',
    altName: 'Luong Nguyen',
    initials: 'TLN',
    photo: '/images/leadership/trinh-ngoc-luong-nguyen-v2.jpg',
    since: 2025,
    email: 'tnlnguyen@nexoratechno.com',
    links: {},
  },
];

export const leaderPath = (slug: string) => `/leadership/${slug}`;

export const leaderBySlug = (slug: string) => LEADERS.find((l) => l.slug === slug);

export type LinkKind = 'linkedin' | 'facebook' | 'email' | 'website';

/** Contact rows in display order; channels without a value are left out. */
export function leaderLinks(leader: Leader): { kind: LinkKind; href: string; label: string }[] {
  const { linkedin, facebook, website } = leader.links;
  const rows: { kind: LinkKind; href: string; label: string }[] = [];
  if (linkedin) rows.push({ kind: 'linkedin', href: linkedin, label: bareUrl(linkedin) });
  if (facebook) rows.push({ kind: 'facebook', href: facebook, label: bareUrl(facebook) });
  rows.push({ kind: 'email', href: `mailto:${leader.email}`, label: leader.email });
  if (website) rows.push({ kind: 'website', href: website, label: bareUrl(website) });
  return rows;
}

const bareUrl = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

/** One id per person for every language, anchored on the unprefixed (English) URL. */
export const personId = (slug: string, origin: string) => `${origin}${leaderPath(slug)}#person`;

export function personJsonLd({
  leader,
  origin,
  url,
  jobTitle,
}: {
  leader: Leader;
  origin: string;
  url: string;
  jobTitle: string;
}): Record<string, unknown> {
  const sameAs = [leader.links.linkedin, leader.links.facebook, leader.links.website].filter(Boolean);
  return {
    '@type': 'Person',
    '@id': personId(leader.slug, origin),
    name: leader.name,
    alternateName: leader.altName,
    jobTitle,
    url,
    email: `mailto:${leader.email}`,
    ...(leader.photo && { image: `${origin}${leader.photo}` }),
    ...(sameAs.length && { sameAs }),
    worksFor: { '@id': `${origin}/#organization` },
  };
}
