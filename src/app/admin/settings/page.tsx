import { createClient } from "@/lib/supabase/server";
import { SiteSettingsForm, AnalyticsSettingsForm } from "@/components/admin/settings-form";
import type { SiteSettings } from "@/types/database";

const DEFAULT_SETTINGS: SiteSettings = {
  site_name: "True Homes",
  tagline: "Homes built on trust",
  logo_url: null,
  contact_phone: "",
  contact_email: "",
  whatsapp_number: "",
  address: "",
  social: { facebook: "", instagram: "", linkedin: "", youtube: "" },
};

export default async function AdminSettingsPage() {
  const supabase = await createClient();
  const [{ data: siteRow }, { data: analyticsRow }, { data: profiles }] = await Promise.all([
    supabase.from("settings").select("value").eq("key", "site").maybeSingle(),
    supabase.from("settings").select("value").eq("key", "analytics").maybeSingle(),
    supabase.from("profiles").select("*").order("created_at"),
  ]);

  const settings: SiteSettings = { ...DEFAULT_SETTINGS, ...(siteRow?.value ?? {}) };
  const analytics = { ga_id: "", meta_pixel_id: "", google_ads_id: "", ...(analyticsRow?.value ?? {}) };

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Settings</h1>
        <p className="mt-1 text-sm text-slate-500">Branding, contact details, and tracking IDs used across the site.</p>
      </div>

      <section className="rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">Site &amp; Contact</h2>
        <div className="mt-4">
          <SiteSettingsForm settings={settings} />
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">Analytics &amp; Marketing</h2>
        <div className="mt-4">
          <AnalyticsSettingsForm analytics={analytics} />
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">Team Members</h2>
        <p className="mt-1 text-xs text-slate-400">
          New staff accounts are created in the Supabase dashboard (Authentication → Users → Add User). The first
          account created automatically becomes Super Admin; anyone after that starts as Sales Executive — change
          their role below.
        </p>
        <div className="mt-4 divide-y divide-slate-100">
          {(profiles ?? []).map((p: any) => (
            <div key={p.id} className="flex items-center justify-between py-2 text-sm">
              <span className="text-slate-700">{p.full_name || p.id}</span>
              <span className="text-slate-400">{p.role}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
