import { createClient } from '@supabase/supabase-js'
const supabaseUrl = 'https://pubewfczemugmanecils.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB1YmV3ZmN6ZW11Z21hbmVjaWxzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAzMTY3OTUsImV4cCI6MjA5NTg5Mjc5NX0.adI2bh-_-phaZTnhqwAgk9GiIrWkoVI8pyV9Fo5JIeg'
const supabase = createClient(supabaseUrl, supabaseAnonKey)
const patientNames = [
  "Aarav Sharma", "Aditi Rao", "Amit Patel", "Ananya Iyer", "Arjun Reddy",
  "Devendra Singh", "Divya Nair", "Ganesh Hegde", "Ishaan Kapoor", "Kavita Krishnan",
  "Madhavan Pillai", "Neha Gupta", "Pooja Joshi", "Rahul Verma", "Rohan Sen",
  "Siddharth Rao", "Sneha Kulkarni", "Vikram Malhotra"
]
const paymentMethods = ["Cash", "Card", "UPI", "Insurance", "Bank Transfer"]
const statuses = ["pending", "confirmed", "completed", "cancelled"]
async function seed() {
  try {
    console.log("Fetching doctors and branches...")
    const { data: doctors, error: docErr } = await supabase.from('doctors').select('id, full_name, consultation_fee')
    if (docErr) throw docErr
    console.log(`Found ${doctors.length} doctors.`)
    const { data: branches, error: branchErr } = await supabase.from('branches').select('id, branch_name')
    if (branchErr) throw branchErr
    console.log(`Found ${branches.length} branches.`)
    if (doctors.length === 0 || branches.length === 0) {
      console.error("Please ensure doctors and branches are set up before seeding appointments!")
      return
    }
    // 1. Create Patients
    console.log("Creating patients...")
    const patientsToInsert = patientNames.map((name, i) => {
      // spread registration date over last 4 months
      const regMonth = 4 + (i % 4) // April to July
      const regDay = 1 + (i % 28)
      const regDate = `2026-0${regMonth}-${regDay < 10 ? '0' + regDay : regDay}`
      
      return {
        full_name: name,
        dob: `198${i % 10}-0${(i % 9) + 1}-15`,
        gender: i % 2 === 0 ? "Male" : "Female",
        blood_group: ["A+", "B+", "O+", "AB+"][i % 4],
        phone: `+91 98765 432${i < 10 ? '0' + i : i}`,
        email: `${name.toLowerCase().replace(" ", ".")}@example.com`,
        address: `${10 + i}, Main Street, Clinic City`,
        registration_date: regDate,
        status: "active"
      }
    })
    const { data: insertedPatients, error: patInsertErr } = await supabase
      .from('patient')
      .insert(patientsToInsert)
      .select()
    if (patInsertErr) throw patInsertErr
    console.log(`Successfully created ${insertedPatients.length} patients.`)
    // 2. Create Appointments & Payments
    console.log("Creating appointments and payments...")
    const apptsToInsert = []
    
    // Generate around 50 appointments
    const totalAppts = 55
    const startDate = new Date("2026-04-01T08:00:00")
    
    for (let i = 0; i < totalAppts; i++) {
      const patient = insertedPatients[i % insertedPatients.length]
      const doctor = doctors[i % doctors.length]
      const branch = branches[i % branches.length]
      
      // Distribute dates between 2026-04-01 and 2026-07-05
      // 55 appointments spread over 95 days
      const daysToAdd = Math.floor((i / totalAppts) * 95)
      const apptDate = new Date(startDate.getTime() + daysToAdd * 24 * 60 * 60 * 1000)
      const dateStr = apptDate.toISOString().split('T')[0]
      
      // Appointment hour: 9:00 to 17:00
      const hour = 9 + (i % 9)
      const timeStr = `${hour < 10 ? '0' + hour : hour}:${i % 2 === 0 ? '00' : '30'}:00`
      
      // Status distribution: ~10% pending, ~20% confirmed, ~60% completed, ~10% cancelled
      let status = "completed"
      const rand = i % 10
      if (rand === 0) status = "pending"
      else if (rand === 1 || rand === 2) status = "confirmed"
      else if (rand === 9) status = "cancelled"
      
      // Override status for today's appointments (to make sure daily report has data)
      // Today is 2026-07-05
      let finalDateStr = dateStr
      if (i >= totalAppts - 5) {
        finalDateStr = "2026-07-05"
        status = ["pending", "confirmed", "completed", "cancelled", "completed"][i % 5]
      }
      
      apptsToInsert.push({
        patient_id: patient.id,
        doctor_id: doctor.id,
        branch_id: branch.id,
        appointment_date: finalDateStr,
        appointment_time: timeStr,
        token_number: (i % 20) + 1,
        reason: `Regular checkup for symptoms type ${(i % 5) + 1}`,
        status: status
      })
    }
    const { data: insertedAppts, error: apptInsertErr } = await supabase
      .from('appointments')
      .insert(apptsToInsert)
      .select()
    if (apptInsertErr) throw apptInsertErr
    console.log(`Successfully created ${insertedAppts.length} appointments.`)
    // 3. Create Payments
    console.log("Creating payments for appointments...")
    const paymentsToInsert = insertedAppts.map((appt, i) => {
      const doctor = doctors.find(d => d.id === appt.doctor_id)
      const fee = doctor?.consultation_fee || 1500 + ((i % 5) * 500)
      
      let payStatus = "completed"
      if (appt.status === "pending") {
        payStatus = i % 2 === 0 ? "pending" : "completed"
      } else if (appt.status === "cancelled") {
        payStatus = i % 2 === 0 ? "refunded" : "pending"
      }
      // Payment date: same date or 1 day before
      const apptDateObj = new Date(appt.appointment_date)
      const payDateObj = new Date(apptDateObj.getTime() - (i % 2) * 12 * 60 * 60 * 1000)
      return {
        appointment_id: appt.id,
        patient_id: appt.patient_id,
        amount: fee,
        payment_method: paymentMethods[i % paymentMethods.length],
        payment_date: payDateObj.toISOString(),
        payment_status: payStatus
      }
    })
    const { data: insertedPayments, error: payInsertErr } = await supabase
      .from('payments')
      .insert(paymentsToInsert)
      .select()
    if (payInsertErr) throw payInsertErr
    console.log(`Successfully created ${insertedPayments.length} payments.`)
    console.log("Seeding completed successfully!")
  } catch (err) {
    console.error("Seeding failed:", err)
  }
}
seed()
