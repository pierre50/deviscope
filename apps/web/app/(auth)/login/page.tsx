"use client";

import { useRouter } from "next/navigation";
import { AuthForm } from "@/components/auth/AuthForm";

export default function LoginPage() {
	const router = useRouter();
	return (
		<div className="flex items-center justify-center min-h-screen bg-[#f8f9fa] px-4">
			<div className="w-full max-w-md p-8 bg-white rounded-2xl border shadow-sm">
				<h1 className="text-2xl font-bold text-center mb-6">Deviscope</h1>
				<AuthForm onLoginSuccess={() => router.push("/dashboard")} />
			</div>
		</div>
	);
}
