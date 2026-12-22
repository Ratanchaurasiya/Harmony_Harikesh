'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const crypto = require('node:crypto');
const { pipeline } = require('node:stream');
const { URL } = require('node:url');
const { createMysqlStorage } = require('./backend/storage-mysql');
const { createErpConnector, timingSafeEqualStr } = require('./backend/erp-connector');

const MAX_BODY_BYTES = 1024 * 1024; // 1 MB
const MAX_PULL_LOG_BUFFER = 2000;
const BROCHURE_TOKEN_TTL_MS = 15 * 60 * 1000; // 15 minutes
const COMPRESSIBLE_EXTS = new Set(['.html', '.css', '.js', '.mjs', '.json', '.svg', '.xml', '.txt']);
const STREAMING_VIDEO_EXTS = new Set(['.mp4', '.webm']);

const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.google-analytics.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data: https://fonts.gstatic.com",
  "media-src 'self' blob: https://lmslhpm3dkciwcny.public.blob.vercel-storage.com",
  "connect-src 'self' https://lmslhpm3dkciwcny.public.blob.vercel-storage.com https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://stats.g.doubleclick.net https://www.googletagmanager.com",
  "frame-src 'self' https://www.google.com https://maps.google.com https://www.googletagmanager.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join('; ');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.pdf': 'application/pdf',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.m3u8': 'application/vnd.apple.mpegurl; charset=utf-8',
  '.ts': 'video/mp2t',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
};

const BLOCKED_TOP_LEVEL = new Set([
  'backend',
  'deploy',
  'data',
  'src',
  'node_modules',
  'backups',
  'server.js',
  'package.json',
  'package-lock.json',
  'tsconfig.json',
  'eslint.config.mjs',
  'postcss.config.mjs',
  'next.config.ts',
  'next.config.js',
  'next.config.mjs',
  'next-env.d.ts',
  'agents.md',
  'claude.md',
  'readme.md',
  'projects.json',
]);

const BLOCKED_EXTENSIONS = new Set([
  '.sql',
  '.md',
  '.ts',
  '.tsx',
  '.env',
  '.db',
  '.sqlite',
  '.sqlite3',
  '.pem',
  '.key',
  '.crt',
  '.csr',
  '.p12',
  '.pfx',
  '.bak',
  '.dump',
  '.log',
  '.cjs',
  '.map',
]);

function loadDotEnv(rootDir = process.cwd()) {
  const envFile = path.join(rootDir, '.env');
  if (!fs.existsSync(envFile)) return;
  const content = fs.readFileSync(envFile, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (key && process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

function clampInt(val, min, max, fallback) {
  const n = Number.parseInt(String(val ?? ''), 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function cleanStr(val, maxLen = 500) {
  if (val === null || val === undefined) return '';
  if (typeof val === 'object') return '';
  const s = String(val).trim();
  return s.length > maxLen ? s.slice(0, maxLen) : s;
}

function parseBool(val, fallback = false) {
  if (val === undefined || val === null || val === '') return fallback;
  const low = String(val).trim().toLowerCase();
  if (low === 'true' || low === '1' || low === 'yes') return true;
  if (low === 'false' || low === '0' || low === 'no') return false;
  return fallback;
}

function resolveStaticDir(rootDir, overrideDir) {
  if (overrideDir) return path.resolve(overrideDir);
  const outDir = path.join(rootDir, 'out');
  if (fs.existsSync(path.join(outDir, 'index.html'))) return outDir;
  const distDir = path.join(rootDir, 'dist');
  if (fs.existsSync(path.join(distDir, 'index.html'))) return distDir;
  return path.join(rootDir, 'public');
}

function isLoopbackIp(ip) {
  const clean = String(ip || '').trim().toLowerCase();
  return clean === '127.0.0.1' || clean === '::1' || clean === '::ffff:127.0.0.1';
}

function isTrustedProxyPeer(socketIp, trustedProxyIps) {
  if (!socketIp) return false;
  if (isLoopbackIp(socketIp)) return true;
  const clean = String(socketIp).trim().toLowerCase();
  return trustedProxyIps.has(clean);
}

/**
 * Resolves the true client IP safely:
 *   - Ignores proxy headers unless `trustProxy` is enabled AND the TCP peer is a trusted local proxy.
 *   - Prefers `X-Real-IP` (set by Nginx directly from `$remote_addr`), or takes the RIGHTMOST
 *     hop from `X-Forwarded-For` appended by the trusted proxy (never the client-spoofed leftmost IP).
 */
function getClientIp(req, trustProxy = false, trustedProxyIps = new Set()) {
  const socketIp = (req.socket && req.socket.remoteAddress) || '127.0.0.1';
  if (trustProxy && isTrustedProxyPeer(socketIp, trustedProxyIps)) {
    const realIp = req.headers['x-real-ip'];
    if (typeof realIp === 'string' && realIp.trim()) {
      return realIp.trim();
    }
    const xff = req.headers['x-forwarded-for'];
    if (typeof xff === 'string' && xff.trim()) {
      const parts = xff
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      if (parts.length > 0) {
        return parts[parts.length - 1];
      }
    }
  }
  return socketIp;
}

/**
 * True ONLY for a direct local loopback TCP connection with zero proxy forwarding headers.
 * Prevents proxied internet requests (or spoofed X-Forwarded-For) from ever claiming loopback identity.
 */
function isDirectLoopbackRequest(req) {
  const socketIp = req.socket && req.socket.remoteAddress;
  if (!isLoopbackIp(socketIp)) return false;
  if (req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || req.headers.forwarded) {
    return false;
  }
  return true;
}

function isBlockedStaticPath(decodedPathname) {
  if (!decodedPathname || decodedPathname.includes('\0') || decodedPathname.includes('\\')) {
    return true;
  }
  const segments = decodedPathname.split('/').filter(Boolean);
  if (segments.length === 0) return false;

  const firstLower = segments[0].toLowerCase();
  if (BLOCKED_TOP_LEVEL.has(firstLower)) return true;

  // Enforce server-side lead gating: brochure PDF is served ONLY via signed /api/brochure
  if (
    segments.length >= 2 &&
    segments[0].toLowerCase() === 'media' &&
    segments[1].toLowerCase() === 'brochure'
  ) {
    return true;
  }

  for (const seg of segments) {
    // Reject dot segments, hidden files, and Windows trailing-dot/space extension-check bypasses
    if (seg === '.' || seg === '..' || seg.startsWith('.') || seg.endsWith('.') || /\s$/.test(seg)) {
      return true;
    }
  }

  const lastSeg = segments[segments.length - 1].toLowerCase();
  const ext = path.extname(lastSeg);
  // Allow HLS MPEG-TS video segments (.ts) strictly under /media/, while blocking TypeScript (.ts) everywhere else
  const isMediaHlsSegment = ext === '.ts' && segments[0].toLowerCase() === 'media';
  if (ext && BLOCKED_EXTENSIONS.has(ext) && !isMediaHlsSegment) return true;

  return false;
}

function setSecurityHeaders(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), interest-cohort=()');
  res.setHeader('X-XSS-Protection', '0');
  res.setHeader('Content-Security-Policy', CONTENT_SECURITY_POLICY);

  const isHttps =
    Boolean(req && req.socket && req.socket.encrypted) ||
    String((req && req.headers && req.headers['x-forwarded-proto']) || '').toLowerCase() === 'https';
  if (isHttps) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  }
}

function applyCorsHeaders(req, res, allowedOrigins) {
  const origin = req.headers.origin;
  if (!origin || allowedOrigins.length === 0) return;
  if (allowedOrigins.includes('*')) {
    res.setHeader('Access-Control-Allow-Origin', '*');
  } else if (allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  } else {
    return;
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, HEAD, OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type, Accept, Authorization, X-API-Key, X-Project-Key, Idempotency-Key'
  );
  res.setHeader('Access-Control-Max-Age', '86400');
}

function sendJson(req, res, statusCode, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  setSecurityHeaders(req, res);
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  for (const [k, v] of Object.entries(extraHeaders)) {
    res.setHeader(k, v);
  }
  res.statusCode = statusCode;
  res.end(body);
}

function sendHead(req, res, statusCode, extraHeaders = {}) {
  setSecurityHeaders(req, res);
  for (const [k, v] of Object.entries(extraHeaders)) {
    res.setHeader(k, v);
  }
  res.statusCode = statusCode;
  res.end();
}

function readRequestBody(req, maxBytes = MAX_BODY_BYTES) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    let settled = false;

    req.on('data', (chunk) => {
      if (settled) return;
      total += chunk.length;
      if (total > maxBytes) {
        settled = true;
        req.pause();
        const err = new Error('Request payload exceeds 1 MB limit.');
        err.code = 'PAYLOAD_TOO_LARGE';
        reject(err);
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (settled) return;
      settled = true;
      resolve(Buffer.concat(chunks).toString('utf8'));
    });

    req.on('error', (err) => {
      if (settled) return;
      settled = true;
      reject(err);
    });
  });
}

function parseJsonBodyStrict(rawBody) {
  const trimmed = rawBody.trim();
  if (!trimmed) return {};
  try {
    const parsed = JSON.parse(trimmed);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed;
    }
    throw new Error('JSON body must be an object.');
  } catch {
    const err = new Error('Invalid JSON payload.');
    err.code = 'INVALID_JSON';
    throw err;
  }
}

function parseJsonOrFormBody(rawBody, contentType = '') {
  const trimmed = rawBody.trim();
  if (!trimmed) return {};
  const ct = contentType.toLowerCase();
  if (ct.includes('application/x-www-form-urlencoded')) {
    const params = new URLSearchParams(trimmed);
    const out = {};
    for (const [k, v] of params.entries()) out[k] = v;
    return out;
  }
  return parseJsonBodyStrict(trimmed);
}

/**
 * Bounded O(1)-amortized fixed-window rate limiter / lockout counter with strict maxEntries cap
 * to prevent memory-exhaustion DoS from rotating IP floods.
 */
function createWindowCounter(maxCount, windowMs, maxEntries = 5000) {
  const buckets = new Map();

  function evictIfNeeded(nowMs) {
    if (buckets.size < maxEntries) return;
    // Evict expired entries from the front first, then oldest entries until under cap
    let checked = 0;
    for (const [k, v] of buckets.entries()) {
      if (v.resetAt <= nowMs || buckets.size >= maxEntries) {
        buckets.delete(k);
      }
      checked += 1;
      if (buckets.size < maxEntries && checked >= 64) break;
    }
  }

  return {
    consume(key, nowMs = Date.now()) {
      let entry = buckets.get(key);
      if (!entry || entry.resetAt <= nowMs) {
        if (!entry) evictIfNeeded(nowMs);
        entry = { count: 0, resetAt: nowMs + windowMs };
      } else {
        buckets.delete(key); // refresh LRU position
      }
      entry.count += 1;
      buckets.set(key, entry);
      const allowed = entry.count <= maxCount;
      const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - nowMs) / 1000));
      return { allowed, count: entry.count, remaining: Math.max(0, maxCount - entry.count), retryAfterSec };
    },
    check(key, nowMs = Date.now()) {
      const entry = buckets.get(key);
      if (!entry) return { blocked: false, count: 0, retryAfterSec: 0 };
      if (entry.resetAt <= nowMs) {
        buckets.delete(key);
        return { blocked: false, count: 0, retryAfterSec: 0 };
      }
      const blocked = entry.count >= maxCount;
      const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - nowMs) / 1000));
      return { blocked, count: entry.count, retryAfterSec };
    },
    recordFailure(key, nowMs = Date.now()) {
      return this.consume(key, nowMs);
    },
    reset(key) {
      buckets.delete(key);
    },
    size() {
      return buckets.size;
    },
  };
}

/**
 * Extracts ONLY allowlisted visitor-submitted fields from public POST /api/leads requests
 * to eliminate Mass Assignment of internal routing/sync/timestamp/metadata fields.
 */
function pickPublicLeadPayload(body) {
  return {
    fullName: body.fullName ?? body.full_name ?? body.name,
    phone: body.phone ?? body.mobile,
    email: body.email,
    minBudget: body.minBudget ?? body.min_budget,
    maxBudget: body.maxBudget ?? body.max_budget,
    configuration: body.configuration,
    possessionStatus: body.possessionStatus ?? body.possession_status,
    localityPreferences: body.localityPreferences ?? body.locality_preferences,
    minFloor: body.minFloor ?? body.min_floor,
    maxFloor: body.maxFloor ?? body.max_floor,
    preferredFloor: body.preferredFloor ?? body.preferred_floor,
    inquiryType: body.inquiryType ?? body.inquiry_type,
    visitDate: body.visitDate ?? body.visit_date,
    rating: body.rating,
    notes: body.notes ?? body.message,
    sourcePage: body.sourcePage ?? body.source_page,
  };
}

function validateProductionSecrets(config, env) {
  const isProd = String(env.NODE_ENV || '').trim().toLowerCase() === 'production';
  if (!isProd) return;

  const secretChecks = [
    ['PORTAL_API_TOKEN', config.portalApiToken],
    ['PORTAL_HMAC_SECRET', config.portalHmacSecret],
    ['MASTER_API_TOKEN', config.masterApiToken],
    ['ERP_API_KEY', cleanStr(env.ERP_API_KEY, 512)],
    ['MYSQL_PASSWORD', env.MYSQL_PASSWORD !== undefined ? String(env.MYSQL_PASSWORD) : ''],
  ];

  for (const [name, value] of secretChecks) {
    if (!value) continue;
    if (/^CHANGE_ME/i.test(value)) {
      throw new Error(`Security refusal: ${name} still contains a placeholder CHANGE_ME value in production.`);
    }
    if (name !== 'MYSQL_PASSWORD' && value.length < 16) {
      throw new Error(`Security refusal: ${name} must be at least 16 characters in production.`);
    }
  }
}

function extractOriginAndHost(siteUrl) {
  try {
    const parsed = new URL(siteUrl);
    return { origin: parsed.origin.toLowerCase(), hostname: parsed.hostname.toLowerCase() };
  } catch {
    return { origin: '', hostname: '' };
  }
}

function createAppServer({
  envOverride = null,
  storageOverride = null,
  staticDirOverride = null,
  fetchOverride = null,
  rootDir = __dirname,
} = {}) {
  const env = envOverride ? { ...process.env, ...envOverride } : process.env;
  const isProd = String(env.NODE_ENV || '').trim().toLowerCase() === 'production';
  const siteUrl = cleanStr(env.SITE_URL || env.NEXT_PUBLIC_SITE_URL, 255) || 'https://harmony.propkingrealty.co.in';
  const { origin: siteOrigin, hostname: siteHostname } = extractOriginAndHost(siteUrl);

  const projectConfig = {
    projectKey: cleanStr(env.PROJECT_KEY, 64).toLowerCase() || 'harmony-harikesh',
    projectName: cleanStr(env.PROJECT_NAME, 160) || 'Harmony Harikesh',
    leadPrefix: cleanStr(env.PROJECT_PREFIX, 12).toUpperCase() || 'HH',
    city: cleanStr(env.PROJECT_CITY, 80) || 'Ahmedabad',
    location: cleanStr(env.PROJECT_LOCATION, 255) || 'Science City Road, Sola, Ahmedabad',
    defaultConfiguration: cleanStr(env.DEFAULT_CONFIGURATION, 160) || '4 BHK Sky Living',
    portalClientId: cleanStr(env.PORTAL_CLIENT_ID, 64) || '88126002',
    sourceDomain: siteHostname || 'harmony.propkingrealty.co.in',
  };

  const config = {
    ...projectConfig,
    isProd,
    host: cleanStr(env.HOST, 128) || '127.0.0.1',
    port: clampInt(env.PORT, 0, 65535, 3001),
    siteUrl,
    siteOrigin,
    portalApiToken: cleanStr(env.PORTAL_API_TOKEN, 256),
    portalHmacSecret: cleanStr(env.PORTAL_HMAC_SECRET || env.PORTAL_API_TOKEN, 256),
    masterApiToken: cleanStr(env.MASTER_API_TOKEN, 256),
    hmacMaxAgeSeconds: clampInt(env.HMAC_MAX_AGE_SECONDS, 30, 3600, 300),
    strictLocalAuth: parseBool(env.STRICT_LOCAL_AUTH, isProd),
    trustProxy: parseBool(env.TRUST_PROXY, false),
    trustedProxyIps: new Set(
      cleanStr(env.TRUSTED_PROXY_IPS, 512)
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean)
    ),
    erpDeleteOnSync: true,
    erpDeleteOnPull: parseBool(env.ERP_DELETE_ON_PULL, false),
    healthCacheMs: clampInt(env.HEALTH_CACHE_MS, 0, 30000, isProd ? 3000 : 0),
    allowedOrigins: cleanStr(env.ALLOWED_ORIGINS, 1024)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    staticDir: resolveStaticDir(rootDir, staticDirOverride),
    brochureFilePath: path.resolve(
      rootDir,
      cleanStr(env.BROCHURE_FILE_PATH, 255) || 'public/media/brochure/HARMONY HARIKESH (2).pdf'
    ),
    brochureDownloadFilename: 'HARMONY HARIKESH (2).pdf',
  };

  validateProductionSecrets(config, env);

  // Signing key for short-lived server-gated brochure download tokens
  const brochureSigningSecret =
    config.portalHmacSecret ||
    config.portalApiToken ||
    crypto.randomBytes(32).toString('hex');

  function issueBrochureToken(leadId) {
    const exp = Date.now() + BROCHURE_TOKEN_TTL_MS;
    const payload = `${config.projectKey}:${leadId}:${exp}`;
    const sig = crypto
      .createHmac('sha256', brochureSigningSecret)
      .update(payload)
      .digest('base64url');
    return `${Buffer.from(payload, 'utf8').toString('base64url')}.${sig}`;
  }

  function verifyBrochureToken(token) {
    const raw = cleanStr(token, 512);
    const dotIdx = raw.indexOf('.');
    if (dotIdx <= 0 || dotIdx === raw.length - 1) return false;
    const payloadB64 = raw.slice(0, dotIdx);
    const sig = raw.slice(dotIdx + 1);
    let payload;
    try {
      payload = Buffer.from(payloadB64, 'base64url').toString('utf8');
    } catch {
      return false;
    }
    const expectedSig = crypto
      .createHmac('sha256', brochureSigningSecret)
      .update(payload)
      .digest('base64url');
    if (!timingSafeEqualStr(sig, expectedSig)) return false;

    const parts = payload.split(':');
    if (parts.length !== 3) return false;
    const [tokenProjectKey, , expRaw] = parts;
    if (tokenProjectKey !== config.projectKey) return false;
    const expMs = Number(expRaw);
    return Number.isFinite(expMs) && expMs > Date.now();
  }

  const storage = storageOverride || createMysqlStorage({ env, projectConfig });
  const erpConnector = createErpConnector({
    env,
    projectConfig,
    storage,
    fetchOverride,
  });

  // Bounded rate limiters & brute-force lockout counters
  const leadRateLimiter = createWindowCounter(
    clampInt(env.LEAD_RATE_LIMIT_MAX, 1, 1000, 20),
    clampInt(env.LEAD_RATE_LIMIT_WINDOW_MS, 1000, 3600000, 15 * 60 * 1000),
    5000
  );
  const healthRateLimiter = createWindowCounter(
    clampInt(env.HEALTH_RATE_LIMIT_MAX, 1, 1000, 60),
    60 * 1000,
    5000
  );
  const authLockout = createWindowCounter(
    clampInt(env.AUTH_LOCKOUT_MAX, 1, 1000, 30),
    clampInt(env.AUTH_LOCKOUT_WINDOW_MS, 1000, 3600000, 15 * 60 * 1000),
    5000
  );

  // Payload-bound Idempotency-Key replay cache (15 min TTL, max 2000 entries)
  const idempotencyCache = new Map();
  const IDEMPOTENCY_TTL_MS = 15 * 60 * 1000;

  function getIdempotencyReplay(key) {
    const entry = idempotencyCache.get(key);
    if (!entry) return null;
    if (entry.expiresAt <= Date.now()) {
      idempotencyCache.delete(key);
      return null;
    }
    return entry;
  }

  function setIdempotencyReplay(key, payloadHash, status, body) {
    const now = Date.now();
    if (idempotencyCache.size >= 2000) {
      for (const [k, v] of idempotencyCache.entries()) {
        if (v.expiresAt <= now) idempotencyCache.delete(k);
      }
      if (idempotencyCache.size >= 2000) {
        const oldestKey = idempotencyCache.keys().next().value;
        if (oldestKey) idempotencyCache.delete(oldestKey);
      }
    }
    idempotencyCache.set(key, { payloadHash, status, body, expiresAt: now + IDEMPOTENCY_TTL_MS });
  }

  // Cached health probe state (prevents DB amplification DoS in production)
  let cachedHealth = null;

  // Bounded buffered ERP pull audit logs
  const pullLogBuffer = [];
  let pullLogFlushTimer = null;

  function enqueuePullLog(entry) {
    if (pullLogBuffer.length >= MAX_PULL_LOG_BUFFER) {
      pullLogBuffer.shift();
    }
    pullLogBuffer.push(entry);
    if (pullLogBuffer.length >= 20) {
      flushPullLogs().catch(() => {});
    }
  }

  async function flushPullLogs() {
    if (pullLogBuffer.length === 0) return 0;
    const batch = pullLogBuffer.splice(0, pullLogBuffer.length);
    try {
      return await storage.appendPullLogs(batch);
    } catch {
      return 0;
    }
  }

  /**
   * Verifies admin API callers.
   * - Rejects static secrets in URL query parameters.
   * - Loopback bypass requires a DIRECT loopback TCP peer with ZERO proxy headers.
   */
  function verifyAdminAuth(req, query) {
    if (query.api_token || query.token || query.secret_key) {
      return {
        ok: false,
        isMaster: false,
        mode: 'query_token_forbidden',
        error: 'Static tokens must be sent in Authorization or X-API-Key headers, not URL query strings.',
      };
    }

    const authHeader = cleanStr(req.headers.authorization, 512);
    const apiKeyHeader = cleanStr(req.headers['x-api-key'], 512);

    const candidate = authHeader.toLowerCase().startsWith('bearer ')
      ? authHeader.slice(7).trim()
      : apiKeyHeader;

    if (candidate) {
      if (config.masterApiToken && timingSafeEqualStr(candidate, config.masterApiToken)) {
        return { ok: true, isMaster: true, mode: 'master' };
      }
      if (config.portalApiToken && timingSafeEqualStr(candidate, config.portalApiToken)) {
        return { ok: true, isMaster: false, mode: 'portal' };
      }
      return { ok: false, isMaster: false, mode: 'invalid', error: 'Unauthorized.' };
    }

    if (!config.strictLocalAuth && isDirectLoopbackRequest(req)) {
      return { ok: true, isMaster: false, mode: 'direct_loopback' };
    }

    return { ok: false, isMaster: false, mode: 'missing', error: 'Unauthorized.' };
  }

  /**
   * Resolves a static asset safely while defending against BOTH lexical traversal
   * AND symlink escape via `fs.realpathSync()`.
   */
  function resolveStaticFilePath(decodedPathname) {
    let realStaticRoot;
    try {
      realStaticRoot = fs.realpathSync(path.resolve(config.staticDir));
    } catch {
      return null;
    }

    const cleanPath = decodedPathname === '/' ? '/index.html' : decodedPathname;
    const candidates = [];

    if (cleanPath.endsWith('/')) {
      candidates.push(path.join(realStaticRoot, cleanPath, 'index.html'));
    } else {
      candidates.push(path.join(realStaticRoot, cleanPath));
      candidates.push(path.join(realStaticRoot, cleanPath, 'index.html'));
      candidates.push(path.join(realStaticRoot, `${cleanPath}.html`));
    }

    for (const candidate of candidates) {
      const lexical = path.resolve(candidate);
      if (lexical !== realStaticRoot && !lexical.startsWith(realStaticRoot + path.sep)) {
        continue;
      }
      try {
        const realCandidate = fs.realpathSync(lexical);
        if (realCandidate !== realStaticRoot && !realCandidate.startsWith(realStaticRoot + path.sep)) {
          continue;
        }
        const stat = fs.statSync(realCandidate);
        if (stat.isFile()) {
          return { filePath: realCandidate, stat };
        }
      } catch {
        // try next candidate
      }
    }

    return null;
  }

  function serveStaticFile(req, res, decodedPathname) {
    if (isBlockedStaticPath(decodedPathname)) {
      setSecurityHeaders(req, res);
      res.statusCode = 404;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.end('Not Found');
      return;
    }

    let found = resolveStaticFilePath(decodedPathname);
    let statusCode = 200;

    if (!found) {
      let realStaticRoot = null;
      try {
        realStaticRoot = fs.realpathSync(path.resolve(config.staticDir));
      } catch {
        realStaticRoot = null;
      }
      if (realStaticRoot) {
        const fallback404Candidates = [
          path.join(realStaticRoot, '404.html'),
          path.join(realStaticRoot, '404', 'index.html'),
        ];
        for (const f404 of fallback404Candidates) {
          try {
            const real404 = fs.realpathSync(f404);
            if (real404.startsWith(realStaticRoot + path.sep)) {
              const st = fs.statSync(real404);
              if (st.isFile()) {
                found = { filePath: real404, stat: st };
                statusCode = 404;
                break;
              }
            }
          } catch {
            // ignore
          }
        }
      }
    }

    if (!found) {
      setSecurityHeaders(req, res);
      res.statusCode = 404;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.end('Not Found');
      return;
    }

    const { filePath, stat } = found;
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const etag = `W/"${stat.size.toString(16)}-${Math.floor(stat.mtimeMs).toString(16)}"`;

    setSecurityHeaders(req, res);
    res.setHeader('Content-Type', contentType);
    res.setHeader('ETag', etag);

    if (decodedPathname.startsWith('/_next/static/') || decodedPathname.startsWith('/media/')) {
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    } else if (ext === '.html') {
      res.setHeader('Cache-Control', 'no-cache, must-revalidate');
    } else {
      res.setHeader('Cache-Control', 'public, max-age=3600');
    }

    if (statusCode === 200 && req.headers['if-none-match'] === etag) {
      res.statusCode = 304;
      res.end();
      return;
    }

    // Video byte-range streaming (.mp4 / .webm)
    const rangeHeader = req.headers.range;
    if (statusCode === 200 && STREAMING_VIDEO_EXTS.has(ext) && typeof rangeHeader === 'string') {
      res.setHeader('Accept-Ranges', 'bytes');
      const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
      if (!match) {
        res.statusCode = 416;
        res.setHeader('Content-Range', `bytes */${stat.size}`);
        res.end();
        return;
      }
      let start = match[1] ? Number.parseInt(match[1], 10) : 0;
      let end = match[2] ? Number.parseInt(match[2], 10) : stat.size - 1;
      if (!match[1] && match[2]) {
        const suffix = Number.parseInt(match[2], 10);
        start = Math.max(0, stat.size - suffix);
        end = stat.size - 1;
      }
      if (!Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= stat.size) {
        res.statusCode = 416;
        res.setHeader('Content-Range', `bytes */${stat.size}`);
        res.end();
        return;
      }
      end = Math.min(end, stat.size - 1);
      res.statusCode = 206;
      res.setHeader('Content-Range', `bytes ${start}-${end}/${stat.size}`);
      res.setHeader('Content-Length', String(end - start + 1));
      if (req.method === 'HEAD') {
        res.end();
        return;
      }
      pipeline(fs.createReadStream(filePath, { start, end }), res, () => {});
      return;
    }

    if (STREAMING_VIDEO_EXTS.has(ext)) {
      res.setHeader('Accept-Ranges', 'bytes');
    }

    if (req.method === 'HEAD') {
      res.statusCode = statusCode;
      res.setHeader('Content-Length', String(stat.size));
      res.end();
      return;
    }

    // Safe Brotli (quality 4 — avoids CPU DoS) / Gzip compression via stream.pipeline
    const acceptEncoding = String(req.headers['accept-encoding'] || '').toLowerCase();
    if (COMPRESSIBLE_EXTS.has(ext) && stat.size >= 1024) {
      if (acceptEncoding.includes('br')) {
        res.statusCode = statusCode;
        res.setHeader('Content-Encoding', 'br');
        res.setHeader('Vary', 'Accept-Encoding');
        const brotli = zlib.createBrotliCompress({
          params: {
            [zlib.constants.BROTLI_PARAM_QUALITY]: 4,
          },
        });
        pipeline(fs.createReadStream(filePath), brotli, res, () => {});
        return;
      }
      if (acceptEncoding.includes('gzip')) {
        res.statusCode = statusCode;
        res.setHeader('Content-Encoding', 'gzip');
        res.setHeader('Vary', 'Accept-Encoding');
        pipeline(fs.createReadStream(filePath), zlib.createGzip({ level: 6 }), res, () => {});
        return;
      }
    }

    res.statusCode = statusCode;
    res.setHeader('Content-Length', String(stat.size));
    pipeline(fs.createReadStream(filePath), res, () => {});
  }

  async function handleHealth(req, res, urlObj, clientIp) {
    const rate = healthRateLimiter.consume(clientIp);
    if (!rate.allowed) {
      return sendJson(
        req,
        res,
        429,
        { status: 'rate_limited', error: 'Too many health check requests.' },
        { 'Retry-After': String(rate.retryAfterSec) }
      );
    }

    const nowMs = Date.now();
    let probe;
    if (config.healthCacheMs > 0 && cachedHealth && cachedHealth.expiresAt > nowMs) {
      probe = cachedHealth.data;
    } else {
      const dbOk = await storage.ensureConnected();
      const dbStatus = storage.getStatus();
      let totalSavedLeads = 0;
      if (dbOk) {
        try {
          totalSavedLeads = await storage.getProjectLeadsCount(config.projectKey);
        } catch {
          // leave 0 on transient error
        }
      }
      probe = { dbOk, dbStatus, totalSavedLeads };
      if (config.healthCacheMs > 0) {
        cachedHealth = { data: probe, expiresAt: nowMs + config.healthCacheMs };
      }
    }

    const statusCode = probe.dbOk ? 200 : 503;
    if (req.method === 'HEAD') {
      return sendHead(req, res, statusCode, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      });
    }

    // Only expose detailed internal DB/ERP diagnostics to authenticated admin callers or direct local loopback
    const query = Object.fromEntries(urlObj.searchParams.entries());
    const auth = verifyAdminAuth(req, query);
    if (!auth.ok) {
      return sendJson(req, res, statusCode, {
        status: probe.dbOk ? 'ok' : 'degraded',
      });
    }

    return sendJson(req, res, statusCode, {
      status: probe.dbOk ? 'ok' : 'degraded',
      projectKey: config.projectKey,
      project: config.projectName,
      prefix: config.leadPrefix,
      portalClientId: config.portalClientId,
      database: {
        engine: probe.dbStatus.engine,
        driver: probe.dbStatus.driver,
        targetVersion: probe.dbStatus.targetVersion,
        serverVersion: probe.dbStatus.serverVersion,
        charset: probe.dbStatus.charset,
        connected: probe.dbStatus.connected,
        host: probe.dbStatus.host,
        port: probe.dbStatus.port,
        database: probe.dbStatus.database,
        poolLimit: probe.dbStatus.poolLimit,
      },
      openWebhookCircuits: erpConnector.getOpenCircuitCount(),
      erpConfigured: erpConnector.isConfigured(),
      erpProvider: erpConnector.erpProvider,
      autoDeleteOnSync: config.erpDeleteOnSync,
      portalEndpoint: '/api/v0/get-builder-leads',
      totalSavedLeads: probe.totalSavedLeads,
    });
  }

  function isOriginAllowedForLeadPost(req) {
    const origin = cleanStr(req.headers.origin, 255).toLowerCase();
    if (!origin) return true; // non-browser / server-to-server requests without Origin header
    if (config.allowedOrigins.includes('*')) return true;
    if (config.allowedOrigins.some((o) => o.toLowerCase() === origin)) return true;
    if (config.siteOrigin && origin === config.siteOrigin) return true;

    const host = cleanStr(req.headers.host, 200).toLowerCase();
    if (host && (origin === `https://${host}` || origin === `http://${host}`)) {
      return true;
    }
    return false;
  }

  async function handleCreateLead(req, res, clientIp, routeProjectKey = null) {
    // 1. Rate limiting (20 requests / 15 min per true client IP)
    const rate = leadRateLimiter.consume(clientIp);
    if (!rate.allowed) {
      return sendJson(
        req,
        res,
        429,
        { success: false, error: 'Too many requests. Please wait a few minutes and try again.' },
        { 'Retry-After': String(rate.retryAfterSec) }
      );
    }

    // 2. Enforce strict application/json Content-Type & Origin check (blocks CSRF simple requests)
    const contentType = String(req.headers['content-type'] || '').toLowerCase();
    if (!contentType.startsWith('application/json')) {
      return sendJson(req, res, 415, {
        success: false,
        error: 'Content-Type must be application/json.',
      });
    }

    if (!isOriginAllowedForLeadPost(req)) {
      return sendJson(req, res, 403, {
        success: false,
        error: 'Origin not allowed.',
      });
    }

    // 3. Parse JSON body (enforcing 1 MB limit without draining huge streams)
    let body;
    try {
      const raw = await readRequestBody(req, MAX_BODY_BYTES);
      body = parseJsonBodyStrict(raw);
    } catch (err) {
      if (err && err.code === 'PAYLOAD_TOO_LARGE') {
        sendJson(
          req,
          res,
          413,
          { success: false, error: 'Request payload too large.' },
          { Connection: 'close' }
        );
        req.destroy();
        return;
      }
      return sendJson(req, res, 400, { success: false, error: 'Invalid request body.' });
    }

    // 4. projectKey mismatch guard
    const headerProjectKey = cleanStr(req.headers['x-project-key'], 64).toLowerCase();
    const bodyProjectKey = cleanStr(body.projectKey ?? body.project_key, 64).toLowerCase();
    const pathProjectKey = routeProjectKey ? cleanStr(routeProjectKey, 64).toLowerCase() : '';

    if (
      (pathProjectKey && pathProjectKey !== config.projectKey) ||
      (headerProjectKey && headerProjectKey !== config.projectKey) ||
      (bodyProjectKey && bodyProjectKey !== config.projectKey)
    ) {
      return sendJson(req, res, 400, {
        success: false,
        error: 'Project key mismatch for this endpoint.',
      });
    }

    // 5. Strict public field allowlist (eliminates Mass Assignment)
    const sanitizedInput = pickPublicLeadPayload(body);

    // 6. Payload-bound Idempotency-Key replay check
    const idempotencyKey = cleanStr(req.headers['idempotency-key'], 128);
    const cacheKey = idempotencyKey.length >= 16 ? `${config.projectKey}:${idempotencyKey}` : '';
    const payloadHash = cacheKey
      ? crypto.createHash('sha256').update(JSON.stringify(sanitizedInput)).digest('hex')
      : '';

    if (cacheKey) {
      const replay = getIdempotencyReplay(cacheKey);
      if (replay) {
        if (replay.payloadHash !== payloadHash) {
          return sendJson(req, res, 409, {
            success: false,
            error: 'Idempotency-Key was already used with a different request payload.',
          });
        }
        return sendJson(req, res, replay.status, replay.body, { 'X-Idempotent-Replay': 'true' });
      }
    }

    // 7. Save-First into MySQL (validates fields + enforces deduplication via DB schema & tx)
    let savedResult;
    try {
      savedResult = await storage.saveLead(sanitizedInput);
    } catch (err) {
      if (err && err.code === 'VALIDATION_ERROR') {
        return sendJson(req, res, 400, {
          success: false,
          error: err.message || 'Please enter your name and a valid 10-digit phone number.',
        });
      }
      if (err && err.code === 'DB_UNAVAILABLE') {
        return sendJson(req, res, 503, {
          success: false,
          error: 'Unable to submit right now. Please try again in a moment.',
        });
      }
      return sendJson(req, res, 500, {
        success: false,
        error: 'Unable to submit right now. Please try again in a moment.',
      });
    }

    const { lead, deduplicated } = savedResult;

    // 8. Push to ERP webhook if configured & not deduplicated (auto-deletes from local DB on 2xx)
    if (!deduplicated && erpConnector.isConfigured()) {
      if (erpConnector.pushAsync) {
        erpConnector.pushLead(lead).catch(() => {});
      } else {
        await erpConnector.pushLead(lead).catch(() => {});
      }
    }

    const statusCode = deduplicated ? 200 : 201;
    const responseBody = {
      success: true,
      leadId: lead.lead_id,
      deduplicated: Boolean(deduplicated),
      brochureToken: issueBrochureToken(lead.lead_id),
      message: 'Thank you! Your inquiry is confirmed.',
    };

    if (cacheKey) {
      setIdempotencyReplay(cacheKey, payloadHash, statusCode, responseBody);
    }

    return sendJson(req, res, statusCode, responseBody);
  }

  function handleBrochureDownload(req, res, urlObj) {
    const token = urlObj.searchParams.get('token') || '';
    if (!verifyBrochureToken(token)) {
      return sendJson(req, res, 403, {
        success: false,
        error: 'Please submit the enquiry form to access the official brochure.',
      });
    }

    let realBrochurePath;
    let stat;
    try {
      realBrochurePath = fs.realpathSync(config.brochureFilePath);
      stat = fs.statSync(realBrochurePath);
      if (!stat.isFile()) throw new Error('Not a file');
    } catch {
      return sendJson(req, res, 404, { success: false, error: 'Brochure file unavailable.' });
    }

    const asDownload = parseBool(urlObj.searchParams.get('download'), false);
    const disposition = asDownload
      ? `attachment; filename="${config.brochureDownloadFilename}"`
      : `inline; filename="${config.brochureDownloadFilename}"`;

    setSecurityHeaders(req, res);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', disposition);
    res.setHeader('Content-Length', String(stat.size));
    res.setHeader('Cache-Control', 'private, no-store');

    if (req.method === 'HEAD') {
      res.statusCode = 200;
      res.end();
      return;
    }

    res.statusCode = 200;
    pipeline(fs.createReadStream(realBrochurePath), res, () => {});
  }

  async function handleGetLeads(req, res, urlObj, clientIp, routeProjectKey = null) {
    const lock = authLockout.check(clientIp);
    if (lock.blocked) {
      return sendJson(
        req,
        res,
        429,
        { success: false, error: 'Too many failed authentication attempts.' },
        { 'Retry-After': String(lock.retryAfterSec) }
      );
    }

    const query = Object.fromEntries(urlObj.searchParams.entries());
    const auth = verifyAdminAuth(req, query);
    if (!auth.ok) {
      authLockout.recordFailure(clientIp);
      return sendJson(req, res, 401, { success: false, error: auth.error || 'Unauthorized.' });
    }

    const pathProjectKey = routeProjectKey ? cleanStr(routeProjectKey, 64).toLowerCase() : '';
    if (pathProjectKey && pathProjectKey !== config.projectKey && !auth.isMaster) {
      return sendJson(req, res, 403, { success: false, error: 'Forbidden project scope.' });
    }

    const scopeAll = query.scope === 'all';
    if (scopeAll && !auth.isMaster) {
      return sendJson(req, res, 403, { success: false, error: 'Master token required for scope=all.' });
    }

    const targetProjectKey = pathProjectKey || config.projectKey;
    const limit = clampInt(query.limit, 1, 500, 50);
    const offset = clampInt(query.offset, 0, 1000000, 0);

    try {
      const etag = await storage.getProjectLeadsEtag(targetProjectKey, { limit, offset, scopeAll });
      if (req.headers['if-none-match'] === etag) {
        return sendHead(req, res, 304, { ETag: etag, 'Cache-Control': 'no-cache' });
      }

      const data = await storage.getProjectLeads(targetProjectKey, { limit, offset, scopeAll });
      return sendJson(
        req,
        res,
        200,
        {
          success: true,
          projectKey: scopeAll ? 'all' : targetProjectKey,
          total: data.total,
          limit: data.limit,
          offset: data.offset,
          leads: data.leads,
        },
        { ETag: etag, 'Cache-Control': 'no-cache' }
      );
    } catch (err) {
      if (err && err.code === 'DB_UNAVAILABLE') {
        return sendJson(req, res, 503, { success: false, error: 'Database unavailable.' });
      }
      return sendJson(req, res, 500, { success: false, error: 'Failed to retrieve leads.' });
    }
  }

  async function handleRetryLeadErp(req, res, urlObj, clientIp, leadId) {
    const lock = authLockout.check(clientIp);
    if (lock.blocked) {
      return sendJson(
        req,
        res,
        429,
        { success: false, error: 'Too many failed authentication attempts.' },
        { 'Retry-After': String(lock.retryAfterSec) }
      );
    }

    const query = Object.fromEntries(urlObj.searchParams.entries());
    const auth = verifyAdminAuth(req, query);
    if (!auth.ok) {
      authLockout.recordFailure(clientIp);
      return sendJson(req, res, 401, { success: false, error: auth.error || 'Unauthorized.' });
    }

    if (!erpConnector.isConfigured()) {
      return sendJson(req, res, 400, { success: false, error: 'ERP_API_URL is not configured.' });
    }

    try {
      const lead = await storage.findLeadById(config.projectKey, cleanStr(leadId, 40));
      if (!lead) {
        return sendJson(req, res, 404, { success: false, error: 'Lead not found for this project.' });
      }

      const result = await erpConnector.pushLead(lead);
      return sendJson(req, res, result.ok ? 200 : 502, {
        success: Boolean(result.ok),
        leadId: lead.lead_id,
        erpPushed: Boolean(result.ok),
        deletedFromLocalDb: Boolean(result.deleted),
        ...(result.ok ? {} : { error: result.reason || 'ERP push failed.' }),
      });
    } catch (err) {
      if (err && err.code === 'DB_UNAVAILABLE') {
        return sendJson(req, res, 503, { success: false, error: 'Database unavailable.' });
      }
      return sendJson(req, res, 500, { success: false, error: 'Failed to retry ERP push.' });
    }
  }

  async function handleGetProjects(req, res, urlObj, clientIp) {
    const lock = authLockout.check(clientIp);
    if (lock.blocked) {
      return sendJson(
        req,
        res,
        429,
        { success: false, error: 'Too many failed authentication attempts.' },
        { 'Retry-After': String(lock.retryAfterSec) }
      );
    }

    const query = Object.fromEntries(urlObj.searchParams.entries());
    const auth = verifyAdminAuth(req, query);
    if (!auth.ok) {
      authLockout.recordFailure(clientIp);
      return sendJson(req, res, 401, { success: false, error: auth.error || 'Unauthorized.' });
    }

    try {
      // Single-project tokens see ONLY their own project; MASTER_API_TOKEN sees all registered projects
      const projects = await storage.getProjectsSummary({
        projectKeyFilter: auth.isMaster ? null : config.projectKey,
      });
      return sendJson(req, res, 200, {
        success: true,
        currentProjectKey: config.projectKey,
        scope: auth.isMaster ? 'all' : 'project',
        projects,
      });
    } catch (err) {
      if (err && err.code === 'DB_UNAVAILABLE') {
        return sendJson(req, res, 503, { success: false, error: 'Database unavailable.' });
      }
      return sendJson(req, res, 500, { success: false, error: 'Failed to fetch projects summary.' });
    }
  }

  async function handleErpPull(req, res, urlObj, clientIp, routeProjectKey = null) {
    const lock = authLockout.check(clientIp);
    if (lock.blocked) {
      return sendJson(
        req,
        res,
        429,
        { success: false, error: 'Too many failed authentication attempts.' },
        { 'Retry-After': String(lock.retryAfterSec) }
      );
    }

    const pathProjectKey = routeProjectKey ? cleanStr(routeProjectKey, 64).toLowerCase() : '';
    if (pathProjectKey && pathProjectKey !== config.projectKey) {
      return sendJson(req, res, 400, { success: false, error: 'Project key mismatch.' });
    }

    const query = Object.fromEntries(urlObj.searchParams.entries());
    let body = {};
    if (req.method === 'POST') {
      try {
        const raw = await readRequestBody(req, MAX_BODY_BYTES);
        body = parseJsonOrFormBody(raw, req.headers['content-type'] || '');
      } catch (err) {
        if (err && err.code === 'PAYLOAD_TOO_LARGE') {
          sendJson(
            req,
            res,
            413,
            { success: false, error: 'Request payload too large.' },
            { Connection: 'close' }
          );
          req.destroy();
          return;
        }
        return sendJson(req, res, 400, { success: false, error: 'Invalid request body.' });
      }
    }

    const deleteAfterPull =
      config.erpDeleteOnPull ||
      parseBool(query.ack ?? body.ack, false) ||
      parseBool(query.delete_after_pull ?? body.delete_after_pull, false);

    const auth = erpConnector.verifyPortalAuth({
      headers: req.headers,
      query,
      body,
      config,
      destructiveAck: deleteAfterPull,
    });

    if (!auth.ok) {
      authLockout.recordFailure(clientIp);
      enqueuePullLog({
        timestamp: new Date().toISOString(),
        projectKey: config.projectKey,
        status: auth.status,
        endpoint: urlObj.pathname,
        method: req.method,
        authMode: auth.authMode,
        leadsReturned: 0,
        clientIp,
        payload: { error: auth.error },
      });
      return sendJson(req, res, auth.status, { success: false, error: auth.error });
    }

    const rawStart = query.start_date ?? query.since ?? body.start_date ?? body.since;
    let sinceMs = 0;
    if (rawStart !== undefined && rawStart !== '') {
      const asNum = Number(rawStart);
      if (Number.isFinite(asNum) && asNum > 0) {
        sinceMs = asNum < 1e12 ? asNum * 1000 : asNum;
      } else {
        const parsed = Date.parse(String(rawStart));
        if (Number.isFinite(parsed)) sinceMs = parsed;
      }
    }

    const limit = clampInt(query.limit ?? body.limit, 1, 500, 100);
    const onlyUnpulled = parseBool(query.only_unpulled ?? body.only_unpulled, false);

    try {
      const pullRes = await storage.pullProjectLeadsForErp(config.projectKey, {
        sinceMs,
        limit,
        onlyUnpulled,
        deleteAfterPull,
      });
      const formatted = pullRes.leads.map((lead) => erpConnector.formatLeadForPortalPull(lead));

      enqueuePullLog({
        timestamp: pullRes.pulledAt,
        projectKey: config.projectKey,
        status: 200,
        endpoint: urlObj.pathname,
        method: req.method,
        authMode: auth.authMode,
        leadsReturned: formatted.length,
        clientIp,
        payload: {
          count: formatted.length,
          deletedAfterPull: pullRes.deletedAfterPull,
        },
      });

      return sendJson(req, res, 200, {
        success: true,
        status: 'ok',
        project_key: config.projectKey,
        project_id: config.portalClientId,
        count: formatted.length,
        deleted_after_pull: pullRes.deletedAfterPull,
        data: formatted,
      });
    } catch (err) {
      if (err && err.code === 'DB_UNAVAILABLE') {
        return sendJson(req, res, 503, { success: false, error: 'Database unavailable.' });
      }
      return sendJson(req, res, 500, { success: false, error: 'Failed to pull leads.' });
    }
  }

  async function requestHandler(req, res) {
    const clientIp = getClientIp(req, config.trustProxy, config.trustedProxyIps);
    let urlObj;
    try {
      urlObj = new URL(req.url || '/', 'http://localhost');
    } catch {
      return sendJson(req, res, 400, { success: false, error: 'Malformed URL.' });
    }

    let decodedPathname;
    try {
      decodedPathname = decodeURIComponent(urlObj.pathname);
    } catch {
      setSecurityHeaders(req, res);
      res.statusCode = 400;
      res.end('Bad Request');
      return;
    }

    // Handle API routes
    if (decodedPathname.startsWith('/api/')) {
      applyCorsHeaders(req, res, config.allowedOrigins);
      if (req.method === 'OPTIONS') {
        return sendHead(req, res, 204);
      }

      const normPath = decodedPathname.replace(/\/+$/, '') || '/';

      if (normPath === '/api/health' && (req.method === 'GET' || req.method === 'HEAD')) {
        return handleHealth(req, res, urlObj, clientIp);
      }

      if (normPath === '/api/brochure' && (req.method === 'GET' || req.method === 'HEAD')) {
        return handleBrochureDownload(req, res, urlObj);
      }

      if (normPath === '/api/leads') {
        if (req.method === 'POST') return handleCreateLead(req, res, clientIp);
        if (req.method === 'GET') return handleGetLeads(req, res, urlObj, clientIp);
      }

      if (normPath === '/api/projects' && req.method === 'GET') {
        return handleGetProjects(req, res, urlObj, clientIp);
      }

      const projectLeadsMatch = /^\/api\/projects\/([^/]+)\/leads$/.exec(normPath);
      if (projectLeadsMatch) {
        if (req.method === 'POST') return handleCreateLead(req, res, clientIp, projectLeadsMatch[1]);
        if (req.method === 'GET') return handleGetLeads(req, res, urlObj, clientIp, projectLeadsMatch[1]);
      }

      const retryMatch = /^\/api\/leads\/([^/]+)\/retry-erp$/.exec(normPath);
      if (retryMatch && req.method === 'POST') {
        return handleRetryLeadErp(req, res, urlObj, clientIp, retryMatch[1]);
      }

      const pullPaths = new Set([
        '/api/v0/get-builder-leads',
        '/api/v0/getbuilderleads',
        '/api/portal/leads',
      ]);
      if (pullPaths.has(normPath) && (req.method === 'GET' || req.method === 'POST')) {
        return handleErpPull(req, res, urlObj, clientIp);
      }

      const projectPullMatch = /^\/api\/projects\/([^/]+)\/erp-pull$/.exec(normPath);
      if (projectPullMatch && (req.method === 'GET' || req.method === 'POST')) {
        return handleErpPull(req, res, urlObj, clientIp, projectPullMatch[1]);
      }

      return sendJson(req, res, 404, { success: false, error: 'API endpoint not found.' });
    }

    // Static frontend serving (GET / HEAD only)
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      setSecurityHeaders(req, res);
      res.statusCode = 405;
      res.setHeader('Allow', 'GET, HEAD');
      res.end('Method Not Allowed');
      return;
    }

    return serveStaticFile(req, res, decodedPathname);
  }

  const server = http.createServer((req, res) => {
    requestHandler(req, res).catch(() => {
      if (!res.headersSent) {
        sendJson(req, res, 500, { success: false, error: 'Internal server error.' });
      } else {
        res.end();
      }
    });
  });

  // Hardened HTTP socket timeouts
  server.keepAliveTimeout = 65000;
  server.headersTimeout = 66000;
  server.requestTimeout = 15000;

  let started = false;

  async function start() {
    if (started) return server;
    started = true;

    await storage.init().catch(() => false);
    erpConnector.startSweeper();

    pullLogFlushTimer = setInterval(() => {
      flushPullLogs().catch(() => {});
    }, 5000);
    if (typeof pullLogFlushTimer.unref === 'function') {
      pullLogFlushTimer.unref();
    }

    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(config.port, config.host, () => {
        server.removeListener('error', reject);
        resolve();
      });
    });

    return server;
  }

  async function stop() {
    started = false;
    erpConnector.stopSweeper();

    if (pullLogFlushTimer) {
      clearInterval(pullLogFlushTimer);
      pullLogFlushTimer = null;
    }

    await flushPullLogs().catch(() => {});

    if (server.listening) {
      await new Promise((resolve) => {
        const forceTimer = setTimeout(() => {
          if (typeof server.closeAllConnections === 'function') {
            server.closeAllConnections();
          }
          resolve();
        }, 5000);
        if (typeof forceTimer.unref === 'function') forceTimer.unref();

        server.close(() => {
          clearTimeout(forceTimer);
          resolve();
        });
        if (typeof server.closeIdleConnections === 'function') {
          server.closeIdleConnections();
        }
      });
    }

    await storage.close().catch(() => {});
  }

  return {
    server,
    storage,
    erpConnector,
    config,
    start,
    stop,
    flushPullLogs,
    issueBrochureToken,
    verifyBrochureToken,
  };
}

if (require.main === module) {
  loadDotEnv(process.cwd());
  const app = createAppServer();

  app
    .start()
    .then(() => {
      const addr = app.server.address();
      const boundPort = typeof addr === 'object' && addr ? addr.port : app.config.port;
      console.log(
        `[${app.config.projectKey}] Unified server listening on http://${app.config.host}:${boundPort} (static: ${app.config.staticDir})`
      );
    })
    .catch((err) => {
      console.error('Failed to start server:', err);
      process.exitCode = 1;
    });

  let shuttingDown = false;
  const shutdown = (signal) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`[${app.config.projectKey}] Received ${signal}, shutting down gracefully...`);
    app
      .stop()
      .then(() => process.exit(0))
      .catch(() => process.exit(1));
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

module.exports = {
  loadDotEnv,
  getClientIp,
  isDirectLoopbackRequest,
  isBlockedStaticPath,
  pickPublicLeadPayload,
  validateProductionSecrets,
  createAppServer,
};
