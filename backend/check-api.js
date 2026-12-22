'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

function loadLocalEnv() {
  const envPath = path.resolve(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (key && process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

async function main() {
  loadLocalEnv();

  const port = process.env.PORT || '3001';
  const baseUrl = (process.env.CHECK_API_BASE_URL || `http://127.0.0.1:${port}`).replace(/\/+$/, '');
  const portalClientId = process.env.PORTAL_CLIENT_ID || '88126002';
  const portalSecret = process.env.PORTAL_HMAC_SECRET || process.env.PORTAL_API_TOKEN || '';

  console.log(`[check:api] Verifying ${baseUrl} ...`);

  // 1. Check /api/health (pass Bearer token if configured so strict prod diagnostics succeed)
  const authHeaders = { Accept: 'application/json' };
  if (process.env.PORTAL_API_TOKEN) {
    authHeaders.Authorization = `Bearer ${process.env.PORTAL_API_TOKEN}`;
  }
  const healthRes = await fetch(`${baseUrl}/api/health`, {
    headers: authHeaders,
  });
  const healthJson = await healthRes.json().catch(() => null);
  console.log(`[check:api] GET /api/health -> HTTP ${healthRes.status}`);
  console.log(JSON.stringify(healthJson, null, 2));

  if (!healthJson || !healthJson.database || healthJson.database.engine !== 'mysql') {
    throw new Error('Unexpected /api/health response: missing MySQL engine metadata.');
  }
  if (!healthJson.database.connected) {
    throw new Error(`MySQL is not connected: ${healthJson.database.lastError || 'unknown error'}`);
  }

  // 2. Check /api/leads (loopback or Bearer auth)
  const leadsRes = await fetch(`${baseUrl}/api/leads?limit=5`, { headers: authHeaders });
  console.log(`[check:api] GET /api/leads -> HTTP ${leadsRes.status} (ETag: ${leadsRes.headers.get('etag') || 'none'})`);
  if (leadsRes.status !== 200) {
    throw new Error(`Expected HTTP 200 from /api/leads, received ${leadsRes.status}`);
  }

  // 3. Check ERP Pull endpoint using HMAC-SHA256 if secret is configured
  if (portalSecret) {
    const currentTime = String(Math.floor(Date.now() / 1000));
    const hash = crypto.createHmac('sha256', portalSecret).update(currentTime).digest('hex');
    const pullUrl = `${baseUrl}/api/v0/get-builder-leads?id=${encodeURIComponent(portalClientId)}&current_time=${currentTime}&hash=${hash}`;
    const pullRes = await fetch(pullUrl, { headers: { Accept: 'application/json' } });
    const pullJson = await pullRes.json().catch(() => null);
    console.log(
      `[check:api] GET /api/v0/get-builder-leads (HMAC-SHA256) -> HTTP ${pullRes.status} (leads: ${
        Array.isArray(pullJson?.data) ? pullJson.data.length : 0
      })`
    );
    if (pullRes.status !== 200) {
      throw new Error(`ERP Pull verification failed with HTTP ${pullRes.status}`);
    }
  } else {
    console.log('[check:api] Skipping HMAC ERP pull check (set PORTAL_API_TOKEN or PORTAL_HMAC_SECRET in .env).');
  }

  console.log('[check:api] All API, MySQL, and ERP checks passed.');
}

main().catch((err) => {
  console.error('[check:api] FAILED:', err.message || err);
  process.exitCode = 1;
});
