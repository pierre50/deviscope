import type { StepConfigOption, StepId } from "./steps";

export type MessageRole = "user" | "bot" | "assistant";

export type LoopIndexes = Record<string, number>;

export type AskStepFn = (
	stepId: StepId,
	currentMessages: Message[],
	answers: ProjectAnswers,
	indexes?: LoopIndexes,
) => Message[];

export type HandleNextFn = (
	nextStep?: StepId,
	label?: string,
	value?: string,
	params?: {
		hideInChat?: boolean;
		fromOptions?: boolean;
	},
) => void;

export type AddMessagePayload = {
	content?: string;
	options?: StepConfigOption[];
	fileData?: FileData;
};

export interface SyncChatStateParams {
	stepId: StepId;
	answers: ProjectAnswers;
	messages: Message[];
	path: StepId[];
	name?: string;
	loopIndexes: LoopIndexes;
}

export type SyncChatStateFn = (params: SyncChatStateParams) => void;

export type AddMessageFn = (
	role: MessageRole,
	payload: AddMessagePayload,
	type?: Message["type"],
) => void;

export interface ProjectAnswers {
	[stepId: string]: string[];
}

export interface FileData {
	name: string;
	url: string;
	type: string;
	size?: number;
}

export interface Message {
	id: string;
	role: MessageRole;
	content?: string;
	description?: string;
	type?: "text" | "file" | "options" | "system";
	options?: StepConfigOption[];
	createdAt?: string;
	stepId: StepId;
	fileData?: FileData;
}

export interface AISimulationResult {
	metadata: {
		domain: string;
		detected_location: string;
		confidence_index: number;
	};
	expertise_visuelle: string;
	chiffrage: {
		main_d_oeuvre: Array<{
			tache: string;
			heures: number;
			taux_horaire: number;
			total: number;
		}>;
		fournitures_et_pieces: Array<{
			nom: string;
			quantite: number;
			prix_unitaire: number;
			type: string;
		}>;
		total_ht: number;
		tva: number;
		total_ttc: number;
	};
	devis_markdown: string;
	conseils_techniques: string[];
}

export interface ProjectFile {
	id: string;
	name: string;
	url: string;
	type: string;
	size: number;
	status?: "pending" | "success" | "uploading" | "error";
	category?: string;
	createdAt: string;
	updatedAt?: string;
	file?: File;
}

export interface ChatState {
	path: StepId[];
	currentStep: StepId;
	messages: Message[];
	answers: ProjectAnswers;
	loopIndexes: LoopIndexes;
}

export type AnalyseProjectBody = {
	category: string;
	chatState: ChatState;
};

export interface UpdateProjectBody {
	name?: string;
	chatState?: ChatState;
	status?: "pending" | "archived";
}

export interface CreateProjectBody {
	name?: string;
	chatState: Partial<ChatState>;
}

export interface Project {
	id: string;
	name: string;
	files: ProjectFile[];
	category: string;
	createdAt: string;
	updatedAt?: string;
	totalAmount?: number;
	chatState: ChatState;
	status?: "pending" | "archived";
}

export type ProjectListItem = Pick<
	Project,
	"id" | "status" | "createdAt" | "name"
>;

/* NOT USED YES GOTTA BE THE ANALYSIS RESULT 
interface ProjectAnalysis {
  type: 'SIMULATION' | 'QUOTE_ANALYSIS' | 'COMPARISON';
  summary: string; // Le texte court pour le header
  details: {
    items: Array<{
      label: string;
      price: number;
      isOverpriced: boolean; // Comparaison avec prix marché
      comment: string;
    }>;
    totalHT: number;
    pointsOfVigilance: string[];
    missingItems: string[]; // Ce qui manque (ex: décennale)
  };
}*/
