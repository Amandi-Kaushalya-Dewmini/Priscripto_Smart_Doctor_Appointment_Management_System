import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://pubewfczemugmanecils.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB1YmV3ZmN6ZW11Z21hbmVjaWxzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAzMTY3OTUsImV4cCI6MjA5NTg5Mjc5NX0.adI2bh-_-phaZTnhqwAgk9GiIrWkoVI8pyV9Fo5JIeg'
const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function run() {
  // 1. Check doctor_branches table
  const { data: db, error: dbErr } = await supabase
    .from('doctor_branches')
    .select('*, doctors(id, full_name, specialization, profile_image), branches(id, branch_name)')
    .limit(5)
  
  if (dbErr) {
    console.error('doctor_branches error:', dbErr)
  } else {
    console.log('doctor_branches sample:', JSON.stringify(db, null, 2))
  }
}

run()
