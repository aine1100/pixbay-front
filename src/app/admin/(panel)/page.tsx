"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { adminService } from "@/features/admin/services/admin.service";
import { Loading } from "@/components/ui/loading";
import { ModernSelect } from "@/components/ui/modern-select";
import { SimpleLineChart } from "@/features/admin/components/charts/SimpleLineChart";
import { SimpleBarChart } from "@/features/admin/components/charts/SimpleBarChart";

const RANGE_OPTIONS = ["Last 7 days", "Last 30 days", "Last 90 days"];

export default function AdminOverviewPage() {
    const [rangeLabel, setRangeLabel] = useState(RANGE_OPTIONS[1]);
    const rangeDays = rangeLabel === "Last 7 days" ? 7 : rangeLabel === "Last 90 days" ? 90 : 30;

    const { data, isLoading, isError } = useQuery({
        queryKey: ["admin-summary", rangeDays],
        queryFn: async () => {
            const res = await adminService.getSummary({ rangeDays });
            return res;
        }
    });

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[300px] bg-white rounded-[24px] border border-slate-100">
                <Loading size="lg" />
            </div>
        );
    }

    if (isError || !data) {
        return (
            <div className="flex items-center justify-center min-h-[300px] bg-white rounded-[24px] border border-slate-100">
                <p className="text-slate-500 font-medium">Failed to load admin summary.</p>
            </div>
        );
    }

    const summary = data.data || data;
    const analytics = summary.analytics || {};
    const series = analytics.series || [];
    const userGrowth = analytics.userGrowth || [];
    const creatorGrowth = analytics.creatorGrowth || [];
    const jobGrowth = analytics.jobGrowth || [];

    const volumeSeries = series.map((d: any) => ({
        date: d.date,
        value: Number(d.volume || 0)
    }));

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Overview</h1>
                    <p className="text-sm text-slate-500 font-medium mt-1">Platform snapshot and key metrics.</p>
                </div>
                <ModernSelect
                    value={rangeLabel}
                    onChange={setRangeLabel}
                    options={RANGE_OPTIONS}
                    placeholder="Range"
                    className="w-48"
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white rounded-[24px] border border-slate-100 p-6">
                    <p className="text-xs uppercase tracking-widest text-slate-400 font-semibold">Users</p>
                    <p className="text-3xl font-semibold text-slate-900 mt-3">{summary.users?.total || 0}</p>
                    <p className="text-sm text-slate-500 mt-2">Creators: {summary.users?.creators || 0} · Clients: {summary.users?.clients || 0}</p>
                </div>
                <div className="bg-white rounded-[24px] border border-slate-100 p-6">
                    <p className="text-xs uppercase tracking-widest text-slate-400 font-semibold">Active Users</p>
                    <p className="text-3xl font-semibold text-slate-900 mt-3">{analytics.activeUsers || 0}</p>
                    <p className="text-sm text-slate-500 mt-2">New: {analytics.newUsers || 0} in range</p>
                </div>
                <div className="bg-white rounded-[24px] border border-slate-100 p-6">
                    <p className="text-xs uppercase tracking-widest text-slate-400 font-semibold">Revenue</p>
                    <p className="text-3xl font-semibold text-slate-900 mt-3">
                        {summary.financials?.currency || "RWF"} {Number(summary.financials?.totalRevenue || 0).toLocaleString()}
                    </p>
                    <p className="text-sm text-slate-500 mt-2">All completed transactions</p>
                </div>
                <div className="bg-white rounded-[24px] border border-slate-100 p-6">
                    <p className="text-xs uppercase tracking-widest text-slate-400 font-semibold">Commission</p>
                    <p className="text-3xl font-semibold text-slate-900 mt-3">
                        {summary.financials?.currency || "RWF"} {Number(analytics.totalCommission || 0).toLocaleString()}
                    </p>
                    <p className="text-sm text-slate-500 mt-2">Total commission in range</p>
                </div>
            </div>

            <div className="bg-white rounded-[24px] border border-slate-100 p-6">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <p className="text-xs uppercase tracking-widest text-slate-400 font-semibold">Transaction Volume</p>
                        <p className="text-sm text-slate-500">Total flow: {summary.financials?.currency || "RWF"} {Number(analytics.totalVolume || 0).toLocaleString()}</p>
                    </div>
                    <p className="text-sm text-slate-500">Transactions: {analytics.transactionsCount || 0}</p>
                </div>
                <SimpleBarChart data={volumeSeries} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="bg-white rounded-[24px] border border-slate-100 p-6">
                    <p className="text-xs uppercase tracking-widest text-slate-400 font-semibold">User Growth</p>
                    <SimpleLineChart
                        data={userGrowth.map((d: any) => ({ date: d.date, value: Number(d.count || 0) }))}
                        stroke="#0f172a"
                        fill="rgba(15, 23, 42, 0.08)"
                    />
                </div>
                <div className="bg-white rounded-[24px] border border-slate-100 p-6">
                    <p className="text-xs uppercase tracking-widest text-slate-400 font-semibold">Creator Growth</p>
                    <SimpleLineChart
                        data={creatorGrowth.map((d: any) => ({ date: d.date, value: Number(d.count || 0) }))}
                        stroke="#0ea5e9"
                        fill="rgba(14, 165, 233, 0.08)"
                    />
                </div>
                <div className="bg-white rounded-[24px] border border-slate-100 p-6">
                    <p className="text-xs uppercase tracking-widest text-slate-400 font-semibold">Job Growth</p>
                    <SimpleLineChart
                        data={jobGrowth.map((d: any) => ({ date: d.date, value: Number(d.count || 0) }))}
                        stroke="#22c55e"
                        fill="rgba(34, 197, 94, 0.08)"
                    />
                </div>
            </div>

            <div className="bg-white rounded-[24px] border border-slate-100 p-6">
                <p className="text-xs uppercase tracking-widest text-slate-400 font-semibold">Disputes</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                    <div className="p-4 rounded-2xl bg-slate-50">
                        <p className="text-sm text-slate-500 font-medium">Open</p>
                        <p className="text-2xl font-semibold text-slate-900">{summary.disputes?.open || 0}</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-slate-50">
                        <p className="text-sm text-slate-500 font-medium">Under review</p>
                        <p className="text-2xl font-semibold text-slate-900">{summary.disputes?.under_review || 0}</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-slate-50">
                        <p className="text-sm text-slate-500 font-medium">Resolved</p>
                        <p className="text-2xl font-semibold text-slate-900">{summary.disputes?.resolved || 0}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
