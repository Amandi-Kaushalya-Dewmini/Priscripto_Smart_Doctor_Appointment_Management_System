import { createClient } from '@supabase/supabase-js'
const supabaseUrl = 'https://pubewfczemugmanecils.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB1YmV3ZmN6ZW11Z21hbmVjaWxzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAzMTY3OTUsImV4cCI6MjA5NTg5Mjc5NX0.adI2bh-_-phaZTnhqwAgk9GiIrWkoVI8pyV9Fo5JIeg'
const supabase = createClient(supabaseUrl, supabaseAnonKey)
async function test() {
  const tables = [
    'specialization', 'admin', 'reports', 'branches', 'doctors',
    'doctor_specialization', 'doctor_branches', 'schedule', 'patient',
    'appointments', 'attendance', 'review', 'medical_record',
    'medical_record_report', 'notification', 'payments', 'invoice', 'invoice_items'
  ]
  for (const table of tables) {
    const { count, error } = await supabase
      .from(table)
      .select('*', { count: 'exact', head: true })
    if (error) {
      console.log(`Table ${table}: error - ${error.message}`)
    } else {
      console.log(`Table ${table}: ${count} rows`)
    }
  }
}
test()
