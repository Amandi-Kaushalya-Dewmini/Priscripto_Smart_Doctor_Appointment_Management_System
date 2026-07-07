import React, { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import {
    Calendar, Search, Filter, Printer, FileDown,
    ChevronLeft, ChevronRight, ChevronsUpDown, Loader2,
    AlertCircle, ClipboardList, Info
} from "lucide-react";
import Layout from "../../components/admin/Layout";
import { supabase } from "../../lib/supabase";
import { triggerPrint, exportToCSV, exportToExcel, exportToPDF } from "../../lib/exportUtils";
// Status styles mapping
const statusMap = {
    pending: "bg-amber-100 text-amber-800 border-amber-200",
    confirmed: "bg-blue-100 text-blue-800 border-blue-200",
    completed: "bg-emerald-100 text-emerald-800 border-emerald-200",
    cancelled: "bg-red-100 text-red-800 border-red-200",
    rescheduled: "bg-purple-100 text-purple-800 border-purple-200",
};
const payStatusMap = {
    completed: "text-emerald-600 bg-emerald-50 border-emerald-200",
    pending: "text-amber-600 bg-amber-50 border-amber-200",
    refunded: "text-gray-600 bg-gray-50 border-gray-200",
};
const PAGE_SIZE = 10;
const AppointmentReportPage = () => {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Data lists
    const [appointments, setAppointments] = useState([]);
    const [doctors, setDoctors] = useState([]);

    // Filter states
    const [search, setSearch] = useState("");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [selectedDoctor, setSelectedDoctor] = useState("all");
    const [selectedDept, setSelectedDept] = useState("all");
    const [selectedStatus, setSelectedStatus] = useState("all");
    // Sorting
    const [sortField, setSortField] = useState("appointment_date");
    const [sortAsc, setSortAsc] = useState(false);
    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    // Fetch initial raw data
    const loadData = async () => {
        try {
            setLoading(true);
            setError(null);
            // Query appointments and doctors in parallel
            const [apptRes, docRes] = await Promise.all([
                supabase
                    .from("appointments")
                    .select(`
            id, appointment_date, appointment_time, status, reason, created_at,
            patient:patient_id ( id, full_name, email, phone ),
            doctor:doctor_id ( id, full_name, specialization ),
            payment:payments ( payment_method, payment_status, amount )
          `)
                    .order("appointment_date", { ascending: false }),
                supabase
                    .from("doctors")
                    .select("id, full_name, specialization")
                    .order("full_name")
            ]);
            if (apptRes.error) throw appptRes.error;
            if (docRes.error) throw docRes.error;
            setAppointments(apptRes.data || []);
            setDoctors(docRes.data || []);
        } catch (err) {
            console.error("Error loading data:", err);
            setError("Failed to fetch appointment details from the server.");
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        loadData();
    }, []);
    // Compute unique departments (specializations)
    const departments = useMemo(() => {
        const depts = doctors.map(d => d.specialization).filter(Boolean);
        return ["all", ...new Set(depts)];
    }, [doctors]);
    // Filtered Appointments
    const filteredAppointments = useMemo(() => {
        return appointments.filter((item) => {
            const term = search.toLowerCase();
            const patientName = item.patient?.full_name || "";
            const doctorName = item.doctor?.full_name || "";
            const reason = item.reason || "";
            const apptId = String(item.id || "");

            const matchesSearch =
                !term ||
                patientName.toLowerCase().includes(term) ||
                doctorName.toLowerCase().includes(term) ||
                reason.toLowerCase().includes(term) ||
                apptId.includes(term);
            const itemDate = item.appointment_date ? new Date(item.appointment_date) : null;
            const matchesFrom = !dateFrom || (itemDate && itemDate >= new Date(dateFrom));
            // End date matches up to 23:59:59
            const matchesTo = !dateTo || (itemDate && itemDate <= new Date(`${dateTo}T23:59:59`));

            const matchesDoctor = selectedDoctor === "all" || String(item.doctor?.id) === selectedDoctor;
            const matchesDept = selectedDept === "all" || item.doctor?.specialization === selectedDept;
            const matchesStatus = selectedStatus === "all" || (item.status || "").toLowerCase() === selectedStatus.toLowerCase();
            return matchesSearch && matchesFrom && matchesTo && matchesDoctor && matchesDept && matchesStatus;
        });
    }, [appointments, search, dateFrom, dateTo, selectedDoctor, selectedDept, selectedStatus]);
    // Sorted Appointments
    const sortedAppointments = useMemo(() => {
        const sorted = [...filteredAppointments];
        sorted.sort((a, b) => {
            let aField = a[sortField];
            let bField = b[sortField];
            // Handle nested fields
            if (sortField === "patient_name") {
                aField = a.patient?.full_name || "";
                bField = b.patient?.full_name || "";
            } else if (sortField === "doctor_name") {
                aField = a.doctor?.full_name || "";
                bField = b.doctor?.full_name || "";
            } else if (sortField === "department") {
                aField = a.doctor?.specialization || "";
                bField = b.doctor?.specialization || "";
            }
            if (aField < bField) return sortAsc ? -1 : 1;
            if (aField > bField) return sortAsc ? 1 : -1;
            return 0;
        });
        return sorted;
    }, [filteredAppointments, sortField, sortAsc]);
    // Paginated data
    const paginatedAppointments = useMemo(() => {
        const startIndex = (currentPage - 1) * PAGE_SIZE;
        return sortedAppointments.slice(startIndex, startIndex + PAGE_SIZE);
    }, [sortedAppointments, currentPage]);
    const totalPages = Math.ceil(sortedAppointments.length / PAGE_SIZE) || 1;
    // Toggle sort order
    const requestSort = (field) => {
        if (sortField === field) {
            setSortAsc(!sortAsc);
        } else {
            setSortField(field);
            setSortAsc(true);
        }
    };
    // Export Columns definition
    const exportCols = [
        { key: "id", label: "Appointment ID" },
        { key: "patient_name", label: "Patient Name" },
        { key: "doctor_name", label: "Doctor Name" },
        { key: "department", label: "Department" },
        { key: "appointment_date", label: "Appointment Date", type: "date" },
        { key: "appointment_time", label: "Appointment Time" },
        { key: "status", label: "Status" },
        { key: "payment_status", label: "Payment Status" }
    ];
    // Map row objects for exports
    const getMappedExportData = () => {
        return sortedAppointments.map(a => {
            const paymentObj = Array.isArray(a.payment) ? a.payment[0] : a.payment;
            return {
                id: a.id,
                patient_name: a.patient?.full_name || "Unknown",
                doctor_name: a.doctor?.full_name || "Unknown",
                department: a.doctor?.specialization || "General",
                appointment_date: a.appointment_date,
                appointment_time: a.appointment_time?.slice(0, 5) || "",
                status: a.status || "pending",
                payment_status: paymentObj?.payment_status || "pending"
            };
        });
    };
    // Active filters label object for exports
    const getAppliedFiltersLabels = () => {
        const labels = {};
        if (dateFrom) labels["From Date"] = dateFrom;
        if (dateTo) labels["To Date"] = dateTo;
        if (selectedDoctor !== "all") {
            const doc = doctors.find(d => String(d.id) === selectedDoctor);
            labels["Doctor"] = doc ? doc.full_name : selectedDoctor;
        }
        if (selectedDept !== "all") labels["Department"] = selectedDept;
        if (selectedStatus !== "all") labels["Status"] = selectedStatus;
        return labels;
    };
    // Handle Export Triggers
    const handleCSVExport = () => {
        const data = getMappedExportData();
        exportToCSV(data, exportCols, "appointment_report");
    };
    const handleExcelExport = () => {
        const data = getMappedExportData();
        exportToExcel(data, exportCols, "Appointment Report", getAppliedFiltersLabels(), "appointment_report");
    };
    const handlePDFExport = () => {
        const data = getMappedExportData();
        const statsSummary = {
            "Total Appointments": sortedAppointments.length,
            "Completed": sortedAppointments.filter(a => a.status === "completed").length,
            "Cancelled": sortedAppointments.filter(a => a.status === "cancelled").length
        };
        exportToPDF(data, exportCols, "Appointment Report", getAppliedFiltersLabels(), statsSummary, "appointment_report");
    };
    const handlePrint = () => {
        triggerPrint("Appointment Report");
    };
    return (
        <Layout>
            <div className="p-8 max-w-7xl mx-auto space-y-6">

                {/* Breadcrumbs & Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 pb-5 no-print">
                    <div>
                        <div className="flex items-center gap-2 text-sm text-gray-400 mb-1">
                            <span>Admin</span>
                            <span>/</span>
                            <span>Reports</span>
                            <span>/</span>
                            <span className="text-blue-600 font-semibold">Appointment Report</span>
                        </div>
                        <h1 className="text-3xl font-extrabold text-gray-800 tracking-tight">Appointment Report</h1>
                        <p className="text-sm text-gray-500 mt-1">Review, filter, and export clinic appointment records</p>
                    </div>
                    {/* Export Toolbar */}
                    <div className="flex flex-wrap items-center gap-2">
                        <button onClick={handlePrint} className="flex items-center gap-2 bg-white text-gray-700 px-4 py-2 rounded-xl shadow-sm border border-gray-200 hover:bg-gray-50 transition-all font-medium text-sm cursor-pointer">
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
                {/* Printable Header Info (only shown on page print) */}
                <div className="print-only mb-6">
                    <h1 className="text-2xl font-bold text-blue-900">PRISCRIPTO HOSPITAL</h1>
                    <h2 className="text-lg font-semibold mt-1">Appointment Report</h2>
                    <p className="text-xs text-gray-500 mt-1">Generated: {new Date().toLocaleString()}</p>
                    {Object.keys(getAppliedFiltersLabels()).length > 0 && (
                        <div className="text-xs text-gray-700 mt-2 bg-gray-50 p-2 border border-gray-200 rounded">
                            <span className="font-semibold">Applied Filters:</span>{" "}
                            {Object.entries(getAppliedFiltersLabels()).map(([k, v]) => `${k}: ${v}`).join(" | ")}
                        </div>
                    )}
                </div>
                {/* Filters Panel */}
                <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-4 no-print">
                    <div className="flex items-center gap-2 font-bold text-gray-800 pb-2 border-b border-gray-50">
                        <Filter size={18} className="text-blue-500" />
                        <span>Report Filters</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                        {/* Search */}
                        <div className="relative">
                            <Search className="absolute left-3.5 top-3.5 text-gray-400" size={16} />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                                placeholder="Search patient, doctor, ID..."
                                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 hover:bg-gray-100/70 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-sm transition-all"
                            />
                        </div>
                        {/* Date From */}
                        <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-1 hover:bg-gray-100/70 transition-all">
                            <Calendar size={15} className="text-gray-400 mr-2 flex-shrink-0" />
                            <div className="w-full">
                                <span className="text-[10px] text-gray-400 block -mb-0.5">Start Date</span>
                                <input
                                    type="date"
                                    value={dateFrom}
                                    onChange={(e) => { setDateFrom(e.target.value); setCurrentPage(1); }}
                                    className="w-full text-sm bg-transparent outline-none focus:ring-0 p-0 text-gray-700"
                                />
                            </div>
                        </div>
                        {/* Date To */}
                        <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-1 hover:bg-gray-100/70 transition-all">
                            <Calendar size={15} className="text-gray-400 mr-2 flex-shrink-0" />
                            <div className="w-full">
                                <span className="text-[10px] text-gray-400 block -mb-0.5">End Date</span>
                                <input
                                    type="date"
                                    value={dateTo}
                                    onChange={(e) => { setDateTo(e.target.value); setCurrentPage(1); }}
                                    className="w-full text-sm bg-transparent outline-none focus:ring-0 p-0 text-gray-700"
                                />
                            </div>
                        </div>
                        {/* Doctor */}
                        <div className="flex flex-col bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-1 hover:bg-gray-100/70 transition-all">
                            <span className="text-[10px] text-gray-400 block">Doctor</span>
                            <select
                                value={selectedDoctor}
                                onChange={(e) => { setSelectedDoctor(e.target.value); setCurrentPage(1); }}
                                className="w-full text-sm bg-transparent outline-none focus:ring-0 p-0 text-gray-700 font-medium cursor-pointer"
                            >
                                <option value="all">All Doctors</option>
                                {doctors.map(d => (
                                    <option key={d.id} value={d.id}>{d.full_name}</option>
                                ))}
                            </select>
                        </div>
                        {/* Department */}
                        <div className="flex flex-col bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-1 hover:bg-gray-100/70 transition-all">
                            <span className="text-[10px] text-gray-400 block">Department</span>
                            <select
                                value={selectedDept}
                                onChange={(e) => { setSelectedDept(e.target.value); setCurrentPage(1); }}
                                className="w-full text-sm bg-transparent outline-none focus:ring-0 p-0 text-gray-700 font-medium cursor-pointer"
                            >
                                <option value="all">All Departments</option>
                                {departments.filter(d => d !== "all").map(dept => (
                                    <option key={dept} value={dept}>{dept}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    {/* Status Chips Row */}
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-50">
                        <span className="text-xs text-gray-500 font-medium mr-2">Status:</span>
                        {["all", "pending", "confirmed", "completed", "cancelled", "rescheduled"].map((status) => (
                            <button
                                key={status}
                                onClick={() => { setSelectedStatus(status); setCurrentPage(1); }}
                                className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer ${selectedStatus === status
                                        ? "bg-blue-600 border-blue-600 text-white shadow-sm"
                                        : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
                                    }`}
                            >
                                {status.charAt(0).toUpperCase() + status.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>
                {/* Error view */}
                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-2xl p-5 flex items-start gap-3 text-red-700">
                        <AlertCircle className="flex-shrink-0 mt-0.5" size={18} />
                        <div>
                            <h4 className="font-bold">Database Query Error</h4>
                            <p className="text-sm mt-1">{error}</p>
                            <button onClick={loadData} className="text-sm underline mt-2 font-semibold">Retry connection</button>
                        </div>
                    </div>
                )}
                {/* Loading skeleton */}
                {loading ? (
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                        <div className="h-12 bg-gray-50 border-b border-gray-100 flex items-center px-6">
                            <div className="h-4 bg-gray-200 rounded w-48 animate-pulse" />
                        </div>
                        <div className="p-6 space-y-4">
                            {[...Array(6)].map((_, i) => (
                                <div key={i} className="flex gap-4 items-center">
                                    <div className="w-10 h-10 rounded-xl bg-gray-100 animate-pulse flex-shrink-0" />
                                    <div className="flex-1 grid grid-cols-5 gap-4">
                                        <div className="h-4 bg-gray-100 rounded animate-pulse" />
                                        <div className="h-4 bg-gray-100 rounded animate-pulse" />
                                        <div className="h-4 bg-gray-100 rounded animate-pulse" />
                                        <div className="h-4 bg-gray-100 rounded animate-pulse" />
                                        <div className="h-4 bg-gray-100 rounded animate-pulse" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    /* Table Section */
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

                        {/* Table wrapper for responsiveness */}
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-gray-50 border-b border-gray-100">
                                        <th onClick={() => requestSort("id")} className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none no-print">
                                            <div className="flex items-center gap-1.5">
                                                <span>Appointment ID</span>
                                                <ChevronsUpDown size={12} className="text-gray-400" />
                                            </div>
                                        </th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider print-only">
                                            Appointment ID
                                        </th>
                                        <th onClick={() => requestSort("patient_name")} className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none">
                                            <div className="flex items-center gap-1.5">
                                                <span>Patient</span>
                                                <ChevronsUpDown size={12} className="text-gray-400 no-print" />
                                            </div>
                                        </th>
                                        <th onClick={() => requestSort("doctor_name")} className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none">
                                            <div className="flex items-center gap-1.5">
                                                <span>Doctor</span>
                                                <ChevronsUpDown size={12} className="text-gray-400 no-print" />
                                            </div>
                                        </th>
                                        <th onClick={() => requestSort("department")} className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none">
                                            <div className="flex items-center gap-1.5">
                                                <span>Department</span>
                                                <ChevronsUpDown size={12} className="text-gray-400 no-print" />
                                            </div>
                                        </th>
                                        <th onClick={() => requestSort("appointment_date")} className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none">
                                            <div className="flex items-center gap-1.5">
                                                <span>Date & Time</span>
                                                <ChevronsUpDown size={12} className="text-gray-400 no-print" />
                                            </div>
                                        </th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Payment</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {paginatedAppointments.length === 0 ? (
                                        <tr>
                                            <td colSpan={7} className="px-6 py-16 text-center text-gray-400">
                                                <div className="flex flex-col items-center justify-center">
                                                    <ClipboardList size={48} className="text-gray-300 mb-3" />
                                                    <h4 className="font-bold text-gray-600 text-base">No appointments found</h4>
                                                    <p className="text-sm text-gray-400 mt-1 max-w-xs">No records match the applied filters. Try adjusting dates or search terms.</p>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        paginatedAppointments.map((appt, idx) => {
                                            const payObj = Array.isArray(appt.payment) ? appt.payment[0] : appt.payment;
                                            const payStatus = (payObj?.payment_status || "pending").toLowerCase();
                                            const apptStatus = (appt.status || "pending").toLowerCase();

                                            return (
                                                <motion.tr
                                                    key={appt.id}
                                                    initial={{ opacity: 0, y: 4 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    transition={{ delay: idx * 0.03 }}
                                                    className="hover:bg-gray-50/50 transition-colors"
                                                >
                                                    <td className="px-6 py-4 font-mono font-medium text-xs text-gray-600">
                                                        APT-{String(appt.id).padStart(4, "0")}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <p className="font-semibold text-gray-800 text-sm">{appt.patient?.full_name || "Unknown"}</p>
                                                        <p className="text-xs text-gray-400 font-medium">{appt.patient?.phone || "No phone"}</p>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <p className="font-semibold text-gray-800 text-sm">{appt.doctor?.full_name || "—"}</p>
                                                    </td>
                                                    <td className="px-6 py-4 text-sm text-gray-600">
                                                        {appt.doctor?.specialization || "General"}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <p className="text-sm font-semibold text-gray-800">
                                                            {appt.appointment_date
                                                                ? new Date(appt.appointment_date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
                                                                : "—"}
                                                        </p>
                                                        <p className="text-xs text-gray-400 mt-0.5">{appt.appointment_time?.slice(0, 5) || ""}</p>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${statusMap[apptStatus] || "bg-gray-100 text-gray-800 border-gray-200"}`}>
                                                            {apptStatus}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className={`px-2 py-0.5 rounded text-xs font-semibold border ${payStatusMap[payStatus] || "bg-gray-100 text-gray-800"}`}>
                                                            {payStatus}
                                                        </span>
                                                    </td>
                                                </motion.tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                        {/* Pagination Controls no-print */}
                        <div className="flex flex-col sm:flex-row items-center justify-between px-6 py-4 border-t border-gray-100 bg-gray-50 no-print gap-4">
                            <p className="text-xs text-gray-400 font-medium">
                                Showing <span className="text-gray-700 font-semibold">{sortedAppointments.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1}</span> to <span className="text-gray-700 font-semibold">{Math.min(currentPage * PAGE_SIZE, sortedAppointments.length)}</span> of <span className="text-gray-700 font-semibold">{sortedAppointments.length}</span> records
                            </p>

                            <div className="flex items-center gap-1.5">
                                <button
                                    disabled={currentPage === 1}
                                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                    className="p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:pointer-events-none transition-all cursor-pointer"
                                >
                                    <ChevronLeft size={16} />
                                </button>
                                {[...Array(totalPages)].map((_, i) => (
                                    <button
                                        key={i}
                                        onClick={() => setCurrentPage(i + 1)}
                                        className={`w-8 h-8 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${currentPage === i + 1
                                                ? "bg-blue-600 border-blue-600 text-white shadow-sm"
                                                : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
                                            }`}
                                    >
                                        {i + 1}
                                    </button>
                                ))}
                                <button
                                    disabled={currentPage === totalPages}
                                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                    className="p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:pointer-events-none transition-all cursor-pointer"
                                >
                                    <ChevronRight size={16} />
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
};
export default AppointmentReportPage;