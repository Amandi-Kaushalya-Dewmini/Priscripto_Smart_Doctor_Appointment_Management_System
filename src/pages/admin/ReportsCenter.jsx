import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Search, Filter, Printer, FileDown, CalendarDays,
  Users, Stethoscope, ClipboardList, Loader2, AlertCircle,
  RefreshCw,
} from "lucide-react";
import Sidebar from "../../components/admin/Sidebar";
import { supabase } from "../../lib/supabase";

const TABS = [
  { key: "appointments", label: "Appointments", Icon: ClipboardList },
  { key: "doctors",      label: "Doctors",      Icon: Stethoscope   },
  { key: "patients",     label: "Patients",      Icon: Users         },
];

const ReportsCenter = () => {
  const [activeTab,    setActiveTab]    = useState("appointments");
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState("");
  const [appointments, setAppointments] = useState([]);
  const [doctors,      setDoctors]      = useState([]);
  const [patients,     setPatients]     = useState([]);
  const [search,       setSearch]       = useState("");
  const [dateFrom,     setDateFrom]     = useState("");
  const [dateTo,       setDateTo]       = useState("");
  const [doctorFilter, setDoctorFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const load = async () => {
    try {
      setLoading(true);
      setError("");

      const [apptRes, doctorRes, patientRes] = await Promise.all([
        supabase
          .from("appointments")
          .select(`
            id, appointment_date, appointment_time, status, reason, created_at,
            patient:patient_id ( id, full_name, email, phone ),
            doctor:doctor_id  ( id, full_name, specialization, email, phone ),
            branch:branch_id  ( id, branch_name, city ),
            payment:payments  ( payment_method, payment_status, amount )
          `)
          .order("appointment_date", { ascending: false })
          .limit(500),
        supabase
          .from("doctors")
          .select("id, full_name, email, phone, specialization, join_date, status")
          .order("join_date", { ascending: false }),
        supabase
          .from("patient")
          .select("id, full_name, email, phone, registration_date, gender")
          .order("registration_date", { ascending: false }),
      ]);

      if (apptRes.error)   throw apptRes.error;
      if (doctorRes.error) throw doctorRes.error;
      if (patientRes.error) throw patientRes.error;

      setAppointments(apptRes.data   || []);
      setDoctors(doctorRes.data      || []);
      setPatients(patientRes.data    || []);
    } catch (err) {
      setError(err.message || "Failed to load reports");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  /* ── doctor filter options ── */
  const doctorOptions = useMemo(() => {
    return [...new Set(appointments.map(a => a.doctor?.full_name).filter(Boolean))];
  }, [appointments]);

  /* ── filtered appointments ── */
  const filteredAppointments = useMemo(() => {
    return appointments.filter((item) => {
      const term = search.toLowerCase();
      const patientName = item.patient?.full_name || "";
      const doctorName  = item.doctor?.full_name  || "";
      const matchesSearch =
        !term ||
        patientName.toLowerCase().includes(term) ||
        doctorName.toLowerCase().includes(term);
      const itemDate = item.appointment_date ? new Date(item.appointment_date) : null;
      const fromOk   = !dateFrom || (itemDate && itemDate >= new Date(dateFrom));
      const toOk     = !dateTo   || (itemDate && itemDate <= new Date(`${dateTo}T23:59:59`));
      const doctorOk = doctorFilter === "all" || doctorName === doctorFilter;
      const statusOk = statusFilter === "all" || item.status === statusFilter;
      return matchesSearch && fromOk && toOk && doctorOk && statusOk;
    });
  }, [appointments, search, dateFrom, dateTo, doctorFilter, statusFilter]);

  const printReport = () => window.print();

  const exportHtml = () => {
    const rows = filteredAppointments
      .map(
        (item) => {
          const payment = Array.isArray(item.payment) ? item.payment[0] : item.payment;
          return `
            <tr>
              <td>${item.id?.slice(-6)?.toUpperCase() || ""}</td>
              <td>${item.patient?.full_name || ""}</td>
              <td>${item.doctor?.full_name || ""}</td>
              <td>${item.appointment_date ? new Date(item.appointment_date).toLocaleDateString() : ""}</td>
              <td>${payment?.payment_method || ""}</td>
              <td>${payment?.payment_status || ""}</td>
              <td>${item.status || ""}</td>
            </tr>`
        }
      )
      .join("");

    const html = `
      <html>
        <head>
          <title>Appointments Report</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 32px; color: #111827; }
            h1, h2 { color: #2563eb; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #e5e7eb; padding: 10px 12px; text-align: left; }
            th { background: #f9fafb; }
          </style>
        </head>
        <body>
          <h1>Priscripto</h1>
          <h2>Appointments Report</h2>
          <p>Generated: ${new Date().toLocaleString()}</p>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Date</th>
                <th>Payment Method</th>
                <th>Payment Status</th>
                <th>Appointment Status</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </body>
      </html>`;

    const blob = new Blob([html], { type: "text/html" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href     = url;
    a.download = "appointments-report.html";
    a.click();
    URL.revokeObjectURL(url);
  };

  /* ── summary cards ── */
  const summaryCards = {
    appointments: [
      { label: "Total",     value: appointments.length,                                                          Icon: CalendarDays },
      { label: "Confirmed", value: appointments.filter(a => a.status === "confirmed").length,                    Icon: ClipboardList },
      { label: "Pending",   value: appointments.filter(a => a.status === "pending").length,                      Icon: Filter       },
      { label: "Cancelled", value: appointments.filter(a => a.status === "cancelled").length,                    Icon: AlertCircle  },
    ],
    doctors:  [{ label: "Total Doctors",  value: doctors.length,  Icon: Stethoscope }],
    patients: [{ label: "Total Patients", value: patients.length, Icon: Users       }],
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <div className="fixed top-0 left-0 h-screen w-64 z-50"><Sidebar /></div>

      <div className="ml-64 flex-1 p-6 lg:p-8">
        <style>{`
          @media print {
            .no-print, .sidebar-print-hide { display: none !important; }
            body { background: white !important; }
          }
        `}</style>

        <div className="flex items-center justify-between mb-8 no-print">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Reports &amp; Documents Center</h1>
            <p className="text-gray-500 mt-1 text-sm">Search, filter, print, and export operational reports</p>
          </div>
          <div className="flex gap-2">
            <button onClick={load} className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50 text-sm font-medium transition-all">
              <RefreshCw size={15} /> Refresh
            </button>
            <button onClick={printReport} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-all">
              <Printer size={15} /> Print
            </button>
            <button onClick={exportHtml} className="flex items-center gap-2 px-4 py-2.5 bg-gray-800 text-white rounded-xl text-sm font-medium hover:bg-gray-900 transition-all">
              <FileDown size={15} /> Download
            </button>
          </div>
        </div>

        <div className="flex gap-3 mb-6 no-print">
          {TABS.map(({ key, label, Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                activeTab === key ? "bg-blue-600 text-white" : "bg-white text-gray-600 border border-gray-200"
              }`}
            >
              <Icon size={15} /> {label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-6 no-print">
          {(summaryCards[activeTab] || []).map(({ label, value, Icon }) => (
            <div key={label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-center justify-between mb-3">
                <Icon size={18} className="text-blue-600" />
                <span className="text-xs text-gray-400 uppercase tracking-widest">Live</span>
              </div>
              <p className="text-3xl font-bold text-gray-800">{value}</p>
              <p className="text-sm text-gray-500 mt-1">{label}</p>
            </div>
          ))}
        </div>

        {/* Filters — appointments only */}
        {activeTab === "appointments" && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-6 no-print">
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-3">
              <div className="lg:col-span-2 flex items-center gap-2 bg-gray-50 px-4 py-2.5 rounded-xl">
                <Search size={16} className="text-gray-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by patient or doctor"
                  className="w-full bg-transparent outline-none text-sm text-gray-700"
                />
              </div>
              <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm" />
              <input type="date" value={dateTo}   onChange={(e) => setDateTo(e.target.value)}   className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm" />
              <select value={doctorFilter} onChange={(e) => setDoctorFilter(e.target.value)} className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm">
                <option value="all">All Doctors</option>
                {doctorOptions.map((doc) => (
                  <option key={doc} value={doc}>{doc}</option>
                ))}
              </select>
            </div>
            <div className="mt-3 flex items-center gap-3">
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm">
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
                <option value="rescheduled">Rescheduled</option>
              </select>
              <div className="text-xs text-gray-400 flex items-center gap-2">
                <Filter size={14} /> Filters apply to appointment records only.
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-24 text-gray-400 gap-3">
            <Loader2 className="animate-spin" size={28} />
            <span className="text-sm">Loading reports...</span>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-24 text-red-400 gap-2">
            <AlertCircle size={36} />
            <p className="text-sm">{error}</p>
            <button onClick={load} className="text-blue-600 text-sm underline mt-1">Retry</button>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[760px]">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    {activeTab === "appointments" &&
                      ["ID", "Patient", "Doctor", "Branch", "Date", "Payment Method", "Payment Status", "Status"].map((head) => (
                        <th key={head} className="px-5 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">{head}</th>
                      ))}
                    {activeTab === "doctors" &&
                      ["Name", "Email", "Phone", "Specialization", "Status"].map((head) => (
                        <th key={head} className="px-5 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">{head}</th>
                      ))}
                    {activeTab === "patients" &&
                      ["Name", "Email", "Phone", "Gender"].map((head) => (
                        <th key={head} className="px-5 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">{head}</th>
                      ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {activeTab === "appointments" && (
                    filteredAppointments.length === 0 ? (
                      <tr><td colSpan={8} className="text-center py-16 text-gray-300">
                        <ClipboardList size={48} className="mx-auto mb-3" /><p className="text-sm">No records found</p>
                      </td></tr>
                    ) : filteredAppointments.map((row) => {
                      const payment = Array.isArray(row.payment) ? row.payment[0] : row.payment;
                      return (
                        <tr key={row.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-5 py-4 text-sm font-semibold text-gray-800 font-mono">{row.id?.slice(-6)?.toUpperCase()}</td>
                          <td className="px-5 py-4 text-sm text-gray-700">{row.patient?.full_name || "—"}</td>
                          <td className="px-5 py-4 text-sm text-gray-700">{row.doctor?.full_name  || "—"}</td>
                          <td className="px-5 py-4 text-sm text-gray-700">{row.branch?.branch_name || "—"}</td>
                          <td className="px-5 py-4 text-sm text-gray-700">
                            {row.appointment_date ? new Date(row.appointment_date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—"}
                          </td>
                          <td className="px-5 py-4 text-sm text-gray-700 capitalize">{payment?.payment_method  || "—"}</td>
                          <td className="px-5 py-4 text-sm text-gray-700 capitalize">{payment?.payment_status  || "—"}</td>
                          <td className="px-5 py-4">
                            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                              row.status === "confirmed"   ? "bg-emerald-100 text-emerald-700" :
                              row.status === "cancelled"   ? "bg-red-100 text-red-600"         :
                              row.status === "completed"   ? "bg-blue-100 text-blue-700"       :
                              row.status === "rescheduled" ? "bg-violet-100 text-violet-700"   :
                              "bg-amber-100 text-amber-700"
                            }`}>{row.status || "pending"}</span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                  {activeTab === "doctors" && (
                    doctors.length === 0 ? (
                      <tr><td colSpan={5} className="text-center py-16 text-gray-300">
                        <Stethoscope size={48} className="mx-auto mb-3" /><p className="text-sm">No doctors found</p>
                      </td></tr>
                    ) : doctors.map((row) => (
                      <tr key={row.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-5 py-4 text-sm font-semibold text-gray-800">{row.full_name || "—"}</td>
                        <td className="px-5 py-4 text-sm text-gray-700">{row.email || "—"}</td>
                        <td className="px-5 py-4 text-sm text-gray-700">{row.phone || "—"}</td>
                        <td className="px-5 py-4 text-sm text-gray-700">{row.specialization || "—"}</td>
                        <td className="px-5 py-4 text-sm text-gray-700 capitalize">{row.status || "active"}</td>
                      </tr>
                    ))
                  )}
                  {activeTab === "patients" && (
                    patients.length === 0 ? (
                      <tr><td colSpan={4} className="text-center py-16 text-gray-300">
                        <Users size={48} className="mx-auto mb-3" /><p className="text-sm">No patients found</p>
                      </td></tr>
                    ) : patients.map((row) => (
                      <tr key={row.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-5 py-4 text-sm font-semibold text-gray-800">{row.full_name || "—"}</td>
                        <td className="px-5 py-4 text-sm text-gray-700">{row.email || "—"}</td>
                        <td className="px-5 py-4 text-sm text-gray-700">{row.phone || "—"}</td>
                        <td className="px-5 py-4 text-sm text-gray-700 capitalize">{row.gender || "—"}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportsCenter;
