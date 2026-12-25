import { isAdminAllowed, verifyRequest } from '@/lib/server/auth';
import {
  SETTINGS_KEY,
  cleanText,
  fetchState,
  getPool,
} from '@/lib/server/state';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function DELETE(request, { params }) {
  const session = verifyRequest(request);
  if (!session) {
    return Response.json({ error: 'PIN keluarga diperlukan.' }, { status: 401 });
  }
  if (!isAdminAllowed(session)) {
    return Response.json(
      { error: 'Hanya PIN admin yang bisa menghapus doa.' },
      { status: 403 }
    );
  }

  try {
    const { id: rawId } = await params;
    const id = cleanText(rawId, 64);
    const pool = getPool();

    await fetchState();
    const { rowCount } = await pool.query(
      'DELETE FROM wishes WHERE id = $1',
      [id]
    );

    if (rowCount === 0) {
      return Response.json(
        { error: 'Ornamen doa tidak ditemukan.' },
        { status: 404 }
      );
    }

    await pool.query(
      'UPDATE site_settings SET updated_at = NOW() WHERE key = $1',
      [SETTINGS_KEY]
    );

    const state = await fetchState();
    return Response.json(
      { deletedId: id, state },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    console.error('[WISH DELETE ERROR]', err.message);
    return Response.json(
      { error: 'Terjadi kesalahan pada server.' },
      { status: 500 }
    );
  }
}
