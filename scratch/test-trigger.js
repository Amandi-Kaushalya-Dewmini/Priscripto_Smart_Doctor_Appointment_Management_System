import { createClient } from '@supabase/supabase-js'
const supabaseUrl = 'https://pubewfczemugmanecils.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB1YmV3ZmN6ZW11Z21hbmVjaWxzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAzMTY3OTUsImV4cCI6MjA5NTg5Mjc5NX0.adI2bh-_-phaZTnhqwAgk9GiIrWkoVI8pyV9Fo5JIeg'
const supabase = createClient(supabaseUrl, supabaseAnonKey)
async function testTrigger() {
  const email = `testpatient_${Date.now()}@example.com`
  const password = "password123"
  const fullName = "Test Patient Trigger"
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
  console.log("Signed up successfully. Auth user ID:", signUpData.user?.id)
  console.log("Waiting 3 seconds for database triggers...")
  await new Promise(resolve => setTimeout(resolve, 3000))
  console.log("Checking if patient record was created...")
  const { data: patientRows, error: patientError } = await supabase
    .from('patient')
    .select('*')

  if (patientError) {
    console.error("Patient query error:", patientError.message)
  } else {
    console.log("All patients in DB:", patientRows)
  }
}
testTrigger()
