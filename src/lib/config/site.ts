/**
 * Centralized, hardcoded FALLBACK configuration.
 *
 * The source of truth for editable branding/contact info is the `settings`
 * table (edited at /admin/settings) — see `getSiteSettings()` in
 * `@/lib/data/settings`. This file exists so that:
 *   1. Every component has a single import to reach for instead of
 *      hardcoding "True Homes" / a phone number / a WhatsApp link inline.
 *   2. If the settings table hasn't been configured yet, the site still
 *      renders sensibly.
 *
 * Replace the placeholder values below with True Homes' real details, or
 * (preferred) just fill them in from /admin/settings once deployed.
 */
export const siteConfig = {
  name: process.env.NEXT_PUBLIC_SITE_NAME || "True Homes",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  tagline: "Homes built on trust",
  description:
    "True Homes helps you discover thoughtfully planned residential and commercial projects, backed by transparent guidance from enquiry to move-in.",
  contact: {
    phone: process.env.NEXT_PUBLIC_CONTACT_PHONE || "+91 00000 00000",
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "info@truehomes.example",
    whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "910000000000", // digits only, country code first
    address: "True Homes, Sample Business District, City, State, PIN — REPLACE ME",
  },
  social: {
    facebook: "",
    instagram: "",
    linkedin: "",
    youtube: "",
  },
  analytics: {
    gaId: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "",
    metaPixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID || "",
    googleAdsId: process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || "",
  },
};

export function whatsappLink(prefilledMessage?: string) {
  const base = `https://wa.me/${siteConfig.contact.whatsappNumber}`;
  return prefilledMessage ? `${base}?text=${encodeURIComponent(prefilledMessage)}` : base;
}

export function telLink(phone = siteConfig.contact.phone) {
  return `tel:${phone.replace(/[^+\d]/g, "")}`;
}

export const leadStatusLabels: Record<string, string> = {
  new: "New",
  contacted: "Contacted",
  qualified: "Qualified",
  site_visit_scheduled: "Site Visit Scheduled",
  site_visit_done: "Site Visit Done",
  booked: "Booked",
  lost: "Lost",
  not_interested: "Not Interested",
};

export const projectStatusLabels: Record<string, string> = {
  upcoming: "Upcoming",
  new_launch: "New Launch",
  under_construction: "Under Construction",
  ready_to_move: "Ready to Move",
  sold_out: "Sold Out",
};

export const leadSourceLabels: Record<string, string> = {
  website: "Website",
  facebook: "Facebook",
  instagram: "Instagram",
  google: "Google",
  whatsapp: "WhatsApp",
  direct: "Direct",
  other: "Other",
};
