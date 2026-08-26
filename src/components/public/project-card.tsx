import Image from "next/image";
import Link from "next/link";
import { Badge, projectStatusVariant } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { projectStatusLabels } from "@/lib/config/site";
import { projectPriceDisplay } from "@/lib/utils";
import type { Project } from "@/types/database";

export function ProjectCard({ project }: { project: Project }) {
  return (
    <div className="group overflow-hidden rounded-lg border border-slate-200 bg-white transition-shadow hover:shadow-lg">
      <Link href={`/projects/${project.slug}`} className="block">
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
          {project.cover_image_url ? (
            <Image
              src={project.cover_image_url}
              alt={project.name}
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-slate-400">No image yet</div>
          )}
          <div className="absolute left-3 top-3">
            <Badge variant={projectStatusVariant[project.status]}>{projectStatusLabels[project.status]}</Badge>
          </div>
        </div>
      </Link>
      <div className="p-5">
        <Link href={`/projects/${project.slug}`}>
          <h3 className="font-serif text-lg font-semibold text-slate-900">{project.name}</h3>
        </Link>
        <p className="mt-1 text-sm text-slate-500">
          {[project.location, project.property_type].filter(Boolean).join(" · ")}
        </p>
        {project.configuration && <p className="mt-1 text-sm text-slate-600">{project.configuration}</p>}
        {project.short_description && (
          <p className="mt-2 line-clamp-2 text-sm text-slate-500">{project.short_description}</p>
        )}
        <p className="mt-3 text-base font-semibold text-brand-800">{projectPriceDisplay(project)}</p>
        <div className="mt-4 flex gap-2">
          <ButtonLink href={`/projects/${project.slug}`} variant="secondary" size="sm" className="flex-1">
            View Project
          </ButtonLink>
          <ButtonLink href={`/projects/${project.slug}#enquire`} variant="primary" size="sm" className="flex-1">
            Enquire Now
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
