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
				"fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-in-out px-4",
				isScrolled
					? "bg-white/70 backdrop-blur-xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] py-3" // Ombre très légère et diffuse
					: "bg-transparent py-5",
			)}
		>
			<div className="max-w-7xl mx-auto flex justify-between items-center">
				<div className="flex items-center gap-8">
					<Link href="/" className="text-2xl font-black tracking-tighter">
						<Brand />
					</Link>

					<nav className="hidden md:flex gap-8">
						<nav className="hidden md:flex gap-8">
							{[
								{ name: "Fonctionnalités", href: "/#features" },
								{ name: "Tarifs", href: "/#pricing" },
								{ name: "Contact", href: "/contact" },
							].map((item) => (
								<Link key={item.name} href={item.href}>
									<Typography
										variant="p"
										className={cn(
											"text-sm font-semibold transition-colors hover:text-primary",
											isScrolled ? "text-slate-600" : "text-slate-900",
										)}
									>
										{item.name}
									</Typography>
								</Link>
							))}
						</nav>
					</nav>
				</div>

				<div className="flex items-center gap-3">
					<Link href="/login">
						<Button
							variant="ghost"
							className={cn(
								"transition-all",
								!isScrolled ? "hover:bg-white/40 text-slate-900" : "",
							)}
						>
							Connexion
						</Button>
					</Link>
					<Link href="/login?mode=signup">
						<Button className="shadow-xl shadow-primary/25 hover:shadow-primary/40 transition-all duration-300">
							Démarrer gratuitement
						</Button>
					</Link>
				</div>
			</div>
		</header>
	);
};
