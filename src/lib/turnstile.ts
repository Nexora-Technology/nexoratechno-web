// Cloudflare Turnstile captcha for the contact form.

// Public by design and baked into the client bundle at build time. Empty turns the captcha off.
export const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? '0x4AAAAAAG8OwwHZIWlZAfHi';

/** Form field the widget writes its token into. */
export const TURNSTILE_FIELD = 'cf-turnstile-response';

/** Asks Cloudflare whether the token is genuine. Anything unconfirmed counts as a failure. */
export async function verifyTurnstile(token: unknown, secret: string): Promise<boolean> {
  if (typeof token !== 'string' || !token || token.length > 2048) return false;
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret, response: token }),
      signal: AbortSignal.timeout(5000),
    });
    const result = (await res.json()) as { success?: boolean; 'error-codes'?: string[] };
    if (result.success !== true) console.warn('[Turnstile] rejected', result['error-codes']);
    return result.success === true;
  } catch (err) {
    console.error('[Turnstile] verification unavailable', err);
    return false;
  }
}
