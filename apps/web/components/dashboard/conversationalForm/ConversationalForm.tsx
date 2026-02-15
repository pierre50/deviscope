"use client";

import { useProject } from "@/context/project/ProjectProvider";
import { ConversationalFormContent } from "./ConversationalFormContent";
import { ChatLoading } from "./components/ChatLoading";
import { ConversationalFormProvider } from "./context/ConversationalFormProvider";

interface ConversationalFormProps {
	preventStartAnalyze?: () => void;
	className?: string;
}

export const ConversationalForm = ({
	preventStartAnalyze,
	className,
}: ConversationalFormProps) => {
	const { project, loading } = useProject();
	if (loading) {
		return <ChatLoading className={className}/>;
	}
	return (
		<ConversationalFormProvider ref={project?.id} initialData={project}>
			<ConversationalFormContent
				className={className}
				preventStartAnalyze={preventStartAnalyze}
			/>
		</ConversationalFormProvider>
	);
};
