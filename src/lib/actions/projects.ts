"use server";

import { createClient } from "@/lib/supabase/server";
import { projectSchema } from "@/lib/validation/project";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

function toNullable(v: FormDataEntryValue | null) {
  const s = v ? String(v) : "";
  return s === "" ? null : s;
}

function parseFormData(formData: FormData) {
  const raw = Object.fromEntries(formData.entries());
  return {
    ...raw,
    is_featured: formData.get("is_featured") === "on",
    price_on_request: formData.get("price_on_request") === "on",
    price_min: toNullable(formData.get("price_min")),
    price_max: toNullable(formData.get("price_max")),
    category_id: toNullable(formData.get("category_id")),
  };
}

export async function createProject(formData: FormData) {
  const parsed = projectSchema.safeParse(parseFormData(formData));
  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message || "Invalid input." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from("projects")
    .insert({ ...parsed.data, category_id: parsed.data.category_id || null, created_by: user?.id })
    .select("id")
    .single();

  if (error) {
    if (error.code === "23505") return { error: "A project with this slug already exists." };
    return { error: error.message };
  }

  revalidatePath("/admin/projects");
  revalidatePath("/projects");
  revalidatePath("/");
  redirect(`/admin/projects/${data.id}`);
}

export async function updateProject(projectId: string, formData: FormData) {
  const parsed = projectSchema.safeParse(parseFormData(formData));
  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message || "Invalid input." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("projects")
    .update({ ...parsed.data, category_id: parsed.data.category_id || null })
    .eq("id", projectId);

  if (error) {
    if (error.code === "23505") return { error: "A project with this slug already exists." };
    return { error: error.message };
  }

  revalidatePath("/admin/projects");
  revalidatePath(`/admin/projects/${projectId}`);
  revalidatePath("/projects");
  revalidatePath("/");
  return { success: true };
}

export async function deleteProject(projectId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("projects").delete().eq("id", projectId);
  if (error) return { error: error.message };
  revalidatePath("/admin/projects");
  revalidatePath("/projects");
  return { success: true };
}

export async function duplicateProject(projectId: string) {
  const supabase = await createClient();
  const { data: original, error: fetchError } = await supabase.from("projects").select("*").eq("id", projectId).single();
  if (fetchError || !original) return { error: "Project not found." };

  const { id, created_at, updated_at, ...rest } = original;
  const newSlug = `${rest.slug}-copy-${Date.now().toString().slice(-5)}`;

  const { data, error } = await supabase
    .from("projects")
    .insert({ ...rest, name: `${rest.name} (Copy)`, slug: newSlug, content_status: "draft", is_featured: false })
    .select("id")
    .single();

  if (error) return { error: error.message };
  revalidatePath("/admin/projects");
  redirect(`/admin/projects/${data.id}`);
}

export async function toggleFeatured(projectId: string, isFeatured: boolean) {
  const supabase = await createClient();
  const { error } = await supabase.from("projects").update({ is_featured: isFeatured }).eq("id", projectId);
  if (error) return { error: error.message };
  revalidatePath("/admin/projects");
  revalidatePath("/");
}

export async function addProjectImage(projectId: string, url: string, altText: string, sortOrder: number) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("project_images")
    .insert({ project_id: projectId, url, alt_text: altText || null, sort_order: sortOrder });
  if (error) return { error: error.message };
  revalidatePath(`/admin/projects/${projectId}`);
}

export async function deleteProjectImage(imageId: string, projectId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("project_images").delete().eq("id", imageId);
  if (error) return { error: error.message };
  revalidatePath(`/admin/projects/${projectId}`);
}
