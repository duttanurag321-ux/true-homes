import { z } from "zod";

export const enquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name."),
  phone: z
    .string()
    .trim()
    .min(7, "Please enter a valid phone number.")
    .regex(/^[+\d][\d\s-]{6,}$/, "Please enter a valid phone number."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .optional()
    .or(z.literal("")),
  project_id: z.string().uuid().optional().nullable(),
  message: z.string().trim().max(2000).optional().or(z.literal("")),
  source: z
    .enum(["website", "facebook", "instagram", "google", "whatsapp", "direct", "other"])
    .default("website"),
  // Honeypot field — real users never fill this in; bots often do.
  company_website: z.string().max(0).optional().or(z.literal("")),
});

export type EnquiryInput = z.infer<typeof enquirySchema>;
