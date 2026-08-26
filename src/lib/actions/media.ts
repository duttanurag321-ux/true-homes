"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function deleteMedia(mediaId: string, storagePath: string) {
  const supabase = await createClient();
  const [bucket, ...rest] = storagePath.split("/");
  const path = rest.join("/");

  const { error: storageError } = await supabase.storage.from(bucket).remove([path]);
  if (storageError) return { error: storageError.message };

  const { error } = await supabase.from("media").delete().eq("id", mediaId);
  if (error) return { error: error.message };

  revalidatePath("/admin/media");
}
