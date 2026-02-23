"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loading } from "@/components/ui/loading";
import { toast } from "react-hot-toast";
import { loginSchema, LoginFormData } from "@/features/auth/schemas/login.schema";
import { authService } from "@/features/auth/services/auth.service";
import { authStorage } from "@/lib/auth-storage";
import { useUserStore } from "@/features/user/store/userStore";

export function AdminLoginForm() {
    const router = useRouter();
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const { setUser } = useUserStore();

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
    });

    useEffect(() => {
        if (authStorage.isAuthenticated()) {
            const user = authStorage.getUserFromToken();
            if (user?.role === "ADMIN") {
                router.replace("/admin");
            }
        }
    }, [router]);

    const onSubmit = async (data: LoginFormData) => {
        setIsLoading(true);
        try {
            const response = await authService.login(data);
            const authData = response.data || response;
            const role = authData.user?.role || authData.role;

            if (authData.user) {
                setUser(authData.user);
            }

            if (role !== "ADMIN") {
                authService.logout();
                toast.error("Admin access only.");
                setIsLoading(false);
                return;
            }

            toast.success("Welcome back, Admin.");
            router.push("/admin");
        } catch (err) {
            const message = err instanceof Error ? err.message : "Failed to login";
            toast.error(message);
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col h-full">
            <div className="mb-6">
                <div className="flex items-center gap-2 text-primary mb-2">
                    <ShieldCheck className="w-5 h-5" />
                    <span className="text-xs font-semibold uppercase tracking-[0.2em]">Admin Portal</span>
                </div>
                <h1 className="text-3xl font-semibold text-foreground tracking-tight mb-2">
                    Admin Sign In
                </h1>
                <p className="text-muted-foreground text-sm leading-relaxed">
                    Securely access the Pixbay admin console.
                </p>
            </div>

            <div className="space-y-4 flex-1">
                <div className="space-y-1.5">
                    <Label htmlFor="email" className="text-foreground font-medium text-[13px]">
                        Email address
                    </Label>
                    <Input
                        id="email"
                        type="email"
                        placeholder="admin@pixbay.com"
                        className="h-10 rounded-xl border-border bg-input text-foreground placeholder:text-muted focus:ring-2 focus:ring-ring/20 focus:border-ring text-sm"
                        {...register("email")}
                    />
                    {errors.email && (
                        <p className="text-[11px] text-red-500 mt-0.5">{errors.email.message}</p>
                    )}
                </div>

                <div className="space-y-1.5">
                    <Label htmlFor="password" className="text-foreground font-medium text-[13px]">
                        Password
                    </Label>
                    <div className="relative">
                        <Input
                            id="password"
                            type={showPassword ? "text" : "password"}
                            placeholder="••••••••"
                            className="h-10 rounded-xl border-border bg-input text-foreground placeholder:text-muted pr-10 focus:ring-2 focus:ring-ring/20 focus:border-ring text-sm"
                            {...register("password")}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-slate-600 transition-colors"
                        >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                    </div>
                    {errors.password && (
                        <p className="text-[11px] text-red-500 mt-0.5">{errors.password.message}</p>
                    )}
                </div>
                <div className="flex justify-end">
                    <a href="/admin/forgot-password" className="text-[13px] font-semibold text-slate-900 hover:underline">
                        Forgot Password?
                    </a>
                </div>
            </div>

            <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-11 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-base mt-6 transition-all"
            >
                {isLoading ? <Loading size="sm" /> : "Log In"}
            </Button>
        </form>
    );
}
