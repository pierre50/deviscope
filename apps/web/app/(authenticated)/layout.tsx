"use client";

import { LayoutDashboard, Loader2, Plus } from "lucide-react";
import Link from "next/link";
import { NavUser } from "@/components/dashboard/nav-user";
import { ProjectList } from "@/components/dashboard/project-list";
import { Separator } from "@/components/ui/separator";
import {
	Sidebar,
	SidebarContent,
	SidebarGroup,
	SidebarGroupLabel,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	SidebarProvider,
	SidebarSeparator,
	SidebarTrigger,
} from "@/components/ui/sidebar";
import { ProjectProvider } from "@/context/ProjectContext";
import { useUser } from "@/context/UserContext";

export default function AuthenticatedLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	const { profile, loading } = useUser();

	if (!profile && loading) {
		return (
			<div className="flex h-screen w-full flex-col items-center justify-center bg-slate-50">
				<Loader2 className="h-10 w-10 animate-spin text-blue-600" />
				<p className="mt-4 text-slate-600 font-medium">
					Préparation de votre espace...
				</p>
			</div>
		);
	}
	return (
		<ProjectProvider>
			<SidebarProvider>
				{/* Conteneur horizontal global */}
				<div className="flex min-h-screen w-full">
					{/* 1. SIDEBAR (Colonne de gauche) */}
					{/* On s'assure qu'elle ne flotte pas au-dessus du reste */}
					<Sidebar collapsible="icon" className="shrink-0 border-r">
						<SidebarHeader className="p-4">
							<h1 className="font-bold text-lg truncate">Deviscope</h1>
						</SidebarHeader>
						<SidebarContent>
							<SidebarMenu className="px-2">
								<SidebarMenuItem>
									<SidebarMenuButton asChild tooltip="Dashboard">
										<Link href="/dashboard">
											<LayoutDashboard />
											<span>Dashboard</span>
										</Link>
									</SidebarMenuButton>
								</SidebarMenuItem>
							</SidebarMenu>
							<SidebarSeparator className="my-2" />
							<SidebarGroup>
								<SidebarMenu className="px-2">
									<SidebarMenuItem>
										<SidebarMenuButton
											asChild
											variant="default"
											className="bg-primary text-primary-foreground hover:bg-primary/90"
										>
											<Link href="/projects/new">
												<Plus className="h-4 w-4" />
												<span>Nouveau Projet</span>
											</Link>
										</SidebarMenuButton>
									</SidebarMenuItem>
								</SidebarMenu>
								<SidebarSeparator className="my-2" />
								<SidebarGroupLabel className="px-4 text-[10px] uppercase font-semibold text-slate-500">
									Projets récents
								</SidebarGroupLabel>
								<ProjectList />
							</SidebarGroup>
						</SidebarContent>
						<NavUser />
					</Sidebar>

					{/* 2. ZONE DE DROITE (Header + Content) */}
					{/* C'est cette div qui doit prendre tout le reste de l'écran */}
					<div className="flex flex-1 flex-col min-w-0 h-screen overflow-hidden">
						{/* Header (Top Bar) */}
						<header className="flex h-16 shrink-0 items-center gap-2 border-b bg-white px-6">
							<SidebarTrigger />
							<Separator orientation="vertical" className="mr-2 h-4" />
							<h2 className="text-sm font-medium text-slate-500">
								Tableau de bord
							</h2>
						</header>

						{/* Zone de contenu (Scrollable) */}
						<main className="flex-1 overflow-y-auto bg-slate-50/50 p-6 md:p-8">
							<div className="mx-auto max-w-7xl">{children}</div>
						</main>
					</div>
				</div>
			</SidebarProvider>
		</ProjectProvider>
	);
}
