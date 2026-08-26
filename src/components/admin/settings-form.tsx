"use client";

import { useState } from "react";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { updateSiteSettings, updateAnalyticsSettings } from "@/lib/actions/settings";
import type { SiteSettings } from "@/types/database";

export function SiteSettingsForm({ settings }: { settings: SiteSettings }) {
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  async function action(formData: FormData) {
    setStatus("saving");
    const result = await updateSiteSettings(formData);
    setStatus(result?.error ? "error" : "saved");
  }

  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div><Label htmlFor="site_name">Site Name</Label><Input id="site_name" name="site_name" defaultValue={settings.site_name} /></div>
        <div><Label htmlFor="tagline">Tagline</Label><Input id="tagline" name="tagline" defaultValue={settings.tagline} /></div>
        <div><Label htmlFor="logo_url">Logo URL</Label><Input id="logo_url" name="logo_url" defaultValue={settings.logo_url ?? ""} placeholder="Uploaded via Media Library" /></div>
        <div><Label htmlFor="contact_phone">Contact Phone</Label><Input id="contact_phone" name="contact_phone" defaultValue={settings.contact_phone} /></div>
        <div><Label htmlFor="contact_email">Contact Email</Label><Input id="contact_email" name="contact_email" defaultValue={settings.contact_email} /></div>
        <div><Label htmlFor="whatsapp_number">WhatsApp Number</Label><Input id="whatsapp_number" name="whatsapp_number" defaultValue={settings.whatsapp_number} placeholder="Country code + number, digits only" /></div>
      </div>
      <div><Label htmlFor="address">Office Address</Label><Textarea id="address" name="address" rows={2} defaultValue={settings.address} /></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><Label htmlFor="facebook">Facebook URL</Label><Input id="facebook" name="facebook" defaultValue={settings.social.facebook} /></div>
        <div><Label htmlFor="instagram">Instagram URL</Label><Input id="instagram" name="instagram" defaultValue={settings.social.instagram} /></div>
        <div><Label htmlFor="linkedin">LinkedIn URL</Label><Input id="linkedin" name="linkedin" defaultValue={settings.social.linkedin} /></div>
        <div><Label htmlFor="youtube">YouTube URL</Label><Input id="youtube" name="youtube" defaultValue={settings.social.youtube} /></div>
      </div>
      <div className="flex items-center gap-3">
        <Button type="submit" disabled={status === "saving"}>{status === "saving" ? "Saving…" : "Save Settings"}</Button>
        {status === "saved" && <span className="text-sm text-emerald-600">Saved.</span>}
        {status === "error" && <span className="text-sm text-red-600">Something went wrong.</span>}
      </div>
    </form>
  );
}

export function AnalyticsSettingsForm({ analytics }: { analytics: { ga_id: string; meta_pixel_id: string; google_ads_id: string } }) {
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  async function action(formData: FormData) {
    setStatus("saving");
    const result = await updateAnalyticsSettings(formData);
    setStatus(result?.error ? "error" : "saved");
  }

  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <div><Label htmlFor="ga_id">Google Analytics ID</Label><Input id="ga_id" name="ga_id" defaultValue={analytics.ga_id} placeholder="G-XXXXXXX" /></div>
        <div><Label htmlFor="meta_pixel_id">Meta Pixel ID</Label><Input id="meta_pixel_id" name="meta_pixel_id" defaultValue={analytics.meta_pixel_id} /></div>
        <div><Label htmlFor="google_ads_id">Google Ads Conversion ID</Label><Input id="google_ads_id" name="google_ads_id" defaultValue={analytics.google_ads_id} /></div>
      </div>
      <p className="text-xs text-slate-400">
        These are stored for reference; wiring them into live tracking scripts requires adding the snippet to
        <code className="mx-1">src/app/layout.tsx</code> (see README § Analytics).
      </p>
      <div className="flex items-center gap-3">
        <Button type="submit" disabled={status === "saving"}>{status === "saving" ? "Saving…" : "Save Analytics IDs"}</Button>
        {status === "saved" && <span className="text-sm text-emerald-600">Saved.</span>}
      </div>
    </form>
  );
}
