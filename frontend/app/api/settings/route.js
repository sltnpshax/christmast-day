import { verifyRequest } from '@/lib/server/auth';
import {
  SETTINGS_KEY,
  VALID_MOODS,
  VALID_STYLES,
  cleanText,
  ensureReady,
  fetchState,
  getPool,
} from '@/lib/server/state';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function PATCH(request) {
  if (!verifyRequest(request)) {
    return Response.json({ error: 'PIN keluarga diperlukan.' }, { status: 401 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const patch = {};

    if (typeof body?.recipient === 'string') {
      const val = cleanText(body.recipient, 40);
      if (val) patch.recipient = val;
    }
    if (typeof body?.sender === 'string') {
      const val = cleanText(body.sender, 32);
      if (val) patch.sender = val;
    }
    if (typeof body?.letter === 'string') {
      const val = cleanText(body.letter, 500);
      if (val) patch.letter = val;
    }
    if (typeof body?.mood === 'string' && VALID_MOODS.has(body.mood)) {
      patch.mood = body.mood;
    }
    if (typeof body?.treeStyle === 'string' && VALID_STYLES.has(body.treeStyle)) {
      patch.treeStyle = body.treeStyle;
    }

    await ensureReady();
    if (Object.keys(patch).length > 0) {
      await getPool().query(
        `INSERT INTO site_settings (key, value, updated_at)
         VALUES ($1, $2::jsonb, NOW())
         ON CONFLICT (key) DO UPDATE
           SET value = site_settings.value || EXCLUDED.value,
               updated_at = NOW()`,
        [SETTINGS_KEY, JSON.stringify(patch)]
      );
    }

    const state = await fetchState();
    return Response.json(
      { state },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    console.error('[SETTINGS ERROR]', err.message);
    return Response.json(
      { error: 'Terjadi kesalahan pada server.' },
      { status: 500 }
    );
  }
}
