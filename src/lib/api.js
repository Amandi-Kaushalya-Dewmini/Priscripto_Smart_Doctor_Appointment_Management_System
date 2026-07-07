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

/** Get admin profile for the current user (used by AdminProfile page) */
export async function getAdminProfile() {
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) throw new Error('Not authenticated')
  const { data, error } = await supabase
    .from('admin')
    .select('*')
    .eq('auth_id', user.id)
    .single()
  if (error) throw error
  return { admin: data }
}

/** Update admin profile for the current user (used by AdminProfile page) */
export async function updateAdminProfile(payload) {
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) throw new Error('Not authenticated')
  
  // If payload is FormData, extract fields
  let updates = payload
  if (payload instanceof FormData) {
    updates = {}
    const name = payload.get('name')
    const email = payload.get('email')
    const phone = payload.get('phone')
    const password = payload.get('password')
    const imageFile = payload.get('image')
    
    if (name) updates.name = name
    if (email) updates.email = email
    if (phone) updates.phone = phone
    
    // Handle image upload if present
    if (imageFile && imageFile.size > 0) {
      const fileExt = imageFile.name.split('.').pop()
      const fileName = `${user.id}-${Date.now()}.${fileExt}`
      const { error: uploadError } = await supabase.storage
        .from('profile-pictures')
        .upload(fileName, imageFile, { upsert: true })
      if (uploadError) throw uploadError
      updates.image = fileName
    }
    
    if (password) {
      updates.password = password // Note: In production, hash this on the server
    }
  }
  
  const { data, error } = await supabase
    .from('admin')
    .update(updates)
    .eq('auth_id', user.id)
    .select()
    .single()
  if (error) throw error
  return { admin: data }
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

// ── ADVANCED REPORTS & ANALYTICS ──────────────────────────────────
/** Get monthly appointments with database view or JS fallback */
export async function getMonthlyAppointments() {
  try {
    const { data, error } = await supabase.from('view_monthly_appointments').select('*')
    if (error) throw error
    return data || []
  } catch (err) {
    console.warn("SQL View view_monthly_appointments missing, running JS fallback:", err.message)
    const { data, error } = await supabase.from('appointments').select('appointment_date')
    if (error) throw error
    const counts = {}
    data.forEach(a => {
      if (!a.appointment_date) return
      const month = a.appointment_date.slice(0, 7) // YYYY-MM
      counts[month] = (counts[month] || 0) + 1
    })
    return Object.keys(counts).sort().map(month => ({ month, count: counts[month] }))
  }
}
/** Get appointment status distribution with database view or JS fallback */
export async function getAppointmentStatusDistribution() {
  try {
    const { data, error } = await supabase.from('view_appointment_status_distribution').select('*')
    if (error) throw error
    return data || []
  } catch (err) {
    console.warn("SQL View view_appointment_status_distribution missing, running JS fallback:", err.message)
    const { data, error } = await supabase.from('appointments').select('status')
    if (error) throw error
    const counts = {}
    data.forEach(a => {
      const s = a.status || 'pending'
      counts[s] = (counts[s] || 0) + 1
    })
    return Object.keys(counts).map(status => ({ status, count: counts[status] }))
  }
}
/** Get monthly revenue with database view or JS fallback */
export async function getMonthlyRevenue() {
  try {
    const { data, error } = await supabase.from('view_monthly_revenue').select('*')
    if (error) throw error
    return data || []
  } catch (err) {
    console.warn("SQL View view_monthly_revenue missing, running JS fallback:", err.message)
    const { data, error } = await supabase.from('payments').select('payment_date, amount').eq('payment_status', 'completed')
    if (error) throw error
    const sums = {}
    data.forEach(p => {
      if (!p.payment_date) return
      const month = p.payment_date.slice(0, 7) // YYYY-MM
      sums[month] = (sums[month] || 0) + Number(p.amount)
    })
    return Object.keys(sums).sort().map(month => ({ month, revenue: sums[month] }))
  }
}
/** Get top 10 doctors with database view or JS fallback */
export async function getTopDoctorsAnalytics() {
  try {
    const { data, error } = await supabase.from('view_top_doctors').select('*')
    if (error) throw error
    return data || []
  } catch (err) {
    console.warn("SQL View view_top_doctors missing, running JS fallback:", err.message)
    const [docsRes, apptsRes] = await Promise.all([
      supabase.from('doctors').select('id, full_name'),
      supabase.from('appointments').select('doctor_id')
    ])
    if (docsRes.error) throw docsRes.error
    if (apptsRes.error) throw apptsRes.error
    const apptCounts = {}
    apptsRes.data.forEach(a => {
      if (!a.doctor_id) return
      apptCounts[a.doctor_id] = (apptCounts[a.doctor_id] || 0) + 1
    })
    return docsRes.data.map(d => ({
      id: d.id,
      full_name: d.full_name,
      appointment_count: apptCounts[d.id] || 0
    })).sort((a, b) => b.appointment_count - a.appointment_count).slice(0, 10)
  }
}
/** Get department-wise appointments with database view or JS fallback */
export async function getDepartmentAppointments() {
  try {
    const { data, error } = await supabase.from('view_department_appointments').select('*')
    if (error) throw error
    return data || []
  } catch (err) {
    console.warn("SQL View view_department_appointments missing, running JS fallback:", err.message)
    const { data, error } = await supabase.from('appointments').select('doctor:doctor_id ( specialization )')
    if (error) throw error
    const counts = {}
    data.forEach(a => {
      const dept = a.doctor?.specialization || 'General'
      counts[dept] = (counts[dept] || 0) + 1
    })
    return Object.keys(counts).map(department => ({ department, count: counts[department] }))
  }
}
/** Get monthly registrations with database view or JS fallback */
export async function getMonthlyPatientRegistrations() {
  try {
    const { data, error } = await supabase.from('view_monthly_patient_registrations').select('*')
    if (error) throw error
    return data || []
  } catch (err) {
    console.warn("SQL View view_monthly_patient_registrations missing, running JS fallback:", err.message)
    const { data, error } = await supabase.from('patient').select('registration_date')
    if (error) throw error
    const counts = {}
    data.forEach(p => {
      if (!p.registration_date) return
      const month = p.registration_date.slice(0, 7) // YYYY-MM
      counts[month] = (counts[month] || 0) + 1
    })
    return Object.keys(counts).sort().map(month => ({ month, count: counts[month] }))
  }
}
/** Get revenue report cards summary with database function or JS fallback */
export async function getRevenueReportSummary() {
  try {
    const { data, error } = await supabase.rpc('get_revenue_report')
    if (error) throw error
    if (data && data.length > 0) {
      return {
        daily_revenue: Number(data[0].daily_revenue || 0),
        weekly_revenue: Number(data[0].weekly_revenue || 0),
        monthly_revenue: Number(data[0].monthly_revenue || 0),
        yearly_revenue: Number(data[0].yearly_revenue || 0)
      }
    }
    throw new Error("No function return data")
  } catch (err) {
    console.warn("SQL RPC get_revenue_report missing, running JS fallback:", err.message)
    const { data, error } = await supabase.from('payments').select('payment_date, amount').eq('payment_status', 'completed')
    if (error) throw error
    const now = new Date()
    const todayStr = now.toISOString().split('T')[0]
    
    let daily = 0, weekly = 0, monthly = 0, yearly = 0
    const oneDay = 24 * 60 * 60 * 1000
    data.forEach(p => {
      if (!p.payment_date) return
      const pDate = new Date(p.payment_date)
      const diffDays = (now - pDate) / oneDay
      const pAmt = Number(p.amount)
      // Daily: same calendar day
      if (p.payment_date.split('T')[0] === todayStr) {
        daily += pAmt
      }
      // Weekly: last 7 days
      if (diffDays <= 7) {
        weekly += pAmt
      }
      // Monthly: last 30 days
      if (diffDays <= 30) {
        monthly += pAmt
      }
      // Yearly: last 365 days
      if (diffDays <= 365) {
        yearly += pAmt
      }
    })
    return {
      daily_revenue: daily,
      weekly_revenue: weekly,
      monthly_revenue: monthly,
      yearly_revenue: yearly
    }
  }
}

// ── EMAIL LOGS ────────────────────────────────────────────────────
/**
 * Fetch email logs with optional filters.
 * @param {{ status?: string, emailType?: string, search?: string, limit?: number, offset?: number }} opts
 */
export async function getEmailLogs({ status, emailType, search, limit = 50, offset = 0 } = {}) {
  let query = supabase
    .from('email_logs')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (status && status !== 'all')       query = query.eq('status', status)
  if (emailType && emailType !== 'all') query = query.eq('email_type', emailType)
  if (search)                           query = query.ilike('recipient_email', `%${search}%`)

  const { data, error, count } = await query
  if (error) throw error
  return { data, count }
}

/**
 * Aggregate email log stats for the admin dashboard.
 */
export async function getEmailLogStats() {
  const { data, error } = await supabase
    .from('email_logs')
    .select('status, email_type')

  if (error) throw error

  const stats = { total: data.length, sent: 0, failed: 0, pending: 0, byType: {} }
  data.forEach(({ status, email_type }) => {
    if (status === 'sent')    stats.sent++
    if (status === 'failed')  stats.failed++
    if (status === 'pending') stats.pending++
    stats.byType[email_type] = (stats.byType[email_type] || 0) + 1
  })
  return stats
}
// ── ADMIN BOOKING MANAGEMENT ──────────────────────────────────────
/**
 * Fetch all appointments with full joins: patient, doctor, branch, and latest payment.
 */
export async function getAppointmentsAdmin(limit = 500) {
  const { data, error } = await supabase
    .from('appointments')
    .select(`
      id, appointment_date, appointment_time, token_number, reason, status, created_at,
      patient:patient_id ( id, full_name, email, phone ),
      doctor:doctor_id ( id, full_name, specialization, consultation_fee ),
      branch:branch_id ( id, branch_name, city ),
      payments ( id, payment_status, amount, payment_method, created_at )
    `)
    .order('appointment_date', { ascending: false })
    .limit(limit)
  if (error) throw error
  return data
}
/**
 * Update appointment status (confirmed | cancelled | completed | pending | rescheduled).
 */
export async function updateAppointmentStatus(id, status) {
  const { data, error } = await supabase
    .from('appointments')
    .update({ status })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}
/**
 * Update (or insert) payment status for an appointment.
 */
export async function updatePaymentStatus(appointmentId, paymentStatus, patientId = null, amount = 0) {
  const { data: existing } = await supabase
    .from('payments')
    .select('id')
    .eq('appointment_id', appointmentId)
    .maybeSingle()
  if (existing?.id) {
    const { data, error } = await supabase
      .from('payments')
      .update({ payment_status: paymentStatus })
      .eq('id', existing.id)
      .select()
      .single()
    if (error) throw error
    return data
  }
  const insertPayload = {
    appointment_id: appointmentId,
    payment_status: paymentStatus,
    amount: amount || 0,
    payment_method: 'cash',
  }
  if (patientId) insertPayload.patient_id = patientId
  const { data, error } = await supabase
    .from('payments')
    .insert([insertPayload])
    .select()
    .single()
  if (error) throw error
  return data
}
/**
 * Check doctor availability at a given date + time. Returns true if slot is free.
 */
export async function checkDoctorAvailability(doctorId, appointmentDate, appointmentTime, excludeId = null) {
  let query = supabase
    .from('appointments')
    .select('id')
    .eq('doctor_id', doctorId)
    .eq('appointment_date', appointmentDate)
    .eq('appointment_time', appointmentTime)
    .neq('status', 'cancelled')
  if (excludeId) query = query.neq('id', excludeId)
  const { data, error } = await query
  if (error) throw error
  return (data ?? []).length === 0
}
/**
 * Admin creates an appointment after checking availability.
 */
export async function adminCreateAppointment({ patient_id, doctor_id, branch_id, appointment_date, appointment_time, reason = '', payment_status = 'pending' }) {
  const available = await checkDoctorAvailability(doctor_id, appointment_date, appointment_time)
  if (!available) throw new Error('Doctor already has an appointment at this time. Please choose a different slot.')
  const { data: appt, error: apptErr } = await supabase
    .from('appointments')
    .insert([{ patient_id, doctor_id, branch_id, appointment_date, appointment_time, reason, status: 'pending' }])
    .select()
    .single()
  if (apptErr) throw apptErr
  const { data: doctor } = await supabase
    .from('doctors')
    .select('consultation_fee')
    .eq('id', doctor_id)
    .single()
  await supabase
    .from('payments')
    .insert([{
      appointment_id: appt.id,
      patient_id,
      payment_status,
      amount: doctor?.consultation_fee ?? 0,
      payment_method: 'cash',
    }])
  return appt
}
