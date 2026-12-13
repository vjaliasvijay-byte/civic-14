// Interpret + complaints + demo + clock routes.

import { Router } from 'express';
import db from '../db.js';
import { runEscalations } from '../escalation.js';
import { extractBest, toEnglishLocation, categoryOf, detectCityExplicit } from '../nlp/extract.js';
import { countScripts, detectScript, SCRIPT_TO_LANG } from '../nlp/script.js';
import { LEVELS, CATEGORIES, SEVERITIES, deadlineFor } from '../config.js';
import { badRequest, isNonEmptyString, isLang } from './util.js';
import { askIdReply, notFoundReply, unknownReply, statusReply, clarifyCategoryReply, clarifyLocationReply } from '../messages.js';
import { simNow, nowFor, shape, complaintView, findDuplicates } from '../view.js';
import { nearestArea, nearestCity, findAreaInText, haversineM, APPROXIMATE } from '../geo.js';
import { actionLimit, deviceKey } from '../rateLimit.js';
import { parseCommand, parsePlaceChoice } from '../nlp/commands.js';
import extraRouter from './extra.js';

const router = Router();

// ---------- POST /api/interpret ----------

router.post('/interpret', (req, res) => {
  const { text, lang, knownIds, alternatives, context } = req.body || {};
  if (!isNonEmptyString(text)) return badRequest(res, 'EMPTY_TEXT');
  if (!isLang(lang)) return badRequest(res, 'BAD_LANG');

  const ids = Array.isArray(knownIds)
    ? knownIds.filter((s) => isNonEmptyString(s, 40)).map((s) => s.trim().toUpperCase())
    : [];
  const candidates = [text, ...(Array.isArray(alternatives) ? alternatives : [])]
    .filter((s) => isNonEmptyString(s, 500))
    .map((s) => s.trim())
    .filter((s, i, a) => a.indexOf(s) === i)
    .slice(0, 6);

  const detectedScript = detectScript(candidates[0]);
  const counts = countScripts(candidates[0]);
  // If any Indic script appears (even beside an English street name), surface its language for switching.
  const indicHit = ['devanagari', 'tamil', 'kannada', 'telugu'].find((s) => counts[s] > 0);
  const detectedLang = indicHit ? SCRIPT_TO_LANG[indicHit] : (detectedScript ? SCRIPT_TO_LANG[detectedScript] : null);
  const replyLang = indicHit ? SCRIPT_TO_LANG[indicHit] : lang;
  const scriptMeta = { detectedScript, detectedLang };

  const dk = deviceKey(req);
  const cid = dk ? String(req.get('x-client-id')).trim() : null;

  // Hands-free: with a conversation context, a phrase may be a command (confirm, change, cancel...).
  // Without context this branch is skipped and behaviour is exactly as before.
  if (context && typeof context === 'object' && typeof context.state === 'string') {
    if (context.state === 'clarify_location' && Array.isArray(context.options) && context.options.length >= 2) {
      const chosen = parsePlaceChoice(candidates[0], context.options, lang);
      if (chosen) {
        const latIn0 = req.body?.lat;
        const lngIn0 = req.body?.lng;
        const lat0 = Number.isFinite(Number(latIn0)) ? Number(latIn0) : undefined;
        const lng0 = Number.isFinite(Number(lngIn0)) ? Number(lngIn0) : undefined;
        const cat = context.category || 'POTHOLE';
        const city = context.city || 'Chennai';
        const sev = context.severity || 'MEDIUM';
        return res.json({
          intent: 'file',
          ...scriptMeta,
          draft: {
            intent: 'file',
            category: cat,
            locationText: chosen,
            city,
            severity: sev,
            confidence: 1,
            needsLocation: false,
            placeCandidates: [],
            duplicates: findDuplicates({ category: cat, locationText: chosen, lat: lat0, lng: lng0 }),
          },
        });
      }
    }
    const command = parseCommand(candidates, context, lang);
    if (command) {
      if (command.type === 'list') {
        const list = (ids.length ? db.getComplaintsByIds(ids) : (cid ? db.getComplaintsByClient(cid) : [])).map(shape);
        return res.json({ intent: 'command', command, complaints: list, ...scriptMeta });
      }
      return res.json({ intent: 'command', command, ...scriptMeta });
    }
    if (['confirm', 'need_location', 'verify'].includes(context.state)) {
      return res.json({ intent: 'command', command: { type: 'unclear' }, ...scriptMeta });
    }
  }

  // Optional GPS from the browser: resolves the nearest city + area (approximate)
  // and feeds duplicate detection. Never required; plain text still works.
  const latIn = req.body?.lat;
  const lngIn = req.body?.lng;
  let gps = null;
  const latN = Number(latIn);
  const lngN = Number(lngIn);
  if (latIn !== undefined && latIn !== null && latIn !== '' && lngIn !== undefined && lngIn !== null && lngIn !== '') {
    if (!Number.isFinite(latN) || !Number.isFinite(lngN) || latN < -90 || latN > 90 || lngN < -180 || lngN > 180) {
      return badRequest(res, 'BAD_COORDS');
    }
    const cityHit = nearestCity(latN, lngN);
    const near = nearestArea(latN, lngN, 4000);
    gps = { lat: Math.round(latN * 1e5) / 1e5, lng: Math.round(lngN * 1e5) / 1e5, city: cityHit ? cityHit.city : null, nearest: near, approximate: APPROXIMATE };
  }

  const lastDeviceCity = cid ? db.getLastCityForClient(cid) : null;
  const { result, usedIndex } = extractBest(candidates, lang, ids, { gpsCity: gps?.city || null, lastDeviceCity });

  if (result.intent === 'status') {
    let target = result.spokenId || null;
    let deviceIds = [];
    if (!target) {
      if (cid) {
        const devRows = db.getComplaintsByClient(cid);
        deviceIds = devRows.map((r) => r.id);
        target = deviceIds[0] || null;
      } else {
        target = ids[0] || null;
        deviceIds = ids;
      }
    }
    if (!target) return res.json({ intent: 'status', needId: true, deviceCount: 0, ...askIdReply(replyLang), ...scriptMeta });
    const view = complaintView(target);
    if (!view) return res.json({ intent: 'status', notFound: true, complaintId: target, ...notFoundReply(target, replyLang), ...scriptMeta });
    return res.json({
      intent: 'status',
      complaint: view,
      deviceCount: deviceIds.length || 1,
      deviceIds,
      ...statusReply(view, replyLang, { total: deviceIds.length }),
      ...scriptMeta,
    });
  }

  // Clarifying: a bare or low-confidence category must not silently file the wrong complaint.
  const asksCategory = context && context.state === 'clarify_category';
  if (asksCategory) {
    const bare = categoryOf(candidates[0], lang);
    if (bare) return res.json({ intent: 'file', ...scriptMeta, draft: { ...result, category: bare, confidence: 1, needsLocation: !result.locationText, duplicates: findDuplicates({ category: bare, locationText: result.locationText, lat: gps?.lat, lng: gps?.lng }), gps } });
    if (result.intent !== 'file') return res.json({ intent: 'unknown', ...unknownReply(replyLang), ...scriptMeta });
  }

  if (result.intent === 'file') {
    // Low confidence or a missing category: ask instead of guessing.
    if (!result.category || result.confidence < 0.7) {
      return res.json({ intent: 'clarify', clarify: 'category', ...clarifyCategoryReply(replyLang), ...scriptMeta, draft: { ...result, heardAs: candidates[0], usedAlternativeIndex: usedIndex, needsLocation: !result.locationText, duplicates: [] }, gps });
    }
    // Ambiguous place match: ask "Did you mean X or Y?" before filing.
    if (result.placeCandidates && result.placeCandidates.length >= 2) {
      return res.json({
        intent: 'clarify',
        clarify: 'location',
        options: result.placeCandidates,
        ...clarifyLocationReply(result.placeCandidates, replyLang),
        ...scriptMeta,
        draft: { ...result, heardAs: candidates[0], usedAlternativeIndex: usedIndex, needsLocation: true, duplicates: [] },
        gps,
      });
    }
    const duplicates = findDuplicates({ category: result.category, locationText: result.locationText, lat: gps?.lat, lng: gps?.lng });
    return res.json({ intent: 'file', ...scriptMeta, draft: { ...result, heardAs: candidates[0], usedAlternativeIndex: usedIndex, needsLocation: !result.locationText, duplicates }, gps });
  }

  return res.json({ intent: 'unknown', ...unknownReply(replyLang), ...scriptMeta });
});

// ---------- POST /api/complaints (retry-safe: request_id replay + device spam control) ----------

const round5 = (v) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= -180 && n <= 180 ? Math.round(n * 1e5) / 1e5 : null;
};

// Same device filing the same category at the same place (case-insensitive) while
// the earlier one is still open, within 30 minutes -> point at the existing complaint.
function alreadyFiled(req, category, locationText) {
  const dk = deviceKey(req);
  if (!dk) return null;
  const cid = String(req.get('x-client-id')).trim();
  const cutoff = new Date(simNow() - 30 * 60_000).toISOString();
  const rows = db.all(
    `SELECT id FROM complaints WHERE client_id = ? AND category = ? AND UPPER(location_text) = UPPER(?) AND status != 'RESOLVED' AND created_at > ? ORDER BY created_at DESC LIMIT 1`,
    [cid, category, locationText.trim(), cutoff]
  );
  return rows.length ? rows[0].id : null;
}

router.post('/complaints', actionLimit('file'), (req, res) => {
  const { category, location_text, city, severity, original_text, lang, input_mode, time_to_file_ms, request_id, lat, lng } = req.body || {};
  if (!CATEGORIES.includes(category)) return badRequest(res, 'BAD_CATEGORY');
  if (!SEVERITIES.includes(severity)) return badRequest(res, 'BAD_SEVERITY');
  if (!isNonEmptyString(location_text, 200)) return badRequest(res, 'BAD_LOCATION');
  if (!isNonEmptyString(original_text, 2000)) return badRequest(res, 'BAD_ORIGINAL_TEXT');
  if (!isLang(lang)) return badRequest(res, 'BAD_LANG');
  if (request_id !== undefined && request_id !== null && (typeof request_id !== 'string' || !request_id.trim() || request_id.length > 64)) {
    return badRequest(res, 'BAD_REQUEST_ID');
  }
  const latN = lat === undefined || lat === null || lat === '' ? null : round5(lat);
  const lngN = lng === undefined || lng === null || lng === '' ? null : round5(lng);
  if ((lat !== undefined && lat !== null && lat !== '' && latN === null) || (lng !== undefined && lng !== null && lng !== '' && lngN === null)) {
    return badRequest(res, 'BAD_COORDS');
  }
  const reqId = request_id ? String(request_id).trim() : null;

  // Retry-safe: a retry of an already-accepted filing replays the original complaint.
  if (reqId) {
    const existing = db.getComplaintByRequestId(reqId);
    if (existing) return res.status(200).json({ ...complaintView(existing.id), replay: true });
  }

  const dup = alreadyFiled(req, category, location_text);
  if (dup) return res.status(409).json({ error: 'ALREADY_FILED', existingId: dup });

  const nowMs = simNow();
  const createdAt = new Date(nowMs).toISOString();
  // Risk-based deadline (Batch 5): sensitive places or strong resident backing halve the window.
  const { ms: windowMs, reason: deadlineReason } = deadlineFor(severity, { locationText: location_text, originalText: original_text, supportCount: 0 });
  const levelDeadline = new Date(nowMs + windowMs).toISOString();

  const dk = deviceKey(req);
  const cid = dk ? String(req.get('x-client-id')).trim() : null;
  const gpsCity = latN !== null && lngN !== null ? (nearestCity(latN, lngN)?.city || null) : null;
  const explicitTextCity = detectCityExplicit(original_text) || detectCityExplicit(location_text);
  const bodyCity = isNonEmptyString(city, 100) ? city.trim() : null;
  const lastDeviceCity = cid ? db.getLastCityForClient(cid) : null;
  const resolvedCity = gpsCity || explicitTextCity || bodyCity || lastDeviceCity || 'Chennai';
  const knownArea = findAreaInText(location_text.trim(), resolvedCity);
  const unverifiedPlace = !knownArea;

  const summaryEn = `${category.charAt(0)}${category.slice(1).toLowerCase()} reported at ${toEnglishLocation(location_text.trim(), lang)}`;

  const complaint = db.insertComplaint({
    category,
    location_text: location_text.trim(),
    city: resolvedCity,
    severity,
    original_text: original_text.trim(),
    lang,
    summary_en: summaryEn,
    createdAtIso: createdAt,
    levelDeadlineIso: levelDeadline,
    inputMode: ['voice', 'handsfree', 'typed'].includes(input_mode) ? input_mode : null,
    timeToFileMs: Number.isFinite(time_to_file_ms) && time_to_file_ms >= 500 && time_to_file_ms <= 600000 ? Math.round(time_to_file_ms) : null,
    lat: latN,
    lng: lngN,
    clientId: cid,
    requestId: reqId,
    deadlineReason,
    unverifiedPlace: unverifiedPlace ? 1 : 0,
  });

  // Same shape as GET /api/complaints/:id so the UI never sees a partial object.
  return res.status(201).json(complaintView(complaint.id));
});

// ---------- GET /api/complaints?ids= ----------

router.get('/complaints', (req, res) => {
  const idsParam = String(req.query.ids || '');
  const ids = idsParam.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean).slice(0, 100);
  if (!ids.length) return res.json({ complaints: [] });
  const complaints = db.getComplaintsByIds(ids).map(shape);
  return res.json({ complaints });
});

// ---------- GET /api/complaints/:id ----------

router.get('/complaints/:id', (req, res) => {
  const id = String(req.params.id || '').toUpperCase();
  const view = complaintView(id);
  if (!view) return badRequest(res, 'NOT_FOUND', 404);
  return res.json(view);
});

// ---------- POST /api/complaints/:id/resolve ----------

router.post('/complaints/:id/resolve', (req, res) => {
  const id = String(req.params.id || '').toUpperCase();
  runEscalations(simNow());
  const existing = db.getComplaint(id);
  if (!existing) return badRequest(res, 'NOT_FOUND', 404);
  const updated = db.resolveComplaint(id, new Date(nowFor(existing)).toISOString());
  db.logEvent(id, { kind: 'RESOLVED', level: existing.current_level, reason: 'Marked resolved', at: new Date(nowFor(existing)).toISOString() });
  return res.json({ ...updated, simulatedNow: new Date(nowFor(existing)).toISOString() });
});

// ---------- POST /api/complaints/:id/advance (per-complaint demo time) ----------

router.post('/complaints/:id/advance', (req, res) => {
  const id = String(req.params.id || '').toUpperCase();
  const days = Number(req.body?.days);
  if (!Number.isFinite(days) || days <= 0 || days > 365) return badRequest(res, 'BAD_DAYS');
  if (!db.getComplaint(id)) return badRequest(res, 'NOT_FOUND', 404);
  db.addComplaintOffset(id, Math.round(days * 24 * 60 * 60 * 1000));
  return res.json(complaintView(id)); // complaintView runs the escalation pass
});

// ---------- demo + clock ----------

router.post('/demo/advance', (req, res) => {
  const days = Number(req.body?.days);
  if (!Number.isFinite(days) || days <= 0 || days > 365) return badRequest(res, 'BAD_DAYS');
  db.setClockOffset(db.getClockOffset() + Math.round(days * 24 * 60 * 60 * 1000));
  runEscalations(simNow());
  return res.json({ clockOffsetMs: db.getClockOffset(), simulatedNow: new Date(simNow()).toISOString() });
});

router.post('/demo/reset', (_req, res) => {
  db.setClockOffset(0);
  return res.json({ clockOffsetMs: 0, simulatedNow: new Date(simNow()).toISOString() });
});

router.get('/clock', (_req, res) => {
  return res.json({ clockOffsetMs: db.getClockOffset(), simulatedNow: new Date(simNow()).toISOString() });
});

router.use(extraRouter);

export default router;
