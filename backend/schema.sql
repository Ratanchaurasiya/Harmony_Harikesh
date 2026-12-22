-- ============================================================================
-- Shared MySQL 9.7.4.1 LTS Schema (All 9 Merged Real-Estate Web Apps)
-- Charset: utf8mb4 / Collation: utf8mb4_0900_ai_ci / Engine: InnoDB
--
-- Lead Validation, Deduplication & Auto-Deletion Rules:
--   1. Incoming leads are strictly validated at the database schema level via
--      MySQL 9.7 CHECK constraints (slug project_key, non-empty lead_id,
--      full_name >= 2 chars, phone >= 10 chars, 10-15 digit phone_digits,
--      valid optional email, valid source_page, positive timestamp, and
--      unsynced-only erp_status IN ('pending', 'failed')).
--   2. Duplicate leads per project are prevented at the schema level via
--      UNIQUE KEY uk_leads_project_phone (project_key, phone_digits) and
--      UNIQUE KEY uk_leads_lead_id (lead_id).
--   3. `leads` acts strictly as an unsynced outbox: once a lead is
--      successfully pushed to the ERP (HTTP 2xx), it is automatically and
--      unconditionally deleted from `leads` so previously synced leads never
--      remain in the local database or get re-pushed on subsequent sync cycles.
-- ============================================================================

CREATE TABLE IF NOT EXISTS `projects` (
  `project_key` VARCHAR(64) NOT NULL,
  `project_name` VARCHAR(160) NOT NULL,
  `lead_prefix` VARCHAR(12) NOT NULL DEFAULT 'LD',
  `city` VARCHAR(80) NOT NULL DEFAULT 'Ahmedabad',
  `location` VARCHAR(255) NOT NULL DEFAULT '',
  `default_configuration` VARCHAR(160) NOT NULL DEFAULT '',
  `portal_client_id` VARCHAR(64) NOT NULL DEFAULT '',
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`project_key`),
  INDEX `idx_projects_client_id` (`portal_client_id`),
  CONSTRAINT `chk_projects_key` CHECK (`project_key` REGEXP '^[a-z0-9][a-z0-9-]{0,63}$'),
  CONSTRAINT `chk_projects_name` CHECK (CHAR_LENGTH(TRIM(`project_name`)) > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `leads` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `lead_id` VARCHAR(40) NOT NULL,
  `project_key` VARCHAR(64) NOT NULL,
  `project_id` VARCHAR(64) NOT NULL DEFAULT '',
  `project_name` VARCHAR(160) NOT NULL,
  `full_name` VARCHAR(120) NOT NULL,
  `phone` VARCHAR(32) NOT NULL,
  `phone_digits` VARCHAR(20) NOT NULL,
  `email` VARCHAR(160) NOT NULL DEFAULT '',
  `min_budget` VARCHAR(32) NOT NULL DEFAULT '',
  `max_budget` VARCHAR(32) NOT NULL DEFAULT '',
  `configuration` VARCHAR(160) NOT NULL DEFAULT '',
  `possession_status` VARCHAR(80) NOT NULL DEFAULT '',
  `locality_preferences` VARCHAR(160) NOT NULL DEFAULT '',
  `min_floor` VARCHAR(16) NOT NULL DEFAULT '',
  `max_floor` VARCHAR(16) NOT NULL DEFAULT '',
  `preferred_floor` VARCHAR(80) NOT NULL DEFAULT '',
  `inquiry_type` VARCHAR(100) NOT NULL DEFAULT 'New Booking Inquiry',
  `visit_date` VARCHAR(32) NOT NULL DEFAULT '',
  `rating` VARCHAR(80) NOT NULL DEFAULT '',
  `source_domain` VARCHAR(200) NOT NULL DEFAULT '',
  `source_page` VARCHAR(160) NOT NULL DEFAULT '/inquiry',
  `created_at` VARCHAR(32) NOT NULL,
  `created_at_ms` BIGINT NOT NULL,
  `erp_status` VARCHAR(24) NOT NULL DEFAULT 'pending',
  `erp_retry_count` INT UNSIGNED NOT NULL DEFAULT 0,
  `last_erp_attempt_at` VARCHAR(32) NULL,
  `last_pulled_at` VARCHAR(32) NULL,
  `payload_json` JSON NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_leads_lead_id` (`lead_id`),
  UNIQUE KEY `uk_leads_project_phone` (`project_key`, `phone_digits`),
  INDEX `idx_leads_proj_time` (`project_key`, `created_at_ms` DESC, `id` DESC),
  INDEX `idx_leads_created` (`created_at_ms` DESC, `id` DESC),
  INDEX `idx_leads_dedupe` (`project_key`, `phone_digits`, `source_page`(120), `created_at_ms` DESC),
  INDEX `idx_leads_retry` (`project_key`, `erp_status`, `erp_retry_count`, `created_at_ms` DESC),
  CONSTRAINT `chk_leads_lead_id` CHECK (CHAR_LENGTH(TRIM(`lead_id`)) > 0),
  CONSTRAINT `chk_leads_project_key` CHECK (`project_key` REGEXP '^[a-z0-9][a-z0-9-]{0,63}$'),
  CONSTRAINT `chk_leads_full_name` CHECK (CHAR_LENGTH(TRIM(`full_name`)) >= 2),
  CONSTRAINT `chk_leads_phone` CHECK (CHAR_LENGTH(TRIM(`phone`)) >= 10),
  CONSTRAINT `chk_leads_phone_digits` CHECK (`phone_digits` REGEXP '^[0-9]{10,15}$'),
  CONSTRAINT `chk_leads_email` CHECK (`email` = '' OR `email` REGEXP '^[^[:space:]@]+@[^[:space:]@]+\\.[^[:space:]@]+$'),
  CONSTRAINT `chk_leads_erp_status` CHECK (`erp_status` IN ('pending', 'failed')),
  CONSTRAINT `chk_leads_created_at_ms` CHECK (`created_at_ms` > 0),
  CONSTRAINT `chk_leads_source_page` CHECK (`source_page` = '' OR LEFT(`source_page`, 1) = '/')
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `pull_logs` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `timestamp` VARCHAR(32) NOT NULL,
  `project_key` VARCHAR(64) NULL,
  `status` SMALLINT UNSIGNED NOT NULL,
  `endpoint` VARCHAR(160) NOT NULL DEFAULT '',
  `method` VARCHAR(10) NOT NULL DEFAULT 'GET',
  `auth_mode` VARCHAR(40) NOT NULL DEFAULT '',
  `leads_returned` INT UNSIGNED NOT NULL DEFAULT 0,
  `client_ip` VARCHAR(64) NOT NULL DEFAULT '',
  `payload_json` JSON NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `idx_pull_logs_proj_time` (`project_key`, `id` DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ============================================================================
-- Upgrading an Existing Pre-Constraint MySQL Database:
--   Run `npm run migrate:schema` (or let `storage-mysql.js` run automatic
--   idempotent migration on startup when MYSQL_AUTO_MIGRATE_SCHEMA=true).
--   It automatically:
--     1. Deletes any previously synced leads (`erp_status IN ('pushed','synced')`)
--     2. Removes duplicate `(project_key, phone_digits)` rows (keeping newest)
--     3. Adds `UNIQUE KEY uk_leads_project_phone (project_key, phone_digits)`
--     4. Enforces all 9 `chk_leads_*` CHECK constraints (including unsynced-only
--        `erp_status IN ('pending', 'failed')`).
-- ============================================================================
