import { getProjectBySlug, getPublishedProjects } from "@/lib/data/public";
import { notFound } from "next/navigation";
import Image from "next/image";
import { Badge, projectStatusVariant } from "@/components/ui/badge";
import { EnquiryForm } from "@/components/public/enquiry-form";
import { projectPriceDisplay } from "@/lib/utils";
import { projectStatusLabels, telLink, whatsappLink } from "@/lib/config/site";
import { Phone, MessageCircle, FileText, MapPin, CheckCircle2 } from "lucide-react";
import type { Metadata } from "next";

export const revalidate = 60;

export async function generateStaticParams() {
  const projects = await getPublishedProjects();
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const result = await getProjectBySlug(slug);
  if (!result) return {};
  const { project } = result;
  return {
    title: project.seo_title || project.name,
    description: project.seo_description || project.short_description || undefined,
    openGraph: {
      title: project.seo_title || project.name,
      description: project.seo_description || project.short_description || undefined,
      images: project.og_image_url || project.cover_image_url ? [project.og_image_url || project.cover_image_url!] : undefined,
    },
  };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const result = await getProjectBySlug(slug);
  if (!result) notFound();
  const { project, images, documents, amenities } = result;

  const floorPlans = documents.filter((d) => d.kind === "floor_plan");
  const brochure = documents.find((d) => d.kind === "brochure") || (project.brochure_url ? { url: project.brochure_url, title: "Brochure" } : null);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Residence",
    name: project.name,
    description: project.short_description || undefined,
    address: project.address || project.location || undefined,
  };

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* HERO */}
      <section className="relative h-[50vh] min-h-[380px] w-full bg-slate-900">
        {project.cover_image_url && (
          <Image src={project.cover_image_url} alt={project.name} fill priority className="object-cover opacity-80" />
        )}
        <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/70 via-black/20 to-transparent">
          <div className="mx-auto w-full max-w-content px-4 pb-10 sm:px-6 lg:px-8">
            <Badge variant={projectStatusVariant[project.status]}>{projectStatusLabels[project.status]}</Badge>
            <h1 className="mt-3 font-serif text-3xl font-semibold text-white sm:text-4xl">{project.name}</h1>
            <p className="mt-2 flex items-center gap-1.5 text-brand-100">
              <MapPin className="h-4 w-4" /> {project.location}
            </p>
            <p className="mt-3 text-xl font-semibold text-accent-400">{projectPriceDisplay(project)}</p>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-content gap-12 px-4 py-14 sm:px-6 lg:grid-cols-3 lg:px-8">
        <div className="space-y-14 lg:col-span-2">
          {/* OVERVIEW */}
          {project.description && (
            <section>
              <h2 className="font-serif text-2xl font-semibold text-slate-900">Overview</h2>
              <div className="prose prose-slate mt-4 max-w-none" dangerouslySetInnerHTML={{ __html: project.description }} />
            </section>
          )}

          {/* DETAILS */}
          <section>
            <h2 className="font-serif text-2xl font-semibold text-slate-900">Project Details</h2>
            <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
              {[
                ["Property Type", project.property_type],
                ["Configuration", project.configuration],
                ["Bedrooms", project.bedrooms],
                ["Bathrooms", project.bathrooms],
                ["Area", project.area],
                ["Built-up Area", project.built_up_area],
                ["Possession", project.possession_date],
                ["Status", projectStatusLabels[project.status]],
              ]
                .filter(([, v]) => v)
                .map(([label, value]) => (
                  <div key={label as string} className="rounded-md border border-slate-200 p-3">
                    <dt className="text-xs uppercase tracking-wide text-slate-400">{label}</dt>
                    <dd className="mt-1 text-sm font-medium text-slate-900">{value}</dd>
                  </div>
                ))}
            </dl>
          </section>

          {/* GALLERY */}
          {images.length > 0 && (
            <section>
              <h2 className="font-serif text-2xl font-semibold text-slate-900">Gallery</h2>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {images.map((img) => (
                  <div key={img.id} className="relative aspect-square overflow-hidden rounded-md bg-slate-100">
                    <Image src={img.url} alt={img.alt_text || project.name} fill className="object-cover" sizes="33vw" />
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* AMENITIES */}
          {amenities.length > 0 && (
            <section>
              <h2 className="font-serif text-2xl font-semibold text-slate-900">Amenities</h2>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {amenities.map((a: any) => (
                  <div key={a.id} className="flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="h-4 w-4 text-brand-600" /> {a.name}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* LOCATION */}
          {(project.address || project.maps_link || project.nearby_landmarks) && (
            <section>
              <h2 className="font-serif text-2xl font-semibold text-slate-900">Location</h2>
              {project.address && <p className="mt-3 text-slate-600">{project.address}</p>}
              {project.nearby_landmarks && <p className="mt-2 text-sm text-slate-500">{project.nearby_landmarks}</p>}
              {project.maps_link && (
                <a href={project.maps_link} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:underline">
                  <MapPin className="h-4 w-4" /> View on Google Maps
                </a>
              )}
            </section>
          )}

          {/* FLOOR PLANS + BROCHURE */}
          {(floorPlans.length > 0 || brochure) && (
            <section>
              <h2 className="font-serif text-2xl font-semibold text-slate-900">Floor Plans &amp; Documents</h2>
              <div className="mt-4 flex flex-wrap gap-3">
                {floorPlans.map((fp) => (
                  <a key={fp.id} href={fp.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-md border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
                    <FileText className="h-4 w-4" /> {fp.title || "Floor Plan"}
                  </a>
                ))}
                {brochure && (
                  <a href={brochure.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-md bg-brand-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-800">
                    <FileText className="h-4 w-4" /> Download Brochure
                  </a>
                )}
              </div>
            </section>
          )}
        </div>

        {/* ENQUIRY SIDEBAR */}
        <aside className="lg:col-span-1">
          <div id="enquire" className="sticky top-28 rounded-lg border border-slate-200 p-6 shadow-sm">
            <h3 className="font-serif text-xl font-semibold text-slate-900">Enquire about {project.name}</h3>
            <p className="mt-1 text-sm text-slate-500">Our team typically responds within a few hours.</p>
            <div className="mt-5">
              <EnquiryForm projectId={project.id} projectName={project.name} compact />
            </div>
            <div className="mt-4 flex gap-3">
              <a href={telLink()} className="flex flex-1 items-center justify-center gap-2 rounded-md border border-slate-300 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
                <Phone className="h-4 w-4" /> Call
              </a>
              <a href={whatsappLink(`Hi, I'm interested in ${project.name}.`)} target="_blank" rel="noopener noreferrer" className="flex flex-1 items-center justify-center gap-2 rounded-md bg-emerald-500 py-2.5 text-sm font-medium text-white hover:bg-emerald-600">
                <MessageCircle className="h-4 w-4" /> WhatsApp
              </a>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
