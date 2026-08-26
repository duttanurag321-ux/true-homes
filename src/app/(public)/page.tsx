import { getActiveTestimonials, getFeaturedProjects } from "@/lib/data/public";
import { ProjectCard } from "@/components/public/project-card";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Building2, ShieldCheck, Users, Sparkles } from "lucide-react";

export default async function HomePage() {
  const [featuredProjects, testimonials] = await Promise.all([
    getFeaturedProjects(6),
    getActiveTestimonials(),
  ]);

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-brand-950">
        <div className="mx-auto flex min-h-[72vh] max-w-content flex-col justify-center px-4 py-24 sm:px-6 lg:px-8">
          <p className="text-sm font-medium uppercase tracking-widest text-accent-400">True Homes</p>
          <h1 className="mt-4 max-w-2xl font-serif text-4xl font-semibold leading-tight text-white sm:text-5xl lg:text-6xl">
            A home should feel earned, not guessed at.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-brand-200">
            We guide you to thoughtfully built projects with clear pricing, honest documentation,
            and support that continues well past the booking form.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/projects" size="lg" variant="accent">
              Explore Projects
            </ButtonLink>
            <ButtonLink href="/contact" size="lg" variant="outline">
              Enquire Now
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* FEATURED PROJECTS */}
      <section className="mx-auto max-w-content px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <h2 className="font-serif text-3xl font-semibold text-slate-900">Featured Projects</h2>
            <p className="mt-2 text-slate-500">A closer look at what we're building right now.</p>
          </div>
          <ButtonLink href="/projects" variant="ghost" className="hidden sm:inline-flex">
            View all projects →
          </ButtonLink>
        </div>

        {featuredProjects.length === 0 ? (
          <EmptyState
            icon={Building2}
            title="No featured projects yet"
            description="Mark a project as Featured from the admin panel to have it appear here."
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProjects.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        )}
      </section>

      {/* WHY CHOOSE US */}
      <section className="bg-brand-50 py-20">
        <div className="mx-auto max-w-content px-4 sm:px-6 lg:px-8">
          <h2 className="text-center font-serif text-3xl font-semibold text-slate-900">Why Choose True Homes</h2>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Users, title: "Expert Guidance", text: "Our team walks you through every decision, from shortlist to sign-off." },
              { icon: ShieldCheck, title: "Quality Projects", text: "We work only with developments we'd be comfortable recommending to family." },
              { icon: Sparkles, title: "Transparent Information", text: "Clear pricing, documentation, and timelines — no surprises later." },
              { icon: Building2, title: "Personalized Support", text: "Support continues well after your booking is confirmed." },
            ].map((item) => (
              <div key={item.title} className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-brand-700 shadow-sm">
                  <item.icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-500">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      {testimonials.length > 0 && (
        <section className="mx-auto max-w-content px-4 py-20 sm:px-6 lg:px-8">
          <h2 className="font-serif text-3xl font-semibold text-slate-900">What Our Customers Say</h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((t) => (
              <blockquote key={t.id} className="rounded-lg border border-slate-200 p-6">
                <p className="text-slate-700">&ldquo;{t.content}&rdquo;</p>
                <footer className="mt-4 text-sm font-medium text-slate-900">
                  {t.name}
                  {t.role_or_location && <span className="text-slate-500"> — {t.role_or_location}</span>}
                </footer>
              </blockquote>
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="bg-brand-900 py-16">
        <div className="mx-auto max-w-content px-4 text-center sm:px-6 lg:px-8">
          <h2 className="font-serif text-3xl font-semibold text-white">Ready to find your next home?</h2>
          <p className="mt-3 text-brand-200">Talk to our team — no pressure, just answers.</p>
          <div className="mt-8">
            <ButtonLink href="/contact" size="lg" variant="accent">
              Enquire Now
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
