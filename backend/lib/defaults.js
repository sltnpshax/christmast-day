const fs = require('fs');
const { STORE_PATH, VALID_MOODS, VALID_STYLES } = require('../config');
const { cleanText } = require('./text');

const FALLBACK_DATA = {
  recipient: 'Sahabatku & Keluarga',
  sender: 'Sahabat Terbaikmu',
  letter:
    'Di hari Natal yang penuh damai ini, semoga terang Natal memenuhi rumah kalian dengan kesehatan, sukacita, dan berkat yang melimpah.',
  mood: 'cozy',
  treeStyle: 'classic',
  updatedAt: new Date().toISOString(),
  wishes: [],
};

function loadSeedSource() {
  if (!fs.existsSync(STORE_PATH)) return { ...FALLBACK_DATA };
  try {
    const parsed = JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
    return {
      recipient:
        cleanText(parsed.recipient || FALLBACK_DATA.recipient, 40) ||
        FALLBACK_DATA.recipient,
      sender:
        cleanText(parsed.sender || FALLBACK_DATA.sender, 32) ||
        FALLBACK_DATA.sender,
      letter:
        cleanText(parsed.letter || FALLBACK_DATA.letter, 500) ||
        FALLBACK_DATA.letter,
      mood: VALID_MOODS.has(parsed.mood) ? parsed.mood : FALLBACK_DATA.mood,
      treeStyle: VALID_STYLES.has(parsed.treeStyle)
        ? parsed.treeStyle
        : FALLBACK_DATA.treeStyle,
      updatedAt:
        typeof parsed.updatedAt === 'string'
          ? parsed.updatedAt
          : FALLBACK_DATA.updatedAt,
      wishes: Array.isArray(parsed.wishes) ? parsed.wishes : [],
    };
  } catch (err) {
    console.error('[SEED] Gagal membaca store.json, pakai default:', err.message);
    return { ...FALLBACK_DATA };
  }
}

module.exports = { DEFAULT_DATA: loadSeedSource(), loadSeedSource, FALLBACK_DATA };
