"use client";

import React, { useState } from "react";
import { SITE_PROFILE } from "@/data/projects";
import { useSystem } from "@/components/SystemProvider";

export function AboutView() {
  const { playTick, playConfirm } = useSystem();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    playConfirm();
    try {
      await navigator.clipboard.writeText(SITE_PROFILE.contact);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="animate-flicker-in flex w-full flex-1 flex-col">
      {/* Bio + Contact */}
      <div className="grid grid-cols-1 border-b border-line lg:grid-cols-12">
        <div className="border-b border-line p-4 sm:p-5 lg:col-span-7 lg:border-b-0 lg:border-r">
          <h1 className="mb-5 text-xs font-semibold tracking-[0.12em] text-fg uppercase">
            <span className="mr-2 text-accent">02</span>
            {SITE_PROFILE.name} — {SITE_PROFILE.discipline}
          </h1>

          <div className="flex max-w-2xl flex-col gap-4 font-sans text-base leading-[1.7]">
            {SITE_PROFILE.bio.map((paragraph, i) => (
              <p key={i} className={i === 0 ? "text-fg" : "text-muted"}>
                {paragraph}
              </p>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-between p-4 sm:p-5 lg:col-span-5">
          <div className="mb-3 text-[11px] tracking-[0.12em] text-muted uppercase">
            CONTACT
          </div>

          <div className="divide-y divide-line border border-line bg-bg text-[13px]">
            <div className="flex items-center justify-between gap-2 px-4 py-3.5">
              <span className="font-medium text-fg">{SITE_PROFILE.contact}</span>
              <button
                type="button"
                onClick={handleCopy}
                onMouseEnter={() => playTick(1900)}
                className={`cursor-pointer border px-3 py-1.5 text-[11px] tracking-[0.12em] uppercase ${
                  copied
                    ? "border-accent bg-accent text-accent-fg font-semibold"
                    : "border-line text-fg hover:border-fg hover:bg-fg hover:text-bg"
                }`}
              >
                {copied ? "COPIED" : "COPY"}
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 px-4 py-3.5">
              <span className="text-muted">{SITE_PROFILE.instagramHandle}</span>
              <a
                href={SITE_PROFILE.instagramUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => playConfirm()}
                onMouseEnter={() => playTick(1750)}
                className="border border-line px-3 py-1.5 text-[11px] tracking-[0.12em] text-fg uppercase hover:border-fg hover:bg-fg hover:text-bg"
              >
                OPEN ↗
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Selected Clients / Archive Plain List */}
      <div className="flex flex-1 flex-col">
        <div className="border-b border-line bg-surface px-4 py-2.5 text-[11px] tracking-[0.12em] text-muted uppercase sm:px-5">
          SELECTED
        </div>

        <ul className="divide-y divide-line border-b border-line">
          {SITE_PROFILE.selectedLedger.map((entry, idx) => (
            <li
              key={entry.index}
              onMouseEnter={() => playTick(1500 + idx * 80)}
              className="grid grid-cols-[48px_1fr_auto] items-center gap-3 px-4 py-3.5 text-[13px] hover:bg-surface md:grid-cols-[72px_1fr_96px] md:gap-0 md:px-0"
            >
              <span className="text-xs font-semibold tracking-[0.12em] text-accent md:px-5">
                {entry.index}
              </span>
              <span className="font-sans text-[15px] font-medium text-fg uppercase md:px-5">
                {entry.entity}
              </span>
              <span className="text-right text-xs tracking-[0.08em] text-muted md:px-5">
                {entry.year}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
