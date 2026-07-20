import { createClient } from '@supabase/supabase-js'
const supabaseUrl = 'https://pubewfczemugmanecils.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB1YmV3ZmN6ZW11Z21hbmVjaWxzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAzMTY3OTUsImV4cCI6MjA5NTg5Mjc5NX0.adI2bh-_-phaZTnhqwAgk9GiIrWkoVI8pyV9Fo5JIeg'
const supabase = createClient(supabaseUrl, supabaseAnonKey)
async function testApptInsert() {
  const email = `testpatient_${Date.now()}@example.com`
  const password = "password123"
  const fullName = "Test Patient Appt"
  console.log(`Signing up user: ${email}...`)
  const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        role: 'patient'
      }
    }
  })
  if (signUpError) {
    console.error("SignUp error:", signUpError.message)
    return
  }
  const authId = signUpData.user?.id
  console.log("Signed up successfully. Auth ID:", authId)
  console.log("Logging in as the new patient...")
  const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password
  })
  if (signInError) {
    console.error("SignIn error:", signInError.message)
    return
  }
  console.log("Logged in successfully. Token is active on supabase client.")
  console.log("Waiting 3 seconds for database trigger to create patient row...")
  await new Promise(resolve => setTimeout(resolve, 3000))
  // Retrieve the patient id
  console.log("Querying patient profile from DB...")
  const { data: patientData, error: patientError } = await supabase
    .from('patient')
    .select('id')
    .eq('auth_id', authId)
    .single()
  if (patientError) {
    console.error("Failed to query patient profile:", patientError.message)
    return
  }
  const patientId = patientData.id
  console.log("Patient integer ID is:", patientId)
  // Try to insert appointment
  console.log(`Trying to insert appointment for patient_id: ${patientId}...`)
  const { data: apptData, error: apptError } = await supabase
    .from('appointments')
    .insert([{
      patient_id: patientId,
      doctor_id: 1,  // doctor Malith Sandeepa
      branch_id: 1,  // branch id
      appointment_date: '2026-07-05',
      appointment_time: '10:00:00',
      token_number: 1,
      reason: 'RLS check from patient session',
      status: 'pending'
    }])
    .select()
  if (apptError) {
    console.error("Appointments INSERT failed:", apptError.message)
  } else {
    console.log("Appointments INSERT success:", apptData)
  }
}
testApptInsert()