import Image from "next/image";
import { ButtonLink } from "@/components/ui/button";
import { EnquiryForm } from "@/components/public/enquiry-form";
import { ProjectCard } from "@/components/public/project-card";
import { getActiveTestimonials, getFeaturedProjects, getPublishedProjects } from "@/lib/data/public";
import type { PageSection } from "@/types/database";

/**
 * Renders a page built from admin-managed sections (see /admin/pages).
 * Each `type` maps to one of the section types documented in the schema
 * (page_sections.type). Unknown types are skipped safely rather than
 * crashing the page — this keeps old pages working if a section type is
 * ever renamed.
 */
export async function SectionRenderer({ sections }: { sections: PageSection[] }) {
  return (
    <>
      {await Promise.all(
        sections
          .sort((a, b) => a.sort_order - b.sort_order)
          .map(async (s) => {
            switch (s.type) {
              case "hero":
                return <HeroSection key={s.id} data={s.data as any} />;
              case "text":
                return <TextSection key={s.id} data={s.data as any} />;
              case "image_text":
                return <ImageTextSection key={s.id} data={s.data as any} />;
              case "cta":
                return <CtaSection key={s.id} data={s.data as any} />;
              case "faq":
                return <FaqSection key={s.id} data={s.data as any} />;
              case "lead_form":
                return <LeadFormSection key={s.id} data={s.data as any} />;
              case "featured_projects":
                return <FeaturedProjectsSection key={s.id} />;
              case "project_grid":
                return <ProjectGridSection key={s.id} data={s.data as any} />;
              case "testimonials":
                return <TestimonialsSection key={s.id} />;
              default:
                return null;
            }
          })
      )}
    </>
  );
}

function HeroSection({ data }: { data: { heading?: string; subheading?: string; background_image?: string; cta_text?: string; cta_link?: string } }) {
  return (
    <section className="relative flex min-h-[45vh] items-center overflow-hidden bg-brand-950">
      {data.background_image && (
        <Image src={data.background_image} alt="" fill className="object-cover opacity-60" />
      )}
      <div className="relative mx-auto max-w-content px-4 py-20 sm:px-6 lg:px-8">
        {data.heading && <h1 className="font-serif text-4xl font-semibold text-white">{data.heading}</h1>}
        {data.subheading && <p className="mt-4 max-w-xl text-lg text-brand-200">{data.subheading}</p>}
        {data.cta_text && data.cta_link && (
          <ButtonLink href={data.cta_link} variant="accent" size="lg" className="mt-8">
            {data.cta_text}
          </ButtonLink>
        )}
      </div>
    </section>
  );
}

function TextSection({ data }: { data: { heading?: string; content?: string } }) {
  return (
    <section className="mx-auto max-w-content px-4 py-14 sm:px-6 lg:px-8">
      {data.heading && <h2 className="font-serif text-3xl font-semibold text-slate-900">{data.heading}</h2>}
      {data.content && <div className="prose prose-slate mt-4 max-w-none" dangerouslySetInnerHTML={{ __html: data.content }} />}
    </section>
  );
}

function ImageTextSection({ data }: { data: { image?: string; heading?: string; text?: string; image_position?: "left" | "right" } }) {
  const imageFirst = (data.image_position ?? "left") === "left";
  return (
    <section className="mx-auto max-w-content px-4 py-14 sm:px-6 lg:px-8">
      <div className="grid items-center gap-10 md:grid-cols-2">
        {imageFirst && data.image && (
          <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-slate-100">
            <Image src={data.image} alt={data.heading || ""} fill className="object-cover" />
          </div>
        )}
        <div>
          {data.heading && <h2 className="font-serif text-3xl font-semibold text-slate-900">{data.heading}</h2>}
          {data.text && <p className="mt-4 text-slate-600">{data.text}</p>}
        </div>
        {!imageFirst && data.image && (
          <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-slate-100">
            <Image src={data.image} alt={data.heading || ""} fill className="object-cover" />
          </div>
        )}
      </div>
    </section>
  );
}

function CtaSection({ data }: { data: { heading?: string; text?: string; button_text?: string; button_link?: string; background_image?: string } }) {
  return (
    <section className="relative overflow-hidden bg-brand-900 py-16">
      {data.background_image && <Image src={data.background_image} alt="" fill className="object-cover opacity-30" />}
      <div className="relative mx-auto max-w-content px-4 text-center sm:px-6 lg:px-8">
        {data.heading && <h2 className="font-serif text-3xl font-semibold text-white">{data.heading}</h2>}
        {data.text && <p className="mt-3 text-brand-200">{data.text}</p>}
        {data.button_text && data.button_link && (
          <ButtonLink href={data.button_link} variant="accent" size="lg" className="mt-8">
            {data.button_text}
          </ButtonLink>
        )}
      </div>
    </section>
  );
}

function FaqSection({ data }: { data: { items?: { question: string; answer: string }[] } }) {
  const items = data.items ?? [];
  if (items.length === 0) return null;
  return (
    <section className="mx-auto max-w-content px-4 py-14 sm:px-6 lg:px-8">
      <h2 className="font-serif text-3xl font-semibold text-slate-900">Frequently Asked Questions</h2>
      <div className="mt-6 divide-y divide-slate-200">
        {items.map((item, i) => (
          <details key={i} className="group py-4">
            <summary className="cursor-pointer list-none font-medium text-slate-900">{item.question}</summary>
            <p className="mt-2 text-sm text-slate-600">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

function LeadFormSection({ data }: { data: { heading?: string } }) {
  return (
    <section className="mx-auto max-w-xl px-4 py-14 sm:px-6 lg:px-8">
      {data.heading && <h2 className="mb-6 text-center font-serif text-3xl font-semibold text-slate-900">{data.heading}</h2>}
      <div className="rounded-lg border border-slate-200 p-6">
        <EnquiryForm />
      </div>
    </section>
  );
}

async function FeaturedProjectsSection() {
  const projects = await getFeaturedProjects(3);
  if (projects.length === 0) return null;
  return (
    <section className="mx-auto max-w-content px-4 py-14 sm:px-6 lg:px-8">
      <h2 className="font-serif text-3xl font-semibold text-slate-900">Featured Projects</h2>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((p) => (
          <ProjectCard key={p.id} project={p} />
        ))}
      </div>
    </section>
  );
}

async function ProjectGridSection({ data }: { data: { limit?: number; category?: string; location?: string } }) {
  const projects = await getPublishedProjects({ category: data.category, location: data.location });
  const limited = projects.slice(0, data.limit ?? 6);
  if (limited.length === 0) return null;
  return (
    <section className="mx-auto max-w-content px-4 py-14 sm:px-6 lg:px-8">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {limited.map((p) => (
          <ProjectCard key={p.id} project={p} />
        ))}
      </div>
    </section>
  );
}

async function TestimonialsSection() {
  const testimonials = await getActiveTestimonials();
  if (testimonials.length === 0) return null;
  return (
    <section className="mx-auto max-w-content px-4 py-14 sm:px-6 lg:px-8">
      <h2 className="font-serif text-3xl font-semibold text-slate-900">What Our Customers Say</h2>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {testimonials.map((t) => (
          <blockquote key={t.id} className="rounded-lg border border-slate-200 p-6">
            <p className="text-slate-700">&ldquo;{t.content}&rdquo;</p>
            <footer className="mt-4 text-sm font-medium text-slate-900">{t.name}</footer>
          </blockquote>
        ))}
      </div>
    </section>
  );
}
