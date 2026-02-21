import { createContext, useContext, useState } from "react";
import { ComparisonDetail } from "@/components/dashboard/ComparisonDetail/ComparisonDetail";
import { QuoteAnalysisDetail } from "@/components/dashboard/QuoteAnalysisDetail/QuoteAnalysisDetail";
import { SimulationDetail } from "@/components/dashboard/SimulationDetail/SimulationDetail";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/Sheet";

const UIContext = createContext<{
	openAnalysis: (analysis: any) => void;
} | null>(null);

export function UIProvider({ children }: { children: React.ReactNode }) {
	const [activeAnalysis, setActiveAnalysis] = useState<any>(null);

	const openAnalysis = (analysis: any) => setActiveAnalysis(analysis);

	return (
		<UIContext.Provider value={{ openAnalysis }}>
			{children}

			<Sheet
				open={!!activeAnalysis}
				onOpenChange={() => setActiveAnalysis(null)}
			>
				<SheetContent
					variant="blank"
					className="sm:max-w-[800px] overflow-y-auto"
				>
					<SheetTitle className="sr-only">Détail de l’analyse</SheetTitle>

					{activeAnalysis?.type === "simulation" && (
						<SimulationDetail analysis={activeAnalysis} />
					)}
					{activeAnalysis?.type === "quote_analysis" && (
						<QuoteAnalysisDetail analysis={activeAnalysis} />
					)}
					{activeAnalysis?.type === "comparison" && (
						<ComparisonDetail analysis={activeAnalysis} />
					)}
				</SheetContent>
			</Sheet>
		</UIContext.Provider>
	);
}

export const useUI = () => {
	const context = useContext(UIContext);
	if (!context) {
		return {
			openAnalysis: () => {},
		};
	}
	return context;
};
