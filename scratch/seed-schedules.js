import { createClient } from '@supabase/supabase-js'
const supabaseUrl = 'https://pubewfczemugmanecils.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB1YmV3ZmN6ZW11Z21hbmVjaWxzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAzMTY3OTUsImV4cCI6MjA5NTg5Mjc5NX0.adI2bh-_-phaZTnhqwAgk9GiIrWkoVI8pyV9Fo5JIeg'
const supabase = createClient(supabaseUrl, supabaseAnonKey)
async function seedSchedules() {
  console.log("Seeding schedules...")
  const { data: doctors } = await supabase.from('doctors').select('id')
  const { data: branches } = await supabase.from('branches').select('id')
  if (!doctors || doctors.length === 0 || !branches || branches.length === 0) {
    console.error("No doctors or branches found!")
    return
  }
  const schedulesToInsert = []
  const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
  for (const doc of doctors) {
    for (const branch of branches) {
      // Create availability for 3-4 days of the week for each doctor-branch combo
      const docDays = weekdays.filter((_, i) => (doc.id + branch.id + i) % 2 === 0)
      
      for (const day of docDays) {
        schedulesToInsert.push({
          doctor_id: doc.id,
          branch_id: branch.id,
          day_of_week: day,
          start_time: "09:00:00",
          end_time: "17:00:00",
          max_patient: 15,
          current_booking: 0,
          is_available: true
        })
      }
    }
  }
  const { data, error } = await supabase
    .from('schedule')
    .insert(schedulesToInsert)
    .select()
  if (error) {
    console.error("Error inserting schedules:", error.message)
  } else {
    console.log(`Successfully seeded ${data.length} schedules!`)
  }
}
seedSchedules()