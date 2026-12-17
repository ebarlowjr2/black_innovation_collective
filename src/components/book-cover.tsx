"use client";

import { useState } from "react";

/**
 * A book tile. Shows the real cover when one loads, and a designed
 * title card (gold spine, title and author) when it doesn't.
 */
export function BookCover({ src, title, author, size = "md" }: { src: string | null; title: string; author: string; size?: "md" | "lg" }) {
  const [failed, setFailed] = useState(false);
  const showImg = src && !failed;
  return (
    <div className={`relative aspect-[2/3] w-full overflow-hidden rounded-md border border-line bg-gradient-to-br from-card via-header to-background shadow-lg shadow-black/30 ${size === "lg" ? "max-w-56" : ""}`}>
      <div aria-hidden className="absolute inset-y-0 left-0 w-2 gold-brushed" />
      <div className="flex h-full flex-col justify-between p-4 pl-5">
        <p className={`font-bold leading-tight ${size === "lg" ? "text-xl" : "text-base"}`}>{title}</p>
        <p className="text-xs text-accent">{author}</p>
      </div>
      {showImg && (
        // eslint-disable-next-line @next/next/no-img-element -- remote covers, fallback handled here
        <img
          src={src}
          alt={`Cover of ${title}`}
          loading="lazy"
          onError={() => setFailed(true)}
          onLoad={(e) => { if (e.currentTarget.naturalWidth < 10) setFailed(true); }}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
    </div>
  );
}

export function Stars({ value, className = "" }: { value: number | null; className?: string }) {
  if (value === null) return null;
  const full = Math.round(value);
  return (
    <span className={`text-accent ${className}`} aria-label={`${value} out of 5 stars`}>
      {"★".repeat(full)}
      <span className="text-line">{"★".repeat(5 - full)}</span>
    </span>
  );
}
