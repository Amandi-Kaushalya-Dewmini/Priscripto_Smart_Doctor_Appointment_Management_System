import { createClient } from '@supabase/supabase-js'
const supabaseUrl = 'https://pubewfczemugmanecils.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB1YmV3ZmN6ZW11Z21hbmVjaWxzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAzMTY3OTUsImV4cCI6MjA5NTg5Mjc5NX0.adI2bh-_-phaZTnhqwAgk9GiIrWkoVI8pyV9Fo5JIeg'
const supabase = createClient(supabaseUrl, supabaseAnonKey)
async function test() {
  const { data: schedules, error } = await supabase
    .from('schedule')
    .select('*')
  if (error) {
    console.error('Error fetching schedules:', error.message)
  } else {
    console.log(`Found ${schedules?.length} schedules:`, schedules)
  }
  const { data: doctors, error: docErr } = await supabase
    .from('doctors')
    .select('id, full_name')
  if (docErr) {
    console.error('Error fetching doctors:', docErr.message)
  } else {
    console.log(`Found ${doctors?.length} doctors:`, doctors)
  }
}
test()
