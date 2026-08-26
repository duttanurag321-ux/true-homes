import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { PageMetaForm } from "@/components/admin/page-meta-form";
import { SectionList, AddSectionMenu } from "@/components/admin/section-editor";
import { ButtonLink } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Button } from "@/components/ui/button";
import { deletePage } from "@/lib/actions/pages";
import { ExternalLink, Trash2 } from "lucide-react";

export default async function PageEditorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: page }, { data: sections }] = await Promise.all([
    supabase.from("pages").select("*").eq("id", id).maybeSingle(),
    supabase.from("page_sections").select("*").eq("page_id", id).order("sort_order"),
  ]);

  if (!page) notFound();

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">{page.title}</h1>
          <p className="mt-1 text-sm text-slate-500">/{page.slug}</p>
        </div>
        <div className="flex gap-2">
          {page.content_status === "published" && (
            <ButtonLink href={`/${page.slug}`} target="_blank" variant="secondary" size="sm">
              <ExternalLink className="h-4 w-4" /> Preview Live
            </ButtonLink>
          )}
          <ConfirmDialog
            trigger={<Button type="button" variant="destructive" size="sm"><Trash2 className="h-4 w-4" /> Delete Page</Button>}
            title="Delete this page?"
            description="This will permanently remove the page and all of its sections."
            onConfirm={async () => { "use server"; await deletePage(page.id); }}
          />
        </div>
      </div>

      <section className="mt-6 rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-base font-semibold text-slate-900">Page Details &amp; SEO</h2>
        <PageMetaForm page={page} />
      </section>

      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Sections</h2>
          <AddSectionMenu pageId={page.id} nextOrder={(sections ?? []).length} />
        </div>
        {(!sections || sections.length === 0) ? (
          <p className="rounded-lg border border-dashed border-slate-300 px-6 py-10 text-center text-sm text-slate-500">
            No sections yet. Click &ldquo;Add Section&rdquo; to start building this page.
          </p>
        ) : (
          <SectionList pageId={page.id} sections={sections as any} />
        )}
      </section>
    </div>
  );
}
