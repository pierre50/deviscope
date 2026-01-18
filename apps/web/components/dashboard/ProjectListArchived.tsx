"use client";

import type { Project } from "@deviscope/shared"; // Import du type partagé
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { apiClient } from "@/lib/api-client";
import { ProjectItem } from "./ProjectItem";

export function ProjectListArchived() {
	const [archived, setArchived] = useState<Project[]>([]);
	const [loading, setLoading] = useState(true);

	const fetchArchived = async () => {
		setLoading(true);
		try {
			const res = await apiClient.get("/projects/archived");
			setArchived(res.data);
		} catch (err) {
			console.error(err);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		fetchArchived();
	}, []);

	if (loading)
		return (
			<div className="flex justify-center p-12">
				<Loader2 className="animate-spin" />
			</div>
		);

	return (
		<Card>
			<CardHeader>
				<CardTitle>Archives</CardTitle>
				<CardDescription>
					Projets mis de côté. Vous pouvez les restaurer à tout moment.
				</CardDescription>
			</CardHeader>
			<CardContent>
				{archived.length > 0 ? (
					<div className="space-y-4">
						{archived.map((project) => (
							<div key={project.id} className="relative group">
								<ProjectItem project={project} />
							</div>
						))}
					</div>
				) : (
					<div className="py-12 text-center text-muted-foreground text-sm italic">
						Aucun projet dans les archives.
					</div>
				)}
			</CardContent>
		</Card>
	);
}
