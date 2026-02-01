"use client";

import { Crown, Loader2, Plus } from "lucide-react";
import { useState } from "react";
import { useCreateProject } from "@/components/dashboard/hooks/useCreateProject";
import { Button } from "@/components/ui/Buttond";
import {
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from "@/components/ui/Sidebard";
import { useProjects } from "@/context/ProjectsContext";
import { cn } from "@/lib/utils";
import { UpgradeModal } from "../pricing/UpgradeModal";

interface NewProjectButtonProps {
	variant?: "sidebar" | "default";
	className?: string;
}

export function NewProjectButton({
	variant = "default",
	className,
}: NewProjectButtonProps) {
	const { createProject, isCreating } = useCreateProject();
	const { canCreateProject } = useProjects();
	const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);

	const label = isCreating ? "Création..." : "Nouveau Projet";

	const content = (
		<>
			{isCreating ? (
				<Loader2 className="h-4 w-4 animate-spin" />
			) : canCreateProject ? (
				<Plus className="h-4 w-4" />
			) : (
				<Crown className="h-4 w-4 text-amber-500" />
			)}
			<span>{label}</span>
		</>
	);

	const handleClick = () => {
		if (!canCreateProject) {
			setIsUpgradeModalOpen(true);
			return;
		}
		createProject();
	};

	return (
		<>
			{variant === "sidebar" ? (
				<SidebarMenu className={cn("px-2", className)}>
					<SidebarMenuItem>
						<SidebarMenuButton
							onClick={handleClick}
							disabled={isCreating}
							tooltip="Nouveau Projet"
							className="cursor-pointer"
						>
							{content}
						</SidebarMenuButton>
					</SidebarMenuItem>
				</SidebarMenu>
			) : (
				<Button
					onClick={handleClick}
					disabled={isCreating}
					className={cn("gap-2 shadow-sm", className)}
					variant={canCreateProject ? "default" : "secondary"}
				>
					{content}
				</Button>
			)}

			{/* ✅ Modal d'upgrade intégrée */}
			<UpgradeModal
				isOpen={isUpgradeModalOpen}
				onClose={() => setIsUpgradeModalOpen(false)}
				reason="limit_reached"
			/>
		</>
	);
}
