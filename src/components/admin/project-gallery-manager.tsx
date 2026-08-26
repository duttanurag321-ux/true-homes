"use client";

import { useState } from "react";
import Image from "next/image";
import { Trash2, Plus } from "lucide-react";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { addProjectImage, deleteProjectImage } from "@/lib/actions/projects";
import type { ProjectImage } from "@/types/database";

/** Add/remove gallery images by URL (upload first via /admin/media, paste the URL here). */
export function ProjectGalleryManager({ projectId, images }: { projectId: string; images: ProjectImage[] }) {
  const [url, setUrl] = useState("");
  const [alt, setAlt] = useState("");
  const [pending, setPending] = useState(false);

  async function handleAdd() {
    if (!url) return;
    setPending(true);
    await addProjectImage(projectId, url, alt, images.length);
    setUrl("");
    setAlt("");
    setPending(false);
  }

  return (
    <div>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {images.map((img) => (
          <div key={img.id} className="group relative aspect-square overflow-hidden rounded-md border border-slate-200 bg-slate-100">
            <Image src={img.url} alt={img.alt_text || ""} fill className="object-cover" />
            <form action={async () => { await deleteProjectImage(img.id, projectId); }}>
              <button type="submit" className="absolute right-1 top-1 rounded-full bg-white/90 p-1.5 opacity-0 shadow transition-opacity group-hover:opacity-100">
                <Trash2 className="h-3.5 w-3.5 text-red-600" />
              </button>
            </form>
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-end gap-3 rounded-md border border-dashed border-slate-300 p-4">
        <div className="min-w-[200px] flex-1">
          <Label htmlFor="new_image_url">Image URL</Label>
          <Input id="new_image_url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="From Media Library" />
        </div>
        <div className="min-w-[160px] flex-1">
          <Label htmlFor="new_image_alt">Alt Text</Label>
          <Input id="new_image_alt" value={alt} onChange={(e) => setAlt(e.target.value)} />
        </div>
        <Button type="button" onClick={handleAdd} disabled={pending || !url} variant="secondary">
          <Plus className="h-4 w-4" /> Add Image
        </Button>
      </div>
    </div>
  );
}
