process.env.FAMILY_PIN = '123456';
process.env.ADMIN_PIN = '999999';
process.env.TOKEN_SECRET = 'test-secret-yang-cukup-panjang-untuk-unit-test';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  checkPinRole,
  createSessionToken,
  requireFamily,
  requireAdminIfConfigured,
} = require('../middleware/familyAuth');

function mockRes() {
  const res = { statusCode: 200, body: null };
  res.status = (code) => {
    res.statusCode = code;
    return res;
  };
  res.json = (body) => {
    res.body = body;
    return res;
  };
  return res;
}

test('checkPinRole mengenali PIN keluarga, admin, dan PIN salah', () => {
  assert.equal(checkPinRole('123456'), 'family');
  assert.equal(checkPinRole('999999'), 'admin');
  assert.equal(checkPinRole('salah'), null);
});

test('requireFamily menerima token valid', () => {
  const token = createSessionToken('family');
  const req = { headers: { authorization: `Bearer ${token}` } };
  const res = mockRes();
  let called = false;

  requireFamily()(req, res, () => {
    called = true;
  });

  assert.equal(called, true);
  assert.equal(req.familySession.role, 'family');
  assert.equal(res.statusCode, 200);
});

test('requireFamily menolak token tidak valid', () => {
  const req = { headers: { authorization: 'Bearer invalid.token' } };
  const res = mockRes();
  let called = false;

  requireFamily()(req, res, () => {
    called = true;
  });

  assert.equal(called, false);
  assert.equal(res.statusCode, 401);
});

test('requireAdminIfConfigured hanya meloloskan role admin', () => {
  const reqFamily = { familySession: { role: 'family' } };
  const resFamily = mockRes();
  let calledFamily = false;

  requireAdminIfConfigured(reqFamily, resFamily, () => {
    calledFamily = true;
  });

  assert.equal(calledFamily, false);
  assert.equal(resFamily.statusCode, 403);

  const reqAdmin = { familySession: { role: 'admin' } };
  const resAdmin = mockRes();
  let calledAdmin = false;

  requireAdminIfConfigured(reqAdmin, resAdmin, () => {
    calledAdmin = true;
  });

  assert.equal(calledAdmin, true);
});
