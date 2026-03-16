import type { Metadata } from "next";

export const metadata: Metadata = {
	title: "FAQ | Deviscope",
	description:
		"Questions fréquentes sur Deviscope — analyse de devis, tarifs, confidentialité et plus.",
	alternates: {
		canonical: "https://www.deviscope.fr/faq",
	},
};

export default function FaqLayout({ children }: { children: React.ReactNode }) {
	return children;
}
