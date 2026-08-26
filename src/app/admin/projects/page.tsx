import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import Image from "next/image";
import { ButtonLink } from "@/components/ui/button";
import { Badge, projectStatusVariant } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Building2, Plus, Star } from "lucide-react";
import { projectPriceDisplay } from "@/lib/utils";
import { projectStatusLabels } from "@/lib/config/site";
import { format } from "date-fns";

export default async function AdminProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();

  let query = supabase.from("projects").select("*, categories(name)").order("updated_at", { ascending: false });
  if (params.q) query = query.ilike("name", `%${params.q}%`);
  if (params.status) query = query.eq("content_status", params.status);

  const { data: projects } = await query;

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Projects</h1>
          <p className="mt-1 text-sm text-slate-500">{projects?.length ?? 0} total</p>
        </div>
        <ButtonLink href="/admin/projects/new">
          <Plus className="h-4 w-4" /> Add New Project
        </ButtonLink>
      </div>

      <form className="mt-6 flex gap-3" method="get">
        <input name="q" defaultValue={params.q} placeholder="Search projects…" className="h-10 w-64 rounded-md border border-slate-300 px-3 text-sm" />
        <select name="status" defaultValue={params.status} className="h-10 rounded-md border border-slate-300 px-3 text-sm">
          <option value="">All Statuses</option>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="archived">Archived</option>
        </select>
        <button type="submit" className="h-10 rounded-md border border-slate-300 px-4 text-sm font-medium">
          Filter
        </button>
      </form>

      <div className="mt-6">
        {!projects || projects.length === 0 ? (
          <EmptyState
            icon={Building2}
            title="No projects yet"
            description="Create your first project to get it live on the website."
            action={<ButtonLink href="/admin/projects/new">Add Your First Project</ButtonLink>}
          />
        ) : (
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Project</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Content</th>
                  <th className="px-4 py-3">Featured</th>
                  <th className="px-4 py-3">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {projects.map((p: any) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <Link href={`/admin/projects/${p.id}`} className="flex items-center gap-3">
                        <div className="relative h-10 w-14 shrink-0 overflow-hidden rounded bg-slate-100">
                          {p.cover_image_url && <Image src={p.cover_image_url} alt="" fill className="object-cover" />}
                        </div>
                        <span className="font-medium text-slate-900">{p.name}</span>
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-slate-500">{p.location || "—"}</td>
                    <td className="px-4 py-3 text-slate-500">{projectPriceDisplay(p)}</td>
                    <td className="px-4 py-3">
                      <Badge variant={projectStatusVariant[p.status]}>{projectStatusLabels[p.status]}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={p.content_status === "published" ? "success" : p.content_status === "draft" ? "neutral" : "warning"}>
                        {p.content_status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">{p.is_featured && <Star className="h-4 w-4 fill-accent-400 text-accent-400" />}</td>
                    <td className="px-4 py-3 text-slate-400">{format(new Date(p.updated_at), "d MMM yyyy")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
