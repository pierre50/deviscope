import { AlertCircle, ImageIcon, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { apiClient } from "@/lib/api-client";
import { PdfPreview } from "./PdfPreview";

interface SecureMediaProps {
	url: string;
	type?: string;
	alt?: string;
	className?: string;
}

const ImageGhost = ({ className }: { className?: string }) => (
	<div
		className={`${className} relative bg-slate-50 animate-pulse flex flex-col items-center justify-center overflow-hidden border border-slate-200 
        min-h-[300px] w-full aspect-video rounded-[var(--radius)] p-12`}
	>
		{/* Le fond légèrement plus sombre pour faire ressortir le centre */}
		<div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/60 to-transparent" />

		{/* Le contenu central */}
		<div className="relative flex flex-col items-center">
			<ImageIcon className="w-10 h-10 text-slate-300" />
			<span className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.2em] pt-1">
				Analyse du média...
			</span>
		</div>

		{/* Le reflet (shimmer) */}
		<div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full animate-[shimmer_2s_infinite]" />
	</div>
);

export const SecureMedia = ({
	url,
	type,
	alt,
	className,
}: SecureMediaProps) => {
	const [blobUrl, setBlobUrl] = useState<string>("");
	const [status, setStatus] = useState<"loading" | "error" | "success">(
		"loading",
	);

	// biome-ignore lint/correctness/useExhaustiveDependencies:blobUrl is managed via cleanup to avoid infinite loops
	useEffect(() => {
		if (!url) return;

		if (url.startsWith("blob:")) {
			setBlobUrl(url);
			setStatus("success");
			return;
		}

		const loadMedia = async () => {
			try {
				setStatus("loading");
				const blob = await apiClient.get(url);

				const objectUrl = URL.createObjectURL(blob as Blob);
				setBlobUrl(objectUrl);
				setStatus("success");
			} catch (err) {
				console.error("Erreur de chargement média sécurisé:", err);
				setStatus("error");
			}
		};

		loadMedia();

		return () => {
			if (blobUrl && !blobUrl.startsWith("blob:")) URL.revokeObjectURL(blobUrl);
		};
	}, [url]);

	if (status === "error") {
		return (
			<div
				className={`${className} flex flex-col items-center justify-center bg-slate-50 text-slate-400 min-h-[inherit] w-full p-4 text-center rounded-[var(--radius)]`}
			>
				{/* On utilise aspect-square ou une div flexible pour l'icône */}
				<div className="flex flex-col items-center gap-3">
					<div className="p-4 bg-slate-100 rounded-full">
						<AlertCircle className="w-8 h-8 opacity-20" />
					</div>
					<div className="space-y-1">
						<p className="text-sm font-semibold text-slate-500">
							Impossible de charger le média
						</p>
						<p className="text-xs text-slate-400 max-w-[180px] mx-auto">
							Le fichier est inaccessible ou a été supprimé.
						</p>
					</div>
				</div>
			</div>
		);
	}

	if (type === "application/pdf") {
		return (
			<div className="group relative cursor-pointer w-full text-left focus:outline-none focus:ring-2 focus:ring-primary rounded-[var(--radius)]">
				<PdfPreview url={url} />
			</div>
		);
	}

	if (status === "loading") {
		return <ImageGhost className={className} />;
	}

	return (
		<img
			src={blobUrl}
			alt={alt || "Média sécurisé"}
			className={`${className} object-cover`}
		/>
	);
};
