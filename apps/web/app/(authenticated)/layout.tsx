"use client";

import { LayoutDashboard, Loader2, Plus } from "lucide-react";
import Link from "next/link";
import { NavUser } from "@/components/dashboard/NavUser";
import { ProjectList } from "@/components/dashboard/ProjectList";
import { SidebarCredits } from "@/components/dashboard/SidebarCredits";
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
import { ProjectsProvider } from "@/context/ProjectsContext";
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
		<ProjectsProvider>
			<SidebarProvider>
				<div className="flex min-h-screen w-full">
					<Sidebar collapsible="icon" className="shrink-0 border-r">
						<SidebarHeader className="p-4 flex flex-row items-center justify-between">
							<h1 className="font-bold text-lg truncate group-data-[state=collapsed]:hidden">
								Deviscope
							</h1>
							<SidebarTrigger className="-mr-2 ml-auto" />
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
							<SidebarGroup className="p-0">
								<SidebarMenu className="px-2">
									<SidebarMenuItem>
										<SidebarMenuButton asChild variant="default">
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
						<SidebarCredits />
						<NavUser />
					</Sidebar>

					<div className="w-full h-full px-0">{children}</div>
				</div>
			</SidebarProvider>
		</ProjectsProvider>
	);
}
