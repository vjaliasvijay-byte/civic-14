// Officer authentication (Batch 4). Passwords: scrypt + per-officer salt, with a
// pure-JS fallback for runtimes without scryptSync (the sandboxed preview). Hashes
// are prefixed with the algorithm ("s1$" / "f1$"); legacy unprefixed rows are scrypt.
// Tokens: HMAC-signed "payload.signature" (payload = base64url JSON), SESSION_SECRET env,
// random per-boot when unset. 8h expiry. Login lockout: 5 failures / 15 min per username+IP.

import crypto from 'node:crypto';

const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const LOCKOUT_LIMIT = 5;
const LOCKOUT_WINDOW_MS = 15 * 60_000;

let secret = null;
export function sessionSecret() {
  if (!secret) secret = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
  return secret;
}

// ---------- passwords ----------

let scryptOk = null;
function hasScrypt() {
  if (scryptOk === null) {
    try { crypto.scryptSync('probe', 'salt', 8); scryptOk = true; } catch { scryptOk = false; }
  }
  return scryptOk;
}

// Pure-JS stand-in: 20,000 iterations of sha256(salt || h || password).
// Slower than scrypt per security bit, but deterministic and dependency-free.
function fallbackHash(password, salt) {
  let h = Buffer.concat([Buffer.from(salt, 'utf8'), Buffer.from(password, 'utf8')]);
  for (let i = 0; i < 20000; i++) {
    h = crypto.createHash('sha256').update(salt).update(h).update(password).digest();
  }
  return h.toString('hex');
}

const S1 = 's1$';
const F1 = 'f1$';

export function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  if (hasScrypt()) return { hash: S1 + crypto.scryptSync(String(password), salt, 64).toString('hex'), salt };
  return { hash: F1 + fallbackHash(String(password), salt), salt };
}

export function verifyPassword(password, salt, expectedHash) {
  try {
    const stored = String(expectedHash || '');
    if (stored.startsWith(F1)) {
      const candidate = fallbackHash(String(password), salt);
      const want = stored.slice(F1.length);
      return candidate.length === want.length && crypto.timingSafeEqual(Buffer.from(candidate), Buffer.from(want));
    }
    if (!hasScrypt()) return false;
    // 's1$' prefix or legacy unprefixed: scrypt.
    const want = stored.startsWith(S1) ? stored.slice(S1.length) : stored;
    const got = crypto.scryptSync(String(password), salt, 64).toString('hex');
    return got.length === want.length && crypto.timingSafeEqual(Buffer.from(got), Buffer.from(want));
  } catch {
    return false;
  }
}

// ---------- tokens ----------

const b64url = (buf) => Buffer.from(buf).toString('base64url');

function sign(payload) {
  return crypto.createHmac('sha256', sessionSecret()).update(payload).digest('base64url');
}

export function issueToken({ id, username, level, name, nowMs = Date.now() }) {
  const payload = b64url(JSON.stringify({ id, username, level, name, exp: nowMs + SESSION_TTL_MS }));
  return `${payload}.${sign(payload)}`;
}

// Returns the payload object, or null for a forged, malformed, or expired token.
export function verifyToken(token, nowMs = Date.now()) {
  if (typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = sign(payload);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!data || typeof data.username !== 'string' || typeof data.exp !== 'number') return null;
    if (data.exp <= nowMs) return null;
    return data;
  } catch {
    return null;
  }
}

// ---------- login lockout ----------

// key -> array of failure timestamps (in-memory; a restart clears attempts, which is
// acceptable for a demo-scale deployment and keeps the schema untouched).
const failures = new Map();
setInterval(() => {
  const cutoff = Date.now() - LOCKOUT_WINDOW_MS;
  for (const [k, arr] of failures) { const keep = arr.filter((t) => t > cutoff); keep.length ? failures.set(k, keep) : failures.delete(k); }
}, 60_000).unref();

export function isLockedOut(username, ip, now = Date.now()) {
  const arr = failures.get(`${String(username).toLowerCase()}|${ip}`) || [];
  return arr.filter((t) => t > now - LOCKOUT_WINDOW_MS).length >= LOCKOUT_LIMIT;
}

export function recordFailure(username, ip, now = Date.now()) {
  const key = `${String(username).toLowerCase()}|${ip}`;
  const arr = (failures.get(key) || []).filter((t) => t > now - LOCKOUT_WINDOW_MS);
  arr.push(now);
  failures.set(key, arr);
}

export function clearFailures(username, ip) {
  failures.delete(`${String(username).toLowerCase()}|${ip}`);
}

export function _resetAuthState() {
  failures.clear();
}

export const AUTH_TTL_MS = SESSION_TTL_MS;
export const LOCKOUT = { LIMIT: LOCKOUT_LIMIT, WINDOW_MS: LOCKOUT_WINDOW_MS };
