import { checkPinRole, checkPinRateLimit, createSessionToken } from '@/lib/server/auth';
import { cleanText } from '@/lib/server/state';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request) {
  try {
    const ip =
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      'unknown';
    if (checkPinRateLimit(ip)) {
      return Response.json(
        { error: 'Terlalu banyak percobaan PIN. Coba lagi 15 menit lagi.' },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const pin = cleanText(body?.pin, 32);
    const role = checkPinRole(pin);

    if (!role) {
      return Response.json(
        { error: 'PIN salah. Cek lagi kode dari pengirim hadiah.' },
        { status: 401 }
      );
    }

    return Response.json(
      { token: createSessionToken(role), role },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    console.error('[AUTH ERROR]', err.message);
    return Response.json(
      { error: 'Terjadi kesalahan pada server.' },
      { status: 500 }
    );
  }
}
