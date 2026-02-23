"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { adminService } from "@/features/admin/services/admin.service";
import { Loading } from "@/components/ui/loading";
import { ModernSelect } from "@/components/ui/modern-select";
import { SimpleLineChart } from "@/features/admin/components/charts/SimpleLineChart";

export default function AdminTransactionsPage() {
    const [status, setStatus] = useState("All");
    const [type, setType] = useState("All");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [page, setPage] = useState(1);

    const { data, isLoading, isError, error } = useQuery({
        queryKey: ["admin-transactions", status, type, startDate, endDate, page],
        queryFn: async () => {
            const res = await adminService.getTransactions({
                status: status === "All" ? "" : status,
                type: type === "All" ? "" : type,
                startDate: startDate || "",
                endDate: endDate || "",
                page,
                limit: 10
            });
            return res;
        }
    });

    const transactions = data?.data || [];
    const total = data?.count || 0;
    const totalPages = Math.max(1, Math.ceil(total / (data?.limit || 10)));

    const { data: summary } = useQuery({
        queryKey: ["admin-summary-transactions"],
        queryFn: async () => {
            const res = await adminService.getSummary({ rangeDays: 30 });
            return res;
        }
    });
    const series = (summary?.data || summary)?.analytics?.series || [];
    const revenueSeries = series.map((d: any) => ({ date: d.date, value: Number(d.revenue || 0) }));
    const commissionSeries = series.map((d: any) => ({ date: d.date, value: Number(d.commission || 0) }));

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Transactions</h1>
                <p className="text-sm text-slate-500 font-medium mt-1">Monitor platform payments and refunds.</p>
            </div>

            <div className="bg-white rounded-[24px] border border-slate-100 p-6 flex flex-wrap items-center gap-3">
                <ModernSelect
                    value={status}
                    onChange={(val) => {
                        setStatus(val);
                        setPage(1);
                    }}
                    options={["All", "PENDING", "PROCESSING", "COMPLETED", "FAILED", "REVERSED"]}
                    placeholder="Status"
                    className="w-48"
                />
                <ModernSelect
                    value={type}
                    onChange={(val) => {
                        setType(val);
                        setPage(1);
                    }}
                    options={["All", "PAYMENT", "REFUND", "COMMISSION", "PAYOUT"]}
                    placeholder="Type"
                    className="w-48"
                />
                <input
                    type="date"
                    value={startDate}
                    onChange={(e) => {
                        setStartDate(e.target.value);
                        setPage(1);
                    }}
                    className="h-10 rounded-xl border border-slate-200 bg-white px-4 text-sm"
                />
                <input
                    type="date"
                    value={endDate}
                    onChange={(e) => {
                        setEndDate(e.target.value);
                        setPage(1);
                    }}
                    className="h-10 rounded-xl border border-slate-200 bg-white px-4 text-sm"
                />
                <button
                    onClick={() => adminService.exportCsv("transactions", {
                        status: status === "All" ? "" : status,
                        type: type === "All" ? "" : type,
                        startDate,
                        endDate
                    })}
                    className="h-10 rounded-xl px-4 text-sm font-semibold border border-slate-200 text-slate-600 hover:bg-slate-50"
                >
                    Export CSV
                </button>
            </div>

            {isLoading ? (
                <div className="flex items-center justify-center min-h-[300px] bg-white rounded-[24px] border border-slate-100">
                    <Loading size="lg" />
                </div>
            ) : isError ? (
                <div className="flex items-center justify-center min-h-[300px] bg-white rounded-[24px] border border-slate-100">
                    <p className="text-slate-500 font-medium">
                        {(error as Error)?.message || "Failed to load transactions."}
                    </p>
                </div>
            ) : (
                <div className="bg-white rounded-[24px] border border-slate-100 overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-slate-50 text-slate-500">
                            <tr>
                                <th className="text-left px-6 py-4 font-semibold">Transaction</th>
                                <th className="text-left px-6 py-4 font-semibold">User</th>
                                <th className="text-left px-6 py-4 font-semibold">Amount</th>
                                <th className="text-left px-6 py-4 font-semibold">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {transactions.map((tx: any) => (
                                <tr key={tx.id} className="border-t border-slate-100">
                                    <td className="px-6 py-4">
                                        <div className="font-semibold text-slate-900">{tx.transactionNumber}</div>
                                        <div className="text-xs text-slate-500">{tx.type}</div>
                                    </td>
                                    <td className="px-6 py-4 text-slate-600 font-medium">
                                        {tx.user?.firstName} {tx.user?.lastName}
                                    </td>
                                    <td className="px-6 py-4 text-slate-600 font-medium">
                                        {tx.currency || "RWF"} {Number(tx.amount || 0).toLocaleString()}
                                    </td>
                                    <td className="px-6 py-4 text-slate-600 font-medium">{tx.status}</td>
                                </tr>
                            ))}
                            {transactions.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="px-6 py-10 text-center text-slate-500">
                                        No transactions found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-[24px] border border-slate-100 p-6">
                    <p className="text-xs uppercase tracking-widest text-slate-400 font-semibold">Revenue (30 days)</p>
                    <SimpleLineChart
                        data={revenueSeries}
                        stroke="#0f172a"
                        fill="rgba(15, 23, 42, 0.08)"
                    />
                </div>
                <div className="bg-white rounded-[24px] border border-slate-100 p-6">
                    <p className="text-xs uppercase tracking-widest text-slate-400 font-semibold">Commission (30 days)</p>
                    <SimpleLineChart
                        data={commissionSeries}
                        stroke="#f97316"
                        fill="rgba(249, 115, 22, 0.08)"
                    />
                </div>
            </div>

            <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500 font-medium">
                    Page {page} of {totalPages} · {total} transactions
                </p>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        disabled={page <= 1}
                        className="h-9 px-4 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 disabled:opacity-50"
                    >
                        Prev
                    </button>
                    <button
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        disabled={page >= totalPages}
                        className="h-9 px-4 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 disabled:opacity-50"
                    >
                        Next
                    </button>
                </div>
            </div>
        </div>
    );
}
