import { siteContent } from "@/content/siteContent";

export interface IntentMapping {
  engagement?: string;
  challenge?: string;
  contextLabel?: string;
}

export const INTENT_MAP: Record<string, IntentMapping> = {
  // Engagement / Offer CTAs (/what-we-do)
  experience: {
    engagement: "The Interadaptive Campaign Experience",
    contextLabel: "The Interadaptive Campaign Experience",
  },
  sprint: {
    engagement: "Strategy & Narrative Blueprint",
    contextLabel: "Strategy & Narrative Blueprint",
  },
  growth: {
    engagement: "Campaign Growth Partner",
    contextLabel: "Campaign Growth Partner",
  },

  // Interactive Demo scenario CTAs (/)
  "security-focus": {
    engagement: "The Interadaptive Campaign Experience",
    challenge: "Customers don't understand what the product does",
    contextLabel: "Interactive Demo · Home Security & Family Safety",
  },
  "architectural-design": {
    engagement: "The Interadaptive Campaign Experience",
    challenge: "Buyers compare us mainly on price",
    contextLabel: "Interactive Demo · Architectural Design & Clean Walls",
  },
  "automation-energy": {
    engagement: "The Interadaptive Campaign Experience",
    challenge: "Customers don't understand what the product does",
    contextLabel: "Interactive Demo · Whole-Home Automation & Energy",
  },
  "daily-convenience": {
    engagement: "The Interadaptive Campaign Experience",
    challenge: "Our ads get clicks but visitors don't inquire",
    contextLabel: "Interactive Demo · Effortless Daily Living & Convenience",
  },

  // Backward-compatible legacy intent query params
  launch: {
    challenge: "We're preparing for a major product launch",
    contextLabel: "Major product launch",
  },
  "communication-challenge": {
    challenge: "Customers don't understand what the product does",
    contextLabel: "Product communication clarity",
  },
  "price-comparison": {
    challenge: "Buyers compare us mainly on price",
    contextLabel: "Differentiating beyond price",
  },
  scaling: {
    challenge: "Customers don't understand what the product does",
    contextLabel: "Scaling founder-led explanations",
  },
};

export function resolveIntentParam(
  rawIntent: string | null,
  rawService: string | null = null
): IntentMapping {
  const { contact } = siteContent;
  const challengeOptions = contact.fields.challenge.options;
  const engagementOptions = contact.fields.engagement.options;

  const normalizedIntent = (rawIntent || "").trim().toLowerCase();
  const normalizedService = (rawService || "").trim().toLowerCase();

  let mapped: IntentMapping = {};

  if (normalizedIntent && INTENT_MAP[normalizedIntent]) {
    mapped = { ...INTENT_MAP[normalizedIntent] };
  } else if (normalizedIntent) {
    const matchedChallenge = challengeOptions.find(
      (opt) => opt.toLowerCase() === normalizedIntent
    );
    const matchedEngagement = engagementOptions.find(
      (opt) => opt.toLowerCase() === normalizedIntent
    );
    if (matchedChallenge) {
      mapped.challenge = matchedChallenge;
    } else if (matchedEngagement) {
      mapped.engagement = matchedEngagement;
    }
  }

  if (normalizedService) {
    if (INTENT_MAP[normalizedService]?.engagement) {
      mapped.engagement = INTENT_MAP[normalizedService].engagement;
    } else {
      const matchedEngagement = engagementOptions.find(
        (opt) => opt.toLowerCase() === normalizedService
      );
      if (matchedEngagement) {
        mapped.engagement = matchedEngagement;
      }
    }
  }

  return mapped;
}
