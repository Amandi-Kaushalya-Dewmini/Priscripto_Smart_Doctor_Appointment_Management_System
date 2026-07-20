import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
    DollarSign, Printer, FileDown, Loader2, AlertCircle,
    TrendingUp, Calendar, ArrowUpRight, CheckCircle2
} from "lucide-react";
import Layout from "../../components/admin/Layout";
import { getRevenueReportSummary } from "../../lib/api";
import { supabase } from "../../lib/supabase";
import { triggerPrint, exportToCSV, exportToExcel, exportToPDF } from "../../lib/exportUtils";
// Helper to format currency
const formatCurrency = (val) => {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(val || 0));
};
const RevenueReportPage = () => {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [revenueData, setRevenueData] = useState({
        daily_revenue: 0,
        weekly_revenue: 0,
        monthly_revenue: 0,
        yearly_revenue: 0,
    });
    const [recentPayments, setRecentPayments] = useState([]);
    const loadRevenueData = async () => {
        try {
            setLoading(true);
            setError(null);
            // Fetch aggregated revenue cards and recent completed payments in parallel
            const [revSummary, paymentsRes] = await Promise.all([
                getRevenueReportSummary(),
                supabase
                    .from("payments")
                    .select(`
            id, amount, payment_method, payment_date, payment_status,
            patient:patient_id ( id, full_name, email ),
            appointment:appointment_id (
              id,
              doctor:doctor_id ( id, full_name )
            )
          `)
                    .eq("payment_status", "completed")
                    .order("payment_date", { ascending: false })
                    .limit(20)
            ]);
            setRevenueData(revSummary);
            setRecentPayments(paymentsRes.data || []);
        } catch (err) {
            console.error("Revenue load error:", err);
            setError("Failed to calculate revenue summaries from PostgreSQL.");
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        loadRevenueData();
    }, []);
    const cards = [
        { label: "Daily Revenue", value: revenueData.daily_revenue, desc: "Today's earnings", color: "from-blue-500 to-indigo-600", text: "text-blue-600 bg-blue-50" },
        { label: "Weekly Revenue", value: revenueData.weekly_revenue, desc: "Last 7 days", color: "from-purple-500 to-indigo-600", text: "text-purple-600 bg-purple-50" },
        { label: "Monthly Revenue", value: revenueData.monthly_revenue, desc: "Last 30 days", color: "from-emerald-500 to-teal-600", text: "text-emerald-600 bg-emerald-50" },
        { label: "Yearly Revenue", value: revenueData.yearly_revenue, desc: "Last 365 days", color: "from-rose-500 to-orange-600", text: "text-rose-600 bg-rose-50" },
    ];
    const exportCols = [
        { key: "id", label: "Payment ID" },
        { key: "patient_name", label: "Patient" },
        { key: "doctor_name", label: "Doctor" },
        { key: "amount", label: "Amount", type: "currency" },
        { key: "payment_method", label: "Payment Method" },
        { key: "payment_date", label: "Payment Date", type: "date" }
    ];
    const getMappedExportData = () => {
        return recentPayments.map(p => ({
            id: p.id,
            patient_name: p.patient?.full_name || "Unknown",
            doctor_name: p.appointment?.doctor?.full_name || "Unknown",
            amount: p.amount || 0,
            payment_method: p.payment_method || "",
            payment_date: p.payment_date
        }));
    };
    const handleCSVExport = () => {
        exportToCSV(getMappedExportData(), exportCols, "revenue_details");
    };
    const handleExcelExport = () => {
        exportToExcel(getMappedExportData(), exportCols, "Revenue Report Details", { Scope: "Recent Completed Payments" }, "revenue_report");
    };
    const handlePDFExport = () => {
        const summary = {
            "Daily Rev": formatCurrency(revenueData.daily_revenue),
            "Weekly Rev": formatCurrency(revenueData.weekly_revenue),
            "Monthly Rev": formatCurrency(revenueData.monthly_revenue),
            "Yearly Rev": formatCurrency(revenueData.yearly_revenue)
        };
        exportToPDF(getMappedExportData(), exportCols, "Revenue Report Details", { Scope: "Recent Completed Payments" }, summary, "revenue_report");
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
                            <span className="text-blue-600 font-semibold">Revenue Report</span>
                        </div>
                        <h1 className="text-3xl font-extrabold text-gray-800 tracking-tight">Revenue Report</h1>
                        <p className="text-sm text-gray-500 mt-1">Hospital financial metrics calculated directly via PostgreSQL aggregation queries</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <button onClick={() => triggerPrint("Revenue Report")} className="flex items-center gap-2 bg-white text-gray-700 px-4 py-2 rounded-xl shadow-sm border border-gray-200 hover:bg-gray-50 transition-all font-medium text-sm cursor-pointer">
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
                    <h2 className="text-lg font-semibold mt-1">Revenue Aggregation Report</h2>
                    <p className="text-xs text-gray-500 mt-1">Generated: {new Date().toLocaleString()}</p>
                    <div className="grid grid-cols-4 gap-4 mt-4 bg-gray-50 p-4 border border-gray-200 rounded">
                        <div>
                            <p className="text-[10px] text-gray-400 font-bold uppercase">Daily Revenue</p>
                            <p className="text-lg font-bold text-gray-800">{formatCurrency(revenueData.daily_revenue)}</p>
                        </div>
                        <div>
                            <p className="text-[10px] text-gray-400 font-bold uppercase">Weekly Revenue</p>
                            <p className="text-lg font-bold text-gray-800">{formatCurrency(revenueData.weekly_revenue)}</p>
                        </div>
                        <div>
                            <p className="text-[10px] text-gray-400 font-bold uppercase">Monthly Revenue</p>
                            <p className="text-lg font-bold text-gray-800">{formatCurrency(revenueData.monthly_revenue)}</p>
                        </div>
                        <div>
                            <p className="text-[10px] text-gray-400 font-bold uppercase">Yearly Revenue</p>
                            <p className="text-lg font-bold text-gray-800">{formatCurrency(revenueData.yearly_revenue)}</p>
                        </div>
                    </div>
                </div>
                {/* Database Error view */}
                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-2xl p-5 flex items-start gap-3 text-red-700 no-print">
                        <AlertCircle className="flex-shrink-0 mt-0.5" size={18} />
                        <div>
                            <h4 className="font-bold">Calculations Error</h4>
                            <p className="text-sm mt-1">{error}</p>
                            <button onClick={loadRevenueData} className="text-sm underline mt-2 font-semibold">Retry aggregation</button>
                        </div>
                    </div>
                )}
                {/* Revenue Cards Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {cards.map((card, idx) => (
                        <motion.div
                            key={card.label}
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            className={`bg-white rounded-2xl p-6 border border-gray-100 shadow-sm relative overflow-hidden`}
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{card.label}</p>
                                    <p className="text-sm text-gray-500 mt-0.5">{card.desc}</p>
                                </div>
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${card.text}`}>
                                    <DollarSign size={18} />
                                </div>
                            </div>
                            <p className="text-3xl font-extrabold text-gray-800">
                                {loading ? "..." : formatCurrency(card.value)}
                            </p>
                            {/* Sleek bottom micro-indicator */}
                            <div className="flex items-center gap-1 mt-4 text-xs font-medium text-emerald-600 bg-emerald-50 border border-emerald-100 rounded-lg px-2 py-0.5 w-fit">
                                <TrendingUp size={11} />
                                <span>Verified SQL Sum</span>
                            </div>
                        </motion.div>
                    ))}
                </div>
                {/* Recent Completed Payments section */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between no-print">
                        <h2 className="text-base font-bold text-gray-800">Recent Revenue Transmitted (Completed)</h2>
                        <div className="flex items-center gap-1.5 text-xs text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full font-semibold">
                            <CheckCircle2 size={12} />
                            <span>Real-time log</span>
                        </div>
                    </div>
                    {loading ? (
                        <div className="p-6 space-y-4">
                            {[...Array(3)].map((_, i) => (
                                <div key={i} className="h-10 bg-gray-100 rounded animate-pulse w-full" />
                            ))}
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-gray-50 border-b border-gray-100">
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Payment ID</th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Patient</th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Doctor</th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Amount</th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Method</th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Date</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {recentPayments.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="px-6 py-16 text-center text-gray-400">
                                                No transactions recorded for the calculations.
                                            </td>
                                        </tr>
                                    ) : (
                                        recentPayments.map((p, idx) => (
                                            <motion.tr
                                                key={p.id}
                                                initial={{ opacity: 0, y: 3 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: idx * 0.02 }}
                                                className="hover:bg-gray-50/50 transition-colors"
                                            >
                                                <td className="px-6 py-4 font-mono text-xs font-semibold text-gray-600">
                                                    PAY-{String(p.id).padStart(4, "0")}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <p className="font-semibold text-gray-800 text-sm">{p.patient?.full_name || "Unknown"}</p>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-800">
                                                    {p.appointment?.doctor?.full_name || "—"}
                                                </td>
                                                <td className="px-6 py-4 font-extrabold text-sm text-gray-800 text-right">
                                                    {formatCurrency(p.amount)}
                                                </td>
                                                <td className="px-6 py-4 text-sm font-semibold text-gray-600">
                                                    {p.payment_method || "—"}
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-600">
                                                    {p.payment_date
                                                        ? new Date(p.payment_date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
                                                        : "—"}
                                                </td>
                                            </motion.tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
};

export default RevenueReportPage;
