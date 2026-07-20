import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://pubewfczemugmanecils.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB1YmV3ZmN6ZW11Z21hbmVjaWxzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAzMTY3OTUsImV4cCI6MjA5NTg5Mjc5NX0.adI2bh-_-phaZTnhqwAgk9GiIrWkoVI8pyV9Fo5JIeg'
const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function run() {
  const { data, error } = await supabase.from('doctor_schedules').select('*').limit(1)
  if (error) {
    console.error('Error fetching schedule:', error)
  } else {
    console.log('Sample Schedule:', data)
  }
}

run()
