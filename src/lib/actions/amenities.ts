"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function addCustomAmenity(name: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("amenities").insert({ name }).select("*").single();
  if (error) return { error: error.message };
  return { data };
}

export async function toggleProjectAmenity(projectId: string, amenityId: string, enabled: boolean) {
  const supabase = await createClient();
  if (enabled) {
    const { error } = await supabase.from("project_amenities").insert({ project_id: projectId, amenity_id: amenityId });
    if (error) return { error: error.message };
  } else {
    const { error } = await supabase
      .from("project_amenities")
      .delete()
      .eq("project_id", projectId)
      .eq("amenity_id", amenityId);
    if (error) return { error: error.message };
  }
  revalidatePath(`/admin/projects/${projectId}`);
}
