function cleanText(value, maxLen) {
  return String(value ?? '')
    .replace(/\u0000/g, '')
    .trim()
    .slice(0, maxLen);
}

function sanitizeHex(hex) {
  return /^#[0-9a-fA-F]{6}$/.test(String(hex || ''))
    ? String(hex).toLowerCase()
    : '#d4a34b';
}

function formatDateID(dateInput) {
  try {
    const d = dateInput ? new Date(dateInput) : new Date();
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      timeZone: 'Asia/Jakarta',
    }).format(d);
  } catch (_err) {
    return '25 Des 2026';
  }
}

module.exports = { cleanText, sanitizeHex, formatDateID };
