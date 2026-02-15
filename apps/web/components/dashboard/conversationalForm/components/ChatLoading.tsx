import { cn } from "@/lib/utils";

interface ChatLoadingProps {
	className?: string;
}

export function ChatLoading({ className }: ChatLoadingProps) {
	return (
		<div
			className={cn(
				"flex flex-col h-full w-full bg-slate-50 overflow-hidden border rounded-[var(--radius)] shadow-xl",
				className,
			)}
		>
			{/* Header factice */}
			<div className="p-4 border-b bg-white flex items-center gap-3">
				<div className="w-8 h-8 rounded-full bg-slate-200 animate-pulse" />
				<div className="space-y-2">
					<div className="w-24 h-3 bg-slate-200 animate-pulse rounded" />
					<div className="w-16 h-2 bg-muted/50 animate-pulse rounded" />
				</div>
			</div>

			{/* Zone des messages */}
			<div className="flex-1 p-6 space-y-8">
				{/* Message IA (à gauche) */}
				<div className="flex gap-3 max-w-[80%]">
					<div className="w-8 h-8 rounded-full bg-slate-200 animate-pulse shrink-0" />
					<div className="space-y-2 w-full pt-1">
						<div className="h-4 bg-slate-200 animate-pulse rounded w-3/4" />
						<div className="h-4 bg-slate-200 animate-pulse rounded w-1/2" />
					</div>
				</div>

				{/* Message Utilisateur (à droite) */}
				<div className="flex gap-3 max-w-[80%] ml-auto flex-row-reverse">
					<div className="w-8 h-8 rounded-full bg-primary/20 animate-pulse shrink-0" />
					<div className="space-y-2 w-full pt-1">
						<div className="h-4 bg-primary/10 animate-pulse rounded w-2/3 ml-auto" />
					</div>
				</div>

				{/* Deuxième message IA */}
				<div className="flex gap-3 max-w-[80%]">
					<div className="w-8 h-8 rounded-full bg-slate-200 animate-pulse shrink-0" />
					<div className="space-y-2 w-full pt-1">
						<div className="h-4 bg-slate-200 animate-pulse rounded w-full" />
						<div className="h-4 bg-slate-200 animate-pulse rounded w-5/6" />
						<div className="h-4 bg-slate-200 animate-pulse rounded w-2/3" />
					</div>
				</div>
			</div>

			{/* Input factice */}
			<div className="p-4 bg-white border-t">
				<div className="h-10 w-full bg-muted/50 animate-pulse rounded-[var(--radius)]" />
			</div>
		</div>
	);
}
