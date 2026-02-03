"use client";

import { APP_CONFIG } from "@deviscope/shared";
import { HelpCircle, Mail, MessageSquare } from "lucide-react";
import { ContactForm } from "@/components/public/ContactForm";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { useUser } from "@/context/UserContext";

export default function SupportPage() {
	const { profile } = useUser();

	const planLabel = profile?.planType === "pro" ? "Plan Pro" : "Plan Gratuit";
	const planColor =
		profile?.planType === "pro" ? "text-primary" : "text-slate-400";

	return (
		<div className="space-y-8">
			{/* Header contextuel */}
			<div className="bg-slate-50 border border-slate-200 rounded-[var(--radius)] p-6">
				<div className="flex items-start justify-between">
					<div>
						<h1 className="text-2xl font-bold text-slate-900 mb-2">
							Centre de Support
						</h1>
						<p className="text-slate-600 text-sm">
							Besoin d'aide ? Nous sommes là pour vous assister.
						</p>
					</div>
					<div className="text-right">
						<span className={`text-sm font-semibold ${planColor}`}>
							{planLabel}
						</span>
					</div>
				</div>
			</div>

			{/* Contenu principal */}
			<div className="grid grid-cols-1 md:grid-cols-3 gap-8">
				{/* Colonne gauche : Infos de contact */}
				<div className="space-y-4">
					<InfoCard
						icon={<Mail className="text-primary" size={20} />}
						title="Email"
						desc={APP_CONFIG.SUPPORT_EMAIL}
						bgColor="bg-primary/10"
					/>
					<InfoCard
						icon={<MessageSquare className="text-emerald-600" size={20} />}
						title="Réponse"
						desc="24-48h ouvrés"
						bgColor="bg-emerald-50"
					/>
					<InfoCard
						icon={<HelpCircle className="text-blue-600" size={20} />}
						title="FAQ"
						desc="Consultez nos réponses"
						bgColor="bg-blue-50"
						actionLink="/faq"
						actionLabel="Voir la FAQ"
					/>
				</div>

				{/* Colonne droite : Formulaire */}
				<Card className="md:col-span-2 border-none shadow-md">
					<CardContent className="p-8">
						<h2 className="text-xl font-bold text-slate-900 mb-6">
							Envoyez-nous un message
						</h2>
						<ContactForm
							defaultValues={{
								subject: `Support - ${planLabel}`,
							}}
						/>
					</CardContent>
				</Card>
			</div>

			{/* Section d'aide supplémentaire */}
			<div className="bg-blue-50 border border-blue-200 rounded-[var(--radius)] p-6">
				<div className="flex gap-4">
					<div className="shrink-0 pt-0.5">
						<HelpCircle className="text-blue-600" size={20} />
					</div>
					<div>
						<h3 className="font-semibold text-blue-900 mb-1">
							Problème courant ?
						</h3>
						<p className="text-sm text-blue-800 mb-3">
							Consultez notre FAQ pour trouver des réponses instantanées à vos
							questions.
						</p>
						<Button
							variant="outline"
							size="sm"
							className="border-blue-300 text-blue-700 hover:bg-blue-100"
							asChild
						>
							<a href="/faq">Accéder à la FAQ</a>
						</Button>
					</div>
				</div>
			</div>
		</div>
	);
}

function InfoCard({
	icon,
	title,
	desc,
	bgColor = "bg-primary/10",
	actionLink,
	actionLabel,
}: {
	icon: React.ReactNode;
	title: string;
	desc: string;
	bgColor?: string;
	actionLink?: string;
	actionLabel?: string;
}) {
	return (
		<Card className="border-none shadow-sm">
			<CardContent className="p-6 space-y-3">
				<div className="flex items-start gap-3">
					<div className={`p-2 rounded-[var(--radius)] ${bgColor}`}>{icon}</div>
					<div>
						<h3 className="font-semibold text-slate-900">{title}</h3>
						<p className="text-sm text-muted-foreground">{desc}</p>
					</div>
				</div>
				{actionLink && actionLabel && (
					<Button
						variant="ghost"
						size="sm"
						className="w-full text-xs justify-start pl-0 hover:bg-transparent text-primary hover:underline"
						asChild
					>
						<a href={actionLink}>{actionLabel}</a>
					</Button>
				)}
			</CardContent>
		</Card>
	);
}
