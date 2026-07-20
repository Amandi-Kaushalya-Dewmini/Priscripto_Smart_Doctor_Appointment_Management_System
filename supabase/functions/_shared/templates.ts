// supabase/functions/_shared/templates.ts
// Professional responsive HTML email templates for Priscripto Hospital
// ─── Base styles shared across all templates ───────────────────────────────
const BASE_STYLES = `
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Inter', Arial, Helvetica, sans-serif; background: #f3f4f6; color: #1f2937; -webkit-font-smoothing: antialiased; }
    .wrapper { max-width: 620px; margin: 0 auto; background: #f3f4f6; padding: 32px 16px; }
    .card { background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08); }
    .header { background: linear-gradient(135deg, #1d4ed8 0%, #2563eb 60%, #3b82f6 100%); padding: 36px 40px; text-align: center; }
    .header h1 { color: #ffffff; font-size: 28px; font-weight: 700; letter-spacing: -0.5px; }
    .header p { color: rgba(255,255,255,0.85); font-size: 14px; margin-top: 4px; }
    .header-badge { display: inline-block; background: rgba(255,255,255,0.15); border: 1px solid rgba(255,255,255,0.3); color: #fff; font-size: 12px; font-weight: 600; border-radius: 20px; padding: 4px 14px; margin-top: 12px; }
    .body { padding: 36px 40px; }
    .greeting { font-size: 20px; font-weight: 700; color: #111827; margin-bottom: 12px; }
    .lead { font-size: 15px; color: #6b7280; line-height: 1.6; margin-bottom: 28px; }
    .info-card { background: #f8fafc; border: 1px solid #e5e7eb; border-radius: 12px; padding: 24px; margin: 24px 0; }
    .info-card h3 { font-size: 13px; font-weight: 700; color: #6b7280; text-transform: uppercase; letter-spacing: 0.8px; margin-bottom: 16px; }
    .info-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #e5e7eb; align-items: flex-start; }
    .info-row:last-child { border-bottom: none; padding-bottom: 0; }
    .info-label { font-size: 13px; color: #6b7280; font-weight: 500; min-width: 130px; }
    .info-value { font-size: 14px; color: #111827; font-weight: 600; text-align: right; flex: 1; }
    .btn { display: inline-block; background: linear-gradient(135deg, #2563eb, #1d4ed8); color: #ffffff !important; text-decoration: none; padding: 14px 32px; border-radius: 10px; font-size: 15px; font-weight: 600; text-align: center; margin: 20px 0; }
    .btn-outline { display: inline-block; border: 2px solid #2563eb; color: #2563eb !important; text-decoration: none; padding: 12px 28px; border-radius: 10px; font-size: 14px; font-weight: 600; text-align: center; margin: 8px 0; }
    .badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; }
    .badge-green { background: #d1fae5; color: #065f46; }
    .badge-blue { background: #dbeafe; color: #1e40af; }
    .badge-amber { background: #fef3c7; color: #92400e; }
    .badge-red { background: #fee2e2; color: #991b1b; }
    .divider { height: 1px; background: #e5e7eb; margin: 24px 0; }
    .highlight-box { background: linear-gradient(135deg, #eff6ff, #dbeafe); border-left: 4px solid #2563eb; border-radius: 8px; padding: 16px 20px; margin: 20px 0; }
    .highlight-box p { font-size: 14px; color: #1e40af; font-weight: 500; line-height: 1.5; }
    .footer { background: #f9fafb; border-top: 1px solid #e5e7eb; padding: 28px 40px; text-align: center; }
    .footer p { font-size: 12px; color: #9ca3af; line-height: 1.7; }
    .footer a { color: #6b7280; text-decoration: underline; }
    .footer .contact { margin-top: 12px; font-size: 13px; color: #6b7280; }
    .stats-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 20px 0; }
    .stat-box { background: #f8fafc; border: 1px solid #e5e7eb; border-radius: 10px; padding: 16px; text-align: center; }
    .stat-box .stat-num { font-size: 28px; font-weight: 800; color: #1d4ed8; }
    .stat-box .stat-label { font-size: 12px; color: #6b7280; font-weight: 500; margin-top: 4px; }
    table.invoice { width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px; }
    table.invoice th { background: #f3f4f6; padding: 10px 14px; text-align: left; font-size: 12px; font-weight: 700; color: #6b7280; text-transform: uppercase; letter-spacing: 0.5px; }
    table.invoice td { padding: 12px 14px; border-bottom: 1px solid #f3f4f6; color: #374151; }
    table.invoice tr:last-child td { border-bottom: none; font-weight: 700; color: #111827; background: #f8fafc; }
    @media (max-width: 600px) {
      .wrapper { padding: 16px 8px; }
      .body, .header, .footer { padding: 24px 20px; }
      .info-row { flex-direction: column; gap: 4px; }
      .info-value { text-align: left; }
      .stats-grid { grid-template-columns: 1fr; }
    }
  </style>
`;
function footer(): string {
  return `
  <div class="footer">
    <p>© ${new Date().getFullYear()} Priscripto Hospital Management System. All rights reserved.</p>
    <div class="contact">
      📞 +1 (800) 123-4567 &nbsp;|&nbsp; ✉️ support@priscripto.com &nbsp;|&nbsp; 🌐 priscripto.com
    </div>
    <p style="margin-top:12px; font-size:11px; color:#d1d5db;">
      This email was sent by Priscripto Hospital. If you believe this was sent in error, please contact our support team.<br/>
      <a href="#">Privacy Policy</a> &nbsp;|&nbsp; <a href="#">Terms of Service</a>
    </p>
  </div>`;
}
function wrap(content: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Priscripto Hospital</title>
  ${BASE_STYLES}
</head>
<body>
  <div class="wrapper">
    <div class="card">
      ${content}
      ${footer()}
    </div>
  </div>
</body>
</html>`;
}
// ─── 1. Welcome Email ─────────────────────────────────────────────────────
export function welcomeTemplate(patientName: string): string {
  return wrap(`
    <div class="header">
      <h1>🏥 Priscripto</h1>
      <p>Hospital Management System</p>
      <span class="header-badge">Welcome to the Family</span>
    </div>
    <div class="body">
      <p class="greeting">Welcome, ${patientName}! 👋</p>
      <p class="lead">
        We're thrilled to have you join Priscripto Hospital. Your account has been successfully created 
        and you can now book appointments, view your medical history, and manage your healthcare — all in one place.
      </p>
      <div class="highlight-box">
        <p>✅ Your account is active and ready to use. You can now book your first appointment with any of our specialist doctors.</p>
      </div>
      <div class="info-card">
        <h3>What you can do</h3>
        <div class="info-row"><span class="info-label">📅 Book Appointments</span><span class="info-value">Available 24/7</span></div>
        <div class="info-row"><span class="info-label">🩺 Choose Doctors</span><span class="info-value">Specialists across 10+ departments</span></div>
        <div class="info-row"><span class="info-label">💊 Track Records</span><span class="info-value">All in one secure portal</span></div>
        <div class="info-row"><span class="info-label">📍 Multiple Branches</span><span class="info-value">Convenient locations near you</span></div>
      </div>
      <center><a href="https://priscripto.com/Login" class="btn">🚀 Login to Your Account</a></center>
      <p class="lead" style="margin-top: 20px;">If you have any questions, our support team is here to help at <strong>support@priscripto.com</strong>.</p>
    </div>`);
}
// ─── 2. Appointment Confirmation ─────────────────────────────────────────
export interface AppointmentDetails {
  appointmentId: string;
  patientName: string;
  doctorName: string;
  department: string;
  appointmentDate: string;
  appointmentTime: string;
  branchName?: string;
  branchAddress?: string;
  contactNumber?: string;
}
export function confirmationTemplate(appt: AppointmentDetails): string {
  const apptNum = `APT-${appt.appointmentId.slice(-6).toUpperCase()}`;
  return wrap(`
    <div class="header">
      <h1>🏥 Priscripto</h1>
      <p>Hospital Management System</p>
      <span class="header-badge">✅ Appointment Confirmed</span>
    </div>
    <div class="body">
      <p class="greeting">Appointment Confirmed!</p>
      <p class="lead">Dear <strong>${appt.patientName}</strong>, your appointment has been successfully booked. Please find the details below.</p>
      <div class="info-card">
        <h3>Appointment Details</h3>
        <div class="info-row"><span class="info-label">Appointment No.</span><span class="info-value" style="color:#2563eb;">${apptNum}</span></div>
        <div class="info-row"><span class="info-label">Patient Name</span><span class="info-value">${appt.patientName}</span></div>
        <div class="info-row"><span class="info-label">Doctor</span><span class="info-value">${appt.doctorName}</span></div>
        <div class="info-row"><span class="info-label">Department</span><span class="info-value">${appt.department}</span></div>
        <div class="info-row"><span class="info-label">📅 Date</span><span class="info-value">${appt.appointmentDate}</span></div>
        <div class="info-row"><span class="info-label">🕐 Time</span><span class="info-value">${appt.appointmentTime}</span></div>
        ${appt.branchName ? `<div class="info-row"><span class="info-label">📍 Branch</span><span class="info-value">${appt.branchName}</span></div>` : ""}
        ${appt.branchAddress ? `<div class="info-row"><span class="info-label">Address</span><span class="info-value">${appt.branchAddress}</span></div>` : ""}
        ${appt.contactNumber ? `<div class="info-row"><span class="info-label">📞 Contact</span><span class="info-value">${appt.contactNumber}</span></div>` : ""}
      </div>
      <div class="highlight-box">
        <p>⏰ Please arrive 15 minutes before your scheduled appointment time. Bring any previous medical records or prescriptions.</p>
      </div>
      <center><a href="https://priscripto.com/ViewCanceling" class="btn">View Appointment Details</a></center>
    </div>`);
}
// ─── 3. 24-Hour Reminder ─────────────────────────────────────────────────
export function reminder24Template(appt: AppointmentDetails): string {
  return wrap(`
    <div class="header" style="background: linear-gradient(135deg, #7c3aed, #6d28d9);">
      <h1>🏥 Priscripto</h1>
      <p>Hospital Management System</p>
      <span class="header-badge">⏰ Appointment Tomorrow</span>
    </div>
    <div class="body">
      <p class="greeting">Reminder: Appointment Tomorrow!</p>
      <p class="lead">Dear <strong>${appt.patientName}</strong>, this is a friendly reminder that you have an appointment scheduled for <strong>tomorrow</strong>.</p>
      <div class="info-card">
        <h3>Your Appointment</h3>
        <div class="info-row"><span class="info-label">Doctor</span><span class="info-value">${appt.doctorName}</span></div>
        <div class="info-row"><span class="info-label">Department</span><span class="info-value">${appt.department}</span></div>
        <div class="info-row"><span class="info-label">📅 Date</span><span class="info-value">${appt.appointmentDate}</span></div>
        <div class="info-row"><span class="info-label">🕐 Time</span><span class="info-value">${appt.appointmentTime}</span></div>
        ${appt.branchName ? `<div class="info-row"><span class="info-label">📍 Branch</span><span class="info-value">${appt.branchName}</span></div>` : ""}
      </div>
      <div class="highlight-box">
        <p>💡 Tips: Arrive 15 minutes early · Bring your ID and medical records · Stay hydrated · If you need to cancel, please do so at least 2 hours in advance.</p>
      </div>
      <center><a href="https://priscripto.com/ViewCanceling" class="btn">Manage Appointment</a></center>
    </div>`);
}
// ─── 4. 2-Hour Reminder ──────────────────────────────────────────────────
export function reminder2hTemplate(appt: AppointmentDetails): string {
  return wrap(`
    <div class="header" style="background: linear-gradient(135deg, #d97706, #b45309);">
      <h1>🏥 Priscripto</h1>
      <p>Hospital Management System</p>
      <span class="header-badge">🔔 Appointment in 2 Hours</span>
    </div>
    <div class="body">
      <p class="greeting">Your Appointment is in ~2 Hours!</p>
      <p class="lead">Dear <strong>${appt.patientName}</strong>, your appointment is coming up very soon. Please make sure you are on your way or preparing to leave.</p>
      <div class="info-card">
        <h3>Appointment Details</h3>
        <div class="info-row"><span class="info-label">Doctor</span><span class="info-value">${appt.doctorName}</span></div>
        <div class="info-row"><span class="info-label">🕐 Time</span><span class="info-value" style="color:#d97706; font-size:16px;">${appt.appointmentTime}</span></div>
        <div class="info-row"><span class="info-label">📅 Date</span><span class="info-value">${appt.appointmentDate}</span></div>
        ${appt.branchName ? `<div class="info-row"><span class="info-label">📍 Branch</span><span class="info-value">${appt.branchName}</span></div>` : ""}
      </div>
      <center><a href="https://priscripto.com/ViewCanceling" class="btn" style="background: linear-gradient(135deg, #d97706, #b45309);">Get Directions</a></center>
    </div>`);
}
// ─── 5. Cancellation Email ────────────────────────────────────────────────
export function cancelledTemplate(appt: AppointmentDetails & { reason?: string }): string {
  return wrap(`
    <div class="header" style="background: linear-gradient(135deg, #dc2626, #b91c1c);">
      <h1>🏥 Priscripto</h1>
      <p>Hospital Management System</p>
      <span class="header-badge">❌ Appointment Cancelled</span>
    </div>
    <div class="body">
      <p class="greeting">Appointment Cancelled</p>
      <p class="lead">Dear <strong>${appt.patientName}</strong>, your appointment has been cancelled. We're sorry for any inconvenience.</p>
      <div class="info-card">
        <h3>Cancelled Appointment</h3>
        <div class="info-row"><span class="info-label">Doctor</span><span class="info-value">${appt.doctorName}</span></div>
        <div class="info-row"><span class="info-label">Department</span><span class="info-value">${appt.department}</span></div>
        <div class="info-row"><span class="info-label">📅 Date</span><span class="info-value">${appt.appointmentDate}</span></div>
        <div class="info-row"><span class="info-label">🕐 Time</span><span class="info-value">${appt.appointmentTime}</span></div>
        ${appt.reason ? `<div class="info-row"><span class="info-label">Reason</span><span class="info-value">${appt.reason}</span></div>` : ""}
      </div>
      <div class="highlight-box" style="background: linear-gradient(135deg, #fef2f2, #fee2e2); border-color: #ef4444;">
        <p style="color: #991b1b;">If you did not cancel this appointment or need assistance, please contact us immediately at <strong>support@priscripto.com</strong>.</p>
      </div>
      <p class="lead">Ready to rebook? Our doctors are available and looking forward to helping you.</p>
      <center><a href="https://priscripto.com/BookAppointment" class="btn" style="background: linear-gradient(135deg, #16a34a, #15803d);">📅 Book a New Appointment</a></center>
    </div>`);
}
// ─── 6. Rescheduled Email ─────────────────────────────────────────────────
export interface RescheduleDetails extends AppointmentDetails {
  oldDate: string;
  oldTime: string;
}
export function rescheduledTemplate(appt: RescheduleDetails): string {
  return wrap(`
    <div class="header" style="background: linear-gradient(135deg, #0891b2, #0e7490);">
      <h1>🏥 Priscripto</h1>
      <p>Hospital Management System</p>
      <span class="header-badge">🔄 Appointment Rescheduled</span>
    </div>
    <div class="body">
      <p class="greeting">Appointment Rescheduled</p>
      <p class="lead">Dear <strong>${appt.patientName}</strong>, your appointment has been successfully rescheduled. Here are the updated details.</p>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 20px 0;">
        <div class="info-card" style="margin: 0; border: 1px solid #fee2e2;">
          <h3 style="color: #dc2626;">❌ Old Schedule</h3>
          <div class="info-row"><span class="info-label">Date</span><span class="info-value" style="color:#dc2626; text-decoration:line-through;">${appt.oldDate}</span></div>
          <div class="info-row"><span class="info-label">Time</span><span class="info-value" style="color:#dc2626; text-decoration:line-through;">${appt.oldTime}</span></div>
        </div>
        <div class="info-card" style="margin: 0; border: 1px solid #d1fae5; background: #f0fdf4;">
          <h3 style="color: #16a34a;">✅ New Schedule</h3>
          <div class="info-row"><span class="info-label">Date</span><span class="info-value" style="color:#16a34a; font-size: 15px;">${appt.appointmentDate}</span></div>
          <div class="info-row"><span class="info-label">Time</span><span class="info-value" style="color:#16a34a; font-size: 15px;">${appt.appointmentTime}</span></div>
        </div>
      </div>
      <div class="info-card">
        <h3>Appointment Details</h3>
        <div class="info-row"><span class="info-label">Doctor</span><span class="info-value">${appt.doctorName}</span></div>
        <div class="info-row"><span class="info-label">Department</span><span class="info-value">${appt.department}</span></div>
        ${appt.branchName ? `<div class="info-row"><span class="info-label">📍 Branch</span><span class="info-value">${appt.branchName}</span></div>` : ""}
      </div>
      <center><a href="https://priscripto.com/ViewCanceling" class="btn" style="background: linear-gradient(135deg, #0891b2, #0e7490);">View My Appointments</a></center>
    </div>`);
}
// ─── 7. Payment Receipt ───────────────────────────────────────────────────
export interface PaymentDetails {
  receiptNumber: string;
  appointmentId: string;
  patientName: string;
  doctorName: string;
  department: string;
  amount: number;
  paymentMethod: string;
  paymentDate: string;
  paymentStatus: string;
  appointmentDate: string;
}
export function paymentReceiptTemplate(payment: PaymentDetails): string {
  const amount = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(payment.amount);
  return wrap(`
    <div class="header" style="background: linear-gradient(135deg, #059669, #047857);">
      <h1>🏥 Priscripto</h1>
      <p>Hospital Management System</p>
      <span class="header-badge">💳 Payment Receipt</span>
    </div>
    <div class="body">
      <p class="greeting">Payment Confirmed!</p>
      <p class="lead">Dear <strong>${payment.patientName}</strong>, your payment has been successfully processed. Please find your receipt below.</p>
      <div class="info-card">
        <h3>Receipt Summary</h3>
        <div class="info-row"><span class="info-label">Receipt No.</span><span class="info-value" style="color:#059669;">${payment.receiptNumber}</span></div>
        <div class="info-row"><span class="info-label">Status</span><span class="info-value"><span class="badge badge-green">✓ ${payment.paymentStatus}</span></span></div>
        <div class="info-row"><span class="info-label">Payment Date</span><span class="info-value">${payment.paymentDate}</span></div>
        <div class="info-row"><span class="info-label">Payment Method</span><span class="info-value" style="text-transform: capitalize;">${payment.paymentMethod}</span></div>
      </div>
      <table class="invoice">
        <thead>
          <tr>
            <th>Description</th>
            <th>Doctor</th>
            <th>Date</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Consultation Fee<br/><small style="color:#9ca3af;">${payment.department}</small></td>
            <td>${payment.doctorName}</td>
            <td>${payment.appointmentDate}</td>
            <td style="color: #059669; font-weight: 700;">${amount}</td>
          </tr>
          <tr>
            <td colspan="3" style="text-align: right; font-weight: 700;">Total Paid</td>
            <td style="color: #059669; font-size: 18px;">${amount}</td>
          </tr>
        </tbody>
      </table>
      <div class="highlight-box" style="background: linear-gradient(135deg, #f0fdf4, #dcfce7); border-color: #16a34a;">
        <p style="color: #15803d;">Thank you for your payment. Please keep this receipt for your records. If you have any billing questions, contact us at <strong>billing@priscripto.com</strong>.</p>
      </div>
      <center><a href="https://priscripto.com/ViewCanceling" class="btn" style="background: linear-gradient(135deg, #059669, #047857);">View My Appointments</a></center>
    </div>`);
}
// ─── 8. Doctor Notification ───────────────────────────────────────────────
export interface DoctorNotificationDetails {
  doctorName: string;
  patientName: string;
  appointmentDate: string;
  appointmentTime: string;
  department: string;
  branchName?: string;
  appointmentId: string;
}
export function doctorNotificationTemplate(details: DoctorNotificationDetails): string {
  return wrap(`
    <div class="header" style="background: linear-gradient(135deg, #7c3aed, #5b21b6);">
      <h1>🏥 Priscripto</h1>
      <p>Hospital Management System</p>
      <span class="header-badge">📋 New Appointment Booked</span>
    </div>
    <div class="body">
      <p class="greeting">New Patient Appointment</p>
      <p class="lead">Dear <strong>Dr. ${details.doctorName}</strong>, a new appointment has been booked with you. Please review the details below.</p>
      <div class="info-card">
        <h3>Appointment Details</h3>
        <div class="info-row"><span class="info-label">Patient</span><span class="info-value">${details.patientName}</span></div>
        <div class="info-row"><span class="info-label">📅 Date</span><span class="info-value">${details.appointmentDate}</span></div>
        <div class="info-row"><span class="info-label">🕐 Time</span><span class="info-value" style="color:#7c3aed; font-size: 15px;">${details.appointmentTime}</span></div>
        <div class="info-row"><span class="info-label">Department</span><span class="info-value">${details.department}</span></div>
        ${details.branchName ? `<div class="info-row"><span class="info-label">📍 Branch</span><span class="info-value">${details.branchName}</span></div>` : ""}
      </div>
      <center><a href="https://priscripto.com/admin/dashboard" class="btn" style="background: linear-gradient(135deg, #7c3aed, #5b21b6);">View in Dashboard</a></center>
    </div>`);
}
// ─── 9. Admin Daily Summary ───────────────────────────────────────────────
export interface AdminSummaryStats {
  totalAppointments: number;
  completed: number;
  pending: number;
  cancelled: number;
  revenue: number;
  newPatients: number;
  newDoctors: number;
  paymentsReceived: number;
  date: string;
}
export function adminSummaryTemplate(stats: AdminSummaryStats): string {
  const revenue = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(stats.revenue);
  return wrap(`
    <div class="header">
      <h1>🏥 Priscripto</h1>
      <p>Daily Admin Summary — ${stats.date}</p>
      <span class="header-badge">📊 Daily Report</span>
    </div>
    <div class="body">
      <p class="greeting">Daily Summary Report</p>
      <p class="lead">Here is a comprehensive overview of today's hospital activity.</p>
      <div class="stats-grid">
        <div class="stat-box"><div class="stat-num" style="color:#2563eb;">${stats.totalAppointments}</div><div class="stat-label">Total Appointments</div></div>
        <div class="stat-box"><div class="stat-num" style="color:#059669;">${stats.completed}</div><div class="stat-label">Completed</div></div>
        <div class="stat-box"><div class="stat-num" style="color:#d97706;">${stats.pending}</div><div class="stat-label">Pending</div></div>
        <div class="stat-box"><div class="stat-num" style="color:#dc2626;">${stats.cancelled}</div><div class="stat-label">Cancelled</div></div>
      </div>
      <div class="divider"></div>
      <div class="stats-grid">
        <div class="stat-box"><div class="stat-num" style="color:#059669; font-size: 20px;">${revenue}</div><div class="stat-label">Today's Revenue</div></div>
        <div class="stat-box"><div class="stat-num" style="color:#7c3aed;">${stats.paymentsReceived}</div><div class="stat-label">Payments Received</div></div>
        <div class="stat-box"><div class="stat-num" style="color:#0891b2;">${stats.newPatients}</div><div class="stat-label">New Patients</div></div>
        <div class="stat-box"><div class="stat-num" style="color:#0891b2;">${stats.newDoctors}</div><div class="stat-label">New Doctors</div></div>
      </div>
      <center><a href="https://priscripto.com/admin/dashboard" class="btn">📊 Open Admin Dashboard</a></center>
    </div>`);
}
