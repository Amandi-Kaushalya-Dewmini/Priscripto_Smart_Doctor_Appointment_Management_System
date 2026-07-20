import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://pubewfczemugmanecils.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB1YmV3ZmN6ZW11Z21hbmVjaWxzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAzMTY3OTUsImV4cCI6MjA5NTg5Mjc5NX0.adI2bh-_-phaZTnhqwAgk9GiIrWkoVI8pyV9Fo5JIeg'
const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function testViews() {
  const views = [
    'view_monthly_appointments',
    'view_appointment_status_distribution',
    'view_monthly_revenue',
    'view_top_doctors',
    'view_department_appointments',
    'view_monthly_patient_registrations'
  ]
  for (const view of views) {
    console.log(`--- Querying View: ${view} ---`)
    const { data, error } = await supabase.from(view).select('*')
    if (error) {
      console.log(`View ${view} FAILED: ${error.message} (${error.code || ''})`)
    } else {
      console.log(`View ${view} SUCCESS: ${data.length} rows returned.`)
      console.log(data.slice(0, 3))
    }
  }
}

testViews()
