"use client";

export function PrintActions() {
  return (
    <div className="no-print mb-6 flex gap-2">
      <button
        onClick={() => window.print()}
        className="rounded-lg bg-[#2b2118] px-4 py-2 text-sm text-white"
      >
        Print / Save as PDF
      </button>
      <button
        onClick={() => window.close()}
        className="rounded-lg border border-neutral-300 px-4 py-2 text-sm"
      >
        Close
      </button>
      <p className="self-center text-sm text-neutral-500">
        In the print dialog, choose “Save as PDF”.
      </p>
    </div>
  );
}
