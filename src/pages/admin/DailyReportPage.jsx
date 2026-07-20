import React, { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import {
    CalendarDays, Printer, FileDown, Loader2, AlertCircle,
    Clock, CheckCircle2, XCircle, Activity, Heart, ArrowUpRight
} from "lucide-react";
import Layout from "../../components/admin/Layout";
import { supabase } from "../../lib/supabase";
import { triggerPrint, exportToCSV, exportToExcel, exportToPDF } from "../../lib/exportUtils";
// Status colors mapping
const statusStyles = {
    pending: { label: "Pending", bg: "bg-amber-50 text-amber-700 border-amber-200", icon: Clock },
    confirmed: { label: "Confirmed", bg: "bg-blue-50 text-blue-700 border-blue-200", icon: Activity },
    completed: { label: "Completed", bg: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: CheckCircle2 },
    cancelled: { label: "Cancelled", bg: "bg-red-50 text-red-700 border-red-200", icon: XCircle },
    rescheduled: { label: "Rescheduled", bg: "bg-purple-50 text-purple-700 border-purple-200", icon: Clock },
};
const getStatusStyle = (s) => statusStyles[s?.toLowerCase()] || { label: s, bg: "bg-gray-50 text-gray-700 border-gray-200", icon: Activity };
const DailyReportPage = () => {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [appointments, setAppointments] = useState([]);
    // Timezone-safe local ISO string (YYYY-MM-DD)
    const todayStr = useMemo(() => {
        const tzOffset = new Date().getTimezoneOffset() * 60000;
        return new Date(Date.now() - tzOffset).toISOString().split("T")[0];
    }, []);
    const loadDailyData = async () => {
        try {
            setLoading(true);
            setError(null);
            // Query appointments for today's date
            const { data, error: apptError } = await supabase
                .from("appointments")
                .select(`
          id, appointment_date, appointment_time, status, reason, created_at,
          patient:patient_id ( id, full_name, email, phone ),
          doctor:doctor_id ( id, full_name, specialization ),
          payment:payments ( payment_method, payment_status, amount )
        `)
                .eq("appointment_date", todayStr)
                .order("appointment_time", { ascending: true });
            if (apptError) throw apptError;
            setAppointments(data || []);
        } catch (err) {
            console.error("Daily report load error:", err);
            setError("Failed to retrieve today's appointments.");
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        loadDailyData();
    }, [todayStr]);
    // Compute Card Metrics
    const metrics = useMemo(() => {
        const total = appointments.length;
        const pending = appointments.filter(a => a.status === "pending").length;
        const confirmed = appointments.filter(a => a.status === "confirmed").length;
        const completed = appointments.filter(a => a.status === "completed").length;
        const cancelled = appointments.filter(a => a.status === "cancelled").length;
        return [
            { label: "Today's Bookings", value: total, color: "text-blue-600 bg-blue-50 border-blue-100", icon: CalendarDays },
            { label: "Pending Review", value: pending, color: "text-amber-600 bg-amber-50 border-amber-100", icon: Clock },
            { label: "Confirmed Appointments", value: confirmed, color: "text-blue-500 bg-indigo-50 border-indigo-100", icon: Activity },
            { label: "Completed Visits", value: completed, color: "text-emerald-600 bg-emerald-50 border-emerald-100", icon: CheckCircle2 },
            { label: "Cancelled Bookings", value: cancelled, color: "text-red-600 bg-red-50 border-red-100", icon: XCircle }
        ];
    }, [appointments]);
    // Export details
    const exportCols = [
        { key: "id", label: "Appointment ID" },
        { key: "patient_name", label: "Patient" },
        { key: "doctor_name", label: "Doctor" },
        { key: "department", label: "Department" },
        { key: "appointment_time", label: "Time" },
        { key: "status", label: "Status" }
    ];
    const getMappedExportData = () => {
        return appointments.map(a => ({
            id: a.id,
            patient_name: a.patient?.full_name || "Unknown",
            doctor_name: a.doctor?.full_name || "Unknown",
            department: a.doctor?.specialization || "General",
            appointment_time: a.appointment_time?.slice(0, 5) || "",
            status: a.status || "pending"
        }));
    };
    const handleCSVExport = () => {
        exportToCSV(getMappedExportData(), exportCols, `daily_report_${todayStr}`);
    };
    const handleExcelExport = () => {
        exportToExcel(getMappedExportData(), exportCols, "Daily Appointment Report", { Date: todayStr }, `daily_report_${todayStr}`);
    };
    const handlePDFExport = () => {
        const summary = {
            "Today's Appointments": appointments.length,
            "Completed": appointments.filter(a => a.status === "completed").length,
            "Pending": appointments.filter(a => a.status === "pending").length
        };
        exportToPDF(getMappedExportData(), exportCols, "Daily Appointment Report", { Date: todayStr }, summary, `daily_report_${todayStr}`);
    };
    return (
        <Layout>
            <div className="p-8 max-w-7xl mx-auto space-y-6">

                {/* Breadcrumb & Header Toolbar */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 pb-5 no-print">
                    <div>
                        <div className="flex items-center gap-2 text-sm text-gray-400 mb-1">
                            <span>Admin</span>
                            <span>/</span>
                            <span>Reports</span>
                            <span>/</span>
                            <span className="text-blue-600 font-semibold">Daily Appointment Report</span>
                        </div>
                        <h1 className="text-3xl font-extrabold text-gray-800 tracking-tight">Daily Appointment Report</h1>
                        <p className="text-sm text-gray-500 mt-1">Real-time appointments scheduled for today: <span className="font-semibold text-blue-600">{todayStr}</span></p>
                    </div>
                    {/* Export Toolbar */}
                    <div className="flex flex-wrap items-center gap-2">
                        <button onClick={() => triggerPrint("Daily Appointment Report")} className="flex items-center gap-2 bg-white text-gray-700 px-4 py-2 rounded-xl shadow-sm border border-gray-200 hover:bg-gray-50 transition-all font-medium text-sm cursor-pointer">
                            <Printer size={16} />
                            <span>Print</span>
                        </button>
                        <button onClick={handleCSVExport} className="flex items-center gap-2 bg-white text-gray-700 px-4 py-2 rounded-xl shadow-sm border border-gray-200 hover:bg-gray-50 transition-all font-medium text-sm cursor-pointer">
                            <FileDown size={16} />
                            <span>CSV</span>
                        </button>
                        <button onClick={handleExcelExport} className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-xl shadow-sm hover:bg-emerald-700 transition-all font-medium text-sm cursor-pointer">
                            <FileDown size={16} />
                            <span>Excel</span>
                        </button>
                        <button onClick={handlePDFExport} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl shadow-sm hover:bg-blue-700 transition-all font-medium text-sm cursor-pointer">
                            <FileDown size={16} />
                            <span>PDF</span>
                        </button>
                    </div>
                </div>
                {/* Printed View Header */}
                <div className="print-only mb-6">
                    <h1 className="text-2xl font-bold text-blue-900">PRISCRIPTO HOSPITAL</h1>
                    <h2 className="text-lg font-semibold mt-1">Daily Appointment Report</h2>
                    <p className="text-sm text-gray-600 mt-0.5">Date: {todayStr} | Generated: {new Date().toLocaleString()}</p>
                </div>
                {/* Error Alert */}
                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-2xl p-5 flex items-start gap-3 text-red-700 no-print">
                        <AlertCircle className="flex-shrink-0 mt-0.5" size={18} />
                        <div>
                            <h4 className="font-bold">Database Error</h4>
                            <p className="text-sm mt-1">{error}</p>
                            <button onClick={loadDailyData} className="text-sm underline mt-2 font-semibold">Retry connection</button>
                        </div>
                    </div>
                )}
                {/* Metrics Cards Deck */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                    {metrics.map((card, idx) => {
                        const Icon = card.icon;
                        return (
                            <motion.div
                                key={card.label}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: idx * 0.05 }}
                                className={`bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center justify-between relative overflow-hidden`}
                            >
                                <div className="space-y-1 z-10">
                                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{card.label}</p>
                                    <p className="text-3xl font-extrabold text-gray-800">{loading ? "..." : card.value}</p>
                                </div>
                                <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${card.color} z-10`}>
                                    <Icon size={20} />
                                </div>
                                {/* Decorative card gradient background */}
                                <div className="absolute right-0 bottom-0 w-16 h-16 bg-gradient-to-br from-gray-50/10 to-gray-100/50 rounded-tl-full pointer-events-none" />
                            </motion.div>
                        );
                    })}
                </div>
                {/* Table List Section */}
                {loading ? (
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden p-6 space-y-4">
                        <div className="flex gap-4 items-center">
                            <div className="h-4 bg-gray-200 rounded w-1/3 animate-pulse" />
                        </div>
                        {[...Array(4)].map((_, i) => (
                            <div key={i} className="h-10 bg-gray-100 rounded animate-pulse w-full" />
                        ))}
                    </div>
                ) : (
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between no-print">
                            <h2 className="text-base font-bold text-gray-800">Scheduled Logs</h2>
                            <span className="text-xs font-semibold bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">{appointments.length} Appointments</span>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-gray-50 border-b border-gray-100">
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Appointment ID</th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Patient</th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Doctor</th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Department</th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Time</th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {appointments.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="px-6 py-16 text-center text-gray-400">
                                                <div className="flex flex-col items-center justify-center">
                                                    <Heart size={44} className="text-gray-300 mb-2.5" />
                                                    <h4 className="font-bold text-gray-600 text-base">No appointments today</h4>
                                                    <p className="text-sm text-gray-400 mt-1">There are no patient visits scheduled on the calendar for today.</p>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        appointments.map((appt, idx) => {
                                            const style = getStatusStyle(appt.status);
                                            const Icon = style.icon;

                                            return (
                                                <motion.tr
                                                    key={appt.id}
                                                    initial={{ opacity: 0, y: 3 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    transition={{ delay: idx * 0.04 }}
                                                    className="hover:bg-gray-50/50 transition-colors"
                                                >
                                                    <td className="px-6 py-4 font-mono text-xs font-semibold text-gray-600">
                                                        APT-{String(appt.id).padStart(4, "0")}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <p className="font-semibold text-gray-800 text-sm">{appt.patient?.full_name || "Unknown"}</p>
                                                        <p className="text-xs text-gray-400 font-medium">{appt.patient?.email || ""}</p>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <p className="font-semibold text-gray-800 text-sm">{appt.doctor?.full_name || "—"}</p>
                                                    </td>
                                                    <td className="px-6 py-4 text-sm text-gray-600">
                                                        {appt.doctor?.specialization || "General"}
                                                    </td>
                                                    <td className="px-6 py-4 font-semibold text-sm text-gray-700">
                                                        {appt.appointment_time?.slice(0, 5) || ""}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className={`flex items-center gap-1.5 w-fit px-2.5 py-1 rounded-full text-xs font-semibold border ${style.bg}`}>
                                                            <Icon size={12} className="flex-shrink-0" />
                                                            {style.label}
                                                        </span>
                                                    </td>
                                                </motion.tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
};
export default DailyReportPage;