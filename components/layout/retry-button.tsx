"use client";

export function RetryButton({ label }: { label: string }) {
  return (
    <button type="button" className="btn btn-outline" onClick={() => window.location.reload()}>
      {label}
    </button>
  );
}
