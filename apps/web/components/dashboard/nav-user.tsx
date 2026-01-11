"use client";

import { LogOut, Mail, MoreHorizontal, Settings } from "lucide-react";
import { useRouter } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
	SidebarFooter,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useUser } from "@/context/UserContext";
import { createClient } from "@/utils/supabase/client";

export function NavUser() {
	const { profile } = useUser();
	const initial = profile?.first_name?.charAt(0) || "U";

	const supabase = createClient();
	const router = useRouter();

	const handleLogout = async () => {
		await supabase.auth.signOut();
		router.push("/login");
		router.refresh();
	};

	return (
		<SidebarFooter className="p-4">
			<SidebarMenu>
				<SidebarMenuItem>
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<SidebarMenuButton
								size="lg"
								className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
							>
								<Avatar className="h-8 w-8 rounded-lg">
									<AvatarImage
										src={profile?.avatarUrl}
										alt={profile?.first_name}
									/>
									<AvatarFallback className="rounded-lg bg-blue-100 text-blue-700 font-bold">
										{initial}
									</AvatarFallback>
								</Avatar>
								<div className="grid flex-1 text-left text-sm leading-tight">
									<span className="truncate font-semibold">
										{profile?.first_name || "Utilisateur"}
									</span>
									<span className="truncate text-xs text-muted-foreground">
										{profile?.email}
									</span>
								</div>
								<MoreHorizontal className="ml-auto h-4 w-4 text-muted-foreground" />
							</SidebarMenuButton>
						</DropdownMenuTrigger>

						<DropdownMenuContent
							className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
							side="top"
							align="end"
							sideOffset={4}
						>
							<DropdownMenuGroup>
								<DropdownMenuItem className="cursor-pointer gap-2">
									<Settings className="h-4 w-4" />
									Paramètres
								</DropdownMenuItem>
								<DropdownMenuItem className="cursor-pointer gap-2">
									<Mail className="h-4 w-4" />
									Nous contacter
								</DropdownMenuItem>
							</DropdownMenuGroup>

							<DropdownMenuSeparator />

							<DropdownMenuItem
								onClick={handleLogout}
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
