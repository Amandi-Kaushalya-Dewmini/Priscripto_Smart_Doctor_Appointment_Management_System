import { createClient } from '@supabase/supabase-js'
const supabaseUrl = 'https://pubewfczemugmanecils.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB1YmV3ZmN6ZW11Z21hbmVjaWxzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAzMTY3OTUsImV4cCI6MjA5NTg5Mjc5NX0.adI2bh-_-phaZTnhqwAgk9GiIrWkoVI8pyV9Fo5JIeg'
const supabase = createClient(supabaseUrl, supabaseAnonKey)
const patientsToSeed = [
  { name: "Aarav Sharma", gender: "Male", blood: "A+", phone: "+91 98765 43201", regDate: "2026-04-10" },
  { name: "Aditi Rao", gender: "Female", blood: "O+", phone: "+91 98765 43202", regDate: "2026-04-18" },
  { name: "Amit Patel", gender: "Male", blood: "B+", phone: "+91 98765 43203", regDate: "2026-04-25" },
  { name: "Ananya Iyer", gender: "Female", blood: "A-", phone: "+91 98765 43204", regDate: "2026-05-02" },
  { name: "Arjun Reddy", gender: "Male", blood: "O-", phone: "+91 98765 43205", regDate: "2026-05-12" },
  { name: "Devendra Singh", gender: "Male", blood: "AB+", phone: "+91 98765 43206", regDate: "2026-05-20" },
  { name: "Divya Nair", gender: "Female", blood: "B-", phone: "+91 98765 43207", regDate: "2026-06-01" },
  { name: "Ganesh Hegde", gender: "Male", blood: "A+", phone: "+91 98765 43208", regDate: "2026-06-08" },
  { name: "Ishaan Kapoor", gender: "Male", blood: "O+", phone: "+91 98765 43209", regDate: "2026-06-15" },
  { name: "Kavita Krishnan", gender: "Female", blood: "AB-", phone: "+91 98765 43210", regDate: "2026-06-22" },
  { name: "Madhavan Pillai", gender: "Male", blood: "B+", phone: "+91 98765 43211", regDate: "2026-06-29" },
  { name: "Neha Gupta", gender: "Female", blood: "A-", phone: "+91 98765 43212", regDate: "2026-07-02" }
]
const paymentMethods = ["UPI", "Cash", "Card", "Insurance", "Bank Transfer"]
const statuses = ["pending", "confirmed", "completed", "cancelled", "rescheduled"]
const doctorIds = [1, 2, 3, 4, 5]
const branchIds = [1, 2, 3, 4, 5]
async function seedAll() {
  try {
    console.log("Starting seed process...")
    // Clear existing appointments & payments first if any, or just let them stack
    // In our case we will stack them to have more rich data.
    for (let pIdx = 0; pIdx < patientsToSeed.length; pIdx++) {
      const p = patientsToSeed[pIdx]
      const email = `patient_report_${pIdx + 1}@example.com`
      const password = "Password123!"
      console.log(`\n[Patient ${pIdx + 1}/${patientsToSeed.length}] Signing up ${p.name} (${email})...`)

      let authUser
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: p.name,
            role: 'patient'
          }
        }
      })
      if (signUpError) {
        if (signUpError.message.includes("already registered")) {
          console.log("User already signed up. Logging in...")
          const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
            email,
            password
          })
          if (signInError) throw signInError
          authUser = signInData.user
        } else {
          console.error("SignUp error:", signUpError.message)
          continue
        }
      } else {
        authUser = signUpData.user
        // Wait for the trigger to insert patient profile
        await new Promise(resolve => setTimeout(resolve, 2000))

        // Log in to gain the session
        const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password
        })
        if (signInError) throw signInError
        authUser = signInData.user
      }
      console.log(`Authenticated as ${p.name}. Fetching patient row...`)
      const { data: patientRow, error: pGetErr } = await supabase
        .from('patient')
        .select('id')
        .eq('auth_id', authUser.id)
        .single()
      if (pGetErr) {
        console.error("Error retrieving patient row:", pGetErr.message)
        continue
      }
      const patientId = patientRow.id
      console.log(`Found patient table id: ${patientId}. Updating profile...`)
      // Update patient profile details
      const { error: pUpdateErr } = await supabase
        .from('patient')
        .update({
          dob: `199${pIdx % 9}-0${(pIdx % 9) + 1}-12`,
          gender: p.gender,
          blood_group: p.blood,
          phone: p.phone,
          address: `${100 + pIdx} Health Road, Clinic City`,
          registration_date: p.regDate,
          status: 'active'
        })
        .eq('id', patientId)
      if (pUpdateErr) {
        console.error("Error updating patient profile:", pUpdateErr.message)
      }
      // Generate 4 appointments per patient
      const apptCount = 4
      for (let aIdx = 0; aIdx < apptCount; aIdx++) {
        // Date calculation: spread between 2026-04-01 and 2026-07-05
        const dateFrom = new Date("2026-04-01")
        const daysSpread = 95
        const totalDays = Math.floor((pIdx * apptCount + aIdx) / (patientsToSeed.length * apptCount) * daysSpread)
        const apptDate = new Date(dateFrom.getTime() + totalDays * 24 * 60 * 60 * 1000)

        let dateStr = apptDate.toISOString().split('T')[0]
        const hour = 9 + (aIdx % 8)
        const timeStr = `${hour < 10 ? '0' + hour : hour}:${aIdx % 2 === 0 ? '00' : '30'}:00`
        // Select status
        let status = statuses[(pIdx + aIdx) % statuses.length]
        // Make sure a few appointments are for TODAY (2026-07-05)
        if (pIdx >= 10 && aIdx === 3) {
          dateStr = "2026-07-05"
          status = ["pending", "confirmed", "completed", "cancelled"][pIdx % 4]
        }
        const doctorId = doctorIds[(pIdx + aIdx) % doctorIds.length]
        const branchId = branchIds[(pIdx + aIdx) % branchIds.length]
        console.log(`Inserting appointment ${aIdx + 1} on ${dateStr} at ${timeStr} with Doctor ${doctorId}...`)
        const { data: insertedAppt, error: apptErr } = await supabase
          .from('appointments')
          .insert([{
            patient_id: patientId,
            doctor_id: doctorId,
            branch_id: branchId,
            appointment_date: dateStr,
            appointment_time: timeStr,
            token_number: aIdx + 1,
            reason: `Checkup for issue of type ${aIdx + 1}`,
            status: status
          }])
          .select()
        if (apptErr) {
          console.error("Error creating appointment:", apptErr.message)
          continue
        }
        const apptId = insertedAppt[0].id
        // Create matching payment
        const fee = 1000 + (doctorId * 500)
        const payMethod = paymentMethods[(pIdx + aIdx) % paymentMethods.length]

        let payStatus = "completed"
        if (status === "pending") {
          payStatus = aIdx % 2 === 0 ? "pending" : "completed"
        } else if (status === "cancelled") {
          payStatus = aIdx % 2 === 0 ? "refunded" : "pending"
        }
        const payDate = new Date(apptDate.getTime() - (aIdx % 2) * 6 * 60 * 60 * 1000).toISOString()
        console.log(`Inserting payment for appointment ${apptId} (Amount: ${fee}, Status: ${payStatus})...`)
        const { error: payErr } = await supabase
          .from('payments')
          .insert([{
            appointment_id: apptId,
            patient_id: patientId,
            amount: fee,
            payment_method: payMethod,
            payment_date: payDate,
            payment_status: payStatus
          }])
        if (payErr) {
          console.error("Error creating payment:", payErr.message)
        }
      }
    }
    console.log("\nSeeding fully completed!")
    await supabase.auth.signOut()
    console.log("Logged out successfully.")
  } catch (err) {
    console.error("Seeding failed in outer catch:", err)
  }
}
seedAll()