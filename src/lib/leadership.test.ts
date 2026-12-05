import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEADERS, leaderBySlug, leaderLinks, personId, personJsonLd } from './leadership.ts';

const ORIGIN = 'https://nexoratechno.com';

test('lists the two co-founders in display order', () => {
  assert.deepEqual(LEADERS.map((l) => l.slug), ['dang-nhat-duy', 'trinh-ngoc-luong-nguyen']);
  assert.equal(leaderBySlug('dang-nhat-duy')?.name, 'Đặng Nhật Duy');
  assert.equal(leaderBySlug('nobody'), undefined);
});

test('contact rows skip channels that have no value', () => {
  const rows = leaderLinks({ ...LEADERS[0], links: { linkedin: 'https://www.linkedin.com/in/x', facebook: '' } });
  assert.deepEqual(rows.map((r) => r.kind), ['linkedin', 'email']);
  assert.equal(rows[1].href, `mailto:${LEADERS[0].email}`);
});

test('one person id for both languages, so search engines see one person', () => {
  const leader = { ...LEADERS[0], links: {} };
  const en = personJsonLd({ leader, origin: ORIGIN, url: `${ORIGIN}/leadership/dang-nhat-duy`, jobTitle: 'CEO' });
  const vi = personJsonLd({ leader, origin: ORIGIN, url: `${ORIGIN}/vi/leadership/dang-nhat-duy`, jobTitle: 'CEO' });
  assert.equal(en['@id'], `${ORIGIN}/leadership/dang-nhat-duy#person`);
  assert.equal(vi['@id'], en['@id']);
  assert.equal(personId('dang-nhat-duy', ORIGIN), en['@id']);
  assert.notEqual(vi.url, en.url);
  assert.equal('sameAs' in en, false);
  assert.deepEqual(en.worksFor, { '@id': `${ORIGIN}/#organization` });
});

test('profiles that exist are listed in sameAs, the email is not', () => {
  const leader = { ...LEADERS[0], links: { linkedin: 'https://www.linkedin.com/in/x', website: 'https://example.com' } };
  const ld = personJsonLd({ leader, origin: ORIGIN, url: `${ORIGIN}/leadership/dang-nhat-duy`, jobTitle: 'CEO' });
  assert.deepEqual(ld.sameAs, ['https://www.linkedin.com/in/x', 'https://example.com']);
  assert.equal(ld.alternateName, 'Richard Dang');
});
