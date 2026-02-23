"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { adminService } from "@/features/admin/services/admin.service";
import { Loading } from "@/components/ui/loading";
import { toast } from "react-hot-toast";
import { ModernSelect } from "@/components/ui/modern-select";
import { SimpleLineChart } from "@/features/admin/components/charts/SimpleLineChart";

const STATUS_COLORS: Record<string, string> = {
    ACTIVE: "bg-emerald-50 text-emerald-600 border-emerald-100",
    FILLED: "bg-blue-50 text-blue-600 border-blue-100",
    COMPLETED: "bg-slate-50 text-slate-600 border-slate-100",
    CANCELLED: "bg-red-50 text-red-600 border-red-100",
    PENDING: "bg-orange-50 text-orange-600 border-orange-100"
};

export default function AdminJobsPage() {
    const [status, setStatus] = useState("All");
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);

    const { data, isLoading, refetch } = useQuery({
        queryKey: ["admin-jobs", status, search, page],
        queryFn: async () => {
            const res = await adminService.getJobs({
                status: status === "All" ? "" : status,
                search,
                page,
                limit: 10
            });
            return res;
        }
    });

    const jobs = data?.data || [];
    const total = data?.count || 0;
    const totalPages = Math.max(1, Math.ceil(total / (data?.limit || 10)));

    const { data: summary } = useQuery({
        queryKey: ["admin-summary-jobs"],
        queryFn: async () => {
            const res = await adminService.getSummary({ rangeDays: 30 });
            return res;
        }
    });
    const jobGrowth = (summary?.data || summary)?.analytics?.jobGrowth || [];

    const updateStatus = async (jobId: string, nextStatus: string) => {
        try {
            await adminService.updateJob(jobId, { status: nextStatus });
            toast.success("Job updated");
            refetch();
        } catch (err: any) {
            toast.error(err.message || "Failed to update job");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Jobs</h1>
                    <p className="text-sm text-slate-500 font-medium mt-1">Moderate job postings.</p>
                </div>
                <div className="flex items-center gap-2">
                    <ModernSelect
                        value={status}
                        onChange={(val) => {
                            setStatus(val);
                            setPage(1);
                        }}
                        options={["All", "ACTIVE", "PENDING", "FILLED", "COMPLETED", "CANCELLED"]}
                        placeholder="Status"
                        className="w-48"
                    />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search jobs"
                        className="h-10 w-64 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700"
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
                        onClick={() => adminService.exportCsv("jobs", {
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
                                <th className="text-left px-6 py-4 font-semibold">Job</th>
                                <th className="text-left px-6 py-4 font-semibold">Client</th>
                                <th className="text-left px-6 py-4 font-semibold">Status</th>
                                <th className="text-right px-6 py-4 font-semibold">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {jobs.map((job: any) => (
                                <tr key={job.id} className="border-t border-slate-100">
                                    <td className="px-6 py-4">
                                        <div className="font-semibold text-slate-900">{job.title}</div>
                                        <div className="text-xs text-slate-500 line-clamp-1">{job.description}</div>
                                    </td>
                                    <td className="px-6 py-4 text-slate-600 font-medium">
                                        {job.client?.firstName} {job.client?.lastName}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-lg text-xs font-semibold border ${STATUS_COLORS[job.status] || "bg-slate-50 text-slate-500 border-slate-100"}`}>
                                            {job.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <ModernSelect
                                            value={job.status}
                                            onChange={(val) => updateStatus(job.id, val)}
                                            options={["ACTIVE", "PENDING", "FILLED", "COMPLETED", "CANCELLED"]}
                                            className="w-44"
                                        />
                                    </td>
                                </tr>
                            ))}
                            {jobs.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="px-6 py-10 text-center text-slate-500">
                                        No jobs found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            <div className="bg-white rounded-[24px] border border-slate-100 p-6">
                <p className="text-xs uppercase tracking-widest text-slate-400 font-semibold">Job Growth (30 days)</p>
                <SimpleLineChart
                    data={jobGrowth.map((d: any) => ({ date: d.date, value: Number(d.count || 0) }))}
                    stroke="#22c55e"
                    fill="rgba(34, 197, 94, 0.08)"
                />
            </div>

            <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500 font-medium">
                    Page {page} of {totalPages} · {total} jobs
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
