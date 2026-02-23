"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { Loading } from "@/components/ui/loading";
import { ModernSelect } from "@/components/ui/modern-select";
import { userService } from "@/features/user/services/user.service";
import { adminService } from "@/features/admin/services/admin.service";
import { SimpleLineChart } from "@/features/admin/components/charts/SimpleLineChart";
import { SimpleBarChart } from "@/features/admin/components/charts/SimpleBarChart";

const RANGE_OPTIONS = ["Last 7 days", "Last 30 days", "Last 90 days"];

type ProfileForm = {
    firstName: string;
    lastName: string;
    city: string;
    country: string;
    phoneNumber: string;
    dateOfBirth: string;
};

const defaultForm: ProfileForm = {
    firstName: "",
    lastName: "",
    city: "",
    country: "",
    phoneNumber: "",
    dateOfBirth: ""
};

export default function AdminProfilePage() {
    const [form, setForm] = useState<ProfileForm>(defaultForm);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [rangeLabel, setRangeLabel] = useState(RANGE_OPTIONS[1]);
    const rangeDays = rangeLabel === "Last 7 days" ? 7 : rangeLabel === "Last 90 days" ? 90 : 30;

    const {
        data: profileResponse,
        isLoading: isProfileLoading,
        isError: isProfileError,
        error: profileError,
        refetch: refetchProfile
    } = useQuery({
        queryKey: ["admin-profile-me"],
        queryFn: () => userService.getMe()
    });

    const {
        data: summaryResponse,
        isLoading: isSummaryLoading
    } = useQuery({
        queryKey: ["admin-profile-summary", rangeDays],
        queryFn: () => adminService.getSummary({ rangeDays })
    });

    const updateMutation = useMutation({
        mutationFn: (payload: Record<string, string>) => userService.updateProfile(payload),
        onSuccess: async () => {
            toast.success("Profile updated successfully.");
            await refetchProfile();
        },
        onError: (error: Error) => {
            toast.error(error.message || "Failed to update profile.");
        }
    });

    const uploadMutation = useMutation({
        mutationFn: (file: File) => userService.uploadProfilePicture(file),
        onSuccess: async () => {
            toast.success("Profile picture updated.");
            setSelectedFile(null);
            await refetchProfile();
        },
        onError: (error: Error) => {
            toast.error(error.message || "Failed to upload profile picture.");
        }
    });

    const profile = useMemo(
        () => (profileResponse as any)?.data || profileResponse || null,
        [profileResponse]
    );

    const summary = useMemo(
        () => (summaryResponse as any)?.data || summaryResponse || {},
        [summaryResponse]
    );

    useEffect(() => {
        if (!profile) return;
        setForm({
            firstName: profile.firstName || "",
            lastName: profile.lastName || "",
            city: profile.city || "",
            country: profile.country || "",
            phoneNumber: profile.phoneNumber || "",
            dateOfBirth: profile.dateOfBirth ? new Date(profile.dateOfBirth).toISOString().slice(0, 10) : ""
        });
    }, [profile]);

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();

        if (!form.firstName.trim() || !form.lastName.trim()) {
            toast.error("First name and last name are required.");
            return;
        }

        updateMutation.mutate({
            firstName: form.firstName.trim(),
            lastName: form.lastName.trim(),
            city: form.city.trim(),
            country: form.country.trim(),
            phoneNumber: form.phoneNumber.trim(),
            dateOfBirth: form.dateOfBirth
        });
    };

    const analytics = summary?.analytics || {};
    const userGrowth = (analytics.userGrowth || []).map((item: any) => ({
        date: item.date,
        value: Number(item.count || 0)
    }));
    const transactionVolume = (analytics.series || []).map((item: any) => ({
        date: item.date,
        value: Number(item.volume || 0)
    }));

    if (isProfileLoading) {
        return (
            <div className="flex items-center justify-center min-h-[300px] bg-white rounded-[24px] border border-slate-100">
                <Loading size="lg" />
            </div>
        );
    }

    if (isProfileError || !profile) {
        return (
            <div className="flex items-center justify-center min-h-[300px] bg-white rounded-[24px] border border-slate-100">
                <p className="text-slate-500 font-medium">
                    {(profileError as Error)?.message || "Failed to load profile."}
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Profile</h1>
                    <p className="text-sm text-slate-500 font-medium mt-1">Manage your admin account information.</p>
                </div>
                <ModernSelect
                    value={rangeLabel}
                    onChange={setRangeLabel}
                    options={RANGE_OPTIONS}
                    placeholder="Range"
                    className="w-48"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="bg-white rounded-[24px] border border-slate-100 p-6 lg:col-span-2">
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest mb-2">First Name</label>
                                <input
                                    value={form.firstName}
                                    onChange={(event) => setForm((prev) => ({ ...prev, firstName: event.target.value }))}
                                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm"
                                    placeholder="First name"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest mb-2">Last Name</label>
                                <input
                                    value={form.lastName}
                                    onChange={(event) => setForm((prev) => ({ ...prev, lastName: event.target.value }))}
                                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm"
                                    placeholder="Last name"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest mb-2">City</label>
                                <input
                                    value={form.city}
                                    onChange={(event) => setForm((prev) => ({ ...prev, city: event.target.value }))}
                                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm"
                                    placeholder="City"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest mb-2">Country</label>
                                <input
                                    value={form.country}
                                    onChange={(event) => setForm((prev) => ({ ...prev, country: event.target.value }))}
                                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm"
                                    placeholder="Country"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest mb-2">Phone Number</label>
                                <input
                                    value={form.phoneNumber}
                                    onChange={(event) => setForm((prev) => ({ ...prev, phoneNumber: event.target.value }))}
                                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm"
                                    placeholder="+250..."
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest mb-2">Date of Birth</label>
                                <input
                                    type="date"
                                    value={form.dateOfBirth}
                                    onChange={(event) => setForm((prev) => ({ ...prev, dateOfBirth: event.target.value }))}
                                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={updateMutation.isPending}
                                className="h-11 px-5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 disabled:opacity-70"
                            >
                                {updateMutation.isPending ? "Saving..." : "Save Changes"}
                            </button>
                        </div>
                    </form>
                </div>

                <div className="bg-white rounded-[24px] border border-slate-100 p-6 space-y-4">
                    <div>
                        <p className="text-xs uppercase tracking-widest text-slate-400 font-semibold">Account</p>
                        <p className="text-sm font-semibold text-slate-900 mt-2">{profile.email || "-"}</p>
                        <p className="text-xs text-slate-500 mt-1">Role: {profile.role || "ADMIN"}</p>
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest mb-2">Profile Picture</label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(event) => setSelectedFile(event.target.files?.[0] || null)}
                            className="block w-full text-sm text-slate-600 file:mr-3 file:h-9 file:px-3 file:rounded-lg file:border file:border-slate-200 file:bg-slate-50 file:text-slate-700 file:text-xs file:font-semibold"
                        />
                        <button
                            type="button"
                            disabled={!selectedFile || uploadMutation.isPending}
                            onClick={() => selectedFile && uploadMutation.mutate(selectedFile)}
                            className="mt-3 h-10 w-full rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-70"
                        >
                            {uploadMutation.isPending ? "Uploading..." : "Upload Picture"}
                        </button>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-[24px] border border-slate-100 p-6">
                    <p className="text-xs uppercase tracking-widest text-slate-400 font-semibold">Platform User Growth</p>
                    {isSummaryLoading ? (
                        <div className="mt-4 flex items-center justify-center min-h-[160px]">
                            <Loading size="md" />
                        </div>
                    ) : (
                        <SimpleLineChart
                            data={userGrowth}
                            stroke="#0f172a"
                            fill="rgba(15, 23, 42, 0.08)"
                        />
                    )}
                </div>
                <div className="bg-white rounded-[24px] border border-slate-100 p-6">
                    <p className="text-xs uppercase tracking-widest text-slate-400 font-semibold">Transaction Volume</p>
                    {isSummaryLoading ? (
                        <div className="mt-4 flex items-center justify-center min-h-[140px]">
                            <Loading size="md" />
                        </div>
                    ) : (
                        <SimpleBarChart
                            data={transactionVolume}
                            color="#0ea5e9"
                        />
                    )}
                </div>
            </div>
        </div>
    );
}
