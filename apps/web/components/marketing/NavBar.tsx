"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Brand } from "@/components/ui/Brand";
import { Button } from "@/components/ui/Button";
import { Typography } from "@/components/ui/Typography";
import { cn } from "@/lib/utils";

export const Navbar = () => {
	const [isScrolled, setIsScrolled] = useState(false);

	useEffect(() => {
		const handleScroll = () => {
			setIsScrolled(window.scrollY > 20);
		};

		window.addEventListener("scroll", handleScroll);
		return () => window.removeEventListener("scroll", handleScroll);
	}, []);

	return (
		<header
			className={cn(
				"fixed top-0 left-0 right-0 z-50 transition-all duration-300 ease-in-out px-4 py-3",
				isScrolled
					? "bg-white/80 backdrop-blur-md border-b border-slate-200 py-3"
					: "bg-transparent border-b border-transparent py-5",
			)}
		>
			<div className="max-w-7xl mx-auto flex justify-between items-center">
				<div className="flex items-center gap-8">
					<Link href="/" className="text-2xl font-black tracking-tighter">
						<Brand />
					</Link>

					<nav className="hidden md:flex gap-8">
						{["Features", "Pricing", "Contact"].map((item) => (
							<Link key={item} href={`/#${item.toLowerCase()}`}>
								<Typography
									variant="p"
									className={cn(
										"text-sm font-medium transition-colors hover:text-primary",
										isScrolled ? "text-slate-600" : "text-slate-700",
									)}
								>
									{item === "Features"
										? "Fonctionnalités"
										: item === "Pricing"
											? "Tarifs"
											: item}
								</Typography>
							</Link>
						))}
					</nav>
				</div>

				<div className="flex items-center gap-3">
					<Link href="/login">
						<Button
							variant="ghost"
							className={!isScrolled ? "hover:bg-white/20" : ""}
						>
							Connexion
						</Button>
					</Link>
					<Link href="/login?mode=signup">
						<Button className="shadow-lg shadow-primary/20">
							Démarrer gratuitement
						</Button>
					</Link>
				</div>
			</div>
		</header>
	);
};
