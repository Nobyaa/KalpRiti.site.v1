"use client";

import React from "react";
import { KalpRitiGAEvent, trackEvent } from "@/lib/analytics";

interface TrackedExternalLinkProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  trackName: KalpRitiGAEvent;
  trackParams?: Record<string, string | number | boolean | undefined>;
}

export const TrackedExternalLink: React.FC<TrackedExternalLinkProps> = ({
  trackName,
  trackParams,
  onClick,
  children,
  target = "_blank",
  rel = "noopener noreferrer",
  ...props
}) => {
  return (
    <a
      {...props}
      target={target}
      rel={rel}
      onClick={(e) => {
        trackEvent(trackName, trackParams);
        onClick?.(e);
      }}
    >
      {children}
    </a>
  );
};
