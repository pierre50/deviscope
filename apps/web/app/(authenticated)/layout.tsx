"use client";

import { APP_CONFIG } from "@deviscope/shared";
import { LayoutDashboard, Loader2 } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NavUser } from "@/components/dashboard/NavUser";
import { NewProjectButton } from "@/components/dashboard/NewProjectButton";
import { ProjectList } from "@/components/dashboard/ProjectList";
import { SidebarAutoClose } from "@/components/dashboard/SidebarAutoClose";
import { Footer } from "@/components/public/Footer";
import { Badge } from "@/components/ui/Badge";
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
import { Typography } from "@/components/ui/Typography";
import { ProjectsProvider } from "@/context/ProjectsContext";
import { useUser } from "@/context/UserContext";

export default function AuthenticatedLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	const pathname = usePathname();
	const { profile, loading } = useUser();

	const isProjectPage = pathname.startsWith("/projects/");

	if (!profile && loading) {
		return (
			<div className="flex h-screen w-full flex-col items-center justify-center bg-slate-50">
				<Loader2 className="h-10 w-10 animate-spin text-primary" />
				<Typography color="muted" variant="p" className="mt-4">
					Préparation de votre espace...
				</Typography>
			</div>
		);
	}

	return (
		<ProjectsProvider>
			<SidebarProvider>
				<SidebarAutoClose />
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

								<SidebarGroupLabel className="px-4 text-[10px] uppercase font-semibold text-muted-foreground">
									Projets récents
								</SidebarGroupLabel>
								<ProjectList />
							</SidebarGroup>
						</SidebarContent>
						{APP_CONFIG.IS_BETA && (
							<div className="hidden md:block px-4 py-3 border-t border-slate-100">
								<Link href="/faq#is-beta" className="block">
									<Badge
										variant="warningGlass"
										size="xs"
										fullWidth
										className="justify-center gap-2 py-1.5 cursor-pointer border hover:bg-amber-500/20 transition-all group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:border-none"
									>
										{/* Petit point pulsant pour le côté "Live Beta" */}
										<span className="flex h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500 animate-pulse" />

										<span className="group-data-[collapsible=icon]:hidden">
											Version Bêta
										</span>
									</Badge>
								</Link>
							</div>
						)}

						<NavUser />
					</Sidebar>
					<div className="flex flex-col w-full min-h-screen">
						<main className="flex-1 w-full px-0">{children}</main>
						{!isProjectPage && <Footer variant="dashboard" />}{" "}
					</div>
				</div>
			</SidebarProvider>
		</ProjectsProvider>
	);
}
