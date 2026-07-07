-- ============================================================
-- SQL VIEWS AND FUNCTIONS FOR REPORTS & ANALYTICS
-- Run this script in the Supabase SQL Editor
-- ============================================================
-- 1. Monthly Appointments View
CREATE OR REPLACE VIEW view_monthly_appointments AS
SELECT
  to_char(appointment_date, 'YYYY-MM') as month,
  count(*)::int as count
FROM appointments
GROUP BY to_char(appointment_date, 'YYYY-MM')
ORDER BY month;
-- 2. Appointment Status Distribution View
CREATE OR REPLACE VIEW view_appointment_status_distribution AS
SELECT
  status,
  count(*)::int as count
FROM appointments
GROUP BY status;
-- 3. Revenue by Month View
CREATE OR REPLACE VIEW view_monthly_revenue AS
SELECT
  to_char(payment_date, 'YYYY-MM') as month,
  sum(amount)::numeric as revenue
FROM payments
WHERE payment_status = 'completed'
GROUP BY to_char(payment_date, 'YYYY-MM')
ORDER BY month;
-- 4. Top 10 Doctors by Appointment Count View
CREATE OR REPLACE VIEW view_top_doctors AS
SELECT
  d.id,
  d.full_name,
  count(a.id)::int as appointment_count
FROM doctors d
LEFT JOIN appointments a ON d.id = a.doctor_id
GROUP BY d.id, d.full_name
ORDER BY appointment_count DESC
LIMIT 10;
-- 5. Department-wise Appointments View
CREATE OR REPLACE VIEW view_department_appointments AS
SELECT
  COALESCE(d.specialization, 'General') as department,
  count(a.id)::int as count
FROM appointments a
JOIN doctors d ON a.doctor_id = d.id
GROUP BY COALESCE(d.specialization, 'General')
ORDER BY count DESC;
-- 6. New Patient Registrations per Month View
CREATE OR REPLACE VIEW view_monthly_patient_registrations AS
SELECT
  to_char(registration_date, 'YYYY-MM') as month,
  count(*)::int as count
FROM patient
GROUP BY to_char(registration_date, 'YYYY-MM')
ORDER BY month;
-- 7. Revenue Summary function for the Revenue Report Dashboard
CREATE OR REPLACE FUNCTION get_revenue_report()
RETURNS TABLE (
  daily_revenue NUMERIC,
  weekly_revenue NUMERIC,
  monthly_revenue NUMERIC,
  yearly_revenue NUMERIC
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    COALESCE(SUM(CASE WHEN payment_date >= CURRENT_DATE THEN amount ELSE 0 END), 0)::NUMERIC AS daily_revenue,
    COALESCE(SUM(CASE WHEN payment_date >= CURRENT_DATE - INTERVAL '6 days' THEN amount ELSE 0 END), 0)::NUMERIC AS weekly_revenue,
    COALESCE(SUM(CASE WHEN payment_date >= CURRENT_DATE - INTERVAL '29 days' THEN amount ELSE 0 END), 0)::NUMERIC AS monthly_revenue,
    COALESCE(SUM(CASE WHEN payment_date >= CURRENT_DATE - INTERVAL '364 days' THEN amount ELSE 0 END), 0)::NUMERIC AS yearly_revenue
  FROM payments
  WHERE payment_status = 'completed';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
