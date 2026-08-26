import { z } from "zod";

export const projectSchema = z.object({
  name: z.string().trim().min(2, "Project name is required."),
  slug: z
    .string()
    .trim()
    .min(2, "Slug is required.")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug can only contain lowercase letters, numbers and hyphens."),
  short_description: z.string().trim().max(300).optional().or(z.literal("")),
  description: z.string().optional().or(z.literal("")),
  category_id: z.string().uuid().optional().or(z.literal("")).nullable(),
  property_type: z.string().trim().optional().or(z.literal("")),

  location: z.string().trim().optional().or(z.literal("")),
  address: z.string().trim().optional().or(z.literal("")),
  maps_link: z.string().trim().url("Enter a valid URL.").optional().or(z.literal("")),
  nearby_landmarks: z.string().trim().optional().or(z.literal("")),

  status: z.enum(["upcoming", "new_launch", "under_construction", "ready_to_move", "sold_out"]),
  content_status: z.enum(["draft", "published", "archived"]),
  is_featured: z.boolean().default(false),

  price_min: z.coerce.number().nonnegative().optional().nullable(),
  price_max: z.coerce.number().nonnegative().optional().nullable(),
  price_label: z.string().trim().optional().or(z.literal("")),
  price_on_request: z.boolean().default(false),

  configuration: z.string().trim().optional().or(z.literal("")),
  bedrooms: z.string().trim().optional().or(z.literal("")),
  bathrooms: z.string().trim().optional().or(z.literal("")),
  area: z.string().trim().optional().or(z.literal("")),
  built_up_area: z.string().trim().optional().or(z.literal("")),
  possession_date: z.string().optional().or(z.literal("")),

  cover_image_url: z.string().trim().optional().or(z.literal("")),
  brochure_url: z.string().trim().optional().or(z.literal("")),

  seo_title: z.string().trim().max(70).optional().or(z.literal("")),
  seo_description: z.string().trim().max(160).optional().or(z.literal("")),
  og_image_url: z.string().trim().optional().or(z.literal("")),
});

export type ProjectInput = z.infer<typeof projectSchema>;
