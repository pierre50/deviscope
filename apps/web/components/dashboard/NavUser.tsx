"use client";

import { LogOut, Mail, MoreHorizontal, Settings } from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/Avatard";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/DropdownMenu";
import {
	SidebarFooter,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from "@/components/ui/Sidebard";
import { useUser } from "@/context/UserContext";

export function NavUser() {
	const { profile, logout } = useUser();

	const initial = profile?.firstName?.charAt(0) || "U";

	return (
		<SidebarFooter>
			<SidebarMenu>
				<SidebarMenuItem>
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<SidebarMenuButton
								size="lg"
								className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground group-data-[collapsible=icon]:justify-center"
							>
								<Avatar className="h-8 w-8 rounded-[var(--radius)]">
									<AvatarImage
										src={profile?.avatarUrl}
										alt={profile?.firstName}
									/>
									<AvatarFallback className="rounded-[var(--radius)] bg-primary/10 text-primary font-bold">
										{initial}
									</AvatarFallback>
								</Avatar>
								<div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
									<span className="truncate font-semibold">
										{profile?.firstName || "Utilisateur"}
									</span>
									<span className="truncate text-xs text-muted-foreground">
										{profile?.email}
									</span>
								</div>
								<MoreHorizontal className="ml-auto h-4 w-4 text-muted-foreground group-data-[collapsible=icon]:hidden" />
							</SidebarMenuButton>
						</DropdownMenuTrigger>

						<DropdownMenuContent
							className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-[var(--radius)]"
							side="top"
							align="end"
							sideOffset={4}
						>
							<DropdownMenuGroup>
								<Link href="/settings" className="w-full">
									<DropdownMenuItem className="cursor-pointer gap-2">
										<Settings className="h-4 w-4" />
										Paramètres
									</DropdownMenuItem>
								</Link>
								<Link href="/support" className="w-full">
									<DropdownMenuItem className="cursor-pointer gap-2">
										<Mail className="h-4 w-4" />
										Nous contacter
									</DropdownMenuItem>
								</Link>
							</DropdownMenuGroup>

							<DropdownMenuSeparator />

							<DropdownMenuItem
								onClick={logout}
								className="cursor-pointer gap-2 text-red-600 focus:text-red-600 focus:bg-red-50"
							>
								<LogOut className="h-4 w-4" />
								Se déconnecter
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				</SidebarMenuItem>
			</SidebarMenu>
		</SidebarFooter>
	);
}
