import { api } from "@/services/api";
import { authStorage } from "@/lib/auth-storage";

export const adminService = {
    getSummary(params?: Record<string, any>) {
        return api.get("/admin/summary", { params });
    },
    getUsers(params?: Record<string, any>) {
        return api.get("/admin/users", { params });
    },
    updateUser(userId: string, data: Record<string, any>) {
        return api.patch(`/admin/users/${userId}`, data);
    },
    getCreators(params?: Record<string, any>) {
        return api.get("/admin/creators", { params });
    },
    verifyCreator(creatorId: string, data: Record<string, any>) {
        return api.patch(`/admin/creators/${creatorId}/verify`, data);
    },
    getDisputes(params?: Record<string, any>) {
        return api.get("/admin/disputes", { params });
    },
    resolveDispute(disputeId: string, data: Record<string, any>) {
        return api.patch(`/admin/disputes/${disputeId}/resolve`, data);
    },
    getSupportTickets(params?: Record<string, any>) {
        return api.get("/admin/support", { params });
    },
    updateSupportTicket(ticketId: string, data: Record<string, any>) {
        return api.patch(`/admin/support/${ticketId}`, data);
    },
    getTransactions(params?: Record<string, any>) {
        return api.get("/admin/transactions", { params });
    },
    getJobs(params?: Record<string, any>) {
        return api.get("/admin/jobs", { params });
    },
    updateJob(jobId: string, data: Record<string, any>) {
        return api.patch(`/admin/jobs/${jobId}`, data);
    },
    getCategories(params?: Record<string, any>) {
        return api.get("/admin/categories", { params });
    },
    createCategory(data: Record<string, any>) {
        return api.post("/categories", data);
    },
    updateCategory(categoryId: string, data: Record<string, any>) {
        return api.put(`/categories/${categoryId}`, data);
    },
    deleteCategory(categoryId: string) {
        return api.delete(`/categories/${categoryId}`);
    },
    async exportCsv(resource: string, params?: Record<string, any>) {
        const accessToken = authStorage.getAccessToken();
        const searchParams = new URLSearchParams();
        if (params) {
            Object.entries(params).forEach(([key, value]) => {
                if (value !== undefined && value !== null && value !== "") {
                    searchParams.append(key, String(value));
                }
            });
        }
        const query = searchParams.toString();
        const url = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1"}/admin/exports/${resource}${query ? `?${query}` : ""}`;

        const res = await fetch(url, {
            headers: {
                Authorization: accessToken ? `Bearer ${accessToken}` : ""
            }
        });

        if (!res.ok) {
            throw new Error("Failed to export CSV");
        }

        const blob = await res.blob();
        const fileName = `${resource}.csv`;
        const blobUrl = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = blobUrl;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(blobUrl);
    }
};
