import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { ProjectForm } from "@/components/admin/project-form";
import { ProjectGalleryManager } from "@/components/admin/project-gallery-manager";
import { ProjectAmenitiesManager } from "@/components/admin/project-amenities-manager";
import { ButtonLink } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Button } from "@/components/ui/button";
import { deleteProject, duplicateProject } from "@/lib/actions/projects";
import { Copy, ExternalLink, Trash2 } from "lucide-react";

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: project }, { data: categories }, { data: images }, { data: amenities }, { data: projectAmenities }] =
    await Promise.all([
      supabase.from("projects").select("*").eq("id", id).maybeSingle(),
      supabase.from("categories").select("*").order("name"),
      supabase.from("project_images").select("*").eq("project_id", id).order("sort_order"),
      supabase.from("amenities").select("*").order("name"),
      supabase.from("project_amenities").select("amenity_id").eq("project_id", id),
    ]);

  if (!project) notFound();

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">{project.name}</h1>
          <p className="mt-1 text-sm text-slate-500">Editing project details</p>
        </div>
        <div className="flex gap-2">
          {project.content_status === "published" && (
            <ButtonLink href={`/projects/${project.slug}`} target="_blank" variant="secondary" size="sm">
              <ExternalLink className="h-4 w-4" /> Preview Live
            </ButtonLink>
          )}
          <form action={async () => { "use server"; await duplicateProject(project.id); }}>
            <Button type="submit" variant="secondary" size="sm"><Copy className="h-4 w-4" /> Duplicate</Button>
          </form>
          <ConfirmDialog
            trigger={<Button type="button" variant="destructive" size="sm"><Trash2 className="h-4 w-4" /> Delete</Button>}
            title="Delete this project?"
            description="This will permanently remove the project, its images, and documents. This cannot be undone."
            onConfirm={async () => { "use server"; await deleteProject(project.id); }}
          />
        </div>
      </div>

      <div className="mt-6">
        <ProjectForm project={project} categories={categories ?? []} />
      </div>

      <section className="mt-10 rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">Image Gallery</h2>
        <div className="mt-4">
          <ProjectGalleryManager projectId={project.id} images={images ?? []} />
        </div>
      </section>

      <section className="mt-10 rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">Amenities</h2>
        <div className="mt-4">
          <ProjectAmenitiesManager
            projectId={project.id}
            allAmenities={amenities ?? []}
            selectedIds={(projectAmenities ?? []).map((a: any) => a.amenity_id)}
          />
        </div>
      </section>
    </div>
  );
}
