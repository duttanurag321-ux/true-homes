"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input, Textarea, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { upsertTestimonial } from "@/lib/actions/testimonials";
import type { Testimonial } from "@/types/database";

export function TestimonialForm({ testimonial, onDone }: { testimonial?: Testimonial; onDone?: () => void }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function action(formData: FormData) {
    setSubmitting(true);
    setError(null);
    if (testimonial) formData.set("id", testimonial.id);
    const result = await upsertTestimonial(formData);
    setSubmitting(false);
    if (result?.error) {
      setError(result.error);
    } else {
      router.refresh();
      onDone?.();
    }
  }

  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="name">Name</Label>
          <Input id="name" name="name" required defaultValue={testimonial?.name ?? ""} />
        </div>
        <div>
          <Label htmlFor="role_or_location">Role / Location</Label>
          <Input id="role_or_location" name="role_or_location" defaultValue={testimonial?.role_or_location ?? ""} placeholder="e.g. Homeowner, Riverdale" />
        </div>
      </div>
      <div>
        <Label htmlFor="image_url">Photo URL (optional)</Label>
        <Input id="image_url" name="image_url" defaultValue={testimonial?.image_url ?? ""} placeholder="Uploaded via Media Library" />
      </div>
      <div>
        <Label htmlFor="content">Testimonial</Label>
        <Textarea id="content" name="content" rows={3} required defaultValue={testimonial?.content ?? ""} />
      </div>
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <input type="checkbox" id="is_active" name="is_active" defaultChecked={testimonial?.is_active ?? true} className="h-4 w-4 rounded border-slate-300" />
          <Label htmlFor="is_active" className="mb-0">Show on website</Label>
        </div>
        <div className="flex items-center gap-2">
          <Label htmlFor="sort_order" className="mb-0">Display Order</Label>
          <Input id="sort_order" name="sort_order" type="number" defaultValue={testimonial?.sort_order ?? 0} className="w-20" />
        </div>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <Button type="submit" disabled={submitting} size="sm">
        {submitting ? "Saving…" : testimonial ? "Save Changes" : "Add Testimonial"}
      </Button>
    </form>
  );
}
