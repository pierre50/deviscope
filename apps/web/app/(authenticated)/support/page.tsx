import { Mail, MessageSquare } from "lucide-react";
import { ContactForm } from "@/components/public/ContactForm";
import { Card, CardContent } from "@/components/ui/Card";

export default function ContactPage() {
	return (
		<div className="grid grid-cols-1 md:grid-cols-3 gap-8">
			<div className="space-y-4">
				<InfoCard
					icon={<Mail className="text-primary" size={20} />}
					title="Email"
					desc="contact@deviscope.fr"
				/>
				<InfoCard
					icon={<MessageSquare className="text-green-600" size={20} />}
					title="Support"
					desc="Disponible du lun-ven"
					bgColor="bg-green-50"
				/>
			</div>

			<Card className="md:col-span-2 border-none shadow-md">
				<CardContent className="p-8">
					<ContactForm />
				</CardContent>
			</Card>
		</div>
	);
}

function InfoCard({ icon, title, desc, bgColor = "bg-primary/10" }: any) {
	return (
		<Card className="border-none shadow-sm">
			<CardContent className="p-6 flex items-start gap-4">
				<div className={`p-2 rounded-[var(--radius)] ${bgColor}`}>{icon}</div>
				<div>
					<h3 className="font-semibold text-slate-900">{title}</h3>
					<p className="text-sm text-muted-foreground">{desc}</p>
				</div>
			</CardContent>
		</Card>
	);
}
