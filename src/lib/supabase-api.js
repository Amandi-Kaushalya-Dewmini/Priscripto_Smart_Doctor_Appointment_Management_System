// ================================================================
// DEPRECATED — DO NOT USE
// This file is a legacy scaffold and is NOT imported anywhere.
// All Supabase operations are in:
//   src/lib/supabase.js  — client setup
//   src/lib/api.js       — all DB functions
// ================================================================
import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
const SUPABASE_ANON = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!SUPABASE_URL || !SUPABASE_ANON) {
  throw new Error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in .env')
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON)


// ================================================================
// src/lib/api.js
// All database operations — import these in your components
// ================================================================

// ── DOCTORS ──────────────────────────────────────────────────────

/** Fetch all doctors */
export async function getDoctors() {
  const { data, error } = await supabase
    .from('doctors')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

/** Fetch single doctor by id */
export async function getDoctorById(id) {
  const { data, error } = await supabase
    .from('doctors')
    .select('*')
    .eq('id', id)
    .single()
  if (error) throw error
  return data
}

/** Update doctor profile */
export async function updateDoctor(id, updates) {
  const { data, error } = await supabase
    .from('doctors')
    .update(updates)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  await logAudit({ action: 'UPDATE_DOCTOR', target_table: 'doctors', target_id: id, details: updates })
  return data
}

/** Create new doctor */
export async function createDoctor(doctor) {
  const { data, error } = await supabase
    .from('doctors')
    .insert(doctor)
    .select()
    .single()
  if (error) throw error
  await logAudit({ action: 'CREATE_DOCTOR', target_table: 'doctors', target_id: data.id })
  return data
}


// ── PATIENTS ─────────────────────────────────────────────────────

/** Fetch all patients */
export async function getPatients() {
  const { data, error } = await supabase
    .from('patients')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

/** Fetch single patient by id */
export async function getPatientById(id) {
  const { data, error } = await supabase
    .from('patients')
    .select('*')
    .eq('id', id)
    .single()
  if (error) throw error
  return data
}

/** Update patient profile */
export async function updatePatient(id, updates) {
  const { data, error } = await supabase
    .from('patients')
    .update(updates)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  await logAudit({ action: 'UPDATE_PATIENT', target_table: 'patients', target_id: id, details: updates })
  return data
}

/** Create new patient */
export async function createPatient(patient) {
  const { data, error } = await supabase
    .from('patients')
    .insert(patient)
    .select()
    .single()
  if (error) throw error
  await logAudit({ action: 'CREATE_PATIENT', target_table: 'patients', target_id: data.id })
  return data
}


// ── ADMINS ───────────────────────────────────────────────────────

/** Fetch all admins */
export async function getAdmins() {
  const { data, error } = await supabase
    .from('admins')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

/** Update admin profile */
export async function updateAdmin(id, updates) {
  const { data, error } = await supabase
    .from('admins')
    .update(updates)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  await logAudit({ action: 'UPDATE_ADMIN', target_table: 'admins', target_id: id })
  return data
}


// ── AUDIT LOG ────────────────────────────────────────────────────

/** Insert audit log entry */
export async function logAudit({ action, target_table, target_id, actor_role = 'user', details = {} }) {
  const { error } = await supabase
    .from('audit_logs')
    .insert({ action, target_table, target_id, actor_role, details })
  if (error) console.warn('Audit log failed:', error.message)
}

/** Fetch recent audit logs */
export async function getAuditLogs(limit = 20) {
  const { data, error } = await supabase
    .from('audit_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw error
  return data
}


// ── STATS ────────────────────────────────────────────────────────

/** Get dashboard stats for admin */
export async function getDashboardStats() {
  const [doctors, patients, admins, logs] = await Promise.all([
    supabase.from('doctors').select('id', { count: 'exact', head: true }),
    supabase.from('patients').select('id', { count: 'exact', head: true }),
    supabase.from('admins').select('id', { count: 'exact', head: true }),
    supabase.from('audit_logs')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', new Date().toISOString().split('T')[0])
  ])
  return {
    doctors: doctors.count ?? 0,
    patients: patients.count ?? 0,
    admins: admins.count ?? 0,
    todayUpdates: logs.count ?? 0,
  }
}
