/**
 * scheduleHelpers.js
 * ------------------
 * Pure utility functions for doctor scheduling.
 * No Supabase calls here — only computation over data already fetched.
 */

// ── Time slot generation ──────────────────────────────────────────────────────

/**
 * Generate all HH:MM time slots between startTime and endTime.
 * The last slot generated must END by or before endTime.
 *
 * @param {string} startTime  "HH:MM" or "HH:MM:SS"
 * @param {string} endTime    "HH:MM" or "HH:MM:SS"
 * @param {number} slotDuration  minutes (> 0)
 * @returns {string[]}  e.g. ["09:00","09:30","10:00"]
 */
export function generateTimeSlots(startTime, endTime, slotDuration) {
  const dur = parseInt(slotDuration, 10);
  if (!startTime || !endTime || !dur || dur <= 0) return [];

  const [startH, startM] = startTime.split(':').map(Number);
  const [endH, endM] = endTime.split(':').map(Number);

  // Work in total minutes to avoid Date mutation pitfalls
  const startMins = startH * 60 + startM;
  const endMins   = endH   * 60 + endM;

  const slots = [];
  for (let m = startMins; m < endMins; m += dur) {
    const hh = String(Math.floor(m / 60)).padStart(2, '0');
    const mm = String(m % 60).padStart(2, '0');
    slots.push(`${hh}:${mm}`);
  }

  return slots;
}

// ── Booking check helpers ─────────────────────────────────────────────────────

/**
 * Returns true when a specific slot is already booked (non-cancelled appointment exists).
 *
 * @param {string}   slotTime     "HH:MM"
 * @param {string}   dateStr      "YYYY-MM-DD"
 * @param {object[]} appointments  raw rows from `appointments` table
 */
export function isSlotBooked(slotTime, dateStr, appointments) {
  if (!Array.isArray(appointments)) return false;
  return appointments.some(appt => {
    if (appt.appointment_date !== dateStr) return false;
    const apptTime = (appt.appointment_time || '').slice(0, 5);
    return apptTime === slotTime && appt.status !== 'cancelled';
  });
}

/**
 * Filter a list of generated slots, returning only those NOT yet booked.
 *
 * @param {string[]} allSlots
 * @param {string}   dateStr
 * @param {object[]} appointments
 * @returns {string[]}
 */
export function getAvailableSlots(allSlots, dateStr, appointments) {
  return allSlots.filter(slot => !isSlotBooked(slot, dateStr, appointments));
}

// ── Schedule-level computed properties ───────────────────────────────────────

/**
 * For a single schedule row, compute:
 *   - totalSlots   : total generated slots
 *   - bookedSlots  : how many are booked
 *   - remainingSlots
 *
 * @param {object}   schedule      row from doctor_schedules
 * @param {object[]} appointments  all appointments for that doctor+branch
 */
export function getScheduleSlotStats(schedule, appointments) {
  const all = generateTimeSlots(schedule.start_time, schedule.end_time, schedule.slot_duration);
  const booked = all.filter(slot => isSlotBooked(slot, schedule.available_date, appointments));
  return {
    totalSlots: all.length,
    bookedSlots: booked.length,
    remainingSlots: all.length - booked.length,
  };
}

// ── Available-dates helper (for patient booking) ──────────────────────────────

/**
 * Returns sorted YYYY-MM-DD strings for dates that:
 *  - are today or in the future
 *  - belong to an active schedule (is_active === true / status === 'active')
 *  - still have at least one free slot
 *
 * @param {object[]} schedules    rows from doctor_schedules
 * @param {object[]} appointments rows from appointments
 * @returns {string[]}
 */
export function getAvailableDates(schedules, appointments) {
  const today = localDateStr(new Date());

  return schedules
    .filter(sched => {
      // Must be active
      if (sched.is_active === false) return false;

      // Must have a valid future/today date (already guaranteed by fetchDoctorSchedule expansion)
      const d = sched.available_date;
      if (!d || d < today) return false;

      // Must have at least one free slot
      const all  = generateTimeSlots(sched.start_time, sched.end_time, sched.slot_duration);
      const free = getAvailableSlots(all, d, appointments);
      return free.length > 0;
    })
    .map(s => s.available_date)
    .sort();
}

// ── Validation (pure, no network) ────────────────────────────────────────────

/**
 * Validates form fields before saving.
 * Returns an error string or null if everything is fine.
 *
 * @param {object} form  { doctor_id, branch_id, available_date, start_time, end_time, slot_duration, max_patients }
 */
export function validateScheduleForm(form) {
  const { doctor_id, branch_id, available_date, start_time, end_time, slot_duration, max_patients } = form;

  if (!doctor_id)       return 'Please select a doctor.';
  if (!branch_id)       return 'Please select a branch.';
  if (!available_date)  return 'Please pick an available date.';
  if (!start_time)      return 'Please enter a start time.';
  if (!end_time)        return 'Please enter an end time.';

  if (end_time <= start_time) return 'End time must be later than start time.';

  const dur = parseInt(slot_duration, 10);
  if (isNaN(dur) || dur <= 0) return 'Slot duration must be greater than 0 minutes.';

  const maxP = parseInt(max_patients, 10);
  if (isNaN(maxP) || maxP <= 0) return 'Max patients must be greater than 0.';

  // Sanity: at least one slot must fit
  const slots = generateTimeSlots(start_time, end_time, dur);
  if (slots.length === 0) return 'No time slots fit between start and end time with the given duration.';

  return null;
}

// ── Date utility ─────────────────────────────────────────────────────────────

/** Returns "YYYY-MM-DD" for a JS Date in local time (no UTC shift). */
export function localDateStr(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

/** Formats "HH:MM" or "HH:MM:SS" → "H:MM AM/PM" */
export function fmtTime(t) {
  if (!t) return '—';
  const [h, m] = t.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${ampm}`;
}
