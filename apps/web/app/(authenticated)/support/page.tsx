import { Mail, MessageSquare } from "lucide-react";
import { ContactForm } from "@/components/public/ContactForm";
import { Card, CardContent } from "@/components/ui/card";

export default function ContactPage() {
	return (
		<div className="min-h-screen bg-slate-50/50 py-12 px-6">
			<div className="max-w-5xl mx-auto">
				<div className="text-center space-y-4 mb-12">
					<h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
						Comment pouvons-nous vous aider ?
					</h1>
				</div>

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
			</div>
		</div>
	);
}

function InfoCard({ icon, title, desc, bgColor = "bg-primary/10" }: any) {
	return (
		<Card className="border-none shadow-sm">
			<CardContent className="p-6 flex items-start gap-4">
				<div className={`p-2 rounded-lg ${bgColor}`}>{icon}</div>
				<div>
					<h3 className="font-semibold text-slate-900">{title}</h3>
					<p className="text-sm text-muted-foreground">{desc}</p>
				</div>
			</CardContent>
		</Card>
	);
}
