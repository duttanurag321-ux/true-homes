import { getCategories, getPublishedProjects } from "@/lib/data/public";
import { ProjectCard } from "@/components/public/project-card";
import { EmptyState } from "@/components/ui/empty-state";
import { Building2 } from "lucide-react";
import { projectStatusLabels } from "@/lib/config/site";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Projects",
  description: "Browse all True Homes projects — villas, apartments, plots and more.",
};

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>;
}) {
  const params = await searchParams;
  const [projects, categories] = await Promise.all([
    getPublishedProjects({
      q: params.q,
      category: params.category,
      status: params.status,
      location: params.location,
    }),
    getCategories(),
  ]);

  return (
    <div className="mx-auto max-w-content px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-serif text-4xl font-semibold text-slate-900">Projects</h1>
      <p className="mt-3 max-w-2xl text-slate-500">
        Explore our current developments. Use the filters to narrow down by category, status, or location.
      </p>

      <form className="mt-8 grid gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:grid-cols-4" method="get">
        <input
          name="q"
          defaultValue={params.q}
          placeholder="Search by name…"
          className="h-11 rounded-md border border-slate-300 px-3 text-sm"
        />
        <select name="category" defaultValue={params.category} className="h-11 rounded-md border border-slate-300 px-3 text-sm">
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select name="status" defaultValue={params.status} className="h-11 rounded-md border border-slate-300 px-3 text-sm">
          <option value="">All Statuses</option>
          {Object.entries(projectStatusLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <input
          name="location"
          defaultValue={params.location}
          placeholder="Location…"
          className="h-11 rounded-md border border-slate-300 px-3 text-sm"
        />
        <button type="submit" className="col-span-full h-11 rounded-md bg-brand-700 text-sm font-medium text-white sm:col-span-1">
          Apply Filters
        </button>
      </form>

      <div className="mt-10">
        {projects.length === 0 ? (
          <EmptyState icon={Building2} title="No projects match your filters" description="Try clearing a filter or checking back soon." />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
