"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { adminService } from "@/features/admin/services/admin.service";
import { Loading } from "@/components/ui/loading";
import { ModernSelect } from "@/components/ui/modern-select";

const RANGE_OPTIONS = ["Last 7 days", "Last 30 days", "Last 90 days"];

export default function AdminSettingsPage() {
    const [rangeLabel, setRangeLabel] = useState(RANGE_OPTIONS[1]);
    const rangeDays = rangeLabel === "Last 7 days" ? 7 : rangeLabel === "Last 90 days" ? 90 : 30;

    const { data, isLoading } = useQuery({
        queryKey: ["admin-settings-summary", rangeDays],
        queryFn: async () => {
            const res = await adminService.getSummary({ rangeDays });
            return res;
        }
    });

    const summary = data?.data || data;
    const analytics = summary?.analytics || {};

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">System Settings</h1>
                    <p className="text-sm text-slate-500 font-medium mt-1">Operational controls and advanced analytics.</p>
                </div>
                <ModernSelect
                    value={rangeLabel}
                    onChange={setRangeLabel}
                    options={RANGE_OPTIONS}
                    placeholder="Range"
                    className="w-48"
                />
            </div>

            {isLoading ? (
                <div className="flex items-center justify-center min-h-[300px] bg-white rounded-[24px] border border-slate-100">
                    <Loading size="lg" />
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="bg-white rounded-[24px] border border-slate-100 p-6">
                        <p className="text-xs uppercase tracking-widest text-slate-400 font-semibold">Active Users</p>
                        <p className="text-3xl font-semibold text-slate-900 mt-3">{analytics.activeUsers || 0}</p>
                        <p className="text-sm text-slate-500 mt-2">New users: {analytics.newUsers || 0}</p>
                    </div>
                    <div className="bg-white rounded-[24px] border border-slate-100 p-6">
                        <p className="text-xs uppercase tracking-widest text-slate-400 font-semibold">Total Flow</p>
                        <p className="text-3xl font-semibold text-slate-900 mt-3">
                            {summary?.financials?.currency || "RWF"} {Number(analytics.totalVolume || 0).toLocaleString()}
                        </p>
                        <p className="text-sm text-slate-500 mt-2">Transactions: {analytics.transactionsCount || 0}</p>
                    </div>
                    <div className="bg-white rounded-[24px] border border-slate-100 p-6">
                        <p className="text-xs uppercase tracking-widest text-slate-400 font-semibold">Commission</p>
                        <p className="text-3xl font-semibold text-slate-900 mt-3">
                            {summary?.financials?.currency || "RWF"} {Number(analytics.totalCommission || 0).toLocaleString()}
                        </p>
                        <p className="text-sm text-slate-500 mt-2">Earned in range</p>
                    </div>
                </div>
            )}

            <div className="bg-white rounded-[24px] border border-slate-100 p-6">
                <p className="text-xs uppercase tracking-widest text-slate-400 font-semibold">System Notes</p>
                <div className="mt-4 space-y-3 text-sm text-slate-600">
                    <p>• Admin access is restricted to verified accounts with `ADMIN` role.</p>
                    <p>• Analytics range controls the activity and transaction windows for all dashboards.</p>
                    <p>• Commission totals are computed from completed `COMMISSION` transactions.</p>
                </div>
            </div>
        </div>
    );
}
