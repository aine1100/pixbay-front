"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    LayoutDashboard,
    Users,
    ShieldCheck,
    AlertCircle,
    Headphones,
    CreditCard,
    Tags,
    Briefcase,
    UserRound,
    Settings,
    LogOut
} from "lucide-react";
import { cn } from "@/lib/utils";
import { authService } from "@/features/auth/services/auth.service";

const ADMIN_MENU_ITEMS = [
    { label: "Overview", icon: LayoutDashboard, href: "/admin" },
    { label: "Users", icon: Users, href: "/admin/users" },
    { label: "Creators", icon: ShieldCheck, href: "/admin/creators" },
    { label: "Disputes", icon: AlertCircle, href: "/admin/disputes" },
    { label: "Support", icon: Headphones, href: "/admin/support" },
    { label: "Transactions", icon: CreditCard, href: "/admin/transactions" },
    { label: "Categories", icon: Tags, href: "/admin/categories" },
    { label: "Jobs", icon: Briefcase, href: "/admin/jobs" },
    { label: "Profile", icon: UserRound, href: "/admin/profile" },
    { label: "Settings", icon: Settings, href: "/admin/settings" }
];

export function AdminSidebar() {
    const pathname = usePathname();
    const router = useRouter();

    const handleLogout = () => {
        authService.logout();
        router.push("/admin/login");
    };

    return (
        <div className="flex flex-col h-full bg-white">
            <div className="flex items-center gap-3 px-8 h-20">
                <span className="text-xl font-semibold text-slate-900">Pixbay Admin</span>
            </div>

            <div className="flex-1 px-4 py-4 space-y-8 overflow-y-auto custom-scrollbar">
                <nav className="space-y-1">
                    {ADMIN_MENU_ITEMS.map((item) => {
                        const isOverview = item.href === "/admin";
                        const isActive = isOverview
                            ? pathname === "/admin"
                            : pathname === item.href || pathname.startsWith(item.href + "/");
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    "group flex items-center gap-4 px-4 h-12 rounded-xl transition-all relative",
                                    isActive
                                        ? "bg-primary text-white"
                                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                                )}
                            >
                                <item.icon className={cn("w-5 h-5 transition-colors", isActive ? "text-white" : "text-slate-600 group-hover:text-slate-900")} />
                                <span className="text-[14px] font-semibold">{item.label}</span>
                            </Link>
                        );
                    })}
                    <button
                        onClick={handleLogout}
                        className="w-full group flex items-center gap-4 px-4 h-12 rounded-xl text-slate-600 hover:text-primary hover:bg-slate-50 transition-all text-left mt-4"
                    >
                        <LogOut className="w-5 h-5 text-slate-600 group-hover:text-primary transition-colors" />
                        <span className="text-[14px] font-semibold">Logout</span>
                    </button>
                </nav>
            </div>
        </div>
    );
}
