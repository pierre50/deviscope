"use client";

import { useState } from "react";
import { ConversationalForm } from "@/components/dashboard/conversationalForm/conversational-form";
import type { ProjectFile } from "@/types/project";

export default function DashboardPage() {
	const [files, setFiles] = useState<ProjectFile[]>([]);

	return (
		<div className="max-w-5xl mx-auto p-4 md:p-8 space-y-8">
			<div className="text-center space-y-2">
				<h2 className="text-3xl font-extrabold tracking-tight text-gray-900">
					Expertise Deviscope
				</h2>
				<p className="text-muted-foreground">
					Devis, travaux ou immo : je vous accompagne dans votre analyse.
				</p>
			</div>

			<div className="mt-8">
				<ConversationalForm files={files} setFiles={setFiles} />
			</div>
		</div>
	);
}
