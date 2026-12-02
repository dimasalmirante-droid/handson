"use client";

import { useState } from "react";
import { T } from "@/i18n/client";

/** "Copy" button under an AI instruction or template in a lesson. */
export function CopyQuote({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 2500);
        } catch {
          setCopied(false);
        }
      }}
      className="mt-3 inline-flex h-9 items-center rounded-[var(--radius-pill)] border border-ink px-4 text-sm font-semibold hover:bg-surface-raised"
    >
      <T>{copied ? "Copied" : "Copy"}</T>
    </button>
  );
}
