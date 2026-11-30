export const ADMIN_COOKIE_NAME = 'ed_admin_session';

const SECRET_KEY_RAW =
  process.env.ADMIN_AUTH_SECRET || 'electrodealz-lk-merchant-secret-2026-v1';

async function hmacHex(message: string): Promise<string> {
  const enc = new TextEncoder();
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    enc.encode(SECRET_KEY_RAW),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', cryptoKey, enc.encode(message));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function hashPassword(password: string): Promise<string> {
  const enc = new TextEncoder();
  const digest = await crypto.subtle.digest(
    'SHA-256',
    enc.encode(`ed-salt::${password}`)
  );
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function createAdminSessionToken(email: string): Promise<string> {
  const exp = Date.now() + 7 * 24 * 3600 * 1000; // 7 days
  const payload = `${email.toLowerCase()}|${exp}`;
  const sig = await hmacHex(payload);
  return btoa(`${payload}|${sig}`);
}

export async function verifyAdminSessionToken(
  token?: string | null
): Promise<{ valid: boolean; email?: string }> {
  if (!token) return { valid: false };
  try {
    const decoded = atob(token);
    const parts = decoded.split('|');
    if (parts.length !== 3) return { valid: false };
    const [email, expStr, sig] = parts;
    const exp = Number(expStr);
    if (!exp || Date.now() > exp) return { valid: false };

    const expectedSig = await hmacHex(`${email}|${expStr}`);
    if (sig !== expectedSig) return { valid: false };
    return { valid: true, email };
  } catch {
    return { valid: false };
  }
}
