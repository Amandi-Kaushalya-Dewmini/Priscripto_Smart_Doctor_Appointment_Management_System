import { supabase } from './supabase'

// ── ADMIN ─────────────────────────────────────────────────────────
/** Get the currently logged-in admin's profile */
export async function getCurrentAdminProfile() {
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) throw new Error('Not authenticated')
  const { data, error } = await supabase
    .from('admin')
    .select('*')
    .eq('auth_id', user.id)
    .single()
  if (error) throw error
  return { ...data, authUser: user }
}

/** Fetch all admin profiles */
export async function getAdmins() {
  const { data, error } = await supabase
    .from('admin')
    .select('*')
    .order('register_date', { ascending: false })
  if (error) throw error
  return data
}

/** Update an admin profile by id */
export async function updateAdmin(id, updates) {
  const { data, error } = await supabase
    .from('admin')
    .update(updates)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

/** Delete an admin by id */
export async function deleteAdmin(id) {
  const { error } = await supabase
    .from('admin')
    .delete()
    .eq('id', id)
  if (error) throw error
}

// ── DOCTORS ───────────────────────────────────────────────────────
/** Get a doctor by their auth_id */
export async function getDoctorByUserId(authId) {
  console.debug('getDoctorByUserId', { authId })
  const { data, error } = await supabase
    .from('doctors')
    .select('*')
    .eq('auth_id', authId)
    .single()
  if (error) {
    console.error('getDoctorByUserId error', { authId, error })
    throw error
  }
  return data
}

/** Fetch all doctors */
export async function getDoctors() {
  const { data, error } = await supabase
    .from('doctors')
    .select('*')
    .order('join_date', { ascending: false })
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
  if (error) { console.error('getDoctorById error', { id, error }); throw error }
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
  return data
}

/** Delete a doctor by id */
export async function deleteDoctor(id) {
  const { error } = await supabase
    .from('doctors')
    .delete()
    .eq('id', id)
  if (error) throw error
}

// ── PATIENTS ──────────────────────────────────────────────────────
// NOTE: table is 'patient' (singular) in this database
/** Fetch all patients */
export async function getPatients() {
  const { data, error } = await supabase
    .from('patient')
    .select('*')
    .order('registration_date', { ascending: false })
  if (error) throw error
  return data
}

/** Fetch single patient by id */
export async function getPatientById(id) {
  const { data, error } = await supabase
    .from('patient')
    .select('*')
    .eq('id', id)
    .single()
  if (error) throw error
  return data
}

/** Update patient profile */
export async function updatePatient(id, updates) {
  const { data, error } = await supabase
    .from('patient')
    .update(updates)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

/** Create new patient */
export async function createPatient(patient) {
  const { data, error } = await supabase
    .from('patient')
    .insert(patient)
    .select()
    .single()
  if (error) throw error
  return data
}

/** Delete a patient by id */
export async function deletePatient(id) {
  const { error } = await supabase
    .from('patient')
    .delete()
    .eq('id', id)
  if (error) throw error
}

// ── BRANCHES ──────────────────────────────────────────────────────
/** Fetch all branches */
export async function getBranches() {
  const { data, error } = await supabase
    .from('branches')
    .select('*')
    .order('id', { ascending: true })
  if (error) throw error
  return data
}

/** Create a new branch */
export async function createBranch(branch) {
  const { data, error } = await supabase
    .from('branches')
    .insert(branch)
    .select()
    .single()
  if (error) throw error
  return data
}

/** Update a branch by id */
export async function updateBranch(id, updates) {
  const { data, error } = await supabase
    .from('branches')
    .update(updates)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

/** Delete a branch by id */
export async function deleteBranch(id) {
  const { error } = await supabase
    .from('branches')
    .delete()
    .eq('id', id)
  if (error) throw error
}

// ── APPOINTMENTS ─────────────────────────────────────────────────
/** Fetch appointments with related patient, doctor, and branch info (admin view) */
export async function getAppointments(limit = 100) {
  const { data, error } = await supabase
    .from('appointments')
    .select(`
      id, appointment_date, appointment_time, token_number, reason, status, created_at,
      patient:patient_id ( id, full_name, email, phone ),
      doctor:doctor_id ( id, full_name, specialization ),
      branch:branch_id ( id, branch_name, city )
    `)
    .order('appointment_date', { ascending: false })
    .limit(limit)
  if (error) throw error
  return data
}

export async function getAppointmentCountsByDate(startDate, endDate, doctorId = null, branchId = null) {
  let query = supabase
    .from('appointments')
    .select('appointment_date')
    .neq('status', 'cancelled')
    .gte('appointment_date', startDate)
    .lt('appointment_date', endDate)

  if (doctorId !== null) query = query.eq('doctor_id', doctorId)
  if (branchId !== null) query = query.eq('branch_id', branchId)

  const { data, error } = await query
  if (error) { console.error('getAppointmentCountsByDate error', error.message); throw error }

  return data.reduce((counts, appointment) => {
    const dateKey = appointment.appointment_date
      ? appointment.appointment_date.split('T')[0]
      : null
    if (!dateKey) return counts
    counts[dateKey] = (counts[dateKey] || 0) + 1
    return counts
  }, {})
}

export async function createAppointmentBooking(appointment) {
  const { data, error } = await supabase
    .from('appointments')
    .insert([appointment])
    .select()
    .single()
  if (error) { console.error('createAppointmentBooking error', error.message); throw error }
  return data
}

export async function createPayment({ appointmentId, patientId, amount, paymentMethod, cardLast4 = null }) {
  const { data, error } = await supabase
    .from('payments')
    .insert([{
      appointment_id: appointmentId,
      patient_id: patientId,
      amount,
      payment_method: paymentMethod,
      card_last4: cardLast4,
      payment_status: 'completed',
    }])
    .select()
    .single()

  if (error) { console.error('createPayment error', error.message); throw error }

  const { error: appointmentError } = await supabase
    .from('appointments')
    .update({ status: 'confirmed' })
    .eq('id', appointmentId)
  if (appointmentError) { console.error('createPayment appointment update error', appointmentError.message); throw appointmentError }

  return data
}

export async function rescheduleAppointment(appointmentId, { appointment_date, appointment_time }) {
  const { data, error } = await supabase
    .from('appointments')
    .update({ appointment_date, appointment_time, status: 'rescheduled' })
    .eq('id', appointmentId)
    .select()
    .single()
  if (error) { console.error('rescheduleAppointment error', error.message); throw error }
  return data
}

// ── ATTENDANCE ────────────────────────────────────────────────────
/** Fetch attendance records with related info */
export async function getAttendance(limit = 100) {
  const { data, error } = await supabase
    .from('attendance')
    .select(`
      id, attendance_date, check_in_time, check_out_time, attendance_status, attendance_place,
      doctor:doctor_id ( id, full_name, specialization ),
      patient:patient_id ( id, full_name ),
      branch:branch_id ( id, branch_name, city )
    `)
    .order('attendance_date', { ascending: false })
    .limit(limit)
  if (error) throw error
  return data
}

// ── STATS ─────────────────────────────────────────────────────────
/** Get dashboard stats for admin */
export async function getDashboardStats() {
  const today = new Date().toISOString().split('T')[0]
  const [doctors, patients, admins, branches, todayAppts] = await Promise.all([
    supabase.from('doctors').select('id', { count: 'exact', head: true }),
    supabase.from('patient').select('id', { count: 'exact', head: true }),
    supabase.from('admin').select('id', { count: 'exact', head: true }),
    supabase.from('branches').select('id', { count: 'exact', head: true }),
    supabase.from('appointments').select('id', { count: 'exact', head: true }).gte('appointment_date', today),
  ])
  return {
    doctors:           doctors.count           ?? 0,
    patients:          patients.count          ?? 0,
    admins:            admins.count            ?? 0,
    branches:          branches.count          ?? 0,
    todayAppointments: todayAppts.count        ?? 0,
  }
}

// ── PATIENT-FACING APPOINTMENTS ──────────────────────────────────
/** Fetch all appointments for a specific patient (with doctor/branch info) */
export async function getPatientAppointments(patientId) {
  const { data, error } = await supabase
    .from('appointments')
    .select(`
      id, appointment_date, appointment_time, token_number, reason, status, created_at,
      doctor:doctor_id ( id, full_name, specialization ),
      branch:branch_id ( id, branch_name, city ),
      payment:payments ( payment_method, payment_status, amount )
    `)
    .eq('patient_id', patientId)
    .order('appointment_date', { ascending: false })
  if (error) { console.error('getPatientAppointments error', error.message); throw error }
  return data || []
}

/** Cancel an appointment by ID (sets status to cancelled) */
export async function cancelAppointmentById(appointmentId) {
  const { data, error } = await supabase
    .from('appointments')
    .update({ status: 'cancelled' })
    .eq('id', appointmentId)
    .select()
    .single()
  if (error) { console.error('cancelAppointmentById error', error.message); throw error }
  return data
}
