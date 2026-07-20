import { createClient } from '@supabase/supabase-js'
const supabaseUrl = 'https://pubewfczemugmanecils.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB1YmV3ZmN6ZW11Z21hbmVjaWxzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAzMTY3OTUsImV4cCI6MjA5NTg5Mjc5NX0.adI2bh-_-phaZTnhqwAgk9GiIrWkoVI8pyV9Fo5JIeg'
const supabase = createClient(supabaseUrl, supabaseAnonKey)
async function inspectColumns() {
  const tables = ['patient', 'appointments', 'payments', 'doctors']
  for (const table of tables) {
    console.log(`\n--- Columns for table: ${table} ---`)
    const { data, error } = await supabase
      .from(table)
      .select('*')
      .limit(1)
    if (error) {
      console.error(`Error querying ${table}:`, error.message)
    } else {
      console.log(`Keys in first row:`, data[0] ? Object.keys(data[0]) : "No rows found")
    }
  }
}
inspectColumns()
