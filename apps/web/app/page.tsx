import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

export default async function Page() {
	const supabase = await createClient();

	const {
		data: { session },
	} = await supabase.auth.getSession();

	if (session) {
		redirect("/dashboard");
	}

	redirect("/login");
}
