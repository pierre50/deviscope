"use client";

import type { ReactNode } from "react";

interface AnalysisTableTemplateProps {
	headers: ReactNode[];
	rows: ReactNode;
	horizontalScroll?: boolean;
}

export function AnalysisTableTemplate({
	headers,
	rows,
	horizontalScroll = true,
}: AnalysisTableTemplateProps) {
	return (
		<div className={horizontalScroll ? "overflow-x-auto -mx-6" : ""}>
			{/* Le -mx-6 permet à la table de toucher les bords de la Card sur mobile */}
			<table className="w-full text-sm border-collapse">
				<thead>
					<tr className="bg-slate-50/30 border-b border-slate-100">
						{headers.map((header, i) => (
							<th
								key={i}
								className={`p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest ${
									i === 0
										? "text-left pl-10"
										: i === headers.length - 1
											? "text-right pr-10"
											: "text-center"
								}`}
							>
								{header}
							</th>
						))}
					</tr>
				</thead>
				<tbody className="divide-y divide-slate-100 italic-none">{rows}</tbody>
			</table>
		</div>
	);
}
