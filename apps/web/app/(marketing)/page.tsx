"use client";

import type { ChatState, Project } from "@deviscope/shared";
import { useEffect, useState } from "react";
import { AuthModal } from "@/components/auth/AuthModal";
import { ConversationalForm } from "@/components/dashboard/conversationalForm/ConversationalForm";

export default function LandingPage() {
	const [initialData, setInitialData] = useState<
		Partial<Project> & { chatState: ChatState }
	>();
	const [isLoading, setIsLoading] = useState(true);
	const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

	useEffect(() => {
		const savedData = localStorage.getItem("temp_deviscope_project");
		if (savedData) {
			try {
				const result = JSON.parse(savedData);
				setInitialData({ chatState: result.chatState, name: result.name });
			} catch (e) {
				console.error("Erreur localStorage", e);
			}
		}
		setIsLoading(false);
	}, []);

	if (isLoading) return null;

	return (
		<div className="flex flex-col items-center justify-center text-center p-6 space-y-8 py-12 md:py-20">
			<div className="space-y-4">
				<h1 className="text-5xl md:text-6xl font-extrabold tracking-tight">
					Ne signez plus vos devis{" "}
					<span className="text-primary">les yeux fermés.</span>
				</h1>
				<p className="max-w-[600px] mx-auto text-lg text-muted-foreground">
					Simulez le prix de vos travaux, analysez vos devis par IA et comparez
					les tarifs des artisans.
				</p>
			</div>

			<div className="w-full max-w-4xl aspect-[4/5] md:aspect-video max-h-[750px] bg-white rounded-md shadow-2xl shadow-primary/10 border border-slate-200 overflow-hidden relative">
				<ConversationalForm
					initialData={initialData}
					preventStartAnalyze={() => setIsAuthModalOpen(true)}
				/>
			</div>
			<AuthModal
				open={isAuthModalOpen}
				defaultMode="signup"
				onOpenChange={setIsAuthModalOpen}
			/>
		</div>
	);
}
