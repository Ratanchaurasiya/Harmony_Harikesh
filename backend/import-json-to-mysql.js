'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { createMysqlStorage } = require('./storage-mysql');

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

  const args = process.argv.slice(2);
  const includeSynced = args.includes('--include-synced');
  const fileArg = args.find((a) => !a.startsWith('--'));
  const jsonPath = path.resolve(process.cwd(), fileArg || process.env.LEGACY_LEADS_JSON || 'data/leads.json');

  if (!fs.existsSync(jsonPath)) {
    console.log(`[migrate:mysql] No legacy JSON file found at ${jsonPath}. Nothing to import.`);
    return;
  }

  const raw = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  const records = Array.isArray(raw) ? raw : Array.isArray(raw.leads) ? raw.leads : [];

  const projectConfig = {
    projectKey: (process.env.PROJECT_KEY || 'harmony-harikesh').trim().toLowerCase(),
    projectName: (process.env.PROJECT_NAME || 'Harmony Harikesh').trim(),
    leadPrefix: (process.env.PROJECT_PREFIX || 'HH').trim().toUpperCase(),
    city: (process.env.PROJECT_CITY || 'Ahmedabad').trim(),
    location: (process.env.PROJECT_LOCATION || 'Science City Road, Sola, Ahmedabad').trim(),
    defaultConfiguration: (process.env.DEFAULT_CONFIGURATION || '4 BHK Sky Living').trim(),
    portalClientId: (process.env.PORTAL_CLIENT_ID || '88126002').trim(),
  };

  const storage = createMysqlStorage({ env: process.env, projectConfig });
  const connected = await storage.init();
  if (!connected) {
    throw new Error(`Could not connect to MySQL: ${storage.getStatus().lastError}`);
  }

  let imported = 0;
  let skippedSynced = 0;
  let duplicates = 0;
  let invalid = 0;

  try {
    for (const item of records) {
      const status = String(item.erp_status || item.erpStatus || 'pending').toLowerCase();
      if (!includeSynced && (status === 'pushed' || status === 'synced')) {
        skippedSynced += 1;
        continue;
      }

      try {
        const res = await storage.importLegacyLead(item);
        if (res.deduplicated) {
          duplicates += 1;
        } else {
          imported += 1;
        }
      } catch (err) {
        if (err && err.code === 'VALIDATION_ERROR') {
          invalid += 1;
        } else {
          throw err;
        }
      }
    }
  } finally {
    await storage.close();
  }

  console.log(
    `[migrate:mysql] Done. Total: ${records.length}, Imported: ${imported}, Duplicates skipped: ${duplicates}, Already synced skipped: ${skippedSynced}, Invalid skipped: ${invalid}`
  );
}

main().catch((err) => {
  console.error('[migrate:mysql] FAILED:', err.message || err);
  process.exitCode = 1;
});
