"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { adminService } from "@/features/admin/services/admin.service";
import { Loading } from "@/components/ui/loading";
import { toast } from "react-hot-toast";
import { ModernSelect } from "@/components/ui/modern-select";

export default function AdminCategoriesPage() {
    const [search, setSearch] = useState("");
    const [typeFilter, setTypeFilter] = useState("All");
    const [page, setPage] = useState(1);
    const { data, isLoading, refetch } = useQuery({
        queryKey: ["admin-categories", search, typeFilter, page],
        queryFn: async () => {
            const res = await adminService.getCategories({
                search,
                type: typeFilter === "All" ? "" : typeFilter,
                page,
                limit: 10
            });
            return res;
        }
    });

    const categories = data?.data || [];
    const total = data?.count || 0;
    const totalPages = Math.max(1, Math.ceil(total / (data?.limit || 10)));
    const [form, setForm] = useState({ name: "", slug: "", description: "", type: "" });
    const [editingId, setEditingId] = useState<string | null>(null);

    useEffect(() => {
        if (!form.slug && form.name) {
            setForm((prev) => ({ ...prev, slug: prev.name.toLowerCase().replace(/\s+/g, "-") }));
        }
    }, [form.name, form.slug]);

    const submit = async () => {
        try {
            if (!form.name || !form.slug) {
                toast.error("Name and slug are required");
                return;
            }
            if (editingId) {
                await adminService.updateCategory(editingId, form);
                toast.success("Category updated");
            } else {
                await adminService.createCategory(form);
                toast.success("Category created");
            }
            setForm({ name: "", slug: "", description: "", type: "" });
            setEditingId(null);
            refetch();
        } catch (err: any) {
            toast.error(err.message || "Failed to save category");
        }
    };

    const startEdit = (category: any) => {
        setEditingId(category.id);
        setForm({
            name: category.name || "",
            slug: category.slug || "",
            description: category.description || "",
            type: category.type || ""
        });
    };

    const remove = async (categoryId: string) => {
        try {
            await adminService.deleteCategory(categoryId);
            toast.success("Category deleted");
            refetch();
        } catch (err: any) {
            toast.error(err.message || "Failed to delete category");
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Categories</h1>
                <p className="text-sm text-slate-500 font-medium mt-1">Create and manage marketplace categories.</p>
            </div>

            <div className="bg-white rounded-[24px] border border-slate-100 p-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <input
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="Name"
                        className="h-11 rounded-xl border border-slate-200 bg-white px-4 text-sm"
                    />
                    <input
                        value={form.slug}
                        onChange={(e) => setForm({ ...form, slug: e.target.value })}
                        placeholder="Slug"
                        className="h-11 rounded-xl border border-slate-200 bg-white px-4 text-sm"
                    />
                    <ModernSelect
                        value={form.type || "Type"}
                        onChange={(val) => setForm({ ...form, type: val === "Type" ? "" : val })}
                        options={["Type", "PHOTOGRAPHY", "VIDEO", "BOTH"]}
                        placeholder="Type"
                    />
                    <button
                        onClick={submit}
                        className="h-11 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90"
                    >
                        {editingId ? "Update" : "Create"}
                    </button>
                </div>
                <textarea
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Description"
                    className="mt-4 w-full rounded-xl border border-slate-200 bg-white p-4 text-sm"
                    rows={3}
                />
            </div>

            <div className="bg-white rounded-[24px] border border-slate-100 p-6 flex flex-wrap items-center gap-3">
                <ModernSelect
                    value={typeFilter}
                    onChange={(val) => {
                        setTypeFilter(val);
                        setPage(1);
                    }}
                    options={["All", "PHOTOGRAPHY", "VIDEO", "BOTH"]}
                    placeholder="Type"
                    className="w-48"
                />
                <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search categories"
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
                    onClick={() => adminService.exportCsv("categories", { search, type: typeFilter === "All" ? "" : typeFilter })}
                    className="h-10 rounded-xl px-4 text-sm font-semibold border border-slate-200 text-slate-600 hover:bg-slate-50"
                >
                    Export CSV
                </button>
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
                                <th className="text-left px-6 py-4 font-semibold">Category</th>
                                <th className="text-left px-6 py-4 font-semibold">Slug</th>
                                <th className="text-left px-6 py-4 font-semibold">Type</th>
                                <th className="text-right px-6 py-4 font-semibold">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {categories.map((cat: any) => (
                                <tr key={cat.id} className="border-t border-slate-100">
                                    <td className="px-6 py-4">
                                        <div className="font-semibold text-slate-900">{cat.name}</div>
                                        <div className="text-xs text-slate-500">{cat.description || "No description"}</div>
                                    </td>
                                    <td className="px-6 py-4 text-slate-600 font-medium">{cat.slug}</td>
                                    <td className="px-6 py-4 text-slate-600 font-medium">{cat.type || "N/A"}</td>
                                    <td className="px-6 py-4 text-right space-x-2">
                                        <button
                                            onClick={() => startEdit(cat)}
                                            className="px-3 h-9 rounded-xl text-xs font-semibold border border-slate-200 text-slate-600 hover:bg-slate-50"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => remove(cat.id)}
                                            className="px-3 h-9 rounded-xl text-xs font-semibold border border-red-100 text-red-600 hover:bg-red-50"
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {categories.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="px-6 py-10 text-center text-slate-500">
                                        No categories found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500 font-medium">
                    Page {page} of {totalPages} · {total} categories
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
