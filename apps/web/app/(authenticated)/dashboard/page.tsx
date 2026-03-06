"use client";

import type { StepId } from "@deviscope/shared";
import {
	AlertCircle,
	ArrowRight,
	Calculator,
	FileSearch,
	FileText,
	Search,
	TrendingUp,
	Zap,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useCreateProject } from "@/components/dashboard/hooks/useCreateProject";
import { ProjectItem } from "@/components/dashboard/ProjectItem";
import { ProjectListArchived } from "@/components/dashboard/ProjectListArchived";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Callout } from "@/components/ui/Callout";
import { Card, CardContent } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconBox } from "@/components/ui/IconBox";
import { List } from "@/components/ui/List";
import { SearchInput } from "@/components/ui/SearchInput";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { Typography } from "@/components/ui/Typography";
import { useProjects } from "@/context/ProjectsContext";
import { useUser } from "@/context/UserContext";
import { apiClient } from "@/lib/api-client";

interface UserStats {
	totalAnalysesDone: number;
	totalSimulations: number;
	totalQuoteAnalyses: number;
	totalProjects: number;
	lastActivityAt: string | null;
}

const StatValue = ({
	value,
	isLoading,
	color = "default",
}: {
	value: React.ReactNode;
	isLoading: boolean;
	color?: any;
}) => {
	if (isLoading) {
		return (
			<div className="h-7 w-16 bg-slate-200 animate-pulse rounded-md mt-1" />
		);
	}

	return (
		<Typography variant="h2" color={color}>
			{value}
		</Typography>
	);
};

/* ---------- Onboarding CTA quand pas de projet ---------- */
const OnboardingCTA = () => {
	const { createProject } = useCreateProject();

	const actions = [
		{
			icon: FileSearch,
			title: "Analyser un devis",
			stepId: "QUOTE_COLLECT",
			color: "primary" as const,
			features: [
				"Vérification SIRET & Santé financière",
				"Contrôle Assurance Décennale & RGE",
				"Détection des prix anormaux",
			],
		},
		{
			icon: Calculator,
			title: "Faire une estimation",
			stepId: "INFO_COLLECT",
			color: "success" as const,
			features: [
				"Moteur de calcul hybride (Code + IA)",
				"Taux horaires ajustés par région",
				"Analyse visuelle via vos photos",
			],
		},
	];

	return (
		<div className="space-y-8">
			{/* Header Central */}
			<Card variant="dashed">
				<CardContent className="flex flex-col items-center gap-4 justify-center text-center">
					<IconBox icon={Zap} variant="primary" size="xl" />
					<div className="space-y-2">
						<Typography variant="h2">
							Lancez votre première expertise
						</Typography>
						<Typography color="muted" className="max-w-md mx-auto">
							Choisissez comment débuter. Notre IA s'occupe de la technique pour
							sécuriser vos travaux.
						</Typography>
					</div>
				</CardContent>
			</Card>
			<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
				{actions.map((action) => (
					<Callout
						key={action.title}
						icon={action.icon}
						isClickable
						size="lg"
						className="p-6 transition-all hover:border-primary/50"
						onClick={() => {
							createProject({ currentStep: action.stepId as StepId });
						}}
					>
						<div className="space-y-4">
							<Typography variant="h3" bold>
								{action.title}
							</Typography>

							<List
								variant="checkCircle"
								size="sm"
								color={action.color}
								items={action.features}
							/>
						</div>
					</Callout>
				))}
				;
			</div>
			<Alert icon={TrendingUp} variant="primary">
				ASTUCE : La comparaison est automatique dès 2 devis analysés. Elle ne
				consomme pas vos crédits d'analyse.
			</Alert>
			;
		</div>
	);
};

/* ---------- Bandeau quota ---------- */
const QuotaBanner = ({ remaining }: { remaining: number }) => {
	const router = useRouter();
	if (remaining > 1) return null;

	return (
		<Callout variant="error" icon={AlertCircle} iconVariant="error">
			<div className="flex items-center justify-between w-full">
				<div>
					<Typography bold>
						{remaining === 0
							? "Vous avez épuisé vos analyses gratuites"
							: "Il vous reste 1 analyse gratuite"}
					</Typography>
					<Typography variant="sm" color="muted">
						Passez Pro pour des analyses illimitées.
					</Typography>
				</div>
				<Button
					size="sm"
					variant="destructive"
					rightIcon={ArrowRight}
					onClick={() => router.push("/settings/pricing")}
				>
					Passer Pro
				</Button>
			</div>
		</Callout>
	);
};

/* ---------- Main ---------- */
export default function DashboardHub() {
	const { activeProjects, loading } = useProjects();
	const { profile } = useUser();
	const [searchTerm, setSearchTerm] = useState("");
	const [loadingStats, setLoadingStats] = useState(false);

	const [stats, setStats] = useState<UserStats | null>(null);

	const retrieveStats = useCallback(async () => {
		setLoadingStats(true);
		try {
			const res = await apiClient.get("/profiles/me/stats");
			setStats(res.data?.stats || []);
		} catch (err) {
			console.error("Erreur lors du stats du profile", err);
		} finally {
			setLoadingStats(false);
		}
	}, []);

	const isPro = profile?.planType === "pro";
	const analysesRemaining = profile?.analysesRemaining ?? 3;

	const filteredActiveProjects = activeProjects.filter((project) =>
		(project.name || "").toLowerCase().includes(searchTerm.toLowerCase()),
	);

	useEffect(() => {
		retrieveStats();
	}, [retrieveStats]);

	return (
		<div className="space-y-6">
			{/* Quota warning */}
			{!isPro && <QuotaBanner remaining={analysesRemaining} />}

			{/* Stats */}
			<div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
				<Callout icon={FileText} iconVariant="primary">
					<Typography variant="sm" color="muted">
						Projets actifs
					</Typography>
					<StatValue
						isLoading={loadingStats}
						value={stats?.totalProjects ?? activeProjects.length}
						color="primary"
					/>
				</Callout>
				<Callout icon={TrendingUp} iconVariant="success">
					<Typography variant="sm" color="muted">
						Analyses réalisées
					</Typography>
					<StatValue
						isLoading={loadingStats}
						value={stats?.totalAnalysesDone ?? "0"}
					/>
				</Callout>
				<Callout
					icon={Zap}
					iconVariant={analysesRemaining <= 1 && !isPro ? "error" : "muted"}
				>
					<Typography variant="sm" color="muted">
						Analyses restantes
					</Typography>
					<StatValue
						isLoading={loadingStats}
						value={isPro ? "∞" : analysesRemaining}
						color={analysesRemaining <= 1 && !isPro ? "error" : "default"}
					/>
				</Callout>
			</div>

			{/* Tabs */}
			<Tabs defaultValue="active" className="space-y-6">
				<div className="flex gap-4 items-center justify-between sm:flex-row flex-col">
					<TabsList>
						<TabsTrigger value="active">En cours</TabsTrigger>
						<TabsTrigger value="archive">Archives</TabsTrigger>
					</TabsList>
					{activeProjects.length > 0 && (
						<div className="w-full max-w-none md:max-w-80 ">
							<SearchInput
								placeholder="Rechercher un projet..."
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								onClear={() => setSearchTerm("")}
							/>
						</div>
					)}
				</div>

				<TabsContent value="active" className="mt-0 border-none outline-none">
					<div className="space-y-6">
						{loading ? (
							<Typography color="muted" className="p-8 text-center">
								Chargement...
							</Typography>
						) : activeProjects.length > 0 ? (
							<>
								<div className="px-1">
									<Typography variant="h3">Analyses récentes</Typography>
									<Typography variant="sm" color="muted">
										Gérez et suivez vos expertises en temps réel.
									</Typography>
								</div>
								{filteredActiveProjects.length > 0 ? (
									<div className="space-y-4">
										{filteredActiveProjects.map((project) => (
											<ProjectItem key={project.id} project={project} />
										))}
									</div>
								) : (
									<EmptyState
										title={searchTerm ? "Aucun résultat" : "Coffre-fort vide"}
										description={`Aucun projet ne correspond à "${searchTerm}".`}
										icon={searchTerm ? Search : FileText}
									/>
								)}
							</>
						) : (
							<OnboardingCTA />
						)}
					</div>
				</TabsContent>

				<TabsContent value="archive">
					<ProjectListArchived />
				</TabsContent>
			</Tabs>
		</div>
	);
}
