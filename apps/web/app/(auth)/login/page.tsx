"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth/AuthForm";
import { Brand } from "@/components/ui/Brand";

function LoginContent() {
	const router = useRouter();
	const searchParams = useSearchParams();

	const mode = (searchParams.get("mode") as "login" | "signup") || "login";

	return (
		<div className="w-full max-w-md p-8 bg-white rounded-[var(--radius)] border shadow-xl shadow-slate-200/50">
			<div className="flex flex-col items-center mb-8 space-y-2">
				<Brand />
				<p className="text-sm text-slate-500 font-medium">
					{mode === "signup"
						? "Créez votre compte expert en quelques secondes"
						: "Heureux de vous revoir !"}
				</p>
			</div>

			<AuthForm
				defaultMode={mode}
				onLoginSuccess={(project) => {
					debugger;
					project
						? router.push(`/projects/${project.id}`)
						: router.push("/dashboard");
				}}
			/>
		</div>
	);
}

export default function LoginPage() {
	return (
		<div className="flex items-center justify-center min-h-[calc(100vh-64px)] bg-slate-50 px-4">
			{/* Suspense est obligatoire car on utilise useSearchParams avec Next.js (Static Rendering) */}
			<Suspense
				fallback={
					<div className="text-slate-400 font-medium">Chargement...</div>
				}
			>
				<LoginContent />
			</Suspense>
		</div>
	);
}
