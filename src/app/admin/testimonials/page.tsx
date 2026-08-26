import { createClient } from "@/lib/supabase/server";
import { EmptyState } from "@/components/ui/empty-state";
import { MessageSquareQuote } from "lucide-react";
import { TestimonialRow } from "@/components/admin/testimonial-row";
import { TestimonialForm } from "@/components/admin/testimonial-form";

export default async function AdminTestimonialsPage() {
  const supabase = await createClient();
  const { data: testimonials } = await supabase.from("testimonials").select("*").order("sort_order");

  return (
    <div>
      <h1 className="text-2xl font-semibold text-slate-900">Testimonials</h1>
      <p className="mt-1 text-sm text-slate-500">Manage customer testimonials shown on the homepage.</p>

      <section className="mt-6 rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">Add Testimonial</h2>
        <div className="mt-4">
          <TestimonialForm />
        </div>
      </section>

      <div className="mt-8">
        {!testimonials || testimonials.length === 0 ? (
          <EmptyState icon={MessageSquareQuote} title="No testimonials yet" description="Add your first testimonial above." />
        ) : (
          <div className="space-y-3">
            {testimonials.map((t) => (
              <TestimonialRow key={t.id} testimonial={t} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
