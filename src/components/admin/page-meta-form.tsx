"use client";

import { useState } from "react";
import { Input, Textarea, Label, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { updatePageMeta } from "@/lib/actions/pages";
import type { Page } from "@/types/database";

export function PageMetaForm({ page }: { page: Page }) {
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function action(formData: FormData) {
    setError(null);
    const result = await updatePageMeta(page.id, formData);
    if (result?.error) setError(result.error);
    else setSaved(true);
  }

  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div><Label htmlFor="title">Title</Label><Input id="title" name="title" required defaultValue={page.title} /></div>
        <div><Label htmlFor="slug">URL Slug</Label><Input id="slug" name="slug" required defaultValue={page.slug} /></div>
        <div>
          <Label htmlFor="content_status">Publish State</Label>
          <Select id="content_status" name="content_status" defaultValue={page.content_status}>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </Select>
        </div>
        <div><Label htmlFor="og_image_url">Open Graph Image URL</Label><Input id="og_image_url" name="og_image_url" defaultValue={page.og_image_url ?? ""} /></div>
        <div><Label htmlFor="seo_title">SEO Title</Label><Input id="seo_title" name="seo_title" defaultValue={page.seo_title ?? ""} maxLength={70} /></div>
        <div className="sm:col-span-2"><Label htmlFor="seo_description">SEO Description</Label><Textarea id="seo_description" name="seo_description" rows={2} defaultValue={page.seo_description ?? ""} maxLength={160} /></div>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex items-center gap-3">
        <Button type="submit" size="sm">Save Page Details</Button>
        {saved && <span className="text-sm text-emerald-600">Saved.</span>}
      </div>
    </form>
  );
}
