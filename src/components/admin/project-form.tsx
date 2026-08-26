"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input, Textarea, Label, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { slugify } from "@/lib/utils";
import type { Project, Category } from "@/types/database";
import { createProject, updateProject } from "@/lib/actions/projects";

/**
 * Covers Basic Info, Pricing, Property Details, Location and SEO.
 * Media (gallery/floor plans/brochure) and Amenities are managed in their
 * own panels on the edit page (see /admin/projects/[id]/page.tsx), since
 * they operate on child tables and only make sense once a project exists.
 */
export function ProjectForm({ project, categories }: { project?: Project; categories: Category[] }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [slugTouched, setSlugTouched] = useState(!!project);
  const [name, setName] = useState(project?.name ?? "");
  const [slug, setSlug] = useState(project?.slug ?? "");

  async function action(formData: FormData) {
    setSubmitting(true);
    setError(null);
    const result = project ? await updateProject(project.id, formData) : await createProject(formData);
    setSubmitting(false);
    if (result?.error) {
      setError(result.error);
    } else if (project) {
      router.refresh();
    }
  }

  return (
    <form action={action} className="space-y-10">
      {/* BASIC INFO */}
      <section className="rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">Basic Information</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="name">Project Name</Label>
            <Input
              id="name" name="name" required value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!slugTouched) setSlug(slugify(e.target.value));
              }}
            />
          </div>
          <div>
            <Label htmlFor="slug">URL Slug</Label>
            <Input id="slug" name="slug" required value={slug} onChange={(e) => { setSlug(slugify(e.target.value)); setSlugTouched(true); }} />
            <p className="mt-1 text-xs text-slate-400">/projects/{slug || "your-project-slug"}</p>
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="short_description">Short Description</Label>
            <Textarea id="short_description" name="short_description" rows={2} defaultValue={project?.short_description ?? ""} maxLength={300} />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="description">Full Description</Label>
            <Textarea id="description" name="description" rows={6} defaultValue={project?.description ?? ""} placeholder="Supports basic HTML for formatting." />
          </div>
          <div>
            <Label htmlFor="category_id">Category</Label>
            <Select id="category_id" name="category_id" defaultValue={project?.category_id ?? ""}>
              <option value="">Select category…</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
          </div>
          <div>
            <Label htmlFor="property_type">Property Type</Label>
            <Input id="property_type" name="property_type" defaultValue={project?.property_type ?? ""} placeholder="e.g. Villa, Apartment" />
          </div>
          <div>
            <Label htmlFor="status">Project Status</Label>
            <Select id="status" name="status" defaultValue={project?.status ?? "upcoming"}>
              <option value="upcoming">Upcoming</option>
              <option value="new_launch">New Launch</option>
              <option value="under_construction">Under Construction</option>
              <option value="ready_to_move">Ready to Move</option>
              <option value="sold_out">Sold Out</option>
            </Select>
          </div>
          <div>
            <Label htmlFor="content_status">Publish State</Label>
            <Select id="content_status" name="content_status" defaultValue={project?.content_status ?? "draft"}>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </Select>
          </div>
          <div className="flex items-center gap-2 pt-6">
            <input type="checkbox" id="is_featured" name="is_featured" defaultChecked={project?.is_featured} className="h-4 w-4 rounded border-slate-300" />
            <Label htmlFor="is_featured" className="mb-0">Feature on homepage</Label>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section className="rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">Pricing</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <Label htmlFor="price_min">Starting Price (₹)</Label>
            <Input id="price_min" name="price_min" type="number" step="0.01" defaultValue={project?.price_min ?? ""} />
          </div>
          <div>
            <Label htmlFor="price_max">Maximum Price (₹)</Label>
            <Input id="price_max" name="price_max" type="number" step="0.01" defaultValue={project?.price_max ?? ""} />
          </div>
          <div>
            <Label htmlFor="price_label">Display Price Label</Label>
            <Input id="price_label" name="price_label" defaultValue={project?.price_label ?? ""} placeholder="e.g. ₹45 Lakhs onwards" />
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="price_on_request" name="price_on_request" defaultChecked={project?.price_on_request} className="h-4 w-4 rounded border-slate-300" />
            <Label htmlFor="price_on_request" className="mb-0">Price on Request</Label>
          </div>
        </div>
      </section>

      {/* PROPERTY DETAILS */}
      <section className="rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">Property Details</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div><Label htmlFor="configuration">Configuration</Label><Input id="configuration" name="configuration" defaultValue={project?.configuration ?? ""} placeholder="2, 3 & 4 BHK" /></div>
          <div><Label htmlFor="bedrooms">Bedrooms</Label><Input id="bedrooms" name="bedrooms" defaultValue={project?.bedrooms ?? ""} /></div>
          <div><Label htmlFor="bathrooms">Bathrooms</Label><Input id="bathrooms" name="bathrooms" defaultValue={project?.bathrooms ?? ""} /></div>
          <div><Label htmlFor="area">Area</Label><Input id="area" name="area" defaultValue={project?.area ?? ""} placeholder="e.g. 1200-1800 sq.ft" /></div>
          <div><Label htmlFor="built_up_area">Built-up Area</Label><Input id="built_up_area" name="built_up_area" defaultValue={project?.built_up_area ?? ""} /></div>
          <div><Label htmlFor="possession_date">Possession Date</Label><Input id="possession_date" name="possession_date" type="date" defaultValue={project?.possession_date ?? ""} /></div>
        </div>
      </section>

      {/* MEDIA (cover + brochure URLs; gallery managed after creation) */}
      <section className="rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">Media</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="cover_image_url">Cover Image URL</Label>
            <Input id="cover_image_url" name="cover_image_url" defaultValue={project?.cover_image_url ?? ""} placeholder="Uploaded via Media Library" />
          </div>
          <div>
            <Label htmlFor="brochure_url">Brochure URL (PDF)</Label>
            <Input id="brochure_url" name="brochure_url" defaultValue={project?.brochure_url ?? ""} />
          </div>
        </div>
        <p className="mt-2 text-xs text-slate-400">
          Upload files from <a href="/admin/media" className="underline">Media</a> first, then paste the resulting URL here.
          {project ? " Gallery images, floor plans and amenities can be managed below once the project is saved." : " Gallery images and amenities can be added after you create the project."}
        </p>
      </section>

      {/* LOCATION */}
      <section className="rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">Location</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div><Label htmlFor="location">Location (short)</Label><Input id="location" name="location" defaultValue={project?.location ?? ""} placeholder="e.g. Whitefield, Bengaluru" /></div>
          <div><Label htmlFor="maps_link">Google Maps Link</Label><Input id="maps_link" name="maps_link" defaultValue={project?.maps_link ?? ""} /></div>
          <div className="sm:col-span-2"><Label htmlFor="address">Full Address</Label><Textarea id="address" name="address" rows={2} defaultValue={project?.address ?? ""} /></div>
          <div className="sm:col-span-2"><Label htmlFor="nearby_landmarks">Nearby Landmarks</Label><Textarea id="nearby_landmarks" name="nearby_landmarks" rows={2} defaultValue={project?.nearby_landmarks ?? ""} /></div>
        </div>
      </section>

      {/* SEO */}
      <section className="rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">SEO</h2>
        <p className="mt-1 text-xs text-slate-400">Leave blank to auto-generate from the project name and short description.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div><Label htmlFor="seo_title">SEO Title</Label><Input id="seo_title" name="seo_title" defaultValue={project?.seo_title ?? ""} maxLength={70} /></div>
          <div><Label htmlFor="og_image_url">Open Graph Image URL</Label><Input id="og_image_url" name="og_image_url" defaultValue={project?.og_image_url ?? ""} /></div>
          <div className="sm:col-span-2"><Label htmlFor="seo_description">SEO Description</Label><Textarea id="seo_description" name="seo_description" rows={2} defaultValue={project?.seo_description ?? ""} maxLength={160} /></div>
        </div>
      </section>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex justify-end gap-3">
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving…" : project ? "Save Changes" : "Create Project"}
        </Button>
      </div>
    </form>
  );
}
