"use client";

import { APP_CONFIG, FREE_PLAN, SUBSCRIPTION_PLANS } from "@deviscope/shared";
import { Search } from "lucide-react";
import { useState } from "react";
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "@/components/ui/Accordion";
import { Input } from "@/components/ui/Input";

const faqCategories = [
	{
		id: "getting-started",
		title: "Démarrer",
		icon: "🚀",
		questions: [
			{
				id: "create-project",
				question: "Je viens de créer un projet, comment ça marche ?",
				answer:
					"Après création du projet, vous accédez au chat IA. Deux chemins s'offrent à vous : Simulation (pour estimer un budget à partir de photos) ou Analyse (pour auditer des devis reçus). Choisissez l'option qui correspond à votre besoin, puis envoyez vos fichiers. Une fois terminé, cliquez sur 'J'ai terminé' pour confirmer votre localisation et lancer l'analyse.",
			},
			{
				id: "simulation-vs-analyze",
				question: "Quelle est la différence entre 'Simulation' et 'Analyse' ?",
				answer:
					"Simulation : Vous envoyez des photos de votre projet (façade, cuisine, salle de bain...) et l'IA estime un budget probable basé sur le marché. Analyse : Vous uploadez des devis reçus d'artisans et l'IA les audite pour détecter les anomalies, vérifier les prix, et les comparer à la simulation ou entre eux.",
			},
			{
				id: "wrong-choice",
				question:
					"Je me suis trompé de choix (Simulation vs Analyse), que faire ?",
				answer:
					"Vous ne pouvez pas revenir sur ce choix dans un projet existant. Créez simplement un nouveau projet avec le bon choix. Les projets précédents resteront accessibles dans votre dashboard.",
			},
		],
	},
	{
		id: "documents",
		title: "Documents & Gestion",
		icon: "📄",
		questions: [
			{
				id: "file-limits",
				question: "Combien de fichiers je peux uploader par projet ?",
				answer: `Plan Gratuit : ${FREE_PLAN.limits.maxProjects} projets max, ${FREE_PLAN.limits.maxAnalysesPerProject} analyses par projet, ${FREE_PLAN.limits.maxFilesPerAnalysis} fichiers par analyse. Plan Pro : Illimité. Chaque fichier est limité à 10 MB.`,
			},
			{
				id: "modify-files",
				question: "Je peux modifier ou supprimer un document après upload ?",
				answer:
					"Oui, dans l'onglet 'Documents', vous pouvez supprimer individuellement les fichiers que vous n'avez plus besoin. Une fois supprimés, ils ne pourront pas être récupérés.",
			},
			{
				id: "archived-projects",
				question: "Qu'est-ce qu'un projet 'archivé' ? Je peux le réactiver ?",
				answer:
					"Les projets archivés sont masqués de votre liste principale mais restent accessibles dans l'onglet 'Archivés' du dashboard. Vous pouvez les réactiver à tout moment sans perdre vos données. Important : Les projets archivés comptent dans votre limite gratuite de 3 projets.",
			},
			{
				id: "delete-project",
				question: "Comment supprimer un projet que je ne veux plus ?",
				answer:
					"Vous pouvez archiver un projet pour le masquer de votre liste principale. Les projets archivés restent accessibles dans l'onglet 'Archivés' du dashboard. Pour l'instant, la suppression définitive n'est pas disponible. Si vous avez vraiment besoin de supprimer un projet, contactez-nous directement.",
			},
		],
	},
	{
		id: "limits-plans",
		title: "Limites & Plans",
		icon: "⭐",
		questions: [
			{
				id: "free-limit",
				question: `J'ai atteint mes ${FREE_PLAN.limits.maxProjects} projets gratuits, que faire ?`,
				answer: `Vous avez deux solutions : passer au plan ${SUBSCRIPTION_PLANS[0]?.title || "Pro"} pour créer des projets illimités, ou archiver les anciens projets que vous n'utilisez plus (ils resteront accessibles dans votre historique).`,
			},
			{
				id: "plan-difference",
				question: "Quelle est la différence entre Plan Gratuit et Pro ?",
				answer: `Plan Gratuit : ${FREE_PLAN.limits.maxProjects} projets, ${FREE_PLAN.limits.maxAnalysesPerProject} analyses par projet, ${FREE_PLAN.limits.maxFilesPerAnalysis} fichiers par analyse, accès complet aux fonctionnalités. Plan Pro (${SUBSCRIPTION_PLANS[0]?.price}€${SUBSCRIPTION_PLANS[0]?.unit}) : Projets, analyses et fichiers illimités. Aucune limite sur la fonctionnalité IA.`,
			},
			{
				id: "change-plan",
				question: "Je peux changer de plan à tout moment ?",
				answer:
					"Oui, vous pouvez passer du Gratuit au Pro à tout moment. Votre abonnement se renouvelle chaque mois. Vous pouvez aussi vous désabonner à tout moment depuis votre espace Facturation sans frais supplémentaires.",
			},
		],
	},
	{
		id: "account-security",
		title: "Compte & Sécurité",
		icon: "🔐",
		questions: [
			{
				id: "change-email",
				question: "Je peux changer mon email ?",
				answer: `Pour le moment, le changement d'email n'est pas disponible directement. Contactez-nous à ${APP_CONFIG.SUPPORT_EMAIL} si vous avez besoin de modifier votre adresse email associée au compte.`,
			},
			{
				id: "delete-account",
				question: "Si je supprime mon compte, qu'advient-il de mes projets ?",
				answer:
					"La suppression du compte entraîne la suppression définitive de tous vos projets, documents, et analyses. Cette action est irréversible. Nous vous recommandons de télécharger vos rapports PDF avant suppression si vous souhaitez les conserver.",
			},
			{
				id: "data-security",
				question: "Mes analyses sont-elles sécurisées ? Qui peut les voir ?",
				answer:
					"Oui, vos données sont chiffrées et sécurisées. Seul vous avez accès à vos projets et analyses. Nous ne revendons jamais vos données personnelles. Les analyses peuvent être utilisées de façon anonymisée pour améliorer nos services.",
			},
			{
				id: "reset-password",
				question: "Comment réinitialiser mon mot de passe ?",
				answer:
					"Sur la page de connexion, cliquez sur 'Mot de passe oublié'. Un email de réinitialisation sera envoyé à votre adresse. Cliquez sur le lien et définissez un nouveau mot de passe. L'email peut prendre quelques minutes à arriver.",
			},
		],
	},
	{
		id: "technical",
		title: "Questions Techniques",
		icon: "⚙️",
		questions: [
			{
				id: "localization-confirm",
				question:
					"Pourquoi je dois confirmer ma localisation avant l'analyse ?",
				answer:
					"La localisation permet à l'IA d'ajuster l'estimation des prix en fonction des tarifs régionaux. Les prix des travaux varient beaucoup selon la région (Île-de-France vs province). Vous pouvez corriger votre code postal dans votre profil avant de lancer l'analyse.",
			},
			{
				id: "confidence-index",
				question: "Qu'est-ce que l'indice de confiance sur la simulation ?",
				answer:
					"C'est un score (0-100%) qui indique la fiabilité de l'estimation. Il dépend de la qualité des photos, du nombre de détails reconnus, et de la clarté de la description. Plus le score est haut, plus l'estimation est fiable.",
			},
			{
				id: "file-format",
				question: "Quels formats de fichiers acceptez-vous ?",
				answer:
					"Nous acceptons les images (JPEG, PNG) et les PDF. Les images doivent être claires et bien éclairées pour que l'IA puisse les analyser correctement. Les fichiers sont limités à 10 MB chacun.",
			},
		],
	},
	{
		id: "billing-support",
		title: "Facturation & Support",
		icon: "💳",
		questions: [
			{
				id: "download-invoices",
				question: "Où puis-je télécharger mes factures ?",
				answer:
					"Dans votre espace utilisateur, allez dans Paramètres > Facturation. Vous y trouverez accès au portail Stripe où vous pouvez télécharger toutes vos factures et gérer votre moyen de paiement.",
			},
			{
				id: "contact-support",
				question: "Comment contacter le support ?",
				answer: `Vous pouvez nous écrire à ${APP_CONFIG.SUPPORT_EMAIL} ou utiliser le formulaire de contact dans l'app (Paramètres > Support). Nous répondons en 24-48h. Pour les urgences, mettez 'URGENT' en objet de votre email.`,
			},
		],
	},
	APP_CONFIG.IS_BETA && {
		id: "beta-status",
		title: "À propos",
		icon: "ℹ️",
		questions: [
			{
				id: "is-beta",
				question: "Deviscope est-il en version stable ?",
				answer:
					"Non, Deviscope est actuellement en phase bêta/développement. Les fonctionnalités, les tarifs et l'interface peuvent changer à tout moment. Nous vous recommandons de ne pas dépendre entièrement de ce service pour des données critiques. Nous travaillons continuellement pour améliorer l'application.",
			},
			{
				id: "data-loss",
				question: "Mes données peuvent-elles être supprimées ?",
				answer:
					"En phase bêta, vos données peuvent être affectées lors de mises à jour majeures ou de changements d'infrastructure. Nous vous recommandons de télécharger régulièrement vos rapports PDF en cas de besoin de conservation à long terme.",
			},
		],
	},
];

export default function FAQPage() {
	const [searchQuery, setSearchQuery] = useState("");

	// Filter based on search
	const filteredCategories = faqCategories
		.filter(Boolean)
		.map((cat) => ({
			...cat,
			questions: cat.questions.filter(
				(q) =>
					q.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
					q.answer.toLowerCase().includes(searchQuery.toLowerCase()),
			),
		}))
		.filter((cat) => cat.questions.length > 0);

	const hasResults = filteredCategories.length > 0;

	return (
		<div className="min-h-screen bg-slate-50/50 py-12 px-6 scroll-mt-20">
			<div className="max-w-3xl mx-auto space-y-12">
				{/* Header */}
				<div className="text-center space-y-4">
					<h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
						Questions Fréquentes
					</h1>
					<p className="text-muted-foreground text-lg">
						Trouvez les réponses à vos questions sur Deviscope.
					</p>
				</div>

				{/* Search Bar */}
				<div className="relative">
					<Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 h-5 w-5" />
					<Input
						placeholder="Recherchez une question..."
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
						className="pl-12 py-6 text-base rounded-[var(--radius)] border-slate-200"
					/>
				</div>

				{/* FAQ Content */}
				{hasResults ? (
					<div className="space-y-8">
						{filteredCategories.map((category) => (
							<div key={category.id} className="space-y-4">
								<div className="flex items-center gap-3 mb-4">
									<span className="text-2xl">{category.icon}</span>
									<h2 className="text-2xl font-bold text-slate-900">
										{category.title}
									</h2>
									<span className="ml-auto text-sm text-slate-500 font-medium">
										{category.questions.length} question
										{category.questions.length > 1 ? "s" : ""}
									</span>
								</div>

								<div className="bg-white border border-slate-200 rounded-[var(--radius)] shadow-sm overflow-hidden">
									<Accordion type="single" collapsible>
										{category.questions.map((question, index) => (
											<AccordionItem
												key={question.id}
												value={question.id}
												className={
													index !== category.questions.length - 1
														? "border-b"
														: ""
												}
											>
												<AccordionTrigger className="px-6 py-4 hover:bg-slate-50 transition-colors">
													<span className="text-left font-semibold text-slate-900">
														{question.question}
													</span>
												</AccordionTrigger>
												<AccordionContent className="px-6 py-4 bg-slate-50/50 text-slate-700 leading-relaxed">
													{question.answer}
												</AccordionContent>
											</AccordionItem>
										))}
									</Accordion>
								</div>
							</div>
						))}
					</div>
				) : (
					<div className="text-center py-12 bg-white rounded-[var(--radius)] border border-slate-200">
						<p className="text-slate-500 font-medium">
							Aucun résultat pour "
							<span className="font-bold">{searchQuery}</span>"
						</p>
						<p className="text-sm text-slate-400 mt-2">
							Essayez une autre recherche ou{" "}
							<a
								href="/contact"
								className="text-primary hover:underline font-medium"
							>
								contactez-nous
							</a>
							.
						</p>
					</div>
				)}

				{/* CTA Bottom */}
				<div className="bg-blue-50 border border-blue-200 rounded-[var(--radius)] p-8 text-center">
					<h3 className="text-lg font-bold text-blue-900 mb-2">
						Vous n'avez pas trouvé votre réponse ?
					</h3>
					<p className="text-blue-800 mb-4">
						Notre équipe est là pour vous aider.
					</p>
					<a
						href="/contact"
						className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-[var(--radius)] transition-colors"
					>
						Contactez-nous
					</a>
				</div>
			</div>
		</div>
	);
}
