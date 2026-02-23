"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { adminService } from "@/features/admin/services/admin.service";
import { Loading } from "@/components/ui/loading";
import { toast } from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { ModernSelect } from "@/components/ui/modern-select";
import { SimpleLineChart } from "@/features/admin/components/charts/SimpleLineChart";

const STATUS_STYLES: Record<string, string> = {
    true: "bg-emerald-50 text-emerald-600 border-emerald-100",
    false: "bg-red-50 text-red-600 border-red-100"
};

export default function AdminUsersPage() {
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [role, setRole] = useState("All");
    const [status, setStatus] = useState("All");

    const { data, isLoading, isError, error, refetch } = useQuery({
        queryKey: ["admin-users", search, page, role, status],
        queryFn: async () => {
            const res = await adminService.getUsers({
                search,
                page,
                limit: 10,
                role: role === "All" ? "" : role.toUpperCase(),
                isActive: status === "All" ? undefined : status === "Active"
            });
            return res;
        }
    });

    const users = data?.data || [];
    const total = data?.count || 0;
    const totalPages = Math.max(1, Math.ceil(total / (data?.limit || 10)));

    const { data: summary } = useQuery({
        queryKey: ["admin-summary-users"],
        queryFn: async () => {
            const res = await adminService.getSummary({ rangeDays: 30 });
            return res;
        }
    });
    const userGrowth = (summary?.data || summary)?.analytics?.userGrowth || [];

    const updateUser = async (userId: string, payload: Record<string, any>) => {
        try {
            await adminService.updateUser(userId, payload);
            toast.success("User updated");
            refetch();
        } catch (err: any) {
            toast.error(err.message || "Failed to update user");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Users</h1>
                    <p className="text-sm text-slate-500 font-medium mt-1">Manage user access and status.</p>
                </div>
                <div className="flex items-center gap-2">
                    <ModernSelect
                        value={role}
                        onChange={(val) => {
                            setRole(val);
                            setPage(1);
                        }}
                        options={["All", "Client", "Creator", "Admin"]}
                        placeholder="Role"
                        className="w-40"
                    />
                    <ModernSelect
                        value={status}
                        onChange={(val) => {
                            setStatus(val);
                            setPage(1);
                        }}
                        options={["All", "Active", "Inactive"]}
                        placeholder="Status"
                        className="w-40"
                    />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by name or email"
                        className="h-10 w-64 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                    <Button
                        onClick={() => {
                            setPage(1);
                            refetch();
                        }}
                        className="h-10 rounded-xl px-4 text-sm font-semibold"
                    >
                        Search
                    </Button>
                    <Button
                        onClick={() => adminService.exportCsv("users", {
                            search,
                            role: role === "All" ? "" : role.toUpperCase(),
                            isActive: status === "All" ? undefined : status === "Active"
                        })}
                        className="h-10 rounded-xl px-4 text-sm font-semibold bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                    >
                        Export CSV
                    </Button>
                </div>
            </div>

            {isLoading ? (
                <div className="flex items-center justify-center min-h-[300px] bg-white rounded-[24px] border border-slate-100">
                    <Loading size="lg" />
                </div>
            ) : isError ? (
                <div className="flex items-center justify-center min-h-[300px] bg-white rounded-[24px] border border-slate-100">
                    <p className="text-slate-500 font-medium">
                        {(error as Error)?.message || "Failed to load users."}
                    </p>
                </div>
            ) : (
                <div className="bg-white rounded-[24px] border border-slate-100 overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-slate-50 text-slate-500">
                            <tr>
                                <th className="text-left px-6 py-4 font-semibold">User</th>
                                <th className="text-left px-6 py-4 font-semibold">Role</th>
                                <th className="text-left px-6 py-4 font-semibold">Status</th>
                                <th className="text-right px-6 py-4 font-semibold">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((user: any) => (
                                <tr key={user.id} className="border-t border-slate-100">
                                    <td className="px-6 py-4">
                                        <div className="font-semibold text-slate-900">{user.firstName} {user.lastName}</div>
                                        <div className="text-xs text-slate-500">{user.email}</div>
                                    </td>
                                    <td className="px-6 py-4 text-slate-600 font-medium">{user.role}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-lg text-xs font-semibold border ${STATUS_STYLES[String(user.isActive)]}`}>
                                            {user.isActive ? "Active" : "Inactive"}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        {user.isActive ? (
                                            <button
                                                onClick={() => updateUser(user.id, { isActive: false })}
                                                className="px-3 h-9 rounded-xl text-xs font-semibold border border-red-100 text-red-600 hover:bg-red-50"
                                            >
                                                Deactivate
                                            </button>
                                        ) : (
                                            <button
                                                onClick={() => updateUser(user.id, { isActive: true })}
                                                className="px-3 h-9 rounded-xl text-xs font-semibold border border-emerald-100 text-emerald-600 hover:bg-emerald-50"
                                            >
                                                Activate
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            {users.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="px-6 py-10 text-center text-slate-500">
                                        No users found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            <div className="bg-white rounded-[24px] border border-slate-100 p-6">
                <p className="text-xs uppercase tracking-widest text-slate-400 font-semibold">User Growth (30 days)</p>
                <SimpleLineChart
                    data={userGrowth.map((d: any) => ({ date: d.date, value: Number(d.count || 0) }))}
                    stroke="#0f172a"
                    fill="rgba(15, 23, 42, 0.08)"
                />
            </div>

            <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500 font-medium">
                    Page {page} of {totalPages} · {total} users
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
