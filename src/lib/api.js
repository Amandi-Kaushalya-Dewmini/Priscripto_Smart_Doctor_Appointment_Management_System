import { supabase } from './supabase'

// ── AUDIT ─────────────────────────────────────────────────────────
export async function logAudit({ action, target_table, target_id, actor_role = 'user', details = {} }) {
  const { error } = await supabase
    .from('audit_logs')
    .insert({ action, target_table, target_id, actor_role, details })
  if (error) console.warn('Audit log failed:', error.message)
}

export async function getAuditLogs(limit = 20) {
  const { data, error } = await supabase
    .from('audit_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw error
  return data
}

// ── DOCTORS ───────────────────────────────────────────────────────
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

export async function getDoctorById(id) {
  const { data, error } = await supabase
    .from('doctors')
    .select('*')
    .eq('id', id)
    .single()
  if (error) {
    console.error('getDoctorById error', { id, error })
    throw error
  }
  return data
}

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

// ── PATIENTS ──────────────────────────────────────────────────────
export async function getPatients() {
  const { data, error } = await supabase
    .from('patients')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function getPatientById(id) {
  const { data, error } = await supabase
    .from('patients')
    .select('*')
    .eq('id', id)
    .single()
  if (error) throw error
  return data
}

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

// ── APPOINTMENTS ─────────────────────────────────────────────────
export async function getAppointmentCountsByDate(startDate, endDate, doctorId = null, branchId = null) {
  let query = supabase
    .from('appointments')
    .select('appointment_date')
    .neq('status', 'cancelled')
    .gte('appointment_date', startDate)
    .lt('appointment_date', endDate)

  if (doctorId !== null) {
    query = query.eq('doctor_id', doctorId)
  }
  if (branchId !== null) {
    query = query.eq('branch_id', branchId)
  }

  const { data, error } = await query
  if (error) {
    console.error('getAppointmentCountsByDate error', error.message)
    throw error
  }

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

  if (error) {
    console.error('createAppointmentBooking error', error.message)
    throw error
  }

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

  if (error) {
    console.error('createPayment error', error.message)
    throw error
  }

  const { error: appointmentError } = await supabase
    .from('appointments')
    .update({ status: 'confirmed' })
    .eq('id', appointmentId)

  if (appointmentError) {
    console.error('createPayment appointment update error', appointmentError.message)
    throw appointmentError
  }

  await logAudit({
    action: 'CREATE_PAYMENT',
    target_table: 'payments',
    target_id: data.id,
    details: { appointment_id: appointmentId, amount, payment_method: paymentMethod },
  })

  return data
}

export async function rescheduleAppointment(appointmentId, { appointment_date, appointment_time }) {
  const { data, error } = await supabase
    .from('appointments')
    .update({
      appointment_date,
      appointment_time,
      status: 'rescheduled',
    })
    .eq('id', appointmentId)
    .select()
    .single()

  if (error) {
    console.error('rescheduleAppointment error', error.message)
    throw error
  }

  await logAudit({
    action: 'RESCHEDULE_APPOINTMENT',
    target_table: 'appointments',
    target_id: appointmentId,
    details: { appointment_date, appointment_time },
  })

  return data
}

// ── ADMINS ────────────────────────────────────────────────────────
export async function getAdmins() {
  const { data, error } = await supabase
    .from('admins')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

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

// ── STATS ─────────────────────────────────────────────────────────
export async function getDashboardStats() {
  const [doctors, patients, admins, logs] = await Promise.all([
    supabase.from('doctors').select('id',  { count: 'exact', head: true }),
    supabase.from('patients').select('id', { count: 'exact', head: true }),
    supabase.from('admins').select('id',   { count: 'exact', head: true }),
    supabase.from('audit_logs')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', new Date().toISOString().split('T')[0]),
  ])
  return {
    doctors:      doctors.count  ?? 0,
    patients:     patients.count ?? 0,
    admins:       admins.count   ?? 0,
    todayUpdates: logs.count     ?? 0,
  }
}
