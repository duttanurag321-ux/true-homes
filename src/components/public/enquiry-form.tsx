"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { enquirySchema, type EnquiryInput } from "@/lib/validation/lead";
import { Input, Textarea, Label, FieldError } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";

export function EnquiryForm({
  projectId,
  projectName,
  compact = false,
}: {
  projectId?: string;
  projectName?: string;
  compact?: boolean;
}) {
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<EnquiryInput>({
    resolver: zodResolver(enquirySchema),
    defaultValues: { project_id: projectId ?? null, source: "website" },
  });

  async function onSubmit(values: EnquiryInput) {
    setServerError(null);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.message || "Something went wrong. Please try again.");
      }
      setSubmitted(true);
      reset();
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-lg bg-brand-50 px-6 py-10 text-center">
        <CheckCircle2 className="h-10 w-10 text-brand-600" />
        <p className="text-base font-semibold text-brand-900">Thank you — we've received your enquiry.</p>
        <p className="text-sm text-brand-700">Our team will reach out to you shortly.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {projectName && (
        <input type="hidden" value={projectId} {...register("project_id")} />
      )}
      {/* Honeypot — hidden from real visitors, catches simple bots */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
        {...register("company_website")}
      />

      <div>
        <Label htmlFor="name">Full Name</Label>
        <Input id="name" placeholder="Your name" {...register("name")} />
        <FieldError>{errors.name?.message}</FieldError>
      </div>

      <div className={compact ? "grid grid-cols-1 gap-4" : "grid grid-cols-1 gap-4 sm:grid-cols-2"}>
        <div>
          <Label htmlFor="phone">Phone Number</Label>
          <Input id="phone" type="tel" placeholder="+91 98765 43210" {...register("phone")} />
          <FieldError>{errors.phone?.message}</FieldError>
        </div>
        <div>
          <Label htmlFor="email">Email (optional)</Label>
          <Input id="email" type="email" placeholder="you@example.com" {...register("email")} />
          <FieldError>{errors.email?.message}</FieldError>
        </div>
      </div>

      <div>
        <Label htmlFor="message">
          Message {projectName ? `about ${projectName}` : "(optional)"}
        </Label>
        <Textarea id="message" rows={3} placeholder="Tell us what you're looking for…" {...register("message")} />
        <FieldError>{errors.message?.message}</FieldError>
      </div>

      {serverError && <p className="text-sm text-red-600">{serverError}</p>}

      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? "Submitting…" : "Enquire Now"}
      </Button>
      <p className="text-center text-xs text-slate-400">
        By submitting, you agree to be contacted by True Homes regarding your enquiry.
      </p>
    </form>
  );
}
