// Central input validation (Batch 7): one layer every JSON body passes through.
// - Rejects prototype-pollution keys (__proto__, constructor, prototype) anywhere in the body.
// - Strips control characters from strings (newlines/tabs included) so logs, CSV cells and
//   the DB never carry invisible garbage.
// - Hard cap on any single string (routes apply their own smaller, field-specific caps).
// Per-field type/length checks stay in the routes: they return the named codes the UI
// and the offline queue already depend on.

const MAX_STRING = 4000;
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
// C0 controls, DEL, and C1 controls; \n and \t are stripped too (single-line inputs only).
const CONTROL_RE = /[\u0000-\u001F\u007F\u0080-\u009F\u2028\u2029]/g;

export function cleanText(s, maxLen = MAX_STRING) {
  if (typeof s !== 'string') return s;
  const out = s.replace(CONTROL_RE, ' ');
  return out.length > maxLen ? out.slice(0, maxLen) : out;
}

// Returns true if any key at any depth (objects and arrays, depth-capped) is dangerous.
export function hasForbiddenKeys(value, depth = 0) {
  if (depth > 10 || value === null || typeof value !== 'object') return false;
  if (Array.isArray(value)) {
    for (const v of value) if (hasForbiddenKeys(v, depth + 1)) return true;
    return false;
  }
  for (const k of Object.keys(value)) {
    if (FORBIDDEN_KEYS.has(k)) return true;
    if (hasForbiddenKeys(value[k], depth + 1)) return true;
  }
  return false;
}

// Recursively strip control characters from every string in the body, in place.
export function sanitizeStrings(value, depth = 0) {
  if (depth > 10 || value === null || typeof value !== 'object') {
    return typeof value === 'string' ? cleanText(value) : value;
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) value[i] = sanitizeStrings(value[i], depth + 1);
    return value;
  }
  for (const k of Object.keys(value)) value[k] = sanitizeStrings(value[k], depth + 1);
  return value;
}

// Middleware factory. parseJson=false skips the body walk (GET/DELETE with no body).
export function bodyGuard({ parseJson = true } = {}) {
  return (req, res, next) => {
    if (!parseJson || !req.body || typeof req.body !== 'object') return next();
    if (hasForbiddenKeys(req.body)) return res.status(400).json({ error: 'BAD_BODY_KEYS' });
    sanitizeStrings(req.body);
    return next();
  };
}
