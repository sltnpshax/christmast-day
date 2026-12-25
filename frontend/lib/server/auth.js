import crypto from 'node:crypto';

const TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 30;

const globalForAuth = globalThis;

function safeEqual(input, expected) {
  const a = crypto.createHash('sha256').update(String(input)).digest();
  const b = crypto.createHash('sha256').update(String(expected)).digest();
  return crypto.timingSafeEqual(a, b);
}

function getConfig() {
  const familyPin = process.env.FAMILY_PIN || '';
  const adminPin = process.env.ADMIN_PIN || '';
  const tokenSecret = process.env.TOKEN_SECRET || '';
  if (!familyPin || !tokenSecret) {
    throw new Error('FAMILY_PIN dan TOKEN_SECRET wajib diisi di environment variable.');
  }
  return { familyPin, adminPin, tokenSecret };
}

export function checkPinRole(pin) {
  const { familyPin, adminPin } = getConfig();
  if (adminPin && safeEqual(pin, adminPin)) return 'admin';
  if (safeEqual(pin, familyPin)) return 'family';
  return null;
}

export function createSessionToken(role = 'family') {
  const { tokenSecret } = getConfig();
  const payload = Buffer.from(
    JSON.stringify({
      role,
      exp: Date.now() + TOKEN_TTL_MS,
    })
  ).toString('base64url');

  const sig = crypto
    .createHmac('sha256', tokenSecret)
    .update(payload)
    .digest('base64url');

  return `${payload}.${sig}`;
}

export function verifySessionToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const { tokenSecret } = getConfig();
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', tokenSecret)
    .update(payload)
    .digest('base64url');

  if (!safeEqual(sig, expectedSig)) return null;

  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (typeof data.exp !== 'number' || Date.now() > data.exp) return null;
    if (data.role !== 'family' && data.role !== 'admin') return null;
    return data;
  } catch (_err) {
    return null;
  }
}

export function verifyRequest(request, { allowQuery = false } = {}) {
  const header = request.headers.get('authorization') || '';
  let token = header.startsWith('Bearer ') ? header.slice(7).trim() : null;
  if (!token && allowQuery) {
    token = new URL(request.url).searchParams.get('token');
  }
  try {
    return verifySessionToken(token);
  } catch (_err) {
    return null;
  }
}

export function isAdminAllowed(session) {
  if (!process.env.ADMIN_PIN) return true;
  return session?.role === 'admin';
}

export function checkPinRateLimit(ip) {
  if (!globalForAuth.__webNatalPinAttempts) {
    globalForAuth.__webNatalPinAttempts = new Map();
  }
  const attempts = globalForAuth.__webNatalPinAttempts;
  const now = Date.now();
  const entry = attempts.get(ip);

  if (!entry || entry.resetAt <= now) {
    attempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return false;
  }

  entry.count += 1;
  return entry.count > 10;
}
