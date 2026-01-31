"use client";

import { Globe, Mail, Scale, User } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";

export default function MentionsLegalesPage() {
	return (
		<div className="min-h-screen bg-slate-50/50 py-12 px-6 scroll-mt-20">
			<div className="max-w-3xl mx-auto space-y-12">
				<div className="text-center space-y-4">
					<h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
						Mentions Légales
					</h1>
					<p className="text-muted-foreground">En vigueur au 28 Janvier 2026</p>
				</div>

				<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
					<Card className="border-none shadow-sm bg-white">
						<CardContent className="p-6 text-center space-y-2">
							<User className="mx-auto text-primary" size={24} />
							<h3 className="font-bold text-sm">Éditeur</h3>
							<p className="text-[10px] text-muted-foreground">
								Pierre Nicolas, Particulier.
							</p>
						</CardContent>
					</Card>
					<Card className="border-none shadow-sm bg-white">
						<CardContent className="p-6 text-center space-y-2">
							<Globe className="mx-auto text-primary" size={24} />
							<h3 className="font-bold text-sm">Hébergeur</h3>
							<p className="text-[10px] text-muted-foreground">
								Vercel Inc, USA.
							</p>
						</CardContent>
					</Card>
					<Card className="border-none shadow-sm bg-white">
						<CardContent className="p-6 text-center space-y-2">
							<Mail className="mx-auto text-primary" size={24} />
							<h3 className="font-bold text-sm">Contact</h3>
							<p className="text-[10px] text-muted-foreground">
								contact@deviscope.com
							</p>
						</CardContent>
					</Card>
				</div>

				<div className="prose prose-slate max-w-none space-y-8 text-slate-700">
					<section className="space-y-3">
						<h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
							<Scale size={20} className="text-primary" />
							1. Édition du site
						</h2>
						<p>
							Le site <strong>Deviscope</strong> est édité par{" "}
							<strong>Pierre Nicolas</strong>, agissant en qualité de
							particulier, domicilié à Paris, France.
						</p>
					</section>
					<section className="space-y-3">
						<h2 className="text-2xl font-bold text-slate-900">
							2. Propriété intellectuelle
						</h2>
						<p>
							L'ensemble des contenus (textes, logos, algorithmes) est la
							propriété exclusive de Pierre Nicolas.
						</p>
					</section>
				</div>
			</div>
		</div>
	);
}
