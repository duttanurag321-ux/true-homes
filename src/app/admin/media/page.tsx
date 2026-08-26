import { createClient } from "@/lib/supabase/server";
import { MediaUploader } from "@/components/admin/media-uploader";
import { EmptyState } from "@/components/ui/empty-state";
import { Image as ImageIcon, FileText, Copy, Trash2 } from "lucide-react";
import { deleteMedia } from "@/lib/actions/media";
import Image from "next/image";

export default async function MediaLibraryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; kind?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();

  let query = supabase.from("media").select("*").order("created_at", { ascending: false });
  if (params.kind) query = query.eq("kind", params.kind);
  if (params.q) query = query.ilike("file_name", `%${params.q}%`);
  const { data: media } = await query;

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Media Library</h1>
          <p className="mt-1 text-sm text-slate-500">Upload images and PDFs, then paste their URL into a project or page.</p>
        </div>
        <MediaUploader />
      </div>

      <form className="mt-6 flex gap-3" method="get">
        <input name="q" defaultValue={params.q} placeholder="Search by file name…" className="h-10 w-64 rounded-md border border-slate-300 px-3 text-sm" />
        <select name="kind" defaultValue={params.kind} className="h-10 rounded-md border border-slate-300 px-3 text-sm">
          <option value="">All Files</option>
          <option value="image">Images</option>
          <option value="document">Documents</option>
        </select>
        <button type="submit" className="h-10 rounded-md border border-slate-300 px-4 text-sm font-medium">Filter</button>
      </form>

      <div className="mt-6">
        {!media || media.length === 0 ? (
          <EmptyState icon={ImageIcon} title="No media uploaded yet" description="Upload your first image or PDF to get started." />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {media.map((item: any) => (
              <div key={item.id} className="group overflow-hidden rounded-lg border border-slate-200 bg-white">
                <div className="relative aspect-square bg-slate-50">
                  {item.kind === "image" ? (
                    <Image src={item.url} alt={item.file_name} fill className="object-cover" />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-2 text-slate-400">
                      <FileText className="h-8 w-8" />
                      <span className="px-2 text-center text-xs">{item.file_name}</span>
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-slate-100 p-2">
                  <input readOnly value={item.url} className="w-full truncate rounded border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-500" onClick={(e) => (e.target as HTMLInputElement).select()} />
                  <form action={async () => { "use server"; await deleteMedia(item.id, item.storage_path); }}>
                    <button type="submit" className="rounded p-1.5 text-red-500 hover:bg-red-50">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
