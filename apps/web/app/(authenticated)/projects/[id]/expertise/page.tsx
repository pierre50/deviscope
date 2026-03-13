import { redirect } from "next/navigation";
import { use } from "react";

export default function ExpertisePage({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	const { id } = use(params);
	redirect(`/projects/${id}`);
}
