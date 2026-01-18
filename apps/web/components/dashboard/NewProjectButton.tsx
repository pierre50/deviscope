// Créer un fichier : components/dashboard/NewProjectButton.tsx
"use client";

import { Loader2, Plus } from "lucide-react";
import { useCreateProject } from "@/components/dashboard/hooks/useCreateProject";
import {
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from "@/components/ui/sidebar";

export function NewProjectButton() {
	const { createProject, isCreating } = useCreateProject();

	return (
        <SidebarMenu className="px-2">
            <SidebarMenuItem>
                <SidebarMenuButton
                    onClick={() => createProject()}
                    disabled={isCreating}
                    tooltip="Nouveau Projet"
                    className="cursor-pointer"
                >
                    {isCreating ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                        <Plus className="h-4 w-4" />
                    )}
                    <span>{isCreating ? "Création..." : "Nouveau Projet"}</span>
                </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarMenu>
    );
}
