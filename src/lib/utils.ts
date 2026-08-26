import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(value: number) {
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(value % 10000000 === 0 ? 0 : 2)} Cr`;
  if (value >= 100000) return `₹${(value / 100000).toFixed(value % 100000 === 0 ? 0 : 2)} Lakh`;
  return `₹${value.toLocaleString("en-IN")}`;
}

export function projectPriceDisplay(project: {
  price_on_request: boolean;
  price_label: string | null;
  price_min: number | null;
  price_max: number | null;
}) {
  if (project.price_on_request) return "Price on Request";
  if (project.price_label) return project.price_label;
  if (project.price_min) return `${formatPrice(project.price_min)} onwards`;
  return "Price on Request";
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}
