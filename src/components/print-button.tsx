"use client";

export function PrintButton() {
  return (
    <button type="button" className="no-print min-h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-white" onClick={() => window.print()}>
      Print / PDF
    </button>
  );
}
