"use client";

import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Upload } from "lucide-react";
import { useRouter } from "next/navigation";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const DOC_TYPES = ["application/pdf"];

/**
 * Uploads directly to Supabase Storage from the browser using the signed-in
 * user's session (protected by the storage policies in
 * supabase/migrations/0003_storage.sql — only authenticated staff can
 * write). After upload, inserts a row into `media` so the file shows up in
 * the library and can be reused (as a project cover image, brochure, etc.)
 */
export function MediaUploader() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError(null);
    const supabase = createClient();

    for (const file of Array.from(files)) {
      const isImage = IMAGE_TYPES.includes(file.type);
      const isDoc = DOC_TYPES.includes(file.type);
      if (!isImage && !isDoc) {
        setError(`Unsupported file type: ${file.name}. Use JPG, PNG, WebP, or PDF.`);
        continue;
      }
      const bucket = isDoc ? "brochures" : "project-media";
      const path = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.\-_]/g, "_")}`;

      const { error: uploadError } = await supabase.storage.from(bucket).upload(path, file, { upsert: false });
      if (uploadError) {
        setError(uploadError.message);
        continue;
      }
      const { data: publicUrl } = supabase.storage.from(bucket).getPublicUrl(path);

      const {
        data: { user },
      } = await supabase.auth.getUser();

      await supabase.from("media").insert({
        kind: isImage ? "image" : "document",
        url: publicUrl.publicUrl,
        storage_path: `${bucket}/${path}`,
        file_name: file.name,
        uploaded_by: user?.id,
      });
    }

    setUploading(false);
    if (inputRef.current) inputRef.current.value = "";
    router.refresh();
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,application/pdf"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <Button type="button" onClick={() => inputRef.current?.click()} disabled={uploading}>
        <Upload className="h-4 w-4" /> {uploading ? "Uploading…" : "Upload Files"}
      </Button>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
