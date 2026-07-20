-- ============================================================
-- Priscripto SMS Notification System — Database Migration
-- Run this in: Supabase Dashboard > SQL Editor
-- ============================================================

-- 1. Create sms_logs table
CREATE TABLE IF NOT EXISTS sms_logs (
  id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id   UUID        REFERENCES appointments(id) ON DELETE SET NULL,
  patient_id       INTEGER     REFERENCES patient(id) ON DELETE SET NULL,
  phone_number     TEXT        NOT NULL,
  sms_type         TEXT        NOT NULL,   -- confirmation, cancelled, reminder_24h, reminder_2h, rescheduled, payment_receipt, welcome
  status           TEXT        NOT NULL DEFAULT 'pending',  -- pending, sent, failed
  error_message    TEXT,
  provider         TEXT        DEFAULT 'twilio',
  message_sid      TEXT,                     -- Twilio SID for tracking
  retry_count      INTEGER     DEFAULT 0,
  sent_at          TIMESTAMPTZ,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Indexes for sms_logs performance
CREATE INDEX IF NOT EXISTS idx_sms_logs_status        ON sms_logs(status);
CREATE INDEX IF NOT EXISTS idx_sms_logs_sms_type    ON sms_logs(sms_type);
CREATE INDEX IF NOT EXISTS idx_sms_logs_phone_number ON sms_logs(phone_number);
CREATE INDEX IF NOT EXISTS idx_sms_logs_appointment   ON sms_logs(appointment_id);
CREATE INDEX IF NOT EXISTS idx_sms_logs_patient       ON sms_logs(patient_id);
CREATE INDEX IF NOT EXISTS idx_sms_logs_created_at    ON sms_logs(created_at DESC);

-- 3. Row Level Security on sms_logs (admins can read, edge functions use service role)
ALTER TABLE sms_logs ENABLE ROW LEVEL SECURITY;
-- Allow admin authenticated users to read sms_logs
CREATE POLICY "Admin can read sms_logs"
  ON sms_logs FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM admin
      WHERE admin.auth_id = auth.uid()
    )
  );

-- Allow patients to read their own sms_logs
CREATE POLICY "Patients can read own sms_logs"
  ON sms_logs FOR SELECT
  USING (
    patient_id IN (
      SELECT id FROM patient WHERE auth_id = auth.uid()
    )
  );

-- Allow anyone to insert sms_logs (for simulated frontend logging)
CREATE POLICY "Allow anyone to insert sms_logs"
  ON sms_logs FOR INSERT
  WITH CHECK (true);

-- 4. Add to migration summary
-- End of sms_logs migration
