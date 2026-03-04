"use client";

import type { PreventStartAnalyzeFn } from "@deviscope/shared";
import { useState } from "react";
import { useProject } from "@/context/project/ProjectProvider";
import { ConversationalFormContent } from "./ConversationalFormContent";
import { ChatLoading } from "./components/ChatLoading";
import { ConversationalFormProvider } from "./context/ConversationalFormProvider";

interface ConversationalFormProps {
	preventStartAnalyze?: PreventStartAnalyzeFn;
	className?: string;
}

export const ConversationalForm = ({
	preventStartAnalyze,
	className,
}: ConversationalFormProps) => {
	const { project, loading } = useProject();
	const [formKey, setFormKey] = useState(0);

	
	if (loading) {
		return <ChatLoading className={className} />;
	}
	return (
		<ConversationalFormProvider
			key={formKey.toString()}
			onReset={() => setFormKey((prev) => prev + 1)}
			initialData={project}
		>
			<ConversationalFormContent
				className={className}
				preventStartAnalyze={preventStartAnalyze}
			/>
		</ConversationalFormProvider>
	);
};
