"use client";

import { useProject } from "@/context/project/ProjectProvider";
import { ConversationalFormContent } from "./ConversationalFormContent";
import { ChatLoading } from "./components/ChatLoading";
import { ConversationalFormProvider } from "./context/ConversationalFormProvider";

interface ConversationalFormProps {
	preventStartAnalyze?: () => void;
}

export const ConversationalForm = ({
	preventStartAnalyze,
}: ConversationalFormProps) => {
	const { project, loading } = useProject();
	if (loading) {
		return <ChatLoading />;
	}
	return (
		<ConversationalFormProvider ref={project?.id} initialData={project}>
			<ConversationalFormContent preventStartAnalyze={preventStartAnalyze} />
		</ConversationalFormProvider>
	);
};
