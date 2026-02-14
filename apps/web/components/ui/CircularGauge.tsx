interface GaugeProps {
	score: number; // On accepte le score (0-100) ou le ratio (0-1)
	size?: "sm" | "md" | "lg";
	showPercentage?: boolean;
}

export function CircularGauge({
	score,
	size = "md",
	showPercentage = false,
}: GaugeProps) {
	// Normalisation du score : si c'est entre 0 et 1 (ex: 0.85), on passe à 85
	const value = score <= 1 ? Math.round(score * 100) : score;

	// Configuration des tailles
	const config = {
		sm: {
			container: "w-20 h-20",
			stroke: 5,
			r: 34,
			center: 40,
			font: "text-xl",
			dash: 213,
		},
		md: {
			container: "w-24 h-24",
			stroke: 6,
			r: 40,
			center: 48,
			font: "text-2xl",
			dash: 251,
		},
		lg: {
			container: "w-32 h-32",
			stroke: 8,
			r: 56,
			center: 64,
			font: "text-3xl",
			dash: 352,
		},
	};

	const c = config[size];

	// Dynamisme des couleurs
	const color = value >= 80 ? "emerald" : value >= 60 ? "slate" : "red";
	const textColor = `text-${color}-500`;

	return (
		<div className={`relative ${c.container}`}>
			<svg className={`${c.container} -rotate-90`}>
				<circle
					cx={c.center}
					cy={c.center}
					r={c.r}
					stroke="currentColor"
					strokeWidth={c.stroke}
					fill="none"
					className="text-slate-200/30"
				/>
				<circle
					cx={c.center}
					cy={c.center}
					r={c.r}
					stroke="currentColor"
					strokeWidth={c.stroke}
					fill="none"
					strokeDasharray={`${(value / 100) * c.dash} ${c.dash}`}
					className={`${textColor} transition-all duration-1000`}
					strokeLinecap="round"
				/>
			</svg>
			<div className="absolute inset-0 flex flex-col items-center justify-center">
				<span className={`${c.font} font-black ${textColor}`}>{value}</span>
				<span className="text-[10px] font-bold text-slate-400 opacity-70 uppercase">
					{showPercentage ? "%" : "/ 100"}
				</span>
			</div>
		</div>
	);
}
