"use client";

import { APP_CONFIG } from "@deviscope/shared";
import { LayoutDashboard, Loader2 } from "lucide-react";
import Link from "next/link";
import { NavUser } from "@/components/dashboard/NavUser";
import { NewProjectButton } from "@/components/dashboard/NewProjectButton";
import { ProjectList } from "@/components/dashboard/ProjectList";
import { Footer } from "@/components/public/Footer";
import { Brand } from "@/components/ui/Brand";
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
} from "@/components/ui/Sidebar";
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
				<Loader2 className="h-10 w-10 animate-spin text-primary" />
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
						<SidebarHeader className="relative p-4 grid items-center grid-cols-[1fr_auto] group-data-[collapsible=icon]:grid-cols-1">
							<Brand />
							<SidebarTrigger className="justify-self-end group-data-[collapsible=icon]:justify-self-center" />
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
							<SidebarGroup className="p-0">
								<NewProjectButton variant="sidebar" />
								<SidebarSeparator className="my-2" />

								<SidebarGroupLabel className="px-4 text-[10px] uppercase font-semibold text-slate-500">
									Projets récents
								</SidebarGroupLabel>
								<ProjectList />
							</SidebarGroup>
						</SidebarContent>
						{APP_CONFIG.IS_BETA && (
							<div className="px-4 py-3 border-t">
								<a
									href="/faq#is-beta"
									className="flex items-center gap-2 px-3 py-2 text-xs text-amber-700 bg-amber-50 rounded-[var(--radius)] hover:bg-amber-100 transition-colors font-medium group-data-[collapsible=icon]:justify-center"
								>
									<span>🚧</span>
									<span className="group-data-[collapsible=icon]:hidden">
										Version Bêta
									</span>
								</a>
							</div>
						)}

						<NavUser />
					</Sidebar>
					<div className="flex flex-col w-full min-h-screen">
						<main className="flex-1 w-full px-0">{children}</main>
						<Footer variant="dashboard" />
					</div>
				</div>
			</SidebarProvider>
		</ProjectsProvider>
	);
}
