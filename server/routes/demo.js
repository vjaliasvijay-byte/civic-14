// Guided judge demo scenario API (/api/demo/scenario/*).
// Touches ONLY is_demo=1 rows created by this scenario; never modifies real complaints or pre-seeded sample rows.
import crypto from 'node:crypto';
import { Router } from 'express';
import db from '../db.js';
import { extract, toEnglishLocation } from '../nlp/extract.js';
import { deadlineFor } from '../config.js';
import { simNow, nowFor, complaintView } from '../view.js';
import { badRequest, isLang } from './util.js';
import { notifyResolve, notifyReopen } from '../notify.js';

const router = Router();

const CANNED_TRANSCRIPTS = {
  en: 'Large pothole near Anna Nagar school',
  hi: 'अन्ना नगर school के पास बड़ा गड्ढा है',
  ta: 'அண்ணா நகர் school அருகில் பெரிய குழி இருக்கிறது',
  kn: 'ಅಣ್ಣಾ ನಗರ school ಹತ್ತಿರ ದೊಡ್ಡ ಗುಂಡಿ ಇದೆ',
  te: 'అన్నా నగర్ school దగ్గర పెద్ద గుంత ఉంది',
};

const SCENARIO_IDS_KEY = 'demo_scenario_ids';

function getScenarioIds() {
  try {
    const raw = db.getSetting(SCENARIO_IDS_KEY, '[]');
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function addScenarioId(id) {
  const ids = getScenarioIds();
  if (!ids.includes(id)) {
    ids.push(id);
    db.setSetting(SCENARIO_IDS_KEY, JSON.stringify(ids));
  }
}

function isScenarioComplaint(c) {
  if (!c || c.is_demo !== 1) return false;
  if (typeof c.request_id === 'string' && c.request_id.startsWith('demo-scenario-')) return true;
  return getScenarioIds().includes(c.id);
}

function notificationsFor(complaintId) {
  return db.getNotifications(200).filter((n) => n.complaint_id === complaintId);
}

router.get('/samples', (_req, res) => {
  res.json({ isDemo: true, label: 'DEMO DATA', samples: CANNED_TRANSCRIPTS });
});

// POST /api/demo/scenario/start { lang }
// Runs the canned transcript for `lang` through the real extractor and creates one is_demo=1 complaint.
router.post('/start', (req, res) => {
  const lang = req.body?.lang || 'en';
  if (!isLang(lang)) return badRequest(res, 'BAD_LANG');

  const transcript = CANNED_TRANSCRIPTS[lang];
  const draft = extract(transcript, lang, []);
  const category = draft.category || 'POTHOLE';
  const locationText = draft.locationText || 'Anna Nagar';
  const city = draft.city || 'Chennai';
  const severity = draft.severity || 'HIGH';

  const nowMs = simNow();
  const createdAt = new Date(nowMs).toISOString();
  const { ms: windowMs, reason: deadlineReason } = deadlineFor(severity, {
    locationText,
    originalText: transcript,
    supportCount: 0,
  });
  const levelDeadline = new Date(nowMs + windowMs).toISOString();
  const summaryEn = `${category.charAt(0)}${category.slice(1).toLowerCase()} reported at ${toEnglishLocation(locationText, lang)}`;
  const reqId = `demo-scenario-${crypto.randomUUID()}`;

  const created = db.insertComplaint({
    category,
    location_text: locationText,
    city,
    severity,
    original_text: transcript,
    lang,
    summary_en: summaryEn,
    createdAtIso: createdAt,
    levelDeadlineIso: levelDeadline,
    inputMode: 'voice',
    isDemo: 1,
    requestId: reqId,
    deadlineReason,
    unverifiedPlace: draft.unverifiedPlace ? 1 : 0,
  });
  addScenarioId(created.id);

  return res.status(201).json({
    ok: true,
    isDemo: true,
    label: 'DEMO DATA',
    lang,
    transcript,
    draft,
    complaint: complaintView(created.id),
    notifications: notificationsFor(created.id),
    step: 'started',
  });
});

// POST /api/demo/scenario/step { id, action }
// action: 'advance3' (+3 days lazy escalation) | 'resolve' (officer resolves with note) | 'not_fixed' (resident reopens)
router.post('/step', (req, res) => {
  const id = String(req.body?.id || '').trim().toUpperCase();
  const action = String(req.body?.action || '').trim();
  if (!id) return badRequest(res, 'BAD_ID');
  const c = db.getComplaint(id);
  if (!c) return badRequest(res, 'NOT_FOUND', 404);
  if (!isScenarioComplaint(c)) return badRequest(res, 'NOT_DEMO_SCENARIO', 403);

  if (action === 'advance3' || action === 'escalate') {
    db.addComplaintOffset(id, 3 * 24 * 60 * 60 * 1000);
    const view = complaintView(id); // triggers real runEscalations()
    return res.json({
      ok: true,
      isDemo: true,
      label: 'DEMO DATA',
      action: 'advance3',
      complaint: view,
      notifications: notificationsFor(id),
    });
  }

  if (action === 'resolve') {
    if (c.status === 'RESOLVED') return badRequest(res, 'ALREADY_RESOLVED', 409);
    const note = typeof req.body?.note === 'string' && req.body.note.trim()
      ? req.body.note.trim().slice(0, 300)
      : 'DEMO: Temporary patch completed by simulated officer';
    const atIso = new Date(nowFor(c)).toISOString();
    db.resolveComplaint(id, atIso);
    db.setFields(id, { resolution_note: note });
    db.logEvent(id, {
      kind: 'RESOLVED',
      level: c.current_level,
      reason: `Resolved by officer (simulated, DEMO DATA): ${note}`,
      at: atIso,
    });
    notifyResolve(c, { note, atIso });
    return res.json({
      ok: true,
      isDemo: true,
      label: 'DEMO DATA',
      action: 'resolve',
      complaint: complaintView(id),
      notifications: notificationsFor(id),
    });
  }

  if (action === 'not_fixed' || action === 'reopen') {
    if (c.status !== 'RESOLVED') return badRequest(res, 'NOT_RESOLVED', 409);
    const now = nowFor(c);
    const atIso = new Date(now).toISOString();
    const { ms, reason } = deadlineFor(c.severity, {
      locationText: c.location_text,
      originalText: c.original_text,
      supportCount: c.support_count || 0,
    });
    db.setFields(id, {
      status: c.current_level > 1 ? 'ESCALATED' : 'OPEN',
      resolved_at: null,
      verified: null,
      reopen_count: (c.reopen_count || 0) + 1,
      level_deadline: new Date(now + ms).toISOString(),
      deadline_reason: reason,
      updated_at: atIso,
    });
    db.logEvent(id, {
      kind: 'REOPENED',
      level: c.current_level,
      reason: 'Resident reported the problem is NOT fixed (DEMO DATA); complaint reopened',
      at: atIso,
    });
    notifyReopen(db.getComplaint(id), { atIso });
    return res.json({
      ok: true,
      isDemo: true,
      label: 'DEMO DATA',
      action: 'not_fixed',
      complaint: complaintView(id),
      notifications: notificationsFor(id),
    });
  }

  return badRequest(res, 'BAD_ACTION');
});

// POST /api/demo/scenario/reset
// Deletes ONLY is_demo=1 rows created by this scenario; leaves real rows & seeded samples intact.
router.post('/reset', (_req, res) => {
  const tracked = getScenarioIds();
  const byPrefix = db
    .all(`SELECT id FROM complaints WHERE is_demo = 1 AND request_id LIKE 'demo-scenario-%'`)
    .map((r) => r.id);
  const toDelete = [...new Set([...tracked, ...byPrefix])];

  let deleted = 0;
  for (const id of toDelete) {
    const row = db.getComplaint(id);
    if (!row || row.is_demo !== 1) continue;
    db.run('DELETE FROM notifications WHERE complaint_id = ?', [id]);
    db.run('DELETE FROM escalations WHERE complaint_id = ?', [id]);
    db.run('DELETE FROM supports WHERE complaint_id = ?', [id]);
    db.run('DELETE FROM complaints WHERE id = ? AND is_demo = 1', [id]);
    deleted++;
  }
  db.setSetting(SCENARIO_IDS_KEY, '[]');

  return res.json({ ok: true, isDemo: true, label: 'DEMO DATA', deleted });
});

export default router;
