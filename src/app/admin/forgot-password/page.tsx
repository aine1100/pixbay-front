import Image from "next/image";
import { ForgotPasswordForm } from "@/features/auth/components/ForgotPasswordForm";

export default function AdminForgotPasswordPage() {
    return (
        <div className="flex min-h-screen w-full font-sans bg-white overflow-hidden">
            <div className="flex-1 flex flex-col justify-center items-center p-6 sm:p-12">
                <ForgotPasswordForm />
            </div>

            <div className="hidden lg:block sticky top-0 h-screen w-1/2 overflow-hidden bg-black">
                <div className="relative w-full h-full">
                    <Image
                        src="/hero.png"
                        alt="Admin forgot password illustration"
                        fill
                        className="object-cover opacity-60"
                        priority
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
                </div>
            </div>
        </div>
    );
}
