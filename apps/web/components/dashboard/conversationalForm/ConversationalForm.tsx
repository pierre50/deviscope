"use client";

import type { ChatState, Project } from "@deviscope/shared";
import { ConversationalFormContent } from "./ConversationalFormContent";
import { ConversationalFormProvider } from "./context/ConversationalFormProvider";

interface ConversationalFormProps {
	projectId?: string;
	preventStartAnalyze?: () => void;
	initialData?: Partial<Project> & { chatState: ChatState };
}

export const ConversationalForm = ({
	initialData,
}: ConversationalFormProps) => {
	return (
		<ConversationalFormProvider initialData={initialData}>
			<ConversationalFormContent />
		</ConversationalFormProvider>
	);
};
