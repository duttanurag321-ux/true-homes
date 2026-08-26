"use client";

import { useState } from "react";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { createPage } from "@/lib/actions/pages";
import { slugify } from "@/lib/utils";

export default function NewPagePage() {
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function action(formData: FormData) {
    setSubmitting(true);
    setError(null);
    const result = await createPage(formData);
    if (result?.error) {
      setError(result.error);
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-lg">
      <h1 className="text-2xl font-semibold text-slate-900">Add New Page</h1>
      <p className="mt-1 text-sm text-slate-500">Give your page a title and URL — you'll add sections next.</p>

      <form action={action} className="mt-6 space-y-4 rounded-lg border border-slate-200 bg-white p-6">
        <div>
          <Label htmlFor="title">Page Title</Label>
          <Input
            id="title" name="title" required value={title}
            onChange={(e) => { setTitle(e.target.value); if (!slugTouched) setSlug(slugify(e.target.value)); }}
          />
        </div>
        <div>
          <Label htmlFor="slug">URL Slug</Label>
          <Input id="slug" name="slug" required value={slug} onChange={(e) => { setSlug(slugify(e.target.value)); setSlugTouched(true); }} />
          <p className="mt-1 text-xs text-slate-400">yourdomain.com/{slug || "your-page-slug"}</p>
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <Button type="submit" disabled={submitting}>{submitting ? "Creating…" : "Create Page"}</Button>
      </form>
    </div>
  );
}
