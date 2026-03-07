"use client";

import { FileText, Search } from "lucide-react";
import { useState } from "react";
import { ProjectItem } from "@/components/dashboard/ProjectItem";
import { ProjectListArchived } from "@/components/dashboard/ProjectListArchived";
import { EmptyState } from "@/components/ui/EmptyState";
import { SearchInput } from "@/components/ui/SearchInput";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { Typography } from "@/components/ui/Typography";
import { useProjects } from "@/context/ProjectsContext";

export default function ProjectsPage() {
	const { activeProjects, loading } = useProjects();
	const [searchTerm, setSearchTerm] = useState("");

	const filteredActiveProjects = activeProjects.filter((project) =>
		(project.name || "").toLowerCase().includes(searchTerm.toLowerCase()),
	);

	return (
		<div className="space-y-6">
			<Tabs defaultValue="active" className="space-y-6">
				<div className="flex gap-4 items-center justify-between sm:flex-row flex-col">
					<TabsList>
						<TabsTrigger value="active">En cours</TabsTrigger>
						<TabsTrigger value="archive">Archives</TabsTrigger>
					</TabsList>
					<div className="w-full max-w-none md:max-w-80">
						<SearchInput
							placeholder="Rechercher un projet..."
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
							onClear={() => setSearchTerm("")}
						/>
					</div>
				</div>

				<TabsContent value="active" className="mt-0 border-none outline-none">
					<div className="space-y-6">
						{loading ? (
							<Typography color="muted" className="p-8 text-center">
								Chargement...
							</Typography>
						) : activeProjects.length === 0 ? (
							<EmptyState
								title="Aucun projet"
								description="Vous n'avez aucun projet actif pour le moment."
								icon={FileText}
							/>
						) : (
							<>
								<div className="px-1">
									<Typography variant="h3">
										{activeProjects.length} projet
										{activeProjects.length > 1 ? "s" : ""} en cours
									</Typography>
									<Typography variant="sm" color="muted">
										Cliquez sur un projet pour reprendre où vous en étiez.
									</Typography>
								</div>
								{filteredActiveProjects.length > 0 ? (
									<div className="space-y-4">
										{filteredActiveProjects.map((project) => (
											<ProjectItem
												key={project.id}
												project={project}
												showActions={true}
											/>
										))}
									</div>
								) : (
									<EmptyState
										title="Aucun résultat"
										description={`Aucun projet ne correspond à "${searchTerm}".`}
										icon={Search}
									/>
								)}
							</>
						)}
					</div>
				</TabsContent>

				<TabsContent value="archive">
					<ProjectListArchived searchTerm={searchTerm} />
				</TabsContent>
			</Tabs>
		</div>
	);
}
