"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { adminService } from "@/features/admin/services/admin.service";
import { Loading } from "@/components/ui/loading";
import { toast } from "react-hot-toast";
import { ModernSelect } from "@/components/ui/modern-select";

export default function AdminSupportPage() {
    const [status, setStatus] = useState("All");
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);

    const { data, isLoading, refetch } = useQuery({
        queryKey: ["admin-support", status, search, page],
        queryFn: async () => {
            const res = await adminService.getSupportTickets({
                status: status === "All" ? "" : status,
                search,
                page,
                limit: 10
            });
            return res;
        }
    });

    const tickets = data?.data || [];
    const total = data?.count || 0;
    const totalPages = Math.max(1, Math.ceil(total / (data?.limit || 10)));

    const updateStatus = async (ticketId: string, nextStatus: string) => {
        try {
            await adminService.updateSupportTicket(ticketId, { status: nextStatus });
            toast.success("Ticket updated");
            refetch();
        } catch (err: any) {
            toast.error(err.message || "Failed to update ticket");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Support Tickets</h1>
                    <p className="text-sm text-slate-500 font-medium mt-1">Track and resolve user support requests.</p>
                </div>
                <div className="flex items-center gap-2">
                    <ModernSelect
                        value={status}
                        onChange={(val) => {
                            setStatus(val);
                            setPage(1);
                        }}
                        options={["All", "OPEN", "IN_PROGRESS", "RESOLVED"]}
                        placeholder="Status"
                        className="w-48"
                    />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search tickets"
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
                        onClick={() => adminService.exportCsv("support", {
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
                                <th className="text-left px-6 py-4 font-semibold">Ticket</th>
                                <th className="text-left px-6 py-4 font-semibold">User</th>
                                <th className="text-left px-6 py-4 font-semibold">Priority</th>
                                <th className="text-left px-6 py-4 font-semibold">Status</th>
                                <th className="text-right px-6 py-4 font-semibold">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {tickets.map((ticket: any) => (
                                <tr key={ticket.id} className="border-t border-slate-100">
                                    <td className="px-6 py-4">
                                        <div className="font-semibold text-slate-900">{ticket.subject}</div>
                                        <div className="text-xs text-slate-500 line-clamp-1">{ticket.message}</div>
                                    </td>
                                    <td className="px-6 py-4 text-slate-600 font-medium">
                                        {ticket.user?.email || ticket.email || "Guest"}
                                    </td>
                                    <td className="px-6 py-4 text-slate-600 font-medium">{ticket.priority}</td>
                                    <td className="px-6 py-4 text-slate-600 font-medium">{ticket.status}</td>
                                    <td className="px-6 py-4 text-right">
                                        <ModernSelect
                                            value={ticket.status}
                                            onChange={(val) => updateStatus(ticket.id, val)}
                                            options={["OPEN", "IN_PROGRESS", "RESOLVED"]}
                                            className="w-40"
                                        />
                                    </td>
                                </tr>
                            ))}
                            {tickets.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="px-6 py-10 text-center text-slate-500">
                                        No support tickets found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500 font-medium">
                    Page {page} of {totalPages} · {total} tickets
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
