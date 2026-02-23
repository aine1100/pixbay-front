"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { adminService } from "@/features/admin/services/admin.service";
import { Loading } from "@/components/ui/loading";
import { toast } from "react-hot-toast";
import { ModernSelect } from "@/components/ui/modern-select";
import { SimpleLineChart } from "@/features/admin/components/charts/SimpleLineChart";

const STATUS_STYLES: Record<string, string> = {
    PENDING: "bg-orange-50 text-orange-600 border-orange-100",
    APPROVED: "bg-emerald-50 text-emerald-600 border-emerald-100",
    REJECTED: "bg-red-50 text-red-600 border-red-100",
    SUSPENDED: "bg-slate-100 text-slate-600 border-slate-200"
};

export default function AdminCreatorsPage() {
    const [status, setStatus] = useState("All");
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);

    const { data, isLoading, refetch } = useQuery({
        queryKey: ["admin-creators", status, search, page],
        queryFn: async () => {
            const res = await adminService.getCreators({
                status: status === "All" ? "" : status,
                search,
                page,
                limit: 10
            });
            return res;
        }
    });

    const creators = data?.data || [];
    const total = data?.count || 0;
    const totalPages = Math.max(1, Math.ceil(total / (data?.limit || 10)));

    const { data: summary } = useQuery({
        queryKey: ["admin-summary-creators"],
        queryFn: async () => {
            const res = await adminService.getSummary({ rangeDays: 30 });
            return res;
        }
    });
    const creatorGrowth = (summary?.data || summary)?.analytics?.creatorGrowth || [];

    const verifyCreator = async (creatorId: string, statusValue: string) => {
        try {
            await adminService.verifyCreator(creatorId, { status: statusValue });
            toast.success("Creator updated");
            refetch();
        } catch (err: any) {
            toast.error(err.message || "Failed to update creator");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Creators</h1>
                    <p className="text-sm text-slate-500 font-medium mt-1">Review and verify creator profiles.</p>
                </div>
                <div className="flex items-center gap-2">
                    <ModernSelect
                        value={status}
                        onChange={(val) => {
                            setStatus(val);
                            setPage(1);
                        }}
                        options={["All", "PENDING", "APPROVED", "REJECTED", "SUSPENDED"]}
                        placeholder="Status"
                        className="w-44"
                    />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by name or email"
                        className="h-10 w-64 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                    <button
                        onClick={() => {
                            setPage(1);
                            refetch();
                        }}
                        className="h-10 rounded-xl px-4 text-sm font-semibold bg-primary text-white hover:bg-primary/90"
                    >
                        Filter
                    </button>
                    <button
                        onClick={() => adminService.exportCsv("creators", {
                            status: status === "All" ? "" : status,
                            search
                        })}
                        className="h-10 rounded-xl px-4 text-sm font-semibold border border-slate-200 text-slate-600 hover:bg-slate-50"
                    >
                        Export CSV
                    </button>
                </div>
            </div>

            {isLoading ? (
                <div className="flex items-center justify-center min-h-[300px] bg-white rounded-[24px] border border-slate-100">
                    <Loading size="lg" />
                </div>
            ) : (
                <div className="bg-white rounded-[24px] border border-slate-100 overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-slate-50 text-slate-500">
                            <tr>
                                <th className="text-left px-6 py-4 font-semibold">Creator</th>
                                <th className="text-left px-6 py-4 font-semibold">Location</th>
                                <th className="text-left px-6 py-4 font-semibold">Status</th>
                                <th className="text-right px-6 py-4 font-semibold">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {creators.map((creator: any) => (
                                <tr key={creator.id} className="border-t border-slate-100">
                                    <td className="px-6 py-4">
                                        <div className="font-semibold text-slate-900">
                                            {creator.user?.firstName} {creator.user?.lastName}
                                        </div>
                                        <div className="text-xs text-slate-500">{creator.user?.email}</div>
                                    </td>
                                    <td className="px-6 py-4 text-slate-600 font-medium">
                                        {creator.user?.city || "N/A"}, {creator.user?.country || "N/A"}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-lg text-xs font-semibold border ${STATUS_STYLES[creator.verificationStatus] || "bg-slate-50 text-slate-500 border-slate-100"}`}>
                                            {creator.verificationStatus}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right space-x-2">
                                        {creator.verificationStatus !== "APPROVED" && (
                                            <button
                                                onClick={() => verifyCreator(creator.id, "APPROVED")}
                                                className="px-3 h-9 rounded-xl text-xs font-semibold border border-emerald-100 text-emerald-600 hover:bg-emerald-50"
                                            >
                                                Approve
                                            </button>
                                        )}
                                        <button
                                            onClick={() => verifyCreator(creator.id, "REJECTED")}
                                            className="px-3 h-9 rounded-xl text-xs font-semibold border border-red-100 text-red-600 hover:bg-red-50"
                                        >
                                            Reject
                                        </button>
                                        <button
                                            onClick={() => verifyCreator(creator.id, "SUSPENDED")}
                                            className="px-3 h-9 rounded-xl text-xs font-semibold border border-slate-200 text-slate-600 hover:bg-slate-50"
                                        >
                                            Suspend
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {creators.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="px-6 py-10 text-center text-slate-500">
                                        No creators found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            <div className="bg-white rounded-[24px] border border-slate-100 p-6">
                <p className="text-xs uppercase tracking-widest text-slate-400 font-semibold">Creator Growth (30 days)</p>
                <SimpleLineChart
                    data={creatorGrowth.map((d: any) => ({ date: d.date, value: Number(d.count || 0) }))}
                    stroke="#0ea5e9"
                    fill="rgba(14, 165, 233, 0.08)"
                />
            </div>

            <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500 font-medium">
                    Page {page} of {totalPages} · {total} creators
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
