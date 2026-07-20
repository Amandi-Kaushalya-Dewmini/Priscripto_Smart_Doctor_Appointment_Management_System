-- Migration: Add Sample Data to All Tables
-- Run this in your Supabase SQL Editor to populate the database with test data.

-- 1. Clean existing data to avoid conflicts (optional but recommended for a fresh test)
TRUNCATE TABLE notification CASCADE;
TRUNCATE TABLE invoice_items CASCADE;
TRUNCATE TABLE invoice CASCADE;
TRUNCATE TABLE payments CASCADE;
TRUNCATE TABLE medical_record_report CASCADE;
TRUNCATE TABLE medical_record CASCADE;
TRUNCATE TABLE review CASCADE;
TRUNCATE TABLE attendance CASCADE;
TRUNCATE TABLE appointments CASCADE;
TRUNCATE TABLE schedule CASCADE;
TRUNCATE TABLE doctor_schedules CASCADE;
TRUNCATE TABLE doctor_branches CASCADE;
TRUNCATE TABLE doctor_specialization CASCADE;
TRUNCATE TABLE doctors CASCADE;
TRUNCATE TABLE patient CASCADE;
TRUNCATE TABLE branches CASCADE;
TRUNCATE TABLE reports CASCADE;
TRUNCATE TABLE admin CASCADE;
TRUNCATE TABLE specialization CASCADE;

-- 2. SPECIALIZATION
INSERT INTO specialization (id, specialization_name, description) VALUES
(1, 'General Medicine', 'Primary care, wellness exams, and general medical advice.'),
(2, 'Pediatrics', 'Comprehensive medical care for infants, children, and adolescents.'),
(3, 'Cardiology', 'Diagnosis and treatment of heart and vascular diseases.'),
(4, 'Dermatology', 'Specialized care for skin, hair, nails, and related diseases.'),
(5, 'Neurology', 'Diagnosis and management of brain, spinal cord, and nervous system disorders.');

-- 3. ADMIN
INSERT INTO admin (id, full_name, email, phone, password, role, register_date) VALUES
(1, 'System Admin', 'admin@priscripto.com', '+94771234567', 'admin123', 'Super Admin', '2026-06-01'),
(2, 'Branch Coordinator', 'coordinator@priscripto.com', '+94777654321', 'coord123', 'Branch Manager', '2026-06-15');

-- 4. REPORTS (Admin logs/reports)
INSERT INTO reports (id, admin_id, title, description) VALUES
(1, 1, 'Monthly Performance Report - June 2026', 'Overview of appointments booked, patient registration, and branch revenues.'),
(2, 2, 'Branch Audit Report', 'Audit of medical equipment and staff attendance records.');

-- 5. BRANCHES
INSERT INTO branches (id, branch_name, city, address, contact_number, email, opening_time, closing_time) VALUES
(1, 'Colombo Central Branch', 'Colombo', '123 Galle Road, Colombo 03', '+94112345678', 'colombo@priscripto.com', '08:00:00', '20:00:00'),
(2, 'Kandy Hill Clinic', 'Kandy', '45 Peradeniya Road, Kandy', '+94812345678', 'kandy@priscripto.com', '08:00:00', '18:00:00'),
(3, 'Galle Coastal Wellness', 'Galle', '89 Matara Road, Galle', '+94912345678', 'galle@priscripto.com', '09:00:00', '17:00:00');

-- 6. DOCTORS
INSERT INTO doctors (id, admin_id, full_name, gender, phone, email, qualification, experience, consultation_fee, license_number, status, join_date) VALUES
(1, 1, 'Dr. John Doe', 'Male', '+94711111111', 'john.doe@priscripto.com', 'MBBS, MD (Cardiology)', '12 years of clinical experience in advanced cardiac care.', 3500.00, 'SLMC-12345', 'active', '2026-06-01'),
(2, 1, 'Dr. Sarah Smith', 'Female', '+94712222222', 'sarah.smith@priscripto.com', 'MBBS, DCH (Pediatrics)', '8 years specializing in neonatal and child health.', 2500.00, 'SLMC-54321', 'active', '2026-06-05'),
(3, 2, 'Dr. Robert Johnson', 'Male', '+94713333333', 'robert.j@priscripto.com', 'MBBS, MD (Dermatology)', '15 years in general and cosmetic dermatology.', 3000.00, 'SLMC-98765', 'active', '2026-06-10'),
(4, 2, 'Dr. Emily Davis', 'Female', '+94714444444', 'emily.d@priscripto.com', 'MBBS, MD (Neurology)', '10 years treating stroke, epilepsy, and migraine conditions.', 4000.00, 'SLMC-67890', 'active', '2026-06-12');

-- 7. DOCTOR_SPECIALIZATION
INSERT INTO doctor_specialization (id, doctor_id, specialization_id, assigned_date) VALUES
(1, 1, 3, '2026-06-01'), -- Dr. John Doe -> Cardiology
(2, 2, 2, '2026-06-05'), -- Dr. Sarah Smith -> Pediatrics
(3, 3, 4, '2026-06-10'), -- Dr. Robert Johnson -> Dermatology
(4, 4, 5, '2026-06-12'); -- Dr. Emily Davis -> Neurology

-- 8. DOCTOR_BRANCHES
INSERT INTO doctor_branches (id, doctor_id, branch_id, available_day, start_time, end_time, room_number, status) VALUES
(1, 1, 1, 'Monday, Wednesday', '09:00:00', '13:00:00', 101, 'active'),
(2, 2, 1, 'Tuesday, Thursday', '14:00:00', '18:00:00', 102, 'active'),
(3, 3, 2, 'Friday', '09:00:00', '17:00:00', 201, 'active'),
(4, 4, 3, 'Saturday', '10:00:00', '15:00:00', 301, 'active');

-- 9. DOCTOR_SCHEDULES (The new specific dates scheduling system)
-- Schedules for mid-July 2026 (starting from 2026-07-14)
INSERT INTO doctor_schedules (id, doctor_id, branch_id, available_date, day_of_week, start_time, end_time, slot_duration, max_patients, status, is_active) VALUES
(1, 1, 1, '2026-07-14', 2, '09:00:00', '12:00:00', 30, 6, 'active', true),
(2, 1, 1, '2026-07-16', 4, '09:00:00', '12:00:00', 30, 6, 'active', true),
(3, 2, 1, '2026-07-15', 3, '14:00:00', '17:00:00', 30, 6, 'active', true),
(4, 2, 1, '2026-07-17', 5, '14:00:00', '17:00:00', 30, 6, 'active', true),
(5, 3, 2, '2026-07-15', 3, '09:00:00', '13:00:00', 30, 8, 'active', true),
(6, 4, 3, '2026-07-18', 6, '10:00:00', '14:00:00', 40, 6, 'active', true);

-- 10. SCHEDULE (Old backup structure to keep compatibilities)
INSERT INTO schedule (id, doctor_id, branch_id, day_of_week, start_time, end_time, max_patient, current_booking, is_available) VALUES
(1, 1, 1, 'Tue', '09:00:00', '12:00:00', 6, 2, true),
(2, 2, 1, 'Wed', '14:00:00', '17:00:00', 6, 1, true);

-- 11. PATIENT
INSERT INTO patient (id, full_name, dob, gender, blood_group, phone, email, address, emergency_contact, password, registration_date, status) VALUES
(1, 'Kumara Perera', '1990-05-14', 'Male', 'O+', '+94772223333', 'kumara.p@gmail.com', '45 Park Road, Colombo 05', 'Nisha Perera (+94772223334)', 'password123', '2026-07-01', 'active'),
(2, 'Amali Silva', '1995-10-22', 'Female', 'A-', '+94773334444', 'amali.s@gmail.com', '12 Lake View, Kandy', 'Ranjan Silva (+94773334445)', 'password123', '2026-07-03', 'active'),
(3, 'Dilhan Fernando', '1982-02-08', 'Male', 'B+', '+94774445555', 'dilhan.f@gmail.com', '78 Galle Road, Hikkaduwa', 'Sureni Fernando (+94774445556)', 'password123', '2026-07-05', 'active');

-- 12. APPOINTMENTS
-- Generating active appointments pointing to our doctor schedules
INSERT INTO appointments (id, patient_id, doctor_id, branch_id, schedule_id, appointment_date, appointment_time, token_number, reason, status, created_at) VALUES
(1, 1, 1, 1, 1, '2026-07-14', '09:00:00', 1, 'Routine blood pressure checkup.', 'confirmed', '2026-07-12 10:00:00'),
(2, 2, 1, 1, 1, '2026-07-14', '09:30:00', 2, 'Experiencing mild chest tightness.', 'pending', '2026-07-12 11:30:00'),
(3, 3, 2, 1, 3, '2026-07-15', '14:30:00', 1, 'Follow up pediatric consultation.', 'confirmed', '2026-07-12 14:00:00'),
(4, 2, 3, 2, 5, '2026-07-15', '10:00:00', 1, 'Allergic skin reaction evaluation.', 'cancelled', '2026-07-12 15:30:00');

-- 13. ATTENDANCE
INSERT INTO attendance (id, appointment_id, doctor_id, patient_id, branch_id, attendance_date, check_in_time, check_out_time, attendance_status, attendance_place) VALUES
(1, 1, 1, 1, 1, '2026-07-14', '08:50:00', '09:20:00', 'present', 'Consultation Room 101'),
(2, 3, 2, 3, 1, '2026-07-15', '14:25:00', NULL, 'checked_in', 'Consultation Room 102');

-- 14. MEDICAL_RECORD
INSERT INTO medical_record (id, patient_id, doctor_id, appointment_id, branch_id, visit_date, visit_time, symptoms, diagnosis, prescription, treatment_plan, allergies, blood_pressure, heart_rate, temperature, weight, height, follow_up_date, notes, record_status, created_at) VALUES
(1, 1, 1, 1, 1, '2026-07-14', '09:00:00', 'Mild fatigue and high blood pressure reports.', 'Stage 1 Hypertension', 'Losartan 50mg - Once daily for 30 days', 'Dietary modifications, low sodium intake, checkup in 4 weeks.', 'None reported', '135/85', '78', '98.4', 74.50, 172.00, '2026-08-11', 'Patient was cooperative and responsive to treatment plan.', 'active', '2026-07-14 09:20:00');

-- 15. REVIEW
INSERT INTO review (id, patient_id, doctor_id, rating, comment, review_date) VALUES
(1, 1, 1, 5, 'Dr. Doe was extremely patient and detailed with his diagnostics.', '2026-07-14'),
(2, 3, 2, 4, 'Very friendly care, explained the child health guidelines well.', '2026-07-15');

-- 16. MEDICAL_RECORD_REPORT
INSERT INTO medical_record_report (id, patient_id, doctor_id, record_id, report_title, report_type, report_date, diagnosis_summary, recommendations, attachment_url, report_status, report_date_only) VALUES
(1, 1, 1, 1, 'Electrocardiogram (ECG) Report', 'ECG Scan', '2026-07-14 09:15:00', 'Normal sinus rhythm, no significant abnormalities detected.', 'Continue regular prescription tracking.', 'https://sampleurl.com/ecg_report_123.pdf', 'active', '2026-07-14');

-- 17. PAYMENTS
INSERT INTO payments (id, appointment_id, patient_id, amount, payment_method, card_type, card_last4, transaction_id, payment_date, payment_status) VALUES
(1, 1, 1, 3500.00, 'card', 'Visa', '4321', 'ch_1234567890', '2026-07-12 10:05:00', 'completed'),
(2, 3, 3, 2500.00, 'cash', NULL, NULL, NULL, '2026-07-15 14:20:00', 'completed'),
(3, 2, 2, 3500.00, 'card', 'MasterCard', '8765', 'ch_0987654321', '2026-07-12 11:32:00', 'pending');

-- 18. INVOICE
INSERT INTO invoice (id, payment_id, appointment_id, patient_id, invoice_date, total_amount, discount, tax, net_amount, invoice_status) VALUES
(1, 1, 1, 1, '2026-07-12', 3500.00, 0.00, 0.00, 3500.00, 'paid'),
(2, 2, 3, 3, '2026-07-15', 2500.00, 0.00, 0.00, 2500.00, 'paid');

-- 19. INVOICE_ITEMS
INSERT INTO invoice_items (id, invoice_id, description, amount, quantity) VALUES
(1, 1, 'Doctor Consultation Fee - Cardiology', 3500.00, 1),
(2, 2, 'Doctor Consultation Fee - Pediatrics', 2500.00, 1);

-- 20. NOTIFICATION
INSERT INTO notification (id, patient_id, appointment_id, admin_id, title, message, notification_type, sent_date, status) VALUES
(1, 1, 1, 1, 'Appointment Confirmed', 'Your appointment with Dr. John Doe on 2026-07-14 at 09:00 AM has been confirmed.', 'appointment_status', '2026-07-12 10:02:00', 'unread'),
(2, 3, 3, 1, 'Appointment Confirmed', 'Your appointment with Dr. Sarah Smith on 2026-07-15 at 02:30 PM has been confirmed.', 'appointment_status', '2026-07-12 14:02:00', 'unread');

-- 21. Adjust Auto-Increment Sequences
SELECT setval('specialization_id_seq', COALESCE((SELECT MAX(id)+1 FROM specialization), 1), false);
SELECT setval('admin_id_seq', COALESCE((SELECT MAX(id)+1 FROM admin), 1), false);
SELECT setval('reports_id_seq', COALESCE((SELECT MAX(id)+1 FROM reports), 1), false);
SELECT setval('branches_id_seq', COALESCE((SELECT MAX(id)+1 FROM branches), 1), false);
SELECT setval('doctors_id_seq', COALESCE((SELECT MAX(id)+1 FROM doctors), 1), false);
SELECT setval('doctor_specialization_id_seq', COALESCE((SELECT MAX(id)+1 FROM doctor_specialization), 1), false);
SELECT setval('doctor_branches_id_seq', COALESCE((SELECT MAX(id)+1 FROM doctor_branches), 1), false);
SELECT setval('doctor_schedules_id_seq', COALESCE((SELECT MAX(id)+1 FROM doctor_schedules), 1), false);
SELECT setval('schedule_id_seq', COALESCE((SELECT MAX(id)+1 FROM schedule), 1), false);
SELECT setval('patient_id_seq', COALESCE((SELECT MAX(id)+1 FROM patient), 1), false);
SELECT setval('appointments_id_seq', COALESCE((SELECT MAX(id)+1 FROM appointments), 1), false);
SELECT setval('attendance_id_seq', COALESCE((SELECT MAX(id)+1 FROM attendance), 1), false);
SELECT setval('medical_record_id_seq', COALESCE((SELECT MAX(id)+1 FROM medical_record), 1), false);
SELECT setval('review_id_seq', COALESCE((SELECT MAX(id)+1 FROM review), 1), false);
SELECT setval('medical_record_report_id_seq', COALESCE((SELECT MAX(id)+1 FROM medical_record_report), 1), false);
SELECT setval('payments_id_seq', COALESCE((SELECT MAX(id)+1 FROM payments), 1), false);
SELECT setval('invoice_id_seq', COALESCE((SELECT MAX(id)+1 FROM invoice), 1), false);
SELECT setval('invoice_items_id_seq', COALESCE((SELECT MAX(id)+1 FROM invoice_items), 1), false);
SELECT setval('notification_id_seq', COALESCE((SELECT MAX(id)+1 FROM notification), 1), false);
