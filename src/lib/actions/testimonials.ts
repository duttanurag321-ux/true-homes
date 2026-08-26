"use server";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function upsertTestimonial(formData: FormData) {
  const id = String(formData.get("id") || "");
  const payload = {
    name: String(formData.get("name") || ""),
    role_or_location: String(formData.get("role_or_location") || "") || null,
    image_url: String(formData.get("image_url") || "") || null,
    content: String(formData.get("content") || ""),
    is_active: formData.get("is_active") === "on",
    sort_order: Number(formData.get("sort_order") || 0),
  };
  if (!payload.name || !payload.content) return { error: "Name and testimonial text are required." };

  const supabase = await createClient();
  const { error } = id
    ? await supabase.from("testimonials").update(payload).eq("id", id)
    : await supabase.from("testimonials").insert(payload);
  if (error) return { error: error.message };

  revalidatePath("/admin/testimonials");
  revalidatePath("/");
  return { success: true };
}

export async function deleteTestimonial(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("testimonials").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/testimonials");
  revalidatePath("/");
}
