"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { adminService } from "@/features/admin/services/admin.service";
import { Loading } from "@/components/ui/loading";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { toast } from "react-hot-toast";
import { ModernSelect } from "@/components/ui/modern-select";

const STATUS_STYLES: Record<string, string> = {
    OPEN: "bg-orange-50 text-orange-600 border-orange-100",
    UNDER_REVIEW: "bg-blue-50 text-blue-600 border-blue-100",
    RESOLVED: "bg-emerald-50 text-emerald-600 border-emerald-100",
    ESCALATED: "bg-red-50 text-red-600 border-red-100"
};

export default function AdminDisputesPage() {
    const [status, setStatus] = useState("All");
    const [type, setType] = useState("All");
    const [page, setPage] = useState(1);
    const [selected, setSelected] = useState<any>(null);
    const [resolution, setResolution] = useState("");
    const [refundAmount, setRefundAmount] = useState("");

    const { data, isLoading, refetch } = useQuery({
        queryKey: ["admin-disputes", status, type, page],
        queryFn: async () => {
            const res = await adminService.getDisputes({
                status: status === "All" ? "" : status,
                type: type === "All" ? "" : type,
                page,
                limit: 10
            });
            return res;
        }
    });

    const disputes = data?.data || [];
    const total = data?.count || 0;
    const totalPages = Math.max(1, Math.ceil(total / (data?.limit || 10)));

    const submitResolution = async () => {
        if (!selected) return;
        try {
            await adminService.resolveDispute(selected.id, {
                status: "RESOLVED",
                resolution,
                refundAmount: refundAmount ? Number(refundAmount) : 0
            });
            toast.success("Dispute resolved");
            setSelected(null);
            setResolution("");
            setRefundAmount("");
            refetch();
        } catch (err: any) {
            toast.error(err.message || "Failed to resolve dispute");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Disputes</h1>
                    <p className="text-sm text-slate-500 font-medium mt-1">Review and resolve booking disputes.</p>
                </div>
                <div className="flex items-center gap-2">
                    <ModernSelect
                        value={status}
                        onChange={(val) => {
                            setStatus(val);
                            setPage(1);
                        }}
                        options={["All", "OPEN", "UNDER_REVIEW", "RESOLVED", "ESCALATED"]}
                        placeholder="Status"
                        className="w-48"
                    />
                    <ModernSelect
                        value={type}
                        onChange={(val) => {
                            setType(val);
                            setPage(1);
                        }}
                        options={["All", "NON_DELIVERY", "QUALITY_ISSUE", "PAYMENT_ISSUE", "CANCELLATION", "OTHER"]}
                        placeholder="Type"
                        className="w-48"
                    />
                    <button
                        onClick={() => adminService.exportCsv("disputes", {
                            status: status === "All" ? "" : status,
                            type: type === "All" ? "" : type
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
                                <th className="text-left px-6 py-4 font-semibold">Dispute</th>
                                <th className="text-left px-6 py-4 font-semibold">Raiser</th>
                                <th className="text-left px-6 py-4 font-semibold">Status</th>
                                <th className="text-right px-6 py-4 font-semibold">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {disputes.map((dispute: any) => (
                                <tr key={dispute.id} className="border-t border-slate-100">
                                    <td className="px-6 py-4">
                                        <div className="font-semibold text-slate-900">{dispute.disputeNumber}</div>
                                        <div className="text-xs text-slate-500">{dispute.type}</div>
                                    </td>
                                    <td className="px-6 py-4 text-slate-600 font-medium">
                                        {dispute.raiser?.firstName} {dispute.raiser?.lastName}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-lg text-xs font-semibold border ${STATUS_STYLES[dispute.status] || "bg-slate-50 text-slate-500 border-slate-100"}`}>
                                            {dispute.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button
                                            onClick={() => setSelected(dispute)}
                                            className="px-3 h-9 rounded-xl text-xs font-semibold border border-slate-200 text-slate-600 hover:bg-slate-50"
                                        >
                                            Resolve
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {disputes.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="px-6 py-10 text-center text-slate-500">
                                        No disputes found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Resolve Dispute</DialogTitle>
                    </DialogHeader>
                    <div className="p-6 space-y-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest mb-2">Resolution</label>
                            <textarea
                                value={resolution}
                                onChange={(e) => setResolution(e.target.value)}
                                className="w-full h-28 rounded-xl border border-slate-200 bg-white p-3 text-sm"
                                placeholder="Describe the resolution..."
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest mb-2">Refund amount</label>
                            <input
                                type="number"
                                value={refundAmount}
                                onChange={(e) => setRefundAmount(e.target.value)}
                                className="w-full h-11 rounded-xl border border-slate-200 bg-white px-4 text-sm"
                                placeholder="0"
                            />
                        </div>
                    </div>
                    <DialogFooter className="px-6 pb-6">
                        <button
                            onClick={() => setSelected(null)}
                            className="h-11 px-5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={submitResolution}
                            className="h-11 px-5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90"
                        >
                            Resolve
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500 font-medium">
                    Page {page} of {totalPages} · {total} disputes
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
