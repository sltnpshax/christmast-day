const crypto = require('crypto');
const expressRateLimit = require('express-rate-limit');

const rateLimit = expressRateLimit.rateLimit || expressRateLimit;

const FAMILY_PIN = process.env.FAMILY_PIN || '';
const ADMIN_PIN = process.env.ADMIN_PIN || '';
const TOKEN_SECRET = process.env.TOKEN_SECRET || '';
const TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 hari

if (!FAMILY_PIN || !TOKEN_SECRET) {
  throw new Error('FAMILY_PIN dan TOKEN_SECRET wajib diisi di file .env.');
}

function safeEqual(input, expected) {
  const a = crypto.createHash('sha256').update(String(input)).digest();
  const b = crypto.createHash('sha256').update(String(expected)).digest();
  return crypto.timingSafeEqual(a, b);
}

function checkPinRole(pin) {
  if (ADMIN_PIN && safeEqual(pin, ADMIN_PIN)) return 'admin';
  if (safeEqual(pin, FAMILY_PIN)) return 'family';
  return null;
}

function createSessionToken(role = 'family') {
  const payload = Buffer.from(
    JSON.stringify({
      role,
      exp: Date.now() + TOKEN_TTL_MS,
    })
  ).toString('base64url');

  const sig = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(payload)
    .digest('base64url');

  return `${payload}.${sig}`;
}

function verifySessionToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', TOKEN_SECRET)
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

function extractToken(req, allowQuery = false) {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) return header.slice(7).trim();
  if (allowQuery && typeof req.query.token === 'string') {
    return req.query.token.trim();
  }
  return null;
}

function requireFamily(allowQuery = false) {
  return (req, res, next) => {
    const session = verifySessionToken(extractToken(req, allowQuery));
    if (!session) {
      return res.status(401).json({ error: 'PIN keluarga diperlukan.' });
    }
    req.familySession = session;
    return next();
  };
}

function requireAdminIfConfigured(req, res, next) {
  if (!ADMIN_PIN) return next();
  if (req.familySession?.role !== 'admin') {
    return res
      .status(403)
      .json({ error: 'Hanya PIN admin yang bisa menghapus doa.' });
  }
  return next();
}

const pinRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 menit
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Terlalu banyak percobaan PIN. Coba lagi 15 menit lagi.',
  },
});

module.exports = {
  checkPinRole,
  createSessionToken,
  requireFamily,
  requireAdminIfConfigured,
  pinRateLimiter,
};