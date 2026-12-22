'use strict';

const crypto = require('node:crypto');

const MAX_REPLAY_CACHE = 5000;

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

function parseBoolEnv(val) {
  if (val === undefined || val === null || val === '') return undefined;
  const low = String(val).trim().toLowerCase();
  if (low === 'true' || low === '1' || low === 'yes') return true;
  if (low === 'false' || low === '0' || low === 'no') return false;
  return undefined;
}

/**
 * Constant-time string comparison using SHA-256 digests so secret lengths never leak.
 */
function timingSafeEqualStr(a, b) {
  const strA = String(a ?? '');
  const strB = String(b ?? '');
  if (!strA || !strB) return false;
  const hashA = crypto.createHash('sha256').update(strA).digest();
  const hashB = crypto.createHash('sha256').update(strB).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

/**
 * Validates ERP_API_URL syntax and enforces HTTPS in production unless explicitly opted out.
 */
function validateErpUrl(rawUrl, { isProd = false, allowInsecureHttp = false } = {}) {
  const cleaned = cleanStr(rawUrl, 1024);
  if (!cleaned) return '';
  let parsed;
  try {
    parsed = new URL(cleaned);
  } catch {
    throw new Error('ERP_API_URL must be a valid absolute URL.');
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('ERP_API_URL must use https:// (or http:// in non-production).');
  }
  if (isProd && !allowInsecureHttp && parsed.protocol !== 'https:') {
    throw new Error('ERP_API_URL must use https:// in production to protect API credentials and lead PII.');
  }
  return cleaned;
}

/**
 * Maps a stored/normalized lead record to the configured ERP provider webhook payload.
 */
function mapLeadToErpPayload(lead, projectConfig, provider = 'custom', env = process.env) {
  const normalizedProvider = cleanStr(provider, 32).toLowerCase() || 'custom';
  const projectId = cleanStr(lead.project_id || projectConfig.portalClientId, 64);
  const projectKey = cleanStr(lead.project_key || projectConfig.projectKey, 64);
  const projectName = cleanStr(lead.project_name || projectConfig.projectName, 160);
  const projectLocation = cleanStr(projectConfig.location, 255);
  const notes = cleanStr(lead.notes || (lead.payload_json && lead.payload_json.notes), 500);

  const customPayload = {
    lead_id: lead.lead_id,
    project_key: projectKey,
    project_id: projectId,
    project: projectName,
    project_location: projectLocation,
    inquiry_type: lead.inquiry_type || 'New Booking Inquiry',
    full_name: lead.full_name,
    phone: lead.phone,
    email: lead.email || '',
    min_budget: lead.min_budget || '',
    max_budget: lead.max_budget || '',
    configuration: lead.configuration || projectConfig.defaultConfiguration || '',
    possession_status: lead.possession_status || '',
    locality_preferences: lead.locality_preferences || '',
    min_floor: lead.min_floor || '',
    max_floor: lead.max_floor || '',
    preferred_floor: lead.preferred_floor || '',
    preferred_visit_date: lead.visit_date || '',
    feedback_rating: lead.rating || '',
    notes,
    source_domain: lead.source_domain || '',
    source_page: lead.source_page || '/inquiry',
    submitted_at: lead.created_at,
  };

  switch (normalizedProvider) {
    case 'erpnext':
      return {
        doctype: 'Lead',
        lead_name: lead.full_name,
        mobile_no: lead.phone,
        email_id: lead.email || undefined,
        source: 'Website',
        status: 'Lead',
        custom_lead_id: lead.lead_id,
        custom_project_key: projectKey,
        custom_project_id: projectId,
        custom_project_name: projectName,
        custom_configuration: customPayload.configuration,
        custom_inquiry_type: customPayload.inquiry_type,
        custom_source_page: customPayload.source_page,
        notes: notes || `${customPayload.inquiry_type} — ${projectName}`,
      };

    case 'zoho':
      return {
        data: [
          {
            Last_Name: lead.full_name,
            Phone: lead.phone,
            Email: lead.email || undefined,
            Lead_Source: 'Website',
            Project_Key: projectKey,
            Project_ID: projectId,
            Project_Name: projectName,
            External_Lead_ID: lead.lead_id,
            Configuration: customPayload.configuration,
            Inquiry_Type: customPayload.inquiry_type,
            Description: notes || `Inquiry from ${customPayload.source_page}`,
          },
        ],
      };

    case 'selldo':
      return {
        api_key: cleanStr(env.ERP_API_KEY, 256),
        project_key: projectKey,
        project_id: projectId,
        sell_do: {
          form: {
            lead: {
              name: lead.full_name,
              phone: lead.phone,
              email: lead.email || '',
              project_id: projectId,
            },
            note: {
              content: [
                `Lead ID: ${lead.lead_id}`,
                `Project: ${projectName} (${projectKey})`,
                customPayload.configuration ? `Configuration: ${customPayload.configuration}` : '',
                customPayload.inquiry_type ? `Inquiry: ${customPayload.inquiry_type}` : '',
                notes ? `Notes: ${notes}` : '',
              ]
                .filter(Boolean)
                .join(' | '),
            },
          },
          campaign: {
            srd: cleanStr(env.SELLDO_SRD || projectId, 64),
          },
          analytics: {
            utm_source: 'website',
            page_url: customPayload.source_page,
          },
        },
      };

    case 'leadsquared':
      return [
        { Attribute: 'FirstName', Value: lead.full_name },
        { Attribute: 'Phone', Value: lead.phone },
        ...(lead.email ? [{ Attribute: 'EmailAddress', Value: lead.email }] : []),
        { Attribute: 'Source', Value: 'Website' },
        { Attribute: 'mx_Project_Key', Value: projectKey },
        { Attribute: 'mx_Project_ID', Value: projectId },
        { Attribute: 'mx_Project_Name', Value: projectName },
        { Attribute: 'mx_External_Lead_ID', Value: lead.lead_id },
        { Attribute: 'mx_Configuration', Value: customPayload.configuration },
        { Attribute: 'mx_Inquiry_Type', Value: customPayload.inquiry_type },
        { Attribute: 'Notes', Value: notes || `Source page: ${customPayload.source_page}` },
      ];

    case 'custom':
    default:
      return customPayload;
  }
}

/**
 * Formats a stored lead for ERP Portal Pull responses (Housing.com compatible + canonical fields).
 */
function formatLeadForPortalPull(lead, projectConfig) {
  const projectId = cleanStr(lead.project_id || projectConfig.portalClientId, 64);
  const projectKey = cleanStr(lead.project_key || projectConfig.projectKey, 64);
  const notes = cleanStr(lead.notes || (lead.payload_json && lead.payload_json.notes), 500);

  return {
    lead_id: lead.lead_id,
    project_key: projectKey,
    project_id: projectId,
    project_name: lead.project_name || projectConfig.projectName,
    lead_date: Math.floor(Number(lead.created_at_ms || Date.now()) / 1000),
    created_at: lead.created_at,
    name: lead.full_name,
    full_name: lead.full_name,
    phone: lead.phone,
    phone_digits: lead.phone_digits,
    email: lead.email || '',
    min_budget: lead.min_budget || '',
    max_budget: lead.max_budget || '',
    configuration: lead.configuration || projectConfig.defaultConfiguration || '',
    possession_status: lead.possession_status || '',
    locality_preferences: lead.locality_preferences || '',
    min_floor: lead.min_floor || '',
    max_floor: lead.max_floor || '',
    preferred_floor: lead.preferred_floor || '',
    inquiry_type: lead.inquiry_type || 'New Booking Inquiry',
    visit_date: lead.visit_date || '',
    rating: lead.rating || '',
    notes,
    source_domain: lead.source_domain || '',
    source_page: lead.source_page || '/inquiry',
  };
}

/**
 * Timing-safe ERP Portal Pull authentication verifier.
 * Security hardening:
 *   1. Rejects static secrets in URL query parameters (prevents access-log credential leaks).
 *   2. Enforces non-zero HMAC timestamp expiration (30s..3600s, default 300s).
 *   3. Protects destructive `ack=true` / `delete_after_pull=true` pulls from read-only HMAC replay:
 *      - Read-only Housing.com HMAC (`HMAC-SHA256(secret, current_time)`) is permitted ONLY for non-destructive pulls.
 *      - Destructive HMAC pulls MUST bind `:ack` (`HMAC-SHA256(secret, "${id}:${current_time}:ack")`) AND
 *        pass one-time replay verification, OR authenticate via `Authorization: Bearer` / `X-API-Key` headers.
 */
function verifyPortalAuth({
  headers = {},
  query = {},
  body = {},
  config = {},
  destructiveAck = false,
  replayCache = null,
}) {
  const portalClientId = cleanStr(config.portalClientId, 64);
  const portalToken = cleanStr(config.portalApiToken, 256);
  const masterToken = cleanStr(config.masterApiToken, 256);
  const hmacSecret = cleanStr(config.portalHmacSecret || portalToken, 256);
  const hmacMaxAgeSec = clampInt(config.hmacMaxAgeSeconds, 30, 3600, 300);

  // Reject static tokens passed in URL query strings
  if (query.api_token || query.token || query.secret_key) {
    return {
      ok: false,
      status: 401,
      authMode: 'query_token_forbidden',
      error: 'Static tokens are not allowed in URL query strings. Use Authorization or X-API-Key headers.',
    };
  }

  const incomingId = cleanStr(query.id ?? body.id, 64);
  if (incomingId && portalClientId && !timingSafeEqualStr(incomingId, portalClientId)) {
    return {
      ok: false,
      status: 403,
      authMode: 'id_mismatch',
      error: 'Portal client ID mismatch.',
    };
  }

  // 1. Housing.com HMAC-SHA256 verification
  const currentTimeRaw = cleanStr(query.current_time ?? body.current_time, 32);
  const incomingHash = cleanStr(query.hash ?? body.hash, 128).toLowerCase();

  if (currentTimeRaw && incomingHash) {
    if (!hmacSecret) {
      return { ok: false, status: 401, authMode: 'hmac_unconfigured', error: 'HMAC secret not configured.' };
    }

    if (portalClientId && !incomingId) {
      return { ok: false, status: 400, authMode: 'hmac_missing_id', error: 'Missing required portal id parameter.' };
    }

    const parsedTs = Number(currentTimeRaw);
    if (!Number.isFinite(parsedTs) || parsedTs <= 0) {
      return { ok: false, status: 401, authMode: 'hmac_invalid_time', error: 'Invalid current_time parameter.' };
    }

    const tsSeconds = parsedTs > 1e12 ? Math.floor(parsedTs / 1000) : parsedTs;
    const nowSeconds = Math.floor(Date.now() / 1000);
    if (Math.abs(nowSeconds - tsSeconds) > hmacMaxAgeSec) {
      return { ok: false, status: 401, authMode: 'hmac_expired', error: 'HMAC timestamp expired.' };
    }

    if (destructiveAck) {
      const expectedAck = crypto
        .createHmac('sha256', hmacSecret)
        .update(`${incomingId}:${currentTimeRaw}:ack`)
        .digest('hex')
        .toLowerCase();

      if (!timingSafeEqualStr(incomingHash, expectedAck)) {
        return {
          ok: false,
          status: 403,
          authMode: 'hmac_ack_scope_required',
          error: 'Destructive ack/delete pull requires an ack-scoped HMAC signature or Bearer/X-API-Key header.',
        };
      }

      if (replayCache) {
        const nowMs = Date.now();
        const replayKey = `ack:${incomingId}:${currentTimeRaw}:${incomingHash}`;
        if (replayCache.has(replayKey) && replayCache.get(replayKey) > nowMs) {
          return {
            ok: false,
            status: 401,
            authMode: 'hmac_ack_replay',
            error: 'Destructive HMAC signature has already been used.',
          };
        }
        if (replayCache.size >= MAX_REPLAY_CACHE) {
          for (const [k, exp] of replayCache.entries()) {
            if (exp <= nowMs) replayCache.delete(k);
          }
          if (replayCache.size >= MAX_REPLAY_CACHE) {
            const oldest = replayCache.keys().next().value;
            if (oldest) replayCache.delete(oldest);
          }
        }
        replayCache.set(replayKey, nowMs + hmacMaxAgeSec * 1000);
      }

      return { ok: true, status: 200, authMode: 'hmac-sha256-ack', isMaster: false };
    }

    // Standard Housing.com read-only HMAC-SHA256(secret, current_time) or id:current_time
    const expectedTimeOnly = crypto
      .createHmac('sha256', hmacSecret)
      .update(currentTimeRaw)
      .digest('hex')
      .toLowerCase();

    const expectedWithId = incomingId
      ? crypto
          .createHmac('sha256', hmacSecret)
          .update(`${incomingId}:${currentTimeRaw}`)
          .digest('hex')
          .toLowerCase()
      : '';

    if (
      timingSafeEqualStr(incomingHash, expectedTimeOnly) ||
      (expectedWithId && timingSafeEqualStr(incomingHash, expectedWithId))
    ) {
      return { ok: true, status: 200, authMode: 'hmac-sha256', isMaster: false };
    }

    return { ok: false, status: 401, authMode: 'hmac_invalid', error: 'Invalid HMAC signature.' };
  }

  // 2. Bearer token header
  const authHeader = cleanStr(headers.authorization || headers.Authorization, 512);
  if (authHeader.toLowerCase().startsWith('bearer ')) {
    const token = authHeader.slice(7).trim();
    if (masterToken && timingSafeEqualStr(token, masterToken)) {
      return { ok: true, status: 200, authMode: 'bearer_master', isMaster: true };
    }
    if (portalToken && timingSafeEqualStr(token, portalToken)) {
      return { ok: true, status: 200, authMode: 'bearer', isMaster: false };
    }
    return { ok: false, status: 401, authMode: 'bearer_invalid', error: 'Invalid bearer token.' };
  }

  // 3. X-API-Key header
  const apiKeyHeader = cleanStr(headers['x-api-key'] || headers['X-API-Key'], 512);
  if (apiKeyHeader) {
    if (masterToken && timingSafeEqualStr(apiKeyHeader, masterToken)) {
      return { ok: true, status: 200, authMode: 'api_key_master', isMaster: true };
    }
    if (portalToken && timingSafeEqualStr(apiKeyHeader, portalToken)) {
      return { ok: true, status: 200, authMode: 'api_key', isMaster: false };
    }
    return { ok: false, status: 401, authMode: 'api_key_invalid', error: 'Invalid API key.' };
  }

  // 4. POST JSON body token (never URL query string)
  const bodyToken = cleanStr(body.api_token ?? body.token ?? body.secret_key, 512);
  if (bodyToken) {
    if (masterToken && timingSafeEqualStr(bodyToken, masterToken)) {
      return { ok: true, status: 200, authMode: 'body_master', isMaster: true };
    }
    if (portalToken && timingSafeEqualStr(bodyToken, portalToken)) {
      return { ok: true, status: 200, authMode: 'body_token', isMaster: false };
    }
    return { ok: false, status: 401, authMode: 'body_invalid', error: 'Invalid token.' };
  }

  return { ok: false, status: 401, authMode: 'missing', error: 'Authentication required.' };
}

function createErpConnector({ env = process.env, projectConfig, storage, fetchOverride = null } = {}) {
  const isProd = String(env.NODE_ENV || '').trim().toLowerCase() === 'production';
  const allowInsecureHttp = parseBoolEnv(env.ERP_ALLOW_INSECURE_HTTP) === true;
  const erpUrl = validateErpUrl(env.ERP_API_URL, { isProd, allowInsecureHttp });
  const erpProvider = cleanStr(env.ERP_PROVIDER, 32).toLowerCase() || 'custom';
  const erpAuthType = cleanStr(env.ERP_AUTH_TYPE, 32).toLowerCase() || 'bearer';
  const erpApiKey = cleanStr(env.ERP_API_KEY, 512);
  const erpApiKeyHeader = cleanStr(env.ERP_API_KEY_HEADER, 64) || 'X-API-Key';
  const erpBasicUser = cleanStr(env.ERP_BASIC_USER, 128);
  const erpBasicPass = env.ERP_BASIC_PASS !== undefined ? String(env.ERP_BASIC_PASS) : '';

  // Sync timeout budget stays comfortably inside server.requestTimeout (15s) & Nginx proxy_read_timeout (15s)
  const timeoutMs = clampInt(env.ERP_TIMEOUT_MS, 1000, 12000, 4000);
  const immediateRetries = clampInt(env.ERP_PUSH_RETRIES, 0, 2, 1);
  const pushAsync = parseBoolEnv(env.ERP_PUSH_ASYNC) === true;
  const circuitThreshold = clampInt(env.ERP_CIRCUIT_THRESHOLD, 1, 50, 5);
  const circuitCooldownMs = clampInt(env.ERP_CIRCUIT_COOLDOWN_MS, 5000, 600000, 60000);
  const sweeperIntervalMs = clampInt(env.ERP_SWEEPER_INTERVAL_MS, 5000, 3600000, 60000);
  const sweeperMaxRetries = clampInt(env.ERP_SWEEPER_MAX_RETRIES, 1, 50, 5);

  const circuits = new Map();
  const inFlightLeadIds = new Set();
  const hmacReplayCache = new Map();
  let sweeperTimer = null;
  let sweeperRunning = false;

  function getCircuit(url) {
    if (!circuits.has(url)) {
      circuits.set(url, { failures: 0, openUntil: 0, lastError: null });
    }
    return circuits.get(url);
  }

  function isCircuitOpen(url, nowMs = Date.now()) {
    const c = getCircuit(url);
    if (c.openUntil > nowMs) return true;
    if (c.openUntil > 0 && c.openUntil <= nowMs) {
      c.openUntil = 0;
      c.failures = Math.max(0, circuitThreshold - 1);
    }
    return false;
  }

  function recordCircuitSuccess(url) {
    const c = getCircuit(url);
    c.failures = 0;
    c.openUntil = 0;
    c.lastError = null;
  }

  function recordCircuitFailure(url, reason) {
    const c = getCircuit(url);
    c.failures += 1;
    c.lastError = reason;
    if (c.failures >= circuitThreshold) {
      c.openUntil = Date.now() + circuitCooldownMs;
    }
  }

  function getOpenCircuitCount(nowMs = Date.now()) {
    let count = 0;
    for (const c of circuits.values()) {
      if (c.openUntil > nowMs) count += 1;
    }
    return count;
  }

  function buildAuthHeaders() {
    const headers = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'X-Project-Key': projectConfig.projectKey,
    };

    if (projectConfig.portalClientId) {
      headers['X-Project-Id'] = projectConfig.portalClientId;
    }

    // Sell.Do carries api_key in the JSON body; avoid duplicating it unnecessarily in headers
    if (erpProvider === 'selldo' && erpAuthType === 'api_key') {
      return headers;
    }

    if (erpAuthType === 'bearer' && erpApiKey) {
      headers.Authorization = `Bearer ${erpApiKey}`;
    } else if (erpAuthType === 'api_key' && erpApiKey) {
      headers[erpApiKeyHeader] = erpApiKey;
    } else if (erpAuthType === 'basic') {
      const rawCreds = erpBasicUser ? `${erpBasicUser}:${erpBasicPass}` : erpApiKey;
      if (rawCreds) {
        headers.Authorization = `Basic ${Buffer.from(rawCreds, 'utf8').toString('base64')}`;
      }
    }

    return headers;
  }

  function isConfigured() {
    return Boolean(erpUrl);
  }

  async function pushLead(lead) {
    if (!erpUrl) {
      return { ok: false, skipped: true, reason: 'ERP_API_URL not configured', deleted: false };
    }

    if (inFlightLeadIds.has(lead.lead_id)) {
      return { ok: false, skipped: true, reason: 'already_in_flight', deleted: false };
    }

    if (isCircuitOpen(erpUrl)) {
      if (storage && typeof storage.markLeadErpResult === 'function') {
        await storage.markLeadErpResult(projectConfig.projectKey, lead.lead_id, { ok: false, reason: 'circuit_open' }, lead);
      }
      return { ok: false, skipped: false, reason: 'circuit_open', deleted: false };
    }

    inFlightLeadIds.add(lead.lead_id);
    const fetchFn = fetchOverride || globalThis.fetch;
    const payload = mapLeadToErpPayload(lead, projectConfig, erpProvider, env);
    const headers = {
      ...buildAuthHeaders(),
      'Idempotency-Key': lead.lead_id,
    };

    const maxAttempts = 1 + immediateRetries;
    let lastError = 'Unknown ERP error';
    let lastStatus = 0;

    try {
      for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        try {
          const res = await fetchFn(erpUrl, {
            method: 'POST',
            headers,
            body: JSON.stringify(payload),
            signal: controller.signal,
          });
          lastStatus = res.status;

          if (res.status >= 200 && res.status < 300) {
            recordCircuitSuccess(erpUrl);
            let dbOutcome = { erpStatus: 'deleted_after_sync', deleted: false };
            if (storage && typeof storage.markLeadErpResult === 'function') {
              dbOutcome = await storage.markLeadErpResult(
                projectConfig.projectKey,
                lead.lead_id,
                { ok: true, status: res.status },
                lead
              );
            }
            return {
              ok: true,
              status: res.status,
              attempts: attempt,
              deleted: Boolean(dbOutcome.deleted),
              erpStatus: dbOutcome.erpStatus,
            };
          }

          lastError = `ERP responded with HTTP ${res.status}`;
          if (res.status >= 400 && res.status < 500 && res.status !== 408 && res.status !== 429) {
            break;
          }
        } catch (err) {
          lastError = err && err.name === 'AbortError' ? 'ERP request timed out' : (err && err.message) || 'Network error';
        } finally {
          clearTimeout(timer);
        }

        if (attempt < maxAttempts) {
          await new Promise((r) => setTimeout(r, Math.min(1000, 250 * attempt)));
        }
      }

      recordCircuitFailure(erpUrl, lastError);

      if (storage && typeof storage.markLeadErpResult === 'function') {
        await storage.markLeadErpResult(
          projectConfig.projectKey,
          lead.lead_id,
          { ok: false, status: lastStatus, reason: lastError },
          lead
        );
      }

      return {
        ok: false,
        status: lastStatus,
        reason: lastError,
        deleted: false,
      };
    } finally {
      inFlightLeadIds.delete(lead.lead_id);
    }
  }

  async function runSweeperCycle(nowMs = Date.now()) {
    if (!erpUrl || !storage || sweeperRunning) {
      return { processed: 0, succeeded: 0, deleted: 0, failed: 0, purged: 0 };
    }
    if (isCircuitOpen(erpUrl, nowMs)) {
      return { processed: 0, succeeded: 0, deleted: 0, failed: 0, purged: 0, circuitOpen: true };
    }

    sweeperRunning = true;
    const summary = { processed: 0, succeeded: 0, deleted: 0, failed: 0, purged: 0 };

    try {
      if (typeof storage.purgeSyncedLeads === 'function') {
        const purgeRes = await storage.purgeSyncedLeads(projectConfig.projectKey);
        summary.purged = purgeRes.purged || 0;
      }

      const dueLeads = await storage.getDueRetryLeads(projectConfig.projectKey, {
        maxRetries: sweeperMaxRetries,
        nowMs,
      });

      for (const lead of dueLeads) {
        if (isCircuitOpen(erpUrl)) break;
        if (inFlightLeadIds.has(lead.lead_id)) continue;
        summary.processed += 1;
        const result = await pushLead(lead);
        if (result.ok) {
          summary.succeeded += 1;
          if (result.deleted) summary.deleted += 1;
        } else {
          summary.failed += 1;
        }
      }
    } catch {
      // Resilient: sweeper errors never crash the server
    } finally {
      sweeperRunning = false;
    }

    return summary;
  }

  function startSweeper() {
    if (!erpUrl || sweeperTimer) return;
    sweeperTimer = setInterval(() => {
      runSweeperCycle().catch(() => {});
    }, sweeperIntervalMs);
    if (typeof sweeperTimer.unref === 'function') {
      sweeperTimer.unref();
    }
  }

  function stopSweeper() {
    if (sweeperTimer) {
      clearInterval(sweeperTimer);
      sweeperTimer = null;
    }
  }

  return {
    erpUrl,
    erpProvider,
    erpAuthType,
    pushAsync,
    autoDeleteOnSync: true,
    isConfigured,
    pushLead,
    runSweeperCycle,
    startSweeper,
    stopSweeper,
    getOpenCircuitCount,
    mapLeadToErpPayload: (lead) => mapLeadToErpPayload(lead, projectConfig, erpProvider, env),
    formatLeadForPortalPull: (lead) => formatLeadForPortalPull(lead, projectConfig),
    verifyPortalAuth: (opts) => verifyPortalAuth({ ...opts, replayCache: hmacReplayCache }),
  };
}

module.exports = {
  timingSafeEqualStr,
  validateErpUrl,
  mapLeadToErpPayload,
  formatLeadForPortalPull,
  verifyPortalAuth,
  createErpConnector,
};
