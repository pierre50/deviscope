import { useRef } from "react";
import { useReactToPrint } from "react-to-print";

const pageStyle = `
  @page {
    size: A4;
    margin: 12mm 15mm;
  }

  @media print {
    html, body { 
      margin: 0; 
      padding: 0;
      background: white !important;
      color: #000 !important;
    }

    /* Force le texte en noir */
    * {
      margin: 0;
      padding: 0;
      color: #000 !important;
    }

    /* Sauf les liens */
    a {
      color: #0066cc !important;
    }

    /* Les títles peuvent rester bold mais noir */
    h1, h2, h3, h4, h5, h6 {
      margin: 4mm 0 2mm 0 !important;
      font-size: 90% !important;
      color: #000 !important;
      font-weight: bold !important;
    }

    /* Texte muted -> gris clair (pas trop pâle) */
    .text-muted-foreground,
    [class*="muted"],
    .text-slate-500,
    .text-gray-500 {
      color: #555 !important;
    }

    /* Accent color (primary) -> bleu foncé */
    .text-primary,
    [class*="primary"] {
      color: #0066cc !important;
    }

    /* Supprime les couleurs de fond inutiles */
    .bg-primary,
    .bg-secondary,
    .bg-slate-50,
    .bg-slate-100 {
      background: white !important;
    }

    .print-only {
      display: block !important;
    }

    .no-print { 
      display: none !important; 
    }

    /* Reste du CSS... */
    .print-header {
      margin-bottom: 10mm;
      padding-bottom: 5mm;
      border-bottom: 1px solid #d1d5db;
      font-size: 11px;
    }

    .print-footer {
      margin-top: 10mm;
      padding-top: 5mm;
      border-top: 1px solid #d1d5db;
      font-size: 9px;
      color: #999;
    }

    .ds-card {
      box-shadow: none !important;
      border: none !important;
      background: white !important;
      border-bottom: 1px solid #f0f0f0 !important;
      margin: 0 !important;
      padding: 0 !important;
    }

    .ds-card > * {
      padding: 6mm 0 !important;
      margin: 0 !important;
    }

    .ds-callout {
      box-shadow: none !important;
      border: none !important;
      background: white !important;
      padding: 4mm 0 !important;
      margin: 4mm 0 !important;
      border-bottom: 1px solid #f5f5f5 !important;
    }

    .grid {
      gap: 6mm !important;
    }

    table {
      font-size: 10px !important;
      margin: 6mm 0 !important;
    }

    thead th,
    tbody td {
      padding: 3mm 2mm !important;
    }

    p {
      margin: 0 !important;
      line-height: 1.3 !important;
    }

    .page-break-inside-avoid {
      break-inside: avoid !important;
    }

    * { 
      -webkit-print-color-adjust: exact !important; 
      print-color-adjust: exact !important; 
    }
  }
`;

export const usePrint = (title: string) => {
	const printRef = useRef<HTMLDivElement>(null);

	const handlePrint = useReactToPrint({
		contentRef: printRef,
		documentTitle: title,
		pageStyle,
	});

	return { printRef, handlePrint };
};
