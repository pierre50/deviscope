"use client";

import { Loader2, Plus } from "lucide-react";
import { useCreateProject } from "@/components/dashboard/hooks/useCreateProject";
import { Button } from "@/components/ui/Button";
import {
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from "@/components/ui/Sidebar";
import { cn } from "@/lib/utils";

interface NewProjectButtonProps {
	variant?: "sidebar" | "default";
	className?: string;
}

export function NewProjectButton({
	variant = "default",
	className,
}: NewProjectButtonProps) {
	const { createProject, isCreating } = useCreateProject();

	const label = isCreating ? "Création..." : "Nouveau Projet";

	const content = (
		<>
			{isCreating ? (
				<Loader2 className="h-4 w-4 animate-spin" />
			) : (
				<Plus className="h-4 w-4" />
			)}
			<span>{label}</span>
		</>
	);

	const handleClick = () => {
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
					variant="primary"
				>
					{content}
				</Button>
			)}
		</>
	);
}
