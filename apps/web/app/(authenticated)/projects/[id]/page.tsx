"use client";

import { isSimulation } from "@deviscope/shared";
import {
	ArrowRight,
	Building2,
	Calculator,
	CheckCircle2,
	Files,
	MapPin,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { ConversationalForm } from "@/components/dashboard/conversationalForm/ConversationalForm";
import { DocumentGrid } from "@/components/dashboard/DocumentGrid";
import { Button } from "@/components/ui/Button";
import { Callout } from "@/components/ui/Callout";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "@/components/ui/Sheet";
import { Typography } from "@/components/ui/Typography";
import { useProject } from "@/context/project/ProjectProvider";
import { useUI } from "@/context/UIContext";

export default function ProjectPage() {
	const router = useRouter();
	const { project, files, analyses } = useProject();
	const { openAnalysis } = useUI();

	const photos = useMemo(
		() => files?.filter((f) => f.type.startsWith("image/")) ?? [],
		[files],
	);

	const lastSimulation = useMemo(() => {
		if (!analyses) return null;
		return (
			analyses
				.filter(isSimulation)
				.sort(
					(a, b) =>
						new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
				)[0] ?? null
		);
	}, [analyses]);

	if (!project) {
		return null;
	}

	return (
		<div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-104px)] lg:h-[calc(100vh-160px)] min-h-0">
			<div className="lg:col-span-8 flex flex-col h-full min-h-0 order-first">
				<ConversationalForm className="border-0 lg:border border-slate-200 rounded-none lg:rounded-(--radius) shadow-none lg:shadow-sm" />
			</div>
			<div className="hidden lg:flex lg:col-span-4 flex-col gap-4 lg:pr-2 order-last">
				{lastSimulation && (
					<Callout
						iconVariant="primary"
						icon={Calculator}
						isClickable
						onClick={() => openAnalysis(lastSimulation)}
					>
						<div className="space-y-2 w-full">
							<Typography variant="sm" color="muted" bold>
								Budget Estimé
							</Typography>
							{lastSimulation.data?.entete?.syntheseProjet && (
								<Typography bold className="leading-tight">
									{lastSimulation.data.entete.syntheseProjet}
								</Typography>
							)}
							{lastSimulation.data?.entete?.localisationStylisee && (
								<Typography
									variant="sm"
									color="muted"
									className="flex items-center gap-1"
								>
									<MapPin className="h-3 w-3 shrink-0" />
									{lastSimulation.data.entete.localisationStylisee}
								</Typography>
							)}
							<Typography variant="h2" color="primary">
								{new Intl.NumberFormat("fr-FR", {
									style: "currency",
									currency: "EUR",
									maximumFractionDigits: 0,
								}).format(
									lastSimulation.data?.chiffrage?.totalTtcProbable ?? 0,
								)}
							</Typography>
							{lastSimulation.data?.chiffrage?.fourchetteEstimation && (
								<Typography variant="sm" color="muted">
									Fourchette :{" "}
									{Math.round(
										lastSimulation.data.chiffrage.fourchetteEstimation.min ?? 0,
									).toLocaleString("fr-FR")}
									 €
									{" — "}
									{Math.round(
										lastSimulation.data.chiffrage.fourchetteEstimation.max ?? 0,
									).toLocaleString("fr-FR")}
									 €
								</Typography>
							)}
						</div>
					</Callout>
				)}
				<Sheet>
					<SheetTrigger asChild>
						<Callout isClickable icon={Files}>
							<Typography variant="p">Photos du chantier</Typography>
							<Typography variant="sm" color="muted">
								{photos.length} photo{photos.length !== 1 ? "s" : ""} transmise
								{photos.length !== 1 ? "s" : ""}
							</Typography>
						</Callout>
					</SheetTrigger>
					<SheetContent className="sm:max-w-md overflow-y-auto">
						<SheetHeader className="mb-6">
							<SheetTitle className="flex items-center gap-2">
								<Building2 className="h-5 w-5 text-primary" /> Photos du
								chantier
							</SheetTitle>
							<SheetDescription>
								Photos transmises à l'IA pour l'estimation.
							</SheetDescription>
						</SheetHeader>
						<DocumentGrid files={photos} columns="grid-cols-1" />
						<div className="mt-6 pt-6 border-t text-center">
							<Button
								variant="ghost"
								rightIcon={ArrowRight}
								onClick={() => router.push(`/projects/${project.id}/documents`)}
							>
								Gérer les fichiers sur la page dédiée
							</Button>
						</div>
					</SheetContent>
				</Sheet>
				<Callout icon={CheckCircle2} iconVariant="success">
					<Typography variant="p">Conseil Expert</Typography>
					<Typography variant="sm" color="muted">
						{lastSimulation?.data?.conseilsTechniques?.[0] ||
							"Vérifiez bien la date de validité de l'assurance."}
					</Typography>
				</Callout>
			</div>
		</div>
	);
}
