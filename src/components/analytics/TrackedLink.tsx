"use client";

import React from "react";
import Link, { LinkProps } from "next/link";
import { KalpRitiGAEvent, trackEvent } from "@/lib/analytics";

interface TrackedLinkProps extends LinkProps {
  children: React.ReactNode;
  className?: string;
  trackName: KalpRitiGAEvent;
  trackParams?: Record<string, string | number | boolean | undefined>;
  ariaLabel?: string;
}

export const TrackedLink: React.FC<TrackedLinkProps> = ({
  children,
  className,
  trackName,
  trackParams,
  ariaLabel,
  ...linkProps
}) => {
  return (
    <Link
      {...linkProps}
      aria-label={ariaLabel}
      className={className}
      onClick={() => trackEvent(trackName, trackParams)}
    >
      {children}
    </Link>
  );
};
