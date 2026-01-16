import { AlertCircle, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { apiClient } from "@/lib/api-client";
import { PdfPreview } from "./pdf-preview";

interface SecureMediaProps {
	url: string;
	type?: string;
	alt?: string;
	className?: string;
}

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

		// Les blob URLs peuvent être utilisées directement
		if (url.startsWith("blob:")) {
			setBlobUrl(url);
			setStatus("success");
			return;
		}

		const loadMedia = async () => {
			try {
				setStatus("loading");
				const blob = await apiClient.get(url, { responseType: "blob" });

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

	if (status === "loading") {
		return (
			<div
				className={`${className} flex items-center justify-center bg-slate-50 animate-pulse rounded-md`}
			>
				<Loader2 className="w-5 h-5 animate-spin text-slate-400" />
			</div>
		);
	}

	if (status === "error") {
		return (
			<div
				className={`${className} flex flex-col items-center justify-center bg-red-50 text-red-400 rounded-md border border-red-100`}
			>
				<AlertCircle className="w-5 h-5" />
				<span className="text-[10px] mt-1">Erreur</span>
			</div>
		);
	}

	if (type === "application/pdf") {
		return (
			<button
				type="button"
				className="group relative cursor-pointer w-full text-left focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-md"
				onClick={() => window.open(blobUrl, "_blank")}
			>
				<PdfPreview url={url} />
				<div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-opacity flex items-center justify-center rounded-md">
					<span className="bg-white text-xs font-bold px-2 py-1 rounded shadow-sm">
						Ouvrir
					</span>
				</div>
			</button>
		);
	}

	return (
		<img
			src={blobUrl}
			alt={alt || "Média sécurisé"}
			className={`${className} object-cover rounded-md`}
		/>
	);
};
