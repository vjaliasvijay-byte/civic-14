// CivicLadder Express server: serves the API and the built frontend on one port.

import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import db, { initDb, flushNow } from './db.js';
import { runEscalations } from './escalation.js';
import apiRouter from './routes/api.js';
import demoRouter from './routes/demo.js';
import { seedIfEmpty } from './seed.js';
import { bodyGuard } from './validate.js';
import { scrubForLog } from './privacy.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = parseInt(process.env.PORT || '3000', 10);
const DB_PATH = process.env.DB_PATH || './data/civicladder.db';
const VERSION = '1.1.0';
const QUIET = process.env.LOG === '0';

const startedAt = Date.now();

process.on('unhandledRejection', (reason) => {
  console.error('[civicladder] unhandledRejection:', reason);
});
process.on('uncaughtException', (err) => {
  console.error('[civicladder] uncaughtException:', err);
  flushNow();
  process.exit(1);
});

async function main() {
  await initDb(DB_PATH);
  const seeded = seedIfEmpty();
  if (seeded) console.log(`[civicladder] seeded ${seeded} sample complaints (is_demo=1)`);

  const app = express();
  // Behind Render/Railway/Fly the socket IP is the proxy; trust X-Forwarded-For so each
  // visitor is rate-limited separately instead of the whole venue sharing one bucket.
  app.set('trust proxy', 1);

  // ---------- security headers (Batch 7, every response) ----------
  // CSP: scripts only from this origin; Google Fonts (css + font files) is the only
  // external host the app needs. Nothing is framed; the app must never be embedded.
  const CSP = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src https://fonts.gstatic.com",
    "img-src 'self' data:",
    "connect-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
  app.use((_req, res, next) => {
    res.setHeader('Content-Security-Policy', CSP);
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    // Microphone and geolocation are same-origin only (the browser app itself).
    res.setHeader('Permissions-Policy', 'microphone=(self), geolocation=(self), camera=(), display-capture=()');
    next();
  });

  // ---------- CORS (Batch 7): from env ORIGINS ----------
  // ORIGINS="https://a.example,https://b.example". Unset + production -> no browser may
  // call cross-origin (same origin only). Unset + dev -> allow localhost dev servers.
  const ORIGINS = (process.env.ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  app.use('/api', (req, res, next) => {
    const origin = req.get('origin');
    if (origin) {
      const allowed = ORIGINS.includes(origin) || (!ORIGINS.length && process.env.NODE_ENV !== 'production' && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin));
      if (allowed) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Vary', 'Origin');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-client-id, x-officer-pin, Accept-Language, x-request-id');
        res.setHeader('Access-Control-Max-Age', '600');
      }
      if (req.method === 'OPTIONS') return res.status(allowed ? 204 : 403).end();
      if (!allowed) return res.status(403).json({ error: 'ORIGIN_NOT_ALLOWED' });
    }
    next();
  });

  // Malformed JSON bodies -> 400 BAD_JSON instead of a 500.
  app.use(express.json({ limit: '100kb' }));
  app.use((err, _req, res, next) => {
    if (err && (err.type === 'entity.parse.failed' || err instanceof SyntaxError)) {
      return res.status(400).json({ error: 'BAD_JSON' });
    }
    next(err);
  });

  // Central validation (Batch 7): prototype-pollution keys rejected, control
  // characters stripped from every string in every JSON body.
  app.use('/api', bodyGuard());

  // One JSON log line per request, with an x-request-id echoed back. LOG=0 silences.
  // Resident text never reaches the log: paths are shortened and query strings dropped.
  app.use((req, res, next) => {
    const rid = req.get('x-request-id') || crypto.randomUUID();
    res.setHeader('x-request-id', rid);
    if (!QUIET) {
      const t0 = Date.now();
      res.on('finish', () => {
        const path = scrubForLog((req.originalUrl || '').split('?')[0]).slice(0, 80);
        console.log(JSON.stringify({ t: new Date().toISOString(), rid, method: req.method, path, status: res.statusCode, ms: Date.now() - t0 }));
      });
    }
    next();
  });

  // Per-IP rate limit. Generous (a whole venue may share one Wi-Fi IP); health checks are never counted.
  const LIMIT = parseInt(process.env.RATE_LIMIT_PER_MIN || '600', 10);
  const hits = new Map();
  setInterval(() => {
    const cutoff = Date.now() - 60_000;
    for (const [k, arr] of hits) { const keep = arr.filter((t) => t > cutoff); keep.length ? hits.set(k, keep) : hits.delete(k); }
  }, 60_000).unref();
  app.use('/api', (req, res, next) => {
    if (req.path === '/health') return next();
    const key = req.ip || 'anon';
    const now = Date.now();
    const arr = (hits.get(key) || []).filter((t) => t > now - 60_000);
    arr.push(now);
    hits.set(key, arr);
    if (arr.length > LIMIT) return res.status(429).json({ error: 'TOO_MANY_REQUESTS' });
    next();
  });

  // Per-route limits (Batch 7): tight buckets for the expensive/abusable endpoints,
  // on top of the global limiter. key = route|ip so one route never starves another.
  const routeHits = new Map();
  setInterval(() => {
    const cutoff = Date.now() - 60_000;
    for (const [k, arr] of routeHits) { const keep = arr.filter((t) => t > cutoff); keep.length ? routeHits.set(k, keep) : routeHits.delete(k); }
  }, 60_000).unref();
  const routeLimit = (path, perMin) => (req, res, next) => {
    if (req.path !== path) return next();
    const key = `${path}|${req.ip || 'anon'}`;
    const now = Date.now();
    const arr = (routeHits.get(key) || []).filter((t) => t > now - 60_000);
    arr.push(now);
    routeHits.set(key, arr);
    if (arr.length > perMin) return res.status(429).json({ error: 'TOO_MANY_REQUESTS', route: path, limitPerMinute: perMin });
    next();
  };
  const ROUTE_LIMITS = [
    ['/interpret', parseInt(process.env.INTERPRET_LIMIT_PER_MIN || '120', 10)],
    ['/officer/login', parseInt(process.env.LOGIN_LIMIT_PER_MIN || '10', 10)],
  ];
  for (const [p, n] of ROUTE_LIMITS) app.use('/api', routeLimit(p, n));

  // Deep health check: used by Render health checks and by the client's connection manager.
  app.get('/api/health', (_req, res) => {
    let dbOk = true;
    let complaints = 0;
    try { complaints = db.countComplaints(); } catch { dbOk = false; }
    res.json({
      ok: dbOk,
      service: 'civicladder',
      version: VERSION,
      uptimeSec: Math.round((Date.now() - startedAt) / 1000),
      time: new Date().toISOString(),
      db: { ok: dbOk, complaints },
    });
  });

  app.use('/api/demo/scenario', demoRouter);
  app.use('/api', apiRouter);

  // 404 for unknown API paths, JSON not HTML.
  app.use('/api', (_req, res) => res.status(404).json({ error: 'NOT_FOUND' }));

  // Frontend: in dev, mount Vite middleware inside Express so ONE port serves
  // everything (this is what the Bolt preview expects). In production, serve
  // the built dist/ with an SPA fallback.
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, '../dist');
    if (fs.existsSync(distDir)) {
      // Compression: brotli > gzip > identity, using Node's built-in zlib (no new dependency).
      // Only compress text-like types above 1 KB; skip anything already encoded.
      const zlib = await import('node:zlib');
      const COMPRESSIBLE = /^(text\/|application\/(javascript|json|manifest\+json|xml|wasm))/;
      const THRESHOLD = 1024;
      app.use((req, res, next) => {
        if (res.getHeader('Content-Encoding')) return next();
        const accept = req.headers['accept-encoding'] || '';
        const type = res.getHeader('Content-Type') || '';
        // Compression is applied in the sendFile/static overrides below where the
        // content type and size are known; this middleware only handles dynamic JSON.
        if (COMPRESSIBLE.test(String(type)) && req.method === 'GET') {
          if (/\bbr\b/.test(accept)) res.setHeader('Content-Encoding', 'br');
          else if (/gzip/.test(accept)) res.setHeader('Content-Encoding', 'gzip');
        }
        next();
      });
      const compressStream = (req) => {
        const accept = req.headers['accept-encoding'] || '';
        if (/\bbr\b/.test(accept)) return zlib.createBrotliCompress();
        if (/gzip/.test(accept)) return zlib.createGzip();
        return null;
      };
      const sendCompressed = (req, res, filePath) => {
        const stat = fs.statSync(filePath);
        if (stat.size < THRESHOLD) return res.sendFile(filePath);
        const stream = compressStream(req);
        if (!stream) return res.sendFile(filePath);
        res.setHeader('Content-Encoding', /\bbr\b/.test(req.headers['accept-encoding'] || '') ? 'br' : 'gzip');
        res.setHeader('Vary', 'Accept-Encoding');
        res.removeHeader('Content-Length');
        fs.createReadStream(filePath).pipe(stream).pipe(res).on('error', () => res.end());
      };

      // Hashed /assets are immutable: cache hard. index.html and sw.js must revalidate
      // on every load so a new build is picked up immediately (no stale shell).
      const statSize = (p) => { try { return fs.statSync(p).size; } catch { return 0; } };
      app.use(express.static(distDir, {
        index: false,
        setHeaders: (res, filePath) => {
          if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else if (filePath.endsWith('sw.js') || filePath.endsWith('index.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          } else {
            res.setHeader('Cache-Control', 'public, max-age=3600');
          }
        },
      }));
      app.get('*', (req, res, next) => {
        const indexHtml = path.join(distDir, 'index.html');
        // SPA fallback serves index.html fresh; compress like other large static files.
        res.setHeader('Cache-Control', 'no-cache');
        const accept = req.headers['accept-encoding'] || '';
        if (statSize(indexHtml) >= THRESHOLD && (/\bbr\b/.test(accept) || /gzip/.test(accept))) {
          return sendCompressed(req, res, indexHtml);
        }
        return res.sendFile(indexHtml, next);
      });
    }
  }

  // Central error handler: JSON, never a crash.
  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    console.error('[civicladder] error:', err.message);
    res.status(500).json({ error: 'INTERNAL_ERROR' });
  });

  const server = app.listen(PORT, () => {
    console.log(`[civicladder] listening on http://localhost:${PORT}`);
  });

  // Graceful shutdown: stop accepting, flush the DB, exit 0. Nothing is lost on restart.
  let shuttingDown = false;
  const shutdown = (signal) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`[civicladder] ${signal} received; shutting down`);
    server.close(() => {
      try { flushNow(); } catch (e) { console.error('[civicladder] flush failed:', e.message); }
      process.exit(0);
    });
    // Force exit if connections refuse to drain.
    setTimeout(() => {
      try { flushNow(); } catch { /* ignore */ }
      process.exit(0);
    }, 5000).unref();
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  // Escalation tick every 30 seconds.
  const tick = () => {
    try {
      runEscalations(Date.now() + db.getClockOffset());
    } catch (e) {
      console.error('[civicladder] escalation tick failed:', e.message);
    }
  };
  setInterval(tick, 30_000);
  tick();
}

main().catch((e) => {
  console.error('[civicladder] fatal startup error:', e);
  process.exit(1);
});
