import React, { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import {
    Calendar, Search, Filter, Printer, FileDown,
    ChevronLeft, ChevronRight, ChevronsUpDown, Loader2,
    AlertCircle, DollarSign, Wallet, CreditCard, Banknote
} from "lucide-react";
import Layout from "../../components/admin/Layout";
import { supabase } from "../../lib/supabase";
import { triggerPrint, exportToCSV, exportToExcel, exportToPDF } from "../../lib/exportUtils";
// Helper to format currency
const formatCurrency = (val) => {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(val || 0));
};
const payStatusMap = {
    completed: "text-emerald-700 bg-emerald-50 border-emerald-200",
    pending: "text-amber-700 bg-amber-50 border-amber-200",
    refunded: "text-red-700 bg-red-50 border-red-200",
};
const PAGE_SIZE = 10;
const PaymentReportPage = () => {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [payments, setPayments] = useState([]);
    // Filters
    const [search, setSearch] = useState("");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [selectedMethod, setSelectedMethod] = useState("all");
    const [selectedStatus, setSelectedStatus] = useState("all");
    // Sorting & Pagination
    const [sortField, setSortField] = useState("payment_date");
    const [sortAsc, setSortAsc] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const loadPaymentsData = async () => {
        try {
            setLoading(true);
            setError(null);
            // Query payments along with patient and doctor details
            const { data, error: payError } = await supabase
                .from("payments")
                .select(`
          id, amount, payment_method, payment_status, payment_date, transaction_id, appointment_id,
          patient:patient_id ( id, full_name, email ),
          appointment:appointment_id (
            id,
            doctor:doctor_id ( id, full_name )
          )
        `)
                .order("payment_date", { ascending: false });
            if (payError) throw payError;
            setPayments(data || []);
        } catch (err) {
            console.error("Payment load error:", err);
            setError("Failed to fetch transaction records from Supabase PostgreSQL.");
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        loadPaymentsData();
    }, []);
    // Filtered Payments
    const filteredPayments = useMemo(() => {
        return payments.filter((p) => {
            const term = search.toLowerCase();
            const patientName = p.patient?.full_name || "";
            const doctorName = p.appointment?.doctor?.full_name || "";
            const txId = p.transaction_id || "";
            const payId = String(p.id || "");
            const apptId = String(p.appointment_id || "");
            const matchesSearch =
                !term ||
                patientName.toLowerCase().includes(term) ||
                doctorName.toLowerCase().includes(term) ||
                txId.toLowerCase().includes(term) ||
                payId.includes(term) ||
                apptId.includes(term);
            const itemDate = p.payment_date ? new Date(p.payment_date) : null;
            const matchesFrom = !dateFrom || (itemDate && itemDate >= new Date(dateFrom));
            const matchesTo = !dateTo || (itemDate && itemDate <= new Date(`${dateTo}T23:59:59`));
            const matchesMethod = selectedMethod === "all" || (p.payment_method || "").toLowerCase() === selectedMethod.toLowerCase();
            const matchesStatus = selectedStatus === "all" || (p.payment_status || "").toLowerCase() === selectedStatus.toLowerCase();
            return matchesSearch && matchesFrom && matchesTo && matchesMethod && matchesStatus;
        });
    }, [payments, search, dateFrom, dateTo, selectedMethod, selectedStatus]);
    // Sorted Payments
    const sortedPayments = useMemo(() => {
        const sorted = [...filteredPayments];
        sorted.sort((a, b) => {
            let aVal = a[sortField];
            let bVal = b[sortField];
            if (sortField === "patient") {
                aVal = a.patient?.full_name || "";
                bVal = b.patient?.full_name || "";
            } else if (sortField === "doctor") {
                aVal = a.appointment?.doctor?.full_name || "";
                bVal = b.appointment?.doctor?.full_name || "";
            } else if (sortField === "amount") {
                aVal = Number(a.amount || 0);
                bVal = Number(b.amount || 0);
            }
            if (aVal < bVal) return sortAsc ? -1 : 1;
            if (aVal > bVal) return sortAsc ? 1 : -1;
            return 0;
        });
        return sorted;
    }, [filteredPayments, sortField, sortAsc]);
    // Paginated Payments
    const paginatedPayments = useMemo(() => {
        const start = (currentPage - 1) * PAGE_SIZE;
        return sortedPayments.slice(start, start + PAGE_SIZE);
    }, [sortedPayments, currentPage]);
    const totalPages = Math.ceil(sortedPayments.length / PAGE_SIZE) || 1;
    // Aggregate Cards Summary
    const cardSummary = useMemo(() => {
        const totalCount = filteredPayments.length;
        const totalAmount = filteredPayments
            .filter(p => p.payment_status === "completed")
            .reduce((sum, p) => sum + Number(p.amount || 0), 0);
        return {
            totalCount,
            totalAmount
        };
    }, [filteredPayments]);
    const requestSort = (field) => {
        if (sortField === field) {
            setSortAsc(!sortAsc);
        } else {
            setSortField(field);
            setSortAsc(true);
        }
    };
    // Export properties mapping
    const exportCols = [
        { key: "id", label: "Payment ID" },
        { key: "appointment_id", label: "Appointment ID" },
        { key: "patient_name", label: "Patient" },
        { key: "doctor_name", label: "Doctor" },
        { key: "amount", label: "Amount", type: "currency" },
        { key: "payment_method", label: "Method" },
        { key: "payment_date", label: "Payment Date", type: "date" },
        { key: "payment_status", label: "Status" }
    ];
    const getMappedExportData = () => {
        return sortedPayments.map(p => ({
            id: p.id,
            appointment_id: p.appointment_id || "",
            patient_name: p.patient?.full_name || "Unknown",
            doctor_name: p.appointment?.doctor?.full_name || "Unknown",
            amount: p.amount || 0,
            payment_method: p.payment_method || "",
            payment_date: p.payment_date,
            payment_status: p.payment_status || "pending"
        }));
    };
    const getAppliedFiltersLabels = () => {
        const labels = {};
        if (dateFrom) labels["From Date"] = dateFrom;
        if (dateTo) labels["To Date"] = dateTo;
        if (selectedMethod !== "all") labels["Method"] = selectedMethod;
        if (selectedStatus !== "all") labels["Status"] = selectedStatus;
        return labels;
    };
    const handleCSVExport = () => {
        exportToCSV(getMappedExportData(), exportCols, "payment_report");
    };
    const handleExcelExport = () => {
        exportToExcel(getMappedExportData(), exportCols, "Payment & Financial Report", getAppliedFiltersLabels(), "payment_report");
    };
    const handlePDFExport = () => {
        const summary = {
            "Total Payments Count": cardSummary.totalCount,
            "Total Revenue Earned": formatCurrency(cardSummary.totalAmount)
        };
        exportToPDF(getMappedExportData(), exportCols, "Payment & Financial Report", getAppliedFiltersLabels(), summary, "payment_report");
    };
    return (
        <Layout>
            <div className="p-8 max-w-7xl mx-auto space-y-6">

                {/* Breadcrumb & Toolbar */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 pb-5 no-print">
                    <div>
                        <div className="flex items-center gap-2 text-sm text-gray-400 mb-1">
                            <span>Admin</span>
                            <span>/</span>
                            <span>Reports</span>
                            <span>/</span>
                            <span className="text-blue-600 font-semibold">Payment Report</span>
                        </div>
                        <h1 className="text-3xl font-extrabold text-gray-800 tracking-tight">Payment Report</h1>
                        <p className="text-sm text-gray-500 mt-1">Review financial transactions, revenue logs, and payment statuses</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <button onClick={() => triggerPrint("Payment Report")} className="flex items-center gap-2 bg-white text-gray-700 px-4 py-2 rounded-xl shadow-sm border border-gray-200 hover:bg-gray-50 transition-all font-medium text-sm cursor-pointer">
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
                {/* Printed View Info */}
                <div className="print-only mb-6">
                    <h1 className="text-2xl font-bold text-blue-900">PRISCRIPTO HOSPITAL</h1>
                    <h2 className="text-lg font-semibold mt-1">Payment Report</h2>
                    <p className="text-xs text-gray-500 mt-1">Generated: {new Date().toLocaleString()}</p>
                    {Object.keys(getAppliedFiltersLabels()).length > 0 && (
                        <div className="text-xs mt-2 bg-gray-50 p-2 border border-gray-200 rounded">
                            <span className="font-semibold">Applied Filters:</span>{" "}
                            {Object.entries(getAppliedFiltersLabels()).map(([k, v]) => `${k}: ${v}`).join(" | ")}
                        </div>
                    )}
                    <div className="text-xs font-semibold mt-2">
                        Total Payments: {cardSummary.totalCount} | Total Revenue: {formatCurrency(cardSummary.totalAmount)}
                    </div>
                </div>
                {/* Error Alert */}
                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-2xl p-5 flex items-start gap-3 text-red-700 no-print">
                        <AlertCircle className="flex-shrink-0 mt-0.5" size={18} />
                        <div>
                            <h4 className="font-bold">Transaction Database Error</h4>
                            <p className="text-sm mt-1">{error}</p>
                            <button onClick={loadPaymentsData} className="text-sm underline mt-2 font-semibold">Retry connection</button>
                        </div>
                    </div>
                )}
                {/* Summary aggregate cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {/* Card: Total Payments */}
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex items-center justify-between"
                    >
                        <div className="space-y-1">
                            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Payments (Count)</p>
                            <p className="text-3xl font-extrabold text-gray-800">{loading ? "..." : cardSummary.totalCount}</p>
                        </div>
                        <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                            <CreditCard size={22} />
                        </div>
                    </motion.div>
                    {/* Card: Total Revenue */}
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex items-center justify-between"
                    >
                        <div className="space-y-1">
                            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Revenue (Completed)</p>
                            <p className="text-3xl font-extrabold text-gray-800">{loading ? "..." : formatCurrency(cardSummary.totalAmount)}</p>
                        </div>
                        <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                            <DollarSign size={22} />
                        </div>
                    </motion.div>
                </div>
                {/* Filters */}
                <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-4 no-print">
                    <div className="flex items-center gap-2 font-bold text-gray-800 pb-2 border-b border-gray-50">
                        <Filter size={18} className="text-blue-500" />
                        <span>Search & Filter Payments</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                        {/* Search */}
                        <div className="lg:col-span-2 relative">
                            <Search className="absolute left-3.5 top-3.5 text-gray-400" size={16} />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                                placeholder="Search patient, doctor, TX ID, appt..."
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
                        {/* Method */}
                        <div className="flex flex-col bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-1 hover:bg-gray-100/70 transition-all">
                            <span className="text-[10px] text-gray-400 block">Method</span>
                            <select
                                value={selectedMethod}
                                onChange={(e) => { setSelectedMethod(e.target.value); setCurrentPage(1); }}
                                className="w-full text-sm bg-transparent outline-none focus:ring-0 p-0 text-gray-700 font-medium cursor-pointer"
                            >
                                <option value="all">All Methods</option>
                                <option value="UPI">UPI</option>
                                <option value="Cash">Cash</option>
                                <option value="Card">Card</option>
                                <option value="Insurance">Insurance</option>
                                <option value="Bank Transfer">Bank Transfer</option>
                            </select>
                        </div>
                    </div>
                    {/* Status buttons */}
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-50">
                        <span className="text-xs text-gray-500 font-medium mr-2">Status:</span>
                        {["all", "completed", "pending", "refunded"].map((status) => (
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
                {/* Data Table */}
                {loading ? (
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden p-6 space-y-4">
                        <div className="h-4 bg-gray-200 rounded w-1/3 animate-pulse" />
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className="h-10 bg-gray-100 rounded animate-pulse w-full" />
                        ))}
                    </div>
                ) : (
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-gray-50 border-b border-gray-100">
                                        <th onClick={() => requestSort("id")} className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none no-print">
                                            <div className="flex items-center gap-1.5">
                                                <span>Payment ID</span>
                                                <ChevronsUpDown size={12} className="text-gray-400" />
                                            </div>
                                        </th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider print-only">
                                            Payment ID
                                        </th>
                                        <th onClick={() => requestSort("appointment_id")} className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none">
                                            <div className="flex items-center gap-1.5">
                                                <span>Appt ID</span>
                                                <ChevronsUpDown size={12} className="text-gray-400 no-print" />
                                            </div>
                                        </th>
                                        <th onClick={() => requestSort("patient")} className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none">
                                            <div className="flex items-center gap-1.5">
                                                <span>Patient</span>
                                                <ChevronsUpDown size={12} className="text-gray-400 no-print" />
                                            </div>
                                        </th>
                                        <th onClick={() => requestSort("doctor")} className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none">
                                            <div className="flex items-center gap-1.5">
                                                <span>Doctor</span>
                                                <ChevronsUpDown size={12} className="text-gray-400 no-print" />
                                            </div>
                                        </th>
                                        <th onClick={() => requestSort("amount")} className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none text-right">
                                            <div className="flex items-center justify-end gap-1.5">
                                                <span>Amount</span>
                                                <ChevronsUpDown size={12} className="text-gray-400 no-print" />
                                            </div>
                                        </th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Method</th>
                                        <th onClick={() => requestSort("payment_date")} className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none">
                                            <div className="flex items-center gap-1.5">
                                                <span>Date</span>
                                                <ChevronsUpDown size={12} className="text-gray-400 no-print" />
                                            </div>
                                        </th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {paginatedPayments.length === 0 ? (
                                        <tr>
                                            <td colSpan={9} className="px-6 py-16 text-center text-gray-400">
                                                <div className="flex flex-col items-center justify-center">
                                                    <DollarSign size={48} className="text-gray-300 mb-3" />
                                                    <h4 className="font-bold text-gray-600 text-base">No payments recorded</h4>
                                                    <p className="text-sm text-gray-400 mt-1 max-w-xs">There are no payment records that match your filters.</p>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        paginatedPayments.map((p, idx) => {
                                            const status = (p.payment_status || "pending").toLowerCase();

                                            return (
                                                <motion.tr
                                                    key={p.id}
                                                    initial={{ opacity: 0, y: 3 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    transition={{ delay: idx * 0.03 }}
                                                    className="hover:bg-gray-50/50 transition-colors"
                                                >
                                                    <td className="px-6 py-4 font-mono text-xs font-semibold text-gray-600">
                                                        PAY-{String(p.id).padStart(4, "0")}
                                                    </td>
                                                    <td className="px-6 py-4 font-mono text-xs text-gray-400">
                                                        APT-{String(p.appointment_id || "").padStart(4, "0")}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <p className="font-semibold text-gray-800 text-sm">{p.patient?.full_name || "Unknown"}</p>
                                                        <p className="text-xs text-gray-400">{p.patient?.email || ""}</p>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <p className="font-semibold text-gray-800 text-sm">{p.appointment?.doctor?.full_name || "—"}</p>
                                                    </td>
                                                    <td className="px-6 py-4 font-extrabold text-sm text-gray-800 text-right">
                                                        {formatCurrency(p.amount)}
                                                    </td>
                                                    <td className="px-6 py-4 text-sm font-semibold text-gray-600">
                                                        {p.payment_method || "—"}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <p className="text-sm font-semibold text-gray-700">
                                                            {p.payment_date
                                                                ? new Date(p.payment_date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
                                                                : "—"}
                                                        </p>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className={`px-2 py-0.5 rounded text-xs font-semibold border ${payStatusMap[status] || "bg-gray-100 text-gray-800"}`}>
                                                            {status}
                                                        </span>
                                                    </td>
                                                </motion.tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                        {/* Pagination Controls */}
                        <div className="flex flex-col sm:flex-row items-center justify-between px-6 py-4 border-t border-gray-100 bg-gray-50 no-print gap-4">
                            <p className="text-xs text-gray-400 font-medium">
                                Showing <span className="text-gray-700 font-semibold">{sortedPayments.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1}</span> to <span className="text-gray-700 font-semibold">{Math.min(currentPage * PAGE_SIZE, sortedPayments.length)}</span> of <span className="text-gray-700 font-semibold">{sortedPayments.length}</span> records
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
export default PaymentReportPage;

