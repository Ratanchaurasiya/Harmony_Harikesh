'use strict';

const fs = require('node:fs');
const crypto = require('node:crypto');
const mysql = require('mysql2/promise');

const TARGET_MYSQL_VERSION = '9.7.4.1 LTS';
const MYSQL_CHARSET = 'UTF8MB4_0900_AI_CI';
const PROJECT_KEY_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;
const NAME_RE = /^[\p{L}][\p{L}\s.'-]{1,119}$/u;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FORMULA_TRIGGER_RE = /^[=+\-@]/;
const LOOPBACK_HOSTS = new Set(['127.0.0.1', 'localhost', '::1']);
const PULL_LOG_KEEP_LIMIT = 500;
const MAX_RECENT_SYNCED_DEDUPE = 5000;
const SCHEMA_MIGRATION_LOCK_NAME = 'realestate_shared_leads_schema_mig';

const REQUIRED_LEADS_CHECK_CONSTRAINTS = [
  {
    name: 'chk_leads_lead_id',
    expr: 'CHAR_LENGTH(TRIM(`lead_id`)) > 0',
  },
  {
    name: 'chk_leads_project_key',
    expr: "`project_key` REGEXP '^[a-z0-9][a-z0-9-]{0,63}$'",
  },
  {
    name: 'chk_leads_full_name',
    expr: 'CHAR_LENGTH(TRIM(`full_name`)) >= 2',
  },
  {
    name: 'chk_leads_phone',
    expr: 'CHAR_LENGTH(TRIM(`phone`)) >= 10',
  },
  {
    name: 'chk_leads_phone_digits',
    expr: "`phone_digits` REGEXP '^[0-9]{10,15}$'",
  },
  {
    name: 'chk_leads_email',
    expr: "`email` = '' OR `email` REGEXP '^[^[:space:]@]+@[^[:space:]@]+\\\\.[^[:space:]@]+$'",
  },
  {
    name: 'chk_leads_erp_status',
    expr: "`erp_status` IN ('pending', 'failed')",
  },
  {
    name: 'chk_leads_created_at_ms',
    expr: '`created_at_ms` > 0',
  },
  {
    name: 'chk_leads_source_page',
    expr: "`source_page` = '' OR LEFT(`source_page`, 1) = '/'",
  },
];

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS \`projects\` (
    \`project_key\` VARCHAR(64) NOT NULL,
    \`project_name\` VARCHAR(160) NOT NULL,
    \`lead_prefix\` VARCHAR(12) NOT NULL DEFAULT 'LD',
    \`city\` VARCHAR(80) NOT NULL DEFAULT 'Ahmedabad',
    \`location\` VARCHAR(255) NOT NULL DEFAULT '',
    \`default_configuration\` VARCHAR(160) NOT NULL DEFAULT '',
    \`portal_client_id\` VARCHAR(64) NOT NULL DEFAULT '',
    \`created_at\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    \`updated_at\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (\`project_key\`),
    INDEX \`idx_projects_client_id\` (\`portal_client_id\`),
    CONSTRAINT \`chk_projects_key\` CHECK (\`project_key\` REGEXP '^[a-z0-9][a-z0-9-]{0,63}$'),
    CONSTRAINT \`chk_projects_name\` CHECK (CHAR_LENGTH(TRIM(\`project_name\`)) > 0)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`,

  `CREATE TABLE IF NOT EXISTS \`leads\` (
    \`id\` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    \`lead_id\` VARCHAR(40) NOT NULL,
    \`project_key\` VARCHAR(64) NOT NULL,
    \`project_id\` VARCHAR(64) NOT NULL DEFAULT '',
    \`project_name\` VARCHAR(160) NOT NULL,
    \`full_name\` VARCHAR(120) NOT NULL,
    \`phone\` VARCHAR(32) NOT NULL,
    \`phone_digits\` VARCHAR(20) NOT NULL,
    \`email\` VARCHAR(160) NOT NULL DEFAULT '',
    \`min_budget\` VARCHAR(32) NOT NULL DEFAULT '',
    \`max_budget\` VARCHAR(32) NOT NULL DEFAULT '',
    \`configuration\` VARCHAR(160) NOT NULL DEFAULT '',
    \`possession_status\` VARCHAR(80) NOT NULL DEFAULT '',
    \`locality_preferences\` VARCHAR(160) NOT NULL DEFAULT '',
    \`min_floor\` VARCHAR(16) NOT NULL DEFAULT '',
    \`max_floor\` VARCHAR(16) NOT NULL DEFAULT '',
    \`preferred_floor\` VARCHAR(80) NOT NULL DEFAULT '',
    \`inquiry_type\` VARCHAR(100) NOT NULL DEFAULT 'New Booking Inquiry',
    \`visit_date\` VARCHAR(32) NOT NULL DEFAULT '',
    \`rating\` VARCHAR(80) NOT NULL DEFAULT '',
    \`source_domain\` VARCHAR(200) NOT NULL DEFAULT '',
    \`source_page\` VARCHAR(160) NOT NULL DEFAULT '/inquiry',
    \`created_at\` VARCHAR(32) NOT NULL,
    \`created_at_ms\` BIGINT NOT NULL,
    \`erp_status\` VARCHAR(24) NOT NULL DEFAULT 'pending',
    \`erp_retry_count\` INT UNSIGNED NOT NULL DEFAULT 0,
    \`last_erp_attempt_at\` VARCHAR(32) NULL,
    \`last_pulled_at\` VARCHAR(32) NULL,
    \`payload_json\` JSON NOT NULL,
    PRIMARY KEY (\`id\`),
    UNIQUE KEY \`uk_leads_lead_id\` (\`lead_id\`),
    UNIQUE KEY \`uk_leads_project_phone\` (\`project_key\`, \`phone_digits\`),
    INDEX \`idx_leads_proj_time\` (\`project_key\`, \`created_at_ms\` DESC, \`id\` DESC),
    INDEX \`idx_leads_created\` (\`created_at_ms\` DESC, \`id\` DESC),
    INDEX \`idx_leads_dedupe\` (\`project_key\`, \`phone_digits\`, \`source_page\`(120), \`created_at_ms\` DESC),
    INDEX \`idx_leads_retry\` (\`project_key\`, \`erp_status\`, \`erp_retry_count\`, \`created_at_ms\` DESC),
    ${REQUIRED_LEADS_CHECK_CONSTRAINTS.map((c) => `CONSTRAINT \`${c.name}\` CHECK (${c.expr})`).join(',\n    ')}
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`,

  `CREATE TABLE IF NOT EXISTS \`pull_logs\` (
    \`id\` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    \`timestamp\` VARCHAR(32) NOT NULL,
    \`project_key\` VARCHAR(64) NULL,
    \`status\` SMALLINT UNSIGNED NOT NULL,
    \`endpoint\` VARCHAR(160) NOT NULL DEFAULT '',
    \`method\` VARCHAR(10) NOT NULL DEFAULT 'GET',
    \`auth_mode\` VARCHAR(40) NOT NULL DEFAULT '',
    \`leads_returned\` INT UNSIGNED NOT NULL DEFAULT 0,
    \`client_ip\` VARCHAR(64) NOT NULL DEFAULT '',
    \`payload_json\` JSON NOT NULL,
    PRIMARY KEY (\`id\`),
    INDEX \`idx_pull_logs_proj_time\` (\`project_key\`, \`id\` DESC)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`,
];

function clampInt(val, min, max, fallback) {
  const n = Number.parseInt(String(val ?? ''), 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function cleanStr(val, maxLen = 255) {
  if (val === null || val === undefined) return '';
  if (typeof val === 'object') return '';
  const s = String(val).replace(/[\u0000-\u001f\u007f]/g, ' ').trim();
  return s.length > maxLen ? s.slice(0, maxLen) : s;
}

/**
 * Neutralizes spreadsheet/CSV formula injection prefixes (=, +, -, @) in free-text fields
 * destined for downstream ERPs and CSV/Excel exports.
 */
function cleanSafeText(val, maxLen = 255) {
  const s = cleanStr(val, maxLen);
  if (!s) return '';
  if (FORMULA_TRIGGER_RE.test(s)) {
    const prefixed = `'${s}`;
    return prefixed.length > maxLen ? prefixed.slice(0, maxLen) : prefixed;
  }
  return s;
}

/**
 * Normalizes phone numbers into canonical digits for deduplication and DB validation.
 * Indian numbers (+91 XXXXXXXXXX, 91XXXXXXXXXX, 0XXXXXXXXXX) normalize to 10 digits.
 */
function normalizePhoneDigits(rawPhone) {
  const digits = String(rawPhone ?? '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}

function normalizeSourcePage(rawPage) {
  const s = cleanStr(rawPage, 160);
  if (!s) return '/inquiry';
  // Reject protocol-relative or full URLs disguised as sourcePage
  if (s.startsWith('//') || /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(s)) {
    return '/inquiry';
  }
  return s.startsWith('/') ? s : `/${s}`;
}

function parseNumericValue(raw) {
  const s = cleanStr(raw, 40);
  if (!s) return null;
  const cleaned = s.replace(/,/g, '');
  if (!/^-?\d+(?:\.\d+)?$/.test(cleaned)) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

function parsePayloadJson(value) {
  if (value === null || value === undefined) return {};
  if (typeof value === 'object') return value;
  if (typeof value === 'string') {
    try {
      return JSON.parse(value);
    } catch {
      return {};
    }
  }
  return {};
}

function generateLeadId(prefix = 'HH') {
  const safePrefix = cleanStr(prefix, 8).toUpperCase().replace(/[^A-Z0-9]/g, '') || 'LD';
  const ts = Date.now().toString(36).toUpperCase();
  const rand = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `${safePrefix}-${ts}-${rand}`;
}

/**
 * Validates and normalizes an incoming lead payload before DB insertion.
 * By default (`allowInternalOverrides = false`), ALL server-controlled fields
 * (lead_id, project_id, project_name, created_at*, source_domain, erp_*) are
 * strictly derived server-side to prevent Mass Assignment vulnerabilities.
 */
function validateAndNormalizeLead(input, projectConfig, { allowInternalOverrides = false } = {}) {
  const errors = [];
  const src = input && typeof input === 'object' ? input : {};
  const projectKey = cleanStr(projectConfig.projectKey, 64).toLowerCase();
  const fullName = cleanStr(src.fullName ?? src.full_name ?? src.name, 120);
  const rawPhone = cleanStr(src.phone ?? src.mobile, 32);
  const rawDigits = rawPhone.replace(/\D/g, '');
  const phoneDigits = normalizePhoneDigits(rawPhone);
  const email = cleanStr(src.email, 160).toLowerCase();

  if (!PROJECT_KEY_RE.test(projectKey)) {
    errors.push('Project key format is invalid.');
  }

  if (!fullName || fullName.length < 2 || !NAME_RE.test(fullName)) {
    errors.push('Full name must be at least 2 valid name characters.');
  }

  if (
    rawPhone.length < 10 ||
    rawDigits.length < 10 ||
    rawDigits.length > 15 ||
    phoneDigits.length < 10 ||
    phoneDigits.length > 15
  ) {
    errors.push('Phone number must contain between 10 and 15 digits.');
  }

  if (email && !EMAIL_RE.test(email)) {
    errors.push('Email address format is invalid.');
  }

  const minBudget = cleanSafeText(src.minBudget ?? src.min_budget, 32);
  const maxBudget = cleanSafeText(src.maxBudget ?? src.max_budget, 32);
  const minBudgetNum = parseNumericValue(minBudget);
  const maxBudgetNum = parseNumericValue(maxBudget);
  if (minBudgetNum !== null && maxBudgetNum !== null && minBudgetNum > maxBudgetNum) {
    errors.push('Minimum budget cannot exceed maximum budget.');
  }

  const minFloor = cleanSafeText(src.minFloor ?? src.min_floor, 16);
  const maxFloor = cleanSafeText(src.maxFloor ?? src.max_floor, 16);
  const minFloorNum = parseNumericValue(minFloor);
  const maxFloorNum = parseNumericValue(maxFloor);
  if (minFloorNum !== null && maxFloorNum !== null && minFloorNum > maxFloorNum) {
    errors.push('Minimum floor cannot exceed maximum floor.');
  }

  let erpStatus = 'pending';
  if (allowInternalOverrides) {
    const rawStatus = cleanStr(src.erpStatus ?? src.erp_status, 24).toLowerCase() || 'pending';
    if (rawStatus !== 'pending' && rawStatus !== 'failed') {
      errors.push('Incoming lead status must be pending or failed.');
    } else {
      erpStatus = rawStatus;
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  const serverNowMs = Date.now();
  const createdAtMs =
    allowInternalOverrides && Number.isFinite(Number(src.createdAtMs ?? src.created_at_ms)) && Number(src.createdAtMs ?? src.created_at_ms) > 0
      ? Number(src.createdAtMs ?? src.created_at_ms)
      : serverNowMs;
  const createdAt =
    allowInternalOverrides && cleanStr(src.createdAt ?? src.created_at, 32)
      ? cleanStr(src.createdAt ?? src.created_at, 32)
      : new Date(createdAtMs).toISOString();
  const leadId =
    allowInternalOverrides && cleanStr(src.leadId ?? src.lead_id, 40)
      ? cleanStr(src.leadId ?? src.lead_id, 40)
      : generateLeadId(projectConfig.leadPrefix);

  const trustedSourceDomain = cleanStr(
    projectConfig.sourceDomain || (allowInternalOverrides ? src.sourceDomain ?? src.source_domain : ''),
    200
  );

  const normalized = {
    lead_id: leadId,
    project_key: projectKey,
    project_id: cleanStr(projectConfig.portalClientId, 64),
    project_name: cleanStr(projectConfig.projectName, 160),
    full_name: fullName,
    phone: rawPhone,
    phone_digits: phoneDigits,
    email,
    min_budget: minBudget,
    max_budget: maxBudget,
    configuration: cleanSafeText(src.configuration ?? projectConfig.defaultConfiguration, 160),
    possession_status: cleanSafeText(src.possessionStatus ?? src.possession_status, 80),
    locality_preferences: cleanSafeText(src.localityPreferences ?? src.locality_preferences, 160),
    min_floor: minFloor,
    max_floor: maxFloor,
    preferred_floor: cleanSafeText(src.preferredFloor ?? src.preferred_floor, 80),
    inquiry_type: cleanSafeText(src.inquiryType ?? src.inquiry_type, 100) || 'New Booking Inquiry',
    visit_date: cleanSafeText(src.visitDate ?? src.visit_date, 32),
    rating: cleanSafeText(src.rating, 80),
    source_domain: trustedSourceDomain,
    source_page: normalizeSourcePage(src.sourcePage ?? src.source_page),
    notes: cleanSafeText(src.notes ?? src.message, 500),
    created_at: createdAt,
    created_at_ms: createdAtMs,
    erp_status: erpStatus,
    erp_retry_count: allowInternalOverrides ? clampInt(src.erpRetryCount ?? src.erp_retry_count, 0, 1000, 0) : 0,
    last_erp_attempt_at: allowInternalOverrides
      ? cleanStr(src.lastErpAttemptAt ?? src.last_erp_attempt_at, 32) || null
      : null,
    last_pulled_at: allowInternalOverrides
      ? cleanStr(src.lastPulledAt ?? src.last_pulled_at, 32) || null
      : null,
  };

  normalized.payload_json = {
    ...normalized,
    project_city: cleanStr(projectConfig.city, 80) || 'Ahmedabad',
    project_location: cleanStr(projectConfig.location, 255) || '',
  };

  return { valid: true, errors: [], record: normalized };
}

function hydrateLeadRow(row) {
  if (!row) return null;
  const payload = parsePayloadJson(row.payload_json);
  return {
    id: row.id !== undefined ? Number(row.id) : undefined,
    lead_id: row.lead_id,
    project_key: row.project_key,
    project_id: row.project_id || '',
    project_name: row.project_name || '',
    full_name: row.full_name || '',
    phone: row.phone || '',
    phone_digits: row.phone_digits || '',
    email: row.email || '',
    min_budget: row.min_budget || '',
    max_budget: row.max_budget || '',
    configuration: row.configuration || '',
    possession_status: row.possession_status || '',
    locality_preferences: row.locality_preferences || '',
    min_floor: row.min_floor || '',
    max_floor: row.max_floor || '',
    preferred_floor: row.preferred_floor || '',
    inquiry_type: row.inquiry_type || 'New Booking Inquiry',
    visit_date: row.visit_date || '',
    rating: row.rating || '',
    source_domain: row.source_domain || '',
    source_page: row.source_page || '/inquiry',
    notes: cleanStr(payload.notes || payload.message, 500),
    created_at: row.created_at,
    created_at_ms: Number(row.created_at_ms || 0),
    erp_status: row.erp_status || 'pending',
    erp_retry_count: Number(row.erp_retry_count || 0),
    last_erp_attempt_at: row.last_erp_attempt_at || null,
    last_pulled_at: row.last_pulled_at || null,
    payload_json: payload,
  };
}

function parseBoolEnv(val) {
  if (val === undefined || val === null || val === '') return undefined;
  const low = String(val).trim().toLowerCase();
  if (low === 'true' || low === '1' || low === 'yes') return true;
  if (low === 'false' || low === '0' || low === 'no') return false;
  return undefined;
}

function buildMysqlConnectionConfig(env, projectConfig) {
  const connectionLimit = clampInt(env.MYSQL_POOL_LIMIT, 2, 50, 10);
  const maxIdle = Math.min(5, connectionLimit);
  const connectTimeout = clampInt(env.MYSQL_CONNECT_TIMEOUT_MS, 1000, 60000, 10000);

  let host = cleanStr(env.MYSQL_HOST, 255) || '127.0.0.1';
  let port = clampInt(env.MYSQL_PORT, 1, 65535, 3306);
  let user = cleanStr(env.MYSQL_USER, 128) || 'root';
  let password = env.MYSQL_PASSWORD !== undefined ? String(env.MYSQL_PASSWORD) : '';
  let database = cleanStr(env.MYSQL_DATABASE, 128) || 'realestate_leads';

  const rawUrl = cleanStr(env.MYSQL_URL || env.DATABASE_URL, 1024);
  if (rawUrl) {
    try {
      const parsed = new URL(rawUrl);
      if (parsed.hostname) host = parsed.hostname;
      if (parsed.port) port = clampInt(parsed.port, 1, 65535, 3306);
      if (parsed.username) user = decodeURIComponent(parsed.username);
      if (parsed.password) password = decodeURIComponent(parsed.password);
      const dbPath = parsed.pathname.replace(/^\/+/, '');
      if (dbPath) database = decodeURIComponent(dbPath);
    } catch {
      // Fall back to discrete MYSQL_* variables if URL parsing fails
    }
  }

  const options = {
    host,
    port,
    user,
    password,
    database,
    connectionLimit,
    maxIdle,
    idleTimeout: 60000,
    waitForConnections: true,
    queueLimit: 100,
    connectTimeout,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000,
    gracefulEnd: true,
    timezone: 'Z',
    supportBigNumbers: true,
    charset: MYSQL_CHARSET,
    connectAttributes: {
      program_name: 'merged-realestate-webapp',
      app_project_key: projectConfig.projectKey,
    },
  };

  // MySQL 9.x caching_sha2_password authentication handling
  const useSsl = parseBoolEnv(env.MYSQL_SSL) === true;
  const serverPublicKeyPath = cleanStr(env.MYSQL_SERVER_PUBLIC_KEY_PATH, 512);
  const explicitAllowPkr = parseBoolEnv(env.MYSQL_ALLOW_PUBLIC_KEY_RETRIEVAL);

  if (useSsl) {
    const sslConfig = {
      minVersion: 'TLSv1.2',
      rejectUnauthorized: parseBoolEnv(env.MYSQL_SSL_REJECT_UNAUTHORIZED) !== false,
    };
    const caValue = cleanStr(env.MYSQL_SSL_CA, 4096);
    if (caValue) {
      if (caValue.includes('BEGIN CERTIFICATE')) {
        sslConfig.ca = caValue;
      } else if (fs.existsSync(caValue)) {
        sslConfig.ca = fs.readFileSync(caValue, 'utf8');
      }
    }
    options.ssl = sslConfig;
  } else if (serverPublicKeyPath && fs.existsSync(serverPublicKeyPath)) {
    options.serverPublicKey = fs.readFileSync(serverPublicKeyPath, 'utf8');
  } else if (explicitAllowPkr !== undefined) {
    options.allowPublicKeyRetrieval = explicitAllowPkr;
  } else if (LOOPBACK_HOSTS.has(host.toLowerCase())) {
    options.allowPublicKeyRetrieval = true;
  }

  return {
    options,
    meta: {
      host,
      port,
      database,
      poolLimit: connectionLimit,
    },
  };
}

function createMysqlStorage({ env = process.env, projectConfig, poolOverride = null } = {}) {
  if (!projectConfig || !projectConfig.projectKey) {
    throw new Error('createMysqlStorage requires projectConfig.projectKey');
  }

  const autoMigrate = parseBoolEnv(env.MYSQL_AUTO_MIGRATE_SCHEMA) !== false;
  const dedupeWindowMs = clampInt(env.LEAD_DEDUPE_WINDOW_MS, 1000, 86400000, 15000);
  const { options: poolOptions, meta: connectionMeta } = buildMysqlConnectionConfig(env, projectConfig);

  let pool = poolOverride || null;
  let connected = false;
  let initializedSchema = false;
  let serverVersion = null;
  let lastError = null;
  let syncedAndDeletedCount = 0;

  // Bounded short-lived deduplication guard for leads just pushed to ERP and auto-deleted
  const recentSyncedDedupe = new Map();

  function pruneRecentSyncedDedupe(nowMs = Date.now()) {
    for (const [key, entry] of recentSyncedDedupe.entries()) {
      if (entry.expiresAt <= nowMs) {
        recentSyncedDedupe.delete(key);
      }
    }
  }

  function recordRecentSyncedLead(projectKey, phoneDigits, leadSnapshot) {
    const nowMs = Date.now();
    if (recentSyncedDedupe.size >= MAX_RECENT_SYNCED_DEDUPE) {
      pruneRecentSyncedDedupe(nowMs);
      while (recentSyncedDedupe.size >= MAX_RECENT_SYNCED_DEDUPE) {
        const oldestKey = recentSyncedDedupe.keys().next().value;
        if (!oldestKey) break;
        recentSyncedDedupe.delete(oldestKey);
      }
    }
    const key = `${projectKey}:${phoneDigits}`;
    recentSyncedDedupe.delete(key); // Refresh insertion order for LRU eviction
    recentSyncedDedupe.set(key, {
      lead: leadSnapshot,
      syncedAt: new Date(nowMs).toISOString(),
      expiresAt: nowMs + dedupeWindowMs,
    });
  }

  function findRecentSyncedLead(projectKey, phoneDigits) {
    const nowMs = Date.now();
    const key = `${projectKey}:${phoneDigits}`;
    const entry = recentSyncedDedupe.get(key);
    if (!entry) return null;
    if (entry.expiresAt <= nowMs) {
      recentSyncedDedupe.delete(key);
      return null;
    }
    return entry.lead;
  }

  function getOrCreatePool() {
    if (!pool) {
      pool = mysql.createPool(poolOptions);
    }
    return pool;
  }

  function isIdempotentDdlError(err) {
    if (!err) return false;
    return (
      err.code === 'ER_DUP_KEYNAME' ||
      err.errno === 1061 ||
      err.code === 'ER_CHECK_CONSTRAINT_DUP_NAME' ||
      err.errno === 3822 ||
      err.code === 'ER_CANT_DROP_FIELD_OR_KEY' ||
      err.errno === 1091
    );
  }

  /**
   * Idempotently upgrades an existing `leads` table under a MySQL advisory lock
   * so multiple web apps booting concurrently against the shared DB never race:
   *   1. Purges any legacy previously-synced rows (`erp_status NOT IN ('pending', 'failed')`)
   *   2. Sanitizes/purges corrupt legacy rows that would violate new CHECK constraints
   *   3. Deduplicates legacy `(project_key, phone_digits)` rows (keeping newest `id`)
   *   4. Adds `UNIQUE KEY uk_leads_project_phone (project_key, phone_digits)` if absent
   *   5. Adds/updates all 9 `chk_leads_*` validation CHECK constraints
   */
  async function migrateExistingLeadsSchema(activePool = getOrCreatePool()) {
    const report = {
      purgedSyncedRows: 0,
      sanitizedLegacyRows: 0,
      deduplicatedLegacyRows: 0,
      addedUniquePhoneIndex: false,
      addedCheckConstraints: [],
      updatedCheckConstraints: [],
    };

    const conn = typeof activePool.getConnection === 'function' ? await activePool.getConnection() : null;
    const runner = conn || activePool;
    let acquiredLock = false;

    try {
      try {
        const [lockRows] = await runner.query(
          `SELECT GET_LOCK(?, 30) AS locked`,
          [SCHEMA_MIGRATION_LOCK_NAME]
        );
        acquiredLock = Number((lockRows && lockRows[0] && lockRows[0].locked) || 0) === 1;
      } catch {
        // Proceed gracefully if mock pool or restricted user does not support GET_LOCK
      }

      // 1. Delete any legacy synced/pushed leads so they can never be re-pushed
      const [purgeRes] = await runner.query(
        `DELETE FROM \`leads\` WHERE \`erp_status\` NOT IN ('pending', 'failed')`
      );
      report.purgedSyncedRows = Number((purgeRes && purgeRes.affectedRows) || 0);
      syncedAndDeletedCount += report.purgedSyncedRows;

      // 2. Clean invalid legacy rows that would block adding CHECK constraints
      const [cleanInvalidRes] = await runner.query(
        `DELETE FROM \`leads\`
         WHERE CHAR_LENGTH(TRIM(\`lead_id\`)) = 0
            OR NOT (\`project_key\` REGEXP '^[a-z0-9][a-z0-9-]{0,63}$')
            OR CHAR_LENGTH(TRIM(\`full_name\`)) < 2
            OR CHAR_LENGTH(TRIM(\`phone\`)) < 10
            OR NOT (\`phone_digits\` REGEXP '^[0-9]{10,15}$')
            OR \`created_at_ms\` <= 0`
      );
      report.sanitizedLegacyRows += Number((cleanInvalidRes && cleanInvalidRes.affectedRows) || 0);

      // Normalize recoverable legacy email / source_page values before adding CHECK constraints
      await runner.query(
        `UPDATE \`leads\`
         SET \`email\` = ''
         WHERE \`email\` <> '' AND NOT (\`email\` REGEXP '^[^[:space:]@]+@[^[:space:]@]+\\\\.[^[:space:]@]+$')`
      );
      await runner.query(
        `UPDATE \`leads\`
         SET \`source_page\` = '/inquiry'
         WHERE \`source_page\` <> '' AND LEFT(\`source_page\`, 1) <> '/'`
      );

      // 3. Ensure UNIQUE KEY uk_leads_project_phone exists
      const [idxRows] = await runner.query(
        `SELECT COUNT(*) AS cnt
         FROM INFORMATION_SCHEMA.STATISTICS
         WHERE TABLE_SCHEMA = DATABASE()
           AND TABLE_NAME = 'leads'
           AND INDEX_NAME = 'uk_leads_project_phone'`
      );
      const hasUniquePhoneIdx = Number((idxRows && idxRows[0] && idxRows[0].cnt) || 0) > 0;

      if (!hasUniquePhoneIdx) {
        const [dedupeRes] = await runner.query(
          `DELETE l1 FROM \`leads\` l1
           INNER JOIN \`leads\` l2
             ON l1.\`project_key\` = l2.\`project_key\`
            AND l1.\`phone_digits\` = l2.\`phone_digits\`
            AND l1.\`id\` < l2.\`id\``
        );
        report.deduplicatedLegacyRows = Number((dedupeRes && dedupeRes.affectedRows) || 0);

        try {
          await runner.query(
            `ALTER TABLE \`leads\`
             ADD UNIQUE KEY \`uk_leads_project_phone\` (\`project_key\`, \`phone_digits\`)`
          );
          report.addedUniquePhoneIndex = true;
        } catch (err) {
          if (!isIdempotentDdlError(err)) throw err;
        }
      }

      // 4. Ensure all 9 CHECK constraints exist and chk_leads_erp_status forbids synced rows
      const [checkRows] = await runner.query(
        `SELECT tc.CONSTRAINT_NAME AS constraint_name, cc.CHECK_CLAUSE AS check_clause
         FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS tc
         INNER JOIN INFORMATION_SCHEMA.CHECK_CONSTRAINTS cc
           ON tc.CONSTRAINT_SCHEMA = cc.CONSTRAINT_SCHEMA
          AND tc.CONSTRAINT_NAME = cc.CONSTRAINT_NAME
         WHERE tc.TABLE_SCHEMA = DATABASE()
           AND tc.TABLE_NAME = 'leads'
           AND tc.CONSTRAINT_TYPE = 'CHECK'`
      );

      const existingChecks = new Map();
      for (const r of checkRows || []) {
        const name = r.constraint_name || r.CONSTRAINT_NAME;
        const clause = String(r.check_clause || r.CHECK_CLAUSE || '');
        if (name) existingChecks.set(name, clause);
      }

      for (const check of REQUIRED_LEADS_CHECK_CONSTRAINTS) {
        if (!existingChecks.has(check.name)) {
          try {
            await runner.query(
              `ALTER TABLE \`leads\` ADD CONSTRAINT \`${check.name}\` CHECK (${check.expr})`
            );
            report.addedCheckConstraints.push(check.name);
          } catch (err) {
            if (!isIdempotentDdlError(err)) throw err;
          }
        } else if (check.name === 'chk_leads_erp_status') {
          const clause = existingChecks.get(check.name).toLowerCase();
          if (clause.includes('pushed') || clause.includes('synced')) {
            try {
              await runner.query(`ALTER TABLE \`leads\` DROP CHECK \`${check.name}\``);
            } catch (err) {
              if (!isIdempotentDdlError(err)) throw err;
            }
            try {
              await runner.query(
                `ALTER TABLE \`leads\` ADD CONSTRAINT \`${check.name}\` CHECK (${check.expr})`
              );
              report.updatedCheckConstraints.push(check.name);
            } catch (err) {
              if (!isIdempotentDdlError(err)) throw err;
            }
          }
        }
      }

      return report;
    } finally {
      if (acquiredLock) {
        await runner.query(`SELECT RELEASE_LOCK(?)`, [SCHEMA_MIGRATION_LOCK_NAME]).catch(() => {});
      }
      if (conn && typeof conn.release === 'function') {
        conn.release();
      }
    }
  }

  async function init() {
    try {
      const activePool = getOrCreatePool();
      const [verRows] = await activePool.query('SELECT VERSION() AS version');
      serverVersion = verRows && verRows[0] && verRows[0].version ? String(verRows[0].version) : null;

      if (autoMigrate && !initializedSchema) {
        for (const stmt of SCHEMA_STATEMENTS) {
          await activePool.query(stmt);
        }
        await migrateExistingLeadsSchema(activePool);
        initializedSchema = true;
      }

      await activePool.query(
        `INSERT INTO \`projects\` (
          \`project_key\`, \`project_name\`, \`lead_prefix\`, \`city\`,
          \`location\`, \`default_configuration\`, \`portal_client_id\`
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          \`project_name\` = VALUES(\`project_name\`),
          \`lead_prefix\` = VALUES(\`lead_prefix\`),
          \`city\` = VALUES(\`city\`),
          \`location\` = VALUES(\`location\`),
          \`default_configuration\` = VALUES(\`default_configuration\`),
          \`portal_client_id\` = VALUES(\`portal_client_id\`)`,
        [
          projectConfig.projectKey,
          projectConfig.projectName,
          projectConfig.leadPrefix || 'HH',
          projectConfig.city || 'Ahmedabad',
          projectConfig.location || '',
          projectConfig.defaultConfiguration || '',
          projectConfig.portalClientId || '',
        ]
      );

      connected = true;
      lastError = null;
      return true;
    } catch (err) {
      connected = false;
      lastError = err && err.message ? err.message : 'MySQL connection failed';
      return false;
    }
  }

  async function ensureConnected() {
    if (connected && pool) {
      try {
        await pool.query('SELECT 1 AS ok');
        return true;
      } catch (err) {
        connected = false;
        lastError = err && err.message ? err.message : 'MySQL ping failed';
      }
    }
    return init();
  }

  async function querySafe(sql, params = []) {
    const ok = await ensureConnected();
    if (!ok) {
      const error = new Error(lastError || 'MySQL database is unavailable');
      error.code = 'DB_UNAVAILABLE';
      throw error;
    }
    try {
      return await pool.query(sql, params);
    } catch (err) {
      if (
        err &&
        ['ECONNREFUSED', 'PROTOCOL_CONNECTION_LOST', 'ETIMEDOUT', 'ECONNRESET', 'ER_SERVER_SHUTDOWN'].includes(
          err.code
        )
      ) {
        connected = false;
        lastError = err.message;
      }
      throw err;
    }
  }

  async function saveLeadInternal(input, { allowInternalOverrides = false } = {}) {
    const validation = validateAndNormalizeLead(input, projectConfig, { allowInternalOverrides });
    if (!validation.valid) {
      const err = new Error(validation.errors.join(' '));
      err.code = 'VALIDATION_ERROR';
      err.validationErrors = validation.errors;
      throw err;
    }

    const record = validation.record;

    // 1. Guard against rapid re-submit of a lead just pushed to ERP & auto-deleted (uses real server clock)
    const recentlySynced = findRecentSyncedLead(record.project_key, record.phone_digits);
    if (recentlySynced) {
      return {
        lead: recentlySynced,
        deduplicated: true,
        alreadySynced: true,
      };
    }

    const ok = await ensureConnected();
    if (!ok) {
      const error = new Error(lastError || 'MySQL database is unavailable');
      error.code = 'DB_UNAVAILABLE';
      throw error;
    }

    const attemptInsert = async (leadRecord) => {
      const conn = typeof pool.getConnection === 'function' ? await pool.getConnection() : null;
      const runner = conn || pool;
      const hasTx = Boolean(conn && typeof conn.beginTransaction === 'function');

      try {
        if (hasTx) await conn.beginTransaction();

        const [existingRows] = await runner.query(
          `SELECT * FROM \`leads\`
           WHERE \`project_key\` = ? AND \`phone_digits\` = ?
           ORDER BY \`created_at_ms\` DESC, \`id\` DESC
           LIMIT 1`,
          [leadRecord.project_key, leadRecord.phone_digits]
        );

        if (existingRows && existingRows.length > 0) {
          if (hasTx) await conn.commit();
          return {
            lead: hydrateLeadRow(existingRows[0]),
            deduplicated: true,
            alreadySynced: false,
          };
        }

        const [insertResult] = await runner.query(
          `INSERT INTO \`leads\` (
            \`lead_id\`, \`project_key\`, \`project_id\`, \`project_name\`,
            \`full_name\`, \`phone\`, \`phone_digits\`, \`email\`,
            \`min_budget\`, \`max_budget\`, \`configuration\`, \`possession_status\`,
            \`locality_preferences\`, \`min_floor\`, \`max_floor\`, \`preferred_floor\`,
            \`inquiry_type\`, \`visit_date\`, \`rating\`,
            \`source_domain\`, \`source_page\`, \`created_at\`, \`created_at_ms\`,
            \`erp_status\`, \`erp_retry_count\`, \`last_erp_attempt_at\`, \`last_pulled_at\`,
            \`payload_json\`
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            leadRecord.lead_id,
            leadRecord.project_key,
            leadRecord.project_id,
            leadRecord.project_name,
            leadRecord.full_name,
            leadRecord.phone,
            leadRecord.phone_digits,
            leadRecord.email,
            leadRecord.min_budget,
            leadRecord.max_budget,
            leadRecord.configuration,
            leadRecord.possession_status,
            leadRecord.locality_preferences,
            leadRecord.min_floor,
            leadRecord.max_floor,
            leadRecord.preferred_floor,
            leadRecord.inquiry_type,
            leadRecord.visit_date,
            leadRecord.rating,
            leadRecord.source_domain,
            leadRecord.source_page,
            leadRecord.created_at,
            leadRecord.created_at_ms,
            leadRecord.erp_status,
            leadRecord.erp_retry_count,
            leadRecord.last_erp_attempt_at,
            leadRecord.last_pulled_at,
            JSON.stringify(leadRecord.payload_json),
          ]
        );

        if (hasTx) await conn.commit();

        return {
          lead: hydrateLeadRow({
            ...leadRecord,
            id: insertResult && insertResult.insertId ? Number(insertResult.insertId) : undefined,
          }),
          deduplicated: false,
          alreadySynced: false,
        };
      } catch (err) {
        if (hasTx) {
          try {
            await conn.rollback();
          } catch {
            // ignore rollback error
          }
        }
        throw err;
      } finally {
        if (conn && typeof conn.release === 'function') {
          conn.release();
        }
      }
    };

    try {
      return await attemptInsert(record);
    } catch (err) {
      if (err && (err.code === 'ER_DUP_ENTRY' || err.errno === 1062)) {
        // First check if duplicate was on (project_key, phone_digits)
        const [dupRows] = await pool.query(
          `SELECT * FROM \`leads\`
           WHERE \`project_key\` = ? AND \`phone_digits\` = ?
           ORDER BY \`created_at_ms\` DESC, \`id\` DESC
           LIMIT 1`,
          [record.project_key, record.phone_digits]
        );
        if (dupRows && dupRows.length > 0) {
          return {
            lead: hydrateLeadRow(dupRows[0]),
            deduplicated: true,
            alreadySynced: false,
          };
        }

        // Otherwise duplicate was a rare uk_leads_lead_id collision: regenerate ID & retry once
        if (!allowInternalOverrides) {
          const freshId = generateLeadId(projectConfig.leadPrefix);
          return attemptInsert({
            ...record,
            lead_id: freshId,
            payload_json: { ...record.payload_json, lead_id: freshId },
          });
        }
      }

      if (err && (err.code === 'ER_CHECK_CONSTRAINT_VIOLATED' || err.errno === 3819)) {
        const validationErr = new Error('Lead failed database schema validation.');
        validationErr.code = 'VALIDATION_ERROR';
        throw validationErr;
      }

      throw err;
    }
  }

  /**
   * Public lead save path: strips all internal/server-controlled fields to prevent Mass Assignment.
   */
  async function saveLead(input) {
    return saveLeadInternal(input, { allowInternalOverrides: false });
  }

  /**
   * Privileged CLI import path (for backend/import-json-to-mysql.js only).
   */
  async function importLegacyLead(input) {
    return saveLeadInternal(input, { allowInternalOverrides: true });
  }

  async function deleteLeadAfterSync(projectKey, leadId, leadSnapshot = null) {
    const [result] = await querySafe(
      `DELETE FROM \`leads\` WHERE \`project_key\` = ? AND \`lead_id\` = ?`,
      [projectKey, leadId]
    );
    const deleted = Boolean(result && Number(result.affectedRows || 0) > 0);
    if (deleted) {
      syncedAndDeletedCount += 1;
    }
    if (leadSnapshot && leadSnapshot.phone_digits) {
      recordRecentSyncedLead(projectKey, leadSnapshot.phone_digits, {
        ...leadSnapshot,
        deleted_after_sync: true,
      });
    }
    return { deleted };
  }

  async function purgeSyncedLeads(projectKey = projectConfig.projectKey) {
    const [result] = await querySafe(
      `DELETE FROM \`leads\`
       WHERE \`project_key\` = ? AND \`erp_status\` NOT IN ('pending', 'failed')`,
      [projectKey]
    );
    const purged = result ? Number(result.affectedRows || 0) : 0;
    syncedAndDeletedCount += purged;
    return { purged };
  }

  async function markLeadErpResult(projectKey, leadId, outcome, leadSnapshot = null) {
    const nowIso = new Date().toISOString();

    if (outcome && outcome.ok) {
      const snapshot = leadSnapshot || (await findLeadById(projectKey, leadId));
      const { deleted } = await deleteLeadAfterSync(projectKey, leadId, snapshot);
      return {
        erpStatus: 'deleted_after_sync',
        deleted,
        attemptAt: nowIso,
      };
    }

    await querySafe(
      `UPDATE \`leads\`
       SET \`erp_status\` = 'failed',
           \`erp_retry_count\` = \`erp_retry_count\` + 1,
           \`last_erp_attempt_at\` = ?
       WHERE \`project_key\` = ? AND \`lead_id\` = ?`,
      [nowIso, projectKey, leadId]
    );

    return {
      erpStatus: 'failed',
      deleted: false,
      attemptAt: nowIso,
    };
  }

  async function findLeadById(projectKey, leadId) {
    const [rows] = await querySafe(
      `SELECT * FROM \`leads\` WHERE \`project_key\` = ? AND \`lead_id\` = ? LIMIT 1`,
      [projectKey, leadId]
    );
    return rows && rows.length > 0 ? hydrateLeadRow(rows[0]) : null;
  }

  async function getProjectLeads(projectKey, { limit = 50, offset = 0, scopeAll = false } = {}) {
    const safeLimit = clampInt(limit, 1, 500, 50);
    const safeOffset = clampInt(offset, 0, 1000000, 0);

    if (scopeAll) {
      const [rows] = await querySafe(
        `SELECT * FROM \`leads\`
         ORDER BY \`created_at_ms\` DESC, \`id\` DESC
         LIMIT ? OFFSET ?`,
        [safeLimit, safeOffset]
      );
      const [countRows] = await querySafe('SELECT COUNT(*) AS total FROM `leads`');
      return {
        leads: (rows || []).map(hydrateLeadRow),
        total: Number((countRows && countRows[0] && countRows[0].total) || 0),
        limit: safeLimit,
        offset: safeOffset,
      };
    }

    const [rows] = await querySafe(
      `SELECT * FROM \`leads\`
       WHERE \`project_key\` = ?
       ORDER BY \`created_at_ms\` DESC, \`id\` DESC
       LIMIT ? OFFSET ?`,
      [projectKey, safeLimit, safeOffset]
    );
    const [countRows] = await querySafe(
      `SELECT COUNT(*) AS total FROM \`leads\` WHERE \`project_key\` = ?`,
      [projectKey]
    );

    return {
      leads: (rows || []).map(hydrateLeadRow),
      total: Number((countRows && countRows[0] && countRows[0].total) || 0),
      limit: safeLimit,
      offset: safeOffset,
    };
  }

  async function getProjectLeadsCount(projectKey = projectConfig.projectKey) {
    const [rows] = await querySafe(
      `SELECT COUNT(*) AS total FROM \`leads\` WHERE \`project_key\` = ?`,
      [projectKey]
    );
    return Number((rows && rows[0] && rows[0].total) || 0);
  }

  async function getProjectLeadsEtag(projectKey, { limit = 50, offset = 0, scopeAll = false } = {}) {
    const safeLimit = clampInt(limit, 1, 500, 50);
    const safeOffset = clampInt(offset, 0, 1000000, 0);

    const [rows] = scopeAll
      ? await querySafe(
          `SELECT COUNT(*) AS total, COALESCE(MAX(\`id\`), 0) AS max_id,
                  COALESCE(MAX(\`created_at_ms\`), 0) AS max_ms,
                  COALESCE(SUM(\`erp_retry_count\`), 0) AS retries
           FROM \`leads\``
        )
      : await querySafe(
          `SELECT COUNT(*) AS total, COALESCE(MAX(\`id\`), 0) AS max_id,
                  COALESCE(MAX(\`created_at_ms\`), 0) AS max_ms,
                  COALESCE(SUM(\`erp_retry_count\`), 0) AS retries
           FROM \`leads\`
           WHERE \`project_key\` = ?`,
          [projectKey]
        );

    const r = (rows && rows[0]) || { total: 0, max_id: 0, max_ms: 0, retries: 0 };
    const rawKey = `${scopeAll ? '*' : projectKey}:${safeLimit}:${safeOffset}:${r.total}:${r.max_id}:${r.max_ms}:${r.retries}`;
    const digest = crypto.createHash('sha1').update(rawKey).digest('hex').slice(0, 20);
    return `W/"leads-${digest}"`;
  }

  async function pullProjectLeadsForErp(
    projectKey,
    { sinceMs = 0, limit = 100, onlyUnpulled = false, deleteAfterPull = false } = {}
  ) {
    const safeLimit = clampInt(limit, 1, 500, 100);
    const safeSince = Number.isFinite(Number(sinceMs)) && Number(sinceMs) > 0 ? Number(sinceMs) : 0;

    const whereParts = ['`project_key` = ?'];
    const params = [projectKey];

    if (safeSince > 0) {
      whereParts.push('`created_at_ms` >= ?');
      params.push(safeSince);
    }

    if (onlyUnpulled) {
      whereParts.push('`last_pulled_at` IS NULL');
    }

    params.push(safeLimit);

    const [rows] = await querySafe(
      `SELECT * FROM \`leads\`
       WHERE ${whereParts.join(' AND ')}
       ORDER BY \`created_at_ms\` DESC, \`id\` DESC
       LIMIT ?`,
      params
    );

    const leads = (rows || []).map(hydrateLeadRow);
    const nowIso = new Date().toISOString();

    if (leads.length > 0) {
      const ids = leads.map((l) => l.lead_id);
      const placeholders = ids.map(() => '?').join(', ');

      if (deleteAfterPull) {
        await querySafe(
          `DELETE FROM \`leads\` WHERE \`project_key\` = ? AND \`lead_id\` IN (${placeholders})`,
          [projectKey, ...ids]
        );
        syncedAndDeletedCount += leads.length;
        for (const lead of leads) {
          recordRecentSyncedLead(projectKey, lead.phone_digits, {
            ...lead,
            last_pulled_at: nowIso,
            deleted_after_sync: true,
          });
        }
      } else {
        await querySafe(
          `UPDATE \`leads\`
           SET \`last_pulled_at\` = ?
           WHERE \`project_key\` = ? AND \`lead_id\` IN (${placeholders})`,
          [nowIso, projectKey, ...ids]
        );
      }
    }

    return {
      leads,
      pulledAt: nowIso,
      deletedAfterPull: Boolean(deleteAfterPull && leads.length > 0),
    };
  }

  async function getDueRetryLeads(projectKey, { maxRetries = 5, nowMs = Date.now(), limit = 25 } = {}) {
    const safeMax = clampInt(maxRetries, 1, 50, 5);
    const safeLimit = clampInt(limit, 1, 200, 25);

    const [rows] = await querySafe(
      `SELECT * FROM \`leads\`
       WHERE \`project_key\` = ?
         AND \`erp_status\` IN ('pending', 'failed')
         AND \`erp_retry_count\` < ?
       ORDER BY \`created_at_ms\` ASC, \`id\` ASC
       LIMIT ?`,
      [projectKey, safeMax, safeLimit]
    );

    const leads = (rows || []).map(hydrateLeadRow);
    return leads.filter((lead) => {
      if (!lead.last_erp_attempt_at) return true;
      const lastMs = Date.parse(lead.last_erp_attempt_at);
      if (!Number.isFinite(lastMs)) return true;
      const backoffMs = Math.min(30 * 60 * 1000, 60 * 1000 * Math.pow(2, Math.max(0, lead.erp_retry_count - 1)));
      return nowMs - lastMs >= backoffMs;
    });
  }

  async function getProjectsSummary({ projectKeyFilter = null } = {}) {
    const filterSql = projectKeyFilter ? 'WHERE p.`project_key` = ?' : '';
    const params = projectKeyFilter ? [projectKeyFilter] : [];

    const [rows] = await querySafe(
      `SELECT
         p.\`project_key\`,
         p.\`project_name\`,
         p.\`lead_prefix\`,
         p.\`city\`,
         p.\`location\`,
         p.\`default_configuration\`,
         p.\`portal_client_id\`,
         p.\`created_at\`,
         p.\`updated_at\`,
         COUNT(l.\`id\`) AS lead_count
       FROM \`projects\` p
       LEFT JOIN \`leads\` l ON l.\`project_key\` = p.\`project_key\`
       ${filterSql}
       GROUP BY
         p.\`project_key\`, p.\`project_name\`, p.\`lead_prefix\`, p.\`city\`,
         p.\`location\`, p.\`default_configuration\`, p.\`portal_client_id\`,
         p.\`created_at\`, p.\`updated_at\`
       ORDER BY p.\`project_key\` ASC`,
      params
    );

    return (rows || []).map((row) => ({
      projectKey: row.project_key,
      projectName: row.project_name,
      leadPrefix: row.lead_prefix,
      city: row.city,
      location: row.location,
      defaultConfiguration: row.default_configuration,
      portalClientId: row.portal_client_id,
      pendingLeads: Number(row.lead_count || 0),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  }

  async function appendPullLogs(entries) {
    if (!Array.isArray(entries) || entries.length === 0) return 0;

    const projectKeys = new Set();
    let inserted = 0;

    for (const entry of entries) {
      const pk = cleanStr(entry.projectKey ?? entry.project_key ?? projectConfig.projectKey, 64) || null;
      await querySafe(
        `INSERT INTO \`pull_logs\` (
          \`timestamp\`, \`project_key\`, \`status\`, \`endpoint\`,
          \`method\`, \`auth_mode\`, \`leads_returned\`, \`client_ip\`, \`payload_json\`
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          cleanStr(entry.timestamp, 32) || new Date().toISOString(),
          pk,
          clampInt(entry.status, 100, 599, 200),
          cleanStr(entry.endpoint, 160),
          cleanStr(entry.method, 10) || 'GET',
          cleanStr(entry.authMode ?? entry.auth_mode, 40),
          clampInt(entry.leadsReturned ?? entry.leads_returned, 0, 1000000, 0),
          cleanStr(entry.clientIp ?? entry.client_ip, 64),
          JSON.stringify(entry.payload ?? entry),
        ]
      );
      inserted += 1;
      if (pk) projectKeys.add(pk);
    }

    for (const pk of projectKeys) {
      const [cutoffRows] = await querySafe(
        `SELECT \`id\` FROM \`pull_logs\`
         WHERE \`project_key\` = ?
         ORDER BY \`id\` DESC
         LIMIT 1 OFFSET ?`,
        [pk, PULL_LOG_KEEP_LIMIT]
      );
      if (cutoffRows && cutoffRows.length > 0 && cutoffRows[0].id !== undefined) {
        await querySafe(
          `DELETE FROM \`pull_logs\` WHERE \`project_key\` = ? AND \`id\` <= ?`,
          [pk, cutoffRows[0].id]
        );
      }
    }

    return inserted;
  }

  function getStatus() {
    return {
      engine: 'mysql',
      driver: 'mysql2',
      targetVersion: TARGET_MYSQL_VERSION,
      serverVersion,
      charset: MYSQL_CHARSET,
      connected,
      host: connectionMeta.host,
      port: connectionMeta.port,
      database: connectionMeta.database,
      poolLimit: connectionMeta.poolLimit,
      autoDeleteOnSync: true,
      syncedAndDeletedCount,
      lastError: connected ? null : lastError,
    };
  }

  async function close() {
    connected = false;
    if (pool && typeof pool.end === 'function') {
      await pool.end();
    }
  }

  return {
    init,
    ensureConnected,
    migrateExistingLeadsSchema,
    saveLead,
    importLegacyLead,
    deleteLeadAfterSync,
    purgeSyncedLeads,
    markLeadErpResult,
    findLeadById,
    getProjectLeads,
    getProjectLeadsCount,
    getProjectLeadsEtag,
    pullProjectLeadsForErp,
    getDueRetryLeads,
    getProjectsSummary,
    appendPullLogs,
    getStatus,
    close,
  };
}

module.exports = {
  TARGET_MYSQL_VERSION,
  MYSQL_CHARSET,
  REQUIRED_LEADS_CHECK_CONSTRAINTS,
  SCHEMA_STATEMENTS,
  cleanSafeText,
  normalizePhoneDigits,
  normalizeSourcePage,
  validateAndNormalizeLead,
  parsePayloadJson,
  generateLeadId,
  buildMysqlConnectionConfig,
  createMysqlStorage,
};
