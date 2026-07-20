import { createClient } from '@supabase/supabase-js'
const supabaseUrl = 'https://pubewfczemugmanecils.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB1YmV3ZmN6ZW11Z21hbmVjaWxzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAzMTY3OTUsImV4cCI6MjA5NTg5Mjc5NX0.adI2bh-_-phaZTnhqwAgk9GiIrWkoVI8pyV9Fo5JIeg'
const supabase = createClient(supabaseUrl, supabaseAnonKey)
async function testRls() {
  console.log("Testing insert into appointments table...")
  const { data: apptData, error: apptError } = await supabase
    .from('appointments')
    .insert([{
      patient_id: 8, // test patient id from previous run
      doctor_id: 1,  // doctor Malith Sandeepa
      branch_id: 1,  // branch id
      appointment_date: '2026-07-05',
      appointment_time: '10:00:00',
      token_number: 1,
      reason: 'RLS check',
      status: 'pending'
    }])
    .select()
  if (apptError) {
    console.error("Appointments INSERT failed:", apptError.message)
  } else {
    console.log("Appointments INSERT success:", apptData)
  }
  console.log("Testing insert into payments table...")
  const { data: payData, error: payError } = await supabase
    .from('payments')
    .insert([{
      appointment_id: apptData?.[0]?.id || 1,
      patient_id: 8,
      amount: 1500,
      payment_method: 'Cash',
      payment_status: 'completed'
    }])
    .select()
  if (payError) {
    console.error("Payments INSERT failed:", payError.message)
  } else {
    console.log("Payments INSERT success:", payData)
  }
}
testRls()