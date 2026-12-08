"use client";

import React, { useEffect, useState } from "react";
import { Video, Sparkles, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import { appendUtmParams, trackEvent } from "@/lib/analytics";

const KEUS_POC_BASE_URL = "https://keus-poc-tau.vercel.app/";

export const WorkViewer: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"video" | "interactive">("video");
  const [keusUrl, setKeusUrl] = useState<string>(KEUS_POC_BASE_URL);

  useEffect(() => {
    setKeusUrl(appendUtmParams(KEUS_POC_BASE_URL));
  }, []);

  const handleTabSwitch = (tab: "video" | "interactive") => {
    setActiveTab(tab);
    if (tab === "interactive") {
      trackEvent("keus_poc_launched", {
        launch_location: "work_viewer_tab",
      });
    }
  };

  return (
    <div className="space-y-4">
      {/* Tab Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 pb-3">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => handleTabSwitch("video")}
            className={cn(
              "inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer focus-visible:outline-accent",
              activeTab === "video"
                ? "bg-accent text-white shadow-sm"
                : "bg-ink/5 text-ink/70 hover:bg-ink/10"
            )}
          >
            <Video className="w-4 h-4 shrink-0" />
            <span>Adfilm Narrative</span>
          </button>
          <button
            type="button"
            onClick={() => handleTabSwitch("interactive")}
            className={cn(
              "inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer focus-visible:outline-accent",
              activeTab === "interactive"
                ? "bg-accent text-white shadow-sm"
                : "bg-ink/5 text-ink/70 hover:bg-ink/10"
            )}
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>Interactive Product Experience</span>
          </button>
        </div>

        {/* External link button for the live interactive experience */}
        <a
          href={keusUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            trackEvent("keus_poc_launched", {
              launch_location: "work_viewer_external",
            })
          }
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:text-accent-deep transition-colors px-3 py-1.5 rounded-full hover:bg-accent/5 focus-visible:outline-accent"
        >
          <span>Open experience in full tab</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Display Window */}
      <div
        className={cn(
          "relative w-full rounded-2xl overflow-hidden border border-ink/15 bg-black shadow-inner flex flex-col items-center justify-center",
          activeTab === "video"
            ? "aspect-video"
            : "min-h-[460px] sm:min-h-0 sm:aspect-video"
        )}
      >
        {/* Persistent POC Label overlay */}
        <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-20 px-3 py-1 rounded-full bg-black/75 backdrop-blur-md text-white text-[11px] font-mono tracking-wider border border-white/10 pointer-events-none">
          POC · Self-Initiated Concept
        </div>

        {activeTab === "video" ? (
          /* YouTube Embed */
          <iframe
            className="w-full h-full border-0"
            src="https://www.youtube.com/embed/yskXD5P3mBk?si=xjnJV-Vq_KmvhMoe"
            title="Keus POC — Adfilm"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : (
          /* Interactive Experience Embed */
          <iframe
            className="w-full h-full min-h-[460px] sm:min-h-0 border-0 bg-[#1A1A1A] block"
            src={keusUrl}
            title="Keus POC — Interactive Product Experience"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
          />
        )}
      </div>

      {/* Mobile notice for interactive experience */}
      {activeTab === "interactive" && (
        <div className="sm:hidden flex items-center justify-between gap-3 p-3 rounded-xl bg-ink/5 border border-ink/10 text-xs text-ink/75">
          <p>For the smoothest interactive experience on mobile, open in a full window:</p>
          <a
            href={keusUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackEvent("keus_poc_launched", {
                launch_location: "work_viewer_mobile_external",
              })
            }
            className="font-semibold text-accent hover:text-accent-deep underline whitespace-nowrap flex-shrink-0"
          >
            Launch Full
          </a>
        </div>
      )}
    </div>
  );
};
