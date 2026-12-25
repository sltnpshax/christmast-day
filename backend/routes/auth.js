const express = require('express');
const { cleanText } = require('../lib/text');
const {
  checkPinRole,
  createSessionToken,
  pinRateLimiter,
} = require('../middleware/familyAuth');

const router = express.Router();

// Tukar PIN dengan Token HMAC
router.post('/auth/verify-pin', pinRateLimiter, (req, res) => {
  const pin = cleanText(req.body?.pin, 32);
  const role = checkPinRole(pin);
  if (!role) {
    return res
      .status(401)
      .json({ error: 'PIN salah. Cek lagi kode dari pengirim hadiah.' });
  }
  const token = createSessionToken(role);
  return res.json({ token, role });
});

module.exports = router;
