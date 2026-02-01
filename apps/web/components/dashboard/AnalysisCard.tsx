// components/dashboard/analysis-card.tsx
import { AlertCircle, CheckCircle2, FileText } from "lucide-react";
import { Badge } from "@/components/ui/Badged";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";

export function AnalysisCard({ file }: { file: any }) {
	// Simulation de données extraites par l'IA (à lier à ta DB plus tard)
	const hasAnalysis = file.status === "completed";
	const mockPrice = 4500;

	return (
		<Card className="overflow-hidden border-slate-200 hover:border-blue-300 transition-colors">
			<CardHeader className="p-4 bg-slate-50/50 border-b">
				<div className="flex items-center justify-between">
					<div className="flex items-center gap-2">
						<div className="p-1.5 bg-white border rounded shadow-sm">
							<FileText className="h-4 w-4 text-primary" />
						</div>
						<CardTitle className="text-sm font-medium truncate max-w-[150px]">
							{file.name}
						</CardTitle>
					</div>
					<Badge
						variant={hasAnalysis ? "default" : "secondary"}
						className={
							hasAnalysis
								? "bg-green-100 text-green-700 hover:bg-green-100"
								: ""
						}
					>
						{hasAnalysis ? "Analysé" : "En attente"}
					</Badge>
				</div>
			</CardHeader>
			<CardContent className="p-4 space-y-3">
				{hasAnalysis ? (
					<>
						<div className="flex justify-between items-baseline">
							<span className="text-2xl font-bold">{mockPrice} €</span>
							<span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">
								Montant HT
							</span>
						</div>

						<div className="space-y-1.5">
							<div className="flex items-center gap-2 text-xs text-amber-700 bg-amber-50 p-1.5 rounded">
								<AlertCircle className="h-3 w-3" />
								<span>Marge importante sur les matériaux</span>
							</div>
							<div className="flex items-center gap-2 text-xs text-green-700 bg-green-50 p-1.5 rounded">
								<CheckCircle2 className="h-3 w-3" />
								<span>Main d'œuvre dans les prix du marché</span>
							</div>
						</div>
					</>
				) : (
					<div className="py-4 text-center">
						<p className="text-xs text-slate-400 italic">Analyse non lancée</p>
					</div>
				)}
			</CardContent>
		</Card>
	);
}
