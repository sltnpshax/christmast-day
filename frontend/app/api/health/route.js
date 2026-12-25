import { fetchState, getPool } from '@/lib/server/state';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const state = await fetchState();
    const { rows } = await getPool().query(
      'SELECT COUNT(*)::int AS count FROM wishes'
    );
    return Response.json(
      {
        ok: true,
        db: 'connected',
        wishesCount: rows[0].count,
        connectedClients: 0,
        updatedAt: state.updatedAt,
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    console.error('[HEALTH ERROR]', err.message);
    return Response.json(
      { ok: false, db: 'disconnected' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
