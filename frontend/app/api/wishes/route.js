import { verifyRequest } from '@/lib/server/auth';
import {
  VALID_CATEGORIES,
  VALID_SHAPES,
  cleanText,
  ensureReady,
  fetchState,
  getPool,
  newWishId,
  rowToWish,
  sanitizeHex,
} from '@/lib/server/state';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request) {
  if (!verifyRequest(request)) {
    return Response.json({ error: 'PIN keluarga diperlukan.' }, { status: 401 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const author = cleanText(body?.author, 30);
    const message = cleanText(body?.message, 220);
    const rawCat = cleanText(body?.category, 16);
    const rawShape = cleanText(body?.shape, 16);
    const color = sanitizeHex(body?.color);

    if (!author || !message) {
      return Response.json(
        { error: 'Nama pengirim dan isi doa wajib diisi.' },
        { status: 400 }
      );
    }

    const id = newWishId();
    const category = VALID_CATEGORIES.has(rawCat) ? rawCat : 'Doa';
    const shape = VALID_SHAPES.has(rawShape) ? rawShape : 'sphere';

    await ensureReady();
    const { rows } = await getPool().query(
      `INSERT INTO wishes (id, author_name, relation, message, color, ornament_type)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, author_name, relation, message, color, ornament_type, created_at`,
      [id, author, category, message, color, shape]
    );

    const wish = rowToWish(rows[0]);
    const state = await fetchState();

    return Response.json(
      { wish, state },
      { status: 201, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    console.error('[WISH POST ERROR]', err.message);
    return Response.json(
      { error: 'Terjadi kesalahan pada server.' },
      { status: 500 }
    );
  }
}
