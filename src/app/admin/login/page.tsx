import Image from "next/image";
import { AdminLoginForm } from "@/features/admin/components/AdminLoginForm";

export default function AdminLoginPage() {
    return (
        <div className="flex min-h-screen w-full font-sans bg-card overflow-hidden">
            <div className="hidden lg:block sticky top-0 h-screen w-1/2 overflow-hidden bg-slate-900">
                <Image
                    src="/hero.png"
                    alt="Admin login illustration"
                    fill
                    className="object-cover opacity-70"
                    priority
                />
            </div>

            <div className="flex-1 flex flex-col justify-center items-center p-6 sm:p-12 bg-white overflow-y-auto min-h-screen">
                <div className="w-full max-w-[480px] py-4">
                    <AdminLoginForm />
                </div>
            </div>
        </div>
    );
}
