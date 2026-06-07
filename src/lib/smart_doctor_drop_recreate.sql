-- ============================================================
-- SMART DOCTOR APPOINTMENT MANAGEMENT SYSTEM
-- CLEAN DROP + RECREATE SCRIPT
-- WARNING: This will DELETE all existing data!
-- Run this in Supabase SQL Editor
-- ============================================================

-- ============================================================
-- STEP 1: DROP EXISTING TABLES (in correct order to avoid FK errors)
-- ============================================================

DROP TABLE IF EXISTS invoice_items CASCADE;
DROP TABLE IF EXISTS invoice CASCADE;
DROP TABLE IF EXISTS payments CASCADE;
DROP TABLE IF EXISTS notification CASCADE;
DROP TABLE IF EXISTS medical_record_report CASCADE;
DROP TABLE IF EXISTS medical_record CASCADE;
DROP TABLE IF EXISTS review CASCADE;
DROP TABLE IF EXISTS reviews CASCADE;          -- old table
DROP TABLE IF EXISTS attendance CASCADE;
DROP TABLE IF EXISTS appointments CASCADE;
DROP TABLE IF EXISTS prescription_items CASCADE; -- old table
DROP TABLE IF EXISTS prescriptions CASCADE;      -- old table
DROP TABLE IF EXISTS schedule CASCADE;
DROP TABLE IF EXISTS doctor_branches CASCADE;
DROP TABLE IF EXISTS doctor_specialization CASCADE;
DROP TABLE IF EXISTS doctor_availabil CASCADE;   -- old table
DROP TABLE IF EXISTS doctor_availability CASCADE; -- old table
DROP TABLE IF EXISTS doctors CASCADE;
DROP TABLE IF EXISTS patient CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;           -- old table
DROP TABLE IF EXISTS branches CASCADE;
DROP TABLE IF EXISTS reports CASCADE;
DROP TABLE IF EXISTS admin CASCADE;
DROP TABLE IF EXISTS specialization CASCADE;
DROP TABLE IF EXISTS specialties CASCADE;        -- old table

-- ============================================================
-- STEP 2: RECREATE ALL TABLES
-- ============================================================

-- 1. SPECIALIZATION
CREATE TABLE specialization (
    id SERIAL PRIMARY KEY,
    specialization_name VARCHAR(255),
    description TEXT
);

-- 2. ADMIN
CREATE TABLE admin (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(255),
    email VARCHAR(255) UNIQUE,
    phone VARCHAR(50),
    password VARCHAR(255),
    role VARCHAR(100),
    register_date DATE DEFAULT CURRENT_DATE
);

-- 3. REPORTS
CREATE TABLE reports (
    id SERIAL PRIMARY KEY,
    admin_id INT REFERENCES admin(id) ON DELETE SET NULL,
    title VARCHAR(255),
    description TEXT
);

-- 4. BRANCHES
CREATE TABLE branches (
    id SERIAL PRIMARY KEY,
    branch_name VARCHAR(255),
    city VARCHAR(100),
    address TEXT,
    contact_number VARCHAR(50),
    email VARCHAR(255),
    opening_time TIME,
    closing_time TIME
);

-- 5. DOCTORS
CREATE TABLE doctors (
    id SERIAL PRIMARY KEY,
    admin_id INT REFERENCES admin(id) ON DELETE SET NULL,
    full_name VARCHAR(255),
    gender VARCHAR(20),
    phone VARCHAR(50),
    email VARCHAR(255) UNIQUE,
    qualification VARCHAR(255),
    experience TEXT,
    consultation_fee DECIMAL(10,2),
    license_number VARCHAR(100),
    status VARCHAR(50) DEFAULT 'active',
    join_date DATE DEFAULT CURRENT_DATE
);

-- 6. DOCTOR_SPECIALIZATION
CREATE TABLE doctor_specialization (
    id SERIAL PRIMARY KEY,
    doctor_id INT REFERENCES doctors(id) ON DELETE CASCADE,
    specialization_id INT REFERENCES specialization(id) ON DELETE CASCADE,
    assigned_date DATE DEFAULT CURRENT_DATE
);

-- 7. DOCTOR_BRANCHES
CREATE TABLE doctor_branches (
    id SERIAL PRIMARY KEY,
    doctor_id INT REFERENCES doctors(id) ON DELETE CASCADE,
    branch_id INT REFERENCES branches(id) ON DELETE CASCADE,
    available_day VARCHAR(100),
    start_time TIME,
    end_time TIME,
    room_number INT,
    status VARCHAR(50) DEFAULT 'active'
);

-- 8. SCHEDULE
CREATE TABLE schedule (
    id SERIAL PRIMARY KEY,
    doctor_id INT REFERENCES doctors(id) ON DELETE CASCADE,
    branch_id INT REFERENCES branches(id) ON DELETE SET NULL,
    day_of_week VARCHAR(20),
    start_time TIME,
    end_time TIME,
    max_patient INT DEFAULT 20,
    current_booking INT DEFAULT 0,
    is_available BOOLEAN DEFAULT TRUE
);

-- 9. PATIENT
CREATE TABLE patient (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(255),
    dob DATE,
    gender VARCHAR(20),
    blood_group VARCHAR(10),
    phone VARCHAR(50),
    email VARCHAR(255) UNIQUE,
    address TEXT,
    emergency_contact VARCHAR(255),
    password VARCHAR(255),
    registration_date DATE DEFAULT CURRENT_DATE,
    status VARCHAR(50) DEFAULT 'active'
);

-- 10. APPOINTMENTS
CREATE TABLE appointments (
    id SERIAL PRIMARY KEY,
    patient_id INT REFERENCES patient(id) ON DELETE CASCADE,
    doctor_id INT REFERENCES doctors(id) ON DELETE CASCADE,
    branch_id INT REFERENCES branches(id) ON DELETE SET NULL,
    schedule_id INT REFERENCES schedule(id) ON DELETE SET NULL,
    appointment_date DATE,
    appointment_time TIME,
    token_number INT,
    reason TEXT,
    status VARCHAR(50) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT NOW()
);

-- 11. ATTENDANCE
CREATE TABLE attendance (
    id SERIAL PRIMARY KEY,
    appointment_id INT REFERENCES appointments(id) ON DELETE CASCADE,
    doctor_id INT REFERENCES doctors(id) ON DELETE CASCADE,
    patient_id INT REFERENCES patient(id) ON DELETE CASCADE,
    branch_id INT REFERENCES branches(id) ON DELETE SET NULL,
    attendance_date DATE,
    check_in_time TIME,
    check_out_time TIME,
    attendance_status VARCHAR(50),
    attendance_place VARCHAR(255)
);

-- 12. MEDICAL_RECORD
CREATE TABLE medical_record (
    id SERIAL PRIMARY KEY,
    patient_id INT REFERENCES patient(id) ON DELETE CASCADE,
    doctor_id INT REFERENCES doctors(id) ON DELETE CASCADE,
    appointment_id INT REFERENCES appointments(id) ON DELETE SET NULL,
    branch_id INT REFERENCES branches(id) ON DELETE SET NULL,
    visit_date DATE,
    visit_time TIME,
    symptoms TEXT,
    diagnosis TEXT,
    prescription TEXT,
    treatment_plan TEXT,
    allergies TEXT,
    blood_pressure TEXT,
    heart_rate VARCHAR(50),
    temperature VARCHAR(50),
    weight DECIMAL(6,2),
    height DECIMAL(6,2),
    follow_up_date DATE,
    notes TEXT,
    record_status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT NOW()
);

-- 13. REVIEW
CREATE TABLE review (
    id SERIAL PRIMARY KEY,
    patient_id INT REFERENCES patient(id) ON DELETE CASCADE,
    doctor_id INT REFERENCES doctors(id) ON DELETE CASCADE,
    rating INT CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    review_date DATE DEFAULT CURRENT_DATE
);

-- 14. MEDICAL_RECORD_REPORT
CREATE TABLE medical_record_report (
    id SERIAL PRIMARY KEY,
    patient_id INT REFERENCES patient(id) ON DELETE CASCADE,
    doctor_id INT REFERENCES doctors(id) ON DELETE CASCADE,
    record_id INT REFERENCES medical_record(id) ON DELETE CASCADE,
    report_title VARCHAR(255),
    report_type VARCHAR(100),
    report_date TIMESTAMP,
    diagnosis_summary TEXT,
    recommendations TEXT,
    attachment_url VARCHAR(500),
    report_status VARCHAR(50) DEFAULT 'active',
    report_date_only DATE
);

-- 15. PAYMENTS
CREATE TABLE payments (
    id SERIAL PRIMARY KEY,
    appointment_id INT REFERENCES appointments(id) ON DELETE SET NULL,
    patient_id INT REFERENCES patient(id) ON DELETE CASCADE,
    amount DECIMAL(10,2),
    payment_method VARCHAR(100),
    card_type VARCHAR(50),
    card_last4 VARCHAR(10),
    transaction_id VARCHAR(255),
    payment_date TIMESTAMP DEFAULT NOW(),
    payment_status VARCHAR(50) DEFAULT 'pending'
);

-- 16. INVOICE
CREATE TABLE invoice (
    id SERIAL PRIMARY KEY,
    payment_id INT REFERENCES payments(id) ON DELETE SET NULL,
    appointment_id INT REFERENCES appointments(id) ON DELETE SET NULL,
    patient_id INT REFERENCES patient(id) ON DELETE CASCADE,
    invoice_date DATE DEFAULT CURRENT_DATE,
    total_amount DECIMAL(10,2),
    discount DECIMAL(10,2) DEFAULT 0,
    tax DECIMAL(10,2) DEFAULT 0,
    net_amount DECIMAL(10,2),
    invoice_status VARCHAR(50) DEFAULT 'unpaid'
);

-- 17. INVOICE_ITEMS
CREATE TABLE invoice_items (
    id SERIAL PRIMARY KEY,
    invoice_id INT REFERENCES invoice(id) ON DELETE CASCADE,
    description TEXT,
    amount DECIMAL(10,2),
    quantity INT DEFAULT 1
);

-- 18. NOTIFICATION
CREATE TABLE notification (
    id SERIAL PRIMARY KEY,
    patient_id INT REFERENCES patient(id) ON DELETE CASCADE,
    appointment_id INT REFERENCES appointments(id) ON DELETE CASCADE,
    admin_id INT REFERENCES admin(id) ON DELETE SET NULL,
    title VARCHAR(255),
    message TEXT,
    notification_type VARCHAR(100),
    sent_date TIMESTAMP DEFAULT NOW(),
    status VARCHAR(50) DEFAULT 'unread'
);

-- ============================================================
-- STEP 3: INDEXES FOR PERFORMANCE
-- ============================================================
CREATE INDEX idx_appointments_patient    ON appointments(patient_id);
CREATE INDEX idx_appointments_doctor     ON appointments(doctor_id);
CREATE INDEX idx_appointments_date       ON appointments(appointment_date);
CREATE INDEX idx_medical_record_patient  ON medical_record(patient_id);
CREATE INDEX idx_medical_record_doctor   ON medical_record(doctor_id);
CREATE INDEX idx_notification_patient    ON notification(patient_id);
CREATE INDEX idx_invoice_patient         ON invoice(patient_id);
CREATE INDEX idx_payments_appointment    ON payments(appointment_id);
CREATE INDEX idx_doctor_branches_doctor  ON doctor_branches(doctor_id);
CREATE INDEX idx_doc_spec_doctor         ON doctor_specialization(doctor_id);
CREATE INDEX idx_schedule_doctor         ON schedule(doctor_id);
CREATE INDEX idx_attendance_appointment  ON attendance(appointment_id);
CREATE INDEX idx_review_doctor           ON review(doctor_id);

-- ============================================================
-- STEP 4: ROW LEVEL SECURITY (RLS)
-- ============================================================
ALTER TABLE specialization       ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin                ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports              ENABLE ROW LEVEL SECURITY;
ALTER TABLE branches             ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctors              ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctor_specialization ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctor_branches      ENABLE ROW LEVEL SECURITY;
ALTER TABLE schedule             ENABLE ROW LEVEL SECURITY;
ALTER TABLE patient              ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments         ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance           ENABLE ROW LEVEL SECURITY;
ALTER TABLE medical_record       ENABLE ROW LEVEL SECURITY;
ALTER TABLE review               ENABLE ROW LEVEL SECURITY;
ALTER TABLE medical_record_report ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments             ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice              ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_items        ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification         ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- STEP 5: RLS POLICIES
-- ============================================================

-- Public readable tables
CREATE POLICY "public_read_specialization" ON specialization FOR SELECT USING (true);
CREATE POLICY "public_read_branches"       ON branches       FOR SELECT USING (true);
CREATE POLICY "public_read_doctors"        ON doctors        FOR SELECT USING (true);
CREATE POLICY "public_read_schedule"       ON schedule       FOR SELECT USING (true);

-- Patient: own data only
CREATE POLICY "patient_select_own"        ON patient        FOR SELECT USING (auth.uid()::text = id::text);
CREATE POLICY "patient_update_own"        ON patient        FOR UPDATE USING (auth.uid()::text = id::text);

-- Appointments: patient sees own
CREATE POLICY "appointments_patient_own"  ON appointments   FOR SELECT USING (auth.uid()::text = patient_id::text);
CREATE POLICY "appointments_insert_own"   ON appointments   FOR INSERT WITH CHECK (auth.uid()::text = patient_id::text);

-- Medical records: patient sees own
CREATE POLICY "medical_record_own"        ON medical_record FOR SELECT USING (auth.uid()::text = patient_id::text);

-- Invoice: patient sees own
CREATE POLICY "invoice_patient_own"       ON invoice        FOR SELECT USING (auth.uid()::text = patient_id::text);

-- Payments: patient sees own
CREATE POLICY "payments_patient_own"      ON payments       FOR SELECT USING (auth.uid()::text = patient_id::text);

-- Notifications: patient sees own
CREATE POLICY "notification_patient_own"  ON notification   FOR SELECT USING (auth.uid()::text = patient_id::text);

-- Reviews: patient can insert/view own
CREATE POLICY "review_select_all"         ON review         FOR SELECT USING (true);
CREATE POLICY "review_insert_own"         ON review         FOR INSERT WITH CHECK (auth.uid()::text = patient_id::text);

-- ============================================================
-- DONE! All 18 tables created successfully.
-- ============================================================
