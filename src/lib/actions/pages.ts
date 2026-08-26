"use server";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { SectionType } from "@/types/database";

export async function createPage(formData: FormData) {
  const title = String(formData.get("title") || "").trim();
  const slug = String(formData.get("slug") || "").trim();
  if (!title || !slug) return { error: "Title and slug are required." };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data, error } = await supabase
    .from("pages")
    .insert({ title, slug, content_status: "draft", created_by: user?.id })
    .select("id")
    .single();

  if (error) {
    if (error.code === "23505") return { error: "A page with this slug already exists." };
    return { error: error.message };
  }
  revalidatePath("/admin/pages");
  redirect(`/admin/pages/${data.id}`);
}

export async function updatePageMeta(pageId: string, formData: FormData) {
  const payload = {
    title: String(formData.get("title") || ""),
    slug: String(formData.get("slug") || ""),
    content_status: String(formData.get("content_status") || "draft") as "draft" | "published" | "archived",
    seo_title: String(formData.get("seo_title") || "") || null,
    seo_description: String(formData.get("seo_description") || "") || null,
    og_image_url: String(formData.get("og_image_url") || "") || null,
  };
  const supabase = await createClient();
  const { error } = await supabase.from("pages").update(payload).eq("id", pageId);
  if (error) {
    if (error.code === "23505") return { error: "A page with this slug already exists." };
    return { error: error.message };
  }
  revalidatePath("/admin/pages");
  revalidatePath(`/admin/pages/${pageId}`);
  revalidatePath(`/${payload.slug}`);
  return { success: true };
}

export async function deletePage(pageId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("pages").delete().eq("id", pageId);
  if (error) return { error: error.message };
  revalidatePath("/admin/pages");
}

export async function addSection(pageId: string, type: SectionType, sortOrder: number) {
  const supabase = await createClient();
  const { error } = await supabase.from("page_sections").insert({ page_id: pageId, type, data: {}, sort_order: sortOrder });
  if (error) return { error: error.message };
  revalidatePath(`/admin/pages/${pageId}`);
}

export async function updateSectionData(sectionId: string, pageId: string, data: Record<string, unknown>) {
  const supabase = await createClient();
  const { error } = await supabase.from("page_sections").update({ data }).eq("id", sectionId);
  if (error) return { error: error.message };
  revalidatePath(`/admin/pages/${pageId}`);
  revalidatePath("/", "layout");
}

export async function deleteSection(sectionId: string, pageId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("page_sections").delete().eq("id", sectionId);
  if (error) return { error: error.message };
  revalidatePath(`/admin/pages/${pageId}`);
}

export async function reorderSections(pageId: string, orderedIds: string[]) {
  const supabase = await createClient();
  await Promise.all(
    orderedIds.map((id, index) => supabase.from("page_sections").update({ sort_order: index }).eq("id", id))
  );
  revalidatePath(`/admin/pages/${pageId}`);
}
