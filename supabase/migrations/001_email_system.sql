-- ============================================================
-- Priscripto Email Notification System — Database Migration
-- Run this in: Supabase Dashboard > SQL Editor
-- ============================================================
-- 1. Add email tracking columns to appointments table
ALTER TABLE appointments
  ADD COLUMN IF NOT EXISTS reminder_24_sent     BOOLEAN     DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS reminder_24_sent_at  TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS reminder_2h_sent     BOOLEAN     DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS reminder_2h_sent_at  TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS confirmation_sent    BOOLEAN     DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS confirmation_sent_at TIMESTAMPTZ;
-- 2. Create email_logs table
CREATE TABLE IF NOT EXISTS email_logs (
  id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id   UUID        REFERENCES appointments(id) ON DELETE SET NULL,
  patient_id       INTEGER     REFERENCES patient(id) ON DELETE SET NULL,
  recipient_email  TEXT        NOT NULL,
  email_type       TEXT        NOT NULL,   -- welcome, confirmation, reminder_24h, reminder_2h, cancelled, rescheduled, payment_receipt, doctor_notification, admin_summary
  status           TEXT        NOT NULL DEFAULT 'pending',  -- pending, sent, failed, retrying
  error_message    TEXT,
  provider         TEXT        DEFAULT 'resend',
  message_id       TEXT,                   -- Resend message ID for tracking
  retry_count      INTEGER     DEFAULT 0,
  sent_at          TIMESTAMPTZ,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);
-- 3. Indexes for email_logs performance
CREATE INDEX IF NOT EXISTS idx_email_logs_status        ON email_logs(status);
CREATE INDEX IF NOT EXISTS idx_email_logs_email_type    ON email_logs(email_type);
CREATE INDEX IF NOT EXISTS idx_email_logs_recipient     ON email_logs(recipient_email);
CREATE INDEX IF NOT EXISTS idx_email_logs_appointment   ON email_logs(appointment_id);
CREATE INDEX IF NOT EXISTS idx_email_logs_patient       ON email_logs(patient_id);
CREATE INDEX IF NOT EXISTS idx_email_logs_created_at    ON email_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_email_logs_sent_at       ON email_logs(sent_at DESC);
-- 4. Index on appointments reminder columns for efficient cron queries
CREATE INDEX IF NOT EXISTS idx_appts_reminder_24   ON appointments(appointment_date, reminder_24_sent) WHERE reminder_24_sent = FALSE;
CREATE INDEX IF NOT EXISTS idx_appts_reminder_2h   ON appointments(appointment_date, reminder_2h_sent) WHERE reminder_2h_sent = FALSE;
-- 5. Row Level Security on email_logs (admins can read, edge functions use service role)
ALTER TABLE email_logs ENABLE ROW LEVEL SECURITY;
-- Allow admin authenticated users to read email_logs
CREATE POLICY "Admin can read email_logs"
  ON email_logs FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM admin
      WHERE admin.auth_id = auth.uid()
    )
  );
-- Edge Functions use service_role key which bypasses RLS — no insert policy needed for anon
-- 6. pg_cron scheduled jobs (ONLY WORKS ON SUPABASE PRO PLAN)
-- If on Free plan, skip this section and invoke manually or via external cron.
-- Uncomment the lines below if you are on Pro plan:
/*
-- Enable pg_cron extension (run once as superuser)
CREATE EXTENSION IF NOT EXISTS pg_cron;
-- 24-hour reminder: runs every hour at minute 0
SELECT cron.schedule(
  'send-reminder-24h',
  '0 * * * *',
  $$
  SELECT net.http_post(
    url := 'https://pubewfczemugmanecils.supabase.co/functions/v1/send-reminder-24h',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer ' || current_setting('app.service_role_key') || '"}'::jsonb,
    body := '{}'::jsonb
  );
  $$
);

  SELECT net.http_post(
    url := 'https://pubewfczemugmanecils.supabase.co/functions/v1/send-reminder-2h',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer ' || current_setting('app.service_role_key') || '"}'::jsonb,
    body := '{}'::jsonb
  );
  $$
);
-- Daily admin summary: every day at 14:30 UTC (8:00 PM IST)
SELECT cron.schedule(
  'send-admin-summary',
  '30 14 * * *',
  $$
  SELECT net.http_post(
    url := 'https://pubewfczemugmanecils.supabase.co/functions/v1/send-admin-summary',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer ' || current_setting('app.service_role_key') || '"}'::jsonb,
    body := '{}'::jsonb
  );
  $$
);
*/
