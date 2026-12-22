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

  try {
    const connected = await storage.init();
    if (!connected) {
      throw new Error(`Could not connect to MySQL: ${storage.getStatus().lastError}`);
    }

    const report = await storage.migrateExistingLeadsSchema();
    console.log('[migrate:schema] MySQL 9.7.4.1 LTS schema validation & deduplication upgrade complete:');
    console.log(JSON.stringify(report, null, 2));
  } finally {
    await storage.close();
  }
}

main().catch((err) => {
  console.error('[migrate:schema] FAILED:', err.message || err);
  process.exitCode = 1;
});
