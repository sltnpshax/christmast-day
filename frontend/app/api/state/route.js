import { verifyRequest } from '@/lib/server/auth';
import { fetchState } from '@/lib/server/state';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request) {
  if (!verifyRequest(request)) {
    return Response.json({ error: 'PIN keluarga diperlukan.' }, { status: 401 });
  }

  try {
    const state = await fetchState();
    return Response.json(state, {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (err) {
    console.error('[STATE ERROR]', err.message);
    return Response.json(
      { error: 'Terjadi kesalahan pada server.' },
      { status: 500 }
    );
  }
}
