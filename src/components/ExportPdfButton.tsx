"use client";

export function ExportPdfButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print rounded-lg bg-[#2b2118] px-3 py-2 text-sm text-white"
    >
      Export PDF
    </button>
  );
}
