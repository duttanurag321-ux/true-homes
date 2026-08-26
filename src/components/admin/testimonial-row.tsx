"use client";

import { useState } from "react";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { TestimonialForm } from "./testimonial-form";
import { deleteTestimonial } from "@/lib/actions/testimonials";
import { Pencil, Trash2 } from "lucide-react";
import type { Testimonial } from "@/types/database";

export function TestimonialRow({ testimonial }: { testimonial: Testimonial }) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <TestimonialForm testimonial={testimonial} onDone={() => setEditing(false)} />
        <Button type="button" variant="ghost" size="sm" className="mt-2" onClick={() => setEditing(false)}>
          Cancel
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-start justify-between gap-4 rounded-lg border border-slate-200 bg-white p-4">
      <div className="flex gap-3">
        {testimonial.image_url && (
          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full bg-slate-100">
            <Image src={testimonial.image_url} alt={testimonial.name} fill className="object-cover" />
          </div>
        )}
        <div>
          <div className="flex items-center gap-2">
            <p className="font-medium text-slate-900">{testimonial.name}</p>
            <Badge variant={testimonial.is_active ? "success" : "neutral"}>{testimonial.is_active ? "Active" : "Hidden"}</Badge>
          </div>
          {testimonial.role_or_location && <p className="text-xs text-slate-500">{testimonial.role_or_location}</p>}
          <p className="mt-1 text-sm text-slate-600">&ldquo;{testimonial.content}&rdquo;</p>
        </div>
      </div>
      <div className="flex shrink-0 gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(true)}>
          <Pencil className="h-4 w-4" />
        </Button>
        <ConfirmDialog
          trigger={<Button type="button" variant="ghost" size="sm"><Trash2 className="h-4 w-4 text-red-500" /></Button>}
          title="Delete this testimonial?"
          description="This will remove it from the website immediately."
          onConfirm={async () => { await deleteTestimonial(testimonial.id); }}
        />
      </div>
    </div>
  );
}
