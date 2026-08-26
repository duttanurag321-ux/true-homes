"use server";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function updateSiteSettings(formData: FormData) {
  const value = {
    site_name: String(formData.get("site_name") || ""),
    tagline: String(formData.get("tagline") || ""),
    logo_url: String(formData.get("logo_url") || "") || null,
    contact_phone: String(formData.get("contact_phone") || ""),
    contact_email: String(formData.get("contact_email") || ""),
    whatsapp_number: String(formData.get("whatsapp_number") || ""),
    address: String(formData.get("address") || ""),
    social: {
      facebook: String(formData.get("facebook") || ""),
      instagram: String(formData.get("instagram") || ""),
      linkedin: String(formData.get("linkedin") || ""),
      youtube: String(formData.get("youtube") || ""),
    },
  };

  const supabase = await createClient();
  const { error } = await supabase.from("settings").update({ value }).eq("key", "site");
  if (error) return { error: error.message };

  revalidatePath("/", "layout");
  revalidatePath("/admin/settings");
  return { success: true };
}

export async function updateAnalyticsSettings(formData: FormData) {
  const value = {
    ga_id: String(formData.get("ga_id") || ""),
    meta_pixel_id: String(formData.get("meta_pixel_id") || ""),
    google_ads_id: String(formData.get("google_ads_id") || ""),
  };
  const supabase = await createClient();
  const { error } = await supabase.from("settings").update({ value }).eq("key", "analytics");
  if (error) return { error: error.message };
  revalidatePath("/admin/settings");
  return { success: true };
}
